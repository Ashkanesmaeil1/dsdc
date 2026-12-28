"""Verify the accelerated editorial release against v0.9.16 and its packed assets."""
from pathlib import Path
import copy,json,sys,unicodedata
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
from bulk_editorial import compact_article,expand_article,load_dictionary,read_json,read_gzip,encode,decode,apply
prior=root/'assets/0.9.16';current=root/'assets/0.9.17'
before=load_dictionary(prior);data=load_dictionary(current)
report=read_json(root/'data-reports/v0917_meanings.json')
queue=read_json(root/'editorial/v0917/queue.json')
patches=read_json(root/'editorial/v0917/grammar.json')
ids={r['id'] for r in queue}
assert len(before)==len(data)==20278
assert [e['id'] for e in before]==[e['id'] for e in data]
assert len({e['id'] for e in data})==len(data)
assert len({unicodedata.normalize('NFC',e['lemma']) for e in data})==report['headwords']==20000
old_examples={ex for e in before for s in e['senses']+e.get('phrases',[]) for ex in s['examples']}
new_examples=[]
for a,b in zip(before,data):
    if a['id'] not in ids:
        assert a==b,a['id']
        continue
    assert a['editorialStatus']=='headword_draft' and not a['senses']
    assert b['editorialStatus']=='original_draft'
    assert b['provenance'][:-1]==a['provenance'] and b['provenance'][-1]['reviewStatus']=='draft'
    assert all(b[k]==v for k,v in a.items() if k not in {'senses','grammar','forms','editorialStatus','provenance'})
    if a['lemma'] not in patches:
        assert a['grammar']==b['grammar'] and a['forms']==b['forms']
    if b['pos']=='noun':
        assert b['grammar']['article'] in ('der','die','das'),b['id']
    assert len(b['senses'])==1 and b['senses'][0]['id']==b['id']+'.1'
    s=b['senses'][0];assert s['definition'] and len(s['examples'])==1
    assert 'Erstbedeutung' in s['usageNote']
    new_examples.extend(s['examples'])
assert len(ids)==report['newHeadwords']==2000 and len(set(new_examples))==len(new_examples)==2000
assert not old_examples.intersection(new_examples)
assert len({e['lemma'] for e in data if e['senses']})==report['definedHeadwords']==13887
assert sum(not e['senses'] for e in data)==report['headwordDrafts']==6113
assert sum(len(e['senses']) for e in data)==report['senses']==19256
assert sum(not s['examples'] for e in data for s in e['senses'])==report['emptySenses']==5769
assert sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[]))==report['examples']==16559
# Rebuild in memory and verify complete equality, including original source metadata.
rebuilt=copy.deepcopy(before)
check=apply(rebuilt,queue,sorted((root/'editorial/v0917').glob('batch*.psv')),patches,'0.9.17')
assert rebuilt==data
assert check=={k:v for k,v in report.items() if k not in {'sourceTableSize','compressedDictionaryBytes'}}
assert decode(*encode(data,'0.9.17'))==data
assert decode(*encode(data,'0.9.17',compact=True))==data
compact=encode(data,'0.9.17',short_articles=True)
assert sum(isinstance(a,list) for a in compact[1]['articles'])==11500
assert decode(*compact)==data
assert compact==(read_gzip(current/'dictionary-core.json.gz'),read_gzip(current/'dictionary-content.json.gz'))
# Editing any detail outside the short format must preserve the entire article.
short=next(a for a in compact[1]['articles'] if isinstance(a,list) and len(a)==4)
sample=expand_article(short)
assert compact_article(sample)==short
for change in ('example','sense','label','phrases','id','extra'):
    article=copy.deepcopy(sample)
    first=article['senses'][0]
    if change=='example': first['examples'].append('Ein weiteres Beispiel.')
    if change=='sense': article['senses'].append(dict(first, id=article['id']+'.2'))
    if change=='label': first['labels'].append('regional')
    if change=='phrases': article['phrases']=[]
    if change=='id': first['id']=article['id']+'.other'
    if change=='extra': first['synonyms']=['Probe']
    assert compact_article(article)==article
for malformed in (short[:2], short[:2]+[''], short[:3]+[None], short+['unexpected']):
    try:
        expand_article(malformed)
    except ValueError:
        continue
    raise AssertionError('invalid short article accepted')
print('PASS complex and extended articles retain every field, malformed short records rejected')
index=read_gzip(current/'audio-index.json.gz')
assert (current/'audio-index.json.gz').read_bytes()==(prior/'audio-index.json.gz').read_bytes()
for section in ('clips','compatibility','legacySynthetic'):
    for v in index[section].values():assert (current/v).is_file() and (current/v).resolve()==(prior/v).resolve()
size=sum((current/n).stat().st_size for n in ['dictionary-core.json.gz','dictionary-content.json.gz','dictionary.mjs','audio-index.json.gz','search.mjs','main.mjs','study.mjs'])+(root/'index.html').stat().st_size
assert size<1650000
print('PASS 2000 words, examples and stable 20,278 records, source metadata, reproducible pack round trip, audio, initial bytes',size)


assert len(patches)==report['grammarPatched']==310
assert len(set(a['lemma'] for a in before if a['id'] in ids))==2000
assert report['newByPos']=={'noun':1363,'verb':389,'adjective':248}
assert len({e['lemma'] for e in data if e['senses']})-len({e['lemma'] for e in before if e['senses']})==2000
added=[e for e in data if e['id'] in ids]
assert all(e['provenance'][-1]['revision']=='v0.9.17' for e in added)
assert all('~' not in t and '|' not in t for e in added for t in (e['senses'][0]['definition'],e['senses'][0]['examples'][0]))
assert len(set(e['senses'][0]['definition'] for e in added))==2000
assert all(e['lemma'].casefold() in e['senses'][0]['examples'][0].casefold() for e in added if e['pos']!='verb')
assert all(e['senses']==b['senses'] for e,b in zip(data,before) if b['senses'])
print('PASS 2,000 newly defined spellings, distinct definitions, prior senses and release metadata')
# Check corrected noun paradigms and ensure stale imported plurals no longer resolve as forms.
for word,expected in {'Schweinestall':'Schweineställe','Traummann':'Traummänner',
                      'Vergnügungspark':'Vergnügungsparks','Spektrum':'Spektren',
                      'Bauteil':'Bauteile','Stammgast':'Stammgäste','Wegweiser':'Wegweiser',
                      'Otter':'Otter','Karat':'Karat','Laderaum':'Laderäume',
                      'Mindestlohn':'Mindestlöhne','Verfallsdatum':'Verfallsdaten',
                      'Blutkreislauf':'Blutkreisläufe','Fuhrpark':'Fuhrparks',
                      'Führungskraft':'Führungskräfte','Autohaus':'Autohäuser'}.items():
    e=next(r for r in data if r['lemma']==word)
    assert e['grammar']['plural']==expected
    assert [f['text'] for f in e['forms'] if f['tag']=='plural']==([] if word==expected else [expected])
for e in added:
    patch=patches.get(e['lemma'],{})
    if patch.get('pluralOnly'):
        assert 'gender' not in e['grammar'] and e['grammar']['article']=='die'
    if 'note' in patch:
        assert e['senses'][0]['usageNote'].endswith(patch['note'])
print('PASS corrected noun paradigms, plural-only articles and usage notes')
