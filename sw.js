const VERSION = Date.now();
const CACHE_PREFIX = 'pwa-kalkulator';
const CACHE_NAME = `${CACHE_PREFIX}-v${VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}-runtime-v${VERSION}`;

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/style.css',
  '/app.js',
  '/register-sw.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/offline.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
          .map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

// networkFirst for navigations & API
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(RUNTIME_CACHE);
    cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === 'navigate') {
      return caches.match('/offline.html');
    }
    throw err;
  }
}

// cacheFirst for static assets
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  const cache = await caches.open(RUNTIME_CACHE);
  cache.put(request, response.clone());
  return response;
}

// stale-while-revalidate for images
async function imageStrategy(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  const networkPromise = fetch(request).then(networkResponse => {
    cache.put(request, networkResponse.clone());
    return networkResponse;
  }).catch(() => null);
  return cached || networkPromise || caches.match('/icons/icon-192.png');
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  // API or dynamic
  if (url.pathname.startsWith('/api/') || url.search.includes('api=')) {
    event.respondWith(networkFirst(request));
    return;
  }

  // navigation (HTML)
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request).catch(() => caches.match('/offline.html')));
    return;
  }

  // images
  if (request.destination === 'image' || /\.(png|jpg|jpeg|gif|webp|svg)$/.test(url.pathname)) {
    event.respondWith(imageStrategy(request));
    return;
  }

  // styles / scripts / fonts
  if (request.destination === 'style' || request.destination === 'script' || request.destination === 'font' ||
      /\.(css|js|woff2?|ttf|eot)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // default
  event.respondWith(
    caches.match(request).then(res => res || fetch(request).catch(() => {
      if (request.mode === 'navigate') return caches.match('/offline.html');
    }))
  );
});

self.addEventListener('message', event => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
