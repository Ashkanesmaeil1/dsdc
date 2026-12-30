import { createSearch } from './search.mjs';
import { hydrateDictionary } from './dictionary.mjs';
import { createStudyStore } from './study.mjs';
const $=id=>document.getElementById(id);
function element(tag,text,cls){const node=document.createElement(tag);if(text!==undefined&&text!==null)node.textContent=text;if(cls)node.className=cls;return node}
const DATA_ROOT=new URL('./',import.meta.url);
async function loadCompressed(name){
 const response=await fetch(new URL(name,DATA_ROOT));
 if(!response.ok)throw new Error('HTTP '+response.status+' – '+name);
 const bytes=new Uint8Array(await response.arrayBuffer());
 // Some static servers already decompress Content-Encoding: gzip.
 if(bytes[0]!==31||bytes[1]!==139)return JSON.parse(new TextDecoder().decode(bytes));
 if(typeof DecompressionStream!=='function')throw new Error('Bitte den Browser aktualisieren');
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
async function start(){
try {
 const [core,content,bundledSpeech]=await Promise.all([loadCompressed('dictionary-core.json.gz'),loadCompressed('dictionary-content.json.gz'),loadCompressed('audio-index.json.gz')]);
 const entries=hydrateDictionary(core,content,'0.10.1');
 if(!Array.isArray(entries)||!entries.length)throw new Error('Leere Wortliste');
 const byId=new Map(entries.map(e=>[e.id,e])),search=createSearch(entries);
 const audioClips=new Map(Object.entries(bundledSpeech.clips));
 const bundledClip=e=>audioClips.get(e.lemma.normalize('NFC'));
 const compatClips=new Map(Object.entries(bundledSpeech.compatibility??{}));
 const legacyClips=new Map(Object.entries(bundledSpeech.legacySynthetic??{}));
 const packs=new Map();
 const maxPacks=4;
 // Resolved packets return synchronously, so a retry can play inside the
 // user gesture even on browsers that block playback after a network await.
 function clipUrl(key,mode='original'){
  const name=(mode==='compat'?compatClips:mode==='legacy'?legacyClips:audioClips).get(key);if(!name)throw new Error('Audiodatei fehlt');
  let pack=packs.get(name);
  if(!pack){
   pack={data:null,promise:null};packs.set(name,pack);
   pack.promise=loadCompressed(name).then(data=>{
    if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Ungültiges Audiopaket');
    pack.data=data;return data;
   }).catch(error=>{if(packs.get(name)===pack)packs.delete(name);throw error});
  }else{packs.delete(name);packs.set(name,pack)}
  while(packs.size>maxPacks)packs.delete(packs.keys().next().value);
  const lookup=data=>{
   const url=Object.hasOwn(data,key)?data[key]:null;
   if(typeof url!=='string'||!/^data:audio\/(ogg|wav|mpeg);base64,/.test(url))throw new Error('Aussprache fehlt');return url;
  };
  return pack.data?lookup(pack.data):pack.promise.then(lookup);
 }
 function supportsAudio(mime){
  try{const checker=window.Audio?.prototype?.canPlayType;
   return typeof checker!=='function'||checker.call(new window.Audio(),mime)!=='';
  }catch(error){return true}
 }
 const canOgg=supportsAudio('audio/ogg; codecs="vorbis"');
 const canWav=supportsAudio('audio/wav');
 const hasAudio=e=>Boolean(e.pronunciation.audio?.[0]||bundledClip(e));
 const pos={noun:'Substantiv',verb:'Verb',adjective:'Adjektiv',adverb:'Adverb',pronoun:'Pronomen',article:'Artikel',conjunction:'Konjunktion',particle:'Partikel',preposition:'Präposition',interjection:'Interjektion',numeral:'Numerale'};
 const kind={headword:'Stichwort',variant:'Schreibvariante',form:'Wortform',phrase:'Wendung'};
 const label={case:'Kasus',gender:'Genus',plural:'Plural',genitive:'Genitiv',past:'Präteritum',imperative:'Imperativ',participle:'Partizip II',auxiliary:'Hilfsverb',separable:'Trennbar',reflexive:'Reflexiv',comparative:'Komparativ',superlative:'Superlativ',degree:'Steigerungsform',base:'Grundform'};
 const tag={masculine:'Maskulinum',feminine:'Femininum',neuter:'Neutrum',both:'haben / sein',comparative:'Komparativ',colloquial:'umgangssprachlich',sport:'Sport',grammar:'Grammatik',everyday:'Alltagssprache',collective:'Kollektiv',business:'Wirtschaft',figurative:'übertragen',history:'historisch',formal:'gehoben',politics:'Politik',zoology:'Zoologie',astrology:'Astrologie'};
 const groups=new Map();
 for(const e of entries){if(!groups.has(e.lemma))groups.set(e.lemma,[]);groups.get(e.lemma).push(e)}
 // Stable numbering independent of the current search or selected inflection.
 const number=e=>{const g=groups.get(e.lemma);return g.length>1?g.findIndex(x=>x.id===e.id)+1:0};
 let activeAudio=null,playEpoch=0;
 const pronunciationCounts=new Map(), NORMAL_RATE=1, SLOW_RATE=.70;
 // Web Speech does not expose gender. Known common male voice names are
 // preferred as a heuristic; the user can override with any available German voice.
 const knownMale=v=>/\b(stefan|conrad|hans|markus|martin|michael|florian|ralf|klaus|male|männlich|deutsch männlich)\b/i.test(v.name||'');
 const voiceKey=v=>v.voiceURI||v.name+'|'+v.lang;
 let chosenVoice='';
 try{chosenVoice=window.localStorage?.getItem('dsdc-german-voice')||''}catch(error){}
 function germanVoices(){
  try{return (window.speechSynthesis?.getVoices()??[]).filter(v=>/^de([-_]|$)/i.test(v.lang))}catch(error){return []}
 }
 function chooseGermanVoice(voices){
  return voices.find(v=>voiceKey(v)===chosenVoice)??voices.find(v=>knownMale(v)&&v.lang==='de-DE'&&v.localService)??voices.find(v=>knownMale(v)&&v.lang==='de-DE')??voices.find(knownMale)??voices.find(v=>v.localService&&v.lang==='de-DE')??voices.find(v=>v.lang==='de-DE')??voices.find(v=>v.localService)??voices[0];
 }
 function voiceSettings(){
  const details=element('details',null,'voice-settings');details.append(element('summary','Stimme wählen'));
  const select=element('select',null,'voice-select');select.setAttribute('aria-label','Deutsche Stimme für synthetische Aussprache');
  function fill(){select.replaceChildren();const auto=element('option','Automatisch (männliche Stimme bevorzugt)');auto.value='';select.append(auto);for(const v of germanVoices()){const opt=element('option',v.name+' · '+v.lang);opt.value=voiceKey(v);select.append(opt)}select.value=chosenVoice; if(!germanVoices().some(v=>voiceKey(v)===chosenVoice))select.value=''}
  select.onchange=()=>{chosenVoice=select.value;try{window.localStorage?.setItem('dsdc-german-voice',chosenVoice)}catch(error){}};
  details.ontoggle=()=>{if(details.open)fill()};fill();details.append(select);return details;
 }
 function stopSpeech(){
  playEpoch++;if(activeAudio){activeAudio.pause();activeAudio=null}
  try{window.speechSynthesis?.cancel()}catch(error){}
 }
 function speechFallback(word,status,epoch,rate){
  if(epoch!==playEpoch)return;
  const synth=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance;
  if(!synth||!Utterance){status.textContent='Keine Sprachausgabe in diesem Browser.';return}
  const voices=germanVoices();
  if(!voices.length){status.textContent='Keine deutsche Stimme verfügbar. Bitte die Sprachstimme des Geräts prüfen.';return}
  const voice=chooseGermanVoice(voices);
  const u=new Utterance(word);u.lang=voice.lang;u.voice=voice;u.rate=rate;
  // No playback labels; the live region is reserved for actionable errors.
  u.onerror=()=>{if(epoch===playEpoch)status.textContent='Sprachausgabe fehlgeschlagen.'};
  try{synth.speak(u)}catch(error){status.textContent='Sprachausgabe fehlgeschlagen.'}
 }
 async function speakEntry(e,status){
  stopSpeech();const epoch=playEpoch,rec=e.pronunciation.audio?.[0],clip=bundledClip(e);
  const key=e.lemma.normalize('NFC'),count=(pronunciationCounts.get(key)??0)+1;pronunciationCounts.set(key,count);
  const rate=count%2===0?SLOW_RATE:NORMAL_RATE;status.textContent='';
  const audioKey=rec?.clipKey??key,hasCompat=compatClips.has(audioKey);
  let finished=false,compatTried=false,legacyTried=false;
  const fallback=()=>{if(finished||epoch!==playEpoch)return;finished=true;activeAudio=null;speechFallback(e.lemma,status,epoch,rate)};
  const retry=()=>{if(finished||epoch!==playEpoch)return;finished=true;activeAudio=null;status.textContent='Bitte erneut auf Anhören tippen.';pronunciationCounts.set(key,count-1)};
  const attempt=async mode=>{
   if(epoch!==playEpoch||finished)return;
   if(mode==='compat')compatTried=true;
   if(mode==='legacy')legacyTried=true;
   const next=()=>{if(finished||epoch!==playEpoch)return;if(hasCompat&&!compatTried)return attempt('compat');if(!legacyTried&&legacyClips.has(key))return attempt('legacy');fallback()};
   let url;
   try{const found=clipUrl(mode==='legacy'?key:audioKey,mode);url=typeof found==='string'?found:await found}catch(error){return next()}
   if(epoch!==playEpoch||finished)return;
   if(mode==='original'&&hasCompat&&((url.startsWith('data:audio/ogg;')&&!canOgg)||(url.startsWith('data:audio/wav;')&&!canWav)))return attempt('compat');
   let audio;try{audio=new window.Audio(url);activeAudio=audio;audio.defaultPlaybackRate=rate;audio.playbackRate=rate;audio.preservesPitch=true;audio.webkitPreservesPitch=true;audio.mozPreservesPitch=true}catch(error){return next()}
   let failed=false;
   const handleError=error=>{
    if(failed||finished||epoch!==playEpoch)return;
    failed=true;activeAudio=null;try{audio.pause()}catch(ignored){}
    return error?.name==='NotAllowedError'?retry():next()
   };
   audio.onloadedmetadata=()=>{if(epoch===playEpoch&&!failed){audio.playbackRate=rate;audio.preservesPitch=true;audio.webkitPreservesPitch=true;audio.mozPreservesPitch=true}};
   audio.onended=()=>{if(epoch===playEpoch&&!failed){activeAudio=null;finished=true}};
   audio.onerror=()=>handleError(audio.error);
   try{await audio.play();if(mode==='legacy'&&!failed&&epoch===playEpoch)status.textContent='Synthetische Ersatzaussprache (Original nicht verfügbar).'}catch(error){return handleError(error)}
  };
  if((rec||clip)&&typeof window.Audio==='function'){
   // Prefer a compatible format up front when the original is known to be unsupported.
   const wav=rec?.fileName?.toLowerCase().endsWith('.wav');
   return attempt(hasCompat&&(wav?!canWav:!canOgg)?'compat':'original');
  }else fallback();
 }
 // Request voice list early: browsers may populate asynchronously.
 try{window.speechSynthesis?.getVoices()}catch(error){}
 let active=null, visible=50, studyView='dictionary', session=null;
 let storage;try{storage=window.localStorage}catch(error){}
 const study=createStudyStore(storage,new Set(byId.keys()),Date.now,new Set(entries.filter(e=>e.senses.length>0).map(e=>e.id)));
 function studyStatus(ok){$('study-status').textContent=ok?'':'Nur für diese Sitzung gespeichert.'}
 function syncTabs(){
  for(const name of ['dictionary','favorites','history','learn'])$('study-'+name).setAttribute('aria-pressed',String(studyView===name));
  $('study-favorites').textContent='Favoriten ('+study.favorites().length+')';
  $('study-history').textContent='Verlauf ('+study.history().length+')';
  $('study-learn').textContent='Lernen ('+study.due().length+')';
  $('study-clear').hidden=studyView!=='history'||!study.history().length;
 }
 function practiceButton(label,cls,fn){const b=element('button',label,cls);b.type='button';b.onclick=fn;return b}
 function renderLearning(){
  syncTabs();const data=study.summary(),results=$('results');results.replaceChildren();
  $('count').textContent=data.due+' jetzt fällig';
  const overview=element('section',null,'learn-overview');
  const stats=element('div',null,'learn-stats');
  for(const [label,value] of [['Neu',data.new],['In Arbeit',data.learning],['Gefestigt',data.known]]){
   const box=element('div',null,'learn-stat');box.append(element('strong',String(value)),element('span',label));stats.append(box);
  }
  overview.append(stats);
  if(session&&session.index<session.queue.length)overview.append(practiceButton('Lernrunde fortsetzen','learn-primary',()=>{$('layout').dataset.detailOpen='true';renderCard()}));
  else if(data.due)overview.append(practiceButton('Lernrunde starten','learn-primary',startLearning));
  else if(!data.total)overview.append(element('p','Markiere Wörter mit Bedeutungen mit ☆, um Lernkarten zu erstellen.','study-empty'));
  else{overview.append(element('p','Alle Lernkarten sind aktuell wiederholt.','study-empty'));if(data.next)overview.append(element('p','Nächste Wiederholung: '+new Date(data.next).toLocaleString('de-DE'),'learn-next'))}
  overview.append(practiceButton('Stand aktualisieren','learn-secondary',renderLearning));
  results.append(overview);
 }
 function startLearning(){
  const queue=study.due();if(!queue.length){renderLearning();return}
  session={queue,index:0,revealed:false,failed:false};renderLearning();$('layout').dataset.detailOpen='true';renderCard();
  if(mobile())window.scrollTo(0,0);
 }
 function leaveLearning(){session=null;stopSpeech();$('layout').dataset.detailOpen='false';$('entry').replaceChildren(element('p','Lernrunde starten','empty'));renderLearning()}
 function renderCard(){
  stopSpeech();const root=$('entry');root.replaceChildren();if(!session)return;
  const round=session;root.append(practiceButton('← Lernen','learn-secondary',leaveLearning));
  if(round.index>=round.queue.length){
   root.append(element('h1','Lernrunde abgeschlossen','learn-heading'),element('p',round.index+' Lernkarten wiederholt.','learn-description'));
   if(round.failed)root.append(element('p','Nur für diese Sitzung gespeichert.','learn-warning'));
   root.append(practiceButton('Zur Übersicht','learn-primary',leaveLearning));return;
  }
  const cardIndex=round.index,id=round.queue[cardIndex],e=byId.get(id);
  root.append(element('p',(round.index+1)+' / '+round.queue.length+' Lernkarten','learn-progress'));
  const card=element('section',null,'flashcard');
  const article=e.grammar.article??({masculine:'der',feminine:'die',neuter:'das'}[e.grammar.gender]);
  card.append(element('p','Was bedeutet dieses Wort?','learn-prompt'),element('h1',(article?article+' ':'')+e.syllables+(number(e)?' '+number(e):''),'flashcard-word'),element('span',pos[e.pos]??e.pos,'pos'));
  const audioStatus=element('p','','voice-status');audioStatus.setAttribute('role','status');
  card.append(practiceButton('🔊 Anhören','speak-button',()=>speakEntry(e,audioStatus)),audioStatus);
  if(!round.revealed){
   card.append(practiceButton('Antwort zeigen','learn-primary',()=>{if(session!==round||round.index!==cardIndex)return;round.revealed=true;renderCard()}));
  }else{
   const answer=element('div',null,'flashcard-answer');
   if(e.grammar.plural)answer.append(element('p','Plural: '+e.grammar.plural,'learn-grammar'));
   const defs=element('ol',null,'flashcard-definitions');
   for(const sense of e.senses){const li=element('li',sense.definition);if(sense.examples?.[0])li.append(element('p',sense.examples[0],'example'));defs.append(li)}
   answer.append(defs);card.append(answer);
   const ratings=element('div',null,'learn-ratings'),intervals=study.intervals(id);
   ratings.setAttribute('aria-label','Wie gut kanntest du das Wort?');
   for(const [grade,label] of [['again','Nochmal'],['hard','Schwer'],['good','Gut'],['easy','Leicht']]){
    ratings.append(practiceButton(label+' · '+intervals[grade],'learn-rating '+grade,()=>{
     if(session!==round||round.index!==cardIndex||!round.revealed)return;
     const result=study.schedule(id,grade);if(result){round.failed||=!result.persisted;studyStatus(result.persisted)}
     round.index++;round.revealed=false;renderLearning();renderCard();if(mobile())window.scrollTo(0,0);
    }));
   }
   card.append(element('p','Wie gut kanntest du das Wort?','learn-prompt'),ratings);
  }
  if(round.failed)card.append(element('p','Nur für diese Sitzung gespeichert.','learn-warning'));
  root.append(card);
 }
 function renderStudy(){
  syncTabs();const ids=studyView==='favorites'?study.favorites():study.history();
  $('count').textContent=ids.length+(ids.length===1?' Stichwort':' Stichwörter');
  const results=$('results');results.replaceChildren();
  if(!ids.length)results.append(element('p',studyView==='favorites'?'Mit ☆ Stichwörter merken.':'Geöffnete Stichwörter erscheinen hier.','study-empty'));
  for(const id of ids){const e=byId.get(id),b=element('button',null,'result');b.type='button';b.dataset.id=id;b.dataset.lemma=e.lemma;
   const article=e.grammar.article??({masculine:'der',feminine:'die',neuter:'das'}[e.grammar.gender]);
   b.append(element('span',(article?article+' ':'')+e.syllables+(number(e)?' '+number(e):''),'result-name'),element('span',pos[e.pos]??e.pos,'result-meta'));
   b.classList.toggle('active',id===active);b.setAttribute('aria-current',String(id===active));b.onclick=()=>show(e,true);results.append(b);
  }
 }
 function selectStudy(name){
  if(name==='dictionary'){render();return}
  studyView=name;session=null;stopSpeech();active=null;$('layout').dataset.detailOpen='false';
  $('entry').replaceChildren(element('p',name==='learn'?'Lernrunde starten':'Wort auswählen','empty'));if(name==='learn')renderLearning();else renderStudy();
 }
 for(const name of ['dictionary','favorites','history','learn'])$('study-'+name).onclick=()=>selectStudy(name);
 $('study-clear').onclick=()=>{if(window.confirm('Verlauf wirklich löschen? Favoriten bleiben erhalten.')){studyStatus(study.clearHistory());selectStudy('history')}};

 function mobile(){return window.matchMedia('(max-width:700px)').matches}
 function goBack(){ stopSpeech();$('layout').dataset.detailOpen='false'; $('query').focus();}
 function show(e,open=false){
  stopSpeech();active=e.id;const root=$('entry');root.replaceChildren();
  if(open){studyStatus(study.visit(e.id));if(studyView==='history')renderStudy();else syncTabs()}
  const back=element('button','← Treffer','back');back.type='button';back.onclick=goBack;root.append(back);
  const group=groups.get(e.lemma)??[e];
  if(group.length>1){
   const nav=element('nav',null,'homonym-nav');nav.setAttribute('aria-label','Gleichlautende Stichwörter');
   for(const item of group){const label=item.grammar.plural??(item.pos==='noun'?'nur Singular':pos[item.pos]??item.pos);
    const b=element('button',item.syllables+' '+number(item)+' · '+label,'homonym-tab');b.type='button';b.setAttribute('aria-pressed',item.id===e.id?'true':'false');b.onclick=()=>show(item,true);nav.append(b)}
   root.append(nav);
  }
  // Put the selected record first (important when searching a specific plural).
  for(const item of [e,...group.filter(x=>x.id!==e.id)]){
   const block=element('section',null,'entry-block');block.dataset.entryId=item.id;appendEntry(item,block,item.id===e.id);root.append(block)
  }
  document.querySelectorAll('.result').forEach(b=>{const selected=studyView==='dictionary'?b.dataset.lemma===byId.get(active)?.lemma:b.dataset.id===active;b.classList.toggle('active',selected);b.setAttribute('aria-current',selected?'true':'false')});
  if(open){$('layout').dataset.detailOpen='true';if(mobile())window.scrollTo(0,0);}
 }
 function appendEntry(e,root,primary){
  const header=element('div',null,'entry-header');
  const article=e.grammar.article??({masculine:'der',feminine:'die',neuter:'das'}[e.grammar.gender]);
  if(article)header.append(element('span',article,'article-word'));
  const heading=element('div',null,'headword-wrap');heading.append(element(primary?'h1':'h2',e.syllables,'headword'));
  if(number(e))heading.append(element('sup',number(e),'homonym-number'));header.append(heading,element('span',pos[e.pos]??e.pos,'pos'));
  const voiceButton=element('button','🔊 Anhören','speak-button');voiceButton.type='button';voiceButton.title='Aussprache anhören';voiceButton.setAttribute('aria-label','Aussprache von '+e.lemma+' anhören');
  const voiceStatus=element('div','','voice-status');voiceStatus.setAttribute('role','status');voiceButton.onclick=()=>speakEntry(e,voiceStatus);header.append(voiceButton);
  const favorite=element('button',null,'favorite-button');favorite.type='button';
  function updateFavorite(){const saved=study.has(e.id);favorite.textContent=saved?'★':'☆';favorite.title=saved?'Aus Favoriten entfernen':'Zu Favoriten hinzufügen';favorite.setAttribute('aria-label',favorite.title+': '+e.syllables+(number(e)?' '+number(e):''));favorite.setAttribute('aria-pressed',String(saved))}
  const favoriteStatus=element('p','','learn-warning');favoriteStatus.setAttribute('role','status');updateFavorite();favorite.onclick=()=>{const ok=study.toggle(e.id);studyStatus(ok);favoriteStatus.textContent=ok?'':'Nur für diese Sitzung gespeichert.';updateFavorite();if(studyView==='favorites')renderStudy();else syncTabs()};header.append(favorite);root.append(header,favoriteStatus);
  if(e.pronunciation.ipa)root.append(element('div','/'+e.pronunciation.ipa+'/','ipa'));root.append(voiceStatus);if(!hasAudio(e))root.append(voiceSettings());
  if(e.variants.length)root.append(element('div',e.variants.join(' · '),'variant'));
  const grammar=element('div',null,'grammar');
  for(const [key,val] of Object.entries(e.grammar)){
   if((typeof val==='boolean'&&!val)||['article','declension','conjugation'].includes(key))continue;
   const item=element('span',null,'grammar-detail');const display=key==='plural'&&e.pos==='noun'&&val?val.split(' / ').map(x=>'die '+x).join(' / '):(typeof val==='boolean'?'ja':(tag[val]??val));item.append(element('b',(label[key]??key)+': '),document.createTextNode(display??(key==='plural'?'kein Plural / nur Singular':'—')));grammar.append(item);
  }root.append(grammar);
  if(e.grammar.declension){const details=element('details',null,'declension');details.append(element('summary','Deklination'));const table=element('table');const head=element('tr');['Kasus','Singular','Plural'].forEach(t=>head.append(element('th',t)));table.append(head);for(const [cas,values] of Object.entries(e.grammar.declension)){const tr=element('tr');tr.append(element('td',({nominative:'Nominativ',accusative:'Akkusativ',dative:'Dativ',genitive:'Genitiv'}[cas]??cas)),element('td',values.singular),element('td',values.plural));table.append(tr)}details.append(table);root.append(details)}
  if(e.grammar.conjugation){
   const details=element('details',null,'declension conjugation');details.append(element('summary','Konjugation'));
   const wrap=element('div',null,'conjugation-scroll'),table=element('table'),head=element('tr');
   const withPerfect=Object.values(e.grammar.conjugation).every(v=>typeof v.perfect==='string');
   const columns=['Person','Präsens','Präteritum',...(withPerfect?['Perfekt']:[]),'Konjunktiv II'];columns.forEach(t=>head.append(element('th',t)));table.append(head);
   for(const [person,word] of [['1sg','ich'],['2sg','du'],['3sg','er / sie / es'],['1pl','wir'],['2pl','ihr'],['3pl','sie / Sie']]){
    const values=e.grammar.conjugation[person];if(!values)continue;
    const tr=element('tr');tr.append(element('td',word),element('td',values.present),element('td',values.past));if(withPerfect)tr.append(element('td',values.perfect));tr.append(element('td',values.subjunctive));table.append(tr)
   }
   wrap.append(table);details.append(wrap);root.append(details)
  }
  if(!e.senses.length)root.append(element('p','Stichwort im Aufbau – Bedeutungen und Beispiele folgen.','usage-note'));
  e.senses.forEach((sense,i)=>{
   const box=element('section',null,'sense'),body=element('div',null,'sense-body');
   box.append(element('span',(i+1)+'.','sense-num'),body);
   if(sense.pattern)body.append(element('span',sense.pattern,'pattern'));
   body.append(element('p',sense.definition,'definition'));
   for(const ex of sense.examples)body.append(element('p',ex,'example'));
   if(sense.labels.length)body.append(element('span',sense.labels.map(x=>tag[x]??x).join(' · '),'labels'));
   if(sense.collocations?.length){const group=element('div',null,'subsection');group.append(element('span','Typische Wortverbindungen','subheading'),element('div',sense.collocations.join(' · '),'collocations'));body.append(group)}
   if(sense.usageNote)body.append(element('p',sense.usageNote,'usage-note'));
   if(sense.compounds?.length){for(const [position,heading] of [['initial','Mit '+e.lemma+'- am Anfang'],['final','Mit -'+e.lemma.toLowerCase()+' am Ende']]){const items=sense.compounds.filter(x=>x.position===position);if(!items.length)continue;const group=element('div',null,'subsection');group.append(element('span',heading,'subheading'));const list=element('div',null,'compound-list');for(const c of items){const target=byId.get(c.target);if(target){const b=element('button',c.text===target.lemma?target.syllables:c.text,'ref');b.type='button';b.onclick=()=>{ $('query').value=target.lemma;$('mode').value='normal';render(false);show(target,true);};list.append(b)}else list.append(element('span',c.text,'compound-plain'))}group.append(list);body.append(group)}}
   root.append(box);
  });
  if(e.phrases?.length){const section=element('section',null,'phrase-section');section.append(element('h2','Wendungen & Redensarten','section-title'));for(const p of e.phrases){const item=element('div',null,'phrase-item');item.append(element('h3',p.phrase,'phrase-name'));if(p.variants.length)item.append(element('div','Auch: '+p.variants.join(', '),'labels'));if(p.note)item.append(element('div',p.note,'usage-note'));item.append(element('p',p.definition,'definition'));for(const ex of p.examples)item.append(element('p',ex,'example'));if(p.labels.length)item.append(element('span',p.labels.map(x=>tag[x]??x).join(' · '),'labels'));section.append(item)}root.append(section)}
  if(e.relations.length){
   const links=element('section',null,'relations');links.append(element('span','Verwandte Wörter','relations-label'));
   for(const r of e.relations){const target=byId.get(r.target);if(!target)continue;const b=element('button',target.syllables+(number(target)?' '+number(target):''),'ref');b.type='button';
    b.onclick=()=>{ $('query').value=target.lemma;$('mode').value='normal';render(false);show(target,true);};links.append(b);
   }root.append(links);
  }
  root.append(element('div',e.editorialStatus==='headword_draft'?'Quellenimport · Stichwort im Aufbau · ungeprüft':e.editorialStatus==='source_draft'?'Wiktionary-Import · redaktionell noch nicht geprüft':'Redaktioneller Entwurf · noch nicht geprüft','note'));
  const references=e.provenance.filter(p=>p.sourceUrl);if(references.length){const details=element('details',null,'source-details');details.append(element('summary','Quellen und Hinweise'));for(const r of references){const a=element('a',r.sourceUrl);a.href=r.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';details.append(a,element('p',[r.attribution,r.scope,r.revision].filter(Boolean).join(' · '),'labels'));if(r.license==='CC BY-SA 4.0'){const lic=element('a','CC BY-SA 4.0');lic.href='https://creativecommons.org/licenses/by-sa/4.0/';lic.target='_blank';lic.rel='noopener noreferrer';details.append(lic)}else if(r.license)details.append(element('p',r.license,'labels'))}root.append(details)}
  if(!e.pronunciation.audio?.length&&bundledClip(e)){
   const source=bundledSpeech.model,details=element('details',null,'source-details audio-credits');details.append(element('summary','Aussprache: Quelle und Lizenz'));
   const a=element('a',source.creator+' · '+source.name);a.href=source.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';details.append(a);
   const lic=element('a',source.license);lic.href=source.licenseUrl;lic.target='_blank';lic.rel='noopener noreferrer';details.append(lic);
   details.append(element('p','Synthetische Aussprache, redaktionell noch nicht geprüft.','labels'));root.append(details);
  }
  if(e.pronunciation.audio?.length){const details=element('details',null,'source-details audio-credits');details.append(element('summary','Aussprache: Quelle und Lizenz'));for(const r of e.pronunciation.audio){const a=element('a',r.creator+' · '+r.license+' (Originalaufnahme)');a.href=r.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';details.append(a);const lic=element('a',r.license);lic.href=r.licenseUrl??'https://creativecommons.org/licenses/by-sa/4.0/';lic.target='_blank';lic.rel='noopener noreferrer';details.append(lic);if(compatClips.has(r.clipKey))details.append(element('p','Bei Bedarf: MP3-Kompatibilitätskopie (Format umgewandelt, gleiche Lizenz).','labels'));if(legacyClips.has(e.lemma)){const source=bundledSpeech.model,a=element('a','Synthetische Ersatzaussprache: '+source.creator+' · '+source.name);a.href=source.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';details.append(a);const l=element('a',source.license);l.href=source.licenseUrl;l.target='_blank';l.rel='noopener noreferrer';details.append(l)}}root.append(details)}
 }
 function render(reset=true,keepEntry=false){
  studyView='dictionary';session=null;syncTabs();
  const q=$('query').value.trim();const mode=$('mode').value;
  $('clear').disabled=!q;
  if(reset)visible=50;
  const hits=search(q,{mode,limit:Math.min(visible,500)});const total=hits.total;for(let offset=500;offset<visible&&offset<total;offset+=500)hits.push(...search(q,{mode,offset,limit:Math.min(500,visible-offset)}));
  $('count').textContent=(hits.total===1?'1 Treffer':hits.total+' Treffer')+(hits.total>hits.length?' · '+hits.length+' angezeigt':'');
  $('results').replaceChildren();
  for(const {entry,match,kind:k} of hits){
   const b=element('button',null,'result');b.type='button';b.dataset.id=entry.id;b.dataset.lemma=entry.lemma;b.append(element('span',entry.syllables,'result-name'));
   if(k!=='headword')b.append(element('span',kind[k]+': '+match,'result-meta'));
   if(entry.editorialStatus==='headword_draft')b.append(element('span','Im Aufbau','result-meta'));
   b.onclick=()=>show(entry,true);$('results').append(b);
  }
  if(hits.total>hits.length){const more=element('button','Weitere Treffer ('+(hits.total-hits.length)+')','more-results');more.type='button';more.onclick=()=>{visible+=50;render(false,true)};$('results').append(more)}
  if(reset)$('layout').dataset.detailOpen='false';
  if(keepEntry){document.querySelectorAll('.result').forEach(b=>b.classList.toggle('active',b.dataset.lemma===byId.get(active)?.lemma));return;}
  if(hits.length&&q)show(hits[0].entry);
  else if(hits.length){stopSpeech();active=null;$('entry').replaceChildren(element('p','Wort auswählen','empty'))}
  else{stopSpeech();active=null;$('entry').replaceChildren(element('p','Keine Treffer im aktuellen Wörterbuch.','empty'))}
 }
 $('query').addEventListener('input',()=>render());
 $('mode').addEventListener('change',()=>render());
 $('clear').onclick=()=>{$('query').value='';render();$('query').focus()};
 $('query').addEventListener('keydown',event=>{if(event.key==='Enter'){const first=$('results').querySelector('.result');if(first){event.preventDefault();first.click()}}});
 $('query').disabled=false;$('mode').disabled=false;
 render();
} catch(err){
 $('count').textContent='Daten konnten nicht geladen werden.';
 $('entry').replaceChildren(element('p','Bitte neu öffnen: '+err.message,'error'));const retry=element('button','Erneut versuchen','ref');retry.onclick=()=>location.reload();$('entry').append(retry);
 console.error(err);
}

}
start();
