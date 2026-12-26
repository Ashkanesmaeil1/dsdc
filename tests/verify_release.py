"""Verify the deployed data archive and all audio references."""
import gzip,json
from pathlib import Path
A=Path(__file__).resolve().parents[1]/'assets'/'0.5.0'
def read(name):return json.loads(gzip.decompress((A/name).read_bytes()))
entries=read('dictionary.json.gz')
index=read('audio-index.json.gz')['clips']
assert len(entries)==2284 and len({e['lemma'] for e in entries})==2010
assert sum(len(e['senses']) for e in entries)==6850
packets={name:read(name) for name in set(index.values())}
assert set().union(*(set(v) for v in packets.values()))==set(index)
assert len(index)==2010
for e in entries:
    keys=[a['clipKey'] for a in e['pronunciation']['audio']] or [e['lemma']]
    for key in keys:
        url=packets[index[key]][key]
        assert url.startswith(('data:audio/ogg;base64,','data:audio/mpeg;base64,'))
print('PASS all records, audio packets and clip references')
