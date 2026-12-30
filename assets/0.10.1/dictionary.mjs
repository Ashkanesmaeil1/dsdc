// Reconstruct the original dictionary entry format from independent compact packs.
export function hydrateDictionary(core, content, release) {
 if(![5,6].includes(core?.schema)||content?.schema!==core.schema||core.release!==release||content.release!==release||
    !Array.isArray(core.entries)||!Array.isArray(core.sources)||!Array.isArray(content.articles))
  throw new Error('Unpassende Wörterbuchdaten');
 const articles=new Map(), ids=new Set();
 const note='Erstbedeutung im Aufbau. Weitere Bedeutungen und Beispiele folgen.';
 for(const raw of content.articles){
  let article=raw;
  if(Array.isArray(raw)){
   if((raw.length!==3&&raw.length!==4)||!raw.every(v=>typeof v==='string'&&v.trim()))
    throw new Error('Ungültiger Kurzartikel');
   const [id,definition,example,extra='']=raw;
   article={id,senses:[{id:id+'.1',definition,examples:[example],labels:[],usageNote:note+extra}]};
  }
  if(articles.has(article.id)||!Array.isArray(article.senses))throw new Error('Ungültiger Artikel');
  articles.set(article.id,article);
 }
 const suffixes=new Map([['noun','noun'],['verb','v'],['adjective','adj'],['adverb','adv']]);
 const genders=new Map([['der','masculine'],['die','feminine'],['das','neuter']]);
 function expandNoun(raw){
  if(!Array.isArray(raw))return raw;
  const [lemma,article,plural,provenance,active]=raw;
  if(raw.length!==5||typeof lemma!=='string'||!lemma.trim()||!genders.has(article)||
     !Array.isArray(provenance)||(typeof active!=='boolean'&&!Array.isArray(active))||
     (plural!==null&&(typeof plural!=='string'||!plural.trim())))
   throw new Error('Ungültiger Substantiveintrag');
  const grammar={article,gender:genders.get(article)};
  const row={lemma,pos:'noun',grammar,provenance};
  if(plural!==null){
   grammar.plural=plural.startsWith('+')?lemma+plural.slice(1):plural;
   row.forms=grammar.plural.split(' / ').filter(f=>f&&f!==lemma).map(text=>({text,tag:'plural'}));
  }
  if(active)Object.assign(row,{editorialStatus:'original_draft',hasArticle:active});
  return row;
 }
// Decode the dotted heading before deriving IDs, suffixes or example text.
 const tags=core.formTags;
 if(core.schema===6&&(!Array.isArray(tags)||tags.some(a=>!Array.isArray(a)||!a.length||!a.every(t=>typeof t==='string'&&t))))
  throw Error('Ungültige Wortformgruppen');
 function expandReading(raw){
  if(core.schema===5)return expandNoun(raw);
  const reading=Array.isArray(raw)?raw[0]:raw.lemma;
  if(typeof reading!=='string'||reading.split('·').includes(''))throw Error('Ungültige Silben');
  const lemma=reading.replaceAll('·','');
  let r;
  if(Array.isArray(raw)){
   if(raw.length===4&&suffixes.has(raw[1])){
    r={lemma,pos:raw[1],provenance:raw[2],editorialStatus:'original_draft',hasArticle:raw[3]};
   }else r=expandNoun([lemma,...raw.slice(1)]);
  }else{
   r={...raw,lemma};
   if(r.forms?.length&&typeof r.forms[0]!=='object'){
    const [key,...texts]=r.forms;
    if(!Number.isInteger(key)||tags[key]?.length!==texts.length||!texts.every(t=>typeof t==='string'&&t))
     throw Error('Ungültige Wortformgruppe');
    r.forms=texts.map((text,i)=>({text,tag:tags[key][i]}));
   }
  }
  r.syllables=reading;
  return r;
 }
 const entries=core.entries.map(raw=>{
  const {hasArticle=false,provenance,noStatus,...fields}=expandReading(raw);
  if(!fields.lemma||typeof fields.lemma!=='string'||!fields.pos)
   throw new Error('Ungültiges Stichwort');
  // Allocate missing collections per word so edits cannot leak between records.
  const row=Object.assign({
   language:'de',syllables:fields.lemma,variants:[],grammar:{},forms:[],relations:[],
   pronunciation:{ipa:'',audio:[]},editorialStatus:'headword_draft'
  },fields);
  if(!Object.hasOwn(fields,'id')&&suffixes.has(row.pos))
   row.id=row.lemma.toLowerCase()+'.'+suffixes.get(row.pos);
  if(noStatus!==undefined){
   if(noStatus!==true||Object.hasOwn(fields,'editorialStatus'))throw new Error('Ungültiger Status');
   delete row.editorialStatus;
  }
  if(!row.id||ids.has(row.id)||!Array.isArray(provenance))throw new Error('Ungültiges Stichwort');
  ids.add(row.id);
  let article=articles.get(row.id);
  if(Array.isArray(hasArticle)){
   if(article||![2,3].includes(hasArticle.length)||!hasArticle.every(s=>typeof s==='string'&&s.trim()))
    throw new Error('Ungültiger eingebetteter Artikel: '+row.id);
   const [definition,sentence,extra='']=hasArticle;
   // Replace exact lemma repetitions only. A function keeps dollar signs literal.
   const example=sentence.replaceAll('~',()=>row.lemma);
   article={id:row.id,senses:[{id:row.id+'.1',definition,examples:[example],labels:[],usageNote:note+extra}]};
  }else if(hasArticle!==Boolean(article))throw new Error('Unvollständige Artikel: '+row.id);
  articles.delete(row.id);
  const sources=provenance.map(i=>{
   if(!Number.isInteger(i)||i<0||i>=core.sources.length)throw new Error('Ungültige Quelle');
   return core.sources[i];
  });
  const entry=row;
  entry.provenance=sources;
  entry.senses=article?.senses??[];
  if(article&&Object.hasOwn(article,'phrases'))entry.phrases=article.phrases;
  return entry;
 });
 if(articles.size)throw new Error('Artikel ohne Stichwort');
 return entries;
}

/* Reading boundaries adapted from the German Wortliste.
The MIT License (MIT)

Copyright (c) 2013-2014 Stephan Hennig, Werner Lemberg, Guenter Milde,
Sander van Geloven, Georg Pfeiffer, Gisbert W. Selke, Tobias Wendorf

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
