const CACHE_NAME = 'gravity-shift-v2.7.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './version.json',
  './manifest.webmanifest',
  './styles/main.css?v=2.7.0',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/config.js?v=2.7.0',
  './js/social.js?v=2.7.0',
  './js/missions.js?v=2.7.0',
  './js/account.js?v=2.7.0',
  './js/storage.js?v=2.7.0',
  './js/audio.js?v=2.7.0',
  './js/input.js?v=2.7.0',
  './js/particles.js?v=2.7.0',
  './js/physics.js?v=2.7.0',
  './js/levels.js?v=2.7.0',
  './js/endless.js?v=2.7.0',
  './js/editor.js?v=2.7.0',
  './js/characters.js?v=2.7.0',
  './js/realtime.js?v=2.7.0',
  './js/poster.js?v=2.7.0',
  './js/renderer.js?v=2.7.0',
  './js/ui.js?v=2.7.0',
  './js/game.js?v=2.7.0',
  './js/main.js?v=2.7.0',
];

function fetchWithTimeout(req, timeoutMs) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('SW_FETCH_TIMEOUT'));
      }
    }, timeoutMs);
    fetch(req)
      .then((res) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(res);
        }
      })
      .catch((err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      });
  });
}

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

// Fast mobile-friendly strategy:
// - version.json: Network-first with 3s timeout (fresh update checks without hanging on slow mobile networks)
// - Static assets: Stale-While-Revalidate (instant 0ms paint from cache + silent background refresh)
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.endsWith('/version.json') || url.pathname === '/version.json') {
    event.respondWith(
      fetchWithTimeout(req, 3000)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetchWithTimeout(req, 5000)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }
      return networkFetch.then((res) => res || caches.match('./index.html'));
    })
  );
});
