const VERSION='0.9.18';
const PREFIX='dsdc:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const isAudioPack=path=>/\/assets\/\d+\.\d+\.\d+\/audio-(?!index)[^/]+\.json\.gz$/.test(path);
const CORE=['./','./index.html','./manifest.webmanifest','./register-sw.js','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./assets/'+VERSION+'/main.mjs','./assets/'+VERSION+'/search.mjs','./assets/'+VERSION+'/study.mjs','./assets/'+VERSION+'/dictionary.mjs','./assets/'+VERSION+'/dictionary-core.json.gz','./assets/'+VERSION+'/dictionary-content.json.gz','./assets/'+VERSION+'/audio-index.json.gz'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const latest=await caches.open(CACHE);
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE){
  const previous=await caches.open(key);
  // Retain previously heard immutable audio packs through upgrades.
  let migrated=true;
  for(const request of await previous.keys()){
   const path=new URL(request.url).pathname;
   if(isAudioPack(path)){
    const response=await previous.match(request);if(response)try{await latest.put(request,response)}catch(error){migrated=false}
   }
  }
  if(migrated)await caches.delete(key);
 }
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{try{return await fetch(req)}catch(error){const cache=await caches.open(CACHE);return await cache.match('./index.html')||Response.error()}})());
  return;
 }
 // Immutable, versioned assets are cache-first. Audio packets are cached only after listening.
 if(url.pathname.startsWith(scope.pathname+'assets/')||CORE.some(path=>new URL(path,scope).pathname===url.pathname)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(req);if(cached)return cached;if(isAudioPack(url.pathname)){for(const old of await caches.keys()){if(old===CACHE||!old.startsWith(PREFIX))continue;const stored=await (await caches.open(old)).match(req);if(stored){try{await cache.put(req,stored.clone())}catch(error){}return stored}}}const response=await fetch(req);if(response.ok)try{await cache.put(req,response.clone())}catch(error){}return response})());
 }
});
