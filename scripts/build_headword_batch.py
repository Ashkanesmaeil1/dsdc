"""Reproducible headword expansion. No meanings are inferred or fabricated.

Inputs: base DSDC gzip, source UniMorph TSV in original or filtered form,
German 2018 FrequencyWords TXT, output gzip and report. Source licenses in DATA-LICENSE.
"""
import argparse,collections,gzip,json,hashlib,unicodedata
from pathlib import Path
UNIMORPH='d226d2112d3490d8f04ece10d4538123d4297a39'
FREQUENCY='525f9b560de45753a5ea01069454e72e9aa541c6'
EXCLUDE=set('Dad Mum Hasse Lag Schaff Mulder Nigger Hurensohn Scheißkerl Nutte Rosa Stop Potenzial Potential Almosen Schläfe Weißen Schwarz French Junior Master Nix Girl'.split())
# Conservative additional exclusions for batch 0.9.5 (names, unclear
# cross-language/inflected items, or duplicate spelling variants).
EXPANSION_EXCLUDE=set('new besondere gell lenz roth gel Hulk Audi Anke Juno Benz Ger Jar Fön Tip Ruß Pick Kehr Leut'.split())
def nfc(s):return unicodedata.normalize('NFC',s)
def make(old,lines,freq,target,version='0.9.4',include_adjectives=False):
    rows=collections.defaultdict(lambda:collections.defaultdict(set))
    for line in lines:
        parts=line.rstrip('\n').split('\t')
        if len(parts)!=3:continue
        lemma,form,tag=parts;lemma=nfc(lemma);form=nfc(form)
        if not lemma.isalpha() or len(lemma)<3 or len(lemma)>40:continue
        ts=set(tag.split(';'))
        if 'N' in ts and 'NOM' in ts and ts&{'SG','PL'}:rows[lemma]['N'].add((form,tag))
        if 'V' in ts and 'NFIN' in ts and form==lemma: rows[lemma]['V'].add((form,tag))
        if 'ADJ' in ts and (include_adjectives or form==lemma or 'NFIN' in ts):rows[lemma]['ADJ'].add((form,tag))
    known={e['lemma'].casefold() for e in old}
    knownforms={f['text'].casefold() for e in old for f in e['forms']}|{v.casefold() for e in old for v in e['variants']}
    verbal={w.casefold() for w,p in rows.items() if 'V' in p or 'ADJ' in p}
    pool=[]
    for w,p in rows.items():
        if w.casefold() in known or w.casefold() in knownforms or w.lower() not in freq or w in EXCLUDE or (include_adjectives and w in EXPANSION_EXCLUDE):continue
        if 'V' in p and w.islower() and (w,'V;NFIN') in p['V']:
            pool.append((freq[w.lower()],w,'verb',{}));continue
        if include_adjectives and 'ADJ' in p and w.islower() and 'V' not in p:
            pool.append((freq[w.lower()],w,'adjective',{}));continue
        if 'N' not in p or not w.istitle() or w.casefold() in verbal:continue
        sg=set();pl=set()
        for f,t in p['N']:
            ts=set(t.split(';'))
            if 'SG' in ts and f==w:sg|=ts&{'MASC','FEM','NEUT'}
            if 'PL' in ts and f.isalpha() and f[0].isupper():pl.add(f)
        if len(sg)!=1 or not pl:continue
        g,a={'MASC':('masculine','der'),'FEM':('feminine','die'),'NEUT':('neuter','das')}[sg.pop()]
        pool.append((freq[w.lower()],w,'noun',{'article':a,'gender':g,'plural':' / '.join(sorted(pl))}))
    pool.sort()
    current=len({nfc(e['lemma']) for e in old})
    if target<current:raise ValueError('target smaller than current')
    used={e['id'] for e in old};new=[];selection=[]
    for rank,word,pos,grammar in pool:
        if len(new)+current>=target:break
        if word.casefold() in known:continue
        eid=word.lower()+'.'+{'noun':'noun','verb':'v','adjective':'adj'}[pos]
        if eid in used:continue
        used.add(eid);known.add(word.casefold())
        forms=[{'text':f,'tag':'plural'} for f in grammar.get('plural','').split(' / ') if f and f!=word]
        e={'id':eid,'lemma':word,'language':'de','pos':pos,'syllables':word,'variants':[],
           'grammar':grammar,'forms':forms,'senses':[],'relations':[],'pronunciation':{'ipa':'','audio':[]},
           'provenance':[{'sourceId':'unimorph-deu','sourceUrl':f'https://github.com/unimorph/deu/tree/{UNIMORPH}',
              'attribution':'UniMorph German paradigms; English Wiktionary contributors','license':'CC BY-SA 3.0',
              'scope':'Grundform, Wortart, ggf. Genus und Plural; automatisch ausgewählt; ungeprüft',
              'revision':UNIMORPH,'reviewStatus':'draft'},
              {'sourceId':'frequencywords','sourceUrl':f'https://github.com/hermitdave/FrequencyWords/blob/{FREQUENCY}/content/2018/de/de_50k.txt',
               'attribution':'Hermit Dave / OpenSubtitles2018','license':'CC BY-SA 4.0','scope':'Priorisierung anhand von Wortformhäufigkeiten','revision':FREQUENCY}],
           'editorialStatus':'headword_draft'}
        new.append(e);selection.append({'id':eid,'lemma':word,'pos':pos,'rank':rank})
    if len(new)+current!=target:raise ValueError('not enough eligible lemmas')
    data=old+new
    report={'version':version,'previousHeadwords':current,'headwords':target,'newHeadwords':len(new),'records':len(data),
       'headwordDrafts':sum(e.get('editorialStatus')=='headword_draft' for e in data),
       'senses':sum(len(e['senses']) for e in data),'emptySenses':sum(not s['examples'] for e in data for s in e['senses']),
       'examples':sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[])),
       'candidatePool':len(pool),'newByPos':dict(collections.Counter(e['pos'] for e in new)),
       'sourceRevision':UNIMORPH,'frequencyRevision':FREQUENCY,'entries':selection}
    return data,report
def main():
    p=argparse.ArgumentParser();p.add_argument('--version',default='0.9.4');p.add_argument('--include-adjectives',action='store_true');p.add_argument('--base',type=Path,required=True);p.add_argument('--unimorph',type=Path,nargs='+',required=True);p.add_argument('--frequency',type=Path,required=True);p.add_argument('--target',type=int,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--report',type=Path,required=True);a=p.parse_args()
    old=json.load(gzip.open(a.base,'rt'));freq={l.rsplit(' ',1)[0]:i for i,l in enumerate(a.frequency.read_text().splitlines(),1)}
    def lines():
        for path in a.unimorph:
            with path.open() as f:yield from f
    data,report=make(old,lines(),freq,a.target,a.version,a.include_adjectives)
    a.out.write_bytes(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),mtime=0,compresslevel=9))
    a.report.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:v for k,v in report.items() if k!='entries'},ensure_ascii=False))
if __name__=='__main__':main()
