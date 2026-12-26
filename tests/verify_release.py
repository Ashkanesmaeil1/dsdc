"""Verify deployed v0.6.6 archive, audio integrity and v0.6.5 regression."""
import gzip,json,base64,hashlib
from pathlib import Path
A=Path(__file__).resolve().parents[1]/'assets'
def read(p):return json.loads(gzip.decompress(p.read_bytes()))
prior=A/'0.6.5';current=A/'0.6.6'; old=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
oldIndex=read(prior/'audio-index.json.gz')['clips'];newIndex=read(current/'audio-index.json.gz')['clips']
words=set('essen trinken kochen backen waschen putzen duschen anziehen'.split())
assert len(data)==2292 and len(old)==2288 and len({e['lemma'] for e in data})==2017
assert sum(len(e['senses']) for e in data)==7115
assert sum(len(p['examples']) for e in data for p in e['senses']+e.get('phrases',[]))==2609
assert len(oldIndex)==2014 and len(newIndex)==2017
oldMap={e['id']:e for e in old}
assert set(oldMap) <= {e['id'] for e in data}
assert {e['id'] for e in data}-set(oldMap)=={'backen.verb','backen.verb_2','putzen.verb','duschen.verb'}
for e in data:
 before=oldMap.get(e['id'])
 if before is None: assert e['lemma'] in {'backen','putzen','duschen'} and e['pos']=='verb'
 if e['lemma'] not in words:assert e==before,e['id']
 elif e['pos']!='verb':assert {k:v for k,v in e.items() if k!='pronunciation'}=={k:v for k,v in before.items() if k!='pronunciation'},e['id']
 # All eight new entries have playable original recordings.
 if e['lemma'] in words and e['pos']=='verb':
  assert len(e['grammar']['conjugation'])==6 and all('perfect' in v for v in e['grammar']['conjugation'].values())
  assert e['pronunciation']['audio']
  assert all(a['creator']=='Jeuwre' and a['license']=='CC BY-SA 4.0' for a in e['pronunciation']['audio'])
byId={e['id']:e for e in data}
assert byId['backen.verb']['grammar']['participle']=='gebacken'
assert byId['backen.verb_2']['grammar']['participle']=='gebackt'
assert byId['backen.verb']['pronunciation']==byId['backen.verb_2']['pronunciation']
assert byId['anziehen.verb']['grammar']['separable']
oldPackets={name:read(prior/name) for name in set(oldIndex.values())}
newPackets={name:read(current/name) for name in set(newIndex.values())}
for key,name in newIndex.items():
 clip=newPackets[name][key]
 if key in oldIndex:assert clip==oldPackets[oldIndex[key]][key],key
 else:
  assert clip.startswith('data:audio/ogg;base64,') and base64.b64decode(clip.split(',')[1])[:4]==b'OggS'
  assert key=='recording:'+hashlib.sha256(clip.encode()).hexdigest()
assert set(oldIndex)-set(newIndex)==words-{"backen","putzen","duschen"}
assert len(set(newIndex)-set(oldIndex))==8
for e in data:
 keys=[a['clipKey'] for a in e['pronunciation']['audio']] or [e['lemma']]
 for key in keys: assert key in newIndex,(e['id'],key)
print('PASS unchanged lexical records and audio bytes outside the eight verbs; all 8 new licensed recordings and 2017 active pronunciations.')
