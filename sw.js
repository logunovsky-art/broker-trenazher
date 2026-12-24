const PREFIX='broker-yubk:'+new URL('./',self.location.href).pathname+':';
const CACHE_VERSION=PREFIX+'v43-sales-chat';
const ASSETS=['./','./index.html','./styles.css?v=40','./dialogues.js?v=43','./app.js','./reviews.js?v=38','./app.js?v=43','./sales-chat.js?v=43','./sales-chat.css?v=43','./Six_books_ideas.md','./Broker_3.0_06_decisions.md','./Broker_3.0_7_knig.md','./call-phrase.js','./glossary.js','./atlas.js','./atlas/anxious-atlas.webp','./atlas/anxious-questions.webp','./atlas/emotive-atlas.webp','./atlas/emotive-questions.webp','./atlas/epileptoid-atlas.webp','./atlas/epileptoid-questions.webp','./atlas/hypertym-atlas.webp','./atlas/hypertym-questions.webp','./atlas/hysteroid-atlas.webp','./atlas/hysteroid-questions.webp','./atlas/paranoid-atlas.webp','./atlas/paranoid-questions.webp','./atlas/schizoid-atlas.webp','./atlas/schizoid-questions.webp','./complex-data.js','./kmv-data.js','./altai-data.js','./kuban-data.js','./territories-data.js','./complexes.js?v=39','./call-styles.js','./content.json','./manifest.json','./coast.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE_VERSION);await cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE_VERSION)await caches.delete(key);await self.clients.claim()})()));
const localFiles=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  const nav=req.mode==='navigate';
  if(nav)url.search='';
  if(!localFiles.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_VERSION);
    const cached=await cache.match(url.href);
    if(nav||url.pathname.endsWith('/app.js')||url.pathname.endsWith('/content.json')){
      try{
        const response=await fetch(req,{cache:'no-store'});
        if(response.ok||!cached||response.status<500)return response;
      }catch(e){if(!cached)throw e}
    }
    return cached||fetch(req);
  })());
});
