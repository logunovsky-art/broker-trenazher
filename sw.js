const PREFIX='broker-yubk:'+new URL('./',self.location.href).pathname+':';
const CACHE_VERSION=PREFIX+'v16-resort-directory';
const ASSETS=['./','./index.html','./styles.css','./app.js','./complex-data.js','./kmv-data.js','./complexes.js','./call-styles.js','./content.json','./manifest.json','./coast.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE_VERSION);await cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE_VERSION)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||url.search||!ASSETS.some(path=>new URL(path,self.registration.scope).href===url.href))return;event.respondWith((async()=>{const cache=await caches.open(CACHE_VERSION);return await cache.match(event.request)||fetch(event.request)})())});
