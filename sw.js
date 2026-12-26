const CACHE_NAME = 'gravity-shift-v3.7.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './version.json',
  './manifest.webmanifest',
  './styles/main.css?v=3.7.0',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/config.js?v=3.7.0',
  './js/i18n.js?v=3.7.0',
  './js/social.js?v=3.7.0',
  './js/missions.js?v=3.7.0',
  './js/account.js?v=3.7.0',
  './js/storage.js?v=3.7.0',
  './js/audio.js?v=3.7.0',
  './js/input.js?v=3.7.0',
  './js/particles.js?v=3.7.0',
  './js/physics.js?v=3.7.0',
  './js/levels.js?v=3.7.0',
  './js/endless.js?v=3.7.0',
  './js/editor.js?v=3.7.0',
  './js/characters.js?v=3.7.0',
  './js/realtime.js?v=3.7.0',
  './js/poster.js?v=3.7.0',
  './js/renderer.js?v=3.7.0',
  './js/ui.js?v=3.7.0',
  './js/game.js?v=3.7.0',
  './js/main.js?v=3.7.0',
];

function fetchWithTimeout(req, timeoutMs, bypassHttpCache) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('SW_FETCH_TIMEOUT'));
      }
    }, timeoutMs);
    const opts = bypassHttpCache ? { cache: 'no-cache' } : undefined;
    fetch(req, opts)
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
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          CORE_ASSETS.map((u) =>
            fetch(u, { cache: 'no-cache' })
              .then((r) => (r && r.ok ? cache.put(u, r) : null))
              .catch(() => null)
          )
        )
      )
      .then(() => self.skipWaiting())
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

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (data.type === 'CLEAR_ALL_CACHES') {
    event.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))));
  }
});

// Zero-stale hot-update strategy:
// 1. HTML navigation & version.json: Network-First (3.2s timeout + no-cache bypass of GitHub Pages max-age=600)
// 2. Version-stamped assets (?v=x.y.z): Cache-First (0ms instant load, immutable per version)
// 3. Unstamped JS/CSS fallback: Network-First (no-cache) so stale scripts never trap clients on old versions
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isNav = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  const isVersionJson = url.pathname.endsWith('/version.json') || url.pathname === '/version.json';
  const hasVersionStamp = url.searchParams.has('v');

  if (isVersionJson || isNav) {
    event.respondWith(
      fetchWithTimeout(req, 3200, true)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            const cacheKey = isNav ? './index.html' : req;
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(isNav ? './index.html' : req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  if (hasVersionStamp) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetchWithTimeout(req, 6000, true).then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetchWithTimeout(req, 3500, true)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
