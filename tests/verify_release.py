"""Verify the accelerated editorial release against v0.9.10 and its packed assets."""
from pathlib import Path
import copy,json,sys,unicodedata
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
from bulk_editorial import load_dictionary,read_json,read_gzip,encode,decode,apply
prior=root/'assets/0.9.10';current=root/'assets/0.9.11'
before=load_dictionary(prior);data=load_dictionary(current)
report=read_json(root/'data-reports/v0911_meanings.json')
queue=read_json(root/'editorial/v0911/queue.json')
patches=read_json(root/'editorial/v0911/grammar.json')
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
    if b['pos']=='noun' and b['lemma']!='Gefangener':
        assert b['grammar']['article'] in ('der','die','das'),b['id']
    if b['lemma']=='Gefangener':assert 'der Gefangene' in b['senses'][0]['usageNote']
    if b['lemma'] in ('Geschwister','Süßigkeiten','Pommes'):assert 'gender' not in b['grammar'] and b['grammar']['article']=='die'
    assert len(b['senses'])==1 and b['senses'][0]['id']==b['id']+'.1'
    s=b['senses'][0];assert s['definition'] and len(s['examples'])==1
    assert 'Erstbedeutung' in s['usageNote']
    new_examples.extend(s['examples'])
assert len(ids)==report['newHeadwords']==1000 and len(set(new_examples))==len(new_examples)==1000
assert not old_examples.intersection(new_examples)
assert len({e['lemma'] for e in data if e['senses']})==report['definedHeadwords']==3887
assert sum(not e['senses'] for e in data)==report['headwordDrafts']==16113
assert sum(len(e['senses']) for e in data)==report['senses']==9256
assert sum(not s['examples'] for e in data for s in e['senses'])==report['emptySenses']==5769
assert sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[]))==report['examples']==6559
# Rebuild in memory and verify complete equality, including original source metadata.
rebuilt=copy.deepcopy(before)
check=apply(rebuilt,queue,sorted((root/'editorial/v0911').glob('batch*.psv')),patches,'0.9.11')
assert rebuilt==data
assert check=={k:v for k,v in report.items() if k not in {'sourceTableSize','compressedDictionaryBytes'}}
assert decode(*encode(data,'0.9.11'))==data
index=read_gzip(current/'audio-index.json.gz')
assert (current/'audio-index.json.gz').read_bytes()==(prior/'audio-index.json.gz').read_bytes()
for section in ('clips','compatibility','legacySynthetic'):
    for v in index[section].values():assert (current/v).is_file() and (current/v).resolve()==(prior/v).resolve()
size=sum((current/n).stat().st_size for n in ['dictionary-core.json.gz','dictionary-content.json.gz','dictionary.mjs','audio-index.json.gz','search.mjs','main.mjs','study.mjs'])+(root/'index.html').stat().st_size
assert size<1650000
print('PASS 1000 words, examples and stable 20,278 records, source metadata, reproducible pack round trip, audio, initial bytes',size)
