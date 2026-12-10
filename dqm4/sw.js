const CACHE='dqm4-v47';
const CORE=['./usability.js?v=47','./adventure-landscape.svg','./','./index.html','./style.css?v=47','./common.js?v=37','./maps.js?v=37','./monsters.js?v=37','./skills.js?v=37','./optimizer.js?v=38','./recommend.js?v=38','./storage.js?v=37','./plan.js?v=47','./breeding.js?v=44','./app.js?v=47','./data.json?v=37','./skills.json?v=37','./recommendations.json?v=37','./details.json?v=37','./recipe_conditions.json?v=37','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('dqm4-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(event.request,{cache:'no-store'});
      if(response.ok)await cache.put(event.request,response.clone());
      return response;
    }catch(error){
      const saved=await cache.match(event.request);
      if(saved)return saved;
      if(event.request.mode==='navigate')return await cache.match('./index.html')||Response.error();
      return Response.error();
    }
  })());
});
