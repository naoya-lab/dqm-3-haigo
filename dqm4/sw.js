const CACHE='dqm4-v51';
const CORE=['./guide/postgame-data.js?v=50','./guide/postgame-view.js?v=50','./js/core/usability.js?v=50','./adventure-landscape.svg','./','./index.html','./style.css?v=47','./js/core/common.js?v=50','./js/monsters/maps.js?v=50','./js/monsters/monsters.js?v=50','./js/skills/accessory.js?v=51','./js/skills/skills.js?v=51','./js/recommendations/optimizer.js?v=50','./js/recommendations/recommend.js?v=50','./js/core/storage.js?v=50','./js/breeding/plan.js?v=50','./js/breeding/breeding.js?v=50','./js/core/app.js?v=51','./data.json?v=37','./skills.json?v=37','./recommendations.json?v=37','./details.json?v=37','./recipe_conditions.json?v=37','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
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
