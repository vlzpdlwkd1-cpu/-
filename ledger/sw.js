/* 나만의 가계부 v1.3.0 — 오프라인 캐시 / 자동 업데이트
   범위는 /ledger/ 안으로만 한정하고, 캐시 이름도 ledger- 접두사만 지웁니다.
   화면·스타일·스크립트는 network-first 라서 열 때마다 최신 배포를 먼저 확인합니다.
   새 버전은 설치 즉시 대기 없이 활성화(skipWaiting)되고 바로 화면을 넘겨받아(clients.claim),
   앱을 다시 열거나 돌아오면 설치된 앱도 스스로 최신 버전으로 바뀝니다. */
const APP_VERSION = '1.3.0';
const CACHE = 'ledger-v130';
const CORE = [
  './',
  './index.html',
  './css/app.css',
  './js/app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.svg'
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
        keys.filter((k) => k.indexOf('ledger-') === 0 && k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
      .catch(() => undefined)
  );
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  if (data.type === 'VERSION' && event.source) {
    try { event.source.postMessage({ type: 'VERSION', version: APP_VERSION }); } catch (err) { /* 무시 */ }
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(new URL('./', self.location).pathname) !== 0) return;

  const freshFirst = req.mode === 'navigate' ||
    /\/(index\.html|app\.js|app\.css|sw\.js|manifest\.json|version\.json)$/.test(url.pathname);

  if (freshFirst) {
    const key = req.mode === 'navigate' ? './index.html' : req;
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.ok && req.mode !== 'navigate') {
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
