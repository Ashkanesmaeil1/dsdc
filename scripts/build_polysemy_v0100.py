"""Reproducible first polysemy pass. Run from the repository root."""
import json
from pathlib import Path
import re
import unicodedata

from bulk_editorial import FIRST_NOTE, decode, encode, load_dictionary, write_gzip

SOURCE = Path('editorial/v0100')
PRIOR = Path('assets/0.9.20')
RELEASE = '0.10.0'
TARGET = Path('assets') / RELEASE
REPORT = Path('data-reports/v0100_polysemy.json')
PERSONS = ('1sg', '2sg', '3sg', '1pl', '2pl', '3pl')
AUX = {'haben': 'habe hast hat haben habt haben'.split(),
       'sein': 'bin bist ist sind seid sind'.split()}
# Broad citation forms. All prefixes here are separable and stressed.
PREFIX = {'ab': 'ˈap', 'an': 'ˈan', 'auf': 'ˈaʊ̯f', 'aus': 'ˈaʊ̯s',
          'durch': 'ˈdʊʁç', 'ein': 'ˈaɪ̯n', 'los': 'ˈloːs', 'nach': 'ˈnaːx',
          'vor': 'ˈfoːɐ̯', 'zurück': 't͡suˈʁʏk'}
CREDIT = {'sourceId': 'dsdc-original', 'revision': 'v' + RELEASE,
          'attribution': 'DSDC redaktioneller Entwurf', 'reviewStatus': 'draft',
          'scope': 'Bedeutungen, Beispiele, Satzmuster, Aussprache und Verbformen'}


def lines(path):
    for line in path.read_text(encoding='utf-8').splitlines():
        if not line:
            continue
        if not line.isprintable() or line != unicodedata.normalize('NFC', line):
            raise ValueError(f'Invalid input in {path}: {line}')
        yield line


def paradigms():
    tables = {}
    for line in lines(SOURCE / 'paradigms.psv'):
        base, ipa, part, imperative, present, past, subj = line.split('|')
        forms = [t.split() for t in (present, past, past if subj == '=' else subj)]
        if (base in tables or not ipa or not part or not imperative.split()
                or any(len(t) != 6 for t in forms) or forms[0][3] != base):
            raise ValueError('Invalid paradigm: ' + base)
        tables[base] = (ipa, part, imperative.split(), *forms)
    return tables


# Only verbs with a relevant personal reflexive reading in this batch.
# A reflexive use in one sense does not make the entire verb reflexive.
REFLEXIVE = {
    'acc': {'einstellen', 'abgeben', 'anstellen', 'einsetzen', 'anlegen', 'ausgeben',
            'aufstellen', 'anschließen', 'absetzen', 'einrichten', 'aufsetzen'},
    'dat': {'vorkommen', 'vornehmen'},
}
PRONOUNS = {'acc': 'mich dich sich uns euch sich'.split(),
            'dat': 'mir dir sich uns euch sich'.split()}


def inflect(lemma, auxiliary, tables):
    # Match the entire base to distinguish, for example, zurück- from zu-.
    prefixes = [p for p in PREFIX if lemma.startswith(p) and lemma[len(p):] in tables]
    if len(prefixes) != 1 or auxiliary not in (*AUX, 'both'):
        raise ValueError('Unrecognized verb: ' + lemma)
    prefix, = prefixes
    base = lemma[len(prefix):]
    ipa, part, imperatives, present, past, subj = tables[base]
    part = prefix + part
    table, forms, indexed = {}, [], {lemma}

    def index(text, tag):
        # Mirror createSearch: index each spelling once, keeping the first
        # tag. The table still records every person and tense.
        if text not in indexed:
            indexed.add(text)
            forms.append({'text': text, 'tag': tag})

    for i, person in enumerate(PERSONS):
        row = table[person] = {}
        for name, tag, series in [('present', 'present', present), ('past', 'past', past),
                                  ('subjunctive', 'subjunctive-ii', subj)]:
            row[name] = series[i] + ' ' + prefix
            index(row[name], tag + '.' + person)
            index(prefix + series[i], tag + '.' + person + '.subordinate')
        perfect = []
        for aux in (AUX if auxiliary == 'both' else [auxiliary]):
            text = AUX[aux][i] + ' ' + part
            index(text, 'perfect.' + person + ('.' + aux if auxiliary == 'both' else ''))
            perfect.append(text)
        row['perfect'] = ' / '.join(perfect)

    for case, verbs in REFLEXIVE.items():
        if lemma not in verbs:
            continue
        index('sich ' + lemma, 'reflexive.infinitive')
        for person, pronoun in zip(PERSONS, PRONOUNS[case]):
            for tense in ('present', 'past', 'perfect'):
                form = table[person][tense]
                index(form.replace(' ', ' ' + pronoun + ' ', 1), f'{tense}.{person}.reflexive')
    index(part, 'participle')
    index(prefix + 'zu' + base, 'zu-infinitive')
    for imp in imperatives:
        index(imp + ' ' + prefix, 'imperative.2sg')
    index(present[4] + ' ' + prefix, 'imperative.2pl')
    index(base + ' Sie ' + prefix, 'imperative.formal')
    grammar = {'past': table['3sg']['past'], 'participle': part, 'auxiliary': auxiliary,
               'separable': True, 'conjugation': table}
    return grammar, forms, PREFIX[prefix] + 'ˌ' + ipa


def articles(paths):
    for path in paths:
        article = None
        for line in lines(path):
            if line.startswith('['):
                if article is not None:
                    yield article
                header = re.fullmatch(r'\[([a-zäöüß·]+) (haben|sein|both)\]', line)
                if not header:
                    raise ValueError('Invalid header: ' + line)
                article = (*header.groups(), [])
            elif article is None:
                raise ValueError('Missing header: ' + line)
            else:
                article[2].append(line.split('|'))
        if article is not None:
            yield article


def senses_for(entry, rows, used):
    key = entry['id']
    old, = entry['senses']
    if (len(rows) < 2 or old['id'] != key + '.1' or old['usageNote'] != FIRST_NOTE
            or len(old['examples']) != 1 or old['labels'] or set(old) != {
                'id', 'definition', 'usageNote', 'labels', 'examples'}):
        raise ValueError('Expected one initial draft: ' + key)
    senses, definitions = [], set()
    for i, row in enumerate(rows, 1):
        if len(row) not in (5, 6) or any(t != t.strip() or not t for t in row):
            raise ValueError(f'Invalid fields for {key}: {row}')
        pattern, definition, first, second, third, *note = row
        if (first == '=') != (i == 1) or definition.casefold() in definitions:
            raise ValueError('Missing original or duplicate meaning: ' + key)
        definitions.add(definition.casefold())
        examples = [old['examples'][0] if i == 1 else first, second, third]
        for text in [definition, *examples, *note]:
            if text[-1] not in '.!?' or '~' in text or '=' in text:
                raise ValueError(f'Invalid text for {key}: {text}')
        for text in examples[1 if i == 1 else 0:]:
            if text.casefold() in used:
                raise ValueError('Duplicate example: ' + text)
            used.add(text.casefold())
        sense = {'id': f'{key}.{i}', 'pattern': pattern, 'definition': definition,
                 'examples': examples, 'labels': []}
        if note:
            sense['usageNote'] = note[0]
        senses.append(sense)
    return senses


def totals(entries):
    return dict(records=len(entries), headwords=len({e['lemma'] for e in entries}),
                definedHeadwords=len({e['lemma'] for e in entries if e['senses']}),
                multipleSenseRecords=sum(len(e['senses']) > 1 for e in entries),
                senses=sum(len(e['senses']) for e in entries),
                emptySenses=sum(not s['examples'] for e in entries for s in e['senses']),
                examples=sum(len(s['examples']) for e in entries
                             for s in e['senses'] + e.get('phrases', [])))


def apply(entries, paths):
    before = totals(entries)
    by_id = {e['id']: e for e in entries}
    used = {ex.casefold() for e in entries for s in e['senses'] + e.get('phrases', [])
            for ex in s['examples']}
    tables, edited = paradigms(), []
    for syllables, auxiliary, rows in articles(paths):
        lemma = syllables.replace('·', '')
        key = lemma + '.v'
        entry = by_id[key]
        if (entry['lemma'] != lemma or entry['pos'] != 'verb' or entry['forms']
                or entry['grammar'] or entry['syllables'] != lemma or entry['pronunciation']['ipa']
                or entry['editorialStatus'] != 'original_draft'):
            raise ValueError('Unexpected prior data: ' + key)
        senses = senses_for(entry, rows, used)
        grammar, forms, ipa = inflect(lemma, auxiliary, tables)
        entry.update(syllables=syllables, grammar=grammar, forms=forms, senses=senses)
        entry['pronunciation']['ipa'] = ipa
        entry['provenance'].append(CREDIT.copy())
        edited.append(dict(id=key, lemma=lemma, senses=len(senses), examples=3 * len(senses),
                           searchForms=len({f['text'] for f in forms})))
    if len(edited) != 50:
        raise ValueError('Incomplete batch')
    after = totals(entries)
    return dict(version=RELEASE, before=before, after=after, editedVerbs=len(edited),
                newSenses=after['senses'] - before['senses'],
                newExamples=after['examples'] - before['examples'],
                searchForms=sum(e['searchForms'] for e in edited), entries=edited)


def pack(entries):
    core, content = encode(entries, RELEASE, inline_articles=True)
    # Adjacent records with similar fields compress better. Only the external
    # articles are reordered. The decoder joins them by ID, never by position.
    def group(entry):
        credits = entry.get('provenance', [])
        revision = credits[-1].get('revision', '') if credits else ''
        return revision, entry['pos']

    groups = {e['id']: group(e) for e in entries}
    content['articles'].sort(key=lambda row: groups[row[0] if isinstance(row, list) else row['id']])
    return core, content


def main():
    entries = load_dictionary(PRIOR)
    report = apply(entries, sorted(SOURCE.glob('verbs-*.psv')))
    core, content = pack(entries)
    if decode(core, content) != entries:
        raise ValueError('Pack changed dictionary data')
    TARGET.mkdir(exist_ok=True)
    for name in ('audio-index.json.gz', 'dictionary.mjs', 'study.mjs', 'search.mjs'):
        (TARGET / name).write_bytes((PRIOR / name).read_bytes())
    main_module = (PRIOR / 'main.mjs').read_text(encoding='utf-8')
    (TARGET / 'main.mjs').write_text(main_module.replace(PRIOR.name, RELEASE), encoding='utf-8')
    for part, data in [('core', core), ('content', content)]:
        write_gzip(TARGET / f'dictionary-{part}.json.gz', data, dense=True)
    report['compressedDictionaryBytes'] = sum(p.stat().st_size for p in TARGET.glob('dictionary-*.gz'))
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print({k: v for k, v in report.items() if k != 'entries'})


if __name__ == '__main__':
    main()
