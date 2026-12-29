// Keeps the Field Atlas page, its font and the map library on the device, plus map tiles the person has already looked at.
// Routes, searches, Firebase requests and GPS are never stored here.
const cacheName='field-atlas-shell-v18',tileCache='field-atlas-tiles-v1';
const TILE_FRESH=7*864e5,TILE_LIMIT=2500; // re-check a tile after a week, keep about 2,500
const at=p=>new URL(p,self.registration.scope).href;
const shell=at('index.html');
const assets=['leaflet/leaflet.js','leaflet/leaflet.css','fonts/overpass.woff2','vendor/qrcode.js','manifest.webmanifest','icons/icon-192.png'].map(at);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch(shell,{cache:'reload'});
 if(!response.ok||!(response.headers.get('Content-Type')||'').includes('text/html'))throw Error('Field Atlas unavailable');
 const cache=await caches.open(cacheName);await cache.put(shell,response);
 for(const a of assets){try{const r=await fetch(a,{cache:'reload'});if(r.ok)await cache.put(a,r);}catch{}}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('field-atlas-shell-')&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
// The newest page when there is signal, the stored one when there is none or it is too slow.
async function page(event){
 const cached=await caches.match(shell);
 const fresh=fetch(shell,{cache:'no-cache'}).then(async r=>{if(!r.ok)throw Error();const c=await caches.open(cacheName);await c.put(shell,r.clone());return r;});
 if(!cached)return fresh.catch(()=>Response.error());
 event.waitUntil(fresh.catch(()=>{}));
 return Promise.race([fresh.catch(()=>cached),new Promise(done=>setTimeout(()=>done(cached),3500))]);
}
let writes=0;
async function trim(cache){const keys=await cache.keys();for(const k of keys.slice(0,Math.max(0,keys.length-TILE_LIMIT)))await cache.delete(k);}
async function tile(event){
 const cache=await caches.open(tileCache),old=await cache.match(event.request.url);
 if(old&&Date.now()-Date.parse(old.headers.get('Date')||0)<TILE_FRESH)return old;
 try{
  const r=await fetch(event.request);
  if(r.ok&&r.type==='cors'){const copy=r.clone();event.waitUntil((async()=>{try{await cache.delete(event.request.url);await cache.put(event.request.url,copy);if(++writes%100===0)await trim(cache);}catch{await trim(cache).catch(()=>{});}})());}
  return r.ok||!old?r:old;
 }catch(e){if(old)return old;return Response.error();}
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url),base=new URL(self.registration.scope);
 if(req.method!=='GET')return;
 if(u.hostname==='tile.openstreetmap.org'){event.respondWith(tile(event));return;}
 if(assets.includes(u.origin+u.pathname)){event.respondWith((async()=>(await caches.match(u.origin+u.pathname))||fetch(req))());return;}
 if(req.mode==='navigate'&&u.origin===base.origin&&[base.pathname,new URL(shell).pathname].includes(u.pathname))event.respondWith(page(event));
});
