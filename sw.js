const C='trail-v40-keepsake-guards';const F=['./','index.html','styles.css','app.js','data.js','books.js','map.js','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  /* Instant return: cached shell at once. Only the navigation
     refreshes behind it; assets are cache-first with no
     background fetch storm competing with the landing.
     New builds arrive by cache-version bump + install precache. */
  e.respondWith(caches.match(e.request,{ignoreSearch:true}) /* ?fbclid= tagged links still hit cache offline */.then(hit=>{
    if(hit && e.request.mode!=='navigate')return hit;
    const refresh=fetch(e.request).then(res=>{
      if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(e.request,copy));}
      return res;});
    if(hit){e.waitUntil(refresh.catch(()=>{}));return hit;}
    return refresh;
  }));
});
