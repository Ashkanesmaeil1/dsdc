"""Apply original German learning material to v0.9.8 headword drafts."""
from pathlib import Path
from collections import Counter
import gzip,json,copy
root=Path(__file__).resolve().parents[1]
prior=root/'assets/0.9.8'
out=root/'assets/0.9.9'
data=json.loads(gzip.decompress((prior/'dictionary.json.gz').read_bytes()))
drafts={e['lemma']:e for e in data if e.get('editorialStatus')=='headword_draft' and not e['senses']}
# Use the existing identifier for the common Schock and the masculine Schild.
for lemma in ('Schock','Schild'):
    extra=copy.deepcopy(drafts[lemma])
    extra['id']+='_2'
    drafts[lemma+'#2']=extra
    data.append(extra)

# Present and past third person singular, past participle, auxiliary.
verbs={
'erfüllen':('erfüllt','erfüllte','erfüllt','haben'),
'sparen':('spart','sparte','gespart','haben'),
'prüfen':('prüft','prüfte','geprüft','haben'),
'erscheinen':('erscheint','erschien','erschienen','sein'),
'besiegen':('besiegt','besiegte','besiegt','haben'),
'fürchten':('fürchtet','fürchtete','gefürchtet','haben'),
'rausfinden':('findet raus','fand raus','rausgefunden','haben'),
'rauskommen':('kommt raus','kam raus','rausgekommen','sein'),
'erwischen':('erwischt','erwischte','erwischt','haben'),
'bestehen':('besteht','bestand','bestanden','haben'),
'ausruhen':('ruht aus','ruhte aus','ausgeruht','haben'),
'üben':('übt','übte','geübt','haben'),
'stöhnen':('stöhnt','stöhnte','gestöhnt','haben'),
'leiten':('leitet','leitete','geleitet','haben'),
'nachsehen':('sieht nach','sah nach','nachgesehen','haben'),
'bereuen':('bereut','bereute','bereut','haben'),
'steuern':('steuert','steuerte','gesteuert','haben'),
'überfallen':('überfällt','überfiel','überfallen','haben'),
'umdrehen':('dreht um','drehte um','umgedreht','both'),
'verbrennen':('verbrennt','verbrannte','verbrannt','both'),
'identifizieren':('identifiziert','identifizierte','identifiziert','haben'),
'wenden':('wendet','wendete / wandte','gewendet / gewandt','haben'),
'berühren':('berührt','berührte','berührt','haben'),
'verschwenden':('verschwendet','verschwendete','verschwendet','haben'),
'vermeiden':('vermeidet','vermied','vermieden','haben'),
'klauen':('klaut','klaute','geklaut','haben'),
'klingen':('klingt','klang','geklungen','haben'),
'verbergen':('verbirgt','verbarg','verborgen','haben'),
'reingehen':('geht rein','ging rein','reingegangen','sein'),
'betreten':('betritt','betrat','betreten','haben'),
'rausholen':('holt raus','holte raus','rausgeholt','haben')}
articles={'Basis':'die','Ewigkeit':'die','Lektion':'die','Abmachung':'die','Korrektur':'die',
          'Schock':'der','Schock#2':'das','Schild':'der','Schild#2':'das'}
plurals={'Basis':'Basen','Ewigkeit':'Ewigkeiten','Schock':'Schocks','Schock#2':'Schocke',
         'Schild':'Schilde','Schild#2':'Schilder','Bauer':'Bauern','Kindheit':'Kindheiten'}
weak={'Planet':'Planeten','Bauer':'Bauern','Graf':'Grafen'}
def add_form(e,text,tag):
    if text!=e['lemma'] and all(f['text']!=text for f in e['forms']):
        e['forms'].append(dict(text=text,tag=tag))

def grammar(w,e):
    g=e['grammar']
    if w in articles:
        a=articles[w]
        g.update(article=a,gender={'die':'feminine','der':'masculine','das':'neuter'}[a])
    if e['lemma'] in ('Schock','Schild'):
        e['forms']=[f for f in e['forms'] if f['text']==plurals[w]]
    if w in plurals:
        g['plural']=plurals[w]
        add_form(e,plurals[w],'plural')
    if w=='Französisch':
        g['plural']=None
        for form in e['forms']:
            if form['text']=='Französische':form['tag']='variant'
    if w=='Sport':
        g.pop('plural',None)
        for form in e['forms']:
            if form['text']=='Sporte':form['tag']='rare.plural'
    if w in weak:
        g['genitive']=weak[w]
        g['declension']={case:dict(singular=art+' '+(w if case=='nominative' else weak[w]),
                                   plural=pl+' '+weak[w])
                         for case,art,pl in [('nominative','der','die'),('accusative','den','die'),
                                             ('dative','dem','den'),('genitive','des','der')]}
    if e['pos']=='verb':
        pres,past,part,aux=verbs[w]
        g.update(past=past,participle=part,auxiliary=aux,separable=' ' in pres)
        if w=='ausruhen':g['reflexive']=True
        for forms,tag in [(pres,'present.3sg'),(past,'past.3sg'),(part,'participle')]:
            for form in forms.split(' / '):
                add_form(e,form,tag)
                if ' ' in form:
                    stem,prefix=form.split()
                    add_form(e,prefix+stem,tag)

edited={}
for line in (root/'editorial/v099/meanings.psv').read_text().splitlines():
    w,pattern,definition,a,b,c,coll,*notes=line.split('|')
    e=drafts[w]
    if w not in edited:
        edited[w]=e
        grammar(w,e)
        e['editorialStatus']='original_draft'
        e['provenance'].append(dict(sourceId='dsdc-original',scope='Lernbedeutungen, Beispiele, Wortverbindungen und ausgewählte Grammatikangaben',attribution='DSDC redaktioneller Entwurf',reviewStatus='draft',revision='v0.9.9'))
    sense=dict(id=e['id']+'.'+str(len(e['senses'])+1),pattern=pattern,definition=definition,examples=[a,b,c],labels=[],collocations=coll.split(';'))
    if notes:sense['usageNote'],=notes
    e['senses'].append(sense)
assert len(edited)==122 and len({e["lemma"] for e in edited.values()})==120
senses=[s for e in data for s in e['senses']]
report=dict(version='0.9.9',headwords=len({e['lemma'] for e in data}),records=len(data),definedHeadwords=len({e['lemma'] for e in data if e['senses']}),headwordDrafts=sum(not e['senses'] for e in data),senses=len(senses),emptySenses=sum(not s['examples'] for s in senses),examples=sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[])),newByPos=dict(Counter(e['pos'] for e in edited.values())),newSenses=sum(len(e['senses']) for e in edited.values()),entries=[dict(id=e['id'],lemma=e["lemma"],newSenses=len(e['senses'])) for w,e in edited.items()])
print({k:v for k,v in report.items() if k!='entries'})
out.mkdir(exist_ok=True)
for filename in ('study.mjs','main.mjs','search.mjs','audio-index.json.gz'):(out/filename).write_bytes((prior/filename).read_bytes())
(out/'dictionary.json.gz').write_bytes(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
(root/'data-reports/v099_meanings.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
