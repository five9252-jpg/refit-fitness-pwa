const CACHE_NAME = 'refit-shell-v255-questionnaire-send-20261222';
const SHELL_ASSETS = [
  './questionnaire-send.js?v=20261222-1',
  './questionnaire-send.css?v=20261222-1',
  './schedule-member-picker.js?v=20261222-1',
  './schedule-photo-fields.js?v=20261222-refine-1',
  './schedule-photo-reader.js?v=20261222-refine-1',
  './schedule-photo-grid.js?v=20261222-2',
  './schedule-photo-core.js?v=20261222-refine-1',
  './schedule-photo.js?v=20261222-tesseract-1',
  './schedule-import.css?v=20261222-members-1',
  './schedule-import-core.js?v=20261222-members-1',
  './schedule-import.js?v=20261222-members-1',
  './schedule-import-worker.js?v=20261221-1',
  './sprout-context.css?v=20261221-1',
  './sprout-context.js?v=20261221-1',
  './exercise-coaching.css?v=20261221-highlight-1',
  './assets/exercises/pacefit-barbell-back-squat-v2.jpg',
  './assets/exercises/pacefit-barbell-curl-v2.jpg',
  './assets/exercises/pacefit-barbell-row-v2.jpg',
  './assets/exercises/pacefit-bench-press-v2.jpg',
  './assets/exercises/pacefit-bulgarian-split-squat-v2.jpg',
  './assets/exercises/pacefit-deadlift-v2.jpg',
  './assets/exercises/pacefit-front-squat-v2.jpg',
  './assets/exercises/pacefit-goblet-squat-v2.jpg',
  './assets/exercises/pacefit-hip-thrust-v2.jpg',
  './assets/exercises/pacefit-jump-squat-v2.jpg',
  './assets/exercises/pacefit-lateral-raise-v2.jpg',
  './assets/exercises/pacefit-leg-extension-v2.jpg',
  './assets/exercises/pacefit-leg-press-v2.jpg',
  './assets/exercises/pacefit-lunge-v2.jpg',
  './assets/exercises/pacefit-overhead-press-v2.jpg',
  './assets/exercises/pacefit-pull-up-v2.jpg',
  './assets/exercises/pacefit-romanian-deadlift-v2.jpg',
  './assets/exercises/pacefit-seated-leg-curl-v2.jpg',
  './assets/exercises/pacefit-standing-calf-raise-v2.jpg',
  './assets/exercises/pacefit-sumo-deadlift-v2.jpg',
  './assets/exercises/pacefit-hack-squat-v2.jpg',
  './assets/exercises/pacefit-hip-adduction-v2.jpg',
  './assets/exercises/pacefit-hip-abduction-v2.jpg',
  './assets/exercises/pacefit-seated-calf-raise-v2.jpg',
  './assets/exercises/pacefit-nordic-hamstring-curl-v2.jpg',

  './assets/brand/facefit-logo-compact.png',
  './startup.js?v=20261221-1',
  './vendor/supabase.js',
  './assets/mascot/sprout-loading.png',
  './recommendation-core.js?v=20261221-1',
  './recommendation-core.js?v=20261221-1',
  './pacefit-app-refresh.css?v=20261219-2',
  './pacefit-app-refresh.js?v=20261219-2',
  './assets/ui-refresh/schedule.png',
  './assets/ui-refresh/member.png',
  './assets/ui-refresh/workout.png',
  './assets/ui-refresh/help.png',
  './assets/ui-refresh/settings.png',
  './assets/ui-refresh/notice.png',
  './assets/ui-refresh/nutrition.png',
  './assets/ui-refresh/body-area.png',
  './direct-clients.css?v=20261218-journal-parity-1',
  './direct-client-store.js?v=20261218-direct-schedule-1',
  './direct-client-report.js?v=20261217-direct-1',
  './direct-client-schedule.js?v=20261218-direct-schedule-1',
  './direct-clients.js?v=20261222-send-1',
  './trainer-schedule-hours.js?v=20261217-hours-1',
  './pt-session-sheet.js?v=20261217-pt-sheet-1',
  './ot-intake.css?v=20261216-ot-1',
  './ot-intake.js?v=20261222-send-1',
  './ot-guide.html',
  './pacefit-services-core.js?v=20261117-services-1',
  './pacefit-services.js?v=20261219-navigation-1',
  './pacefit-select-ui.css?v=20261218-modal-select-1',
  './pacefit-select-ui.js?v=20261218-modal-select-1',
  './pacefit-push.js?v=20261205-1',
  './home-entry.css?v=20261207-search-1',
  './home-entry.js?v=20261219-navigation-1',
  './pacefit-file-ui.js?v=20261207-1',
  './pacefit-file-ui.css?v=20261207-1',
  './pacefit-services.css?v=20261117-services-1',
  './pacefit-depth.css?v=20261203-signup-flow-1',
  './navigation.css?v=20261121-report-nav-1',
  './pacefit-premium.css?v=20261121-management-1',
  './pacefit-unified-ui.css?v=20261203-calendar-fold-2',
  './pacefit-palette.css?v=20261204-1',
  './pacefit-detail-refresh.css?v=20261208-compact-weight-1',
  './profile-onboarding.js?v=20261203-transitions-1',
  './pacefit-ui-details.js?v=20261219-navigation-1',
  './prototype-planners.js?v=20261117-services-1',
  './assets/ui-3d-web/body-area.png',
  './assets/ui-3d-web/exercise-search.png',
  './assets/ui-3d-web/journal.png',
  './assets/ui-3d-web/nutrition.png',
  './assets/ui-3d-web/pose-check.png',
  './assets/ui-3d-web/profile.png',
  './assets/ui-3d-web/workout-log.png',
  './assets/ui-3d-web/workout-start.png',
  './',
  './index.html',
  './가이드-미리보기.html',
  './lesson-journal.css?v=20261116-lesson-1',
  './lesson-journal-core.js?v=20261116-lesson-1',
  './lesson-journal-store.js?v=20261116-lesson-1',
  './lesson-journal-ui.js?v=20261116-lesson-1',
  './pacefit-prototype.css?v=20261116-prototype-1',
  './record-period.js?v=20261121-detail-overview-1',
  './assets/fonts/suit/SUIT-Regular.ttf',
  './assets/fonts/suit/SUIT-Bold.ttf',
  './privacy.html',
  './manifest.webmanifest',
  './pwa-register.js?v=20261222-idle-1',
  './backend-config.js?v=20261114-food-search-1',
  './member-insights.css?v=20261207-clay-icons-1',
  './nutrition-targets.js?v=20261216-food-volume-1',
  './member-insights.js?v=20261207-clay-icons-1',
  './body-records.js?v=20261116-prototype-1',
  './account.js?v=20261203-signup-flow-1',
  './operator-dashboard.js?v=20261113-raw-sync-1',
  './pose-squat-metrics.js?v=20261207-pose-detail-1',
  './pose-check.js?v=20261207-pose-detail-2',
  './voice-transcribe.js?v=20261207-server-voice-1',
  './voice-journal.js?v=20261207-keyboard-1',
  './voice-workout-entry.js?v=20261207-auto-fill-1',
  './pacefit-fold.js?v=20261208-diet-tips-first-1',
  './diet-journal.js?v=20261216-food-volume-1',
  './diet-plan.js?v=20261216-food-volume-1',
  './diet-journal.css?v=20261208-summary-tabs-1',
  './docs/diet-guidance.md',
  './assets/diet/grain-clay.png',
  './assets/diet/protein-clay.png',
  './assets/diet/vegetable-clay.png',
  './assets/diet/fruit-clay.png',
  './assets/diet/seafood-clay.png',
  './assets/diet/dairy-clay.png',
  './routine-by-part.js?v=20261216-three-sets-1',
  './workout-enhancements.js?v=20261208-summary-tabs-1',
  './workout-focus.css?v=20261216-session-keep-1',
  './workout-focus.js?v=20261216-three-sets-1',
  './exercise-loop-videos.js?v=20261219-loops-1',  './assets/exercises/videos/pacefit-squat-poster.jpg',  './assets/exercises/videos/pacefit-deadlift-poster.jpg',  './assets/exercises/videos/pacefit-bench-press-poster.jpg',  './assets/exercises/videos/pacefit-overhead-press-poster.jpg',  './assets/exercises/videos/pacefit-barbell-row-poster.jpg',
  './member-notifications.js?v=20261125-1',
  './calorie-estimate.js',
  './docs/운동-칼로리-추정-근거.md',
  './trainer-workspace.css?v=20261216-notice-media-1',
  './trainer-workspace.js?v=20261218-journal-parity-1',
  './notice-media.js?v=20261216-notice-media-1',
  './trainer.js?v=20261222-ocr-name-1',
  './trainer-plans.js?v=20261105-plans-2',
  './pose-check.js?v=18',
  './data/burnfit-library.js',
  './exercise-library-ui.js?v=20261125-1',
  './exercise-art-data.js',
  './exercise-art-lower-1.js',
  './exercise-art-lower-2.js',
  './exercise-art-lower-3.js',
  './exercise-visuals.js?v=20261119-consistent-art-1',
  './assets/exercises/pacefit-area-chest-v2.jpg',
  './assets/exercises/pacefit-area-back-v2.jpg',
  './assets/exercises/pacefit-area-shoulders-v2.jpg',
  './assets/exercises/pacefit-area-arms-v2.jpg',
  './assets/exercises/pacefit-area-legs-v2.jpg',
  './assets/exercises/pacefit-area-core-v2.jpg',
  './assets/exercises/pacefit-area-whole-body-v2.jpg',
  './supabase/schema.sql',
  './supabase/diet.sql',
  './supabase/README.md',
  './assets/brand/facefit-logo-web.png',  './assets/pwa/icon-192.png',
  './assets/pwa/icon-512.png',
  './assets/pwa/apple-touch-icon.png',
];


// Let the origin validate cached ETags; no manually maintained asset manifest.
async function precacheShell(){
 const cache=await caches.open(CACHE_NAME),keys=await caches.keys();
 const previous=await Promise.all(keys.filter(k=>k.startsWith('refit-shell-')&&k!==CACHE_NAME).reverse().map(k=>caches.open(k)));
 const assets=[...new Set(SHELL_ASSETS)];let cursor=0;
 async function save(asset){const url=new URL(asset,self.location.href);let cached;
  for(const old of previous){const found=await old.match(url.href);if(found?.ok){cached=found;break;}}
  const etag=cached?.headers.get('etag'),request=new Request(url,{cache:'no-store',headers:etag?{'If-None-Match':etag}:{}}),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);let response;
  try{response=await fetch(request,{signal:controller.signal});}finally{clearTimeout(timer);}
  if(response.status===304&&cached)response=cached;
  if(!response.ok||response.status===206)throw Error('Offline asset unavailable');
  await cache.put(new Request(url),response);
 }
 await Promise.all(Array.from({length:3},async()=>{while(cursor<assets.length)await save(assets[cursor++]);}));
}
self.addEventListener('install',event=>event.waitUntil(precacheShell().then(()=>self.skipWaiting())));

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('refit-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // Cache.put rejects 206 responses. Let the browser handle media byte ranges directly.
  if (request.headers.has('range') || /\.(mp4|webm|mov)$/i.test(new URL(request.url).pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const freshUI = request.mode === 'navigate' || /\.(css|js|html)$/.test(new URL(request.url).pathname);
      const url=new URL(request.url);
      const existing=(await cache.match(request)) || (request.mode==='navigate'&&(url.pathname==='/'||url.pathname.endsWith('/index.html'))?await cache.match('./index.html'):null),controller=new AbortController();
      // Static pictures/fonts can render immediately from the active release.
      if(existing&&/\.(png|jpe?g|webp|svg|ico|woff2?|ttf)$/i.test(url.pathname))return existing;
      const timer=setTimeout(()=>controller.abort(),existing?1500:15000);let response;
      try{response=await fetch(request,{...(freshUI?{cache:'no-cache'}:{}),signal:controller.signal});}finally{clearTimeout(timer);}
      if(existing&&freshUI&&response.status>=500)return existing;
      if (response.ok && response.status !== 206) {
        try { await cache.put(request, response.clone()); } catch { /* Cache storage must not fail a valid network response. */ }
      }
      return response;
    } catch {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        return (await cache.match('./index.html')) || Response.error();
      }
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
