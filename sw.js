/* Sorties vélo : ouverture sans connexion */
const APP="velo-app-1",TILES="velo-carte-1",MAX=600;
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>Promise.allSettled(["./","icon.png"].map(u=>c.add(new Request(u,{cache:"no-cache"}))))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("velo-")&&n!=APP&&n!=TILES).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
async function page(){const c=await caches.open(APP),old=await c.match("./"),net=fetch("./",{cache:"no-cache"}).then(r=>{if(r.ok)c.put("./",r.clone());return r});
  if(!old)return net;return Promise.race([net.then(r=>r.ok?r:old),new Promise(k=>setTimeout(()=>k(old.clone()),4000))]).catch(()=>old)}
async function keep(req){const c=await caches.open(APP),h=await c.match(req);if(h)return h;const r=await fetch(req);if(r.ok||r.type=="opaque")c.put(req,r.clone());return r}
async function tile(req){const c=await caches.open(TILES),h=await c.match(req.url);if(h)return h;let r;try{r=await fetch(req.url,{mode:"cors",credentials:"omit"})}catch(e){return fetch(req)}
  if(r.ok){await c.put(req.url,r.clone()).catch(()=>{});if(Math.random()<.04){const k=await c.keys();for(const x of k.slice(0,Math.max(0,k.length-MAX)))c.delete(x)}}return r}
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!="GET")return;
  if(q.mode=="navigate"&&u.origin==location.origin)return e.respondWith(page());
  if(u.origin==location.origin&&u.pathname.endsWith("icon.png"))return e.respondWith(keep(q));
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))return e.respondWith(keep(q));
  if(u.host=="data.geopf.fr"&&u.pathname=="/wmts")e.respondWith(tile(q))});
