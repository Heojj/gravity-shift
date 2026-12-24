const CACHE_NAME = 'gravity-shift-v2.3.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './version.json',
  './manifest.webmanifest',
  './styles/main.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/config.js',
  './js/social.js',
  './js/account.js',
  './js/storage.js',
  './js/audio.js',
  './js/input.js',
  './js/particles.js',
  './js/physics.js',
  './js/levels.js',
  './js/endless.js',
  './js/editor.js',
  './js/characters.js',
  './js/realtime.js',
  './js/renderer.js',
  './js/ui.js',
  './js/game.js',
  './js/main.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first for game assets (always hot-update when online; instant offline fallback)
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
