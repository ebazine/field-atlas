// Keeps the Field Atlas page, its font and the map library on the device, plus map tiles the person has already looked at.
// Routes, searches, Firebase requests and GPS are never stored here.
const cacheName='field-atlas-shell-v22',tileCache='field-atlas-tiles-v1';
const TILE_FRESH=7*864e5,TILE_LIMIT=4000; // re-check a tile after a week, keep about 4,000
const at=p=>new URL(p,self.registration.scope).href;
const shell=at('index.html');
const assets=['leaflet/leaflet.js','leaflet/leaflet.css','fonts/overpass.woff2','vendor/qrcode.js','manifest.webmanifest','icons/icon-192.png','data/rwanda.json'].map(at);
// The 3D map is stored the first time someone opens it, and then kept up to date with the app.
const extras=['vendor/maplibre-gl.js','vendor/maplibre-gl.css'].map(at);
const mapHosts=/^(tile\.openstreetmap\.org|[abc]\.tile\.openstreetmap\.fr|[abc]\.tile\.opentopomap\.org|tiles\.maps\.eox\.at|tiles\.openfreemap\.org)$/,heights='https://s3.amazonaws.com/elevation-tiles-prod/';
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch(shell,{cache:'reload'});
 if(!response.ok||!(response.headers.get('Content-Type')||'').includes('text/html'))throw Error('Field Atlas unavailable');
 const cache=await caches.open(cacheName);await cache.put(shell,response);
 for(const a of assets){try{const r=await fetch(a,{cache:'reload'});if(r.ok)await cache.put(a,r);}catch{}}
 for(const a of extras)if(await caches.match(a)){try{const r=await fetch(a,{cache:'reload'});if(r.ok)await cache.put(a,r);}catch{}}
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
 if(old&&Date.now()-Date.parse(old.headers.get('Date')||0)<(event.request.url.startsWith(heights)?52:1)*TILE_FRESH)return old;
 try{
  const r=await fetch(event.request);
  if(r.ok&&r.type==='cors'){const copy=r.clone();event.waitUntil((async()=>{try{await cache.delete(event.request.url);await cache.put(event.request.url,copy);if(++writes%100===0)await trim(cache);}catch{await trim(cache).catch(()=>{});}})());}
  return r.ok||!old?r:old;
 }catch(e){if(old)return old;return Response.error();}
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url),base=new URL(self.registration.scope);
 if(req.method!=='GET')return;
 if(mapHosts.test(u.hostname)||req.url.startsWith(heights)){event.respondWith(tile(event));return;}
 if(assets.includes(u.origin+u.pathname)){event.respondWith((async()=>(await caches.match(u.origin+u.pathname))||fetch(req))());return;}
 if(extras.includes(u.origin+u.pathname)){event.respondWith((async()=>{const hit=await caches.match(u.origin+u.pathname);if(hit)return hit;const r=await fetch(req);if(r.ok){const c=await caches.open(cacheName);await c.put(u.origin+u.pathname,r.clone());}return r;})());return;}
 if(req.mode==='navigate'&&u.origin===base.origin&&[base.pathname,new URL(shell).pathname].includes(u.pathname))event.respondWith(page(event));
});
