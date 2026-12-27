"""Verify the immutable lexical and audio baseline of the learning release."""
import gzip,json
from pathlib import Path
root=Path(__file__).resolve().parents[1];prior=root/'assets/0.8.0';current=root/'assets/0.8.1'
def read(path):return json.loads(gzip.decompress(path.read_bytes()))
assert (current/'dictionary.json.gz').read_bytes()==(prior/'dictionary.json.gz').read_bytes()
old=read(prior/'audio-index.json.gz');new=read(current/'audio-index.json.gz')
assert new['model']==old['model']
for key in ('clips','compatibility','legacySynthetic'):
    assert set(old[key])==set(new[key])
    for k,v in old[key].items():
        assert (prior/v).resolve()==(current/new[key][k]).resolve()
        assert (current/new[key][k]).is_file()
assert len(new['compatibility'])==144
data=read(current/'dictionary.json.gz')
assert len(data)==2309 and len({e['lemma'] for e in data})==2033
assert sum(len(e['senses']) for e in data)==7207
assert sum((current/n).stat().st_size for n in ['dictionary.json.gz','audio-index.json.gz','search.mjs','main.mjs','study.mjs'])+(root/'index.html').stat().st_size<1000000
print('PASS unchanged dictionary, all audio paths and provenance, initial payload below 1 MB')
