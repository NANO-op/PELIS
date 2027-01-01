const CACHE="pelis-v10.1";
const FILES=["./","index.html","manifest.webmanifest","xlsx.full.min.js","firebase-config.js","cloud.js","data/titulos.json","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const url=new URL(req.url);
  const same=url.origin===location.origin, font=url.hostname.startsWith("fonts.")||url.hostname==="www.gstatic.com";
  if(!same&&!font)return;
  if(req.mode==="navigate"||url.pathname.endsWith("/")||url.pathname.endsWith("index.html")){
    e.respondWith(fetch(req).then(res=>{const c=res.clone();caches.open(CACHE).then(k=>k.put(req,c));return res}).catch(()=>caches.match(req).then(r=>r||caches.match("index.html"))));return}
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(req,c))}return res})));
});
