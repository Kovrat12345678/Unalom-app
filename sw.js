const CACHE_NAME = 'unalom-app-v1';
const ASSETS = [
  '/eredeti%20unalom%20app/',
  '/eredeti%20unalom%20app/index.html',
  '/eredeti%20unalom%20app/style.css',
  '/eredeti%20unalom%20app/app.js',
  '/eredeti%20unalom%20app/challenges.js',
  '/eredeti%20unalom%20app/games.js',
  '/eredeti%20unalom%20app/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
