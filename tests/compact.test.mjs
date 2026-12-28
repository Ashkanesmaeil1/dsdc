import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {hydrateDictionary} from '../assets/0.9.16/dictionary.mjs';
import {hydrateDictionary as previous} from '../assets/0.9.14/dictionary.mjs';

const read=(version,name)=>JSON.parse(gunzipSync(readFileSync(new URL(
 `../assets/${version}/dictionary-${name}.json.gz`,import.meta.url))));
const python=code=>JSON.parse(execFileSync('python',['-c',
 'from scripts.bulk_editorial import *\n'+code],
 {cwd:new URL('../',import.meta.url),maxBuffer:128*1024*1024}));
const old=previous(read('0.9.14','core'),read('0.9.14','content'),'0.9.14');
const [core,content]=python("print(canonical(encode(load_dictionary(Path('assets/0.9.14')), 'trial', compact=True)))");
const decoded=hydrateDictionary(core,content,'trial');
assert.deepEqual(decoded,old);
const empty=decoded.filter(e=>!e.senses.length);
assert.notEqual(empty[0].forms,empty[1].forms);
assert.notEqual(empty[0].pronunciation.audio,empty[1].pronunciation.audio);
for(const change of [{noStatus:false},{noStatus:true,editorialStatus:'draft'},{provenance:[-1]},{lemma:''}]){
 const copy={...core,entries:[{...core.entries[0],...change},...core.entries.slice(1)]};
 assert.throws(()=>hydrateDictionary(copy,content,'trial'));
}
assert.throws(()=>hydrateDictionary(core,{...content,schema:1},'trial'));
console.log('PASS schema 2 restores all',old.length,'predecessor records, independent defaults, invalid inputs');
if(!process.argv.includes('--trial')){
 const actual=hydrateDictionary(read('0.9.16','core'),read('0.9.16','content'),'0.9.16');
 const reference=python("print(canonical(load_dictionary(Path('assets/0.9.16'))))");
 assert.deepEqual(actual,reference);
 console.log('PASS full production dictionary matches Python decoder');
}
