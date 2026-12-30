// Local learning data uses immutable lexical IDs, not spellings.
const DAY=86400000,STEP_DAYS=[0,1,3,7,14,30,60,90];
const GRADES=['again','hard','good','easy'];
function plan(stage,grade){
 const next=grade==='again'?0:Math.min(STEP_DAYS.length-1,grade==='hard'?Math.max(1,stage-1):stage+(grade==='good'?1:2));
 const delay=grade==='again'?600000:grade==='hard'&&stage<=1?DAY/2:STEP_DAYS[next]*DAY;
 const label=delay<DAY?(delay===600000?'10 Min.':'12 Std.'):delay/DAY+' T.';
 return {next,delay,label};
}
export function createStudyStore(storage,knownIds,clock=Date.now,studyIds=knownIds){
 const key='dsdc-study-v1',limit=100;let persisted=true;
 function clean(values,max){return [...new Set(Array.isArray(values)?values.filter(x=>typeof x==='string'&&knownIds.has(x)):[])].slice(0,max)}
 let state={favorites:[],history:[],reviews:Object.create(null)};
 try{const raw=JSON.parse(storage?.getItem(key)??'null');
  if(raw&&typeof raw==='object'){
   state.favorites=clean(raw.favorites,knownIds.size);state.history=clean(raw.history,limit);
   for(const [id,r] of Object.entries(raw.reviews??{})){
    if(knownIds.has(id)&&r&&Number.isInteger(r.stage)&&r.stage>=0&&r.stage<STEP_DAYS.length&&Number.isFinite(r.due)&&r.due>=0&&r.due<=8640000000000000)state.reviews[id]={stage:r.stage,due:r.due};
   }
  }
 }catch(error){}
 function save(){try{if(!storage)throw Error('Storage unavailable');storage.setItem(key,JSON.stringify(state));persisted=true}catch(error){persisted=false}return persisted}
 function due(now=clock()){return state.favorites.filter(id=>studyIds.has(id)&&(!state.reviews[id]||state.reviews[id].due<=now)).sort((a,b)=>(state.reviews[a]?.due??Infinity)-(state.reviews[b]?.due??Infinity))}
 return {
  favorites:()=>state.favorites.slice(),history:()=>state.history.slice(),
  has:id=>state.favorites.includes(id),
  toggle(id){if(!knownIds.has(id))return persisted;state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):[id,...state.favorites];return save()},
  visit(id){if(!knownIds.has(id))return persisted;state.history=[id,...state.history.filter(x=>x!==id)].slice(0,limit);return save()},
  clearHistory(){state.history=[];return save()},
  reviewInfo:id=>state.reviews[id]?{...state.reviews[id]}:null,
  due,
  summary(now=clock()){
   const counts={total:state.favorites.filter(id=>studyIds.has(id)).length,new:0,learning:0,known:0,due:due(now).length,next:null};
   for(const id of state.favorites){if(!studyIds.has(id))continue;const r=state.reviews[id];if(!r)counts.new++;else{if(r.stage>=4)counts.known++;else counts.learning++;if(r.due>now&&(counts.next===null||r.due<counts.next))counts.next=r.due}}
   return counts;
  },
  schedule(id,grade,now=clock()){
   if(!studyIds.has(id)||!state.favorites.includes(id)||!GRADES.includes(grade)||!Number.isFinite(now)||now<0)return null;
   const old=state.reviews[id];if(old&&old.due>now)return null;
   const {next,delay}=plan(old?.stage??0,grade);
   state.reviews[id]={stage:next,due:now+delay};
   return {...state.reviews[id],persisted:save()};
  },
  intervals(id){
   const stage=state.reviews[id]?.stage??0;return Object.fromEntries(GRADES.map(g=>[g,plan(stage,g).label]));
  }
 };
}
