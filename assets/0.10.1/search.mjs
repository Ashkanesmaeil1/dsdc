// Indexed German dictionary search. No backend or external runtime dependencies.
export const normalize=s=>s.normalize('NFC').trim().toLocaleLowerCase('de-DE').replace(/\s+/g,' ');
export const fold=s=>normalize(s).replace(/ß/g,'ss').normalize('NFD').replace(/\p{Diacritic}/gu,'');
const germanFold=s=>fold(normalize(s).replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue'));
function distance(a,b,max){
 if(Math.abs(a.length-b.length)>max)return max+1;
 let prev=Array.from({length:b.length+1},(_,i)=>i),prior=null;
 for(let i=1;i<=a.length;i++){
  const next=[i];
  for(let j=1;j<=b.length;j++){
   next[j]=Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
   if(prior&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])next[j]=Math.min(next[j],prior[j-2]+1);
  }prior=prev;prev=next;
 }
 return prev[b.length];
}
const escapeReg=s=>s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
// Building the regex from individual, escaped characters prevents injecting regex syntax.
function patternRegex(q){return new RegExp('^'+Array.from(fold(q)).map(c=>c==='*'?'.*':c==='?'?'.':escapeReg(c)).join('').replace(/(?:\.\*){2,}/g,'.*')+'$','u')}
function lowerBound(arr,key){
 let lo=0,hi=arr.length;while(lo<hi){const i=(lo+hi)>>>1;if(arr[i].key<key)lo=i+1;else hi=i;}return lo;
}
function indexRows(rows,prop){return rows.map(v=>({key:v[prop],v})).sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0)}
function visitPrefix(index,key,fn){for(let i=lowerBound(index,key);i<index.length&&index[i].key.startsWith(key);i++)fn(index[i].v,index[i].key===key)}
export function createSearch(entries){
 const coll=new Intl.Collator('de',{sensitivity:'variant'}),rows=[],byLength=new Map();
 const alphabetical=[...entries].sort((a,b)=>coll.compare(a.lemma,b.lemma)||a.pos.localeCompare(b.pos)||a.id.localeCompare(b.id));
 for(const entry of entries){
  const vals=[{text:entry.lemma,kind:'headword'},...entry.variants.map(text=>({text,kind:'variant'})),...entry.forms.map(f=>({text:f.text,kind:'form',tag:f.tag})),...(entry.phrases??[]).flatMap(p=>[p.phrase,...p.variants].map(text=>({text,kind:'phrase'})))];
  const seen=new Set();
  for(const val of vals){
   const key=val.text+'\t'+val.kind;if(seen.has(key))continue;seen.add(key);
   const n=normalize(val.text);if(!n||n.length>120)continue;
   const v={...val,entry,n,f:fold(n),g:germanFold(n),base:val.kind==='headword'?0:val.kind==='phrase'?1:val.kind==='variant'?2:4};
   rows.push(v);
   for(const len of new Set([v.f.length,v.g.length])){
    if(!byLength.has(len))byLength.set(len,[]);byLength.get(len).push(v);
   }
  }
 }
 const indexes=[indexRows(rows,'n'),indexRows(rows,'f'),indexRows(rows,'g')];
 const order=(a,b)=>a.rank-b.rank||a.casePenalty-b.casePenalty||Number(a.entry.editorialStatus==='headword_draft')-Number(b.entry.editorialStatus==='headword_draft')||coll.compare(a.entry.lemma,b.entry.lemma)||Number(a.entry.editorialStatus==='source_draft')-Number(b.entry.editorialStatus==='source_draft')||a.entry.pos.localeCompare(b.entry.pos)||a.entry.id.localeCompare(b.entry.id);
 function page(all,limit,offset){const result=all.slice(offset,offset+limit);result.total=all.length;return result}
 let lastKey=null,lastAll=[];
 return (query,{mode='normal',limit=50,offset=0,grouped=true}={})=>{
  const raw=query.normalize('NFC').replaceAll('·','').trim(),q=normalize(raw);limit=Math.max(1,Math.min(500,Math.floor(limit)));offset=Math.max(0,Math.floor(offset));
  if(q.length>120)return page([],limit,offset);
  const cacheKey=mode+'\0'+raw+'\0'+grouped;
  if(lastKey===cacheKey)return page(lastAll,limit,offset);
  let all=[];
  if(!q&&mode==='normal'){
   all=alphabetical.map(entry=>({entry,rank:0,casePenalty:0,match:entry.lemma,kind:'headword',tag:null}));
  }else if(q){
   const f=fold(q),g=germanFold(q),best=new Map();
   function put(v,rank){
    const r={entry:v.entry,rank,casePenalty:v.text===raw?0:1,match:v.text,kind:v.kind,tag:v.tag??null};
    const prev=best.get(v.entry.id);
    if(!prev||order(r,prev)<0)best.set(v.entry.id,r);
   }
   if(mode==='wildcard'){
    const pattern=patternRegex(q);
    for(const v of rows)if(pattern.test(v.f))put(v,v.kind==='headword'?0:1);
   }else if(mode==='similar'){
    const max=Math.max(1,Math.min(3,Math.floor(q.length/3))),checked=new Set();
    const lengths=new Set();
    for(let delta=-max;delta<=max;delta++){lengths.add(f.length+delta);lengths.add(g.length+delta)}
    for(const len of lengths)for(const v of byLength.get(len)??[]){
     if(checked.has(v))continue;checked.add(v);
     const d=Math.min(distance(f,v.f,max),distance(g,v.g,max));
     if(d<=max)put(v,d*10+(v.kind==='headword'?0:1));
    }
   }else{
    visitPrefix(indexes[0],q,(v,exact)=>put(v,(exact?0:20)+v.base));
    visitPrefix(indexes[1],f,(v,exact)=>put(v,(exact?8:25)+v.base));
    visitPrefix(indexes[2],g,(v,exact)=>put(v,(exact?8:25)+v.base));
   }
   all=[...best.values()].sort(order);
  }
  // Group after ranking but before pagination: preserve the best matched inflection.
  if(grouped){const seen=new Set();all=all.filter(hit=>{const key=hit.entry.lemma.normalize('NFC');if(seen.has(key))return false;seen.add(key);return true})}
  lastKey=cacheKey;lastAll=all;return page(all,limit,offset);
 };
}
