const VERSION='0.5.0';
const PREFIX='dsdc:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const CORE=['./','./index.html','./manifest.webmanifest','./register-sw.js','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./assets/'+VERSION+'/main.mjs','./assets/'+VERSION+'/search.mjs','./assets/'+VERSION+'/dictionary.json.gz','./assets/'+VERSION+'/audio-index.json.gz'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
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
 if(url.pathname.includes('/assets/'+VERSION+'/')||CORE.some(path=>new URL(path,scope).pathname===url.pathname)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(req);if(cached)return cached;const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response})());
 }
});
