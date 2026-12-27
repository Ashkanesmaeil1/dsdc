"""Cross-source DSDC headword acquisition, with no imported sense text.

Input files are normalized TSV exports of UniMorph (lemma/form/tag), OdeNet
1.3 (lemma/POS/entry ID), and German-GSD CoNLL-U (lemma/UPOS/form/features);
the original source snapshots and transformation are documented in DATA-LICENSE.
Only words with compatible POS evidence in >=2 independent datasets are used.
"""
import argparse,collections,gzip,json,re,unicodedata
from pathlib import Path
from build_headword_batch import UNIMORPH,FREQUENCY,EXCLUDE,EXPANSION_EXCLUDE
ODE='8ba741223048c28f67d4c38560ea4c0ee89568bb'
GSD='f223fbc336bcbf445ccc3a9c05d5833023cb6148'
POS={'NOUN':'noun','VERB':'verb','ADJ':'adjective','ADV':'adverb'}
ID_SUFFIX={'noun':'noun','verb':'v','adjective':'adj','adverb':'adv'}
UM_TAG={'N':'NOUN','V':'VERB','ADJ':'ADJ'}
ODE_TAG={'n':'NOUN','v':'VERB','a':'ADJ','s':'ADJ','r':'ADV'}
EXCLUSIONS=EXCLUDE|EXPANSION_EXCLUDE|set('the you and geb reg Charlie Alex Paris Amerika Berlin Deutschland Europa England Frankreich Superman Charlie Lee Leo Molly Ted Eva Nancy Louis Boy Babe Girl fuck out dexter Hollywood Mum Dad Potenzial Potential Fön Stop Tipp Tip nix Nix Abnehmen Schwimmen Rauchen Spielen Singen Tanzen Fahren Joggen Schreiben Trinken Studieren Schlafen'.split())
def nfc(s):return unicodedata.normalize('NFC',s)
def rows(files):
    for f in files:
        with f.open(encoding='utf8') as handle:
            for line in handle:
                yield line.rstrip('\n').split('\t')
def source(id,attribution,license,url,revision,scope):
    return {'sourceId':id,'sourceUrl':url,'attribution':attribution,'license':license,'scope':scope,'revision':revision,'reviewStatus':'draft'}
def build(old,umfiles,odefiles,gsdfiles,freq,target,version):
    um=collections.defaultdict(lambda:collections.defaultdict(set))
    ode=collections.defaultdict(lambda:collections.defaultdict(set))
    ud=collections.defaultdict(collections.Counter)
    udgender=collections.defaultdict(collections.Counter)
    udplural=collections.defaultdict(set)
    for row in rows(umfiles):
        if len(row)!=3:continue
        w,f,t=row;w=nfc(w);f=nfc(f);p=UM_TAG.get(t.split(';')[0])
        if p:um[w][p].add((f,t))
    for row in rows(odefiles):
        if len(row)!=3:continue
        w,t,eid=row; p=ODE_TAG.get(t)
        if p:ode[nfc(w)][p].add(eid)
    for row in rows(gsdfiles):
        if len(row)!=4:continue
        w,p,f,ft=row;w=nfc(w);f=nfc(f)
        if 'Foreign=Yes' in ft:continue
        ud[w][p]+=1
        if p=='NOUN':
            features=dict(x.split('=',1) for x in ft.split('|') if '=' in x)
            if features.get('Number')=='Sing' and features.get('Gender') in ('Masc','Fem','Neut'):
                udgender[w][features['Gender']]+=1
            if features.get('Number')=='Plur' and features.get('Case')=='Nom' and f.isalpha() and f[0].isupper():udplural[w].add(f)
    oldwords={e['lemma'].casefold() for e in old}
    oldforms={f['text'].casefold() for e in old for f in e['forms']}|{v.casefold() for e in old for v in e['variants']}
    existing=oldwords|oldforms;pool=[]
    for w in sorted(set(um)|set(ode)|set(ud)):
        if version=="0.9.7" and w in {"rauh","Schi","Possen","Heap","Kfz","Ern","skypen"}:continue
        if w in EXCLUSIONS or w.casefold() in existing or not re.fullmatch(r'[A-Za-zÄÖÜäöüß]{3,40}',w):continue
        u=ud.get(w,{});o=ode.get(w,{});m=um.get(w,{})
        prop=u.get('PROPN',0);n=sum(u.values())
        # If a noun is occasionally a surname, allow it only with robust lexical agreement and common-noun attestations.
        if prop and not ('NOUN' in o and 'NOUN' in m and u.get('NOUN',0)>=4*prop):continue
        candidates=[]
        for p in POS:
            ode_match=p in o or (p=='ADV' and 'ADJ' in o)
            support=[name for name,ok in [('unimorph-deu',p in m),('odenet',ode_match),('ud-german-gsd',u.get(p,0)>0)] if ok]
            if len(support)<2:continue
            if n and u.get(p,0)<.8*n:continue
            if not n and not (p in o and p in m):continue
            if p=='ADV' and 'ud-german-gsd' not in support:continue
            candidates.append((p,support))
        if len(candidates)!=1:continue
        p,support=candidates[0]
        if (p=='NOUN' and not w.istitle()) or (p!='NOUN' and not w.islower()):continue
        if p=='VERB' and not w.endswith('n'):continue
        # Do not fill the milestone with ordinary nominalized infinitives.
        if p=='NOUN' and w.lower().endswith('en') and ('VERB' in um.get(w.lower(),{}) or 'VERB' in ode.get(w.lower(),{})) and u.get('NOUN',0)<2:continue
        rank=freq.get(w.lower())
        if rank is None and u.get(p,0)<2:continue
        grammar={};forms=[]
        if p=='NOUN':
            sg=set();pl=set()
            for f,t in m.get('NOUN',[]):
                tags=set(t.split(';'))
                if 'SG' in tags and f==w:sg|=tags&{'MASC','FEM','NEUT'}
                if 'PL' in tags and f.isalpha() and f[0].isupper():pl.add(f)
            if len(sg)==1:
                g=next(iter(sg))
                gender,article={'MASC':('masculine','der'),'FEM':('feminine','die'),'NEUT':('neuter','das')}[g]
                grammar.update(article=article,gender=gender)
            elif not sg:
                ug=udgender[w]
                if len(ug)==1 and sum(ug.values())>=2:
                    gender,article={'Masc':('masculine','der'),'Fem':('feminine','die'),'Neut':('neuter','das')}[next(iter(ug))]
                    grammar.update(article=article,gender=gender)
            if pl:
                grammar['plural']=' / '.join(sorted(pl));forms=[{'text':f,'tag':'plural'} for f in sorted(pl) if f!=w]
            elif len(udplural[w])==1 and u.get('NOUN',0)>=2:
                f=next(iter(udplural[w]))
                if f!=w:grammar['plural']=f;forms=[{'text':f,'tag':'plural'}]
        key=(rank if rank is not None else 100000,-u.get(p,0),-len(support),w)
        pool.append((key,w,p,support,rank,u.get(p,0),grammar,forms))
    pool.sort(key=lambda x:x[0])
    used={e['id'] for e in old};known=set(oldwords)
    new=[];selection=[]
    count=len({e['lemma'] for e in old})
    for key,w,p,support,rank,attest,grammar,forms in pool:
        if count+len(new)>=target:break
        if w.casefold() in known:continue
        pos=POS[p];eid=w.lower()+'.'+ID_SUFFIX[pos]
        if eid in used:continue
        used.add(eid);known.add(w.casefold())
        provenance=[]
        if 'unimorph-deu' in support:
            provenance.append(source('unimorph-deu','UniMorph German paradigms; English Wiktionary contributors','CC BY-SA 3.0',f'https://github.com/unimorph/deu/tree/{UNIMORPH}',UNIMORPH,'Grundform, Wortart; bei Substantiven ggf. Genus und Plural; nicht redaktionell geprüft'))
        if 'odenet' in support:
            provenance.append(source('odenet','Melanie Siegel, Francis Bond and OdeNet contributors; OpenThesaurus and Princeton WordNet','CC BY-SA 4.0',f'https://github.com/hdaSprachtechnologie/odenet/blob/{ODE}/odenet_oneline.xml',ODE,'OdeNet 1.3: Grundform und kompatible Wortart; keine Bedeutungen übernommen'))
        if 'ud-german-gsd' in support:
            provenance.append(source('ud-german-gsd','Universal Dependencies German-GSD contributors (Petrov, Seeker, McDonald, Nivre, Zeman, Boyd, Blaschke et al.)','CC BY-SA 4.0',f'https://github.com/UniversalDependencies/UD_German-GSD/tree/{GSD}',GSD,'Korpusbeleg für Lemma, Wortart und ggf. Genus oder Plural; ungeprüft'))
        if rank is not None:
            provenance.append(source('frequencywords','Hermit Dave / OpenSubtitles2018','CC BY-SA 4.0',f'https://github.com/hermitdave/FrequencyWords/blob/{FREQUENCY}/content/2018/de/{"de_full.txt" if version=="0.9.7" else "de_50k.txt"}',FREQUENCY,'Priorisierung anhand von Wortformhäufigkeiten'))
        e={'id':eid,'lemma':w,'language':'de','pos':pos,'syllables':w,'variants':[],'grammar':grammar,'forms':forms,'senses':[],'relations':[],'pronunciation':{'ipa':'','audio':[]},'provenance':provenance,'editorialStatus':'headword_draft'}
        new.append(e);selection.append({'id':eid,'lemma':w,'pos':pos,'rank':rank,'gsdAttestations':attest,'lexicalSources':support})
    if count+len(new)!=target:raise ValueError(f'not enough eligible lemmas: {count+len(new)}/{target}, pool {len(pool)}')
    data=old+new
    report={'version':version,'previousHeadwords':count,'headwords':target,'newHeadwords':len(new),'records':len(data),'headwordDrafts':sum(e.get('editorialStatus')=='headword_draft' for e in data),'senses':sum(len(e['senses']) for e in data),'emptySenses':sum(not s['examples'] for e in data for s in e['senses']),'examples':sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[])),'candidatePool':len(pool),'newByPos':dict(collections.Counter(e['pos'] for e in new)),'lexicalSourceCounts':dict(collections.Counter(s for item in selection for s in item['lexicalSources'])),'nounsWithArticle':sum(e['pos']=='noun' and 'article' in e['grammar'] for e in new),'nounsWithPlural':sum(e['pos']=='noun' and 'plural' in e['grammar'] for e in new),'sourceRevisions':{'unimorph':UNIMORPH,'odenet':ODE,'gsd':GSD,'frequency':FREQUENCY},'entries':selection}
    return data,report
def main():
    p=argparse.ArgumentParser();p.add_argument('--base',type=Path,required=True);p.add_argument('--unimorph',type=Path,nargs='+',required=True);p.add_argument('--odenet',type=Path,nargs='+',required=True);p.add_argument('--gsd',type=Path,nargs='+',required=True);p.add_argument('--frequency',type=Path,required=True);p.add_argument('--target',type=int,required=True);p.add_argument('--version',required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--report',type=Path,required=True);a=p.parse_args()
    old=json.load(gzip.open(a.base,'rt'))
    freq={}
    with a.frequency.open(encoding='utf8') as source_file:
        for i,line in enumerate(source_file,1):
            if a.version=='0.9.7' and i>500000:break
            word=line.rstrip('\n').rsplit(' ',1)[0]
            if a.version!='0.9.7' or re.fullmatch('[a-zäöüß]{3,40}',word):freq[word]=i
    data,report=build(old,a.unimorph,a.odenet,a.gsd,freq,a.target,a.version)
    a.out.write_bytes(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),mtime=0,compresslevel=9));a.report.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:v for k,v in report.items() if k!='entries'},ensure_ascii=False))
if __name__=='__main__':main()
