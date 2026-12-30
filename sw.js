/* Atualização de interface e dados: online primeiro, cache como alternativa offline. */
const CACHE_NAME = 'ba-roteiro-static-v10';
const CORE = ['./','./index.html','./styles.css','./storage.js','./firebase-config.js','./sync-core.js','./cloud-sync.js','./app.js','./roteiro.json','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
const ALWAYS_REFRESH = new Set(['index.html','app.js','storage.js','firebase-config.js','sync-core.js','cloud-sync.js','styles.css','roteiro.json','sw.js']);

self.addEventListener('install', event => {
  const fresh=CORE.map(path=>new Request(path,{cache:'reload'}));
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(fresh)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith('ba-roteiro-')&&key!==CACHE_NAME).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

async function networkFirst(request) {
  try {
    const response=await fetch(request,{cache:'no-store'});
    if(response.ok){
      const cache=await caches.open(CACHE_NAME);
      await cache.put(request,response.clone());
    }
    return response;
  } catch(err) {
    const cached=await caches.match(request);
    if(cached)return cached;
    if(request.mode==='navigate')return (await caches.match('./index.html'))||Response.error();
    return Response.error();
  }
}

async function cacheFirst(request) {
  const cached=await caches.match(request);
  if(cached)return cached;
  try {
    const response=await fetch(request);
    if(response.ok){
      const cache=await caches.open(CACHE_NAME);
      await cache.put(request,response.clone());
    }
    return response;
  }catch(err){return Response.error();}
}

self.addEventListener('fetch', event => {
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  const filename=url.pathname.split('/').pop();
  event.respondWith(request.mode==='navigate'||ALWAYS_REFRESH.has(filename)?networkFirst(request):cacheFirst(request));
});
