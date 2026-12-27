// Validate every newly released lemma through the actual indexed search.
import fs from 'node:fs';import zlib from 'node:zlib';
import {performance} from 'node:perf_hooks';import assert from 'node:assert/strict';
import {createSearch} from '../assets/0.9.6/search.mjs';
const base=new URL('../assets/0.9.6/',import.meta.url);
const bytes=fs.readFileSync(new URL('dictionary.json.gz',base));
let start=performance.now();const entries=JSON.parse(zlib.gunzipSync(bytes));const parseMs=performance.now()-start;
start=performance.now();const lookup=createSearch(entries);const indexMs=performance.now()-start;
const report=JSON.parse(fs.readFileSync(new URL('../data-reports/v096_headwords.json',import.meta.url),'utf8'));
const ids=new Set(report.entries.map(x=>x.id)), times=[];
for(const e of entries.filter(x=>ids.has(x.id))){
 const t=performance.now(), results=lookup(e.lemma);
 assert(results.some(r=>r.entry.id===e.id),'missing '+e.lemma);
 times.push(performance.now()-t);
}
assert.equal(times.length,5000);assert.equal(lookup('').total,15000);
assert.equal(lookup('freiwillig')[0].entry.pos,'adjective');
assert.equal(lookup('Monate').some(r=>r.entry.id==='monat.noun'),true);
times.sort((a,b)=>a-b);
const timed=(queries,mode)=>{const t=[];for(const q of queries){const a=performance.now();lookup(q,{mode});t.push(performance.now()-a)}t.sort((a,b)=>a-b);return{p50:t[Math.floor(t.length*.5)],p95:t[Math.floor(t.length*.95)]}};
const prefix=timed(['a','an','aus','be','ein','ge','sch','ver','vor','zu','über','un','ab','vor','aus','ent','mit','auf','unter','er'],'normal');
const fuzzy=timed(['gescheft','freivilig','schprachen','wohunung','wiederholln','gegesen','Fahrrad','Kopfhörar','fräundlich','schreibben'],'similar');
const wildcard=timed(['*schaft','*ung','an*','ver*','?aus','*lich'],'wildcard');
console.log('PASS',JSON.stringify({count:times.length,parseMs,indexMs,exact:{p50:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)]},prefix,fuzzy,wildcard}));
