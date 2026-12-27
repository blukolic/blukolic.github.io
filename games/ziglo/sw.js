// Offline Service Worker for Ziglo (enables airplane-mode play on iOS Home Screen & blukolic.github.io)
const CACHE_NAME = 'ziglo-v3-offline';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './icons/icon-180.png',
  './icons/icon-512.png',
  './js/main.js',
  './js/audio.js',
  './js/coach.js',
  './js/levels.js',
  './js/particles.js',
  './js/platform.js',
  './js/rng.js',
  './js/shapes.js',
  './js/storage.js',
  './js/modes/alchemist.js',
  './js/modes/sandweaver.js',
  './js/modes/gravimancer.js',
  './js/modes/delver.js',
  './js/modes/prismancer.js',
  './js/modes/chronomancer.js',
  './js/modes/twinborn.js',
  './js/modes/fusion.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
