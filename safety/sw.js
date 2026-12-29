/* 안전수첩 — 오프라인 캐시 (v2.5.0) */
const CACHE = 'safety-v250';

const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './fonts/PretendardVariable.woff2'
];

const ICONS = [
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.ico',
  './icons/favicon-32.png',
  './icons/favicon-64.png',
  './icons/favicon.svg'
];

const ASSETS = [...CORE, ...ICONS];

self.addEventListener('install', event => {
  /* HTTP 캐시(10분)를 쓰지 않고 새 파일을 받아 담습니다 */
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

self.addEventListener('message', event => {
  const data = event.data;
  if (data && (data.type === 'SKIP_WAITING' || data === 'SKIP_WAITING')) {
    self.skipWaiting();
  }
});

/* 화면 모듈(CSS·JS)은 네트워크 우선 → 새 버전이 바로 반영, 끊기면 저장된 사본 */
function codeFirst(req) {
  return fetch(req, { cache: 'no-store' })
    .then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    })
    .catch(() => caches.match(req, { ignoreSearch: true }).then(hit =>
      hit || new Response('', {
        status: 503,
        headers: {
          'Content-Type': /\.css$/.test(new URL(req.url).pathname)
            ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8'
        }
      })
    ));
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (/\/js\/[^/]+\.js$/.test(url.pathname) || /\/css\/[^/]+\.css$/.test(url.pathname)) {
    event.respondWith(codeFirst(req));
    return;
  }

  /* 화면(문서)은 네트워크 우선 — GitHub Pages 의 10분 캐시를 no-store 로 우회 */
  if (req.mode === 'navigate') {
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

  /* 글꼴·아이콘·매니페스트 등은 저장본 우선, 뒤에서 조용히 새로 받아 둡니다 */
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
