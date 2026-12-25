const C='trail-v11-smooth-switch';const F=['./','index.html','styles.css','app.js','data.js','map.js','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  /* Smooth switch: cached shell instantly, refresh behind it —
     returning from Radar never waits or serves a stale mix. */
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const refresh=fetch(e.request).then(res=>{
      if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(e.request,copy));}
      return res;});
    if(hit){e.waitUntil(refresh.catch(()=>{}));return hit;}
    return refresh;
  }));
});
