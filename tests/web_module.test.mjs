import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../assets/0.10.1/',import.meta.url);
const search=fs.readFileSync(new URL('search.mjs',root),'utf8').replace(/^export /gm,'');
const main=fs.readFileSync(new URL('main.mjs',root),'utf8').replace(/^import .*?;\s*$/gm,'').replace('import.meta.url',JSON.stringify(new URL('main.mjs',root).href)).replace(/\nstart\(\);/,'\nglobalThis.ready=start();');
const study=fs.readFileSync(new URL('study.mjs',root),'utf8').replace(/^export /gm,'');
const dictionary=fs.readFileSync(new URL('dictionary.mjs',root),'utf8').replace(/^export /gm,'');
const script=search+'\n'+study+'\n'+dictionary+'\n'+main;
const requests=[];
const mockFetch=async url=>{requests.push(url.href);return new Response(fs.readFileSync(url));};
class Node {
 constructor(tag='div'){this.tag=tag;this.children=[];this._text='';this.className='';this.dataset={};this.attrs={};this.handlers={};this.value='';this.classList={toggle:(c,v)=>{let names=this.className.split(' ').filter(Boolean).filter(x=>x!==c);if(v)names.push(c);this.className=names.join(' ')}}}
 set textContent(v){this._text=String(v);this.children=[]}
 get textContent(){return this._text+this.children.map(c=>typeof c==='string'?c:c.textContent).join('')}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this._text='';this.children=children}
 addEventListener(type,fn){this.handlers[type]=fn}
 setAttribute(a,v){this.attrs[a]=v}
 focus(){this.focused=true}
 click(){return this.onclick?.()}
 querySelector(sel){return this.querySelectorAll(sel)[0]??null}
 querySelectorAll(sel){const cls=sel.slice(1);let result=[];for(const c of this.children){if(typeof c==='string')continue;if(c.className.split(' ').includes(cls))result.push(c);result.push(...c.querySelectorAll(sel));}return result;}
}
const nodes=Object.fromEntries(['layout','query','mode','clear','count','results','entry','dictionary-data','pronunciation-data','study-dictionary','study-favorites','study-history','study-status','study-clear','study-learn'].map(k=>[k,new Node()]));
nodes.mode.value='normal';
const logs=[];
const spoken=[],recorded=[];let paused=0,canceled=0,lastAudio,failNext;
class AudioStub{constructor(url){this.url=url;lastAudio=this;}play(){if(failNext){const e=failNext;failNext=null;return Promise.reject(e)}recorded.push({url:this.url,rate:this.playbackRate,defaultRate:this.defaultPlaybackRate,pitch:this.preservesPitch});return Promise.resolve();}pause(){paused++}}
class UtteranceStub{constructor(word){this.text=word}}
const synth={getVoices:()=>[{lang:'en-US',name:'English'},{lang:'de-DE',name:'Microsoft Katja',voiceURI:'katja',localService:true},{lang:'de-DE',name:'Microsoft Stefan',voiceURI:'stefan',localService:true}],cancel:()=>{canceled++},speak:u=>spoken.push(u)};
const context={URL,Response,Blob,TextDecoder,DecompressionStream,fetch:mockFetch,document:{getElementById:id=>nodes[id],createElement:tag=>new Node(tag),createTextNode:v=>String(v),querySelectorAll:s=>nodes.results.querySelectorAll(s)},window:{matchMedia:()=>({matches:false}),scrollTo(){},Audio:AudioStub,SpeechSynthesisUtterance:UtteranceStub,speechSynthesis:synth},console:{error:e=>logs.push(String(e))}};
vm.runInNewContext(script,context);await context.ready;assert.equal(requests.length,3);
assert.equal(nodes.count.textContent,'20000 Treffer · 50 angezeigt');
const input=(q,mode='normal')=>{nodes.query.value=q;nodes.mode.value=mode;nodes.query.handlers.input()};
const title=()=>nodes.entry.querySelector('.headword')?.textContent;
assert.equal(nodes.results.querySelectorAll('.result').length,50);nodes.results.querySelector('.more-results').click();assert.equal(nodes.results.querySelectorAll('.result').length,100);assert.equal(nodes.count.textContent,'20000 Treffer · 100 angezeigt');
input('haus');assert.equal(title(),'Haus');assert(nodes.count.textContent.includes('Treffer'));assert.equal(nodes.entry.querySelector('.article-word').textContent,'das');assert.equal(nodes.entry.querySelectorAll('.sense').length,10);assert.equal(nodes.entry.querySelectorAll('.phrase-item').length,7);assert(nodes.entry.querySelector('.declension'));assert(nodes.entry.querySelector('.collocations'));
const compound=nodes.entry.querySelector('.compound-list').querySelector('.ref');compound.click();assert.equal(title(),'Haus·dach');
input('zu Hause');assert.equal(title(),'Haus');
input('Häuser');assert.equal(title(),'Haus');
input('Bäume');assert.equal(title(),'Baum');assert(nodes.entry.textContent.includes('Nominativ'));assert(nodes.entry.textContent.includes('Maskulinum')); input('Wässer');assert.equal(title(),'Was·ser');
input('gegangen');assert.equal(title(),'ge·hen');
const conjugation=nodes.entry.querySelector('.conjugation');assert(conjugation&&conjugation.textContent.includes('Präsens')&&conjugation.textContent.includes('gingen')&&conjugation.textContent.includes('Konjunktiv II'));assert(!nodes.entry.textContent.includes('[object Object]'));
nodes.entry.querySelector('.ref').click();assert.equal(title(),'lau·fen');
input('gescheft','similar');assert.equal(nodes.results.querySelector('.result').querySelector('.result-name').textContent,'Ge·schäft');
input('*schaft','wildcard');assert(nodes.results.querySelectorAll('.result-name').some(x=>x.textContent==='Freund·schaft'));
input('unknownzz');assert.equal(nodes.count.textContent,'0 Treffer');assert(nodes.entry.textContent.includes('Keine Treffer'));
nodes.mode.value='normal';nodes.clear.click();assert.equal(nodes.query.value,'');assert.equal(nodes.count.textContent,'20000 Treffer · 50 angezeigt');
input('Haus');nodes.results.querySelector('.result').click();assert.equal(nodes.layout.dataset.detailOpen,'true');nodes.entry.querySelector('.back').click();assert.equal(nodes.layout.dataset.detailOpen,'false');

input('Bank');assert.equal(nodes.results.querySelectorAll('.result-name').filter(x=>x.textContent==='Bank').length,1);assert.equal(nodes.entry.querySelectorAll('.entry-block').length,3);
assert.equal(nodes.entry.querySelectorAll('.homonym-tab').length,3);
assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,'bank.noun');
assert(nodes.entry.textContent.includes('auf die lange Bank schieben'));
assert(nodes.entry.textContent.includes('Bank·ü·ber·wei·sung'));
assert(nodes.entry.textContent.includes('kein Plural / nur Singular'));
await nodes.entry.querySelector('.speak-button').click();assert(recorded.at(-1).url.startsWith('data:audio/ogg;base64,'));
assert(nodes.entry.textContent.includes('Jeuwre'));
const speakBank=()=>nodes.entry.querySelector('.speak-button').click();await speakBank();await speakBank();await speakBank();assert.deepEqual(recorded.map(x=>x.rate),[1,.70,1,.70]);assert(recorded.every(x=>x.pitch&&x.rate===x.defaultRate));assert.equal(nodes.entry.querySelector('.voice-status').textContent,'');
input('Banken');assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,'bank.noun_2');
nodes.entry.querySelectorAll('.homonym-tab')[2].click();assert(nodes.results.querySelectorAll('.result').find(x=>x.dataset.lemma==='Bank').className.includes('active'));await speakBank();assert.equal(recorded.at(-1).rate,1);assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,'bank.noun_3');
assert(nodes.entry.querySelector('.entry-block').textContent.includes('die Bank sprengen'));
input('Bänke');assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,'bank.noun');
input('Bank');const park=nodes.entry.querySelectorAll('.ref').find(x=>x.textContent==='Park·bank');park.click();
assert.equal(title(),'Park·bank');assert.equal(nodes.query.value,'Parkbank');
const playCurrent=()=>nodes.entry.querySelector('.speak-button').click();
const playFour=async(word)=>{
 input(word);const start=recorded.length;
 for(let i=0;i<4;i++){await playCurrent();assert.equal(nodes.entry.querySelector('.voice-status').textContent,'');assert.equal(lastAudio.playbackRate,i%2===0?1:.70);lastAudio.playbackRate=1;lastAudio.onloadedmetadata();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);}
 const plays=recorded.slice(start);
 assert.equal(plays.length,4);
 assert(plays.every(x=>x.url.startsWith('data:audio/mpeg;base64,')&&x.url===plays[0].url&&x.pitch&&x.rate===x.defaultRate));
 assert.deepEqual(plays.map(x=>x.rate),[1,.70,1,.70]);
 assert(nodes.entry.textContent.includes('Thorsten'));
 assert.equal(spoken.length,0);
};
await playFour('Parkbank');await playFour('Haus');await playFour('besser');await playFour('Wasser');await playFour('Geschäftsreise');await playFour('empfehlen');
assert.equal(nodes.entry.querySelector('.voice-select'),null);
input('Wünsche');assert.equal(title(),'Wunsch');assert(nodes.entry.querySelector('.declension').textContent.includes('den Wünschen'));
input('kennenlernen');assert(nodes.entry.querySelector('.conjugation').textContent.includes('lernst kennen'));assert(nodes.entry.querySelector('.sense').textContent.includes('kennengelernt'));
input('freuen');assert(nodes.entry.textContent.includes('auf + Akkusativ')&&nodes.entry.textContent.includes('über + Akkusativ'));
input('Mitspieler');assert.equal(title(),'Mit·spie·ler');assert(nodes.entry.textContent.includes('Teamkollege'));
input('lernen');assert.equal(title(),'ler·nen');assert(nodes.entry.textContent.includes('Am Abend lernt Jonas neue Vokabeln.'));assert(!nodes.entry.textContent.includes('Amir'));assert(nodes.entry.querySelector('.conjugation').textContent.includes('lerntest'));
input('müssen');assert.equal(title(),'müs·sen');assert(nodes.entry.querySelector('.conjugation').textContent.includes('musstest'));assert(nodes.entry.textContent.includes('nicht dürfen'));
input('in');assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,'in.preposition');assert(nodes.entry.textContent.includes('Kasus: Dativ / Akkusativ'));assert(nodes.entry.textContent.includes('in einer halben Stunde'));
input('mit');assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,'mit.preposition');assert(nodes.entry.textContent.includes('Kasus: Dativ'));
input('für');assert(nodes.entry.textContent.includes('Kasus: Akkusativ'));
input('bei');assert.equal(title(),'bei');assert.equal(nodes.entry.querySelectorAll('.sense').length,18);
assert(nodes.entry.textContent.includes('Kasus: Dativ')&&nodes.entry.textContent.includes('bei Weitem')&&nodes.entry.textContent.includes('Jeuwre'));
const beiStart=recorded.length;
for(let i=0;i<4;i++){await playCurrent();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);assert.equal(nodes.entry.querySelector('.voice-status').textContent,'');lastAudio.playbackRate=1;lastAudio.onloadedmetadata();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);}
assert.deepEqual(recorded.slice(beiStart).map(x=>x.rate),[1,.70,1,.70]);assert(recorded.slice(beiStart).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch));


for(const [word,id,expected,gram] of [['zu','zu.preposition',11,'Dativ'],['in','in.preposition',12,'Dativ / Akkusativ'],['mit','mit.preposition',10,'Dativ'],['auf','auf.preposition',12,'Dativ / Akkusativ'],['für','fur.preposition',11,'Akkusativ'],['von','von.preposition',13,'Dativ'],['an','an.preposition',12,'Dativ / Akkusativ'],['aus','aus.preposition',10,'Dativ'],['um','um.preposition',10,'Akkusativ'],['nach','nach.preposition',11,'Dativ'],['vor','vor.preposition',10,'Dativ / Akkusativ'],['über','uber.preposition',11,'Dativ / Akkusativ']]){
 input(word);
 const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);assert.equal(block.querySelectorAll('.sense').length,expected,word);assert(block.textContent.includes('Kasus: '+gram));assert(block.textContent.includes('Jeuwre'));
 const start=recorded.length;
 for(let i=0;i<4;i++){await block.querySelector('.speak-button').click();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);assert.equal(block.querySelector('.voice-status').textContent,'');}
 const plays=recorded.slice(start);assert.deepEqual(plays.map(x=>x.rate),[1,.70,1,.70],word);
 assert(plays.every(x=>x.pitch&&x.url.startsWith('data:audio/ogg;base64,')&&x.url===plays[0].url),word);
}

for(const [word,id,expected,perfect,imperative] of [['gehen','gehen.v',16,'ist gegangen','geh(e)!'],['machen','machen.verb',13,'hat gemacht','mach(e)!'],['kommen','kommen.verb',14,'ist gekommen','komm(e)!'],['nehmen','nehmen.verb',13,'hat genommen','nimm!'],['geben','geben.verb',14,'hat gegeben','gib!'],['sein','sein.v',11,'ist gewesen','sei!'],['haben','haben.v',12,'hat gehabt','hab(e)!'],['werden','werden.verb',9,'ist geworden','werde!'],['sehen','sehen.verb',11,'hat gesehen','sieh!'],['lassen','lassen.verb',13,'hat gelassen','lass(e)!']]){
 input(word);
 const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);
 assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 assert(block.textContent.includes('Imperativ: '+imperative),word);
 assert(block.textContent.includes('Jeuwre'));
 const start=recorded.length;
 for(let i=0;i<4;i++){await block.querySelector('.speak-button').click();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);assert.equal(block.querySelector('.voice-status').textContent,'');lastAudio.playbackRate=1;lastAudio.onloadedmetadata();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);}
 const plays=recorded.slice(start);assert.deepEqual(plays.map(x=>x.rate),[1,.70,1,.70],word);assert(plays.every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
}
for(const [word,id,expected,perfect,imperative] of [['stehen','stehen.verb',15,'hat gestanden / ist gestanden','steh(e)!'],['halten','halten.verb',15,'hat gehalten','halt(e)!'],['stellen','stellen.verb',12,'hat gestellt','stell(e)!'],['setzen','setzen.verb',14,'hat gesetzt','setz(e)!'],['ziehen','ziehen.verb',24,'hat gezogen / ist gezogen','zieh(e)!'],['bringen','bringen.verb',12,'hat gebracht','bring(e)!'],['finden','finden.v',10,'hat gefunden','find(e)!'],['laufen','laufen.v',14,'ist gelaufen','lauf(e)!']]){
 input(word);
 const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);
 assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 assert(block.textContent.includes('Imperativ: '+imperative),word);
 assert(block.textContent.includes('Jeuwre'));
 const start=recorded.length;
 for(let i=0;i<4;i++){await block.querySelector('.speak-button').click();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);assert.equal(block.querySelector('.voice-status').textContent,'');lastAudio.playbackRate=1;lastAudio.onloadedmetadata();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);}
 const plays=recorded.slice(start);assert.deepEqual(plays.map(x=>x.rate),[1,.70,1,.70],word);assert(plays.every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
}

for(const [word,id,expected,perfect,imperative] of [['legen','legen.verb',14,'hat gelegt','leg(e)!'],['liegen','liegen.verb',14,'hat gelegen / ist gelegen','lieg(e)!'],['sitzen','sitzen.verb',12,'hat gesessen / ist gesessen','sitz(e)!'],['fallen','fallen.verb',15,'ist gefallen','fall(e)!'],['tragen','tragen.verb',16,'hat getragen','trag(e)!'],['treffen','treffen.verb',13,'hat getroffen','triff!'],['bleiben','bleiben.verb',12,'ist geblieben','bleib(e)!'],['fahren','fahren.verb',16,'hat gefahren / ist gefahren','fahr(e)!']]){
 input(word);
 const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);
 assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 assert(block.textContent.includes('Imperativ: '+imperative),word);
 assert(block.textContent.includes('Jeuwre'));
 const start=recorded.length;
 for(let i=0;i<4;i++){await block.querySelector('.speak-button').click();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);assert.equal(block.querySelector('.voice-status').textContent,'');lastAudio.playbackRate=1;lastAudio.onloadedmetadata();assert.equal(lastAudio.playbackRate,i%2===0?1:.70);}
 const plays=recorded.slice(start);assert.deepEqual(plays.map(x=>x.rate),[1,.70,1,.70],word);assert(plays.every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
}


for(const [q,id] of [['hat gelegt','legen.verb'],['hat gelegen','liegen.verb'],['ist gelegen','liegen.verb'],['hat gesessen','sitzen.verb'],['ist gesessen','sitzen.verb'],['ist gefallen','fallen.verb'],['hat getragen','tragen.verb'],['hat getroffen','treffen.verb'],['ist geblieben','bleiben.verb'],['hat gefahren','fahren.verb'],['ist gefahren','fahren.verb'],['triff','treffen.verb'],['saß','sitzen.verb'],['trüge','tragen.verb'],['fuhr','fahren.verb']]){
 input(q);assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,id,q);
}
for(const [q,id] of [['hat gezogen','ziehen.verb'],['ist gezogen','ziehen.verb'],['hat gestanden','stehen.verb'],['ist gestanden','stehen.verb'],['hat gehalten','halten.verb'],['hat gestellt','stellen.verb'],['hat gesetzt','setzen.verb'],['hat gebracht','bringen.verb'],['hat gefunden','finden.v'],['ist gelaufen','laufen.v'],['zog','ziehen.verb'],['hielt','halten.verb'],['brächte','bringen.verb']]){
 input(q);assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,id,q);
}
for(const [q,id] of [['ist gegangen','gehen.v'],['hat genommen','nehmen.verb'],['ist gekommen','kommen.verb'],['hat gegeben','geben.verb'],['ist geworden','werden.verb'],['hat gelassen','lassen.verb'],['nimm','nehmen.verb'],['gib','geben.verb'],['sieh','sehen.verb']]){
 input(q);assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,id,q);
}
await playFour('müssen');
input('Ärzte');assert.equal(title(),'Arzt');assert(nodes.entry.textContent.includes('Ärztin'));assert(nodes.entry.textContent.includes('Arzt·pra·xis'));
await playCurrent();await playCurrent();assert.deepEqual(recorded.slice(-2).map(x=>x.rate),[1,.70]);assert(recorded.at(-1).url.startsWith('data:audio/ogg;base64,'));assert(nodes.entry.textContent.includes('Kampy'));assert.equal(nodes.entry.querySelector('.voice-status').textContent,'');
assert(!nodes.entry.textContent.includes('Normal (100 %)'));
assert(!nodes.entry.textContent.includes('Langsam (70 %)'));
// If playback fails, browser TTS is a last-resort fallback at the same requested rate.
const beforeFallback=spoken.length;await lastAudio.onerror();assert(recorded.at(-1).url.startsWith('data:audio/mpeg;base64,'));assert.equal(recorded.at(-1).rate,.70);assert.equal(spoken.length,beforeFallback);await lastAudio.onerror();assert.equal(spoken.at(-1).rate,.70);assert.equal(spoken.at(-1).lang,'de-DE');assert.equal(spoken.at(-1).voice.name,'Microsoft Stefan');assert.equal(nodes.entry.querySelector('.voice-status').textContent,'');
// An outdated error cannot start speech after navigating away.
const old=lastAudio;input('Haus');const n=spoken.length;old.onerror();assert.equal(spoken.length,n);
assert(paused>0&&canceled>0);

// v0.6.0: eight edited verbs; each has a full conjugation and the original recording.
for(const [word,id,expected,perfect,imperative] of [
 ['sprechen','sprechen.verb',11,'hat gesprochen','sprich!'],['sagen','sagen.verb',11,'hat gesagt','sag(e)!'],
 ['fragen','fragen.verb',10,'hat gefragt','frag(e)!'],['antworten','antworten.verb',7,'hat geantwortet','antworte!'],
 ['wissen','wissen.verb',10,'hat gewusst','wisse!'],['kennen','kennen.v',9,'hat gekannt','kenn(e)!'],
 ['denken','denken.verb',11,'hat gedacht','denk(e)!'],['glauben','glauben.verb',10,'hat geglaubt','glaub(e)!']
]){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 assert(block.textContent.includes('Imperativ: '+imperative),word);assert(block.textContent.includes('Jeuwre'),word);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],word);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
}
for(const [q,id] of [['sprichst','sprechen.verb'],['hat gesprochen','sprechen.verb'],['hat gesagt','sagen.verb'],['hat gefragt','fragen.verb'],['hat geantwortet','antworten.verb'],['wüsste','wissen.verb'],['hat gewusst','wissen.verb'],['hat gekannt','kennen.v'],['dächte','denken.verb'],['hat geglaubt','glauben.verb']]){
 input(q);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),q);
}
assert(requests.some(u=>u.includes('assets/0.5.0/audio-')));
assert(requests.some(u=>u.includes('assets/0.6.0/audio-new-060.json.gz')));
// v0.6.1: new editorial group, two verstehen homographs remain distinct.
for(const [word,id,expected,perfect,imperative] of [
 ['lesen','lesen.verb',11,'hat gelesen','lies!'],['schreiben','schreiben.verb',11,'hat geschrieben','schreib(e)!'],
 ['hören','horen.verb',10,'hat gehört','hör(e)!'],['verstehen','verstehen.verb',11,'hat verstanden','versteh(e)!'],
 ['erklären','erklaren.verb',10,'hat erklärt','erklär(e)!'],['erzählen','erzahlen.verb',8,'hat erzählt','erzähl(e)!'],
 ['zeigen','zeigen.verb',12,'hat gezeigt','zeig(e)!'],['lernen','lernen.v',10,'hat gelernt','lern(e)!']
]){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 assert(block.textContent.includes('Imperativ: '+imperative),word);assert(block.textContent.includes('Jeuwre'),word);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],word);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
}
for(const [q,id] of [['liest','lesen.verb'],['hat gelesen','lesen.verb'],['hat geschrieben','schreiben.verb'],['hat gehört','horen.verb'],['verstände','verstehen.verb'],['hat verstanden','verstehen.verb'],['hat erklärt','erklaren.verb'],['hat erzählt','erzahlen.verb'],['hat gezeigt','zeigen.verb'],['hat gelernt','lernen.v']]){
 input(q);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),q);
}
input('verstehen');assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId==='verstehen.verb_2'));
assert(requests.some(u=>u.includes('assets/0.6.1/audio-new-061.json.gz')));

for(const [word,id,expected,perfect,imperative] of [
 ['arbeiten','arbeiten.v',10,'hat gearbeitet','arbeite!'],['brauchen','brauchen.verb',8,'hat gebraucht','brauch(e)!'],['wohnen','wohnen.verb',6,'hat gewohnt','wohn(e)!'],['leben','leben.verb',11,'hat gelebt','leb(e)!'],['kaufen','kaufen.verb',7,'hat gekauft','kauf(e)!'],['bezahlen','bezahlen.verb',7,'hat bezahlt','bezahl(e)!'],['suchen','suchen.v',9,'hat gesucht','such(e)!'],['warten','warten.verb',7,'hat gewartet','warte!']
]){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 assert(block.textContent.includes('Imperativ: '+imperative),word);assert(block.textContent.includes('Jeuwre'),word);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],word);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
 input(perfect);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),perfect);
}
assert(requests.some(u=>u.includes('assets/0.6.2/audio-new-062.json.gz')));

for(const [word,id,expected,perfect,imperative] of [
 ['helfen','helfen.verb',8,'hat geholfen','hilf!'],['bitten','bitten.verb',7,'hat gebeten','bitte!'],['danken','danken.verb',5,'hat gedankt','dank(e)!'],['entschuldigen','entschuldigen.verb',6,'hat entschuldigt','entschuldige!'],['einladen','einladen.verb',6,'hat eingeladen','lade ein!'],['besuchen','besuchen.verb',7,'hat besucht','besuch(e)!'],['anrufen','anrufen.v',6,'hat angerufen','ruf(e) an!'],['schicken','schicken.verb',8,'hat geschickt','schick(e)!']
]){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 assert(block.textContent.includes('Imperativ: '+imperative),word);assert(block.textContent.includes('Jeuwre'),word);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],word);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
 input(perfect);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),perfect);
}
for(const [q,id] of [['hilfst','helfen.verb'],['hülfe','helfen.verb'],['hälfe','helfen.verb'],['bat','bitten.verb'],['gebeten','bitten.verb'],['lädt ein','einladen.verb'],['einlädt','einladen.verb'],['einzuladen','einladen.verb'],['rief an','anrufen.v'],['anruft','anrufen.v'],['anzurufen','anrufen.v']]){
 input(q);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),q);
}
assert(requests.some(u=>u.includes('assets/0.6.3/audio-new-063.json.gz')));

for(const [word,id,expected,perfect,imperative] of [
 ['bestellen','bestellen.verb',7,'hat bestellt','bestell(e)!'],['reservieren','reservieren.verb',3,'hat reserviert','reservier(e)!'],['buchen','buchen.verb',4,'hat gebucht','buch(e)!'],['mieten','mieten.verb',4,'hat gemietet','miete!'],['kosten','kosten.verb',4,'hat gekostet',null],['kosten','kosten.verb_2',2,'hat gekostet','koste!'],['verkaufen','verkaufen.verb',8,'hat verkauft','verkauf(e)!'],['wählen','wahlen.verb',6,'hat gewählt','wähl(e)!'],['probieren','probieren.verb',5,'hat probiert','probier(e)!']
]){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 if(imperative)assert(block.textContent.includes('Imperativ: '+imperative),word);
 else assert(!block.textContent.includes('Imperativ:'),word);
 assert(block.textContent.includes('Jeuwre'),word);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],word);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
 input(perfect);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),perfect);
}
input('mieten');assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId==='mieten.verb_2'));
input('kosten');assert(nodes.entry.querySelectorAll('.homonym-tab').length===2);assert(nodes.results.querySelectorAll('.result-name').filter(x=>x.textContent==='kos·ten').length===1);
for(const [q,id] of [['bestellte','bestellen.verb'],['reservierst','reservieren.verb'],['gebucht','buchen.verb'],['gemietet','mieten.verb'],['verkaufte','verkaufen.verb'],['gewählt','wahlen.verb'],['probiert','probieren.verb']]){
 input(q);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),q);
}
assert(requests.some(u=>u.includes('assets/0.6.4/audio-new-064.json.gz')));

for(const [word,id,expected,perfect,imperative] of [
 ['öffnen','offnen.verb',7,'hat geöffnet','öffne!'],['schließen','schliessen.verb',11,'hat geschlossen','schließ(e)!'],['beginnen','beginnen.verb',5,'hat begonnen','beginn(e)!'],['enden','enden.verb',9,'hat geendet','ende!'],['aufstehen','aufstehen.v',5,'ist aufgestanden','steh(e) auf!'],['aufhören','aufhoren.verb',5,'hat aufgehört','hör(e) auf!'],['schlafen','schlafen.verb',7,'hat geschlafen','schlaf(e)!'],['aufwachen','aufwachen.verb',5,'ist aufgewacht','wach(e) auf!']
]){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 assert(block.textContent.includes('Imperativ: '+imperative),word);
 assert(block.textContent.includes('Jeuwre'),word);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],word);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
 input(perfect);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),perfect);
}
for(const [q,id] of [['geöffnet','offnen.verb'],['schloss','schliessen.verb'],['begann','beginnen.verb'],['geendet','enden.verb'],['steht auf','aufstehen.v'],['aufsteht','aufstehen.v'],['aufzustehen','aufstehen.v'],['stünde auf','aufstehen.v'],['stände auf','aufstehen.v'],['hört auf','aufhoren.verb'],['aufhört','aufhoren.verb'],['aufzuhören','aufhoren.verb'],['schläfst','schlafen.verb'],['schlief','schlafen.verb'],['wacht auf','aufwachen.verb'],['aufwacht','aufwachen.verb'],['aufzuwachen','aufwachen.verb']]){
 input(q);
 // Exact noun/adjective headwords (Schloss, geöffnet) can rank above a verb form.
 // The verb must still be offered in the search results and selectable.
 if(!nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id)){
  const hit=nodes.results.querySelectorAll('.result').find(b=>b.dataset.id===id);
  assert(hit,q+' — missing verb candidate');hit.click();
 }
 assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),q);
}
input('aufstehen');assert(nodes.entry.textContent.includes('bin aufgestanden'));assert(!nodes.entry.querySelector('.conjugation').textContent.includes('hat aufgestanden'));
input('aufwachen');assert(nodes.entry.textContent.includes('bin aufgewacht'));assert(!nodes.entry.querySelector('.conjugation').textContent.includes('hat aufgewacht'));
assert(requests.some(u=>u.includes('assets/0.6.5/audio-new-065.json.gz')));

for(const [word,id,expected,perfect,imperative] of [
 ['essen','essen.verb',6,'hat gegessen','iss!'],['trinken','trinken.verb',6,'hat getrunken','trink(e)!'],['kochen','kochen.verb',8,'hat gekocht','koch(e)!'],['backen','backen.verb',5,'hat gebacken','back(e)!'],['backen','backen.verb_2',2,'hat gebackt','back(e)!'],['waschen','waschen.verb',8,'hat gewaschen','wasch(e)!'],['putzen','putzen.verb',6,'hat geputzt','putz(e)!'],['duschen','duschen.verb',4,'hat geduscht','dusch(e)!'],['anziehen','anziehen.verb',11,'hat angezogen','zieh(e) an!']
]){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,word);assert.equal(block.querySelectorAll('.sense').length,expected,word);
 assert(block.querySelector('.conjugation').textContent.includes('Perfekt')&&block.querySelector('.conjugation').textContent.includes(perfect),word);
 assert(block.textContent.includes('Imperativ: '+imperative),word);assert(block.textContent.includes('Jeuwre'),word);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],word);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),word);
 input(perfect);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),perfect);
}
for(const [q,id] of [['isst','essen.verb'],['aß','essen.verb'],['getrunken','trinken.verb'],['trank','trinken.verb'],['gekocht','kochen.verb'],['bäckst','backen.verb'],['backst','backen.verb'],['buk','backen.verb'],['büke','backen.verb'],['gebackt','backen.verb_2'],['gebacken','backen.verb'],['wäschst','waschen.verb'],['wusch','waschen.verb'],['geputzt','putzen.verb'],['geduscht','duschen.verb'],['zieht an','anziehen.verb'],['anzieht','anziehen.verb'],['anzuziehen','anziehen.verb'],['zog an','anziehen.verb']]){
 input(q);
 if(!nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id)){
  const hit=nodes.results.querySelectorAll('.result').find(b=>b.dataset.id===id);
  assert(hit,q+' — missing verb candidate');hit.click();
 }
 assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),q);
}
input('backen');assert.equal(nodes.entry.querySelectorAll('.homonym-tab').length,2);
assert.equal(nodes.results.querySelectorAll('.result-name').filter(x=>x.textContent==='ba·cken').length,1);
input('waschen');assert(nodes.entry.textContent.includes('Ich wasche mir die Hände'));assert(nodes.entry.textContent.includes('Ich wasche mich'));
input('anziehen');assert(nodes.entry.textContent.includes('Ich ziehe mir einen Pullover an'));assert(nodes.entry.textContent.includes('Ich ziehe mich'));
assert(requests.some(u=>u.includes('assets/0.6.6/audio-new-066.json.gz')));

const newVerbs=[
 ['ausziehen','ausziehen.verb',8,'hat ausgezogen / ist ausgezogen','zieh(e) aus!','ogg'],
 ['umziehen','umziehen.verb',6,'hat umgezogen / ist umgezogen','zieh(e) um!','wav'],
 ['umziehen','umziehen.verb_2',2,'hat umzogen','umzieh(e)!','wav'],
 ['einkaufen','einkaufen.verb',6,'hat eingekauft','kauf(e) ein!','ogg'],
 ['aufräumen','aufraumen.verb',4,'hat aufgeräumt','räum(e) auf!','ogg'],
 ['frühstücken','fruhstucken.verb',3,'hat gefrühstückt','frühstücke!','ogg'],
 ['vorbereiten','vorbereiten.verb',6,'hat vorbereitet','bereite vor!','ogg'],
 ['mitbringen','mitbringen.verb',5,'hat mitgebracht','bring(e) mit!','ogg'],
 ['abholen','abholen.verb',6,'hat abgeholt','hol(e) ab!','ogg']
];
const newAudio={};
for(const [word,id,expected,perfect,imperative,mime] of newVerbs){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,id);assert.equal(block.querySelectorAll('.sense').length,expected,id);
 assert(block.querySelector('.conjugation').textContent.includes(perfect),id);
 assert(block.textContent.includes('Imperativ: '+imperative),id);assert(block.textContent.includes('Jeuwre'),id);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],id);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/'+mime+';base64,')&&x.pitch),id);
 newAudio[id]=recorded[start].url;
}
assert.notEqual(newAudio['umziehen.verb'],newAudio['umziehen.verb_2']);
input('umziehen');assert.equal(nodes.entry.querySelectorAll('.homonym-tab').length,2);
for(const [q,id] of [['hat ausgezogen','ausziehen.verb'],['ist ausgezogen','ausziehen.verb'],['hat umgezogen','umziehen.verb'],['ist umgezogen','umziehen.verb'],['zieht aus','ausziehen.verb'],['auszieht','ausziehen.verb'],['auszuziehen','ausziehen.verb'],['zieht um','umziehen.verb'],['umzieht','umziehen.verb'],['umzuziehen','umziehen.verb'],['hat umzogen','umziehen.verb_2'],['einzukaufen','einkaufen.verb'],['aufräumt','aufraumen.verb'],['aufzuräumen','aufraumen.verb'],['gefrühstückt','fruhstucken.verb'],['bereitet vor','vorbereiten.verb'],['vorzubereiten','vorbereiten.verb'],['mitzubringen','mitbringen.verb'],['brachte mit','mitbringen.verb'],['abzuholen','abholen.verb']]){
 input(q);
 if(!nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id)){
  const hit=nodes.results.querySelectorAll('.result').find(b=>b.dataset.id===id);assert(hit,q);hit.click();
 }
 assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),q);
}
assert(requests.some(u=>u.includes('assets/0.6.7/audio-new-067.json.gz')));

for(const [word,id,expected,perfect,imperative] of [
 ['vereinbaren','vereinbaren.verb',5,'hat vereinbart','vereinbare!'],
 ['absagen','absagen.verb',4,'hat abgesagt','sag(e) ab!'],
 ['verschieben','verschieben.verb',6,'hat verschoben','verschieb(e)!'],
 ['teilnehmen','teilnehmen.verb',4,'hat teilgenommen','nimm teil!'],
 ['anmelden','anmelden.verb',6,'hat angemeldet','melde an!'],
 ['ausfüllen','ausfullen.verb',5,'hat ausgefüllt','füll(e) aus!'],
 ['unterschreiben','unterschreiben.verb',4,'hat unterschrieben','unterschreib(e)!'],
 ['beantragen','beantragen.verb',4,'hat beantragt','beantrag(e)!']
]){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,id);assert.equal(block.querySelectorAll('.sense').length,expected,id);
 assert(block.querySelector('.conjugation').textContent.includes(perfect),id);
 assert(block.textContent.includes('Imperativ: '+imperative),id);assert(block.textContent.includes('Jeuwre'),id);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],id);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),id);
 input(perfect);assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),perfect);
}
for(const [q,id] of [
 ['vereinbarte','vereinbaren.verb'],['zu vereinbaren','vereinbaren.verb'],['sagt ab','absagen.verb'],['absagt','absagen.verb'],['abzusagen','absagen.verb'],['verschob','verschieben.verb'],['verschöbe','verschieben.verb'],['zu verschieben','verschieben.verb'],['nimmt teil','teilnehmen.verb'],['teilnimmt','teilnehmen.verb'],['teilzunehmen','teilnehmen.verb'],['nahm teil','teilnehmen.verb'],['nähme teil','teilnehmen.verb'],['meldet an','anmelden.verb'],['anmeldet','anmelden.verb'],['anzumelden','anmelden.verb'],['füllt aus','ausfullen.verb'],['ausfüllt','ausfullen.verb'],['auszufüllen','ausfullen.verb'],['unterschrieb','unterschreiben.verb'],['unterschrieben','unterschreiben.verb'],['zu unterschreiben','unterschreiben.verb'],['beantragt','beantragen.verb'],['zu beantragen','beantragen.verb']
]){
 input(q);
 if(!nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id)){
  const hit=nodes.results.querySelectorAll('.result').find(b=>b.dataset.id===id);assert(hit,q);hit.click();
 }
 assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),q);
}
input('teilnehmen');assert(nodes.entry.textContent.includes('an etwas (Dat.) teilnehmen'));
input('anmelden');assert(nodes.entry.textContent.includes('Ich melde mich für den Deutschkurs an.'));
input('verschieben');assert(nodes.entry.textContent.includes('auf Freitag'));
assert(requests.some(u=>u.includes('assets/0.6.8/audio-new-068.json.gz')));

for(const [word,id,expected,perfect,imperative] of [
 ['einsteigen','einsteigen.verb',8,'ist eingestiegen','steig(e) ein!'],
 ['aussteigen','aussteigen.verb',10,'ist ausgestiegen','steig(e) aus!'],
 ['umsteigen','umsteigen.verb',3,'ist umgestiegen','steig(e) um!'],
 ['abfahren','abfahren.verb',5,'hat abgefahren / ist abgefahren','fahr(e) ab!'],
 ['ankommen','ankommen.verb',6,'ist angekommen','komm(e) an!'],
 ['abreisen','abreisen.verb',2,'ist abgereist','reise ab!'],
 ['losfahren','losfahren.verb',2,'ist losgefahren','fahr(e) los!'],
 ['zurückkommen','zuruckkommen.verb',4,'ist zurückgekommen','komm(e) zurück!']
]){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.dataset.entryId===id);
 assert(block,id);assert.equal(block.querySelectorAll('.sense').length,expected,id);
 assert(block.querySelector('.conjugation').textContent.includes(perfect),id);
 assert(block.textContent.includes('Imperativ: '+imperative),id);assert(block.textContent.includes('Jeuwre'),id);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],id);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')&&x.pitch),id);
}
for(const [q,id] of [
 ['steigt ein','einsteigen.verb'],['einsteigt','einsteigen.verb'],['einzusteigen','einsteigen.verb'],['ist eingestiegen','einsteigen.verb'],
 ['stieg aus','aussteigen.verb'],['aussteigt','aussteigen.verb'],['auszusteigen','aussteigen.verb'],['ist ausgestiegen','aussteigen.verb'],
 ['steigt um','umsteigen.verb'],['umsteigt','umsteigen.verb'],['umzusteigen','umsteigen.verb'],['ist umgestiegen','umsteigen.verb'],
 ['fährt ab','abfahren.verb'],['abfährt','abfahren.verb'],['abzufahren','abfahren.verb'],['hat abgefahren','abfahren.verb'],['ist abgefahren','abfahren.verb'],
 ['kommt an','ankommen.verb'],['ankommt','ankommen.verb'],['anzukommen','ankommen.verb'],['ist angekommen','ankommen.verb'],
 ['reist ab','abreisen.verb'],['abreist','abreisen.verb'],['abzureisen','abreisen.verb'],['ist abgereist','abreisen.verb'],
 ['fährt los','losfahren.verb'],['losfährt','losfahren.verb'],['loszufahren','losfahren.verb'],['ist losgefahren','losfahren.verb'],
 ['kommt zurück','zuruckkommen.verb'],['zurückkommt','zuruckkommen.verb'],['zurückzukommen','zuruckkommen.verb'],['ist zurückgekommen','zuruckkommen.verb']
]){
 input(q);
 if(!nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id)){
  const hit=nodes.results.querySelectorAll('.result').find(b=>b.dataset.id===id);assert(hit,q);hit.click();
 }
 assert(nodes.entry.querySelectorAll('.entry-block').some(b=>b.dataset.entryId===id),q);
}
input('einsteigen');assert(nodes.entry.textContent.includes('in etwas (Akk.) einsteigen'));
input('aussteigen');assert(nodes.entry.textContent.includes('aus etwas (Dat.) aussteigen'));
input('ankommen');assert(nodes.entry.textContent.includes('es kommt auf etwas (Akk.) an'));
input('abfahren');assert(nodes.entry.textContent.includes('Transitive Bedeutung mit haben.'));
assert(requests.some(u=>u.includes('assets/0.6.9/audio-new-069.json.gz')));

for(const word of ['ich','du','nicht','es','und','wir','was','er','ein','wie']){
 input(word);
 const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.querySelector('.headword')?.textContent.replaceAll('·','')===word&&b.textContent.includes('Jeuwre'));
 assert(block,word);
 const start=recorded.length;await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],word);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')),word);
}
input('du');failNext={name:'NotAllowedError'};let before=recorded.length;await playCurrent();
assert.equal(recorded.length,before);assert(nodes.entry.querySelector('.voice-status').textContent.includes('erneut'));
await playCurrent();assert.equal(recorded.at(-1).rate,1);assert.equal(nodes.entry.querySelector('.voice-status').textContent,'');
input('Bank');const fallStart=recorded.length;await playCurrent();const original=lastAudio;const rate=recorded.at(-1).rate;
await original.onerror();assert.equal(recorded.length,fallStart+2);assert(recorded.at(-1).url.startsWith('data:audio/mpeg;base64,'));assert.equal(recorded.at(-1).rate,rate);
const afterAlt=recorded.length;await original.onerror();assert.equal(recorded.length,afterAlt);
assert(requests.some(u=>u.includes('assets/0.7.0/audio-new-070.json.gz')));
assert(requests.some(u=>u.includes('assets/0.7.0/audio-compat-')));
assert.deepEqual(logs,[]);
console.log('PASS web module (compressed assets), 20278 records, input, results, forms, fuzzy, wildcard, relation links, clear, no hits, mobile navigation state, unique headword results, homonym tabs, selected group highlighting, correct plural prioritization, compound links, alternating playback rates, pitch preservation, all tested recorded and generated pronunciations, silent UI, original media preserved, German TTS fallback, on-demand audio');
console.log('Note: DOM harness, not visual browser rendering.');

// Second isolated runtime: simulate a browser that cannot play Ogg.
const mobileNodes=Object.fromEntries(Object.keys(nodes).map(k=>[k,new Node()]));
mobileNodes.mode.value='normal';
const mobileRequests=[],mobilePlays=[];let offlineMedia=false;
class NoOggAudio extends AudioStub{
 canPlayType(mime){return mime.includes('ogg')?'':'probably'}
 play(){mobilePlays.push({url:this.url,rate:this.playbackRate,pitch:this.preservesPitch});return Promise.resolve()}
}
const mobileContext={...context,fetch:async url=>{mobileRequests.push(url.href);if(offlineMedia)throw Error('offline');return new Response(fs.readFileSync(url))},document:{getElementById:id=>mobileNodes[id],createElement:tag=>new Node(tag),createTextNode:v=>String(v),querySelectorAll:s=>mobileNodes.results.querySelectorAll(s)},window:{...context.window,matchMedia:()=>({matches:true}),Audio:NoOggAudio}};
vm.runInNewContext(script,mobileContext);await mobileContext.ready;
assert.equal(mobileRequests.length,3);
mobileNodes.query.value='ich';mobileNodes.query.handlers.input();
await mobileNodes.entry.querySelector('.speak-button').click();
assert.equal(mobilePlays.length,1);assert(mobilePlays[0].url.startsWith('data:audio/mpeg;base64,'));assert.equal(mobilePlays[0].rate,1);
assert(mobileRequests.some(x=>x.includes('audio-compat-')));assert(!mobileRequests.some(x=>x.includes('audio-new-')));
const beforeOfflineRequests=mobileRequests.length;offlineMedia=true;
await mobileNodes.entry.querySelector('.speak-button').click();
assert.equal(mobileRequests.length,beforeOfflineRequests);assert.equal(mobilePlays[1].rate,.7);assert(mobilePlays[1].pitch);
console.log('PASS simulated unsupported Ogg browser, direct MP3 on-demand fallback, offline in-memory repeat at 70%');

// v0.7.1: every newly verified original, with the same alternating rate.
const added=JSON.parse(fs.readFileSync(new URL('../data-reports/v071_sources.json',import.meta.url),'utf8'));
for(const {word} of added){
 input(word);const block=nodes.entry.querySelectorAll('.entry-block').find(b=>b.querySelector('.headword')?.textContent.replaceAll('·','')===word&&b.textContent.includes('Jeuwre'));
 assert(block,word);const start=recorded.length;
 await block.querySelector('.speak-button').click();await block.querySelector('.speak-button').click();
 assert.deepEqual(recorded.slice(start).map(x=>x.rate),[1,.7],word);
 assert(recorded.slice(start).every(x=>x.url.startsWith('data:audio/ogg;base64,')),word);
}
if(added.length)assert(requests.some(u=>u.includes('assets/0.7.1/audio-new-071-')));
// An upgraded word whose human packet and MP3 are unavailable can use
// the old synthetic packet, which may already be held by the service worker.
const legacyNodes=Object.fromEntries(Object.keys(nodes).map(k=>[k,new Node()]));
legacyNodes.mode.value='normal';const legacyRequests=[],legacyPlays=[];
class LegacyAudio extends AudioStub{play(){legacyPlays.push({url:this.url,rate:this.playbackRate});return Promise.resolve()}}
const legacyContext={...context,fetch:async url=>{legacyRequests.push(url.href);if(url.href.includes('audio-new-')||url.href.includes('audio-compat-'))throw Error('not cached');return new Response(fs.readFileSync(url))},document:{getElementById:id=>legacyNodes[id],createElement:tag=>new Node(tag),createTextNode:v=>String(v),querySelectorAll:s=>legacyNodes.results.querySelectorAll(s)},window:{...context.window,Audio:LegacyAudio}};
vm.runInNewContext(script,legacyContext);await legacyContext.ready;
legacyNodes.query.value=added[0]?.word??'ich';legacyNodes.query.handlers.input();
const legacyButton=legacyNodes.entry.querySelector('.speak-button');
await legacyButton.click();await legacyButton.click();
assert.deepEqual(legacyPlays.map(x=>x.rate),[1,.7]);
assert(legacyPlays.every(x=>x.url.startsWith('data:audio/mpeg;base64,')));
assert(legacyNodes.entry.querySelector('.voice-status').textContent.includes('Synthetische Ersatzaussprache'));
assert(legacyRequests.some(x=>/audio-\d{3}\.json\.gz/.test(x)));
console.log('PASS verified new recordings and cached legacy TTS fallback after human media loss');

// Local learning lists: visited words, independent homonyms, persistence and clearing.
const records=new Map();
const localStorage={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)};
const setupStudy=async()=>{
 const view=Object.fromEntries(Object.keys(nodes).map(k=>[k,new Node()]));view.mode.value='normal';
 const ctx={...context,document:{getElementById:id=>view[id],createElement:tag=>new Node(tag),createTextNode:v=>String(v),querySelectorAll:s=>view.results.querySelectorAll(s)},window:{...context.window,localStorage,confirm:()=>true}};
 vm.runInNewContext(script,ctx);await ctx.ready;return view;
};
const view=await setupStudy();
view.query.value='Bank';view.query.handlers.input();
assert.equal(view['study-history'].textContent,'Verlauf (0)');
view.results.querySelector('.result').click();
const stars=view.entry.querySelectorAll('.favorite-button');
assert.equal(stars.length,3);stars[0].click();stars[1].click();
assert.equal(view['study-favorites'].textContent,'Favoriten (2)');
assert.equal(view['study-history'].textContent,'Verlauf (1)');
view['study-favorites'].click();
assert.equal(view.results.querySelectorAll('.result').length,2);
view.results.querySelector('.result').click();
const selected=view.entry.querySelector('.entry-block').dataset.entryId;
assert.equal(selected,'bank.noun_2');
assert.equal(view['study-history'].textContent,'Verlauf (2)');
const next=await setupStudy();
next['study-favorites'].click();assert.equal(next.results.querySelectorAll('.result').length,2);
next.results.querySelector('.result').click();next.entry.querySelector('.favorite-button').click();
assert.equal(next.results.querySelectorAll('.result').length,1);
next['study-history'].click();assert.equal(next.results.querySelectorAll('.result').length,2);
next['study-clear'].click();assert.equal(next.results.querySelectorAll('.result').length,0);
assert.equal(next['study-favorites'].textContent,'Favoriten (1)');
next.query.value='Haus';next.query.handlers.input();assert.equal(next['study-dictionary'].attrs['aria-pressed'],'true');assert.equal(next.entry.querySelector('.headword').textContent,'Haus');
console.log('PASS favorites and visit history: independent homonyms, persisted reload, deletion, search return');

// Flashcard workflow: only favourites, hidden answer, explicit grades, reload.
const learning=await setupStudy();
learning['study-learn'].click();
assert.equal(learning['study-learn'].textContent,'Lernen (1)');
learning.results.querySelector('.learn-primary').click();
assert.equal(learning.layout.dataset.detailOpen,'true');
assert(learning.entry.querySelector('.flashcard-word').textContent.includes('Bank'));
assert.equal(learning.entry.querySelector('.flashcard-answer'),null);
assert.equal(learning.entry.querySelectorAll('.learn-rating').length,0);
learning.entry.querySelector('.learn-primary').click();
assert(learning.entry.querySelector('.flashcard-answer').textContent.length>0);
assert.equal(learning.entry.querySelectorAll('.learn-rating').length,4);
const grade=learning.entry.querySelector('.good');grade.click();grade.click();
assert(learning.entry.textContent.includes('Lernrunde abgeschlossen'));
assert.equal(learning['study-learn'].textContent,'Lernen (0)');
const reloaded=await setupStudy();reloaded['study-learn'].click();
assert.equal(reloaded['study-learn'].textContent,'Lernen (0)');
assert(reloaded.results.textContent.includes('Nächste Wiederholung'));
assert.equal(reloaded.results.querySelector('.learn-primary'),null);
assert.equal(reloaded['study-favorites'].textContent,'Favoriten (1)');
console.log('PASS flashcard view, reveal, four grades, completion, due count and reload');

for(const [word,article,plural] of [['Antrag','der','Anträge'],['Anmeldung','die','Anmeldungen'],['Bewerbung','die','Bewerbungen'],['Ausbildung','die','Ausbildungen'],['Formular','das','Formulare'],['Auskunft','die','Auskünfte'],['Aufenthalt','der','Aufenthalte'],['Kündigung','die','Kündigungen']]){
 input(word);const entry=nodes.entry.querySelector('.entry-block');
 assert.equal(entry.querySelector('.article-word').textContent,article);
 assert(entry.textContent.includes(plural));assert(entry.querySelector('.declension'));
 assert(entry.querySelectorAll('.example').length>=3);assert(entry.querySelector('.collocations'));
 input(plural);assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,entry.dataset.entryId);
}
input('Vertrag');assert(nodes.entry.textContent.includes('Mein Vertrag läuft Ende nächsten Monats aus.'));
input('Antrag');assert(nodes.entry.querySelector('.voice-settings'));await nodes.entry.querySelector('.speak-button').click();assert.equal(spoken.at(-1).text,'Antrag');
console.log('PASS new lexical records, noun forms, collocations, examples and device TTS fallback');

for(const [word,article,form] of [['Kunde','der','Kunden'],['Kundin','die','Kundinnen'],['Wohnzimmer','das','Wohnzimmern'],['Bäckerei','die','Bäckereien'],['Konto','das','Konten'],['Lebensmittel','das','Lebensmitteln'],['Überweisung','die','Überweisungen']]){
 input(word);const entry=nodes.entry.querySelector('.entry-block');assert.equal(entry.querySelector('.article-word').textContent,article);assert(entry.querySelector('.declension'));
 assert(entry.querySelectorAll('.example').length>=3);assert(entry.querySelector('.collocations'));input(form);const matching=nodes.results.querySelectorAll('.result').find(x=>x.dataset.id===entry.dataset.entryId);assert(matching,'missing indexed form '+form);matching.click();assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,entry.dataset.entryId);
}
input('Kunde');assert(nodes.entry.textContent.includes('den Kunden'));assert(nodes.entry.textContent.includes('dem Kunden'));
input('Nebenkosten');assert(nodes.entry.querySelector('.declension').textContent.includes('—'));
input('Nachricht');assert(nodes.entry.querySelectorAll('.example').length>=12);
input('Vermieterin');await nodes.entry.querySelector('.speak-button').click();assert.equal(spoken.at(-1).text,'Vermieterin');
console.log('PASS pilot batch: new and repaired senses, plural-only noun and weak declension, related words and device voice fallback');

for(const [word,article,form] of [['Fahrkarte','die','Fahrkarten'],['Bahnsteig','der','Bahnsteigen'],['Gleis','das','Gleise'],['Tourist','der','Touristen'],['S-Bahn','die','S-Bahnen'],['Sitzplatz','der','Sitzplätze'],['Kreuzung','die','Kreuzungen']]){
 input(word);const entry=nodes.entry.querySelector('.entry-block');assert.equal(entry.querySelector('.article-word').textContent,article);assert(entry.querySelector('.declension'));assert(entry.querySelectorAll('.example').length>=3);input(form);const matching=nodes.results.querySelectorAll('.result').find(x=>x.dataset.id===entry.dataset.entryId);assert(matching,'missing indexed form '+form);matching.click();assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,entry.dataset.entryId);
}
input('Anschluss');assert.equal(nodes.entry.querySelectorAll('.sense').length,3);assert.equal(nodes.entry.querySelectorAll('.example').length,9);
input('Zug');assert(nodes.entry.querySelectorAll('.example').length>=39);
input('Tourist');assert(nodes.entry.textContent.includes('dem Touristen'));assert(nodes.entry.textContent.includes('des Touristen'));
input('Handgepäck');assert(nodes.entry.querySelector('.declension').textContent.includes('—'));
input('Fahrkarte');await nodes.entry.querySelector('.speak-button').click();assert.equal(spoken.at(-1).text,'Fahrkarte');
console.log('PASS pilot batch 2 travel vocabulary, noun forms, existing polysemy, TTS fallback');

for(const [word,article,form] of [['Behandlung','die','Behandlungen'],['Praxis','die','Praxen'],['Befund','der','Befunde'],['Verband','der','Verbände'],['Patientin','die','Patientinnen'],['Zahn','der','Zähnen'],['Darm','der','Därme']]){
 input(word);const entry=nodes.entry.querySelector('.entry-block');assert.equal(entry.querySelector('.article-word').textContent,article);assert(entry.querySelector('.declension'));assert(entry.querySelectorAll('.example').length>=3);input(form);const matching=nodes.results.querySelectorAll('.result').find(x=>x.dataset.id===entry.dataset.entryId);assert(matching,'missing indexed form '+form);matching.click();assert.equal(nodes.entry.querySelector('.entry-block').dataset.entryId,entry.dataset.entryId);
}
input('Rezept');assert.equal(nodes.entry.querySelectorAll('.sense').length,3);assert.equal(nodes.entry.querySelectorAll('.example').length,9);
input('Beschwerde');assert.equal(nodes.entry.querySelectorAll('.example').length,6);
input('Apotheke');assert(nodes.entry.querySelectorAll('.example').length>=9);
input('Fieber');assert(nodes.entry.querySelector('.declension').textContent.includes('—'));
input('Diagnose');await nodes.entry.querySelector('.speak-button').click();assert.equal(spoken.at(-1).text,'Diagnose');
console.log('PASS pilot batch 3 health vocabulary, noun forms, polysemy and TTS fallback');

input('Monat');assert.equal(title(),'Mo·nat');assert.equal(nodes.entry.querySelector('.article-word').textContent,'der');
assert(nodes.entry.textContent.includes('Monate'));assert(!nodes.entry.textContent.includes('Bedeutungen und Beispiele folgen'));
assert.equal(nodes.entry.querySelectorAll('.sense').length,2);assert(nodes.entry.textContent.includes('UniMorph'));
await nodes.entry.querySelector('.speak-button').click();assert.equal(spoken.at(-1).text,'Monat');
input('Monate');assert(nodes.results.querySelectorAll('.result').some(x=>x.dataset.id==='monat.noun'));
input('wiederholen');assert.equal(title(),'wie·der·ho·len');assert.equal(nodes.entry.querySelectorAll('.sense').length,3);
nodes.entry.querySelector('.favorite-button').click();assert.equal(nodes.entry.querySelector('.favorite-button').textContent,'★');
nodes['study-favorites'].click();assert(nodes.results.querySelectorAll('.result').some(x=>x.dataset.id==='wiederholen.v'));
console.log('PASS activated drafts, plural search, device speech and favorites');

input('freiwillig');assert.equal(title(),'frei·wil·lig');assert(nodes.entry.textContent.includes('Adjektiv'));assert(!nodes.entry.textContent.includes('Bedeutungen und Beispiele folgen'));assert.equal(nodes.entry.querySelectorAll('.sense').length,1);
input('Postkarte');assert.equal(title(),'Post·kar·te');assert.equal(nodes.entry.querySelector('.article-word').textContent,'die');assert(nodes.entry.textContent.includes('Postkarten'));
input('Postkarten');assert(nodes.results.querySelectorAll('.result').some(x=>x.dataset.id==='postkarte.noun'));
input('behindern');assert.equal(title(),'be·hin·dern');assert(nodes.entry.textContent.includes('Verb'));await nodes.entry.querySelector('.speak-button').click();assert.equal(spoken.at(-1).text,'behindern');
console.log('PASS v0.9.5 adjective, noun and verb display, plural search, draft labels, device TTS');

input('Glück');assert.equal(title(),'Glück');assert.equal(nodes.entry.querySelector('.article-word').textContent,'das');assert(nodes.entry.textContent.includes('OdeNet'));assert(nodes.entry.textContent.includes('German-GSD'));assert(!nodes.entry.textContent.includes('Bedeutungen und Beispiele folgen'));
input('Leute');assert.equal(title(),'Leu·te');assert(nodes.entry.textContent.includes('die Leute'));
input('Verfügung');assert.equal(title(),'Ver·fü·gung');assert(nodes.entry.textContent.includes('Verfügungen'));
input('Verfügungen');assert(nodes.results.querySelectorAll('.result').some(x=>x.dataset.id==='verfügung.noun'));
input('stets');assert.equal(title(),'stets');assert(nodes.entry.textContent.includes('Adverb'));assert(nodes.entry.textContent.includes('Schriftsprache'));await nodes.entry.querySelector('.speak-button').click();assert.equal(spoken.at(-1).text,'stets');
input('begrüßen');assert.equal(title(),'be·grü·ßen');assert(nodes.entry.textContent.includes('Verb'));
console.log('PASS v0.9.6 multisource nouns, plural-only entries, adverbs, verbs, provenance and device TTS');

input('Geduld');assert.equal(nodes.entry.querySelector('.article-word').textContent,'die');
input('Monaten');assert.equal(title(),'Mo·nat');assert(nodes.entry.textContent.includes('seit einem Monat'));
input('Viertel');assert.equal(nodes.entry.querySelectorAll('.sense').length,3);assert.equal(nodes.entry.querySelectorAll('.example').length,9);
input('zugesehen');assert.equal(title(),'zu·se·hen');
input('Postkarte');assert(!nodes.entry.textContent.includes('Stichwort im Aufbau'));
assert(nodes.entry.querySelector('.example').textContent.includes('Postkarte aus Rom'));
records.set('dsdc-study-v1',JSON.stringify({favorites:['glück.noun','postkarte.noun'],history:['glück.noun'],reviews:{}}));
const upgraded=await setupStudy();
assert.equal(upgraded['study-favorites'].textContent,'Favoriten (2)');
assert.equal(upgraded['study-history'].textContent,'Verlauf (1)');
upgraded['study-learn'].click();assert.equal(upgraded['study-learn'].textContent,'Lernen (2)');
upgraded.results.querySelector('.learn-primary').click();
assert.equal(upgraded.entry.querySelector('.flashcard-word').textContent,'das Glück');
upgraded.entry.querySelector('.learn-primary').click();
assert(upgraded.entry.textContent.includes('Ein günstiger Zufall'));
assert(upgraded.entry.textContent.includes('Ein tiefes Gefühl'));
upgraded.entry.querySelector('.good').click();
assert.equal(upgraded.entry.querySelector('.flashcard-word').textContent,'die Post·kar·te');
upgraded.entry.querySelector('.learn-primary').click();
assert(upgraded.entry.textContent.includes('ohne Umschlag'));
console.log('PASS v0.9.8 original definitions, grammar, inflections and previously saved draft becoming reviewable');

for (const [form,id,article] of [['Schilder','schild.noun_2','das'],['Schilde','schild.noun','der'],['Schocks','schock.noun','der'],['Schocke','schock.noun_2','das']]){
 input(form);
 const first=nodes.entry.querySelector('.entry-block');
 assert.equal(first.dataset.entryId,id,form);
 assert.equal(first.querySelector('.article-word').textContent,article);
 assert.equal(nodes.entry.querySelectorAll('.homonym-tab').length,2);
}
for(const [form,word] of [['nachgesehen','nachsehen'],['rausgefunden','rausfinden'],['reingegangen','reingehen'],['überfiel','überfallen'],['wandte','wenden'],['gewendet','wenden']]){
 input(form);assert.equal(title().replaceAll('·',''),word,form);
}
input('Aufnahme');assert.equal(nodes.entry.querySelectorAll('.sense').length,5);assert.equal(nodes.entry.querySelectorAll('.example').length,15);
input('Bauer');assert(nodes.entry.querySelector('.declension').textContent.includes('dem Bauern'));
records.set('dsdc-study-v1',JSON.stringify({favorites:['bestehen.v','postkarte.noun'],history:['bestehen.v'],reviews:{}}));
const batch2=await setupStudy();
assert.equal(batch2['study-favorites'].textContent,'Favoriten (2)');
batch2['study-learn'].click();assert.equal(batch2['study-learn'].textContent,'Lernen (2)');
batch2.results.querySelector('.learn-primary').click();
batch2.entry.querySelector('.learn-primary').click();
assert(batch2.entry.textContent.includes('Bei einer Prüfung'));assert(batch2.entry.textContent.includes('Sich aus bestimmten Teilen'));
console.log('PASS v0.9.9 homonym plurals and articles, verb forms, declension and previously saved draft in review');

input('Flur');assert.equal(title(),'Flur');assert.equal(nodes.entry.querySelector('.article-word').textContent,'der');
assert(nodes.entry.textContent.includes('Die Schuhe stehen im Flur'));
input('Stift');assert.equal(nodes.entry.querySelector('.article-word').textContent,'der');
input('Trauer');assert.equal(nodes.entry.querySelector('.article-word').textContent,'die');
input('Belohnung');assert(nodes.entry.querySelector('.example').textContent.includes('kleine Belohnung'));
input('beibringen');assert(nodes.entry.querySelector('.usage-note').textContent.includes('Erstbedeutung'));
records.set('dsdc-study-v1',JSON.stringify({favorites:['belohnung.noun','postkarte.noun'],history:['belohnung.noun'],reviews:{}}));
const bulk=await setupStudy();
bulk['study-learn'].click();assert.equal(bulk['study-learn'].textContent,'Lernen (2)');
bulk.results.querySelector('.learn-primary').click();bulk.entry.querySelector('.learn-primary').click();
assert(bulk.entry.textContent.includes('Anerkennung für eine Leistung'));
console.log('PASS v0.9.10 500-word pilot content, corrected articles, original drafts and flashcard');

for(const [q,article,plural] of [['Ofen','der','Öfen'],['Gehalt','das','Gehälter'],['Echo','das','Echos'],['Geschwister','die','Geschwister'],['Süßigkeiten','die','Süßigkeiten'],['Mangel','der','Mängel'],['Geisel','die','Geiseln'],['Gate','das','Gates']]){
 input(q);const block=nodes.entry.querySelector('.entry-block');
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 assert(block.textContent.includes(plural),q);
 assert.equal(block.querySelectorAll('.sense').length,1,q);
 assert.equal(block.querySelectorAll('.example').length,1,q);
}
input('Gefangener');assert(nodes.entry.textContent.includes('der Gefangene'));
input('Gehälter');assert(nodes.results.querySelectorAll('.result').some(x=>x.dataset.id==='gehalt.noun'));
input('besagt');assert(nodes.entry.querySelector('.definition').textContent.includes('vorhergehenden'));
records.set('dsdc-study-v1',JSON.stringify({favorites:['zentrum.noun','postkarte.noun'],history:['zentrum.noun'],reviews:{}}));
const expandedReview=await setupStudy();
expandedReview['study-learn'].click();assert.equal(expandedReview['study-learn'].textContent,'Lernen (2)');
expandedReview.results.querySelector('.learn-primary').click();expandedReview.entry.querySelector('.learn-primary').click();
assert(expandedReview.entry.textContent.includes('Der zentrale Bereich'));
console.log('PASS v0.9.11 1000 first meanings, plural-only nouns, homonym grammar fixes and retained study data');
for(const [q,definition,example] of [
 ['Taube','gurrt','auf dem Dach'],['Zoll','Grenzübertritt','fällt Zoll an'],
 ['mitgehen','zu Fuß','zum Markt'],['hierzu','Zu dieser Sache','eine Frage'],
 ['zuverlässig','verlassen','Die Uhr läuft']
]){
 input(q);
 assert(nodes.entry.querySelector('.definition').textContent.includes(definition),q);
 assert(nodes.entry.querySelector('.example').textContent.includes(example),q);
 assert(nodes.entry.querySelector('.usage-note').textContent.includes('Erstbedeutung'),q);
}
for (const [q,article,plural] of [['Taube','die','Tauben'],['Zoll','der','Zölle'],['Siegel','das','Siegel'],['Rhythmus','der','Rhythmen']]){
 input(q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 assert(block.textContent.includes(plural),q);
}
console.log('PASS v0.9.12 definitions, examples, notes and noun grammar');
for(const [q,article,def] of [['Plastik','das','Material'],['Pony','das','Pferd'],['Dekan','der','Fakultät'],['Spaghetti','die','Nudeln']]){
 input(q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 assert(block.querySelector('.definition').textContent.includes(def),q);
 assert.equal(block.querySelectorAll('.example').length,1,q);
}
input('anprobieren');assert(nodes.entry.querySelector('.example').textContent.includes('Probier die Jacke an'));
input('knusprig');assert(nodes.entry.querySelector('.definition').textContent.includes('Kauen'));
console.log('PASS v0.9.13 noun readings, separable verb and adjective');
for(const [q,article,plural,example] of [
 ['Kiefer','der','Kiefer','Beim Kauen'],
 ['Jugendamt','das','Jugendämter','berät die Eltern'],
 ['Großeltern','die','Großeltern','wohnen nebenan'],
 ['Maß','das','Maße','Fenster'],
 ['Weizen','der',null,'Feld']
]){
 input(q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 if(plural) assert(block.textContent.includes(plural),q);
 assert(block.querySelector('.example').textContent.includes(example),q);
 assert(block.querySelector('.usage-note').textContent.includes('Erstbedeutung'),q);
}
input('abwischen');assert(nodes.entry.querySelector('.example').textContent.includes('Wisch den Tisch ab'));
input('unverheiratet');assert(nodes.entry.querySelector('.definition').textContent.includes('Ehe'));
records.set('dsdc-study-v1',JSON.stringify({favorites:['jugendamt.noun','postkarte.noun'],history:[],reviews:{}}));
const newReview=await setupStudy();
newReview['study-learn'].click();assert.equal(newReview['study-learn'].textContent,'Lernen (2)');
newReview.results.querySelector('.learn-primary').click();newReview.entry.querySelector('.learn-primary').click();
assert(newReview.entry.textContent.includes('Unterstützung von Kindern'));
console.log('PASS v0.9.14 noun grammar, verb, adjective and saved draft in study');
for(const [q,article,plural,example] of [
 ['Strauß','der','Sträuße','Tulpen'],
 ['Waage','die','Waagen','Koffer'],
 ['Tonband','das','Tonbänder','Stimme'],
 ['Großstadt','die','Großstädte','ziehen'],
 ['Sommerferien','die',null,'ans Meer']
]){
 input(q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 if(plural) assert(block.textContent.includes(plural),q);
 assert(block.querySelector('.example').textContent.includes(example),q);
}
input('aufdrehen');assert(nodes.entry.querySelector('.example').textContent.includes('Dreh den Wasserhahn auf'));
input('waagerecht');assert(nodes.entry.querySelector('.definition').textContent.includes('Wasser'));
console.log('PASS v0.9.15 noun readings, plural forms, verb and adjective');
for(const [q,lemma,article,example] of [
 ['Schweineställe','Schweinestall','der','Bauer'],
 ['Stammgäste','Stammgast','der','Café'],
 ['Spektren','Spektrum','das','Angebot'],
 ['Bauteile','Bauteil','das','defekte'],
 ['Traummänner','Traummann','der','Sie traf'],
 ['Laderäume','Laderaum','der','voll'],
 ['Boxershorts','Boxershorts','die','Schrank'],
 ['Rentier','Rentier','das','Schlitten'],
 ['Otter','Otter','der','Fische']
]){
 input(q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(title().replaceAll('·',''),lemma,q);
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 assert(block.querySelector('.example').textContent.includes(example),q);
}
input('ausrechnen');assert(nodes.entry.querySelector('.example').textContent.includes('rechnen den Preis aus'));
input('umkrempeln');assert(nodes.entry.querySelector('.example').textContent.includes('krempelte mein Leben um'));
input('aufwändig');assert(nodes.entry.querySelector('.usage-note').textContent.includes('aufwendig'));
input('hellhörig');assert(nodes.entry.querySelector('.definition').textContent.includes('Nachbarräumen'));
console.log('PASS v0.9.16 corrected noun searches, plural-only and homonym readings, separable verbs, spelling note and adjective');
for(const [q,lemma,article,example] of [
 ['Mindestlöhne','Mindestlohn','der','erhöht'],
 ['Verfallsdaten','Verfallsdatum','das','Packung'],
 ['Blutkreisläufe','Blutkreislauf','der','Herz'],
 ['Führungskräfte','Führungskraft','die','zuhören'],
 ['Autohäuser','Autohaus','das','Modelle'],
 ['Kontaktdaten','Kontaktdaten','die','aktualisieren']
]){
 input(q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(title().replaceAll('·',''),lemma,q);
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 assert(block.querySelector('.example').textContent.includes(example),q);
}
input('widerspiegeln');assert(nodes.entry.querySelector('.example').textContent.includes('spiegelt die Stimmung wider'));
input('Däumchen');assert(nodes.entry.querySelector('.usage-note').textContent.includes('untätig wartet'));
input('sperrig');assert(nodes.entry.querySelector('.definition').textContent.includes('transportieren'));
console.log('PASS v0.9.17 compact articles, forms, separated verb, adjective and usage note');

for(const [q,lemma,article,example] of [
 ['Kunstmuseen','Kunstmuseum','das','Malerei'],
 ['Taucheranzüge','Taucheranzug','der','warm'],
 ['Schriftzüge','Schriftzug','der','Eingang'],
 ['Stundengläser','Stundenglas','das','Sand'],
 ['Netzhäute','Netzhaut','die','Bild'],
 ['Arbeitslosengeld','Arbeitslosengeld','das','beantragt'],
 ['Laube','Laube','die','Tee']
]){
 input(q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(title().replaceAll('·',''),lemma,q);
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 assert(block.querySelector('.example').textContent.includes(example),q);
}
input('Telephon');assert(nodes.entry.querySelector('.usage-note').textContent.includes('Telefon'));
console.log('PASS v0.9.18 regular and irregular plurals, article corrections and spelling notes');

for(const [q,lemma,article,example] of [
 ['Güterbahnhöfe','Güterbahnhof','der','Der Zug endet am Güterbahnhof.'],
 ['Kontrabässe','Kontrabass','der','Jazzband'],
 ['Stabsärzte','Stabsarzt','der','untersucht die Soldaten'],
 ['Metadaten','Metadaten','die','Aufnahmedatum'],
 ['Röteln','Röteln','die','geimpft'],
 ['Atomreaktor','Atomreaktor','der','abgeschaltet'],
 ['Fachkräfte','Fachkraft','die','Lagerlogistik']
]){
 input(q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(title().replaceAll('·',''),lemma,q);
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 assert(block.querySelector('.example').textContent.includes(example),q);
}
input('nachrechnen');
assert(nodes.entry.querySelector('.example').textContent.includes('Rechne die Summe bitte nach!'));
assert(nodes.entry.querySelector('.usage-note').textContent.includes('Trennbar'));
input('ruchlos');assert(nodes.entry.querySelector('.definition').textContent.includes('Gewissen'));
console.log('PASS v0.9.19 inline articles, corrected plurals, separated verb and adjective');

for(const [q,lemma,article,example] of [
 ['Lehrämter','Lehramt','das','studiert Deutsch und Kunst'],
 ['Kampfverbände','Kampfverband','der','zog sich zurück'],
 ['Bestimmungswörter','Bestimmungswort','das','Haustür'],
 ['Drittmittel','Drittmittel','die','Universität'],
 ['Graphen','Graph','der','eine Gerade']
]){
 input(q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(title().replaceAll('·',''),lemma,q);
 assert.equal(block.querySelector('.article-word').textContent,article,q);
 assert(block.querySelector('.example').textContent.includes(example),q);
}
input('wider');assert(nodes.entry.textContent.includes('Präposition'));
input('zuweilen');assert(nodes.entry.textContent.includes('Adverb'));
input('Edgar');assert(!nodes.entry.querySelector('.article-word'));
assert(nodes.entry.querySelector('.example').textContent.includes('namens Edgar'));
console.log('PASS v0.9.20 plurals, word classes and article-free names');

for(const [q,lemma,count,example,perfect] of [
 ['machte aus','ausmachen',6,'Termin ausgemacht','hat ausgemacht'],
 ['abnimmt','abnehmen',8,'Die Lautstärke nahm langsam ab.','hat abgenommen'],
 ['einzuziehen','einziehen',7,'Die Bank hat den Betrag zweimal eingezogen.','hat eingezogen / ist eingezogen'],
 ['schloss ab','abschließen',4,'Haustür abzuschließen','hat abgeschlossen'],
 ['ist durchgegangen','durchgehen',5,'Rechnungen noch einmal durchgegangen','ist durchgegangen'],
 ['komme mir vor','vorkommen',4,'wie ein Gast','ist vorgekommen'],
 ['nimmt sich vor','vornehmen',3,'mehr zu lesen','hat vorgenommen']
]){
 input(q);
 assert.equal(title().replaceAll('·',''),lemma,q);
 const block=nodes.entry.querySelector('.entry-block');
 assert.equal(block.querySelectorAll('.sense').length,count,q);
 assert.equal(block.querySelectorAll('.pattern').length,count,q);
 assert.equal(block.querySelectorAll('.example').length,count*3,q);
 assert(block.textContent.includes(example),q);
 assert(block.querySelector('.conjugation').textContent.includes(perfect),q);
 assert(block.querySelector('.ipa').textContent.includes('ˈ'),q);
 assert(!block.textContent.includes('Erstbedeutung im Aufbau'),q);
}
records.set('dsdc-study-v1',JSON.stringify({favorites:['ausmachen.v'],history:['ausmachen.v'],reviews:{}}));
const enriched=await setupStudy();
enriched['study-learn'].click();
assert.equal(enriched['study-learn'].textContent,'Lernen (1)');
enriched.results.querySelector('.learn-primary').click();
enriched.entry.querySelector('.learn-primary').click();
assert.equal(enriched.entry.querySelectorAll('.example').length,6);
assert(enriched.entry.textContent.includes('Gemeinsam festlegen'));
console.log('PASS v0.10.0 separated and joined forms, conjugations and saved flashcards');

for(const [word,reading] of [['angehen','an·ge·hen'],['Universität','U·ni·ver·si·tät'],
 ['Haus','Haus'],['Übung','Ü·bung'],['verbinden','ver·bin·den']]){
 for(const query of [word,reading]){
  input(query);
  assert.equal(title(),reading);
  const first=nodes.results.querySelector('.result');
  assert.equal(first.dataset.lemma,word);
  assert.equal(first.querySelector('.result-name').textContent,reading);
 }
}
input('vertrittst');assert.equal(title(),'ver·tre·ten');
input('hat verbunden');
assert.equal(title(),'ver·bin·den');
assert.equal(nodes.entry.querySelectorAll('.example').length,12);
assert(nodes.entry.querySelector('.conjugation').textContent.includes('verband'));
assert(nodes.entry.textContent.includes('Kannst du mir den Finger verbinden?'));
input('Ausdrucke');assert.equal(title(),'Aus·druck');
input('Ausdrücke');assert.equal(title(),'Aus·druck');
input('Blocks');assert.equal(title(),'Block');
input('glatt');assert.equal(nodes.entry.querySelectorAll('.sense').length,3);
console.log('PASS v0.10.1 visible reading breaks, dotted queries, sentences and plural variants');
