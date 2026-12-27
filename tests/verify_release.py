"""Verify deployed v0.6.9 archive, audio integrity and v0.6.8 regression."""
import gzip,json,base64,hashlib
from pathlib import Path
A=Path(__file__).resolve().parents[1]/'assets'
def read(p):return json.loads(gzip.decompress(p.read_bytes()))
prior=A/'0.6.8';current=A/'0.6.9'; old=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
oldIndex=read(prior/'audio-index.json.gz')['clips'];newIndex=read(current/'audio-index.json.gz')['clips']
words=set('einsteigen aussteigen umsteigen abfahren ankommen abreisen losfahren zurückkommen'.split())
assert len(data)==2309 and len(old)==2305 and len({e['lemma'] for e in data})==2033
assert sum(len(e['senses']) for e in data)==7207
assert sum(len(p['examples']) for e in data for p in e['senses']+e.get('phrases',[]))==2896
assert len(oldIndex)==2030 and len(newIndex)==2034
oldMap={e['id']:e for e in old}
assert set(oldMap) <= {e['id'] for e in data}
assert {e['id'] for e in data}-set(oldMap)=={'umsteigen.verb','abfahren.verb','abreisen.verb','losfahren.verb'}
for e in data:
 before=oldMap.get(e['id'])
 if before is None: assert e['lemma'] in {'umsteigen','abfahren','abreisen','losfahren'} and e['pos']=='verb'
 if e['lemma'] not in words:assert e==before,e['id']
 elif e['pos']!='verb':assert {k:v for k,v in e.items() if k!='pronunciation'}=={k:v for k,v in before.items() if k!='pronunciation'},e['id']
 # All eight new entries have playable original recordings.
 if e['lemma'] in words and e['pos']=='verb':
  assert len(e['grammar']['conjugation'])==6 and all('perfect' in v for v in e['grammar']['conjugation'].values())
  assert e['pronunciation']['audio']
  assert all(a['creator']=='Jeuwre' and a['license']=='CC BY-SA 4.0' for a in e['pronunciation']['audio'])
byId={e['id']:e for e in data}
for w in ['einsteigen','aussteigen','umsteigen','abfahren','ankommen','abreisen','losfahren','zuruckkommen']:assert byId[w+'.verb']['grammar']['separable']
assert byId['abfahren.verb']['grammar']['auxiliary']=='both'
assert byId['abfahren.verb']['grammar']['conjugation']['3sg']['perfect']=='hat abgefahren / ist abgefahren'
assert all(byId[w+'.verb']['grammar']['auxiliary']=='sein' for w in ['einsteigen','aussteigen','umsteigen','ankommen','abreisen','losfahren','zuruckkommen'])
oldPackets={name:read(prior/name) for name in set(oldIndex.values())}
newPackets={name:read(current/name) for name in set(newIndex.values())}
for key,name in newIndex.items():
 clip=newPackets[name][key]
 if key in oldIndex:assert clip==oldPackets[oldIndex[key]][key],key
 else:
  raw=base64.b64decode(clip.split(',')[1]);assert (clip.startswith('data:audio/ogg;base64,') and raw[:4]==b'OggS') or (clip.startswith('data:audio/wav;base64,') and raw[:4]==b'RIFF' and raw[8:12]==b'WAVE')
  assert key=='recording:'+hashlib.sha256(clip.encode()).hexdigest()
assert set(oldIndex)-set(newIndex)=={"einsteigen","aussteigen","ankommen","zurückkommen"}
assert len(set(newIndex)-set(oldIndex) )==8
for e in data:
 keys=[a['clipKey'] for a in e['pronunciation']['audio']] or [e['lemma']]
 for key in keys: assert key in newIndex,(e['id'],key)
print('PASS unchanged lexical records and audio bytes outside the eight verbs; all 8 new licensed recordings and 2034 active audio payloads.')
