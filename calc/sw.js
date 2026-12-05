/* 똑똑수첩 — 오프라인 캐시 */
const CACHE = 'sangrok-calc-v132';
/* 화면(index.html)과 따로 두는 정적 데이터 — v80 */
const DATA = [
  './data/repair-prices.json',
  './data/waterproof.json',
  './data/price-meta.json'
];
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.ico',
  './icons/favicon-32.png',
  './icons/favicon-64.png',
  './icons/favicon.svg',
  './download.html',
  './guide/secunlock.html',
  './상록센터_만능계산기.html',
  ...DATA
];

self.addEventListener('install', event => {
  /* 설치할 때는 HTTP 캐시(10분)를 쓰지 않고 서버에서 새 파일을 받아 담습니다.
     → 새 버전을 올린 직후 설치해도 캐시본이 아니라 최신 파일이 오프라인 사본이 됩니다. */
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(ASSETS.map(url =>
        fetch(new Request(url, { cache: 'reload' }))
          .then(res => (res && res.ok) ? cache.put(url, res) : null)
          .catch(() => null)
      )))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 화면의 '새로고침' 버튼이 보낸 대기 요청 — 새 버전으로 바로 넘깁니다 */
self.addEventListener('message', event => {
  const data = event.data;
  if (data && (data.type === 'SKIP_WAITING' || data === 'SKIP_WAITING')) {
    self.skipWaiting();
  }
});

/* 데이터(JSON)는 네트워크 우선 — 새 단가·용어가 바로 반영되고, 끊기면 저장된 사본을 씁니다 */
function dataFirst(req) {
  return fetch(req, { cache: 'no-store' })
    .then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    })
    .catch(() => caches.match(req, { ignoreSearch: true }).then(hit =>
      hit || new Response('{"error":"offline"}', {
        status: 503,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      })
    ));
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* v74 — data/*.json : 네트워크 우선 + 오프라인 캐시 폴백 */
  if (/\/data\/[^/]+\.json$/.test(url.pathname)) {
    event.respondWith(dataFirst(req));
    return;
  }

  // 화면(문서) 요청은 네트워크 우선 — 새 버전이 바로 반영되도록
  // GitHub Pages 의 10분 HTTP 캐시(max-age=600)를 우회하려고 no-store 로 받습니다
  if (req.mode === 'navigate'){
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => {
            c.put('./index.html', copy.clone()).catch(() => {});
            c.put('./', copy).catch(() => {});
          }).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      const network = fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
