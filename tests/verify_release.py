"""Validate the first meaning batch and the unchanged contents of v0.9.7."""
from pathlib import Path
import gzip,json,unicodedata,collections
root=Path(__file__).resolve().parents[1]
prior=root/'assets/0.9.7';current=root/'assets/0.9.8'
def read(p):return json.loads(gzip.decompress(p.read_bytes()))
before=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
report=json.loads((root/'data-reports/v098_meanings.json').read_text())
updated={item['id']:item for item in report['entries']}
assert len(updated)==100 and len(data)==len(before)==20276
assert [e['id'] for e in data]==[e['id'] for e in before]
ids={e['id'] for e in data}
assert len(ids)==len(data) and set(updated)<=ids
assert len({unicodedata.normalize('NFC',e['lemma']) for e in data})==20000
assert len({e['lemma'] for e in data if e['senses']})==report['definedHeadwords']==2267
assert sum(not e['senses'] for e in data)==report['headwordDrafts']==17733
old_sentences={x for e in before for s in e['senses']+e.get('phrases',[]) for x in s['examples']}
sentences=[];newids=set()
for a,b in zip(before,data):
    if b['id'] not in updated:
        assert a==b
        continue
    assert not a['senses'] and a['editorialStatus']=='headword_draft'
    assert b['editorialStatus']=='original_draft' and b['provenance'][:-1]==a['provenance']
    assert b['provenance'][-1]['reviewStatus']=='draft'
    assert all(b[k]==v for k,v in a.items() if k not in {'grammar','forms','editorialStatus','senses','provenance'})
    assert b['forms'][:len(a['forms'])]==a['forms']
    assert len(b['senses'])==updated[b['id']]['newSenses']>0
    for s in b['senses']:
        assert s['definition'].strip() and s['pattern'].strip() and len(s['examples'])==3
        assert len(set(s['collocations']))==3 and all(x.strip() for x in s['collocations']+s['examples'])
        newids.add(s['id']);sentences.extend(s['examples'])
assert len(newids)==report['newSenses']==160
assert not newids.intersection(s['id'] for e in before for s in e['senses'])
assert len(set(sentences))==len(sentences)==480
assert not old_sentences.intersection(sentences),old_sentences.intersection(sentences)
assert sum(len(e['senses']) for e in data)==report['senses']==7543
assert sum(not s['examples'] for e in data for s in e['senses'])==5769
assert sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[]))==4420
assert report['newByPos']==dict(collections.Counter(e['pos'] for e in data if e['id'] in updated))
assert (current/'audio-index.json.gz').read_bytes()==(prior/'audio-index.json.gz').read_bytes()
index=read(current/'audio-index.json.gz')
for section in ('clips','compatibility','legacySynthetic'):
    for v in index[section].values():assert (current/v).is_file() and (current/v).resolve()==(prior/v).resolve()
size=sum((current/n).stat().st_size for n in ['dictionary.json.gz','audio-index.json.gz','search.mjs','main.mjs','study.mjs'])+(root/'index.html').stat().st_size
assert size<1650000
print('PASS 100 previously empty headwords, 160 meanings, 480 unique examples, stable IDs, existing data and audio, bytes',size)
