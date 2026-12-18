/* ACC Flow app shell service worker.
   Only makes the site installable and shows a small offline notice.
   It never caches page data and never deletes any cache or storage it did not create. */
const OFFLINE_CACHE = 'accflow-app-offline-v1';
const OFFLINE_URL = 'pwa/offline.html';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(OFFLINE_CACHE).then(c => c.add(OFFLINE_URL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return; // everything else goes straight to the network as before
  e.respondWith(fetch(e.request).catch(() => caches.open(OFFLINE_CACHE).then(c => c.match(OFFLINE_URL))));
});
