"""Verify the lexical release, unchanged unrelated records and all audio mappings."""
import gzip,json
from pathlib import Path
root=Path(__file__).resolve().parents[1];prior=root/'assets/0.8.1';current=root/'assets/0.9.0'
def read(path):return json.loads(gzip.decompress(path.read_bytes()))
before=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
old=read(prior/'audio-index.json.gz');new=read(current/'audio-index.json.gz')
assert new['model']==old['model']
for key in ('clips','compatibility','legacySynthetic'):
    assert set(old[key])==set(new[key])
    for k,v in old[key].items():
        assert (prior/v).resolve()==(current/new[key][k]).resolve()
        assert (current/new[key][k]).is_file()
assert len(new['compatibility'])==144
data=read(current/'dictionary.json.gz')
assert len(data)==2323 and len({e['lemma'] for e in data})==2047
assert sum(len(e['senses']) for e in data)==7231
report=json.loads((root/'data-reports/v090_editorial.json').read_text())
old={e['id']:e for e in before};new={e['id']:e for e in data}
batch={r['id'] for r in report}
assert set(old)<=set(new)
assert set(new)-set(old)=={r['id'] for r in report if r['new']}
assert all(new[k]==v for k,v in old.items() if k not in batch)
for r in report:
    e=new[r['id']]
    assert len(e['senses'])==r['newSenses']
    assert e['editorialStatus']=='original_draft'
    assert all(len(s['examples'])==3 and len(s['collocations'])>=3 and s['definition'] and s['pattern'] for s in e['senses'])
    if r['new']:assert not e['pronunciation']['audio'] and e['lemma'] not in read(current/'audio-index.json.gz')['clips']
    else:assert e['pronunciation']==old[e['id']]['pronunciation']
assert sum(r['newExamples']-r['oldExamples'] for r in report)==87

assert sum((current/n).stat().st_size for n in ['dictionary.json.gz','audio-index.json.gz','search.mjs','main.mjs','study.mjs'])+(root/'index.html').stat().st_size<1000000
print('PASS original lexical batch, untouched unrelated entries, preserved audio and initial payload below 1 MB')
