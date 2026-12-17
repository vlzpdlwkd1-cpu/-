/* ══════════════════ v2233 · 초슬림 한 줄 HUD 바 ══════════════════
   머리의 [▬ 슬림바] 로 켭니다. 켜지면 body.hud-on 이 붙고, .shell 안의 화면(머리·탭·본문)은
   잠시 숨긴 채 700×36 짜리 한 줄 바(#hudBar)만 남습니다 — eZone 메뉴를 가리지 않는 크기입니다.

   · PC 위젯(런처 v103)에서는 위젯 창 자체도 '안쪽 화면'이 700×36 이 되게 줄어듭니다
     (POST http://127.0.0.1:47391/win/mode {mode:'hud'}). 브라우저에서는 창 크기는 그대로 두고
     화면 안에 한 줄 바만 뜹니다.
   · 되돌리기 세 가지 — [⤢ 원복] · 바 빈 곳 더블클릭 · Esc. 셋 다 즉시 원래 화면으로 돌아갑니다.
   · 바의 [⚡ 퀵뷰] · [🔍 검색] · [📝 메모] 는 먼저 원복(창 크기까지 복원)한 뒤 그 기능을 엽니다.
   · 2분할이 켜져 있어도 그 상태는 건드리지 않습니다 — 원복하면 보던 그대로(1단/2분할) 돌아옵니다.
   · 켜짐 상태는 저장하지 않습니다(위젯을 껐다 켜면 언제나 평소 화면으로 시작).
*/
(function(){
  var bar = document.getElementById('hudBar');
  var toggle = document.getElementById('hudToggle');
  if(!bar || !toggle) return;

  var MIN_W = 500;                       /* 이 폭부터 씁니다(터바 CSS 의 숨김 기준과 같음) */
  var MODE_URL = 'http://127.0.0.1:47391/win/mode';
  var DL_KEY = 'sangteol.home.deadline';  /* 홈 발송 마감 띠와 같은 저장값(없으면 14:00) */
  var MEMO_KEY = 'sangteol.memo.v1';      /* 00 메모장과 같은 저장값 */
  var MINI_MAX_W = 440;                   /* 이보다 좁았으면 원복도 미니창으로 */

  var on = false, prevMode = 'full', tick = 0, busy = false;

  var elDlTx = document.getElementById('hbDlTx');
  var elLeft = document.getElementById('hbDlLeft');
  var elMemoN = document.getElementById('hbMemoN');
  var elMemoLb = document.getElementById('hbMemoLb');
  var btnRestore = document.getElementById('hbRestore');

  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function fits(){ return (window.innerWidth || 0) >= MIN_W; }
  function isOn(){ return document.body.classList.contains('hud-on'); }

  /* ── 발송 마감 — 홈 카드와 같은 규칙(주말은 발송 없음 · 14:00 기본) ── */
  function dlHM(){
    var s = '';
    try{ s = String(localStorage.getItem(DL_KEY) || ''); }catch(e){}
    var m = /^(\d{1,2}):(\d{2})$/.exec(s);
    return m ? { h: Math.min(23, +m[1]), m: Math.min(59, +m[2]) } : { h: 14, m: 0 };
  }
  function paintDl(){
    var now = new Date(), hm = dlHM();
    var shut = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hm.h, hm.m, 0);
    var wd = now.getDay(), off = (wd === 0 || wd === 6);
    var left = Math.round((shut - now) / 60000);
    var lh = Math.floor(left / 60), lm = left % 60;
    var leftTxt = lh > 0 ? lh + '시간 ' + (lm ? lm + '분 ' : '') : lm + '분 ';
    var tx, cls;
    if(off){ tx = '주말 · 발송 없음'; cls = 'calm'; }
    else if(left <= 0){ tx = '마감 완료'; cls = 'calm'; }
    else { tx = leftTxt + '남음'; cls = left <= 120 ? 'hot' : 'calm'; }
    if(elDlTx) elDlTx.textContent = '발송 마감 ' + pad2(hm.h) + ':' + pad2(hm.m);
    if(elLeft){ elLeft.textContent = tx; elLeft.className = 'hb-left ' + cls; }
    return (off ? '오늘은 발송 없는 날' : '발송 마감 ' + pad2(hm.h) + ':' + pad2(hm.m)) + ' · ' + tx;
  }

  /* ── 메모 수 — 고정(📌) 메모가 있으면 그 수, 없으면 전체 메모 수 ── */
  function memoInfo(){
    var notes = [];
    try{
      var d = JSON.parse(localStorage.getItem(MEMO_KEY) || 'null');
      if(d && d.notes && d.notes.length) notes = d.notes;
    }catch(e){}
    var pin = 0, i;
    for(i = 0; i < notes.length; i++){ if(notes[i] && notes[i].pin) pin++; }
    return { total: notes.length, pin: pin, n: pin || notes.length, pinned: pin > 0 };
  }
  function paintMemo(){
    var m = memoInfo();
    if(elMemoN) elMemoN.textContent = String(m.n);
    if(elMemoLb) elMemoLb.textContent = m.pinned ? '고정' : '메모';
    return (m.pinned ? '고정 메모 ' + m.n + '건' : '메모 ' + m.n + '건') +
      (m.pinned && m.total > m.pin ? ' (전체 ' + m.total + '건)' : '');
  }

  function paint(){
    var d = paintDl(), m = paintMemo();
    bar.setAttribute('aria-label', '똑똑수첩 초슬림 한 줄 바 · ' + d + ' · ' + m);
    bar.setAttribute('aria-hidden', isOn() ? 'false' : 'true');
  }

  function stopTick(){ if(tick){ clearInterval(tick); tick = 0; } }
  function startTick(){ stopTick(); tick = setInterval(paintDl, 20000); }

  /* ── 런처에 창 모드 전환 요청(hud → 창 안쪽 700×36 / full·mini → 원래대로) ── */
  function askLauncher(mode){
    return new Promise(function(resolve){
      if(!window.fetch){ resolve(null); return; }
      var ctrl = null;
      try{ if(window.AbortController) ctrl = new AbortController(); }catch(e){ ctrl = null; }
      var timer = ctrl ? setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 1800) : null;
      var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                     : { 'Content-Type': 'application/json' };
      var opt = { method: 'POST', headers: hdr, body: JSON.stringify({ mode: mode }) };
      if(ctrl) opt.signal = ctrl.signal;
      fetch(MODE_URL, opt)
        .then(function(res){ if(timer) clearTimeout(timer); return (res && res.ok) ? res.json() : null; })
        .then(function(j){ resolve((j && j.ok) ? j : null); })
        .catch(function(){ if(timer) clearTimeout(timer); resolve(null); });
    });
  }

  /* ── 켜기 ── */
  function enter(){
    if(busy || on || !fits()) return;
    busy = true;
    on = true;
    prevMode = (window.innerWidth || 0) <= MINI_MAX_W ? 'mini' : 'full';
    document.body.classList.add('hud-on');
    toggle.classList.add('on');
    toggle.setAttribute('aria-pressed', 'true');
    paint();
    startTick();
    if(btnRestore){ try{ btnRestore.focus({ preventScroll: true }); }catch(e){} }
    askLauncher('hud').then(function(){ busy = false; });
    setTimeout(function(){ busy = false; }, 400);
  }

  /* ── 원복 — then 이 있으면 창이 원래 크기로 돌아온 뒤 그 기능을 엽니다 ── */
  function exit(then){
    if(!on){
      if(then){ try{ then(); }catch(e){} }
      return;
    }
    on = false;
    document.body.classList.remove('hud-on');
    toggle.classList.remove('on');
    toggle.setAttribute('aria-pressed', 'false');
    stopTick();
    bar.setAttribute('aria-hidden', 'true');
    var next = then || null;
    askLauncher(prevMode).then(function(j){
      if(!next) return;
      if(j) setTimeout(next, 340);     /* 창이 줄었다 돌아오는 동안 기다렸다가 엽니다 */
      else next();
    });
  }

  /* ── 바 안의 기능 단추 — 먼저 원복, 그다음 기능 ── */
  function restoreThen(fn){
    exit(function(){
      try{ fn(); }catch(e){}
    });
  }
  function byId(id){ return document.getElementById(id); }

  var qv = byId('hbQv');
  if(qv) qv.addEventListener('click', function(){
    restoreThen(function(){ var b = byId('qvTopBtn'); if(b) b.click(); });
  });
  var gs = byId('hbGs');
  if(gs) gs.addEventListener('click', function(){
    restoreThen(function(){ var b = byId('gsBtn'); if(b) b.click(); });
  });
  var mb = byId('hbMemoBtn');
  if(mb) mb.addEventListener('click', function(){
    restoreThen(function(){
      if(typeof window.goTab === 'function' && window.goTab('memo')) return;
      var t = document.querySelector('.tab[data-tab="memo"]');
      if(t) t.click();
    });
  });
  var memoBox = byId('hbMemo');
  if(memoBox) memoBox.addEventListener('click', function(){
    restoreThen(function(){ var t = document.querySelector('.tab[data-tab="memo"]'); if(t) t.click(); });
  });
  if(btnRestore) btnRestore.addEventListener('click', function(){ exit(); });

  /* ── 빈 곳 더블클릭 = 원복 ── */
  bar.addEventListener('dblclick', function(e){
    if(!isOn()) return;
    var t = e.target;
    if(t && t.closest && t.closest('button')) return;   /* 단추 위 더블클릭은 그 단추 몫 */
    exit();
  });

  /* ── Esc = 원복 ──
     · window 의 캡처 단계에 둡니다. 화면 잠금(invite-gate)처럼 다른 코드가
       window 캡처에서 stopPropagation 으로 키를 막아도 같은 노드의 이 감시는 그대로 돌니다. */
  window.addEventListener('keydown', function(e){
    if(!isOn()) return;
    if(e.key === 'Escape' || e.key === 'Esc'){
      e.preventDefault();
      e.stopPropagation();
      exit();
    }
  }, true);

  toggle.addEventListener('click', function(e){
    e.preventDefault();
    if(on) exit(); else enter();
  });

  /* 머리 단추는 500px 미만에서 CSS 가 숨깁니다 — 창 폭이 줄어들면 켜 둔 바도 원복합니다 */
  var rzT = 0;
  window.addEventListener('resize', function(){
    clearTimeout(rzT);
    rzT = setTimeout(function(){ if(on && !fits()) exit(); }, 200);
  });

  /* 메모·발송 마감이 다른 창에서 바뀌면 바의 숫자도 같이 */
  window.addEventListener('storage', function(e){
    if(!on) return;
    if(!e || !e.key || e.key === MEMO_KEY || e.key === DL_KEY) paint();
  });

  /* 확인·검증용 (Playwright) · 다른 화면에서 부를 수 있게 */
  window.__hudBar = {
    state: function(){ return { on: isOn(), fits: fits(), prev: prevMode, w: Math.round(bar.getBoundingClientRect().width), h: Math.round(bar.getBoundingClientRect().height) }; },
    enter: enter,
    exit: exit,
    paint: paint
  };

  paint();
})();
