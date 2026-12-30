"""Repeatable DSDC initial-definition workflow. Only curated, supplied text is merged.

Plan from a licensed rank list; process disjoint POS groups independently, validate
all results before writing; serialize compact independently versioned assets.
"""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
import gzip
import json
from pathlib import Path
import re
import unicodedata


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def read_gzip(path):
    return json.loads(gzip.decompress(path.read_bytes()))


def canonical(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def dense_gzip(data):
    """Use libdeflate's high-compression encoder at build time only."""
    import ctypes as c
    from ctypes.util import find_library
    name = find_library('deflate')
    if not name:
        raise RuntimeError('--dense-gzip requires libdeflate on the build host')
    lib = c.CDLL(name)
    alloc = lib.libdeflate_alloc_compressor
    alloc.argtypes, alloc.restype = (c.c_int,), c.c_void_p
    bound = lib.libdeflate_gzip_compress_bound
    bound.argtypes, bound.restype = (c.c_void_p, c.c_size_t), c.c_size_t
    compress = lib.libdeflate_gzip_compress
    compress.argtypes = (c.c_void_p, c.c_char_p, c.c_size_t, c.c_void_p, c.c_size_t)
    compress.restype = c.c_size_t
    release = lib.libdeflate_free_compressor
    release.argtypes, release.restype = (c.c_void_p,), None
    encoder = alloc(12)
    if not encoder:
        raise RuntimeError('cannot allocate libdeflate compressor')
    try:
        size = bound(encoder, len(data))
        buf = c.create_string_buffer(size)
        count = compress(encoder, data, len(data), buf, size)
        if not count:
            raise RuntimeError('gzip compression failed')
        result = buf[:count]
        if gzip.decompress(result) != data:
            raise ValueError('compressed dictionary changed during round trip')
        return result
    finally:
        release(encoder)


def write_gzip(path, value, *, dense=False):
    data = canonical(value).encode()
    path.write_bytes(dense_gzip(data) if dense else gzip.compress(data, compresslevel=9, mtime=0))


# Schema 2 omits only exact defaults. Nonstandard IDs, syllabification,
# homonyms and any supplied nonempty fields remain explicit.
SUFFIXES = {'noun': 'noun', 'verb': 'v', 'adjective': 'adj', 'adverb': 'adv'}


def defaults(lemma, pos):
    fields = dict(language='de', syllables=lemma, variants=[], grammar={},
                  forms=[], relations=[], pronunciation={'ipa': '', 'audio': []},
                  editorialStatus='headword_draft')
    if pos in SUFFIXES:
        fields['id'] = lemma.lower() + '.' + SUFFIXES[pos]
    return fields


def compact_row(row):
    base = defaults(row['lemma'], row['pos'])
    if 'noStatus' in row:
        raise ValueError('reserved compact key')
    compact = {k: v for k, v in row.items() if k not in base or v != base[k]}
    if 'editorialStatus' not in row:
        compact['noStatus'] = True
    return compact


def expand_row(row):
    entry = defaults(row['lemma'], row['pos'])
    entry.update(row)
    if 'noStatus' in entry:
        if entry.pop('noStatus') is not True or 'editorialStatus' in row:
            raise ValueError('invalid status marker')
        del entry['editorialStatus']
    return entry


# Schema 3 keeps the explicit ID, so article order never determines ownership.
FIRST_NOTE = 'Erstbedeutung im Aufbau. Weitere Bedeutungen und Beispiele folgen.'


def expand_article(row):
    if not isinstance(row, list):
        return row
    if len(row) not in (3, 4) or not all(isinstance(x, str) and x.strip() for x in row):
        raise ValueError('invalid short article')
    key, definition, example = row[:3]
    return {'id': key, 'senses': [{'id': key+'.1', 'definition': definition,
            'examples': [example], 'labels': [],
            'usageNote': FIRST_NOTE + (row[3] if len(row) == 4 else '')}]}


def compact_article(article):
    if len(article['senses']) == 1:
        sense = article['senses'][0]
        note = sense.get('usageNote') or ''
        if note.startswith(FIRST_NOTE) and len(sense['examples']) == 1:
            row = [article['id'], sense['definition'], sense['examples'][0]]
            if note != FIRST_NOTE:
                row.append(note[len(FIRST_NOTE):])
            if all(isinstance(x, str) and x.strip() for x in row) and expand_article(row) == article:
                return row
    return article


# Schema 4 shortens only regular noun records whose reconstruction is exact.
GENDERS = {'der':'masculine', 'die':'feminine', 'das':'neuter'}


def expand_noun(raw):
    if not isinstance(raw, list):
        return raw
    if len(raw) != 5:
        raise ValueError('invalid noun length')
    word, article, plural, sources, active = raw
    if (not isinstance(word, str) or not word.strip() or not isinstance(article, str)
            or article not in GENDERS or not isinstance(sources, list)
            or type(active) is not bool or (plural is not None
            and (not isinstance(plural, str) or not plural.strip()))):
        raise ValueError('invalid short noun')
    grammar = dict(article=article, gender=GENDERS[article])
    row = dict(lemma=word, pos='noun', grammar=grammar, provenance=sources)
    if plural is not None:
        if plural.startswith('+'):
            plural = word + plural[1:]
        grammar['plural'] = plural
        forms = [dict(text=f, tag='plural') for f in plural.split(' / ') if f and f != word]
        if forms:
            row['forms'] = forms
    if active:
        row.update(editorialStatus='original_draft', hasArticle=True)
    return row


def compact_noun(row):
    grammar = row.get('grammar', {})
    if row['pos'] != 'noun' or grammar.get('article') not in GENDERS:
        return row
    word, plural = row['lemma'], grammar.get('plural')
    if isinstance(plural, str) and plural.startswith(word):
        plural = '+' + plural[len(word):]
    elif plural is not None and (not isinstance(plural, str) or not plural.strip()):
        return row
    raw = [word, grammar['article'], plural, row['provenance'], row.get('hasArticle', False)]
    return raw if expand_noun(raw) == row else row


def unpack_inline(row):
    """Extract a short article from its own core row without mutating either pack."""
    active = row[4] if isinstance(row, list) and len(row) == 5 else (
        row.get('hasArticle', False) if isinstance(row, dict) else False)
    if type(active) is bool:
        return row, None
    if (not isinstance(active, list) or len(active) not in (2, 3)
            or not all(isinstance(s, str) and s.strip() for s in active)):
        raise ValueError('invalid inline article')
    base = row[:4] + [True] if isinstance(row, list) else dict(row, hasArticle=True)
    return base, active


# Schema 6 stores the dotted heading once. Plain spelling is the lossless
# concatenation of the segments. Repeated form tags share a layout.
def pack_readings(entries, release):
    rows = (dict(e, syllables=e['lemma']) for e in entries)
    core, content = encode(rows, release, inline_articles=True)
    core['schema'] = content['schema'] = 6
    layouts = Counter(tuple(f['tag'] for f in e['forms']) for e in entries)
    keys = [k for k, count in layouts.items() if k and count > 1]
    core['formTags'] = [list(k) for k in keys]
    ids = {k: i for i, k in enumerate(keys)}
    for i, (r, e) in enumerate(zip(core['entries'], entries)):
        text = e['syllables']
        if text.replace('·', '') != e['lemma'] or not all(text.split('·')):
            raise ValueError('Invalid reading: ' + text)
        if isinstance(r, list):
            r[0] = text
            continue
        r['lemma'] = text
        if r.get('forms') and all(set(f) == {'text', 'tag'} for f in r['forms']):
            key = tuple(f['tag'] for f in r['forms'])
            if key in ids:
                r['forms'] = [ids[key], *(f['text'] for f in r['forms'])]
        if (set(r) == {'lemma', 'pos', 'provenance', 'editorialStatus', 'hasArticle'}
                and r['editorialStatus'] == 'original_draft' and r['pos'] in SUFFIXES):
            core['entries'][i] = [text, r['pos'], r['provenance'], r['hasArticle']]
    return core, content


def unpack_readings(core, content):
    tags = core['formTags']
    if (not isinstance(tags, list) or any(not isinstance(seq, list) or not seq
            or not all(isinstance(t, str) and t for t in seq) for seq in tags)):
        raise ValueError('Invalid form tags')
    entries = []
    for r in core['entries']:
        reading = r[0] if isinstance(r, list) else r['lemma']
        if not isinstance(reading, str) or not all(reading.split('·')):
            raise ValueError('Invalid reading')
        word = reading.replace('·', '')
        if isinstance(r, list):
            if len(r) == 4 and r[1] in SUFFIXES:
                row = dict(lemma=word, pos=r[1], provenance=r[2],
                           editorialStatus='original_draft', hasArticle=r[3])
            else:
                base, inline = unpack_inline([word, *r[1:]])
                row = expand_noun(base)
                if inline is not None:
                    row['hasArticle'] = inline
        else:
            row = dict(r, lemma=word)
            forms = row.get('forms')
            if forms and not isinstance(forms[0], dict):
                index = forms[0]
                if (type(index) is not int or not 0 <= index < len(tags)
                        or len(tags[index]) != len(forms)-1
                        or not all(isinstance(t, str) and t for t in forms[1:])):
                    raise ValueError('Invalid form layout')
                row['forms'] = [dict(text=t, tag=k) for t,k in zip(forms[1:], tags[index])]
        row['syllables'] = reading
        entries.append(row)
    return dict(core, schema=5, entries=entries), dict(content, schema=5)


def decode(core, content):
    if core['schema'] == content['schema'] == 6:
        core, content = unpack_readings(core, content)
    if core['schema'] not in (1, 2, 3, 4, 5) or content['schema'] != core['schema'] or core['release'] != content['release']:
        raise ValueError('incompatible dictionary assets')
    articles = {}
    for row in content['articles']:
        if core['schema'] >= 3:
            row = expand_article(row)
        if row['id'] in articles:
            raise ValueError('duplicate article '+row['id'])
        articles[row['id']] = row
    entries = []
    seen = set()
    for row in core['entries']:
        inline = None
        if core['schema'] == 5:
            row, inline = unpack_inline(row)
        if core['schema'] >= 4:
            row = expand_noun(row)
        e = expand_row(row) if core['schema'] >= 2 else dict(row)
        if e['id'] in seen:
            raise ValueError('duplicate ID '+e['id'])
        seen.add(e['id'])
        if any(type(i) is not int or not 0 <= i < len(core['sources']) for i in e['provenance']):
            raise ValueError('invalid source index')
        e['provenance'] = [core['sources'][i] for i in e['provenance']]
        article = articles.pop(e['id'], None)
        if inline is not None:
            if article is not None:
                raise ValueError('duplicate inline article '+e['id'])
            example = inline[1].replace('~', e['lemma'])
            article = expand_article([e['id'], inline[0], example, *inline[2:]])
        if e.pop('hasArticle',False) != (article is not None):
            raise ValueError('missing or unexpected article '+e['id'])
        e['senses'] = article['senses'] if article else []
        if article and 'phrases' in article:
            e['phrases'] = article['phrases']
        entries.append(e)
    if articles:
        raise ValueError('orphan articles')
    return entries


def load_dictionary(path):
    legacy = path/'dictionary.json.gz'
    if legacy.exists():
        return read_gzip(legacy)
    return decode(read_gzip(path/'dictionary-core.json.gz'), read_gzip(path/'dictionary-content.json.gz'))


def encode(entries, release, *, compact=False, short_articles=False, short_nouns=False, inline_articles=False):
    short_nouns = short_nouns or inline_articles
    short_articles = short_articles or short_nouns
    schema = 5 if inline_articles else 4 if short_nouns else 3 if short_articles else 2 if compact else 1
    sources, source_index, core, articles = [], {}, [], []
    for entry in entries:
        row = {k: v for k, v in entry.items() if k not in ('senses', 'phrases', 'provenance')}
        indices = []
        for source in entry['provenance']:
            key = canonical(source)
            if key not in source_index:
                source_index[key] = len(sources)
                sources.append(source)
            indices.append(source_index[key])
        row['provenance'] = indices
        inline = None
        if entry['senses'] or 'phrases' in entry:
            row['hasArticle'] = True
            article = {'id': entry['id'], 'senses': entry['senses']}
            if 'phrases' in entry:
                article['phrases'] = entry['phrases']
            packed = compact_article(article) if short_articles else article
            # Keep literal tildes in external articles. Only the inline example
            # reserves this character for exact, case-sensitive lemma occurrences.
            if inline_articles and isinstance(packed, list) and '~' not in packed[2]:
                inline = [packed[1], packed[2].replace(entry['lemma'], '~'), *packed[3:]]
            else:
                articles.append(packed)
        if schema >= 2:
            row = compact_row(row)
        packed_row = compact_noun(row) if short_nouns else row
        if inline is not None:
            packed_row[4 if isinstance(packed_row, list) else 'hasArticle'] = inline
        core.append(packed_row)
    return ({'schema': schema, 'release': release, 'sources': sources, 'entries': core},
            {'schema': schema, 'release': release, 'articles': articles})


def plan(entries, ranks_file, count, exclusions):
    ranks = {}
    for i, word in enumerate(ranks_file.read_text(encoding='utf-8').splitlines(), 1):
        if word.strip():
            ranks.setdefault(word.strip(), i)
    defined = {e['lemma'] for e in entries if e['senses']}
    draft = sorted((e for e in entries if not e['senses'] and e.get('editorialStatus') == 'headword_draft'
                    and e['lemma'] not in exclusions and e['lemma'] not in defined),
                   key=lambda e: (ranks.get(e['lemma'].lower(), 10**9), e['lemma'], e['id']))
    unique = {}
    for e in draft:
        unique.setdefault(e['lemma'], e)
    return [dict(id=e['id'], lemma=e['lemma'], pos=e['pos'], grammar=e['grammar'],
                 rank=ranks.get(e['lemma'].lower())) for e in list(unique.values())[:count]]


def write_queue(dest, queue):
    dest.mkdir(parents=True, exist_ok=True)
    (dest/'queue.json').write_text(json.dumps(queue, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    for pos in sorted({q['pos'] for q in queue}):
        (dest/(pos+'-queue.json')).write_text(json.dumps([q for q in queue if q['pos']==pos],
                                                         ensure_ascii=False, indent=2)+'\n',encoding='utf-8')


def grammar_patch(entry, patch):
    grammar = entry['grammar']
    if 'pos' in patch:
        entry['pos'] = patch['pos']
    if patch.get('properName'):
        for field in ('article', 'gender', 'plural'):
            grammar.pop(field, None)
        entry['forms'] = [f for f in entry['forms'] if f['tag'] != 'plural']
    if 'article' in patch:
        grammar['article'] = patch['article']
        if not patch.get('pluralOnly') and entry['lemma'] != 'Ferien':
            grammar['gender'] = {'der':'masculine','die':'feminine','das':'neuter'}[patch['article']]
    if patch.get('pluralOnly'):
        grammar.pop('gender',None)
    if 'plural' in patch:
        grammar['plural'] = patch['plural']
        entry['forms'] = [form for form in entry['forms'] if form['tag'] != 'plural']
        for form in (patch['plural'] or '').split(' / '):
            if form and form != entry['lemma']:
                entry['forms'].append({'text':form,'tag':'plural'})
    if 'genitive' in patch:
        grammar['genitive'] = patch['genitive']


def check_group(rows, by_id, patches, texts, release):
    result = []
    for row in rows:
        entry = by_id[row['id']]
        if any(entry[k] != row[k] for k in ('lemma','pos','grammar')) or entry['senses'] or entry.get('editorialStatus')!='headword_draft':
            raise ValueError('queue is stale for '+row['id'])
        definition, example = texts[row['lemma']]
        # Reject blanks, control characters and suspicious placeholder/identical text.
        if any(len(t)<12 or not re.search(r'[A-Za-zÄÖÜäöüß]',t) or not t.endswith(('.', '!', '?'))
               or unicodedata.normalize('NFC',t)!=t or any(ord(c)<32 for c in t) for t in (definition,example)):
            raise ValueError('invalid content for '+row['lemma'])
        if definition==example:
            raise ValueError('definition and example are identical')
        result.append((row['id'], definition, example, patches.get(row['lemma'], {})))
    return result


def apply(entries, queue, inputs, patches, release):
    by_id = {e['id']:e for e in entries}
    if len(by_id)!=len(entries):
        raise ValueError('duplicate record ID')
    words = [row['lemma'] for row in queue]
    if len(set(words))!=len(words) or len({row['id'] for row in queue})!=len(queue):
        raise ValueError('duplicate queue entry')
    texts = {}
    for path in inputs:
        for line in path.read_text(encoding='utf-8').splitlines():
            if not line.strip():
                continue
            word, definition, example = map(str.strip,line.split('|'))
            if word in texts:
                raise ValueError('duplicate editorial row '+word)
            texts[word] = (definition, example)
    if set(words).intersection(e['lemma'] for e in entries if e['senses']):
        raise ValueError('queue contains an already defined spelling')
    if set(texts)!=set(words) or not set(patches)<=set(words):
        raise ValueError('missing/unexpected material: '+str(set(words)^set(texts)))
    prior_pos = {row['lemma']: by_id[row['id']]['pos'] for row in queue}
    for word,patch in patches.items():
        if not isinstance(patch,dict) or not set(patch)<={'article','plural','genitive','note','pluralOnly','pos','properName'}:
            raise ValueError('unknown grammar patch: '+word)
        pos = prior_pos[word]
        if 'pos' in patch and ((pos,patch['pos']) not in {('adjective','adverb'),('adverb','preposition')}
                or not set(patch) <= {'pos','note'}):
            raise ValueError('invalid word class correction: '+word)
        if 'properName' in patch and (pos != 'noun' or patch['properName'] is not True
                or not set(patch) <= {'properName','note','genitive'}):
            raise ValueError('invalid proper name: '+word)
        if 'article' in patch and patch['article'] not in ('die','der','das'):
            raise ValueError('invalid article: '+word)
        if 'pluralOnly' in patch and (patch['pluralOnly'] is not True or patch.get('article')!='die' or not patch.get('plural')):
            raise ValueError('invalid plural-only noun: '+word)
        for key,value in patch.items():
            if key in ('pluralOnly','properName'): continue
            if key!='plural' or value is not None:
                if not isinstance(value,str) or not value.strip():
                    raise ValueError('empty grammar patch: '+word)
    old_examples = {s for e in entries for a in e['senses']+e.get('phrases',[]) for s in a['examples']}
    new_examples = [e[1] for e in texts.values()]
    if len(set(new_examples))!=len(new_examples) or old_examples.intersection(new_examples):
        raise ValueError('repeated example: '+str(old_examples.intersection(new_examples)))
    groups = defaultdict(list)
    for row in queue:
        groups[row['pos']].append(row)
    with ThreadPoolExecutor(max_workers=min(4,len(groups))) as pool:
        futures = [pool.submit(check_group,g,by_id,patches,texts,release) for g in groups.values()]
        checked = {item[0]:item for future in futures for item in future.result()}
    # Nothing is changed before every group validates successfully.
    for row in queue:
        entry = by_id[row['id']]
        _, definition, example, patch = checked[row['id']]
        grammar_patch(entry,patch)
        sense = {'id':entry['id']+'.1','definition':definition,'examples':[example],'labels':[],
                 'usageNote':(FIRST_NOTE + (' '+patch['note'] if 'note' in patch else ''))}
        entry['senses'].append(sense)
        entry['editorialStatus']='original_draft'
        entry['provenance'].append({'sourceId':'dsdc-original','scope':'Erste Lernbedeutung, Beispiel und ggf. Grammatik; weitere Bedeutungen ausstehend',
                                    'attribution':'DSDC redaktioneller Entwurf','reviewStatus':'draft','revision':'v'+release})
    return {'version':release,'headwords':len({e['lemma'] for e in entries}),'records':len(entries),
            'definedHeadwords':len({e['lemma'] for e in entries if e['senses']}),
            'headwordDrafts':sum(not e['senses'] for e in entries),
            'senses':sum(len(e['senses']) for e in entries),
            'emptySenses':sum(not s['examples'] for e in entries for s in e['senses']),
            'examples':sum(len(s['examples']) for e in entries for s in e['senses']+e.get('phrases',[])),
            'newHeadwords':len(queue),'newSenses':len(queue),'newExamples':len(queue),
            'newByPos':dict(Counter(by_id[row['id']]['pos'] for row in queue)),
            'grammarPatched':len(patches),'entries':[dict(id=r['id'],lemma=r['lemma'],pos=by_id[r['id']]['pos'],rank=r['rank']) for r in queue]}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest='cmd',required=True)
    p=sub.add_parser('plan')
    p.add_argument('--prior',type=Path,required=True);p.add_argument('--ranks',type=Path,required=True)
    p.add_argument('--count',type=int,required=True);p.add_argument('--exclude',nargs='*',default=[])
    p.add_argument('--dest',type=Path,required=True)
    b=sub.add_parser('build')
    b.add_argument('--prior',type=Path,required=True);b.add_argument('--queue',type=Path,required=True)
    b.add_argument('--input',type=Path,nargs='+',required=True);b.add_argument('--grammar',type=Path,required=True)
    b.add_argument('--release',required=True);b.add_argument('--out',type=Path,required=True);b.add_argument('--report',type=Path,required=True)
    b.add_argument('--compact', action='store_true', help='write schema 2 packs')
    b.add_argument('--short-articles', action='store_true', help='write schema 3 packs including compact core')
    b.add_argument('--short-nouns', action='store_true', help='schema 4 with lossless regular noun rows')
    b.add_argument('--inline-articles', action='store_true', help='schema 5 with short articles on their core records')
    b.add_argument('--dense-gzip', action='store_true', help='use libdeflate level 12 for smaller standard gzip packs')
    args=parser.parse_args()
    entries=load_dictionary(args.prior)
    if args.cmd=='plan':
        if args.count<=0: raise ValueError('count must be positive')
        write_queue(args.dest,plan(entries,args.ranks,args.count,set(args.exclude)))
        return
    report=apply(entries,read_json(args.queue),args.input,read_json(args.grammar),args.release)
    core,content=encode(entries,args.release,compact=args.compact,short_articles=args.short_articles,short_nouns=args.short_nouns,inline_articles=args.inline_articles)
    if decode(core, content)!=entries:
        raise ValueError('encoding round trip changed records')
    if (args.out/'dictionary.json.gz').exists():
        raise ValueError('choose a versioned output without legacy dictionary')
    args.out.mkdir(parents=True,exist_ok=True)
    write_gzip(args.out/'dictionary-core.json.gz',core,dense=args.dense_gzip)
    write_gzip(args.out/'dictionary-content.json.gz',content,dense=args.dense_gzip)
    report['compressedDictionaryBytes']=sum((args.out/n).stat().st_size for n in ('dictionary-core.json.gz','dictionary-content.json.gz'))
    report['sourceTableSize']=len(core['sources'])
    args.report.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print({k:v for k,v in report.items() if k!='entries'})


if __name__=='__main__':
    main()
