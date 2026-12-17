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

      /* 0) PC 위젯(런처 v98+)이 켜져 있으면 그 런처도 함께 올립니다.
            v2243 — 승규 님(12-17): "새로고침하면 껍데기만 되는 게 아니라 런처까지 같이 업데이트돼야지".
            · hud.js 가 launcher-version.json 과 지금 런처 버전을 비교해, 뒤처져 있으면
              POST http://127.0.0.1:47391/win/update 로 런처도 백그라운드로 올립니다(화면은 그대로).
            · 새 런처가 있으면 위젯이 스스로 갈아타며 계산기 창도 이어집니다.
            · 폰·다른 PC·옛 런처에서는 조용히 넘어갑니다(화면 움직임에 영향 없음) — 그래서 3초만 기다립니다.
            · 무한 반복 방지: hud.js 쪽에서 세션 1회 · 10분 쿨다운 가드를 둠. */
      try{
        if(window.__hudBar && window.__hudBar.autoUpdate){
          await waitFor(window.__hudBar.autoUpdate('reload'), 3000);
        } else {
          fetch('http://127.0.0.1:47391/win/update', {
            method: 'POST', cache: 'no-store', body: '{}',
            headers: (window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' }) : { 'Content-Type': 'application/json' })
          }).catch(function(){ return null; });
        }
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

/* mini:start ══════════ 미니창 — 360×560 ⇄ 마지막 큰 창 (v104 · 모드별 위치·크기 기억) ══════════ */
(function(){
  const MINI_W = 360, MINI_H = 560;      // 미니 크기
  /* v2.2.20 — '미니 크기' 판정을 다시 손봤습니다(승규 님 제보: 미니창에서 [원래크기]를 눌러도
     큰 창으로 돌아온 뒤 버튼이 계속 [원래크기]로 남아 다시 줄일 수 없었습니다).
     · 미니창은 360px 이라 440 이면 넉넉합니다. 예전 520 은 Windows 배율(125%)에서
       큰 창(640px 물리 ÷ 1.25 = 512px)을 아직 '미니'로 오해하는 폭이었습니다.
     · 창 테두리·DPI 오차를 빼려고 바깥 폭(outerWidth)보다 안쪽 폭(innerWidth)을 먼저 봅니다. */
  const MINI_MAX_W = 440;                // 이 폭 이하면 '미니 크기'로 봅니다
  const FULL_MIN_W = 640, FULL_MIN_H = 480;   // 이보다 작은 '큰 창'은 기억하지 않습니다
  const BACK_W = 860, BACK_H = 760;      // v104 — 런처 기본 창과 같은 크기(기억한 값이 없을 때)
  /* v104 — PC 위젯(런처)이 켜져 있으면 창 이동·크기는 런처가 합니다.
     런처는 일반창(winpos-full.txt)과 미니창(winpos-mini.txt)의 위치·크기를 따로 기억하고,
     전환할 때마다 그 모드의 마지막 자리로 MoveWindow 합니다. 브라우저(폰·파일)에서는
     아래 resizeTo 로 대신하고, 기억은 localStorage 에 남깁니다. */
  const WIN_BRIDGE = 'http://127.0.0.1:47391/win/mode';
  const POS_KEY = 'sangteol.winPos.v104';
  const miniBtn = document.getElementById('miniBtn');
  const toastEl = document.getElementById('toast');
  if(!miniBtn) return;

  let busy = false;

  function toast(msg, ms){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(window.__miniToastTimer);
    window.__miniToastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 2400);
  }
  function setLabel(txt){
    const el = miniBtn.querySelector('.lbl-mini');
    if(el) el.textContent = txt;
    else miniBtn.lastChild.textContent = ' ' + txt;
    miniBtn.setAttribute('aria-label', txt === '원래크기' ? '원래 크기로 되돌리기' : '미니 크기로 줄이기');
    /* v161 — 머리 툴팁(data-tip)도 버튼 글씨와 같이 바뀝니다 */
    miniBtn.setAttribute('data-tip', txt === '원래크기' ? '원래 크기로 되돌리기' : '미니창으로 줄이기');
  }
  function isMini(){
    /* v2.2.20 — 안쪽 폭(innerWidth)이 있으면 그것만 믿습니다. outerWidth 는 창 테두리·화면 배율이
       더해져 미니창(360×560)도 400 안팎으로 보이고, 반대로 큰 창이 작게 보이기도 했습니다. */
    const iw = window.innerWidth || 0;
    if(iw > 0) return iw <= MINI_MAX_W;
    const ow = window.outerWidth || 0;
    return ow > 0 && ow <= MINI_MAX_W;
  }
  /* v2.2.20 — 런처가 방금 모드를 바꿔 놓았는데 창 폭이 아직 그대로 보고되는 동안(배율·테두리·
     MoveWindow 직후) resize 이벤트가 라벨을 반대로 되돌려 버리지 않게 잠깐 붙잡습니다.
     · '큰 창'으로 바꾼 직후 → [미니창] 유지 · '미니창'으로 바꾼 직후 → [원래크기] 유지 */
  let fullAt = 0, miniAt = 0;
  const FULL_HOLD_MS = 2500;
  function syncLabel(){
    const iw = window.innerWidth || 0;
    if(fullAt && Date.now() - fullAt < FULL_HOLD_MS){
      if(iw > MINI_MAX_W) fullAt = 0;        // 실제로 큰 창이 됐으면 잠금 해제
      else { setLabel('미니창'); return; }     // 아직 좁게 보고돼도 방금 큰 창으로 바꿨음
    }
    if(miniAt && Date.now() - miniAt < FULL_HOLD_MS){
      if(iw > 0 && iw <= MINI_MAX_W) miniAt = 0;   // 실제로 미니창이 됐으면 잠금 해제
      else { setLabel('원래크기'); return; }
    }
    setLabel(isMini() ? '원래크기' : '미니창');
  }
  window.addEventListener('resize', () => { if(!busy) syncLabel(); });

  /* ── 브라우저용: 모드별 위치·크기 기억 ── */
  function readPos(){
    try{ return JSON.parse(localStorage.getItem(POS_KEY) || '{}') || {}; }catch(e){ return {}; }
  }
  function writePos(o){
    try{ localStorage.setItem(POS_KEY, JSON.stringify(o)); }catch(e){}
  }
  function currentRect(){
    return {
      w: window.outerWidth || 0,
      h: window.outerHeight || 0,
      x: (typeof window.screenX === 'number') ? window.screenX : 0,
      y: (typeof window.screenY === 'number') ? window.screenY : 0
    };
  }
  /* 화면 밖으로 나가지 않게 당깁니다 */
  function clampRect(r, minW, minH){
    const aw = (screen.availWidth || screen.width || 1280);
    const ah = (screen.availHeight || screen.height || 800);
    let w = Math.max(minW, Math.min(Math.round(r.w || minW), aw));
    let h = Math.max(minH, Math.min(Math.round(r.h || minH), ah));
    let x = Math.round(isFinite(r.x) ? r.x : (aw - w) / 2);
    let y = Math.round(isFinite(r.y) ? r.y : (ah - h) / 2);
    x = Math.max(0, Math.min(x, aw - w));
    y = Math.max(0, Math.min(y, ah - h));
    return { w: w, h: h, x: x, y: y };
  }
  /* 지금 모드의 자리를 저장하고, 반대 모드의 마지막 자리를 돌려줍니다.
     v2.2.20 — '큰 창'은 640×480 이상일 때만 기억합니다. 배율·테두리 때문에 큰 창이 작게
     저장되거나, 런처가 최대화를 풀면서 줄어든 크기가 큰 창 자리로 덮이던 것을 막습니다. */
  function rememberAndPick(target){
    const box = readPos();
    const cur = currentRect();
    if(cur.w > 0 && cur.h > 0){
      if(isMini()) box.mini = cur;
      else if(cur.w >= FULL_MIN_W && cur.h >= FULL_MIN_H) box.full = cur;
    }
    let saved = box[target] || null;
    /* 불러온 '큰 창' 자리가 미니창 수준이면 버리고 기본 큰 창 크기로 */
    if(target === 'full' && saved && !(saved.w >= FULL_MIN_W && saved.h >= FULL_MIN_H)) saved = null;
    writePos(box);
    return saved;
  }

  /* ── 런처에 모드 전환 요청 ── */
  function askLauncher(mode){
    return new Promise(resolve => {
      if(!window.fetch || !window.JSON){ resolve(null); return; }
      let ctrl = null;
      try{ if(window.AbortController) ctrl = new AbortController(); }catch(e){ ctrl = null; }
      const timer = ctrl ? setTimeout(() => { try{ ctrl.abort(); }catch(e){} }, 1600) : null;
      const opt = {
        method: 'POST',
        headers: window.bridgeHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ mode: mode })
      };
      if(ctrl) opt.signal = ctrl.signal;
      fetch(WIN_BRIDGE, opt)
        .then(res => {
          if(timer) clearTimeout(timer);
          if(!res || !res.ok) return null;
          return res.json();
        })
        .then(j => {
          if(j && j.ok){ resolve(j); return; }
          resolve(null);
        })
        .catch(() => {
          if(timer) clearTimeout(timer);
          resolve(null);
        });
    });
  }

  /* 새 창을 띄운 뒤 이 창은 닫습니다 — 창이 두 개로 남지 않도록
     (브라우자가 닫기를 막는 탭은 이 창이 그대로 남으므로, 다시 볼 때 한 줄 안내) */
  function closeSelf(msg){
    try{ window.open('', '_self'); window.close(); }catch(e){}
    if(!msg) return;
    const show = () => {
      if(document.hidden) return false;
      toast(msg, 5000);
      document.removeEventListener('visibilitychange', show);
      return true;
    };
    setTimeout(() => { if(!show()) document.addEventListener('visibilitychange', show); }, 700);
  }

  /* 지금 주소에 캐시 무효화용 v 값만 붙여 새 창 주소를 만듭니다 */
  function popupUrl(){
    let url = location.href;
    try{
      const u = new URL(location.href);
      u.searchParams.set('v', String(Date.now()));
      /* v122 — 새 창도 같은 브릿지 토큰을 들고 열리도록 토큰을 함께 붙입니다 */
      if(window.BRIDGE_TOKEN) u.searchParams.set('bt', window.BRIDGE_TOKEN);
      url = u.toString();
    }catch(e){}
    return url;
  }

  /* 브라우저가 크기 변경을 막는 일반 탭에서는 새 창을 엽니다 */
  function openPopup(w, h, at, blockedMsg){
    const x = at ? at.x : Math.max(0, Math.round(((screen.availWidth || w) - w) / 2));
    const y = at ? at.y : Math.max(0, Math.round(((screen.availHeight || h) - h) / 2));
    const pop = window.open(popupUrl(), 'sangrokCalcMini',
      'popup=yes,width=' + w + ',height=' + h + ',left=' + x + ',top=' + y + ',resizable=yes,scrollbars=yes');
    if(pop && !pop.closed){
      try{ pop.focus(); }catch(e){}
      /* 새 창이 떴으니 기존 창은 닫기 — 같은 창(이름 재사용)이면 닫지 않습니다 */
      if(pop !== window) closeSelf('새 창으로 열었습니다 · 이 창은 닫아 주세요');
    } else {
      toast(blockedMsg, 3400);
    }
  }

  /* ── 브라우저(런처 없음) 방식: resizeTo → 막히면 새 창 ── */
  function localSwitch(target){
    const saved = rememberAndPick(target);
    const at = clampRect(saved || (target === 'mini'
      ? { w: MINI_W, h: MINI_H }
      : { w: BACK_W, h: BACK_H }), target === 'mini' ? MINI_W : 640, target === 'mini' ? MINI_H : 480);
    busy = true;
    try{ window.moveTo(at.x, at.y); }catch(err){}
    try{ window.resizeTo(at.w, at.h); }catch(err){}
    setTimeout(() => {
      busy = false;
      const nowMini = isMini();
      syncLabel();
      if((target === 'mini') === nowMini) return;         // 원하는 모드로 바뀌었으면 끝
      /* 크기 변경이 막힌 탭 → 새 창을 열고 기존 창은 닫습니다 */
      openPopup(at.w, at.h, at, '팝업이 막혔습니다 · 주소창 오른쪽 팝업 허용을 눌러 주세요');
    }, 160);
  }

  miniBtn.addEventListener('click', e => {
    e.preventDefault();
    if(busy) return;
    const target = isMini() ? 'full' : 'mini';
    busy = true;
    askLauncher(target).then(j => {
      if(j){
        /* 런처가 방금 그 모드의 마지막 자리로 옮겼습니다 */
        /* v2.2.20 — 옮겨진 모드의 라벨을 바로 반영합니다. '큰 창'으로 바꿨는데
           잠시 뒤 syncLabel 이 폭만 보고 [원래크기]로 되돌려 다시 못 줄이던 문제(승규 님 제보). */
        setLabel(target === 'mini' ? '원래크기' : '미니창');
        fullAt = (target === 'full') ? Date.now() : 0;
        miniAt = (target === 'mini') ? Date.now() : 0;
        setTimeout(() => { busy = false; syncLabel(); }, 320);
        toast(target === 'mini'
          ? '미니창 · 마지막 미니 위치로'
          : '큰 창 · 마지막 창 위치로', 1600);
        return;
      }
      busy = false;
      localSwitch(target);
    });
  });

  /* 작은 창으로 열려 있으면 처음부터 '원래크기'로 */
  syncLabel();

  /* v2234 — 다른 모듈(js/hud.js)도 같은 기준으로 '지금 미니창인가'를 알 수 있게 문을 열어 둡니다.
     · 슬림바([▬])는 미니창에서 켜면 [⤢ 원복] 때 '미니창'으로 돌아와야 합니다 —
       그 판단을 두 파일이 다르게 하지 않도록 여기 한 곳(isMini)을 그대로 씁니다. */
  window.__winMode = { isMini: isMini, label: syncLabel };
})();
/* mini:end */

