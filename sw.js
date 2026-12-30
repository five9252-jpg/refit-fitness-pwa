const CACHE_NAME = 'refit-shell-v296-signup-journal-validation-20261230';

// Only the shell is installed eagerly. Visited feature files are cached as used.

const SHELL_ASSETS = ['./index.html','./manifest.webmanifest','./assets/pwa/icon-192.png','./assets/mascot/sprout-loading.png'];

const refreshedAssets=new Set();

let previousNames;

const priorCaches=()=>previousNames||(previousNames=caches.keys().then(keys=>keys.filter(k=>k.startsWith('refit-shell-')&&k!==CACHE_NAME).sort((a,b)=>Number(b.match(/-v(\d+)/)?.[1]||0)-Number(a.match(/-v(\d+)/)?.[1]||0)).slice(0,1)));

async function stored(cache,request){

 const current=await cache.match(request);if(current)return current;

 for(const key of await priorCaches()){const response=await (await caches.open(key)).match(request);if(response)return response;}

 return null;

}

self.addEventListener('install',event=>{

 event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL_ASSETS.map(asset=>new Request(new URL(asset,self.location.href),{cache:'no-cache'})))).then(()=>self.skipWaiting()));

});

self.addEventListener('activate',event=>{

 event.waitUntil((async()=>{previousNames=null;const keep=new Set([CACHE_NAME,...await priorCaches()]);await Promise.all((await caches.keys()).filter(k=>k.startsWith('refit-shell-')&&!keep.has(k)).map(k=>caches.delete(k)));await self.clients.claim();})());

});

self.addEventListener('fetch',event=>{

 const request=event.request,url=new URL(request.url);

 if(request.method!=='GET'||url.origin!==self.location.origin)return;

 // Browser byte-range handling must remain untouched.

 if(request.headers.has('range')||/\.(mp4|webm|mov)$/i.test(url.pathname))return;

 event.respondWith((async()=>{

  const cache=await caches.open(CACHE_NAME),existing=await stored(cache,request);

  const isAsset=/\.(png|jpe?g|webp|gif|svg|ico|woff2?|ttf)$/i.test(url.pathname);

  const freshUI=request.mode==='navigate'||/\.(css|js|html)$/.test(url.pathname);

  const network=async()=>{

   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),existing?4000:15000);

   try{

    const response=await fetch(request,{...(freshUI||isAsset?{cache:'no-cache'}:{}),signal:controller.signal});

    if(response.ok&&response.status!==206)try{await cache.put(request,response.clone());}catch{}

    if(existing&&response.status>=500)return existing;

    return response;

   }finally{clearTimeout(timer);}

  };

  if(isAsset&&existing){

   // Reuse the saved image/font immediately, and check it once without blocking UI.

   if(!refreshedAssets.has(request.url)){refreshedAssets.add(request.url);event.waitUntil(network().catch(()=>{}));}

   return existing;

  }

  try{return await network();}catch{

   if(existing)return existing;

   if(request.mode==='navigate')return await stored(cache,'./index.html')||Response.error();

   return Response.error();

  }

 })());

});



self.addEventListener('push', (event) => {

  let message = {};

  try { message = event.data?.json() || {}; } catch { /* Ignore malformed payloads. */ }

  const title = typeof message.title === 'string' ? message.title.slice(0, 80) : 'PACEFIT에서 응원해요 💪';

  const body = typeof message.body === 'string' ? message.body.slice(0, 180) : '오늘도 내 페이스로 움직여봐요!';

  event.waitUntil(self.registration.showNotification(title, {

    body,

    icon: './assets/pwa/icon-192.png',

    badge: './assets/pwa/icon-192.png',

    tag: typeof message.id === 'string' ? message.id : 'pacefit-encouragement',

    data: { url: './index.html?open=workout' }

  }));

});



self.addEventListener('notificationclick', (event) => {

  event.notification.close();

  event.waitUntil((async () => {

    const url = new URL('./index.html?open=workout', self.registration.scope).href;

    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });

    const existing = windows.find(client => new URL(client.url).origin === self.location.origin);

    if (existing) { await existing.navigate(url); return existing.focus(); }

    return self.clients.openWindow(url);

  })());

});












