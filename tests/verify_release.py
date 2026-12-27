"""Verify 15,000 unique headwords without altering the earlier dictionary."""
from pathlib import Path
import collections,gzip,json,unicodedata
root=Path(__file__).resolve().parents[1]
prior=root/'assets/0.9.5';current=root/'assets/0.9.6'
def read(p):return json.loads(gzip.decompress(p.read_bytes()))
before=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
assert data[:len(before)]==before
new=data[len(before):]
nfc=lambda s:unicodedata.normalize('NFC',s)
assert len(data)==15276 and len(new)==5000
assert len({nfc(e['lemma']) for e in data})==15000
assert len({e['id'] for e in data})==len(data)
oldforms={f['text'].casefold() for e in before for f in e['forms']}|{v.casefold() for e in before for v in e['variants']}|{e['lemma'].casefold() for e in before}
assert not any(e['lemma'].casefold() in oldforms for e in new)
assert len({e['lemma'].casefold() for e in new})==len(new)
assert all(e['editorialStatus']=='headword_draft' and not e['senses'] and not e['pronunciation']['audio'] and len({p['sourceId'] for p in e['provenance'] if p['sourceId']!='frequencywords'})>=2 and all(p['license'] in ('CC BY-SA 3.0','CC BY-SA 4.0') for p in e['provenance']) for e in new)
assert all(e['pos'] in ('noun','verb','adjective','adverb') for e in new)
assert all(e['grammar'].get('article') in (None,'der','die','das') for e in new if e['pos']=='noun')
assert sum(len(e['senses']) for e in data)==7383
assert sum(not s['examples'] for e in data for s in e['senses'])==5769
assert sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[]))==3940
assert (current/'audio-index.json.gz').read_bytes()==(prior/'audio-index.json.gz').read_bytes()
index=read(current/'audio-index.json.gz')
for section in ('clips','compatibility','legacySynthetic'):
    for v in index[section].values():assert (current/v).is_file() and (current/v).resolve()==(prior/v).resolve()
report=json.loads((root/'data-reports/v096_headwords.json').read_text())
assert {e['id'] for e in new}=={e['id'] for e in report['entries']}
assert report['headwords']==15000 and report['headwordDrafts']==12833 and report['newByPos']==dict(collections.Counter(e['pos'] for e in new))
assert all(len(e['lexicalSources'])>=2 for e in report['entries'])
assert report['nounsWithArticle']==sum(e['pos']=='noun' and 'article' in e['grammar'] for e in new)
size=sum((current/n).stat().st_size for n in ['dictionary.json.gz','audio-index.json.gz','search.mjs','main.mjs','study.mjs'])+(root/'index.html').stat().st_size
assert size<1500000
print('PASS 15000 headwords, 5000 new explicitly unfinished, 10000 prior headwords unchanged, audio and IDs intact, initial bytes',size)
