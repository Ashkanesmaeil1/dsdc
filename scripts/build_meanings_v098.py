"""Apply original German learning material to v0.9.7 headword drafts."""
from pathlib import Path
from collections import Counter
import gzip,json
root=Path(__file__).resolve().parents[1]
prior=root/'assets/0.9.7'
out=root/'assets/0.9.8'
data=json.loads(gzip.decompress((prior/'dictionary.json.gz').read_bytes()))
drafts={e['lemma']:e for e in data if e.get('editorialStatus')=='headword_draft' and not e['senses']}
verbs={
'reinkommen':('kommt rein','kam rein','reingekommen','sein'),
'zusehen':('sieht zu','sah zu','zugesehen','haben'),
'wiederholen':('wiederholt','wiederholte','wiederholt','haben'),
'reifen':('reift','reifte','gereift','sein'),
'schenken':('schenkt','schenkte','geschenkt','haben'),
'liefern':('liefert','lieferte','geliefert','haben'),
'verabschieden':('verabschiedet','verabschiedete','verabschiedet','haben'),
'benehmen':('benimmt','benahm','benommen','haben'),
'bewahren':('bewahrt','bewahrte','bewahrt','haben'),
'angreifen':('greift an','griff an','angegriffen','haben'),
'schneiden':('schneidet','schnitt','geschnitten','haben'),
'sammeln':('sammelt','sammelte','gesammelt','haben')}
articles={'Sex':'der','Respekt':'der','Magie':'die','Geduld':'die','Virus':'das','Kommandant':'der'}
plurals={'Kommandant':'Kommandanten','Virus':'Viren','Elf':'Elfen'}
def add_form(e,text,tag):
    if text!=e['lemma'] and all(f['text']!=text for f in e['forms']):e['forms'].append(dict(text=text,tag=tag))
def grammar(e):
    w=e['lemma'];g=e['grammar']
    if w in articles:
        a=articles[w];g.update(article=a,gender={'die':'feminine','der':'masculine','das':'neuter'}[a])
    if w in ('Leute','Eltern'):g['article']='die'
    if w in plurals:
        g['plural']=plurals[w];add_form(e,plurals[w],'plural')
    if w=='Leute':add_form(e,'Leuten','dative.plural')
    if w=='Monat':
        add_form(e,'Monaten','dative.plural');add_form(e,'Monats','genitive.singular');g['genitive']='Monats'
    if e['pos']=='verb':
        pres,past,part,aux=verbs[w]
        g.update(past=past,participle=part,auxiliary=aux,separable=' ' in pres,reflexive=w=='benehmen')
        for t,tag in [(pres,'present.3sg'),(past,'past.3sg'),(part,'participle')]:add_form(e,t,tag)
edited={}
for line in (root/'editorial/v098/meanings.psv').read_text().splitlines():
    w,pattern,definition,a,b,c,coll,*notes=line.split('|')
    e=drafts[w]
    if w not in edited:
        edited[w]=e
        grammar(e)
        e['editorialStatus']='original_draft'
        e['provenance'].append(dict(sourceId='dsdc-original',scope='Lernbedeutungen, Beispiele, Wortverbindungen und ausgewählte Grammatikangaben',attribution='DSDC redaktioneller Entwurf',reviewStatus='draft',revision='v0.9.8'))
    sense=dict(id=e['id']+'.'+str(len(e['senses'])+1),pattern=pattern,definition=definition,examples=[a,b,c],labels=[],collocations=coll.split(';'))
    if notes:sense['usageNote'],=notes
    e['senses'].append(sense)
assert len(edited)==100
senses=[s for e in data for s in e['senses']]
report=dict(version='0.9.8',headwords=len({e['lemma'] for e in data}),records=len(data),definedHeadwords=len({e['lemma'] for e in data if e['senses']}),headwordDrafts=sum(not e['senses'] for e in data),senses=len(senses),emptySenses=sum(not s['examples'] for s in senses),examples=sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[])),newByPos=dict(Counter(e['pos'] for e in edited.values())),newSenses=sum(len(e['senses']) for e in edited.values()),entries=[dict(id=e['id'],lemma=w,newSenses=len(e['senses'])) for w,e in edited.items()])
print({k:v for k,v in report.items() if k!='entries'})
out.mkdir(exist_ok=True)
for filename in ('study.mjs','main.mjs','search.mjs','audio-index.json.gz'):(out/filename).write_bytes((prior/filename).read_bytes())
(out/'dictionary.json.gz').write_bytes(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
(root/'data-reports/v098_meanings.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
