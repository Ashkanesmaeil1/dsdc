"""Verify deployed v0.6.8 archive, audio integrity and v0.6.7 regression."""
import gzip,json,base64,hashlib
from pathlib import Path
A=Path(__file__).resolve().parents[1]/'assets'
def read(p):return json.loads(gzip.decompress(p.read_bytes()))
prior=A/'0.6.7';current=A/'0.6.8'; old=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
oldIndex=read(prior/'audio-index.json.gz')['clips'];newIndex=read(current/'audio-index.json.gz')['clips']
words=set('vereinbaren absagen verschieben teilnehmen anmelden ausfüllen unterschreiben beantragen'.split())
assert len(data)==2305 and len(old)==2298 and len({e['lemma'] for e in data})==2029
assert sum(len(e['senses']) for e in data)==7188
assert sum(len(p['examples']) for e in data for p in e['senses']+e.get('phrases',[]))==2804
assert len(oldIndex)==2023 and len(newIndex)==2030
oldMap={e['id']:e for e in old}
assert set(oldMap) <= {e['id'] for e in data}
assert {e['id'] for e in data}-set(oldMap)=={'vereinbaren.verb','absagen.verb','verschieben.verb','teilnehmen.verb','anmelden.verb','ausfullen.verb','beantragen.verb'}
for e in data:
 before=oldMap.get(e['id'])
 if before is None: assert e['lemma'] in words-{'unterschreiben'} and e['pos']=='verb'
 if e['lemma'] not in words:assert e==before,e['id']
 elif e['pos']!='verb':assert {k:v for k,v in e.items() if k!='pronunciation'}=={k:v for k,v in before.items() if k!='pronunciation'},e['id']
 # All eight new entries have playable original recordings.
 if e['lemma'] in words and e['pos']=='verb':
  assert len(e['grammar']['conjugation'])==6 and all('perfect' in v for v in e['grammar']['conjugation'].values())
  assert e['pronunciation']['audio']
  assert all(a['creator']=='Jeuwre' and a['license']=='CC BY-SA 4.0' for a in e['pronunciation']['audio'])
byId={e['id']:e for e in data}
for w in ['absagen','teilnehmen','anmelden','ausfullen']:assert byId[w+'.verb']['grammar']['separable']
for w in ['vereinbaren','verschieben','unterschreiben','beantragen']:assert not byId[w+'.verb']['grammar']['separable']
assert byId['teilnehmen.verb']['grammar']['participle']=='teilgenommen'
assert byId['verschieben.verb']['grammar']['participle']=='verschoben'
assert byId['unterschreiben.verb']['grammar']['participle']=='unterschrieben'
oldPackets={name:read(prior/name) for name in set(oldIndex.values())}
newPackets={name:read(current/name) for name in set(newIndex.values())}
for key,name in newIndex.items():
 clip=newPackets[name][key]
 if key in oldIndex:assert clip==oldPackets[oldIndex[key]][key],key
 else:
  raw=base64.b64decode(clip.split(',')[1]);assert (clip.startswith('data:audio/ogg;base64,') and raw[:4]==b'OggS') or (clip.startswith('data:audio/wav;base64,') and raw[:4]==b'RIFF' and raw[8:12]==b'WAVE')
  assert key=='recording:'+hashlib.sha256(clip.encode()).hexdigest()
assert set(oldIndex)-set(newIndex)=={"unterschreiben"}
assert len(set(newIndex)-set(oldIndex) )==8
for e in data:
 keys=[a['clipKey'] for a in e['pronunciation']['audio']] or [e['lemma']]
 for key in keys: assert key in newIndex,(e['id'],key)
print('PASS unchanged lexical records and audio bytes outside the eight verbs; all 8 new licensed recordings and 2030 active audio payloads.')
