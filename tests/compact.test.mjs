import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {hydrateDictionary} from '../assets/0.9.18/dictionary.mjs';
import {hydrateDictionary as previous} from '../assets/0.9.17/dictionary.mjs';

const read=(version,name)=>JSON.parse(gunzipSync(readFileSync(new URL(
 `../assets/${version}/dictionary-${name}.json.gz`,import.meta.url))));
const python=code=>JSON.parse(execFileSync('python',['-c',
 'from scripts.bulk_editorial import *\n'+code],
 {cwd:new URL('../',import.meta.url),maxBuffer:128*1024*1024}));
const old=previous(read('0.9.17','core'),read('0.9.17','content'),'0.9.17');
const [core,content]=python("print(canonical(encode(load_dictionary(Path('assets/0.9.17')), 'trial', short_nouns=True)))");
const decoded=hydrateDictionary(core,content,'trial');
assert.deepEqual(decoded,old);
assert.equal(content.articles.filter(Array.isArray).length,11500);
const n=core.entries.findIndex(Array.isArray);
assert(n>=0);
const sample=core.entries[n];
for(const malformed of [[],sample.slice(1),['A','bad',null,[0],false],['A','die',4,[0],false],
 ['A','die',null,[0],1],['A','die',null,null,true],['A','die',null,[-1],true]]){
 const entries=core.entries.slice();
 entries[n]=malformed;
 assert.throws(()=>hydrateDictionary({...core,entries},content,'trial'));
}
const index=content.articles.findIndex(Array.isArray);
const rows=content.articles.slice(), short=rows[index];
for(const bad of [short.slice(0,2),[...short.slice(0,2),''],[...short.slice(0,3),false],['missing',...short.slice(1)]]){
 rows[index]=bad;
 assert.throws(()=>hydrateDictionary(core,{...content,articles:rows},'trial'));
}
assert.deepEqual(hydrateDictionary(core,{...content,articles:content.articles.slice().reverse()},'trial'),old);
const empty=decoded.filter(e=>!e.senses.length);
assert.notEqual(empty[0].forms,empty[1].forms);
assert.notEqual(empty[0].pronunciation.audio,empty[1].pronunciation.audio);
for(const change of [{noStatus:false},{noStatus:true,editorialStatus:'draft'},{provenance:[-1]},{lemma:''}]){
 const copy={...core,entries:[{...core.entries[0],...change},...core.entries.slice(1)]};
 assert.throws(()=>hydrateDictionary(copy,content,'trial'));
}
assert.throws(()=>hydrateDictionary(core,{...content,schema:1},'trial'));
console.log('PASS schema 4 restores all',old.length,'predecessor records, independent defaults, invalid inputs');
if(!process.argv.includes('--trial')){
 const actual=hydrateDictionary(read('0.9.18','core'),read('0.9.18','content'),'0.9.18');
 const reference=python("print(canonical(load_dictionary(Path('assets/0.9.18'))))");
 assert.deepEqual(actual,reference);
 console.log('PASS full production dictionary matches Python decoder');
}
