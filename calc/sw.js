/* 똑똑수첩 — 오프라인 캐시 */
/* 2026-12-14 — v2.2.17(v2217): 05 유용한 정보 > 응대 멘트 [💬 상황별 멘트 1초 조립기]에 '고객과실 없음(유상)'·'폴더블 CTC 증상' 태그와 '완료 후 멘트'를 넣었습니다(고객 요청).
   · 상황 태그 18개(방문·증상 7 · 수리·비용 7 · 필수 안내 4)를 고르면
     [1 현재 상태 → 2 필수 사전 안내 → 3 진행 안내] 세 문단으로 말로 안내 / 카톡·문자 / 완료 후 멘트가 완성됩니다
   · 증상은 재현되는데 과실 흔적은 없고 보증 기간만 지나 유상으로 가는 경우, 폴더블 힌지·폴딩 라인 CTC 판정 건을 따로 골라 바로 꺼냅니다
   · 수리·점검을 마치고 기기를 드릴 때 쓰는 '완료 후 멘트' — 문단 이름이 [수리 결과 → 인도 시 안내 → 마무리 안내]로 바뀝니다
   · 옆 창 미리보기: 말로↔카톡↔완료 후 전환 · 📌 위에 고정(다른 탭을 봐도 남음) · 🖥️ 큰 글씨 · 문단별 📋 · 📋 멘트 복사 · 🔄 지우기
   · ➕ 한 줄 추가 · ⭐ 자주 쓰는 상황 세트 5개(‘증상재현·과실없음 유상’ 포함) · 마지막 조합은 이 기기에만 저장
   · 위쪽 [💬 멘트 1초 조립기] ↔ [🗂️ 고정 멘트 목록] 로 오가며, 기존 고정 멘트 카드는 예전 그대로입니다 */
const CACHE = 'sangrok-calc-v2217';
/* v133 — 화면 코드를 역할별 모듈로 나눴습니다. 아래 CORE 가 하나라도 빠지면
   오프라인에서 그 화면만 비어 보입니다. index.html 의 <link>/<script> 순서와 같습니다. */
const CORE = [
  './css/app.css',
  './css/v2.css',
  './js/invite-head.js',
  './js/bridge.js',
  './js/data.js',
  './js/mvno-data.js',
  './js/about.js',
  './js/vendor-qrcode.js',
  './js/ui-mock.js',
  './js/tab-order.js',
  './js/core.js',
  './js/mbo.js',
  './js/info.js',
  './js/ment.js',
  './js/csment.js',
  './js/calc.js',
  './js/snps.js',
  './js/schedule.js',
  './js/info-data.js',
  './js/qr.js',
  './js/wifi.js',
  './js/util.js',
  './js/secure-data.js',
  './js/protected.js',
  './js/glossary.js',
  './js/invite-gate.js',
  './js/visit-ping.js',
  './js/receipt.js',
  './js/wonbul.js',
  './js/repair.js',
  './js/quickview.js',
  './js/usimcode.js',
  './js/wcharge.js',
  './js/kq.js',
  './js/plain-copy.js',
  './js/parking.js',
  './js/edu.js',
  './js/memo.js',
  './js/home.js',
  './js/search.js',
  './js/pcfolder.js',
  './js/keys.js',
  './js/fold.js',
  './js/guide.js',
  './js/newwin.js',
  './js/mvno-bg.js',
  './js/sync.js'
];
/* 화면(index.html)과 따로 두는 정적 데이터 — v80
   v169 — waterproof.json · ment.json 은 초대코드를 통과한 기기만 받는 보호 자료로 옮겼습니다(공개 목록에서 뺌). */
const DATA = [
  './data/repair-prices.json',
  './data/price-meta.json',
  './data/price-changes.json',
  './data/model-specs.json'
];
/* v222 — 05 유용한 정보 > 🔋 워치 충전의 충전기 썸네일(200×200 정규화 15장).
   사진이 없는 SMAPP·D2W 는 '이미지 없음' 칸으로 그립니다. */
const WCHARGE_IMG = [
  './img/wcharge/ol715.png',
  './img/wcharge/ol300.png',
  './img/wcharge/or900.png',
  './img/wcharge/or825.png',
  './img/wcharge/magnet.png',
  './img/wcharge/p5400.png',
  './img/wcharge/p6300.png',
  './img/wcharge/p4300.png',
  './img/wcharge/p3105.png',
  './img/wcharge/p5200.png',
  './img/wcharge/p3100.png',
  './img/wcharge/n6100.png',
  './img/wcharge/u2510.png',
  './img/wcharge/u3300.png',
  './img/wcharge/u1200.png'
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
  ...WCHARGE_IMG,
  ...CORE,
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

/* v133 — 화면 모듈(CSS·JS)은 네트워크 우선.
   · 새 버전을 올리면 index.html(네트워크 우선)이 새 모듈을 부르고, 그 요청이 캐시에 갇히지 않게 합니다.
   · 끊겨 있으면 마지막으로 받아 둔 사본을 씁니다(오프라인에서도 앱이 열립니다). */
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
        headers: { 'Content-Type': /\.css$/.test(new URL(req.url).pathname)
          ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8' }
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

  /* v133 — 화면 모듈(css/js) : 네트워크 우선(배포 직후 바로 반영) + 오프라인 캐시 폴백 */
  if (/\/js\/[^/]+\.js$/.test(url.pathname) || /\/css\/[^/]+\.css$/.test(url.pathname)) {
    event.respondWith(codeFirst(req));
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
