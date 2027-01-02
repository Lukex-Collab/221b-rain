// Only navigations to this game's own landing page. Never intercept other projects.
const home=new URL('./',self.location.href),store='rain-landing-9674ff0e2d08923'
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const resp=await fetch(home.href,{cache:'reload',credentials:'omit'})
 if(!resp.ok||!(await resp.clone().text()).includes('rain.js?v=9674ff0e2d08923'))throw Error('Incomplete release')
 const c=await caches.open(store);await c.put(home.href,resp)
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.mode!=='navigate'||u.origin!==home.origin||u.pathname!==home.pathname||u.search)return
 e.respondWith((async()=>{
  const c=await caches.open(store),cached=await c.match(home.href)
  if(!cached)return fetch(e.request)
  let id
  try{
   const req=fetch(e.request).then(r=>r.ok?r:cached).catch(()=>cached)
   return await Promise.race([req,new Promise(res=>{id=setTimeout(()=>res(cached),1350)})])
  }finally{clearTimeout(id)}
 })())
})