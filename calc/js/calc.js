/* ══════════════════ 01 계산기 · 타이머 — 하위 탭 두 칸 (v150) ══════════════════
   · [🧮 계산기] [⏱️ 타이머] 로 01 안을 나눕니다. 두 칸은 같은 화면 높이를 번갈아 씁니다.
   · 칸을 바꿔도 타이머는 멈추지 않습니다(타이머는 자기 시계로 계속 돕니다).
   · 마지막에 보던 칸을 이 기기에 저장합니다 — 타이머만 쓰는 사람은 앱을 열면 바로 타이머부터.
   · 타이머가 도는 동안 [⏱️ 타이머] 버튼 옆에 남은 시간(04:32)이 붙습니다(calc.js 타이머 쪽에서 그립니다). */
(function(){
  'use strict';
  var nav = document.querySelector('#page-calc .ctabs');
  if(!nav) return;
  var tabs = [].slice.call(nav.querySelectorAll('.ctab'));
  var panels = {
    calc: document.getElementById('csub-calc'),
    timer: document.getElementById('csub-timer')
  };
  var KEY = 'sangteol.calcsub.v1';
  function read(){ try{ return localStorage.getItem(KEY) || ''; }catch(e){ return ''; } }
  function pick(name, remember){
    if(!panels[name]) name = 'calc';
    if(remember !== false){ try{ localStorage.setItem(KEY, name); }catch(e){} }
    tabs.forEach(function(t){
      var on = t.getAttribute('data-csub') === name;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    Object.keys(panels).forEach(function(k){
      if(!panels[k]) return;
      var on = k === name;
      panels[k].classList.toggle('on', on);
      if(on && panels[k].scrollTop) panels[k].scrollTop = 0;
    });
    window.__calcSub = name;
  }
  tabs.forEach(function(t){
    t.addEventListener('click', function(){
      pick(t.getAttribute('data-csub'));
      try{ if(navigator.vibrate) navigator.vibrate(6); }catch(e){}
    });
  });
  /* 키보드 ← → 로 두 칸을 오갑니다(탭 목록 표준 동작) */
  nav.addEventListener('keydown', function(e){
    if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var i = tabs.indexOf(document.activeElement);
    if(i < 0) return;
    e.preventDefault();
    var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    if(next){ next.focus(); pick(next.getAttribute('data-csub')); }
  });
  window.__calcSubPick = pick;
  var start = read();
  pick(panels[start] ? start : 'calc', false);
})();

/* ══════════════════ 1페이지 · 일반 계산기 ══════════════════ */
(function(){
  'use strict';
  const opChar = {'+':'+','-':'−','*':'×','/':'÷'};
  const HISTORY_KEY = 'sangrok-calc-history-v2';
  let tokens = [];
  let evaluated = false;
  let lastResult = null;
  let doneExpr = '';   /* v2.6.6 — `=` 직후 위 식 줄에 남기는 완료 식 */
  let history = [];

  const elExpr = document.getElementById('expr');
  const elValue = document.getElementById('value');
  const toastEl = document.getElementById('toast');

  function group(raw){
    let s = String(raw);
    let neg = s.startsWith('-');
    if(neg) s = s.slice(1);
    let hasDot = s.indexOf('.') !== -1;
    let parts = s.split('.');
    let int = parts[0] || '0';
    let dec = parts[1];
    int = int.replace(/^0+(?=\d)/, '');
    if(int === '') int = '0';
    int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    let out = int;
    if(hasDot) out += '.' + (dec === undefined ? '' : dec);
    return (neg ? '−' : '') + out;
  }
  function fmtNum(n){
    if(!isFinite(n)) return 'Error';
    const r = Math.round(n * 1e10) / 1e10;
    return r.toLocaleString('ko-KR', {maximumFractionDigits:10});
  }
  function rawNum(n){
    if(!isFinite(n)) return '0';
    return String(Math.round(n * 1e10) / 1e10);
  }
  function exprText(tks){
    let s = '';
    for(const t of tks){
      if(t.type === 'num') s += group(t.raw);
      else if(t.type === 'op') s += ' ' + t.op + ' ';
      else if(t.type === 'lp') s += '(';
      else if(t.type === 'rp') s += ')';
      else if(t.type === 'pct') s += '%';
    }
    return s.replace(/\s+/g,' ').trim();
  }
  function evaluate(tks){
    let i = 0;
    const peek = () => tks[i];
    function expr(){
      let left = term();
      while(peek() && peek().type === 'op' && (peek().op === '+' || peek().op === '−')){
        const op = tks[i++].op;
        const right = term();
        const rv = right.pct ? left.v * right.v / 100 : right.v;
        left = {v: op === '+' ? left.v + rv : left.v - rv, pct:false};
      }
      return left;
    }
    function term(){
      let left = factor();
      while(peek() && peek().type === 'op' && (peek().op === '×' || peek().op === '÷')){
        const op = tks[i++].op;
        const right = factor();
        const rv = right.pct ? right.v / 100 : right.v;
        if(op === '÷' && rv === 0) throw new Error('div0');
        left = {v: op === '×' ? left.v * rv : left.v / rv, pct:false};
      }
      return left;
    }
    function factor(){
      let sign = 1;
      while(peek() && peek().type === 'op' && peek().op === '−'){ sign = -sign; i++; }
      const t = peek();
      if(!t) throw new Error('incomplete');
      let node;
      if(t.type === 'lp'){
        i++;
        node = expr();
        if(!peek() || peek().type !== 'rp') throw new Error('unbalanced');
        i++;
      } else if(t.type === 'num'){
        i++;
        const v = parseFloat(t.raw);
        if(!isFinite(v)) throw new Error('num');
        node = {v:v, pct:false};
      } else { throw new Error('syntax'); }
      if(peek() && peek().type === 'pct'){ i++; node = {v:node.v, pct:true}; }
      if(sign < 0) node = {v:-node.v, pct:node.pct};
      return node;
    }
    const res = expr();
    if(i !== tks.length) throw new Error('syntax');
    if(!isFinite(res.v)) throw new Error('num');
    return res.v;
  }
  function openParens(tks){
    let d = 0;
    for(const t of tks){ if(t.type === 'lp') d++; else if(t.type === 'rp') d--; }
    return d;
  }

  function render(){
    const text = exprText(tokens);
    elValue.classList.remove('error');
    let valueStr = '0';
    const last = tokens[tokens.length - 1];
    const simpleEntry = tokens.length === 1 && last && last.type === 'num';

    if(tokens.length === 0){
      elExpr.textContent = '';
      valueStr = evaluated && lastResult !== null ? fmtNum(lastResult) : '0';
      elValue.classList.remove('preview');
    } else {
      elExpr.textContent = (evaluated && doneExpr) ? doneExpr :
        ((simpleEntry || (tokens.length === 2 && last.type === 'pct')) ? '' : text);
      try {
        const balanced = openParens(tokens) === 0;
        const endsOk = last && (last.type === 'num' || last.type === 'rp' || last.type === 'pct');
        if(balanced && endsOk){
          const v = evaluate(tokens);
          valueStr = simpleEntry ? group(last.raw) : fmtNum(v);
          elValue.classList.toggle('preview', !simpleEntry);
        } else if(simpleEntry){
          valueStr = group(last.raw);
        } else {
          let truncated = tokens.slice();
          while(truncated.length && (truncated[truncated.length-1].type === 'op' || truncated[truncated.length-1].type === 'lp')) truncated.pop();
          if(truncated.length){
            try { valueStr = fmtNum(evaluate(truncated)); } catch(e2){ valueStr = text; }
          } else { valueStr = '0'; }
          elValue.classList.add('preview');
        }
      } catch(err){
        if(simpleEntry){ valueStr = group(last.raw); elValue.classList.remove('preview'); }
        else { valueStr = err.message === 'div0' ? '0으로 나눌 수 없어요' : text; elValue.classList.add('error'); }
      }
    }
    elValue.textContent = valueStr;
    fitValue();
    elExpr.scrollLeft = elExpr.scrollWidth;
    elValue.scrollLeft = elValue.scrollWidth;
  }

  /* v201 — 결과 숫자 크기는 화면(미니창 54px · 큰 창 58px)이 정하고,
     자릿수가 길어 칸을 넘칠 때만 화면 폭에 맞춰 한 번에 줄입니다.
     (예전에는 12·15자리에서 고정 42/36/30px 로 줄였는데, 54px 기준에서는 그 문턱이 맞지 않습니다)
     · 크기를 재는 동안만 transition 을 끕니다 — 애니메이션 중간값으로 재면 폭이 어긋납니다. */
  function fitValue(){
    const v = elValue;
    const keep = v.style.transition;
    v.style.transition = 'none';
    v.style.fontSize = '';
    const w = v.clientWidth;
    if(w){
      const sw = v.scrollWidth;
      if(sw > w){
        const base = parseFloat(getComputedStyle(v).fontSize) || 52;
        v.style.fontSize = Math.max(22, Math.floor(base * (w / sw) * 0.98)) + 'px';
      }
    }
    v.style.transition = keep;
  }

  function curNum(){
    const last = tokens[tokens.length - 1];
    return last && last.type === 'num' ? last : null;
  }
  function digit(d){
    doneExpr = '';
    if(evaluated){ tokens = []; evaluated = false; }
    const last = tokens[tokens.length - 1];
    if(last && (last.type === 'rp' || last.type === 'pct')){
      tokens.push({type:'op', op:'×'});
      tokens.push({type:'num', raw: d});
      return;
    }
    const n = curNum();
    if(n){
      if(n.raw === '0' && d !== '0') n.raw = d;
      else if(n.raw === '-0' && d !== '0') n.raw = '-' + d;
      else {
        if(n.raw.replace(/[-.]/g,'').replace(/^0+/,'').length + d.length > 14) return;
        n.raw += d;
      }
    } else tokens.push({type:'num', raw: d});
  }
  function dot(){
    doneExpr = '';
    if(evaluated){ tokens = []; evaluated = false; }
    let n = curNum();
    if(!n){ tokens.push({type:'num', raw:'0.'}); return; }
    if(n.raw.indexOf('.') === -1) n.raw += '.';
  }
  function operator(op){
    evaluated = false;
    doneExpr = '';
    const last = tokens[tokens.length - 1];
    if(!last){ if(op === '−') tokens.push({type:'num', raw:'-'}); return; }
    if(last.type === 'op'){ last.op = op; return; }
    if(last.type === 'lp'){ if(op === '−') tokens.push({type:'num', raw:'-'}); return; }
    if(last.type === 'num'){
      if(last.raw === '-' || last.raw === ''){ tokens.pop(); if(op === '−') tokens.push({type:'num', raw:'-'}); return; }
      if(last.raw.endsWith('.')) last.raw = last.raw.slice(0,-1);
    }
    tokens.push({type:'op', op:op});
  }
  function percent(){
    evaluated = false;
    doneExpr = '';
    const last = tokens[tokens.length - 1];
    if(last && (last.type === 'num' || last.type === 'rp')) tokens.push({type:'pct'});
  }
  function lparen(){
    doneExpr = '';
    if(evaluated){ tokens = []; evaluated = false; }
    const last = tokens[tokens.length - 1];
    if(last && (last.type === 'num' || last.type === 'rp' || last.type === 'pct')) tokens.push({type:'op', op:'×'});
    tokens.push({type:'lp'});
  }
  function rparen(){
    evaluated = false;
    doneExpr = '';
    const last = tokens[tokens.length - 1];
    if(!last) return;
    if(openParens(tokens) <= 0) return;
    if(last.type === 'num' || last.type === 'rp' || last.type === 'pct') tokens.push({type:'rp'});
  }
  function paren(){
    doneExpr = '';
    const last = tokens[tokens.length - 1];
    const canClose = openParens(tokens) > 0 && last && (last.type === 'num' || last.type === 'rp' || last.type === 'pct');
    if(canClose) rparen(); else lparen();
  }
  function pm(){
    evaluated = false;
    doneExpr = '';
    const n = curNum();
    if(n) n.raw = n.raw.startsWith('-') ? n.raw.slice(1) : '-' + n.raw;
    else tokens.push({type:'num', raw:'-'});
  }
  function back(){
    evaluated = false;
    doneExpr = '';
    const last = tokens[tokens.length - 1];
    if(!last) return;
    if(last.type === 'num'){
      last.raw = last.raw.slice(0,-1);
      if(last.raw === '' || last.raw === '-') tokens.pop();
    } else tokens.pop();
  }
  function clearAll(){ tokens = []; evaluated = false; lastResult = null; doneExpr = ''; }

  function equals(){
    if(tokens.length === 0) return;
    if(evaluated) return;   /* v2.6.6 — 연속 `=` 는 결과·완료 식을 그대로 둡니다 */
    const text = exprText(tokens);
    let v;
    try { v = evaluate(tokens); }
    catch(err){
      if(err.message === 'unbalanced'){
        let need = openParens(tokens);
        while(need-- > 0) tokens.push({type:'rp'});
        try { v = evaluate(tokens); } catch(e2){ shakeError(); return; }
      } else if(err.message === 'div0'){
        elValue.textContent = '0으로 나눌 수 없어요';
        elValue.classList.add('error');
        vibrate([12,40,12]);
        return;
      } else { shakeError(); return; }
    }
    const completed = exprText(tokens) + ' =';
    const snapshot = JSON.parse(JSON.stringify(tokens));
    history.unshift({expr: text, value: fmtNum(v), tokens: snapshot});
    history = history.slice(0,10);
    saveHistory(); renderHistory();
    tokens = [{type:'num', raw: rawNum(v)}];
    evaluated = true; lastResult = v; doneExpr = completed;
    render(); vibrate(14);
  }
  function shakeError(){
    elValue.classList.add('error');
    elValue.textContent = '수식을 확인해 주세요';
    vibrate([10,30,10]);
    setTimeout(render, 900);
  }
  function saveHistory(){ try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0,10))); } catch(e){} }
  function loadHistory(){
    try { const raw = localStorage.getItem(HISTORY_KEY); if(raw) history = (JSON.parse(raw) || []).slice(0,10); }
    catch(e){ history = []; }
  }
  function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function renderHistory(){
    const box = document.getElementById('histList');
    if(!history.length){ box.innerHTML = '<div class="hist-empty">아직 계산 기록이 없어요</div>'; return; }
    box.innerHTML = history.map((h, idx) =>
      '<button class="hist-item" type="button" data-hidx="' + idx + '">' +
        '<span class="h-expr">' + esc(h.expr) + '</span>' +
        '<span class="h-val">' + esc(h.value) + '</span>' +
      '</button>').join('');
    box.querySelectorAll('.hist-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = history[Number(btn.dataset.hidx)];
        if(!item) return;
        tokens = JSON.parse(JSON.stringify(item.tokens || [{type:'num', raw:'0'}]));
        evaluated = false; lastResult = null; doneExpr = '';
        render(); vibrate(8);
        toastEl.textContent = '기록을 불러왔어요';
        toastEl.classList.add('show');
        clearTimeout(toastEl._t);
        toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 1400);
      });
    });
  }

  function toast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 1600);
  }
  function vibrate(p){ try { if(navigator.vibrate) navigator.vibrate(p); } catch(e){} }
  function ripple(btn, ev){
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.width = span.style.height = size + 'px';
    span.style.left = ((ev.clientX || r.left + r.width/2) - r.left - size/2) + 'px';
    span.style.top = ((ev.clientY || r.top + r.height/2) - r.top - size/2) + 'px';
    btn.appendChild(span);
    setTimeout(() => span.remove(), 520);
  }

  document.querySelectorAll('#page-calc .k, #page-calc .icon-btn').forEach(btn => {
    btn.addEventListener('pointerdown', ev => ripple(btn, ev));
    btn.addEventListener('click', ev => {
      const b = ev.currentTarget;
      vibrate(8);
      if(b.dataset.k !== undefined) digit(b.dataset.k);
      else if(b.dataset.dot) dot();
      else if(b.dataset.op) operator(b.dataset.op);
      else {
        switch(b.dataset.act){
          case 'ac': clearAll(); break;
          case 'back': back(); break;
          case 'pct': percent(); break;
          case 'paren': paren(); break;
          case 'pm': pm(); break;
          case 'eq': equals(); return;
        }
      }
      render();
    });
  });

  const histPanel = document.getElementById('histPanel');
  const histBtn = document.getElementById('histBtn');
  histBtn.addEventListener('click', () => {
    const open = histPanel.classList.toggle('open');
    histBtn.classList.toggle('on', open);
    if(open) renderHistory();
    vibrate(8);
  });
  document.getElementById('histClear').addEventListener('click', () => {
    history = []; saveHistory(); renderHistory(); vibrate(8);
  });

  window.addEventListener('keydown', ev => {
    if(!document.getElementById('page-calc').classList.contains('on')) return;
    /* v150 — 타이머 칸에서는 숫자·연산 키가 계산기로 들어가지 않습니다 */
    const timerPane = document.getElementById('csub-timer');
    if(timerPane && timerPane.classList.contains('on')) return;
    /* v117 — 타이머 이름·분/초 입력창에 치는 글자가 계산기로 들어가지 않게 */
    const tg = ev.target;
    if(tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return;
    /* v138 — Alt+1~9·Ctrl+1~9 같은 탭 단축키가 계산기 숫자로 찍히지 않게 합니다.
       (키보드 단축키는 keys.js 가 먼저 잡아 탭을 바꾸고, 여기서는 글자만 무시) */
    if(ev.altKey || ev.ctrlKey || ev.metaKey) return;
    /* 탭 단축키(Alt+1~9 등)를 누른 직후 브라우저가 같은 키를 한 번 더 보내면,
       그 글자가 계산기에 찍히지 않게 합니다(키보드로 탭만 바뀌고 숫자는 그대로). */
    if(window.__tabKeyAt && (Date.now() - window.__tabKeyAt) < 220 && /^[0-9]$/.test(String(ev.key || ''))){
      ev.preventDefault();
      return;
    }
    const k = ev.key;
    if(/^[0-9]$/.test(k)){ digit(k); render(); ev.preventDefault(); }
    else if(k === '.'){ dot(); render(); ev.preventDefault(); }
    else if(k === '+' || k === '-' || k === '*' || k === '/'){ operator(opChar[k]); render(); ev.preventDefault(); }
    else if(k === 'Enter' || k === '='){ equals(); ev.preventDefault(); }
    else if(k === 'Backspace'){ back(); render(); ev.preventDefault(); }
    else if(k === 'Escape'){ clearAll(); render(); ev.preventDefault(); }
    else if(k === '%'){ percent(); render(); ev.preventDefault(); }
  });

  loadHistory(); renderHistory(); render();
})();

/* ══════════════════ 01 계산기 · 현장 타이머 3종 (v117) ══════════════════
   · 이름은 이 기기(localStorage · sangteol.timer.v2)에 저장합니다. 기본 이름은 타이머 1·2·3.
   · 시간은 +1분 · +5분 · +30분 · +60분 으로 쌓거나, 원형 게이지 아래 [분]:[초] 칸에 직접
     입력합니다. 처음과 초기화는 00:00 이고, 00:00 에서 시작을 누르면 안내가 뜹니다.
   · 남은 시간은 Date.now() 기준 endAt(끝나는 시각)으로 계산 → 다른 탭에 있거나
     창이 잠깐 멈춰도 시간이 밀리지 않습니다.
   · 00:00 이 되면 알림음(Web Audio · '알림음 ON' 일 때) + 화면 위쪽 토스트 + 카드 깜빡임.
     v121 — 종료 알림음은 Galaxy Bells 를 5회(약 6초) 충분히 울리고, 토스트의 [확인]·[초기화]·
     [알림음 OFF]·[다시 시작] 을 누르면 stopBeep() 으로 즉시 멈춥니다.
     타이머는 01 계산기가 보이지 않아도(00 메모장 · 02 예상수리비 등) 계속 돕니다. */
(function(){
  'use strict';
  var panel = document.getElementById('tmrPanel');
  if(!panel) return;

  var KEY = 'sangteol.timer.v2';
  var OLD_KEY = 'sangteol.timer.v1';
  var OLD_NAME = { t1: '타이머 1 · 히팅/엽폭', t2: '타이머 2 · 접착 경화', t3: '타이머 3 · 테스트/대기' };
  var MAX = 999 * 60 + 59;     /* v154 — 999분 59초(약 16시간 39분)까지 */
  var C = 2 * Math.PI * 44;    /* 원형 게이지 둘레(r=44) */

  function $(sel, root){ return (root || document).querySelector(sel); }
  function $$(sel, root){ return [].slice.call((root || document).querySelectorAll(sel)); }
  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }

  /* ── 저장 ── v117 은 새 키(v2)로 시작합니다. v116 에서 '직접 고친 이름'만 물려받고,
     옛 기본 이름(부제가 붙은 이름)과 저장된 시간은 00:00 기본값으로 깔끔히 비웁니다. ── */
  var store = {};
  try{
    var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if(raw && typeof raw === 'object') store = raw;
  }catch(e){ store = {}; }
  if(!store.timers){
    try{
      var old = JSON.parse(localStorage.getItem(OLD_KEY) || '{}');
      var ot = (old && old.timers && typeof old.timers === 'object') ? old.timers : {};
      var keep = {}, n = 0;
      Object.keys(ot).forEach(function(id){
        var nm = (ot[id] && ot[id].n != null) ? String(ot[id].n).replace(/\s+/g, ' ').trim() : '';
        if(nm && nm !== OLD_NAME[id]){ keep[id] = { n: nm.slice(0, 30) }; n++; }
      });
      if(n) store.timers = keep;
      if(typeof old.sound === 'boolean') store.sound = old.sound;
    }catch(e){}
  }
  var soundOn = store.sound !== false;
  var saved = (store.timers && typeof store.timers === 'object') ? store.timers : {};
  var list = [];

  function save(){
    try{
      var out = {};
      list.forEach(function(t){ out[t.id] = { n: t.name }; });
      localStorage.setItem(KEY, JSON.stringify({ sound: soundOn, vol: volPct, timers: out }));
    }catch(e){}
  }

  /* ── 시간 표기 ── */
  function fmt(sec){
    var s = Math.max(0, Math.ceil(sec - 0.001));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' + m : '' + m) + ':' + (r < 10 ? '0' + r : '' + r);
  }
  /* v154 — 60분이 넘으면 숫자 아래에 '2시간 10분' 같은 보조 표기를 함께 보여 줍니다 */
  function fmtLong(sec){
    var s = Math.max(0, Math.ceil(sec - 0.001));
    var m = Math.floor(s / 60);
    if(m < 60) return '';
    var h = Math.floor(m / 60), mm = m % 60, out = h + '시간';
    if(mm) out += ' ' + mm + '분';
    return out;
  }

  /* ── 알림음 (Web Audio) ── */
  var ac = null;
  function ensureAudio(){
    if(!ac){
      var AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return null;
      try{ ac = new AC(); }catch(e){ ac = null; }
    }
    if(ac && ac.state === 'suspended'){ try{ ac.resume(); }catch(e){} }
    return ac;
  }
  /* v120 — 알림음 볼륨(Galaxy Bells)
     · 벨/오르골 음색: 기본음 + 2배음 + 3배음(살짝 4.2배음)을 겹치고 부드러운 어택 뒤 긴 여운으로 감쇠합니다.
     · 슬라이더 값(volPct 0~100)은 소리 크기에 그대로 곱해집니다 → 최대 gain 0.55. */
  var volPct = (typeof store.vol === 'number') ? clamp(Math.round(store.vol), 0, 100) : 70;
  var BELL_PARTIALS = [[1, 1.00, 1.00], [2, 0.30, 0.72], [3, 0.12, 0.55], [4.2, 0.05, 0.38]];
  function volGain(){ return 0.55 * (volPct / 100); }
  /* v121 — 울리는 중인 소리(OscillatorNode·GainNode)를 모두 기억해 두었다가
     stopBeep() 한 번으로 전부 끕니다(종료 알림음이 길어졌으므로 즉시 정지가 필요합니다). */
  var liveNodes = [];        /* { o: OscillatorNode, g: GainNode } */
  var beepUntil = 0;         /* 알림음이 울리기를 예정한 끝 시각(ac.currentTime 기준) */
  var beepEndTimer = 0;      /* 그 시각에 맞춰 beepUntil 을 다시 0 으로 되돌리는 타이머 */
  function trackNode(o, g){
    var rec = { o: o, g: g };
    liveNodes.push(rec);
    o.onended = function(){
      try{ o.disconnect(); }catch(e){}
      try{ g.disconnect(); }catch(e){}
      var i = liveNodes.indexOf(rec);
      if(i >= 0) liveNodes.splice(i, 1);
    };
  }
  /* v121 — 종료 알림음·미리듣기를 즉시 멈춥니다 (30ms 페이드 — 딸깍 소리 없이) */
  function stopBeep(){
    beepUntil = 0;
    clearTimeout(beepEndTimer);
    beepEndTimer = 0;
    var nodes = liveNodes;
    liveNodes = [];
    if(ac && nodes.length){
      var t = ac.currentTime;
      for(var i = 0; i < nodes.length; i++){
        var rec = nodes[i];
        try{
          rec.g.gain.cancelScheduledValues(t);
          rec.g.gain.setValueAtTime(Math.max(0.0001, rec.g.gain.value), t);
          rec.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
        }catch(e){}
        try{ rec.o.stop(t + 0.04); }catch(e){}
      }
    }
    paintPrev();
  }
  /* 지금 울리고 있나요? — [미리듣기]/[정지] 버튼 표시에 씁니다 */
  function isBeeping(){ return !!(ac && beepUntil && ac.currentTime < beepUntil); }
  function tone(freq, at, dur, amp){
    if(!ac) return;
    try{
      var scale = volGain() * (typeof amp === 'number' ? amp : 1);
      if(scale <= 0) return;
      var t0 = ac.currentTime + at;
      for(var i = 0; i < BELL_PARTIALS.length; i++){
        var p = BELL_PARTIALS[i];
        var o = ac.createOscillator(), g = ac.createGain();
        var peak = Math.max(0.0002, scale * p[1]);
        var d = Math.max(0.06, dur * p[2]);
        o.type = 'sine';
        o.frequency.setValueAtTime(freq * p[0], t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);    /* 부드러운 어택 */
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);     /* 긴 여운 */
        o.connect(g); g.connect(ac.destination);
        trackNode(o, g);                                         /* v121 — stopBeep() 이 끌 수 있게 */
        o.start(t0); o.stop(t0 + d + 0.05);
      }
    }catch(e){}
  }
  /* Galaxy Bells — 밝고 맑은 아르페지오(E5 → G#5 → B5 → E6 → B5 → G#5 → E5)
     v121 — 한 번 울림(약 1.5초)을 1.1초 간격으로 이어 붙여 길이를 정합니다.
     · 타이머 종료(beep) = 5회 ≈ 5.9초 · [미리듣기] = 2회 ≈ 2.6초 */
  var BELL_SEQ = [659.25, 830.61, 987.77, 1318.51, 987.77, 830.61, 659.25];
  var BELL_GAP = 1.1;              /* 한 번 울림 사이 간격(초) */
  var BELL_REPS_ALARM = 5;         /* 종료 알림 — 5회 ≈ 5.9초 */
  var BELL_REPS_PREVIEW = 2;       /* 미리듣기 — 2회 ≈ 2.6초 (다시 누르면 즉시 정지) */
  function playBells(reps){
    if(!ensureAudio()) return false;
    if(volGain() <= 0) return false;
    stopBeep();                                        /* 겹쳐 울리지 않게 — 새 소리 전에 끊습니다 */
    var n = Math.max(1, reps || BELL_REPS_PREVIEW);
    for(var rep = 0; rep < n; rep++){
      var base = rep * BELL_GAP;
      for(var i = 0; i < BELL_SEQ.length; i++){
        var last = (i === BELL_SEQ.length - 1);
        tone(BELL_SEQ[i], base + i * 0.115, last ? 0.85 : 0.55, last ? 0.92 : (0.74 - i * 0.03));
      }
    }
    /* 마지막 울림은 0.69초 뒤 시작해 0.85초를 울리므로 끝은 (n-1)*간격 + 1.6초 */
    beepUntil = ac.currentTime + (n - 1) * BELL_GAP + 1.6;
    clearTimeout(beepEndTimer);
    beepEndTimer = setTimeout(function(){
      beepUntil = 0;
      paintPrev();
    }, (n - 1) * BELL_GAP * 1000 + 1650);
    paintPrev();
    return true;
  }
  function beep(){
    if(!soundOn) return;
    playBells(BELL_REPS_ALARM);
  }

  function buzz(p){ try{ if(navigator.vibrate) navigator.vibrate(p); }catch(e){} }

  /* ── 화면 위쪽 토스트 (어느 탭에 있든 보입니다) ── */
  /* v121 — 두 번째 인자에 '확인'을 주면 토스트 안에 그 버튼이 생기고,
     누르면 stopBeep() 으로 긴 알림음을 즉시 멈춥니다(그때만 7초 동안 보입니다). */
  var toastEl = document.getElementById('tmrToast'), toastTx = document.getElementById('tmrToastTx'), toastTimer = 0;
  var toastOk = null;
  function tmToast(msg, okLabel){
    if(!toastEl) return;
    if(!toastTx){
      toastTx = document.createElement('span');
      toastTx.className = 'tm-toast-tx';
      toastEl.appendChild(toastTx);
    }
    toastTx.textContent = msg;
    if(okLabel){
      if(!toastOk){
        toastOk = document.createElement('button');
        toastOk.type = 'button';
        toastOk.className = 'tm-toast-ok';
        toastOk.addEventListener('click', function(){
          stopBeep();                              /* 울리던 알림음을 바로 끕니다 */
          toastEl.classList.remove('show');
          clearTimeout(toastTimer);
        });
      }
      toastOk.textContent = okLabel;
      if(toastOk.parentNode !== toastEl) toastEl.appendChild(toastOk);
      toastOk.hidden = false;
    }else if(toastOk){
      toastOk.hidden = true;
    }
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, okLabel ? 7000 : 4600);
  }

  /* ── 분·초 칸: 늘 떠 있는 직접 입력칸 (설정한 시간을 보여 줍니다) ── */
  function setMan(t){
    if(t.editing) return;
    var m = Math.floor(t.total / 60), s = Math.floor(t.total % 60);
    var mv = '' + m, sv = (s < 10 ? '0' : '') + s;
    if(t.mIn.value !== mv) t.mIn.value = mv;
    if(t.sIn.value !== sv) t.sIn.value = sv;
  }
  function readMan(t){
    var m = parseInt(String(t.mIn.value).replace(/\D/g, ''), 10);
    var s = parseInt(String(t.sIn.value).replace(/\D/g, ''), 10);
    if(isNaN(m)) m = 0;
    if(isNaN(s)) s = 0;
    return clamp(m, 0, 999) * 60 + clamp(s, 0, 59);
  }
  function applyMan(t){
    if(t.running) return;
    var v = clamp(readMan(t), 0, MAX);
    t.total = v;
    t.remain = v;
    t.el.classList.remove('flash');
    paint(t);                 /* 입력 중에는 칸 글자를 건드리지 않습니다(t.editing) */
  }

  /* ── 카드 그리기 ── */
  function paint(t){
    var txt = fmt(t.remain);
    if(t.timeEl.textContent !== txt) t.timeEl.textContent = txt;
    /* v154 — 분이 세 자리(100분 이상)면 게이지 안에서 넘치지 않게 글씨를 살짝 줄입니다 */
    var wide = txt.length > 5;
    var cls = 'tmc-time' + (wide ? ' w3' : '');
    if(t.timeEl.className !== cls) t.timeEl.className = cls;
    /* v154 — 60분이 넘으면 숫자 아래에 '2시간 10분' 보조 표기 */
    if(t.longEl){
      var lt = fmtLong(t.remain);
      if(t.longEl.textContent !== lt) t.longEl.textContent = lt;
      if(t.longEl.hidden !== !lt) t.longEl.hidden = !lt;
    }
    var frac = t.total > 0 ? clamp(t.remain / t.total, 0, 1) : 0;
    t.bar.style.strokeDasharray = C.toFixed(2);
    t.bar.style.strokeDashoffset = (C * (1 - frac)).toFixed(2);

    var done = t.total > 0 && t.remain <= 0.001;
    var idle = !done && t.remain >= t.total - 0.001;      /* 00:00 이거나 아직 시작 전 */
    var st = t.running ? 'run' : (done ? 'done' : (idle ? 'idle' : 'pause'));
    if(t.el.dataset.st !== st) t.el.dataset.st = st;

    var label = t.running ? '일시정지' : (done ? '다시 시작' : (idle ? '시작' : '재개'));
    if(t.goBtn.textContent !== label) t.goBtn.textContent = label;
    var act = t.running ? 'pause' : 'start';
    if(t.goBtn.dataset.act !== act) t.goBtn.dataset.act = act;
    t.goBtn.setAttribute('aria-label', t.name + ' ' + label);

    var state = t.running ? '진행 중' : (done ? '완료' : (idle ? '대기' : '일시정지'));
    if(t.stateEl.textContent !== state) t.stateEl.textContent = state;

    /* 실행 중에는 분·초 칸을 잠급니다 (+시간 버튼은 실행 중에도 쌓입니다) */
    if(t.mIn.disabled !== t.running){ t.mIn.disabled = t.running; t.sIn.disabled = t.running; }
    setMan(t);
    if(t.nameEl.getAttribute('title') !== t.name) t.nameEl.setAttribute('title', t.name);
    paintBadge();
  }

  /* ── v150 — [⏱️ 타이머] 하위 탭 배지: 지금 도는 타이머의 남은 시간(04:32) ──
     · 여러 개가 돌면 가장 먼저 끝나는 것, 도는 게 없으면 일시정지된 것의 남은 시간을 보입니다.
     · 00:00 이면 숨깁니다. 다른 탭·계산기 칸에 있어도 여기서 계속 갱신됩니다. */
  var badgeEl = document.getElementById('ctabTimerBadge');
  function paintBadge(){
    if(!badgeEl) return;
    var run = null, runLeft = Infinity, keep = null, keepLeft = Infinity;
    for(var i = 0; i < list.length; i++){
      var t = list[i];
      if(!t || t.remain <= 0.001) continue;
      if(t.running){
        if(t.remain < runLeft){ run = t; runLeft = t.remain; }
      }else if(t.remain < keepLeft){ keep = t; keepLeft = t.remain; }
    }
    var p = run || keep;
    if(!p){
      if(!badgeEl.hidden){ badgeEl.hidden = true; badgeEl.textContent = ''; badgeEl.className = 'ctab-b'; }
      return;
    }
    var txt = fmt(p.remain);
    if(badgeEl.textContent !== txt) badgeEl.textContent = txt;
    badgeEl.hidden = false;
    badgeEl.className = 'ctab-b' + (run ? ' live' : '');
    badgeEl.setAttribute('title', (p.name || '타이머') + ' · ' + (run ? '남은 시간 ' : '일시정지 · 남은 시간 ') + txt);
  }

  /* ── 동작 ── */
  function start(t){
    if(t.total <= 0){
      tmToast('시간을 먼저 설정해 주세요 — +1분 버튼이나 분:초 칸에 입력하세요');
      buzz([24, 60, 24]);
      return;
    }
    ensureAudio();
    var a = document.activeElement;
    if(a === t.mIn || a === t.sIn){ t.editing = false; try{ a.blur(); }catch(e){} }
    if(t.remain <= 0.001) t.remain = t.total;
    stopBeep();                                /* 다시 시작하면 울리던 알림음은 끊습니다(v121) */
    t.running = true;
    t.endAt = Date.now() + t.remain * 1000;
    t.el.classList.remove('flash');
    paint(t);
    buzz(10);
  }
  function pause(t){
    var rem = (t.endAt - Date.now()) / 1000;
    t.remain = clamp(rem > 0 ? rem : 0, 0, t.total);
    t.running = false;
    paint(t);
  }
  function reset(t){
    stopBeep();                                /* 초기화를 누르면 울리던 알림음을 바로 끊습니다(v121) */
    t.running = false;
    t.endAt = 0;
    t.total = 0;
    t.remain = 0;
    t.editing = false;
    t.el.classList.remove('flash');
    paint(t);
    tmToast('↺ ' + t.name + ' 초기화 — 00:00');
  }
  function finish(t){
    t.running = false;
    t.remain = 0;
    paint(t);
    t.el.classList.add('flash');
    setTimeout(function(){ t.el.classList.remove('flash'); }, 3600);
    beep();
    buzz([120, 70, 120, 70, 240]);
    tmToast('⏱ ' + t.name + ' — ' + fmt(t.total) + ' 끝났습니다', '확인');
  }
  /* +1분 · +5분 · +30분 · +60분 — 누를 때마다 쌓입니다 (실행 중에도 남은 시간이 늘어납니다) */
  function add(t, d){
    if(d <= 0) return false;
    var wasIdle = t.remain >= t.total - 0.001 || t.remain <= 0.001;
    var nt = t.total + d;
    if(nt > MAX){
      nt = MAX;
      tmToast('한 번에 999분(16시간 39분)까지 설정할 수 있어요');
    }
    var delta = nt - t.total;
    if(delta <= 0) return false;
    t.total = nt;
    if(t.running){
      t.remain += delta;
      t.endAt += delta * 1000;
    }else if(wasIdle){
      t.remain = nt;
    }else{
      t.remain = clamp(t.remain + delta, 0.001, nt);
    }
    t.el.classList.remove('flash');
    paint(t);
    return true;
  }
  function commitName(t){
    var v = String(t.nameEl.value || '').replace(/\s+/g, ' ').trim().slice(0, 30) || '타이머';
    if(t.nameEl.value !== v) t.nameEl.value = v;
    if(v !== t.name){ t.name = v; save(); paint(t); }
  }

  /* ── 원형 게이지를 누르면 분·초 칸으로 커서가 갑니다 ── */
  function openSet(t){
    if(t.running){ tmToast('일시정지 후에 시간을 바꿀 수 있어요'); return; }
    try{ t.mIn.focus(); t.mIn.select(); }catch(e){}
  }

  /* ── 카드 하나씩 연결 ── */
  function initCard(t){
    t.nameEl.addEventListener('change', function(){ commitName(t); });
    t.nameEl.addEventListener('blur', function(){ commitName(t); });
    t.nameEl.addEventListener('keydown', function(e){
      if(e.key === 'Enter'){ e.preventDefault(); t.nameEl.blur(); }
      else if(e.key === 'Escape'){ e.preventDefault(); t.nameEl.value = t.name; t.nameEl.blur(); }
    });

    t.dial.addEventListener('click', function(e){
      var tg = e.target;
      if(tg && tg.tagName === 'INPUT') return;
      openSet(t);
    });
    t.dial.addEventListener('keydown', function(e){
      if(e.target && e.target.tagName === 'INPUT') return;
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openSet(t); }
    });

    [t.mIn, t.sIn].forEach(function(inp){
      inp.addEventListener('focus', function(){
        t.editing = true;
        try{ inp.select(); }catch(e){}
      });
      inp.addEventListener('input', function(){
        /* v154 — 분 칸은 세 자리(999까지) · 초 칸은 두 자리 */
        inp.value = inp.value.replace(/\D/g, '').slice(0, inp === t.mIn ? 3 : 2);
        if(t.running) return;
        t.editing = true;
        applyMan(t);                 /* 입력 즉시 반영 */
      });
      inp.addEventListener('keydown', function(e){
        if(e.key === 'Enter'){ e.preventDefault(); e.stopPropagation(); inp.blur(); }
        else if(e.key === 'Escape'){
          e.preventDefault(); e.stopPropagation();
          t.editing = false; setMan(t); inp.blur();
        }
      });
      inp.addEventListener('blur', function(){
        setTimeout(function(){
          var a = document.activeElement;
          if(a === t.mIn || a === t.sIn) return;
          t.editing = false;
          setMan(t);                 /* '60'초처럼 넘친 값은 59로 정리해 보여 줍니다 */
        }, 0);
      });
    });

    $$('.tmc-q', t.el).forEach(function(b){
      b.addEventListener('click', function(){
        add(t, parseInt(b.getAttribute('data-add'), 10) || 0);
        buzz(6);
      });
    });

    t.goBtn.addEventListener('click', function(){
      if(t.running) pause(t); else start(t);
      buzz(7);
    });
    t.resetBtn.addEventListener('click', function(){ reset(t); buzz(7); });
  }

  /* ── 카드 목록 만들기 (처음엔 모두 00:00) ── */
  list = $$('.tm-card', panel).map(function(card){
    var id = card.getAttribute('data-tm');
    var st = saved[id] || {};
    var t = {
      id: id,
      el: card,
      nameEl: $('.tmc-name', card),
      stateEl: $('.tmc-state', card),
      dial: $('.tmc-dial', card),
      timeEl: $('.tmc-time', card),
      longEl: $('.tmc-long', card),
      mIn: $('.tmc-m', card),
      sIn: $('.tmc-s', card),
      bar: $('.tmc-dial .bar', card),
      goBtn: $('.tmc-go', card),
      resetBtn: $('.tmc-reset', card),
      total: 0,
      remain: 0,
      endAt: 0,
      running: false,
      editing: false,
      name: ''
    };
    t.name = (st.n != null && String(st.n).trim() ? String(st.n) : t.nameEl.value).slice(0, 30);
    t.nameEl.value = t.name;
    initCard(t);
    paint(t);
    return t;
  });

  /* ── 알림음 ON/OFF ── */
  var sndBtn = document.getElementById('tmrSound');
  var sndTxt = document.getElementById('tmrSoundTxt');
  function paintSound(){
    if(!sndBtn) return;
    sndBtn.classList.toggle('on', soundOn);
    sndBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    if(sndTxt) sndTxt.textContent = soundOn ? '알림음 ON' : '알림음 OFF';
  }
  if(sndBtn){
    sndBtn.addEventListener('click', function(){
      soundOn = !soundOn;
      if(!soundOn) stopBeep();                               /* 알림음 OFF — 울리던 소리도 즉시 끕니다(v121) */
      paintSound(); paintVol(); save();
      if(soundOn && ensureAudio()) tone(1040, 0, 0.09, 0.5);   /* 켜졌다는 확인음 */
      buzz(6);
    });
  }
  paintSound();

  /* ── v120 — 알림음 볼륨 슬라이더 · 🔔 Galaxy Bells 미리듣기 ── */
  var volEl = document.getElementById('tmrVol');
  var volTxt = document.getElementById('tmrVolTxt');
  var volBar = document.getElementById('tmrVolBar');
  var prevBtn = document.getElementById('tmrPrev');
  function paintVol(){
    if(volEl && parseInt(volEl.value, 10) !== volPct) volEl.value = String(volPct);
    if(volTxt) volTxt.textContent = volPct + '%';
    if(volBar) volBar.classList.toggle('off', !soundOn);
    paintPrev();
  }
  /* v121 — 울리는 동안에는 [미리듣기]가 [정지]로 바뀝입니다 */
  function paintPrev(){
    if(!prevBtn) return;
    var on = isBeeping();
    var label = on ? '정지' : '미리듣기';
    if(prevBtn.textContent !== label) prevBtn.textContent = label;
    prevBtn.classList.toggle('stop', on);
    prevBtn.setAttribute('title', on ? '울리는 알림음을 지금 멈춥니다' : '지금 볼륨으로 알림음을 미리 들어 봅니다');
  }
  if(volEl){
    volEl.addEventListener('input', function(){
      var v = parseInt(volEl.value, 10);
      volPct = clamp(isNaN(v) ? 70 : v, 0, 100);
      paintVol(); save();
    });
    /* 슬라이더에서 손을 떼면 그 볼륨으로 한 번 들려 줍니다 */
    volEl.addEventListener('change', function(){ playBells(); buzz(4); });
  }
  if(prevBtn){
    prevBtn.addEventListener('click', function(){
      if(!ensureAudio()){ tmToast('이 브라우저에서는 알림음을 낼 수 없습니다'); return; }
      if(isBeeping()){ stopBeep(); tmToast('🔕 알림음을 멈췄습니다'); buzz(4); }   /* 다시 누르면 즉시 정지(v121) */
      else { playBells(BELL_REPS_PREVIEW); buzz(5); }
    });
  }
  paintVol();
  paintPrev();

  /* ── 0.2초마다 남은 시간 다시 계산 (다른 탭에 있어도 계속) ── */
  setInterval(function(){
    var now = Date.now();
    for(var i = 0; i < list.length; i++){
      var t = list[i];
      if(!t.running) continue;
      var rem = (t.endAt - now) / 1000;
      if(rem <= 0){ finish(t); continue; }
      t.remain = rem;
      paint(t);
    }
  }, 200);

  /* 창을 다시 보면 즉시 한 번 맞춥니다(백그라운드에서 잠깐 멈췄던 화면) */
  document.addEventListener('visibilitychange', function(){
    if(document.hidden) return;
    list.forEach(function(t){ if(t.running) paint(t); });
  });

  window.__timer = { list: list, fmt: fmt, beep: beep, playBells: playBells, stopBeep: stopBeep, isBeeping: isBeeping };
  /* ── v168 — 홈 [타이머 60분] 타일: 한 번에 설정해 바로 시작 ──
     · 아직 안 쓴 카드(00:00·대기)를 먼저 골라 그 카드에 시간을 넣고 시작합니다.
     · 세 카드가 모두 실행 중이거나 일시정지 상태이면 그 타이머를 건드리지 않고 안내만 띄웁니다. */
  window.__timerQuick = function(min){
    var m = Math.round(Number(min) || 0);
    if(m <= 0) return false;
    var t = null, i;
    for(i = 0; i < list.length; i++){
      if(!list[i].running && list[i].remain <= 0.001){ t = list[i]; break; }
    }
    if(!t){
      tmToast('타이머 3개가 모두 사용 중 — 01 타이머에서 직접 시작하세요');
      return false;
    }
    t.total = 0;
    t.remain = 0;
    t.endAt = 0;
    t.el.classList.remove('flash');
    add(t, m * 60);
    start(t);
    tmToast('⏱ ' + t.name + ' — ' + m + '분 시작');
    return true;
  };
})();

