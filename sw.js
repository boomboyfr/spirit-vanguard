const CACHE = 'drift-den-v4';
const FILES = [
  './',
  './index.html',
  './styles.css',
  './js/drift_art.js',
  './js/drift_bg.js',
  './js/game.js',
  './manifest.json',
  './assets/cover.webp',
  './assets/scenes.webp',
  './assets/faces.webp',
  './assets/font-title.woff2',
  './assets/font-small.woff2',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // network first so updates reach players; fall back to the cache when offline
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match(e.request)));
});
