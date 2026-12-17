/* ══════════════════ v2234 · 초슬림 한 줄 HUD 바 + 슬림바 커스텀 ══════════════════
   머리의 [▬ 슬림바] 로 켭니다. 켜지면 body.hud-on 이 붙고, .shell 안의 화면(머리·탭·본문)은
   잠시 숨긴 채 한 줄 바(#hudBar)만 남습니다 — eZone 메뉴를 가리지 않는 높이(36px)입니다.

   · PC 위젯(런처 v104)에서는 위젯 창 자체도 '안쪽 화면'이 설정한 폭(520~900, 기본 700)×36 이 되게
     줄어듭니다 (POST http://127.0.0.1:47391/win/mode {mode:'hud', width:N}).
     브라우저에서는 창 크기는 그대로 두고 화면 안에 한 줄 바만 뜹니다.
   · 되돌리기 세 가지 — [⤢ 원복] · 바 빈 곳 더블클릭 · Esc. 셋 다 즉시 원래 화면으로 돌아갑니다.
   · 바의 바로가기 단추는 먼저 원복(창 크기까지 복원)한 뒤 그 기능을 엽니다.
   · 2분할이 켜져 있어도 그 상태는 건드리지 않습니다 — 원복하면 보던 그대로(1단/2분할) 돌아옵니다.
   · 켜짐 상태 자체는 저장하지 않습니다(위젯을 껐다 켜면 언제나 평소 화면으로 시작).
     다만 설정에서 「처음부터 슬림바로 시작」을 켜 두면 앱이 뜨자마자 이 바가 됩니다.

   ── v2234 슬림바 커스텀 (바 오른쪽 [⚙] · localStorage 'sangrokHudConfig')
     ① 표시할 정보: 📦 발송 마감 · 📌 메모 수 (각각 켜고 끄기)
     ② 바로가기 단추: 열 가지 중 원하는 것만, 원하는 순서로 (기본 ⚡퀵뷰 · 🔍검색 · 📝메모)
     ③ 가로 폭: 520~900px (기본 700) — 웹 바와 PC 위젯 창 폭에 함께 반영
     ④ 처음부터 슬림바로 시작 (기본 꺼짐)
   · 값은 이 기기의 localStorage 에만 남습니다(서버로 보내지 않음).
   · PC 위젯 없이(폰·브라우저)에서도 그대로 동작합니다 — 창 크기만 그대로일 뿐입니다.
*/
(function(){
  var bar = document.getElementById('hudBar');
  var toggle = document.getElementById('hudToggle');
  if(!bar || !toggle) return;

  var MODE_URL = 'http://127.0.0.1:47391/win/mode';
  var DL_KEY = 'sangteol.home.deadline';  /* 홈 발송 마감 띠와 같은 저장값(없으면 14:00) */
  var MEMO_KEY = 'sangteol.memo.v1';      /* 00 메모장과 같은 저장값 */
  var CFG_KEY = 'sangrokHudConfig';       /* v2234 — 슬림바 커스텀 값 */
  var MINI_MAX_W = 440;                   /* 이보다 좁았으면 원복도 미니창으로 */
  var W_MIN = 520, W_MAX = 900, W_DEF = 700;   /* 바 가로 폭 범위(런처와 같은 값) */

  /* ── 바로가기 정의 (바에 쓰는 짧은 이름 / 설정 창에 쓰는 이름) ── */
  var BTNS = [
    { id: 'qv',       em: '⚡',  tx: '퀵뷰',   name: '⚡ 퀵뷰' },
    { id: 'gs',       em: '🔍',  tx: '검색',   name: '🔍 검색' },
    { id: 'memo',     em: '📝',  tx: '메모',   name: '📝 00 메모장' },
    { id: 'calc',     em: '🧮',  tx: '계산기', name: '🧮 01 계산기' },
    { id: 'timer',    em: '⏱️',  tx: '타이머', name: '⏱️ 01 타이머' },
    { id: 'repair',   em: '💰',  tx: '수리비', name: '💰 02 예상수리비' },
    { id: 'sch',      em: '📅',  tx: '발송',   name: '📅 03 발송 스케줄' },
    { id: 'info',     em: 'ℹ️',  tx: '정보',   name: 'ℹ️ 04 유용한 정보' },
    { id: 'park',     em: '🅿️',  tx: '주차',   name: '🅿️ 06 주차할인' },
    { id: 'usimcode', em: '📱',  tx: '유심',   name: '📱 09 유심 각인' }
  ];
  var BTN_BY = {};
  var DEF = { showDl: false, showMemo: false, btns: ['qv', 'gs', 'memo'], width: W_DEF, start: false };
  /* 단추 id — data-hb 값과 마크업 id 의 짝 (BTN_BY 는 설정을 읽기 전에 먼저 채웁니다) */
  var DOM_ID = {
    qv: 'hbQv', gs: 'hbGs', memo: 'hbMemoBtn', calc: 'hbCalc', timer: 'hbTimer',
    repair: 'hbRepair', sch: 'hbSch', info: 'hbInfo', park: 'hbPark', usimcode: 'hbUsim'
  };
  (function(){ for(var bi = 0; bi < BTNS.length; bi++) BTN_BY[BTNS[bi].id] = BTNS[bi]; })();

  var elDlTx = document.getElementById('hbDlTx');
  var elLeft = document.getElementById('hbDlLeft');
  var elMemoN = document.getElementById('hbMemoN');
  var elMemoLb = document.getElementById('hbMemoLb');
  var btnRestore = document.getElementById('hbRestore');
  var elDl = document.getElementById('hbDl');
  var elMemo = document.getElementById('hbMemo');
  var elSepA = document.getElementById('hbSepA');
  var elSepB = document.getElementById('hbSepB');
  var elBtns = document.getElementById('hbBtns');

  var on = false, prevMode = 'full', tick = 0, busy = false, rzT = 0;
  /* v2234 — tempOn: 바로가기·검색으로 '잠깐 펼친' 상태. Esc · [← 슬림바]면 이 바 자리로 돌아옵니다. */
  var tempOn = false;
  var CFG = readCfg();

  /* ══════════ 설정 읽기·쓰기 ══════════ */
  function num(v, lo, hi){
    v = parseInt(v, 10);
    if(!isFinite(v)) return NaN;
    return Math.max(lo, Math.min(hi, v));
  }
  function normCfg(o){
    o = (o && typeof o === 'object') ? o : {};
    var c = {
      showDl: o.showDl === true,
      showMemo: o.showMemo === true,
      btns: [],
      width: num(o.width, W_MIN, W_MAX),
      start: !!o.start
    };
    if(!isFinite(c.width)) c.width = W_DEF;
    var arr = (Object.prototype.toString.call(o.btns) === '[object Array]') ? o.btns : null;
    var seen = {};
    if(arr){
      for(var i = 0; i < arr.length; i++){
        var id = String(arr[i] || '');
        if(BTN_BY[id] && !seen[id]){ seen[id] = 1; c.btns.push(id); }
      }
    } else {
      c.btns = DEF.btns.slice();
    }
    return c;
  }
  function readCfg(){
    var raw = null;
    try{ raw = JSON.parse(localStorage.getItem(CFG_KEY) || 'null'); }catch(e){ raw = null; }
    return normCfg(raw);
  }
  function saveCfg(){
    try{ localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); }catch(e){}
    return CFG;
  }

  /* ══════════ 바 모양 반영 ══════════ */
  function applyCfg(){
    try{ bar.style.maxWidth = CFG.width + 'px'; }catch(e){}
    if(elDl) elDl.hidden = !CFG.showDl;
    if(elSepA) elSepA.hidden = !CFG.showDl;
    if(elMemo) elMemo.hidden = !CFG.showMemo;
    if(elSepB) elSepB.hidden = !CFG.showMemo;
    var i, b, ix;
    for(i = 0; i < BTNS.length; i++){
      b = BTNS[i].el || byId(DOM_ID[BTNS[i].id]);
      if(!b) continue;
      ix = CFG.btns.indexOf(BTNS[i].id);
      b.hidden = (ix < 0);
      try{ b.style.order = (ix < 0) ? '' : String(ix); }catch(e){}
    }
    layout();
  }

  /* 바 폭이 좁으면 이름표를 접습니다(아이콘만) — 브라우저에서 바만 좁을 때도 같게 */
  function layout(){
    if(!bar.classList) return;
    bar.classList.remove('hb-compact');
    bar.classList.remove('hb-narrow');
    var w = isOn() ? Math.round(bar.getBoundingClientRect().width || 0) : CFG.width;
    if(!w || w < 680) bar.classList.add('hb-compact');
    if(!w || w < 560) bar.classList.add('hb-narrow');
    /* 실제로 넘치면 더 접습니다 — [⚙]·[⤢ 원복]은 언제나 보이게 */
    if(isOn()){
      var bw = bar.clientWidth || 0;
      if(bw && bar.scrollWidth > bw + 1){
        bar.classList.add('hb-compact');
        if(bar.scrollWidth > bw + 1) bar.classList.add('hb-narrow');
      }
    }
  }

  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function isOn(){ return document.body.classList.contains('hud-on'); }

  /* 지금 창이 미니창인가 — util.js 의 [미니창] 상태를 먼저 믿고, 없으면 창 폭으로 판단 */
  function isMiniNow(){
    if(window.__winMode && typeof window.__winMode.isMini === 'function'){
      try{ return !!window.__winMode.isMini(); }catch(e){}
    }
    var lb = document.querySelector('#miniBtn .lbl-mini');
    if(lb && String(lb.textContent || '').indexOf('원래크기') >= 0) return true;
    var iw = window.innerWidth || 0;
    return iw > 0 && iw <= MINI_MAX_W;
  }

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
    var parts = [];
    if(CFG.showDl) parts.push(paintDl());
    if(CFG.showMemo) parts.push(paintMemo());
    bar.setAttribute('aria-label', '똑똑수첩 초슬림 한 줄 바' + (parts.length ? ' · ' + parts.join(' · ') : ''));
    bar.setAttribute('aria-hidden', isOn() ? 'false' : 'true');
    layout();
  }

  function stopTick(){ if(tick){ clearInterval(tick); tick = 0; } }
  function startTick(){ stopTick(); tick = setInterval(paintDl, 20000); }

  /* ── 런처에 창 모드 전환 요청(hud → 창 안쪽 설정 폭×36 / full·mini → 원래대로) ── */
  function askLauncher(mode){
    return new Promise(function(resolve){
      if(!window.fetch){ resolve(null); return; }
      var ctrl = null;
      try{ if(window.AbortController) ctrl = new AbortController(); }catch(e){ ctrl = null; }
      var timer = ctrl ? setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 1800) : null;
      var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                     : { 'Content-Type': 'application/json' };
      var body = { mode: mode };
      if(mode === 'hud') body.width = CFG.width;   /* v2234 — 설정한 가로 폭까지 함께 */
      var opt = { method: 'POST', headers: hdr, body: JSON.stringify(body) };
      if(ctrl) opt.signal = ctrl.signal;
      fetch(MODE_URL, opt)
        .then(function(res){ if(timer) clearTimeout(timer); return (res && res.ok) ? res.json() : null; })
        .then(function(j){ resolve((j && j.ok) ? j : null); })
        .catch(function(){ if(timer) clearTimeout(timer); resolve(null); });
    });
  }

  /* ── 켜기 ── */
  function enter(){
    if(busy || on) return;
    busy = true;
    on = true;
    tempOn = false;
    document.body.classList.remove('hud-temp');
    prevMode = isMiniNow() ? 'mini' : 'full';
    document.body.classList.add('hud-on');
    toggle.classList.add('on');
    toggle.setAttribute('aria-pressed', 'true');
    applyCfg();
    paint();
    startTick();
    if(btnRestore){ try{ btnRestore.focus({ preventScroll: true }); }catch(e){} }
    askLauncher('hud').then(function(){ busy = false; layout(); });
    setTimeout(function(){ busy = false; }, 400);
  }

  /* ── 바 화면만 닫기(창은 지정한 모드로 되돌림) — 영구 원복·잠깐 펼침·[미니]가 같은 길을 씀 ── */
  function leaveBar(then, mode){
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
    var target = mode || prevMode;
    askLauncher(target).then(function(j){
      if(!next) return;
      if(j) setTimeout(next, 340);     /* 창이 줄었다 돌아오는 동안 기다렸다가 엽니다 */
      else next();
    });
  }

  /* ── 영구 원복 — [⤢ 원복] · 바에서 Esc · 머리 [▬ 슬림바] 다시 누르기 ── */
  function exit(){
    if(tempOn){ tempOn = false; document.body.classList.remove('hud-temp'); }
    leaveBar(null, prevMode);
  }

  /* ── v2234 — [미니]: 바를 닫고 미니창(360×560)으로 바로 ── */
  function exitToMini(){
    if(tempOn){ tempOn = false; document.body.classList.remove('hud-temp'); }
    leaveBar(null, 'mini');
  }

  /* ── 잠깐 펼치기 — 바로가기·인라인 검색. 창만 펼치고, Esc/[← 슬림바]면 이 바 자리로 돌아옴 ── */
  function tempGo(fn){
    if(!on){ try{ fn(); }catch(e){} return; }
    tempOn = true;
    document.body.classList.add('hud-temp');
    leaveBar(function(){ try{ fn(); }catch(e){} });
  }

  /* ── 본인이 꾸민 바로 그 자리(폭·위치)로 복귀 ── */
  function backToBar(){
    if(!tempOn) return false;
    tempOn = false;
    document.body.classList.remove('hud-temp');
    setTimeout(function(){ enter(); }, 80);
    return true;
  }

  function byId(id){ return document.getElementById(id); }
  function clickSel(sel){
    var el = document.querySelector(sel);
    if(el){ try{ el.click(); }catch(e){} return !!el; }
    return false;
  }
  function goTab(id, sel){
    if(typeof window.goTab === 'function'){
      try{ if(window.goTab(id)) return true; }catch(e){}
    }
    return clickSel(sel || ('.tab[data-tab="' + id + '"]'));
  }

  /* 바로가기별 동작 — 전부 '잠깐 펼친 뒤' 실행됩니다(끝나면 Esc 로 바 복귀) */
  var GO = {
    qv:       function(){ var b = byId('qvTopBtn'); if(b) b.click(); },
    gs:       function(){ openGs(''); },
    memo:     function(){ goTab('memo'); },
    calc:     function(){ goTab('calc'); },
    timer:    function(){ goTab('calc'); setTimeout(function(){ clickSel('.ctab[data-csub=timer]'); }, 70); },
    repair:   function(){ goTab('repair'); },
    sch:      function(){ goTab('sch'); },
    info:     function(){ goTab('info'); },
    park:     function(){ goTab('park'); },
    usimcode: function(){ goTab('usimcode'); }
  };
  function wireBtn(id, fn){
    var b = byId(id);
    if(b) b.addEventListener('click', function(e){ e.preventDefault(); tempGo(fn); });
  }

  /* ══════════════════ v2234 · 인라인 바로 찾기 ══════════════════
     모델명(s928 · SM-S928N · 플립6) → 02 예상수리비에서 그 기종을 올립니다.
     유심 4글자 각인(FGCA · SIJH · F731) → 09 유심 각인에서 바꿔 결과를 보여 줍니다.
     그 밖의 말 → 기존 Ctrl+K 통합검색을 그 검색어로 엽니다. */
  function usimCodeOf(q){
    var raw = String(q || '').trim();
    var up = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if(up.length !== 4) return '';
    if(/[A-J]/.test(up.slice(1))) return up;                 /* FGCA · SIJH — 뒤에 각인 글자가 있음 */
    if(raw === raw.toUpperCase() && /^[A-Z]/.test(raw)) return up;   /* F731 — 대문자로 친 각인 */
    return '';                                              /* s928 — 모델명 */
  }
  function repairList(){
    try{ return (window.__repairIndex && window.__repairIndex()) || []; }catch(e){ return []; }
  }
  function findModel(q){
    var list = repairList();
    if(!list.length) return null;
    var up = String(q || '').toUpperCase().replace(/\s+/g, '');
    var key = up.replace(/^SM-?/, '').replace(/[^A-Z0-9]/g, '');
    var plain = String(q || '').replace(/\s+/g, '').toLowerCase();
    var pre = null, byName = null, i, x, suf, nm;
    for(i = 0; i < list.length; i++){
      x = list[i];
      suf = String(x.model || '').toUpperCase().replace(/^SM-/, '');
      nm = String(x.name || '').replace(/\s+/g, '').toLowerCase();
      if(suf === key) return x;
      if(!pre && key && suf.indexOf(key) === 0) pre = x;
      if(!byName && plain && nm.indexOf(plain) >= 0) byName = x;
    }
    return pre || byName;
  }
  function openRepair(m){
    goTab('repair');
    setTimeout(function(){
      if(typeof window.__repairJump === 'function'){
        try{ window.__repairJump(m.model); }catch(e){}
      }
    }, 70);
  }
  function openUsim(q){
    var code = String(q || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if(!goTab('usimcode')) return false;
    setTimeout(function(){
      var el = byId('ucQ');
      if(!el) return;
      el.value = code;
      try{ el.dispatchEvent(new Event('input', { bubbles: true })); }catch(e){}
      try{ el.focus({ preventScroll: true }); }catch(e){}
    }, 80);
    return true;
  }
  function openGs(q){
    if(typeof window.__gsOpen === 'function'){
      try{ window.__gsOpen(q || ''); return; }catch(e){}
    }
    var b = byId('gsBtn');
    if(b) b.click();
    if(!q) return;
    setTimeout(function(){
      var el = byId('gsQ');
      if(!el) return;
      el.value = q;
      try{ el.dispatchEvent(new Event('input', { bubbles: true })); }catch(e){}
    }, 120);
  }
  function routeFind(q){
    var code = usimCodeOf(q);
    if(code){ openUsim(code); return; }
    var tries = 0;
    (function step(){
      var list = repairList();
      var m = findModel(q);
      if(m){ openRepair(m); return; }
      /* 단가표를 아직 못 읽었으면 잠깐 기다리고, 다 읽었는데 없으면 바로 통합검색 */
      if(!list.length && tries++ < 10){ setTimeout(step, 200); return; }
      openGs(q);
    })();
  }

  (function initBtns(){
    var i;
    for(i = 0; i < BTNS.length; i++){
      BTNS[i].el = byId(DOM_ID[BTNS[i].id]);
      wireBtn(DOM_ID[BTNS[i].id], GO[BTNS[i].id]);
    }
  })();

  if(btnRestore) btnRestore.addEventListener('click', function(){ exit(); });
  var btnMini = document.getElementById('hbMini');
  if(btnMini) btnMini.addEventListener('click', function(e){ e.preventDefault(); exitToMini(); });

  /* ── 빈 곳 더블클릭 = 원복 ── */
  bar.addEventListener('dblclick', function(e){
    if(!isOn()) return;
    var t = e.target;
    if(t && t.closest && t.closest('button')) return;   /* 단추 위 더블클릭은 그 단추 몫 */
    exit();
  });

  /* ══════════════════ v2234 · 슬림바 커스텀 창 ══════════════════ */
  var modal = document.getElementById('hudCfgModal');
  var listEl = document.getElementById('hcList');
  var holdEl = document.getElementById('hcHold');
  var elBtnN = document.getElementById('hcBtnN');
  var elHoldN = document.getElementById('hcHoldN');
  var elW = document.getElementById('hcW');
  var elWv = document.getElementById('hcWv');
  var elShowDl = document.getElementById('hcShowDl');
  var elShowMemo = document.getElementById('hcShowMemo');
  var elStart = document.getElementById('hcStart');
  var backToHud = false;

  function cfgOpen(){ return !!(modal && !modal.hidden); }

  function esc(tx){
    return String(tx == null ? '' : tx).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var ARR_UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14.5l6-6 6 6"/></svg>';
  var ARR_DN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>';
  var X_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function renderList(){
    if(!listEl) return;
    var html = '', i, b, n = CFG.btns.length;
    for(i = 0; i < n; i++){
      b = BTN_BY[CFG.btns[i]];
      if(!b) continue;
      html += '<div class="tm-row" data-hb="' + esc(b.id) + '" role="listitem">' +
        '<span class="tm-no">' + (i + 1) + '</span>' +
        '<span class="tm-name"><span>' + esc(b.name) + '</span></span>' +
        '<div class="tm-acts">' +
          '<button class="tm-b" type="button" data-mv="-1" aria-label="' + esc(b.name) + ' 위로"' + (i === 0 ? ' disabled' : '') + '>' + ARR_UP + '</button>' +
          '<button class="tm-b" type="button" data-mv="1" aria-label="' + esc(b.name) + ' 아래로"' + (i === n - 1 ? ' disabled' : '') + '>' + ARR_DN + '</button>' +
          '<button class="tm-b hide" type="button" data-rm="1" aria-label="' + esc(b.name) + ' 빼기">' + X_SVG + '</button>' +
        '</div></div>';
    }
    if(!n) html = '<div class="tm-hold" style="border:0"><span class="empty">바에 올린 단추가 없습니다 — 아래에서 골라 넣으세요.</span></div>';
    listEl.innerHTML = html;
    if(elBtnN) elBtnN.textContent = String(n);
  }
  function renderHold(){
    if(!holdEl) return;
    var html = '', i, b;
    for(i = 0; i < BTNS.length; i++){
      b = BTNS[i];
      if(CFG.btns.indexOf(b.id) >= 0) continue;
      html += '<button class="tm-chip" type="button" data-add="' + esc(b.id) + '">' +
        '<span class="nm">' + esc(b.name) + '</span><span class="add">+ 추가</span></button>';
    }
    if(!html) html = '<span class="empty">모든 단추가 바에 올라가 있습니다.</span>';
    holdEl.innerHTML = html;
    if(elHoldN) elHoldN.textContent = String(BTNS.length - CFG.btns.length);
  }
  function renderWidth(){
    var w = CFG.width;
    if(elW) elW.value = String(w);
    if(elWv) elWv.textContent = w + 'px';
    var pre = modal ? modal.querySelectorAll('.hc-pre') : [];
    for(var i = 0; i < pre.length; i++){
      pre[i].classList.toggle('on', String(pre[i].getAttribute('data-w')) === String(w));
    }
  }
  function renderCfg(){
    if(elShowDl) elShowDl.checked = !!CFG.showDl;
    if(elShowMemo) elShowMemo.checked = !!CFG.showMemo;
    if(elStart) elStart.checked = !!CFG.start;
    renderWidth();
    renderList();
    renderHold();
  }

  function openCfg(back){
    if(!modal) return;
    backToHud = !!back;
    CFG = readCfg();
    applyCfg();
    renderCfg();
    modal.hidden = false;
    var first = modal.querySelector('#hcClose');
    if(first){ try{ first.focus({ preventScroll: true }); }catch(e){} }
  }
  function closeCfg(){
    if(!modal || modal.hidden) return;
    modal.hidden = true;
    var back = backToHud;
    backToHud = false;
    if(back && !on){ tempOn = false; document.body.classList.remove('hud-temp'); enter(); }
  }
  /* [⚙] — 바에서 열면 먼저 창을 펼치고(잠깐) 설정 창. 닫으면 다시 이 바 자리로. */
  function openCfgFromBar(){
    if(cfgOpen()) return;
    if(on) tempGo(function(){ openCfg(true); });
    else openCfg(false);
  }
  function setCfg(patch){
    if(patch.showDl !== undefined) CFG.showDl = !!patch.showDl;
    if(patch.showMemo !== undefined) CFG.showMemo = !!patch.showMemo;
    if(patch.start !== undefined) CFG.start = !!patch.start;
    if(patch.width !== undefined){
      var w = num(patch.width, W_MIN, W_MAX);
      if(isFinite(w)) CFG.width = w;
    }
    saveCfg();
    applyCfg();
    if(cfgOpen()) renderCfg();
    paint();
    return CFG;
  }
  function moveBtn(id, dir){
    var i = CFG.btns.indexOf(id);
    if(i < 0) return;
    var j = i + dir;
    if(j < 0 || j >= CFG.btns.length) return;
    CFG.btns.splice(i, 1);
    CFG.btns.splice(j, 0, id);
    saveCfg(); applyCfg(); renderCfg();
  }
  function addBtn(id){
    if(!BTN_BY[id] || CFG.btns.indexOf(id) >= 0) return;
    CFG.btns.push(id);
    saveCfg(); applyCfg(); renderCfg();
  }
  function rmBtn(id){
    var i = CFG.btns.indexOf(id);
    if(i < 0) return;
    CFG.btns.splice(i, 1);
    saveCfg(); applyCfg(); renderCfg();
  }

  var elGear = document.getElementById('hbCfg');
  if(elGear) elGear.addEventListener('click', function(e){ e.preventDefault(); openCfgFromBar(); });

  if(modal){
    if(listEl) listEl.addEventListener('click', function(e){
      var t = e.target;
      var row = t && t.closest ? t.closest('.tm-row') : null;
      if(!row) return;
      var id = row.getAttribute('data-hb') || '';
      var b = t.closest('button');
      if(!b) return;
      if(b.hasAttribute('data-rm')) rmBtn(id);
      else if(b.getAttribute('data-mv')) moveBtn(id, parseInt(b.getAttribute('data-mv'), 10) || 0);
    });
    if(holdEl) holdEl.addEventListener('click', function(e){
      var t = e.target;
      var chip = t && t.closest ? t.closest('.tm-chip') : null;
      if(!chip) return;
      addBtn(chip.getAttribute('data-add') || '');
    });
    if(elShowDl) elShowDl.addEventListener('change', function(){ setCfg({ showDl: elShowDl.checked }); });
    if(elShowMemo) elShowMemo.addEventListener('change', function(){ setCfg({ showMemo: elShowMemo.checked }); });
    if(elStart) elStart.addEventListener('change', function(){ setCfg({ start: elStart.checked }); });
    if(elW) elW.addEventListener('input', function(){ setCfg({ width: elW.value }); renderWidth(); });
    var pres = modal.querySelectorAll('.hc-pre');
    for(var pi = 0; pi < pres.length; pi++){
      pres[pi].addEventListener('click', function(e){
        e.preventDefault();
        setCfg({ width: this.getAttribute('data-w') });
        renderWidth();
      });
    }
    var bClose = document.getElementById('hcClose');
    var bDone = document.getElementById('hcDone');
    var bReset = document.getElementById('hcReset');
    if(bClose) bClose.addEventListener('click', closeCfg);
    if(bDone) bDone.addEventListener('click', closeCfg);
    if(bReset) bReset.addEventListener('click', function(){
      CFG = normCfg(DEF);
      saveCfg(); applyCfg(); renderCfg(); paint();
      toast('슬림바를 기본값으로 되돌렸습니다');
    });
    modal.addEventListener('click', function(e){ if(e.target === modal) closeCfg(); });
  }

  function toast(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    try{
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(window.__hudToastT);
      window.__hudToastT = setTimeout(function(){ t.classList.remove('show'); }, 2000);
    }catch(e){}
  }

  /* 모달이 떠 있는지 — Esc 는 모달을 먼저 닫고, 그다음에 바 복귀 */
  function isVisual(el){
    if(!el || el.hidden) return false;
    try{
      var cs = window.getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    }catch(e){ return false; }
  }
  function anyOverlayOpen(){
    /* 떠 있는 창(모달)만 — #tmrPanel 같은 화면 안 카드는 늘 켜져 있으므로 넣지 않습니다. */
    var ids = ['qvPanel', 'gsModal', 'hudCfgModal', 'tabModal', 'aboutModal', 'wifiModal', 'moreMenu'];
    for(var i = 0; i < ids.length; i++){ if(isVisual(document.getElementById(ids[i]))) return true; }
    return false;
  }

  /* ── Esc ──
     · 설정 창이 열려 있으면 설정만 닫기.
     · 바에서는 Esc = 영구 원복(예전 그대로).
     · 바로가기·검색으로 '잠깐 펼친' 상태면 모달을 먼저 닫고, 모달이 없으면 이 바 자리로 복귀.
     · window 의 캡처 단계에 둡니다. 화면 잠금(invite-gate)처럼 다른 코드가
       window 캡처에서 stopPropagation 으로 키를 막아도 같은 노드의 이 감시는 그대로 돕니다. */
  window.addEventListener('keydown', function(e){
    if(e.key !== 'Escape' && e.key !== 'Esc') return;
    if(cfgOpen()){
      e.preventDefault();
      e.stopPropagation();
      closeCfg();
      return;
    }
    if(isOn()){
      e.preventDefault();
      e.stopPropagation();
      exit();
      return;
    }
    if(tempOn){
      if(anyOverlayOpen()) return;    /* 열린 창은 자기 Esc 로 먼저 닫힙니다 */
      e.preventDefault();
      e.stopPropagation();
      backToBar();
    }
  }, true);

  toggle.addEventListener('click', function(e){
    e.preventDefault();
    if(on || tempOn) exit(); else enter();
  });

  /* 머리의 [← 슬림바] — 잠깐 펼친 상태에서만 보입니다 */
  var backBtn = document.getElementById('hudBackBtn');
  if(backBtn) backBtn.addEventListener('click', function(e){ e.preventDefault(); backToBar(); });

  /* ══════════ 인라인 바로 찾기 — Enter 로 실행 ══════════ */
  var findForm = document.getElementById('hbFind');
  var findIn = document.getElementById('hudSearchInput');
  function runFind(){
    var q = findIn ? String(findIn.value || '').trim() : '';
    if(!q) return;
    if(findIn) findIn.value = '';
    tempGo(function(){ routeFind(q); });
  }
  if(findForm) findForm.addEventListener('submit', function(e){ e.preventDefault(); runFind(); });
  if(findIn) findIn.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); runFind(); }
  });

  /* ══════════ 타이틀바 없는 슬림바 창 옮기기 — POST /win/move {dx,dy} ══════════ */
  var MOVE_URL = 'http://127.0.0.1:47391/win/move';
  var drag = null, moveTimer = 0, pendX = 0, pendY = 0;
  function moveBy(dx, dy){
    if(!window.fetch) return;
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                   : { 'Content-Type': 'application/json' };
    try{
      fetch(MOVE_URL, { method: 'POST', headers: hdr, body: JSON.stringify({ dx: dx, dy: dy }) })
        .catch(function(){});
    }catch(e){}
  }
  function flushMove(){
    moveTimer = 0;
    if(!pendX && !pendY) return;
    var dx = pendX, dy = pendY;
    pendX = 0; pendY = 0;
    moveBy(dx, dy);
  }
  function endDrag(){
    if(!drag) return;
    drag = null;
    bar.classList.remove('hb-drag');
    if(moveTimer){ clearTimeout(moveTimer); moveTimer = 0; }
    flushMove();
  }
  bar.addEventListener('pointerdown', function(e){
    if(!isOn()) return;
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    var t = e.target;
    if(t && t.closest && (t.closest('button') || t.closest('input'))) return;
    drag = { x: e.screenX, y: e.screenY };
    bar.classList.add('hb-drag');
    try{ bar.setPointerCapture(e.pointerId); }catch(err){}
  });
  bar.addEventListener('pointermove', function(e){
    if(!drag) return;
    var dx = e.screenX - drag.x, dy = e.screenY - drag.y;
    drag.x = e.screenX; drag.y = e.screenY;
    if(!dx && !dy) return;
    pendX += dx; pendY += dy;
    if(!moveTimer) moveTimer = setTimeout(flushMove, 33);
  });
  bar.addEventListener('pointerup', endDrag);
  bar.addEventListener('pointercancel', endDrag);


  /* 창 폭이 바뀌면 이름표 접기/펴기를 다시 계산(켜 둔 바는 그대로) */
  window.addEventListener('resize', function(){
    clearTimeout(rzT);
    rzT = setTimeout(function(){ if(on) layout(); }, 150);
  });

  /* 메모·발송 마감이 다른 창에서 바뀌면 바의 숫자도 같이 */
  window.addEventListener('storage', function(e){
    if(!on) return;
    if(!e || !e.key || e.key === MEMO_KEY || e.key === DL_KEY || e.key === CFG_KEY){
      if(e && e.key === CFG_KEY) CFG = readCfg();
      applyCfg();
      paint();
    }
  });

  /* 설정에서 '처음부터 슬림바로 시작' 을 켜 두었으면 앱이 뜬 뒤 바로 한 줄 바 */
  applyCfg();
  paint();
  if(CFG.start){
    setTimeout(function(){ if(!on) enter(); }, 900);
  }

  /* 확인·검증용 (Playwright) · 다른 화면에서 부를 수 있게 */
  window.__hudBar = {
    state: function(){
      return {
        on: isOn(), prev: prevMode, temp: tempOn, w: Math.round(bar.getBoundingClientRect().width),
        h: Math.round(bar.getBoundingClientRect().height),
        cfg: { showDl: CFG.showDl, showMemo: CFG.showMemo, btns: CFG.btns.slice(),
               width: CFG.width, start: CFG.start },
        shown: (function(){
          var out = [], i, b;
          for(i = 0; i < BTNS.length; i++){ b = BTNS[i].el; if(b && !b.hidden && b.offsetWidth > 0) out.push(BTNS[i].id); }
          return out;
        })()
      };
    },
    cfg: function(){ return JSON.parse(JSON.stringify(CFG)); },
    setCfg: setCfg,
    openCfg: openCfgFromBar,
    closeCfg: closeCfg,
    apply: applyCfg,
    find: runFind,
    back: backToBar,
    mini: exitToMini,
    enter: enter,
    exit: exit,
    paint: paint
  };
})();
