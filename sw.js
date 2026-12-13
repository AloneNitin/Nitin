const CACHE_NAME="klyro-web-shell-v1";
const SHELL=["./","./manifest.json","./klyro-icon.svg"];

self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});

self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("klyro-web-shell-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});

self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET"||request.mode!=="navigate")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 event.respondWith(fetch(request).then(response=>{
  if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put("./",copy));}
  return response;
 }).catch(async()=>{
  return (await caches.match("./"))||new Response("Klyro is offline. Reconnect to use your account and live features.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
 }));
});
