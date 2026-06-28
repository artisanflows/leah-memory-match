/* ============================================================
   Service worker — lets the game work offline once it has
   been opened a first time.

   If you ever change the game files and the phone seems to
   show an old version, bump the number in CACHE_VERSION below
   (e.g. v1 -> v2) and reload.
   ============================================================ */

const CACHE_VERSION = 'leah-memory-v2';

// The core files the game needs to run.
const CORE_FILES = [
  '.',
  'index.html',
  'styles.css',
  'game.js',
  'photos.js',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

// On install, pre-cache the core files.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(CORE_FILES))
  );
  self.skipWaiting();
});

// On activate, delete any older caches.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Serve from cache first; fall back to the network and cache new
// same-origin files (like photos you add) as they are requested.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (
          response &&
          response.status === 200 &&
          new URL(event.request.url).origin === self.location.origin
        ) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => cached);
    })
  );
});
