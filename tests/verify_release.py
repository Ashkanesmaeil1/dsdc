"""Verify deployed v0.6.7 archive, audio integrity and v0.6.6 regression."""
import gzip,json,base64,hashlib
from pathlib import Path
A=Path(__file__).resolve().parents[1]/'assets'
def read(p):return json.loads(gzip.decompress(p.read_bytes()))
prior=A/'0.6.6';current=A/'0.6.7'; old=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
oldIndex=read(prior/'audio-index.json.gz')['clips'];newIndex=read(current/'audio-index.json.gz')['clips']
words=set('ausziehen umziehen einkaufen aufräumen frühstücken vorbereiten mitbringen abholen'.split())
assert len(data)==2298 and len(old)==2292 and len({e['lemma'] for e in data})==2022
assert sum(len(e['senses']) for e in data)==7153
assert sum(len(p['examples']) for e in data for p in e['senses']+e.get('phrases',[]))==2712
assert len(oldIndex)==2017 and len(newIndex)==2023
oldMap={e['id']:e for e in old}
assert set(oldMap) <= {e['id'] for e in data}
assert {e['id'] for e in data}-set(oldMap)=={'ausziehen.verb','umziehen.verb','umziehen.verb_2','aufraumen.verb','fruhstucken.verb','vorbereiten.verb'}
for e in data:
 before=oldMap.get(e['id'])
 if before is None: assert e['lemma'] in {'ausziehen','umziehen','aufräumen','frühstücken','vorbereiten'} and e['pos']=='verb'
 if e['lemma'] not in words:assert e==before,e['id']
 elif e['pos']!='verb':assert {k:v for k,v in e.items() if k!='pronunciation'}=={k:v for k,v in before.items() if k!='pronunciation'},e['id']
 # All eight new entries have playable original recordings.
 if e['lemma'] in words and e['pos']=='verb':
  assert len(e['grammar']['conjugation'])==6 and all('perfect' in v for v in e['grammar']['conjugation'].values())
  assert e['pronunciation']['audio']
  assert all(a['creator']=='Jeuwre' and a['license']=='CC BY-SA 4.0' for a in e['pronunciation']['audio'])
byId={e['id']:e for e in data}
assert byId['ausziehen.verb']['grammar']['separable']
assert byId['umziehen.verb']['grammar']['separable']
assert not byId['umziehen.verb_2']['grammar']['separable']
assert byId['umziehen.verb']['pronunciation']['audio'][0]['clipKey']!=byId['umziehen.verb_2']['pronunciation']['audio'][0]['clipKey']
oldPackets={name:read(prior/name) for name in set(oldIndex.values())}
newPackets={name:read(current/name) for name in set(newIndex.values())}
for key,name in newIndex.items():
 clip=newPackets[name][key]
 if key in oldIndex:assert clip==oldPackets[oldIndex[key]][key],key
 else:
  raw=base64.b64decode(clip.split(',')[1]);assert (clip.startswith('data:audio/ogg;base64,') and raw[:4]==b'OggS') or (clip.startswith('data:audio/wav;base64,') and raw[:4]==b'RIFF' and raw[8:12]==b'WAVE')
  assert key=='recording:'+hashlib.sha256(clip.encode()).hexdigest()
assert set(oldIndex)-set(newIndex)==words-{"ausziehen","umziehen","aufräumen","frühstücken","vorbereiten"}
assert len(set(newIndex)-set(oldIndex) )==9
for e in data:
 keys=[a['clipKey'] for a in e['pronunciation']['audio']] or [e['lemma']]
 for key in keys: assert key in newIndex,(e['id'],key)
print('PASS unchanged lexical records and audio bytes outside the eight verbs; all 9 new licensed recordings and 2023 active audio payloads.')
