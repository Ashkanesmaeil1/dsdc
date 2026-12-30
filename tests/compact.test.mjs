import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {hydrateDictionary} from '../assets/0.10.1/dictionary.mjs';
import {hydrateDictionary as previous} from '../assets/0.9.20/dictionary.mjs';

const read=(version,name)=>JSON.parse(gunzipSync(readFileSync(new URL(
 `../assets/${version}/dictionary-${name}.json.gz`,import.meta.url))));
const python=code=>JSON.parse(execFileSync('python',['-c',
 'from scripts.bulk_editorial import *\n'+code],
 {cwd:new URL('../',import.meta.url),maxBuffer:128*1024*1024}));
const old=previous(read('0.9.20','core'),read('0.9.20','content'),'0.9.20');
const [core,content]=python("print(canonical(encode(load_dictionary(Path('assets/0.9.20')), 'trial', inline_articles=True)))");
const decoded=hydrateDictionary(core,content,'trial');
assert.deepEqual(decoded,old);
const inline=r=>Array.isArray(r)?r[4]:r.hasArticle;
assert.equal(core.entries.filter(r=>Array.isArray(inline(r))).length,17613);
const n=core.entries.findIndex(Array.isArray);
assert(n>=0);
const sample=core.entries[n];
for(const malformed of [[],sample.slice(1),['A','bad',null,[0],false],['A','die',4,[0],false],
 ['A','die',null,[0],1],['A','die',null,null,true],['A','die',null,[-1],true]]){
 const entries=core.entries.slice();
 entries[n]=malformed;
 assert.throws(()=>hydrateDictionary({...core,entries},content,'trial'));
}
for(const isNounRow of [false,true]){
 const index=core.entries.findIndex(r=>Array.isArray(r)===isNounRow&&Array.isArray(inline(r)));
 assert(index>=0);
 const row=core.entries[index],entries=core.entries.slice();
 for(const bad of [[],['test'],[false,'ok'],['test',''],['x','y',false],['x','y','z','extra']]){
  entries[index]=isNounRow?[...row.slice(0,4),bad]:{...row,hasArticle:bad};
  assert.throws(()=>hydrateDictionary({...core,entries},content,'trial'),/eingebetteter Artikel/);
 }
 const duplicate={id:decoded[index].id,senses:decoded[index].senses};
 assert.throws(()=>hydrateDictionary(core,{...content,articles:[...content.articles,duplicate]},'trial'),/eingebetteter Artikel/);
}
assert.deepEqual(hydrateDictionary(core,{...content,articles:content.articles.slice().reverse()},'trial'),old);
// The predecessor now has a first meaning for every record.
assert(decoded.every(e=>e.senses.length));
const empty=decoded.filter(e=>!e.forms.length&&!e.pronunciation.audio.length);
assert(empty.length>=2);
assert.notEqual(empty[0].forms,empty[1].forms);
assert.notEqual(empty[0].pronunciation.audio,empty[1].pronunciation.audio);
for(const change of [{noStatus:false},{noStatus:true,editorialStatus:'draft'},{provenance:[-1]},{lemma:''}]){
 const copy={...core,entries:[{...core.entries[0],...change},...core.entries.slice(1)]};
 assert.throws(()=>hydrateDictionary(copy,content,'trial'));
}
assert.throws(()=>hydrateDictionary(core,{...content,schema:1},'trial'));
console.log('PASS schema 5 restores all',old.length,'predecessor records, independent defaults, invalid inputs');
if(!process.argv.includes('--trial')){
 const actual=hydrateDictionary(read('0.10.1','core'),read('0.10.1','content'),'0.10.1');
 const reference=python("print(canonical(load_dictionary(Path('assets/0.10.1'))))");
 assert.deepEqual(actual,reference);
 console.log('PASS full production dictionary matches Python decoder');
}

const release='0.10.1', next=read(release,'core'), nextContent=read(release,'content');
assert.equal(next.schema,6);
for(const value of ['·Haus','Haus·','an··ge·hen','',null]){
 const row=next.entries.find(r=>Array.isArray(r)&&r.length===4);
 assert.throws(()=>hydrateDictionary({...next,entries:[[value,...row.slice(1)]]},{...nextContent,articles:[]},release));
}
for(const formTags of [null,[[]],[[false]]]){
 assert.throws(()=>hydrateDictionary({...next,formTags},nextContent,release));
}
const idx=next.entries.findIndex(r=>Number.isInteger(r.forms?.[0]));
assert(idx>=0);
for(const forms of [[-1,'a'],[next.formTags.length,'a'],[0,null],[0]]){
 const entries=next.entries.slice();
 entries[idx]={...entries[idx],forms};
 assert.throws(()=>hydrateDictionary({...next,entries},nextContent,release));
}
console.log('PASS invalid schema 6 readings and shared form tags rejected');
