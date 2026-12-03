'use strict';
const ROOT = new URL(self.registration.scope);
const PREFIX = 'buddy-pwa:' + ROOT.pathname + ':';
const CACHE = PREFIX + '4c2';
const OFFLINE = new URL('offline.html', ROOT).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(new Request(OFFLINE, {cache:'reload'}))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type === 'BUDDY_ACTIVATE_UPDATE') self.skipWaiting();
});
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname) || req.mode !== 'navigate') return;
  // Never cache application HTML, authentication redirects, API responses or user data.
  event.respondWith(fetch(req).catch(async () => (await caches.match(OFFLINE, {cacheName:CACHE})) || Response.error()));
});
