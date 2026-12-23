/* GitHub Pages service worker. Imports the generated manifest, including every illustration. */
'use strict';
importScripts('./pages-assets.js');
const PREFIX='wunderwelt-pages-';
const CACHE=PREFIX+self.WUNDER_PAGES_REVISION;
const ROOT=new URL(self.registration.scope);
const urlFor=p=>new URL(p,ROOT).href;
const ASSETS=self.WUNDER_PAGES_ASSETS.map(urlFor);
const ASSET_SET=new Set(ASSETS);
const INDEX=urlFor('index.html');
let repairTask;
async function broadcast(data) {
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of clients)client.postMessage(data);
}
async function hasAll(cache) {
  return (await Promise.all(ASSETS.map(url=>cache.match(url)))).every(Boolean);
}
async function downloadAll({repair=false}={}) {
  const cache=await caches.open(CACHE);
  let done=0;
  try {
    // Limit concurrent requests on mobile; report incremental progress.
    for(let i=0;i<ASSETS.length;i+=6) {
      await Promise.all(ASSETS.slice(i,i+6).map(async url=>{
        if(!repair || !await cache.match(url)) {
          const response=await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}));
          if(!response.ok || response.type==='opaque')throw Error('Missing asset: '+url);
          await cache.put(url,response);
        }
        done++;
      }));
      await broadcast({type:'WUNDER_OFFLINE_PROGRESS',done,total:ASSETS.length});
    }
    if(!await hasAll(cache))throw Error('Offline cache incomplete');
  }catch(error) {
    if(!repair)await caches.delete(CACHE);
    await broadcast({type:'WUNDER_OFFLINE_ERROR'});
    throw error;
  }
}
self.addEventListener('install',event=>{
  // Updates wait until the open app is closed, unless the parent requests activation.
  event.waitUntil(downloadAll());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  const data=event.data;
  if(data?.type==='WUNDER_ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());
  if(data?.type==='WUNDER_CHECK_OFFLINE' && event.ports[0]){
    event.waitUntil((async()=>{
      try{const c=await caches.open(CACHE);event.ports[0].postMessage({type:'WUNDER_OFFLINE_STATUS',ready:await hasAll(c),revision:self.WUNDER_PAGES_REVISION})}
      catch{event.ports[0].postMessage({type:'WUNDER_OFFLINE_STATUS',ready:false})}
    })());
  }
  if(data?.type==='WUNDER_REPAIR_OFFLINE'){
    repairTask??=downloadAll({repair:true}).then(()=>broadcast({type:'WUNDER_OFFLINE_REPAIRED'})).catch(()=>{}).finally(()=>{repairTask=null});
    event.waitUntil(repairTask);
  }
});
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  // Don't intercept other repositories on the same github.io origin or external sources.
  if(req.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
  if(req.mode==='navigate' && (u.pathname===ROOT.pathname||u.pathname===new URL(INDEX).pathname)) {
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      return await cache.match(INDEX)||fetch(req);
    })());
    return;
  }
  if(!ASSET_SET.has(u.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(u.href);
    if(cached)return cached;
    const fresh=await fetch(req);
    if(fresh.ok)await cache.put(u.href,fresh.clone());
    return fresh;
  })());
});
