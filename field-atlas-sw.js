// Cache the Field Atlas shell and the map library. Map tiles, routes, Firebase requests and GPS stay outside this cache.
const cacheName='field-atlas-shell-v10';
const shell=new URL('index.html',self.registration.scope).href;
const assets=['leaflet/leaflet.js','leaflet/leaflet.css'].map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch(shell,{cache:'reload'});
 if(!response.ok||!(response.headers.get('Content-Type')||'').includes('text/html'))throw Error('Trip planner unavailable');
 const cache=await caches.open(cacheName);await cache.put(shell,response);
 for(const a of assets){try{const r=await fetch(a,{cache:'reload'});if(r.ok)await cache.put(a,r);}catch{}}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('field-atlas-shell-')&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url),base=new URL(self.registration.scope);
 if(req.method==='GET'&&assets.includes(u.origin+u.pathname)){
  event.respondWith((async()=>(await caches.match(u.origin+u.pathname))||fetch(req))());return;
 }
 if(req.mode!=='navigate'||u.origin!==base.origin||![base.pathname,new URL(shell).pathname].includes(u.pathname))return;
 event.respondWith((async()=>{try{const response=await fetch(req);
 if(!response.ok)throw Error();return response;
 }catch{return (await caches.match(shell))||Response.error();}})());
});
