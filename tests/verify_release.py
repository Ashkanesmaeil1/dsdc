"""Validate the second meaning batch and stable v0.9.8 records."""
from pathlib import Path
import gzip,json,unicodedata,collections
root=Path(__file__).resolve().parents[1]
prior=root/'assets/0.9.8';current=root/'assets/0.9.9'
def read(p):return json.loads(gzip.decompress(p.read_bytes()))
before=read(prior/'dictionary.json.gz');data=read(current/'dictionary.json.gz')
report=json.loads((root/'data-reports/v099_meanings.json').read_text())
updated={item['id']:item for item in report['entries']}
assert len(updated)==122 and len(data)==20278 and len(before)==20276
assert len({i['lemma'] for i in updated.values()})==120
assert [e['id'] for e in data[len(before):]]==['schock.noun_2','schild.noun_2']
assert [e['id'] for e in data[:len(before)]]==[e['id'] for e in before]
ids={e['id'] for e in data}
assert len(ids)==len(data) and set(updated)<=ids
assert len({unicodedata.normalize('NFC',e['lemma']) for e in data})==20000
assert len({e['lemma'] for e in data if e['senses']})==report['definedHeadwords']==2387
assert sum(not e['senses'] for e in data)==report['headwordDrafts']==17613
old_sentences={x for e in before for s in e['senses']+e.get('phrases',[]) for x in s['examples']}
sentences=[];newids=set()
old={e['id']:e for e in before}
current_ids={e['id']:e for e in data}
for key,article,plural in [('schock.noun','der','Schocks'),('schock.noun_2','das','Schocke'),('schild.noun','der','Schilde'),('schild.noun_2','das','Schilder')]:
    entry=current_ids[key]
    assert entry['grammar']['article']==article and entry['grammar']['plural']==plural
    assert entry['forms']==[{'text':plural,'tag':'plural'}]
assert current_ids['französisch.noun']['grammar']['plural'] is None
assert current_ids['bauer.noun']['grammar']['declension']['dative']['singular']=='dem Bauern'
for b in data:
    a=old[b['id']] if b['id'] in old else old[b['id'].removesuffix('_2')]
    if b['id'] not in updated:
        assert a==b
        continue
    assert not a['senses'] and a['editorialStatus']=='headword_draft'
    assert b['editorialStatus']=='original_draft' and b['provenance'][:-1]==a['provenance']
    assert b['provenance'][-1]['reviewStatus']=='draft'
    assert all(b[k]==v for k,v in a.items() if k not in {'id','grammar','forms','editorialStatus','senses','provenance'})
    if b['lemma'] not in ('Schock','Schild','Französisch','Sport'):
        assert b['forms'][:len(a['forms'])]==a['forms']
    assert b['lemma']==updated[b['id']]['lemma']
    if b['pos']=='noun':assert b['grammar']['article'] in ('der','die','das')
    if b['pos']=='verb':
        assert b['grammar']['auxiliary'] in ('haben','sein','both')
        assert b['grammar']['past'] and b['grammar']['participle']
    assert len(b['senses'])==updated[b['id']]['newSenses']>0
    for s in b['senses']:
        assert s['definition'].strip() and s['pattern'].strip() and len(s['examples'])==3
        assert len(set(s['collocations']))==3 and all(x.strip() for x in s['collocations']+s['examples'])
        newids.add(s['id']);sentences.extend(s['examples'])
assert len(newids)==report['newSenses']==213
assert not newids.intersection(s['id'] for e in before for s in e['senses'])
assert len(set(sentences))==len(sentences)==639
assert not old_sentences.intersection(sentences),old_sentences.intersection(sentences)
assert sum(len(e['senses']) for e in data)==report['senses']==7756
assert sum(not s['examples'] for e in data for s in e['senses'])==report['emptySenses']==5769
assert sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[]))==report['examples']==5059
assert report['newByPos']==dict(collections.Counter(e['pos'] for e in data if e['id'] in updated))
assert (current/'audio-index.json.gz').read_bytes()==(prior/'audio-index.json.gz').read_bytes()
index=read(current/'audio-index.json.gz')
for section in ('clips','compatibility','legacySynthetic'):
    for v in index[section].values():assert (current/v).is_file() and (current/v).resolve()==(prior/v).resolve()
size=sum((current/n).stat().st_size for n in ['dictionary.json.gz','audio-index.json.gz','search.mjs','main.mjs','study.mjs'])+(root/'index.html').stat().st_size
assert size<1650000
print('PASS 120 previously empty headwords, 213 meanings, 639 unique examples, stable IDs, existing data and audio, bytes',size)
