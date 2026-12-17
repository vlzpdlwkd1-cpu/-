/* ══════════════════ v2232 · PC 2분할 작업대 ══════════════════
   왼쪽 = 지금 보는 탭(그대로), 오른쪽 = 고정해 둔 보조 화면(00 메모장 / 04 응대 멘트 / 03 발송).

   · 화면을 뜯어내지 않습니다. 페이지 section 은 제자리에 두고, 분할일 때만
     body.split-on + .sp-left / .sp-right 클래스로 grid 자리를 나눠 줍니다(app.css v2231).
   · 오른쪽 페이지에도 .on 을 붙여 보이게 하고, 왼쪽 탭을 바꿀 때는
     core.js 의 show() 가 window.__spSync(name) 로 알려 줍니다.
   · 왼쪽과 오른쪽이 같은 화면이 되면(예: 왼쪽에서 00 메모장을 누름) 오른쪽을
     다른 고정 화면으로 자동 전환하고 미니 바에 한 줄로 알려 줍니다.
   · 저장: 이 기기(localStorage 'sangrokSplitView') — 켜짐/꺼짐 · 오른쪽 화면 · 좌우 비율(35~65%).
   · v2232 — 기준 폭을 720 → 500px 로 낮췄습니다. Windows 배율(125/150%)이 걸리면
     860px 기본 위젯도 CSS 폭 ~688px, 540~680px 미니창은 그보다 더 좁게 잡혀
     예전 기준(720px)에서는 단추가 숨었습니다. 이제 500px 미만(폰 360~480px)에서만 숨깁니다. */
(function(){
  var KEY = 'sangrokSplitView';
  var MIN_W = 500;          /* 이 폭부터 2분할을 씁니다 (v2232: 720 → 500) */
  var R_MIN = 35, R_MAX = 65;   /* 왼쪽 비율 허용 범위(%) */
  var GAP = 10;             /* 가운데 구분선 폭(px) — app.css 의 grid 와 같아야 합니다 */

  var stage = document.getElementById('pagesStage');
  var bar = document.getElementById('spBar');
  var grip = document.getElementById('spGrip');
  var toggle = document.getElementById('spToggle');
  var closeB = document.getElementById('spClose');
  var msgEl = document.getElementById('spMsg');
  if(!stage || !bar || !grip || !toggle) return;

  /* 오른쪽에 고정할 수 있는 화면 세 가지 (번호 · 이름 · 실제 페이지 id) */
  var RIGHTS = {
    memo: { id: 'page-memo', no: '00', nm: '메모장' },
    ment: { id: 'page-info', no: '04', nm: '응대 멘트' },
    send: { id: 'page-sch',  no: '03', nm: '발송' }
  };
  var ORDER = ['memo', 'ment', 'send'];

  var state = { on: false, right: 'memo', ratio: 50 };
  try{
    var raw = localStorage.getItem(KEY);
    if(raw){
      var o = JSON.parse(raw) || {};
      state.on = !!o.on;
      if(RIGHTS[o.right]) state.right = o.right;
      var r = Number(o.ratio);
      if(isFinite(r)) state.ratio = clamp(Math.round(r), R_MIN, R_MAX);
    }
  }catch(e){}

  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){} }
  function pane(k){ return RIGHTS[k] ? document.getElementById(RIGHTS[k].id) : null; }
  function nameOf(el){ return el && el.id ? el.id.replace(/^page-/, '') : ''; }
  function isOn(){ return document.body.classList.contains('split-on'); }
  function fits(){ return (window.innerWidth || 0) >= MIN_W; }
  function leftEl(){
    return stage.querySelector('.page.sp-left')
        || stage.querySelector('.page.on:not(.sp-right)')
        || stage.querySelector('.page.on');
  }

  /* 좌우 비율을 CSS 변수로 — grid-template-columns 가 calc() 로 나눠 씁니다 */
  function paint(){
    var a = state.ratio / 100;
    stage.style.setProperty('--sp-a', a.toFixed(4));
    stage.style.setProperty('--sp-b', (1 - a).toFixed(4));
  }

  function syncBar(){
    var bs = bar.querySelectorAll('.spb');
    for(var i = 0; i < bs.length; i++){
      var on = bs[i].getAttribute('data-sp') === state.right;
      bs[i].classList.toggle('on', on);
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  var sayT = 0;
  function say(t){
    if(!msgEl) return;
    msgEl.textContent = t;
    msgEl.classList.add('show');
    clearTimeout(sayT);
    sayT = setTimeout(function(){ msgEl.classList.remove('show'); }, 3800);
  }

  /* 오른쪽 고정 화면이 왼쪽과 겹치지 않게 다른 화면을 고릅니다 */
  function altFor(lp){
    for(var i = 0; i < ORDER.length; i++){
      var e = pane(ORDER[i]);
      if(e && e !== lp) return ORDER[i];
    }
    return '';
  }

  /* 왼쪽·오른쪽 클래스와 .on 을 다시 칠합니다 (DOM 은 그대로) */
  function place(quiet, lpOverride){
    if(!isOn()) return;
    var lp = lpOverride || leftEl();
    if(!lp) return;
    var rp = pane(state.right);
    if(!rp) return;
    if(rp === lp){
      var alt = altFor(lp);
      if(!alt){ setOn(false, true); return; }
      state.right = alt; save(); syncBar(); rp = pane(alt);
      if(!quiet) say('겹쳐서 오른쪽 → ' + RIGHTS[alt].nm);
    }
    var pages = stage.querySelectorAll('.page');
    for(var i = 0; i < pages.length; i++){
      var p = pages[i];
      var isL = p === lp, isR = p === rp;
      p.classList.toggle('sp-left', isL);
      p.classList.toggle('sp-right', isR);
      p.classList.toggle('sp-pane', isL || isR);
      if(isR) p.classList.add('on');
      else if(!isL) p.classList.remove('on');
    }
    /* 04 응대 멘트 — 오른쪽에서는 하위 메뉴 칩(.itabs)을 접고 멘트 칸을 바로 엽니다 */
    if(state.right === 'ment' && typeof window.__infoJump === 'function'){
      try{ window.__infoJump('ment'); }catch(e){}
    }
    document.body.classList.toggle('wide', true);
  }

  function clearPanes(){
    var pages = stage.querySelectorAll('.page');
    for(var i = 0; i < pages.length; i++){
      var p = pages[i];
      if(p.classList.contains('sp-right') && !p.classList.contains('sp-left')) p.classList.remove('on');
      p.classList.remove('sp-left');
      p.classList.remove('sp-right');
      p.classList.remove('sp-pane');
    }
  }

  function apply(quiet){
    var want = state.on && fits();
    if(want){
      document.body.classList.add('split-on');
      paint();
      place(quiet);
    }else{
      document.body.classList.remove('split-on');
      document.body.classList.remove('sp-dragging');
      clearPanes();
      stage.style.removeProperty('--sp-a');
      stage.style.removeProperty('--sp-b');
      /* 1단으로 돌아오면 지금 왼쪽 화면 기준으로 wide 를 다시 정합니다 */
      document.body.classList.toggle('wide', nameOf(leftEl()) !== 'calc');
    }
    toggle.classList.toggle('on', want);
    toggle.setAttribute('aria-pressed', want ? 'true' : 'false');
  }

  function setOn(v, quiet){
    state.on = !!v;
    save();
    apply(quiet);
  }

  function setRight(k){
    if(!RIGHTS[k]) return;
    if(isOn()){
      var lp = leftEl();
      if(pane(k) === lp){ say('왼쪽에 이미 ' + RIGHTS[k].nm + '이(가) 열려 있어요'); return; }
    }
    state.right = k;
    save();
    syncBar();
    if(isOn()) place(false);
  }

  /* ── 머리 [◫ 2분할] · 미니 바 [✕] · 고정 화면 단추 ── */
  toggle.addEventListener('click', function(){ setOn(!state.on); });
  if(closeB) closeB.addEventListener('click', function(){ setOn(false, true); });
  var bs = bar.querySelectorAll('.spb');
  for(var i = 0; i < bs.length; i++){
    (function(b){
      b.addEventListener('click', function(){ setRight(b.getAttribute('data-sp')); });
    })(bs[i]);
  }

  /* ── 가운데 구분선 — 끌어서 좌우 비율(35~65%) ── */
  var drag = false;
  function ratioAt(x){
    var r = stage.getBoundingClientRect();
    var usable = r.width - GAP;
    if(usable <= 0) return;
    state.ratio = clamp(Math.round(((x - r.left) / usable) * 100), R_MIN, R_MAX);
    paint();
  }
  grip.addEventListener('pointerdown', function(e){
    if(!isOn()) return;
    drag = true;
    document.body.classList.add('sp-dragging');
    try{ grip.setPointerCapture(e.pointerId); }catch(err){}
    if(e.preventDefault) e.preventDefault();
  });
  function onMove(e){ if(drag) ratioAt(e.clientX); }
  function onUp(){ if(!drag) return; drag = false; document.body.classList.remove('sp-dragging'); save(); }
  grip.addEventListener('pointermove', onMove);
  window.addEventListener('pointermove', onMove);
  grip.addEventListener('pointerup', onUp);
  grip.addEventListener('pointercancel', onUp);
  window.addEventListener('pointerup', onUp);
  grip.addEventListener('keydown', function(e){
    if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    state.ratio = clamp(state.ratio + (e.key === 'ArrowLeft' ? -2 : 2), R_MIN, R_MAX);
    paint(); save();
  });

  /* ── 창 폭이 바뀌면 500px 기준으로 다시 판단 ── */
  var rzT = 0;
  window.addEventListener('resize', function(){
    clearTimeout(rzT);
    rzT = setTimeout(function(){
      var want = state.on && fits();
      if(want !== isOn()) apply(true);
      else if(want) paint();
    }, 160);
  });

  /* ── core.js 쪽 연결 ──
     show() 가 탭을 바꾼 뒤 __spSync(name) 로 알려 주고,
     wide(1040px 창틀) 판단에 __spWide() 를 함께 봅니다. */
  window.__spSync = function(name){
    if(!isOn()) return;
    place(false, name ? document.getElementById('page-' + name) : null);
  };
  window.__spWide = function(){ return isOn(); };

  /* 확인·검증용 (Playwright) */
  window.__splitView = {
    state: function(){ return { on: state.on, right: state.right, ratio: state.ratio, active: isOn(), fits: fits() }; },
    setOn: setOn,
    setRight: setRight
  };

  function boot(){
    syncBar();
    if(state.on && fits()) apply(true);
    else { toggle.classList.remove('on'); toggle.setAttribute('aria-pressed', 'false'); }
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
