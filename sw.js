/* 상털이 비서실 서비스워커 · 네트워크 우선, 끊기면 캐시로 */
const CACHE = 'sangteol-v10';
const CORE = [
  './',
  './index.html',
  './data.json',
  './manifest.json',
  './assets/office.jpg',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // data.json은 항상 최신 네트워크 우선, 실패 시에만 캐시
  const isData = url.pathname.endsWith('/data.json') || req.mode === 'navigate';

  event.respondWith(
    fetch(req, isData ? { cache: 'no-store' } : undefined)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => undefined);
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((hit) => {
          if (hit) return hit;
          if (req.mode === 'navigate') {
            return caches.match('./index.html').then((page) => page || Response.error());
          }
          return Response.error();
        })
      )
  );
});
