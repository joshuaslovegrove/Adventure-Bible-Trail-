const C='trail-v42-reading-guards';const F=['./','index.html','styles.css','app.js','data.js','books.js','map.js','manifest.webmanifest','icon.svg'];
/* trail-v42 (cache bump; v41 rule kept): a half-populated cache never activates. Every
   shell file is fetched and checked before this version takes
   over; if any fetch fails (spotty campground Wi-Fi, corrupted
   asset), the incomplete cache is deleted and the old version
   keeps walking whole. */
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C);
  try{
    for(const u of F){
      const res=await fetch(new Request(u,{cache:'reload'}));
      if(!res||!res.ok)throw new Error('incomplete '+u);
      await c.put(u,res);
    }
    const keys=await c.keys();
    if(keys.length<F.length)throw new Error('incomplete cache');
  }catch(err){
    await caches.delete(C);
    throw err;
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  /* Only retire old caches once this cache proves complete. */
  const c=await caches.open(C);
  const keys=await c.keys();
  if(keys.length>=F.length){
    const ks=await caches.keys();
    await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));
  }
  await self.clients.claim();
})()));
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
    return refresh.catch(async err=>{
      /* Offline with no exact hit: a navigation still lands on
         the cached shell instead of a browser error page. */
      if(e.request.mode==='navigate'){
        const shell=await caches.match('index.html',{ignoreSearch:true});
        if(shell)return shell;
      }
      throw err;
    });
  }));
});
