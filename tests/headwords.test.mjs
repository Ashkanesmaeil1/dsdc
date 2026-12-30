// Validate every newly released lemma through the actual indexed search.
import fs from 'node:fs';import zlib from 'node:zlib';
import {performance} from 'node:perf_hooks';import assert from 'node:assert/strict';
import {createSearch} from '../assets/0.10.1/search.mjs';
const base=new URL('../assets/0.10.1/',import.meta.url);
import {hydrateDictionary} from '../assets/0.10.1/dictionary.mjs';
const read=name=>JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL(name,base))));
let start=performance.now();const entries=hydrateDictionary(read('dictionary-core.json.gz'),read('dictionary-content.json.gz'),'0.10.1');const parseMs=performance.now()-start;
start=performance.now();const lookup=createSearch(entries);const indexMs=performance.now()-start;
const report=JSON.parse(fs.readFileSync(new URL('../data-reports/v097_headwords.json',import.meta.url),'utf8'));
const ids=new Set(report.entries.map(x=>x.id)), times=[];
for(const e of entries.filter(x=>ids.has(x.id))){
 const t=performance.now(), results=lookup(e.lemma);
 assert(results.some(r=>r.entry.id===e.id),'missing '+e.lemma);
 times.push(performance.now()-t);
}
assert.equal(times.length,5000);assert.equal(lookup('').total,20000);
assert.equal(lookup('freiwillig')[0].entry.pos,'adjective');
assert.equal(lookup('Monate').some(r=>r.entry.id==='monat.noun'),true);
times.sort((a,b)=>a-b);
const timed=(queries,mode)=>{const t=[];for(const q of queries){const a=performance.now();lookup(q,{mode});t.push(performance.now()-a)}t.sort((a,b)=>a-b);return{p50:t[Math.floor(t.length*.5)],p95:t[Math.floor(t.length*.95)]}};
const prefix=timed(['a','an','aus','be','ein','ge','sch','ver','vor','zu','über','un','ab','vor','aus','ent','mit','auf','unter','er'],'normal');
const fuzzy=timed(['gescheft','freivilig','schprachen','wohunung','wiederholln','gegesen','Fahrrad','Kopfhörar','fräundlich','schreibben'],'similar');
const wildcard=timed(['*schaft','*ung','an*','ver*','?aus','*lich'],'wildcard');
console.log('PASS',JSON.stringify({count:times.length,parseMs,indexMs,exact:{p50:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)]},prefix,fuzzy,wildcard}));
const spellings=new Set(entries.map(e=>e.lemma.normalize('NFC')));
assert.equal(spellings.size,20000);
assert(entries.every(e=>e.senses.length>0&&e.editorialStatus!=='headword_draft'));
for(const word of spellings) assert.equal(lookup(word)[0]?.entry.lemma.normalize('NFC'),word,word);
console.log('PASS all 20,000 exact spellings rank first');
const meaningBatch=JSON.parse(fs.readFileSync(new URL('../data-reports/v099_meanings.json',import.meta.url),'utf8'));
const editedIds=new Set(meaningBatch.entries.map(x=>x.id));
let checkedForms=0;
for(const entry of entries.filter(e=>editedIds.has(e.id))){
 for(const {text} of entry.forms){
  assert(lookup(text,{grouped:false}).some(r=>r.entry.id===entry.id),entry.id+' missing form '+text);
  checkedForms++;
 }
}
console.log('PASS indexed forms in meaning batch',checkedForms);

const pilot=JSON.parse(fs.readFileSync(new URL('../data-reports/v0910_meanings.json',import.meta.url),'utf8'));
const pass=JSON.parse(fs.readFileSync(new URL('../data-reports/v0100_polysemy.json',import.meta.url),'utf8'));
const secondPass=JSON.parse(fs.readFileSync(new URL('../data-reports/v0101_polysemy.json',import.meta.url),'utf8'));
const expanded=new Map([...pass.entries,...secondPass.entries].map(e=>[e.id,e]));
assert.equal(expanded.size,250);
const checkSenseCount=(result,id)=>{
 const updated=expanded.get(id);
 assert(result,id);
 assert.equal(result.entry.senses.length,updated?.senses??1,id);
 assert(result.entry.senses.every(s=>s.examples.length===(updated?3:1)),id);
};
for(const e of pilot.entries) {
 const result=lookup(e.lemma,{grouped:false}).find(x=>x.entry.id===e.id);
 checkSenseCount(result,e.id);
 for(const form of result.entry.forms)assert(lookup(form.text,{grouped:false}).some(x=>x.entry.id===e.id),e.id+' '+form.text);
}
console.log('PASS all 500 pilot entries and indexed forms');
const core=read('dictionary-core.json.gz'),content=read('dictionary-content.json.gz');
assert.throws(()=>hydrateDictionary(core,{...content,release:'wrong'},'0.10.1'));
assert.throws(()=>hydrateDictionary(core,{...content,articles:content.articles.slice(1)},'0.10.1'));
assert.throws(()=>hydrateDictionary(core,{...content,articles:[...content.articles,content.articles[0]]},'0.10.1'));
console.log('PASS packed data mismatched, missing and duplicate article rejection');
for(const version of ['0911','0912','0913','0914','0915','0916','0917','0918','0919','0920']){
 const batch=JSON.parse(fs.readFileSync(new URL('../data-reports/v'+version+'_meanings.json',import.meta.url),'utf8'));
 assert.equal(batch.entries.length,version==='0920'?2113:['0914','0915','0916','0917','0918','0919'].includes(version)?2000:1000);
 let forms=0;
 for(const {lemma,id} of batch.entries){
  const result=lookup(lemma,{grouped:false}).find(x=>x.entry.id===id);
  checkSenseCount(result,id);
  for(const form of result.entry.forms){
   assert(lookup(form.text,{grouped:false}).some(x=>x.entry.id===id),id+' '+form.text);
   forms++;
  }
 }
 console.log('PASS v'+version, batch.entries.length,'initial meanings and indexed forms',forms);
}

const allForms=new Set();
for(const {lemma,id,searchForms} of pass.entries){
 const result=lookup(lemma,{grouped:false}).find(x=>x.entry.id===id);
 checkSenseCount(result,id);
 const distinct=new Set(result.entry.forms.map(f=>f.text));
 assert.equal(distinct.size,searchForms,id);
 for(const form of distinct){
  assert(lookup(form,{grouped:false}).some(x=>x.entry.id===id&&x.match===form),id+' '+form);
  allForms.add(form);
 }
}
assert.equal(allForms.size,1726);
console.log('PASS all 50 polysemous verbs and',allForms.size,'distinct inflected searches');

const readings=new Map();
for(const e of entries){
 assert.equal(e.syllables.replaceAll('·',''),e.lemma);
 assert(e.syllables.split('·').every(Boolean));
 if(readings.has(e.lemma))assert.equal(readings.get(e.lemma),e.syllables);
 readings.set(e.lemma,e.syllables);
}
for(const [word,text] of readings)assert.equal(lookup(text)[0]?.entry.lemma,word,text);
assert.equal([...readings.values()].filter(s=>s.includes('·')).length,18632);
let formTotal=0;
for(const {lemma,id,searchForms} of secondPass.entries){
 const result=lookup(lemma,{grouped:false}).find(x=>x.entry.id===id);
 checkSenseCount(result,id);
 const forms=new Set(result.entry.forms.map(f=>f.text));
 assert.equal(forms.size,searchForms,id);
 for(const text of forms)assert(lookup(text,{grouped:false}).some(x=>x.entry.id===id),id+' '+text);
 formTotal+=forms.size;
}
assert.equal(formTotal,secondPass.searchForms);
console.log('PASS 20,000 learner display searches, 200 expanded entries and',formTotal,'indexed forms');
