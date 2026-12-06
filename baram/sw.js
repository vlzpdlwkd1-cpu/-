/* 바람의나라 체마 계산기 — 오프라인 캐시 / 자동 업데이트
   범위는 /baram/ 안으로만 한정합니다. (똑똑수첩 calc/sw.js 와 무관)
   캐시 이름도 baram- 접두사만 지웁니다.
   새 버전은 install 때 바로 대기 없이 넘겨받고(skipWaiting),
   activate 에서 이전 baram- 캐시를 지운 뒤 화면 제어권을 잡습니다(clients.claim).
   index.html·engine.js 는 network-first 라서 열 때마다 최신 배포를 먼저 확인합니다. */
const CACHE = 'baram-v10';
const VERSION = 'v10';
const CORE = [
  './',
  './index.html',
  './engine.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(CORE.map((url) =>
        fetch(new Request(url, { cache: 'reload' }))
          .then((res) => (res && res.ok) ? cache.put(url, res) : null)
          .catch(() => null)
      )))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.indexOf('baram-') === 0 && k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* 화면에서 '지금 새 버전으로' 요청하면 대기 없이 넘깁니다. */
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;      // 폰트 CDN 등은 그대로 네트워크로
  if (url.pathname.indexOf(new URL('./', self.location).pathname) !== 0) return;

  /* 화면·계산 엔진은 항상 네트워크 먼저 (새 배포를 열자마자 감지) */
  const freshFirst = req.mode === 'navigate' ||
    /\/engine\.js$/.test(url.pathname) ||
    /\/index\.html$/.test(url.pathname) ||
    /\/sw\.js$/.test(url.pathname);
  if (freshFirst) {
    const key = req.mode === 'navigate' ? './index.html' : req;
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(key, copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => caches.match(key, { ignoreSearch: true })
          .then((hit) => hit || caches.match('./index.html'))
          .then((page) => page || caches.match('./')))
    );
    return;
  }

  // 나머지 정적 파일(아이콘·매니페스트): 캐시 먼저, 뒤에서 조용히 갱신
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => hit || Response.error());
      return hit || network;
    })
  );
});
