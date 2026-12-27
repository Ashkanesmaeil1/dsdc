"""Verify the v0.9.3 pilot, data boundaries, example coverage and audio regression."""
from pathlib import Path
import gzip,json,unicodedata,collections
root=Path(__file__).resolve().parents[1];prior=root/'assets/0.9.2';current=root/'assets/0.9.3'
def read(p):return json.loads(gzip.decompress(p.read_bytes()))
before=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
oldIndex=read(prior/'audio-index.json.gz');index=read(current/'audio-index.json.gz')
assert index==oldIndex
for section in ('clips','compatibility','legacySynthetic'):
    for k,v in index[section].items():
        assert (current/v).resolve()==(prior/v).resolve() and (current/v).is_file()
assert len(index['compatibility'])==144
old={e['id']:e for e in before};new={e['id']:e for e in data}
r=json.loads((root/'data-reports/v093_editorial.json').read_text())
batch={e['id']:e for e in r['entries']}
assert len(data)==2443 and len({unicodedata.normalize('NFC',e['lemma']) for e in data})==2167
assert set(old)<=set(new);assert set(new)-set(old)=={x['id'] for x in batch.values() if x['new']}
assert all(new[k]==v for k,v in old.items() if k not in batch)
assert sum(len(e['senses']) for e in data)==7383
assert sum(not s['examples'] for e in data for s in e['senses'])==5769
examples=lambda entries:sum(len(s['examples']) for e in entries for s in e['senses']+e.get('phrases',[]))
assert examples(data)-examples(before)==366
assert r['newHeadwords']==50 and r['repairedSenses']==57 and r['newSenses']==65 and r['newExamples']==366
new_sentences=[]
for eid,row in batch.items():
    e=new[eid]
    if row['new']:
        assert e['lemma'] not in index['clips'] and not e['pronunciation']['audio']
        assert e['editorialStatus']=='original_draft'
        assert len(e['senses'])==row['newSenses']
        for s in e['senses']:
            assert s['examples'] and len(s['examples'])==3 and len(s['collocations'])>=3
            new_sentences.extend(s['examples'])
    else:
        original=old[eid]
        assert {k:v for k,v in e.items() if k not in ('senses','provenance')}=={k:v for k,v in original.items() if k not in ('senses','provenance')}
        assert len(original['senses'])==len(e['senses'])
        for x,y in zip(original['senses'],e['senses']):
            assert x['id']==y['id']
            if x['id'] in row['repairedSenses']:
                assert not x['examples'] and len(y['examples'])==3 and len(y['collocations'])>=3
                new_sentences.extend(y['examples'])
            else:assert x==y
assert len(new_sentences)==366 and len(set(new_sentences))==366
existing_examples={s for e in before for sense in e['senses']+e.get('phrases',[]) for s in sense['examples']}
assert not existing_examples.intersection(new_sentences)
size=sum((current/n).stat().st_size for n in ['dictionary.json.gz','audio-index.json.gz','search.mjs','main.mjs','study.mjs'])+(root/'index.html').stat().st_size
assert size<1050000  # Explicit temporary size budget for the content pilot; actual device benchmarking pending.
print('PASS original batch and stable IDs, 50 new lemmas, 57 gap repairs, 366 unique new examples, immutable audio, initial bytes',size)
