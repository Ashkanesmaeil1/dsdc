"""Verify pronunciation release, complete lexical regression and alternate media provenance."""
import gzip,json,base64,hashlib,subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
R=Path(__file__).resolve().parents[1];A=R/'assets'
def read(p):return json.loads(gzip.decompress(p.read_bytes()))
prior=A/'0.7.0';current=A/'0.7.1';old=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
oldIndex=read(prior/'audio-index.json.gz')['clips'];index=read(current/'audio-index.json.gz');newIndex=index['clips'];compat=index['compatibility']
sources=json.loads((R/'data-reports/v071_sources.json').read_text());words={x['word'] for x in sources}
pending=json.loads((R/'data-reports/v071_pending.json').read_text())['pending']
original_set=set(json.loads((R/'data-reports/v070_pending.json').read_text())['pending'])
assert words|set(pending)==original_set and not words&set(pending)
assert len(data)==len(old)==2309 and len({e['lemma'] for e in data})==2033
assert len(oldIndex)==len(newIndex)==2034 and len(compat)==132+len(words)
assert sum(len(e['senses']) for e in data)==7207
assert sum(len(p['examples']) for e in data for p in e['senses']+e.get('phrases',[]))==2896
assert set(oldIndex)-set(newIndex)==words
assert len(set(newIndex)-set(oldIndex))==len(words)
oldMap={e['id']:e for e in old};assert set(oldMap)=={e['id'] for e in data}
recs={}
for e in data:
 before=oldMap[e['id']]
 if e['lemma'] not in words:assert e==before,e['id']
 else:
  assert {k:v for k,v in e.items() if k!='pronunciation'}=={k:v for k,v in before.items() if k!='pronunciation'}
  assert e['pronunciation']['audio'] and e['pronunciation']['ipa']==before['pronunciation']['ipa']
  assert all(x['creator']=='Jeuwre' and x['license']=='CC BY-SA 4.0' for x in e['pronunciation']['audio'])
 for x in e['pronunciation']['audio']:recs[x['clipKey']]=x
 assert all(k in newIndex for k in ([a['clipKey'] for a in e['pronunciation']['audio']] or [e['lemma']]))
assert set(recs)==set(compat)
oldPackets={name:read(prior/name) for name in set(oldIndex.values())}
newPackets={name:read(current/name) for name in set(newIndex.values())}
compatPackets={name:read(current/name) for name in set(compat.values())}
for key,name in newIndex.items():
 clip=newPackets[name][key]
 if key in oldIndex:assert clip==oldPackets[oldIndex[key]][key],key
 else:
  assert clip.startswith('data:audio/ogg;base64,') and base64.b64decode(clip.split(',')[1])[:4]==b'OggS'
  assert key=='recording:'+hashlib.sha256(clip.encode()).hexdigest()
meta={m['clipKey']:m for m in json.loads((R/'data-reports/v071_compatibility.json').read_text())}
assert set(meta)==set(compat)
# Older alternate bytes are reused from the actual old asset packets, not recompressed.
oldCompat=read(prior/'audio-index.json.gz')['compatibility']
oldCompatPackets={name:read(prior/name) for name in set(oldCompat.values())}
for key,name in oldCompat.items():assert compatPackets[compat[key]][key]==oldCompatPackets[name][key],key
legacy=index['legacySynthetic'];first=read(A/'0.6.9'/'audio-index.json.gz')['clips']
firstWords={x['word'] for x in json.loads((R/'data-reports/v070_sources.json').read_text())}
assert set(legacy)==words|firstWords
for w,name in legacy.items():
 before=(oldIndex[w] if w in oldIndex else first[w]);oldRoot=prior if w in oldIndex else A/'0.6.9'
 assert read(current/name)[w]==read(oldRoot/before)[w] and read(current/name)[w].startswith('data:audio/mpeg;base64,')

def verify(key):
 original=newPackets[newIndex[key]][key]
 alternate=compatPackets[compat[key]][key];assert alternate.startswith('data:audio/mpeg;base64,')
 raw=base64.b64decode(original.split(',')[1],validate=True);mp3=base64.b64decode(alternate.split(',')[1],validate=True)
 m=meta[key];assert m['originalSha256']==hashlib.sha256(raw).hexdigest() and m['compatibilitySha256']==hashlib.sha256(mp3).hexdigest()
 assert m['sourceUrl']==recs[key]['sourceUrl'] and m['license']==recs[key]['license'] and m['creator']==recs[key]['creator']
 assert m['packet']==compat[key] and m['bytes']==len(mp3)
 # Decode the actual MP3 alternate to verify media integrity.
 subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-f','null','-'],input=mp3,capture_output=True,check=True)
with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(verify,compat))
print('PASS lexical data unchanged,',len(words),'new originals, byte-identical previous recordings and MP3 packets,',len(compat),'attributed and decoded MP3 compatibility copies,',len(legacy),'legacy synthetic fallbacks')
