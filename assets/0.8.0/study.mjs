// Local study data uses immutable lexical IDs, not spellings.
export function createStudyStore(storage, knownIds){
 const key='dsdc-study-v1',limit=100;let persisted=true;
 function clean(values,max){return [...new Set(Array.isArray(values)?values.filter(x=>typeof x==='string'&&knownIds.has(x)):[])].slice(0,max)}
 let state={favorites:[],history:[]};
 try{const raw=JSON.parse(storage?.getItem(key)??'null');
  if(raw&&typeof raw==='object')state={favorites:clean(raw.favorites,knownIds.size),history:clean(raw.history,limit)};
 }catch(error){}
 function save(){try{if(!storage)throw Error('Storage unavailable');storage.setItem(key,JSON.stringify(state));persisted=true}catch(error){persisted=false}return persisted}
 return {
  favorites:()=>state.favorites.slice(),history:()=>state.history.slice(),
  has:id=>state.favorites.includes(id),
  toggle(id){if(!knownIds.has(id))return persisted;state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):[id,...state.favorites];return save()},
  visit(id){if(!knownIds.has(id))return persisted;state.history=[id,...state.history.filter(x=>x!==id)].slice(0,limit);return save()},
  clearHistory(){state.history=[];return save()}
 };
}
