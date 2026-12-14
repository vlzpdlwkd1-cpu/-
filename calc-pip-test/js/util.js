/* util:start ══════════ 앱 설치 · 파일 저장 ══════════ */
(function(){
  const installBtn = document.getElementById('installBtn');
  const saveBtn = document.getElementById('saveBtn');
  if(!installBtn || !saveBtn) return;
  const FILE_NAME = '상록센터_만능계산기.html';
  const toastEl = document.getElementById('toast');

  function toast(msg, ms){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(window.__utilToastTimer);
    window.__utilToastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 2200);
  }

  /* ── 앱 설치 ── PC(마우스·포인터)에서는 미니창(.bat)으로 쓰니까 버튼을 숨깁니다 */
  const touchOnly = (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if(touchOnly) installBtn.style.display = 'flex';

  let deferred = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
  });
  window.addEventListener('appinstalled', () => { deferred = null; toast('앱이 설치되었습니다'); });

  function isStandalone(){
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      navigator.standalone === true || document.referrer.indexOf('android-app://') === 0;
  }

  installBtn.addEventListener('click', async () => {
    if(deferred){
      deferred.prompt();
      try{
        const r = await deferred.userChoice;
        toast(r && r.outcome === 'accepted' ? '설치를 시작합니다' : '설치를 취소했습니다');
      }catch(e){}
      deferred = null;
      return;
    }
    if(isStandalone()){ toast('이미 앱으로 설치되어 있습니다'); return; }
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    toast(ios ? '공유 버튼 → 홈 화면에 추가를 눌러 주세요'
              : '주소창 오른쪽 설치 아이콘 또는 브라우저 메뉴 → 앱 설치', 3200);
  });

  /* ── 새로고침 (서비스워커까지 새로 받고, 캐시를 비우고, 무조건 새 화면으로) ──
     · GitHub Pages 응답이 10분(max-age=600) 캐시되므로 주소에 ?t= 를 붙여 캐시를 우회합니다.
     · 초대코드 인증(localStorage: sangrokInviteCode / sangrokDeviceId)은 절대 건드리지 않습니다. */
  const reloadBtn = document.getElementById('reloadBtn');
  if(reloadBtn){
    reloadBtn.addEventListener('click', async () => {
      if(reloadBtn.disabled) return;
      reloadBtn.classList.add('busy');
      reloadBtn.disabled = true;
      toast('최신 버전으로 새로 여는 중…', 6000);

      /* 정해진 시간 안에 안 끝나면 그냥 넘어가는 도우미 (멈춰 보이지 않게) */
      const waitFor = (p, ms) => Promise.race([
        Promise.resolve(p).catch(() => {}),
        new Promise(r => setTimeout(r, ms))
      ]);
      const skipWaiting = (w) => { try{ if(w) w.postMessage({ type: 'SKIP_WAITING' }); }catch(e){} };

      /* 0) PC 위젯(런처 v98+)이 켜져 있으면 그 런처도 새 버전인지 백그라운드로 확인시킵니다.
            · 위젯 브릿지(127.0.0.1:47391)의 GET /update-check — 런처만 별도로 확인하고 바로 응답합니다.
            · 새 런처가 있으면 위젯이 스스로 갈아타며 계산기 창도 이어집니다(화면은 멈추지 않음).
            · 브릿지가 없는 폰·다른 PC·옛 런처에서는 그냥 실패할 뿐이라, 기다리지 않고 보내기만 합니다. */
      try{
        fetch('http://127.0.0.1:47391/update-check', {
          cache: 'no-store',
          headers: (window.bridgeHeaders ? window.bridgeHeaders({}) : {})
        }).catch(function(){ return null; });
      }catch(e){}

      /* 1) 서비스워커 업데이트 확인 → 새 버전이 있으면 바로 활성화 */
      try{
        if('serviceWorker' in navigator){
          const reg = await navigator.serviceWorker.getRegistration();
          if(reg){
            skipWaiting(reg.waiting);
            if(reg.update){
              /* sw.js 를 서버에서 새로 받아 비교합니다 (등록 시 updateViaCache:'none') */
              await waitFor(reg.update(), 4000);
            }
            skipWaiting(reg.waiting);
            if(reg.installing){
              await waitFor(new Promise(done => {
                const w = reg.installing;
                if(!w){ done(); return; }
                w.addEventListener('statechange', () => {
                  if(w.state === 'installed' || w.state === 'activated'){ skipWaiting(w); done(); }
                });
              }), 4000);
            }
            if(navigator.serviceWorker.controller){
              await waitFor(new Promise(done => {
                navigator.serviceWorker.addEventListener('controllerchange', done, { once: true });
                setTimeout(done, 1500);
              }), 1600);
            }
          }
        }
      }catch(e){}

      /* 2) 캐시 저장소를 전부 비웁니다 (localStorage 는 그대로) */
      try{
        if(typeof caches !== 'undefined' && caches.keys){
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
      }catch(e){}

      /* 3) 주소에 캐시버스터(?t=)를 붙여 새 HTML 을 받습니다 — 기존 인자·해시는 보존 */
      try{
        const url = new URL(location.href);
        url.searchParams.delete('v');
        url.searchParams.set('t', String(Date.now()));
        location.replace(url.toString());
      }catch(e){
        try{ location.reload(true); }catch(err){ location.reload(); }
      }
    });
  }

  /* ── 파일 저장 ── */
  async function fetchText(url){
    const res = await fetch(url, {cache: 'no-store'});
    if(!res.ok) throw new Error('http');
    return await res.text();
  }
  async function buildFile(){
    const sources = [];
    try{ sources.push(new URL('./상록센터_만능계산기.html', location.href).href); }catch(e){}
    if(/^https?:/.test(location.href)) sources.push(location.href);
    for(const url of sources){
      try{
        const t = await fetchText(url);
        if(t && t.length > 3000 && /<html/i.test(t)) return t;
      }catch(e){}
    }
    /* 마지막 수단: 현재 문서 복제(화면에 그린 내용은 비워 둔다) */
    const c = document.documentElement.cloneNode(true);
    c.querySelectorAll('#tbl .trow:not(.head), #hlist > *, #wbody > *, .ripple').forEach(n => n.remove());
    c.querySelectorAll('.toast').forEach(n => n.classList.remove('show'));
    /* v169 — 목표 칸 기본값은 서버 보호 자료에서 오므로 저장본에는 비워 둡니다 */
    c.querySelectorAll('input').forEach(n => { if(n.id === 'target') n.setAttribute('value', ''); });
    return '<!DOCTYPE html>\n' + c.outerHTML;
  }
  function save(text){
    const blob = new Blob([text], {type: 'text/html;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = FILE_NAME; a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 4000);
  }
  saveBtn.addEventListener('click', async () => {
    saveBtn.disabled = true;
    try{
      save(await buildFile());
      toast('상록센터_만능계산기.html 저장 중', 2400);
    }catch(e){
      toast('파일을 저장하지 못했습니다');
    }finally{
      setTimeout(() => { saveBtn.disabled = false; }, 900);
    }
  });

  /* ?download=1 로 열면 바로 저장 */
  if(/[?&]download=1\b/.test(location.search)) setTimeout(() => saveBtn.click(), 500);
})();
/* util:end */

/* mini:start ══════════ 미니창 — 1안 · Edge 자체 '항상 위' 창 (Document PiP 360×560) ══════════ */
/* PIP-TEST 사본 전용 구현입니다(본 앱 calc/js/util.js 는 그대로 둡니다).
   · 부모 창에서 [미니창] 을 누르면 window.documentPictureInPicture.requestWindow({360×560}) 로
     '항상 위(Always-on-Top)' 창을 열고, 그 안에 같은 출처 iframe(./index.html?pip=1)을 꽉 채웁니다.
     → iframe 이라 탭 전환 · 모달 · localStorage(초대코드·설정) · 단가표가 전부 그대로 동작합니다.
   · PiP 안(?pip=1)에서는 버튼 아이콘·툴팁이 [원래 창으로] 로 바뀌고, 누르면 이 창을 닫습니다
     (window.top.__sangrokPipClose()).
   · 부모 창에는 '📌 항상 위 미니창 실행 중 · 창을 닫으면 돌아옵니다 [미니창 닫기]' 배너가 뜨고,
     PiP 창이 닫히면(pagehide) 원래 상태로 돌아옵니다.
   · documentPictureInPicture 가 없는 브라우저(폰 · 옛 Edge/Chrome)에서는 안내 토스트만 띄웁니다. */
(function(){
  const MINI_W = 360, MINI_H = 560;      // 미니 크기(요청값 · Edge 가 여백만큼 조금 키울 수 있습니다)
  const miniBtn = document.getElementById('miniBtn');
  const toastEl = document.getElementById('toast');
  if(!miniBtn) return;

  /* PiP 창 안의 iframe 으로 열렸는지 — 부모 창과 같은 파일을 쓰므로 주소(?pip=1)로 구분합니다 */
  const IN_PIP_FRAME = /[?&]pip=1\b/.test(location.search) && window.top !== window.self;

  function toast(msg, ms){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(window.__miniToastTimer);
    window.__miniToastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 2400);
  }
  function setLabel(txt, tip){
    const el = miniBtn.querySelector('.lbl-mini');
    if(el) el.textContent = txt;
    else miniBtn.lastChild.textContent = ' ' + txt;
    miniBtn.setAttribute('data-tip', tip);
    miniBtn.setAttribute('aria-label', tip);
  }

  /* ══════════ 1) PiP 창 안(iframe) ══════════ */
  if(IN_PIP_FRAME){
    /* 아이콘도 '원래 창으로' — 360px 폭에서는 글씨(.lbl-mini)가 숨겨지므로 아이콘이 기준입니다 */
    const svg = miniBtn.querySelector('svg');
    if(svg) svg.innerHTML = '<path d="M14.5 3.5H20.5V9.5"/><path d="M20.5 3.5l-7.5 7.5"/>' +
                            '<path d="M10.5 5.5H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5.5"/>';
    setLabel('원래 창으로', '원래 창으로 돌아가기 (미니창 닫기)');
    miniBtn.addEventListener('click', e => {
      e.preventDefault();
      let closed = false;
      /* 부모(PiP 창)가 심어 둔 닫기 함수 — 같은 출처라 그대로 부를 수 있습니다 */
      try{
        if(window.top && typeof window.top.__sangrokPipClose === 'function'){
          window.top.__sangrokPipClose();
          closed = true;
        }
      }catch(err){}
      /* 예비 경로 — 부모의 documentPictureInPicture.window 를 직접 닫습니다 */
      if(!closed){
        try{
          const t = window.top;
          if(t && t.documentPictureInPicture && t.documentPictureInPicture.window){
            t.documentPictureInPicture.window.close();
            closed = true;
          }
        }catch(err){}
      }
      if(!closed) toast('미니창 오른쪽 위 ✕ 를 누르면 원래 창으로 돌아갑니다', 3200);
    });
    /* 처음 열릴 때 한 번만 짧게 안내 */
    setTimeout(() => toast('항상 위 미니창입니다 · 위 [⤢] 를 누르면 원래 창으로 돌아갑니다', 3600), 700);
    return;
  }

  /* ══════════ 2) 부모 창 ══════════ */
  /* 지원 여부는 누를 때마다 확인합니다(Edge 업데이트·확장으로 늦게 생기는 경우까지) */
  function dpip(){ return window.documentPictureInPicture; }
  function supported(){ const d = dpip(); return !!(d && typeof d.requestWindow === 'function'); }
  let pipWin = null, banner = null, busy = false;

  /* ── 부모 창 안내 배너 ── */
  function removeBanner(){
    if(banner && banner.parentNode) banner.parentNode.removeChild(banner);
    banner = null;
  }
  function showBanner(){
    removeBanner();
    banner = document.createElement('div');
    banner.id = 'pipTestBanner';
    banner.setAttribute('role', 'status');
    banner.innerHTML = '<span class="ptb-em" aria-hidden="true">📌</span>' +
      '<span class="ptb-tx">항상 위 미니창 실행 중 · 창을 닫으면 돌아옵니다</span>' +
      '<button type="button" class="ptb-x" id="pipTestClose">미니창 닫기</button>';
    document.body.appendChild(banner);
    const x = banner.querySelector('#pipTestClose');
    if(x) x.addEventListener('click', closePip);
  }

  /* ── PiP 창이 닫혔을 때(또는 열지 못했을 때) 원래 상태로 ── */
  function onPipGone(){
    pipWin = null;
    removeBanner();
    setLabel('미니창', '미니창으로 줄이기 (항상 위 창)');
  }
  function closePip(){
    const w = pipWin;
    pipWin = null;
    if(w){ try{ w.close(); }catch(e){} }
    onPipGone();
  }

  /* ── PiP 창 안에 iframe 을 꽉 채웁니다 ── */
  function fillPip(win){
    const d = win.document;
    const shell = 'margin:0;padding:0;height:100%;overflow:hidden;background:#EAF2FC;';
    try{
      d.documentElement.style.cssText = shell;
      const t = d.createElement('title');
      t.textContent = '똑똑수첩 · 미니창';
      if(d.head) d.head.appendChild(t);
    }catch(e){}
    const parentEl = d.body || d.documentElement;
    parentEl.style.cssText = shell;
    const f = d.createElement('iframe');
    f.setAttribute('title', '똑똑수첩 미니창');
    f.setAttribute('allow', 'clipboard-write');
    f.style.cssText = 'display:block;border:0;width:100%;height:100%;background:#EAF2FC;';
    let src = './index.html';
    try{
      const u = new URL('./index.html', location.href);
      u.searchParams.set('pip', '1');
      u.searchParams.set('v', String(Date.now()));   // 테스트 사본은 늘 최신 화면
      src = u.toString();
    }catch(e){}
    f.src = src;
    parentEl.appendChild(f);
    return f;
  }

  /* ── [미니창] 열기 — requestWindow 는 클릭(사용자 동작) 안에서 바로 불러야 합니다 ── */
  function openPip(){
    if(busy) return;
    if(pipWin && !pipWin.closed){ try{ pipWin.focus(); }catch(e){} return; }
    const d = dpip();
    if(!d || typeof d.requestWindow !== 'function'){
      toast('이 브라우저는 항상 위 미니창을 지원하지 않습니다 · Edge(최신) PC 에서 열어 주세요', 3600);
      return;
    }
    busy = true;
    let p;
    try{
      p = d.requestWindow({ width: MINI_W, height: MINI_H });
    }catch(err){
      busy = false;
      toast('미니창을 열지 못했습니다 · 잠시 뒤 다시 눌러 주세요', 3200);
      return;
    }
    Promise.resolve(p).then(win => {
      busy = false;
      if(!win || win.closed){ toast('미니창을 열지 못했습니다 · 팝업 차단을 확인해 주세요', 3400); return; }
      pipWin = win;
      try{ fillPip(win); }
      catch(err){
        closePip();
        toast('미니창 화면을 준비하지 못했습니다', 3200);
        return;
      }
      /* iframe 에서 부를 닫기 함수 */
      try{ win.__sangrokPipClose = closePip; }catch(e){}
      /* 창을 닫으면(X · Alt+F4 · pagehide) 원래 상태로 */
      try{ win.addEventListener('pagehide', onPipGone); }catch(e){}
      try{ win.addEventListener('unload', onPipGone); }catch(e){}
      setLabel('미니창 닫기', '항상 위 미니창 닫기');
      showBanner();
    }).catch(err => {
      busy = false;
      toast('미니창을 열지 못했습니다 · 잠시 뒤 다시 눌러 주세요', 3200);
    });
  }

  miniBtn.addEventListener('click', e => {
    e.preventDefault();
    if(pipWin && !pipWin.closed){ closePip(); return; }
    openPip();
  });

  /* Edge 가 창을 닫았을 때의 알림(있으면) — pagehide 를 놓쳐도 배너가 남지 않게 */
  try{
    const d0 = dpip();
    if(d0 && d0.addEventListener){
      d0.addEventListener('enter', ev => { if(!pipWin && ev && ev.window) pipWin = ev.window; });
      d0.addEventListener('leave', onPipGone);
    }
  }catch(e){}

  /* 창 폭과 상관없이 늘 같은 아이콘·이름 — 처음 상태 */
  setLabel('미니창', '미니창으로 줄이기 (항상 위 창)');
})();
/* mini:end */

