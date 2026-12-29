"""Verify the accelerated editorial release against v0.9.19 and its packed assets."""
from pathlib import Path
import copy,json,sys,unicodedata
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
from bulk_editorial import unpack_inline,compact_noun,expand_noun,compact_article,expand_article,load_dictionary,read_json,read_gzip,encode,decode,apply
prior=root/'assets/0.9.19';current=root/'assets/0.9.20'
before=load_dictionary(prior);data=load_dictionary(current)
report=read_json(root/'data-reports/v0920_meanings.json')
queue=read_json(root/'editorial/v0920/queue.json')
patches=read_json(root/'editorial/v0920/grammar.json')
ids={r['id'] for r in queue}
assert len(before)==len(data)==20278
assert [e['id'] for e in before]==[e['id'] for e in data]
assert len({e['id'] for e in data})==len(data)
assert len({unicodedata.normalize('NFC',e['lemma']) for e in data})==report['headwords']==20000
assert ids=={e['id'] for e in before if not e['senses']}
assert all(e['senses'] and e.get('editorialStatus')!='headword_draft' for e in data)
assert {row['id']:row['pos'] for row in report['entries']}=={e['id']:e['pos'] for e in data if e['id'] in ids}
old_examples={ex for e in before for s in e['senses']+e.get('phrases',[]) for ex in s['examples']}
new_examples=[]
for a,b in zip(before,data):
    if a['id'] not in ids:
        assert a==b,a['id']
        continue
    assert a['editorialStatus']=='headword_draft' and not a['senses']
    assert b['editorialStatus']=='original_draft'
    assert b['provenance'][:-1]==a['provenance'] and b['provenance'][-1]['reviewStatus']=='draft'
    patch=patches.get(a['lemma'],{})
    assert b['pos']==patch.get('pos',a['pos'])
    assert all(b[k]==v for k,v in a.items() if k not in {'pos','senses','grammar','forms','editorialStatus','provenance'})
    if a['lemma'] not in patches:
        assert a['grammar']==b['grammar'] and a['forms']==b['forms']
    if patch.get('properName'):
        assert not {'article','gender','plural'}.intersection(b['grammar'])
        assert not any(f['tag']=='plural' for f in b['forms'])
    elif b['pos']=='noun':
        assert b['grammar']['article'] in ('der','die','das'),b['id']
    assert len(b['senses'])==1 and b['senses'][0]['id']==b['id']+'.1'
    s=b['senses'][0];assert s['definition'] and len(s['examples'])==1
    assert 'Erstbedeutung' in s['usageNote']
    new_examples.extend(s['examples'])
assert len(ids)==report['newHeadwords']==2113 and len(set(new_examples))==len(new_examples)==2113
assert not old_examples.intersection(new_examples)
assert len({e['lemma'] for e in data if e['senses']})==report['definedHeadwords']==20000
assert sum(not e['senses'] for e in data)==report['headwordDrafts']==0
assert sum(len(e['senses']) for e in data)==report['senses']==25369
assert sum(not s['examples'] for e in data for s in e['senses'])==report['emptySenses']==5769
assert sum(len(s['examples']) for e in data for s in e['senses']+e.get('phrases',[]))==report['examples']==22672
# Rebuild in memory and verify complete equality, including original source metadata.
rebuilt=copy.deepcopy(before)
check=apply(rebuilt,queue,sorted((root/'editorial/v0920').glob('batch*.psv')),patches,'0.9.20')
assert rebuilt==data
assert check=={k:v for k,v in report.items() if k not in {'sourceTableSize','compressedDictionaryBytes'}}
assert decode(*encode(data,'0.9.20'))==data
assert decode(*encode(data,'0.9.20',compact=True))==data
assert decode(*encode(data,'0.9.20',short_articles=True))==data
compact=encode(data,'0.9.20',short_nouns=True)
assert sum(isinstance(a,list) for a in compact[1]['articles'])==17613
assert decode(*compact)==data
schema4=compact
compact=encode(data,'0.9.20',inline_articles=True)
assert decode(*compact)==data
assert sum(unpack_inline(r)[1] is not None for r in compact[0]['entries'])==17613
assert compact==(read_gzip(current/'dictionary-core.json.gz'),read_gzip(current/'dictionary-content.json.gz'))
nouns=[r for r in compact[0]['entries'] if isinstance(r,list)]
assert len(nouns)>10000
plain=expand_noun(['Probe','die','+n',[0],True])
assert plain['forms']==[{'tag':'plural','text':'Proben'}]
assert expand_noun(compact_noun(plain))==plain
for extra in ({'forms':[]},{'id':'exception'},{'extra':'x'},{'editorialStatus':'other'},
              {'grammar':{'article':'die','plural':'Proben'}}):
    row={**plain,**extra}
    assert compact_noun(row)==row
for bad in ([],['Probe','die','+n',[0]],['Probe','x','+n',[0],True],
            ['Probe','die',None,{},False],['Probe','die',2,[0],True],['Probe','die',None,[],1]):
    try: expand_noun(bad)
    except ValueError: continue
    raise AssertionError('malformed short noun accepted')
print('PASS short noun rows', len(nouns), 'and full-record fallback')
# Editing any detail outside the short format must preserve the entire article.
short=next(a for a in schema4[1]['articles'] if isinstance(a,list) and len(a)==4)
sample=expand_article(short)
assert compact_article(sample)==short
for change in ('example','sense','label','phrases','id','extra'):
    article=copy.deepcopy(sample)
    first=article['senses'][0]
    if change=='example': first['examples'].append('Ein weiteres Beispiel.')
    if change=='sense': article['senses'].append(dict(first, id=article['id']+'.2'))
    if change=='label': first['labels'].append('regional')
    if change=='phrases': article['phrases']=[]
    if change=='id': first['id']=article['id']+'.other'
    if change=='extra': first['synonyms']=['Probe']
    assert compact_article(article)==article
for malformed in (short[:2], short[:2]+[''], short[:3]+[None], short+['unexpected']):
    try:
        expand_article(malformed)
    except ValueError:
        continue
    raise AssertionError('invalid short article accepted')
print('PASS complex and extended articles retain every field, malformed short records rejected')
index=read_gzip(current/'audio-index.json.gz')
assert (current/'audio-index.json.gz').read_bytes()==(prior/'audio-index.json.gz').read_bytes()
for section in ('clips','compatibility','legacySynthetic'):
    for v in index[section].values():assert (current/v).is_file() and (current/v).resolve()==(prior/v).resolve()
size=sum((current/n).stat().st_size for n in ['dictionary-core.json.gz','dictionary-content.json.gz','dictionary.mjs','audio-index.json.gz','search.mjs','main.mjs','study.mjs'])+(root/'index.html').stat().st_size
assert size<1650000
print('PASS 2113 words, examples and stable 20,278 records, source metadata, reproducible pack round trip, audio, initial bytes',size)


assert len(patches)==report['grammarPatched']==505
assert len(set(a['lemma'] for a in before if a['id'] in ids))==2113
assert report['newByPos']=={'noun':1505,'verb':410,'adjective':190,'adverb':7,'preposition':1}
assert len({e['lemma'] for e in data if e['senses']})-len({e['lemma'] for e in before if e['senses']})==2113
added=[e for e in data if e['id'] in ids]
assert all(e['provenance'][-1]['revision']=='v0.9.20' for e in added)
assert all('~' not in t and '|' not in t for e in added for t in (e['senses'][0]['definition'],e['senses'][0]['examples'][0]))
assert len(set(e['senses'][0]['definition'] for e in added))==2113
assert all(e['lemma'].casefold() in e['senses'][0]['examples'][0].casefold() for e in added if e['pos']!='verb')
assert all(e['senses']==b['senses'] for e,b in zip(data,before) if b['senses'])
print('PASS 2,113 newly defined spellings, distinct definitions, prior senses and release metadata')
# Check corrected noun paradigms and ensure stale imported plurals no longer resolve as forms.
for word,expected in {'Lehramt':'Lehrämter','Kampfverband':'Kampfverbände',
                      'Bestimmungswort':'Bestimmungswörter','Graph':'Graphen',
                      'Ordensbruder':'Ordensbrüder','Kernstadt':'Kernstädte',
                      'Drittmittel':'Drittmittel','Area':'Areas',
                      'Güterbahnhof':'Güterbahnhöfe','Extrawurst':'Extrawürste',
                      'Kontrabass':'Kontrabässe','Stabsarzt':'Stabsärzte',
                      'Belagerungszustand':'Belagerungszustände','Wahlbezirk':'Wahlbezirke',
                      'Internetzugang':'Internetzugänge','Liegeplatz':'Liegeplätze',
                      'Thermalbad':'Thermalbäder','Fachkraft':'Fachkräfte',
                      'Atomreaktor':'Atomreaktoren','Bergspitze':'Bergspitzen',
                      'Pneumonie':'Pneumonien','Reservebank':'Reservebänke',
                      'Relaisstation':'Relaisstationen','Schiffsrumpf':'Schiffsrümpfe',
                      'Metadaten':'Metadaten','Röteln':'Röteln','Schweinestall':'Schweineställe','Traummann':'Traummänner',
                      'Vergnügungspark':'Vergnügungsparks','Spektrum':'Spektren',
                      'Bauteil':'Bauteile','Stammgast':'Stammgäste','Wegweiser':'Wegweiser',
                      'Otter':'Otter','Karat':'Karat','Laderaum':'Laderäume',
                      'Mindestlohn':'Mindestlöhne','Verfallsdatum':'Verfallsdaten',
                      'Blutkreislauf':'Blutkreisläufe','Fuhrpark':'Fuhrparks',
                      'Führungskraft':'Führungskräfte','Autohaus':'Autohäuser',
                      'Schriftzug':'Schriftzüge','Stundenglas':'Stundengläser','Tramper':'Tramper',
                      'Kunstmuseum':'Kunstmuseen','Taucheranzug':'Taucheranzüge','Netzhaut':'Netzhäute'}.items():
    e=next(r for r in data if r['lemma']==word)
    assert e['grammar']['plural']==expected
    assert [f['text'] for f in e['forms'] if f['tag']=='plural']==([] if word==expected else [expected])
for e in added:
    patch=patches.get(e['lemma'],{})
    if patch.get('pluralOnly'):
        assert 'gender' not in e['grammar'] and e['grammar']['article']=='die'
    if 'note' in patch:
        assert e['senses'][0]['usageNote'].endswith(patch['note'])
print('PASS corrected noun paradigms, plural-only articles and usage notes')

for bad in ([],['x'],[False,'x'],['a',''],['a','b',None],['a','b','c','d'],1,{}):
    for row in (['Probe','die','+n',[0],bad], {'hasArticle':bad}):
        try: unpack_inline(row)
        except ValueError: continue
        raise AssertionError('malformed inline article accepted')
probe=copy.deepcopy(added[:1])
for example in ('Bitte ~ behalten.', 'Hier steht '+probe[0]['lemma']+' zweimal: '+probe[0]['lemma']+'.'):
    probe[0]['senses'][0]['examples']=[example]
    pair=encode(probe,'test',inline_articles=True)
    assert bool(pair[1]['articles']) == ('~' in example)
    assert decode(*pair)==probe
print('PASS inline records preserve literal tildes and repeated words')
