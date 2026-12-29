
/* ══════════ 탭 순서 · 시작 탭 설정 (v104 → v105 드래그 → v106 번호 재매김 → v2.2.23 N-ERP 2단) ══════════
   · 사용자마다 자주 쓰는 탭이 달라서, 10개 탭의 순서·숨김과 '앱을 켤 때 열 탭'을
     이 브라우저(localStorage.sangrokTabOrder.v1)에 저장합니다. 서버로 보내지 않습니다.
   · v2.2.23 — 설정 창을 1번 시안(N-ERP 2단 분리형)으로 바꿨습니다.
     위 칸 「화면에 표시할 탭」 = prefs.order (번호·⌃⌄·✕, 행 전체 끌기)
     아래 칸 「숨긴 탭」       = prefs.hidden (점선 칩 → 누르면 표시 탭 맨 아래로)
     저장 모양은 그대로 { order, hidden, start } 입니다 — 숨긴 탭은 order 에서 빼고 hidden 에만 둡니다
     (옛 저장본에 숨긴 탭이 order 에 남아 있어도 load() 가 한 번 정리합니다).
   · 저장 모양: { order:['memo','calc',...], hidden:['edu'], start:'last'|'first'|'tab:calc' }
   · 화면의 탭 버튼을 그대로 옮기고(appendChild) 숨기므로, 탭 전환 코드는 손대지 않습니다.
   · v106 — 앞 번호(tnum)는 보이는 탭 순서대로 00부터 다시 매깁니다(순서를 옮겨도 안 뒤죽박죽). */
(function(){
  'use strict';
  var KEY = 'sangrokTabOrder.v1';
  /* v2.2.20 — 「SNPS 목표」는 메인 탭에서 빠져 08 개인 MBO 안의 하위 탭이 됐습니다.
     남은 탭 번호를 00~08 로 다시 매겼습니다.
     v2.2.30 — 04 유용한 정보의 '유심 각인 모델 확인' 서브 탭을 메인 탭 09 로 승격(홈 + 00~09 = 11개).
     v2.2.103 — 10 실전 꿀팁 탭 제거 — 옛 저장본에 남은 'tips' 는 모르는 탭 ID 로 버립니다. */
  var DEFS = [
    ['home', '', '홈(이번 주가 올해 마지막 주!! 연말 마무리 잘 하세요)'],
    ['memo', '00', '메모장'],
    ['calc', '01', '계산기·타이머'],
    ['repair', '02', '예상수리비'],
    ['sch', '03', '발송 스케줄'],
    ['info', '04', '유용한 정보'],
    ['qr', '05', 'QR 안내'],
    ['park', '06', '주차할인'],
    ['mbo', '07', '개인 MBO'],
    ['edu', '08', '업무교육자료'],
    ['usimcode', '09', '유심 각인'],
    /* v2.6.0 — 10 송수신 · 송수화 판별기 (신규 메인 탭 · 홈 + 00~10 = 12개) */
    ['rf', '10', '송수신']
  ];
  var META = {};
  var DEFAULT_ORDER = [];
  DEFS.forEach(function(d){ META[d[0]] = { no: d[1], label: d[2], el: null }; DEFAULT_ORDER.push(d[0]); });
  var nav = document.querySelector('.tabs');
  if(!nav) return;
  /* v2.6.0 — 탭이 11개(홈 + 00~10)가 되어 상단 내비를 6열 × 2줄로 (css/rf.css 의 #tabsNav.rf11) */
  nav.classList.add('rf11');
  Array.prototype.forEach.call(nav.querySelectorAll('.tab'), function(b){
    var id = b.getAttribute('data-tab');
    if(META[id]) META[id].el = b;
  });

  var prefs = null;
  var migrated = false;        /* v2.2.20 — 옛 'tab:snps' 시작 탭을 옮겼으면 저장본도 고칩니다 */
  var cleaned = false;         /* v2.2.27 — 저장본에 남은 모르는 탭 ID(예: 제거된 서비스 용어집)를 버렸으면 저장본도 정리 */

  function defaultPrefs(){
    return { order: DEFAULT_ORDER.slice(), hidden: [], start: 'last' };
  }
  function load(){
    var p = null;
    try{ p = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){ p = null; }
    var order = [];
    if(p && Object.prototype.toString.call(p.order) === '[object Array]'){
      p.order.forEach(function(id){
        if(META[id]){ if(order.indexOf(id) < 0) order.push(id); }
        else cleaned = true;
      });
    }
    /* v126 — 저장된 순서에 없던 새 탭(홈)은 기본 자리(맨 앞)에 끼워 넣습니다.
       기존에 쓰던 순서·숨김·시작 탭은 그대로 둡니다. */
    DEFAULT_ORDER.forEach(function(id, di){
      if(order.indexOf(id) >= 0) return;
      var at = order.length, k, j;
      for(k = di + 1; k < DEFAULT_ORDER.length; k++){
        j = order.indexOf(DEFAULT_ORDER[k]);
        if(j >= 0){ at = j; break; }
      }
      order.splice(at, 0, id);
    });
    var hidden = [];
    if(p && Object.prototype.toString.call(p.hidden) === '[object Array]'){
      p.hidden.forEach(function(id){
        if(META[id]){ if(hidden.indexOf(id) < 0) hidden.push(id); }
        else cleaned = true;
      });
    }
    var start = 'last';
    if(p && typeof p.start === 'string'){
      if(p.start === 'first' || p.start === 'last') start = p.start;
      else if(p.start.indexOf('tab:') === 0){
        var sid = p.start.slice(4);
        /* v2.2.20 — 03 SNPS 목표는 08 개인 MBO 안의 하위 탭으로 들어갔습니다.
           예전에 '앱을 켜면 SNPS 목표'로 저장해 둔 브라우저는 개인 MBO 로 옮기고,
           그 안의 📊 SNPS 목표 칸을 바로 열어 줍니다(저장본도 새 값으로 고쳐 둡니다). */
        if(sid === 'snps'){ sid = 'mbo'; window.__mboSubWant = 'snps'; migrated = true; }
        if(META[sid]) start = 'tab:' + sid;
        else cleaned = true;
      }
    }
    /* v2.2.23 — 숨긴 탭은 순서 목록에서 빼고 「숨긴 탭」 칸에만 둡니다(옛 저장본도 이 모양으로 정리).
       홈은 ★ 맨 앞 고정 — 뒤로 가 있으면 맨 앞으로 당기고, 숨김 목록에서는 빼냅니다. */
    hidden = hidden.filter(function(id){ return id !== 'home'; });
    hidden.forEach(function(id){
      var k = order.indexOf(id);
      if(k >= 0) order.splice(k, 1);
    });
    var hi = order.indexOf('home');
    if(hi > 0){ order.splice(hi, 1); order.unshift('home'); }
    else if(hi < 0){ order.unshift('home'); }
    prefs = { order: order, hidden: hidden, start: start };
  }
  function save(){
    try{ localStorage.setItem(KEY, JSON.stringify(prefs)); }catch(e){}
  }
  /* 탭 버튼을 저장된 순서대로 다시 늘어놓고, 숨김은 hidden 속성으로 */
  function apply(){
    /* v2.2.23 — 순서 목록(보이는 탭)대로 늘어놓고, 숨긴 탭은 hidden 속성만 켭니다 */
    prefs.order.forEach(function(id){
      var m = META[id];
      if(!m || !m.el) return;
      m.el.hidden = false;
      nav.appendChild(m.el);
    });
    prefs.hidden.forEach(function(id){
      var m = META[id];
      if(!m || !m.el) return;
      m.el.hidden = true;
      nav.appendChild(m.el);
    });
    renumber();
    ensureActiveVisible();
  }
  function ensureActiveVisible(){
    var act = nav.querySelector('.tab.on');
    if(act && act.hidden){
      var first = nav.querySelector('.tab:not([hidden])');
      if(first) first.click();
    }
  }
  function firstVisible(){
    var first = nav.querySelector('.tab:not([hidden])');
    return first ? first.getAttribute('data-tab') : 'calc';
  }
  function isHidden(id){ return prefs.hidden.indexOf(id) >= 0; }
  /* v106 — 앞 번호는 순서를 바꿀 때마다 다시 매깁니다. 보이는 탭만 00, 01, 02 …,
     숨긴 탭은 번호를 비웁니다(목록에서는 '–'). */
  function numbers(){
    var n = {}, i = 0;
    prefs.order.forEach(function(id){
      if(!META[id]) return;
      /* v126 → v137 — 홈은 탭 이름에 번호를 붙이지 않습니다(늘 맨 앞 대시보드).
         기존 탭 번호(00 메모장·01 계산기 …)는 그대로 둡니다. */
      if(id === 'home'){ n[id] = ''; return; }
      if(isHidden(id)){ n[id] = ''; return; }
      n[id] = (i < 10 ? '0' : '') + i;
      i++;
    });
    return n;
  }
  function renumber(){
    var n = numbers();
    DEFS.forEach(function(d){
      var m = META[d[0]];
      if(!m || !m.el) return;
      var s = m.el.querySelector('.tnum');
      if(s && s.textContent !== (n[d[0]] || '')) s.textContent = n[d[0]] || '';
      var name = (n[d[0]] ? n[d[0]] + ' ' : '') + m.label;
      if(m.el.getAttribute('aria-label') !== name) m.el.setAttribute('aria-label', name);
    });
    return n;
  }
  /* 시작 탭: 'last' 는 빈 문자열(부르는 쪽이 마지막 보던 탭을 씁니다) */
  function startTabId(){
    if(prefs.start === 'first') return firstVisible();
    if(prefs.start.indexOf('tab:') === 0){
      var id = prefs.start.slice(4);
      return META[id] ? id : firstVisible();
    }
    return '';
  }

  /* ── 설정 카드 ── */
  var modal = document.getElementById('tabModal');
  var listEl = document.getElementById('tmList');
  var holdEl = document.getElementById('tmHold');
  var countShownEl = document.getElementById('tmShownN');
  var countHiddenEl = document.getElementById('tmHiddenN');
  var startEl = document.getElementById('tmStart');
  var btn = document.getElementById('tabEditBtn');
  var closeBtn = document.getElementById('tmClose');
  var resetBtn = document.getElementById('tmReset');
  var doneBtn = document.getElementById('tmDone');

  function el(tag, cls, text){
    var n = document.createElement(tag);
    if(cls) n.className = cls;
    if(text != null) n.textContent = text;
    return n;
  }
  /* v2.2.23 — 시작 탭 목록: 화면에 보이는 탭을 순서대로, 번호를 붙여 보여 줍니다.
     저장된 시작 탭이 숨긴 탭을 가리키면 그 항목도 넣고 '(숨김)'으로 알려 줍니다. */
  function fillStart(){
    if(!startEl) return;
    var n = numbers();
    var keep = prefs.start;
    startEl.innerHTML = '';
    var opts = [
      ['last', '마지막에 보던 탭 (기본)'],
      ['first', '맨 앞 탭']
    ];
    prefs.order.forEach(function(id){
      var m = META[id];
      if(!m || !m.el) return;
      opts.push(['tab:' + id, '고정 · ' + (n[id] ? n[id] + ' ' : '') + m.label]);
    });
    if(keep.indexOf('tab:') === 0 && prefs.hidden.indexOf(keep.slice(4)) >= 0 && META[keep.slice(4)]){
      opts.push([keep, '고정 · ' + META[keep.slice(4)].label + ' (숨김)']);
    }
    opts.forEach(function(o){
      var op = el('option', '', o[1]);
      op.value = o[0];
      startEl.appendChild(op);
    });
    startEl.value = keep;
    if(startEl.value !== keep) startEl.value = 'last';
  }
  /* 시안과 같이 화살표는 글자 대신 SVG 셰브론 — 폰트에 따라 크기가 들쭉날쭉하지 않게 */
  var CH_UP = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 7.6L6 4.2l3.4 3.4"/></svg>';
  var CH_DN = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 4.4L6 7.8l3.4-3.4"/></svg>';
  function actionBtn(cls, html, act, label){
    var b = el('button', cls);
    b.type = 'button';
    b.innerHTML = html;
    if(act) b.setAttribute('data-act', act);
    if(label) b.setAttribute('aria-label', label);
    return b;
  }
  /* 위 칸 — 화면에 표시할 탭. 행 전체를 잡아 끌어도 옮겨집니다(손잡이 없음). */
  function render(){
    if(!listEl) return;
    listEl.innerHTML = '';
    var num = numbers();
    prefs.order.forEach(function(id, i){
      var m = META[id];
      if(!m || !m.el) return;
      var fixed = (id === 'home');                  /* v2.2.23 — 홈은 ★ 맨 앞 고정 */
      var row = el('div', 'tm-row' + (fixed ? ' fixed' : ''));
      row.setAttribute('role', 'listitem');
      row.setAttribute('data-id', id);
      if(fixed) row.setAttribute('data-fixed', '1');
      row.setAttribute('tabindex', '0');            /* 마우스가 없으면 포커스 후 ↑ ↓ 키로 */
      row.setAttribute('aria-label', m.label + ' · ' + (i + 1) + '번째');
      row.addEventListener('keydown', function(e){
        if(fixed) return;
        if(e.key === 'ArrowUp' || e.key === 'ArrowDown'){
          e.preventDefault();
          moveRow(id, e.key === 'ArrowUp' ? -1 : 1);
        }
      });
      /* v137 — 홈은 번호 대신 ★(늘 맨 앞) */
      row.appendChild(el('span', 'tm-no', fixed ? '★' : (num[id] || '–')));
      var nm = el('span', 'tm-name');
      nm.appendChild(el('span', '', m.label));
      if(fixed) nm.appendChild(el('i', 'tm-tag', '맨 앞 고정'));
      row.appendChild(nm);

      var acts = el('span', 'tm-acts');
      var up = actionBtn('tm-b', CH_UP, 'up', m.label + ' 위로');
      up.disabled = (i <= 1 || fixed);              /* 홈 바로 뒤 행은 더 올릴 곳이 없습니다 */
      up.addEventListener('click', function(){ move(i, -1); });
      acts.appendChild(up);

      var dn = actionBtn('tm-b', CH_DN, 'down', m.label + ' 아래로');
      dn.disabled = (i === prefs.order.length - 1 || fixed);
      dn.addEventListener('click', function(){ move(i, 1); });
      acts.appendChild(dn);

      if(!fixed){
        var eye = actionBtn('tm-b hide', '✕', 'hide', m.label + ' 숨기기');
        eye.title = m.label + ' — 상단 메뉴에서 숨깁니다';
        eye.addEventListener('click', function(){ hideTab(id); });
        acts.appendChild(eye);
      }
      row.appendChild(acts);
      listEl.appendChild(row);
    });
    renderHold();
    fillStart();
  }
  /* 아래 칸 — 숨긴 탭 보관함. 칩을 누르면 표시 탭 맨 아래로 돌아옵니다. */
  function renderHold(){
    if(holdEl) holdEl.innerHTML = '';
    if(holdEl){
      if(!prefs.hidden.length){
        holdEl.appendChild(el('span', 'empty', '숨긴 탭이 없습니다 — 모든 탭이 상단 메뉴에 보입니다.'));
      }
      prefs.hidden.forEach(function(id){
        var m = META[id];
        if(!m) return;
        var chip = el('button', 'tm-chip');
        chip.type = 'button';
        chip.setAttribute('data-id', id);
        chip.setAttribute('role', 'listitem');
        chip.setAttribute('aria-label', m.label + ' 다시 화면에 추가');
        chip.title = m.label + ' — 눌러서 화면에 다시 추가';
        chip.appendChild(el('span', 'nm', m.label));
        chip.appendChild(el('span', 'add', '＋ 화면에 추가'));
        chip.addEventListener('click', function(){ showTab(id); });
        holdEl.appendChild(chip);
      });
    }
    if(countShownEl) countShownEl.textContent = String(prefs.order.length);
    if(countHiddenEl) countHiddenEl.textContent = String(prefs.hidden.length);
  }
  function hideTab(id){
    if(id === 'home') return;                        /* 홈은 늘 맨 앞 고정 — 숨기지 않습니다 */
    var i = prefs.order.indexOf(id);
    if(i >= 0) prefs.order.splice(i, 1);
    if(prefs.hidden.indexOf(id) < 0) prefs.hidden.push(id);
    save(); apply(); render();
  }
  function showTab(id){
    var i = prefs.hidden.indexOf(id);
    if(i < 0) return;
    prefs.hidden.splice(i, 1);
    if(prefs.order.indexOf(id) < 0) prefs.order.push(id);   /* 표시 탭 맨 아래로 복귀 */
    save(); apply(); render();
  }
  function move(i, dir, keepRow){
    var j = i + dir;
    if(j < 0 || j >= prefs.order.length) return;
    /* v2286 — ★홈은 맨 앞 고정 — 키보드 ↑ 로 첫 이동 가능 행(2번째 행)을 올려도 홈과 자리를 바꾸지 않습니다 */
    if(prefs.order[i] === 'home' || prefs.order[j] === 'home') return;
    var t = prefs.order[i];
    prefs.order[i] = prefs.order[j];
    prefs.order[j] = t;
    save(); apply(); render();
    /* 단추로 옮겼으면 그 단추에, 키보드로 옮겼으면 줄에 초점을 남겨 ↑ ↓ 를 이어서 쓸 수 있게 */
    focusRow(t, keepRow ? null : (dir < 0 ? 'up' : 'down'));
  }
  function moveRow(id, dir){
    var i = prefs.order.indexOf(id);
    if(i < 0) return;
    move(i, dir, true);
  }
  function focusRow(id, act){
    var row = listEl ? listEl.querySelector('.tm-row[data-id="' + id + '"]') : null;
    if(!row) return;
    var b = act ? row.querySelector('.tm-b[data-act="' + act + '"]') : null;
    try{ if(b && !b.disabled) b.focus(); else row.focus(); }catch(e){}
  }

  /* ── v105 → v106 · 마우스로 잡아 끌어 순서 바꾸기 (상단 탭 바 · 설정 카드) ──
     · Pointer Events 로 6px 넘게 움직여야 드래그로 봅니다(그 전까지는 평범한 클릭).
     · v106 — '대충 옆에 놓아도 바뀌게': 포인터가 지나온 칸 수를 세어 끼워 넣으므로
       탭 사이 빈틈이나 탭 바 바깥 여백(위아래좌우 40px)에 놓아도 가장 가까운 자리로 들어갑니다.
     · 마우스·펜만 반응합니다. 손가락 터치는 지금처럼 탭을 눌러 전환하고,
       설정 카드에서는 ↑/↓ 버튼을 씁니다(목록 스크롤과 엉키지 않게). */
  var DRAG_MIN = 6;
  var DROP_SLACK = 40;            /* 탭 바·목록 바깥으로 이만큼까지는 같은 줄로 봅니다 */
  var drag = null;
  var suppressClickUntil = 0;

  function toast(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._t);
    t._t = setTimeout(function(){ t.classList.remove('show'); }, 1600);
  }
  function mouseLike(e){
    return !e.pointerType || e.pointerType === 'mouse' || e.pointerType === 'pen';
  }
  function visibleIds(){
    return prefs.order.filter(function(id){ return !isHidden(id); });
  }
  function tabEls(){
    return Array.prototype.filter.call(nav.querySelectorAll('.tab'), function(b){ return !b.hidden; });
  }
  function rowEls(){
    return listEl ? Array.prototype.slice.call(listEl.querySelectorAll('.tm-row')) : [];
  }
  /* 포인터에서 가장 가까운 '다른 칸'을 찾아 그 칸 자리로 바로 끼워 넣습니다 (v107).
     · 반절(before/after)로 나누지 않습니다 — 옆 칸에 살짝만 걸쳐도 그 자리로 쏙 들어갑니다.
       (3번 탭을 2번 탭 위로 끌면 2번 칸 어디에 놓아도 바로 2번 자리로 → 한 칸 더 갈 필요 없음)
     · 앞뒤는 원래 자리로 정합니다: 뒤에서 앞으로 왔으면 그 칸 앞, 앞에서 뒤로 왔으면 그 칸 뒤.
     · 먼저 포인터가 있는 줄(행)을 고릅니다 — 탭 바가 두 줄로 접혀도 엉뚱한 줄로 새지 않게.
     · vertical=true 면 순서 카드처럼 위아래로 놓는 목록에 씁니다. */
  function dropSlot(els, px, py, vertical, dragId){
    var items = [], i, el0, id, r, fromIdx = -1;
    for(i = 0; i < els.length; i++){
      el0 = els[i];
      id = el0.getAttribute('data-tab') || el0.getAttribute('data-id');
      if(id === dragId){ fromIdx = i; continue; }
      r = el0.getBoundingClientRect();
      if(!r.width && !r.height) continue;
      items.push({ el: el0, idx: i, cx: r.left + r.width / 2, cy: r.top + r.height / 2 });
    }
    if(!items.length || fromIdx < 0) return null;
    var perp = vertical ? px : py;             /* 줄을 고르는 축 */
    var near = Infinity;
    for(i = 0; i < items.length; i++){
      var d = Math.abs(perp - (vertical ? items[i].cx : items[i].cy));
      if(d < near) near = d;
    }
    var line = items.filter(function(it){
      return Math.abs(perp - (vertical ? it.cx : it.cy)) <= near + 1;
    });
    var pos = vertical ? py : px;              /* 그 줄에서 커서에 가장 가까운 칸 */
    var best = line[0], bestD = Infinity;
    for(i = 0; i < line.length; i++){
      var dd = Math.abs(pos - (vertical ? line[i].cy : line[i].cx));
      if(dd < bestD){ bestD = dd; best = line[i]; }
    }
    /* 뒤에서 앞으로 왔으면 타깃 앞, 앞에서 뒤로 왔으면 타깃 뒤 */
    var at = items.indexOf(best) + (fromIdx < best.idx ? 1 : 0);
    var ordered = items.map(function(it){ return it.el; });
    return { els: ordered, at: at, hi: best.el };
  }
  /* 탭 바(또는 순서 목록) 근처인지 — 상하좌우 DROP_SLACK 만큼 여유를 둡니다 */
  function nearBar(box, px, py){
    return !!box && px >= box.left - DROP_SLACK && px <= box.right + DROP_SLACK &&
                    py >= box.top - DROP_SLACK && py <= box.bottom + DROP_SLACK;
  }
  function dragBox(kind){
    if(kind === 'tabs') return nav.getBoundingClientRect();
    return listEl ? listEl.getBoundingClientRect() : null;
  }
  function slotAt(kind, id, px, py){
    var els = kind === 'tabs' ? tabEls() : rowEls();
    if(!nearBar(dragBox(kind), px, py)) return null;
    return dropSlot(els, px, py, kind === 'rows', id);
  }
  function clearMarks(){
    var t = tabEls();
    for(var i = 0; i < t.length; i++) t[i].classList.remove('drop-on');
    var r = rowEls();
    for(var j = 0; j < r.length; j++) r[j].classList.remove('drop-on');
  }
  /* 놓일 자리 표시 — 들어갈 타깃 칸 전체를 진한 파란 박스로 (v107) */
  function markSlot(slot){
    if(!slot) return;
    var el0 = slot.hi || slot.els[slot.at] || slot.els[slot.els.length - 1];
    if(el0) el0.classList.add('drop-on');
  }
  /* 숨긴 탭은 제자리에 두고, 보이는 탭 칸에만 새 순서를 채웁니다 (바뀌면 true) */
  function applyVisibleOrder(visIds){
    var order = prefs.order.slice(), k = 0;
    for(var i = 0; i < order.length; i++){
      if(isHidden(order[i])) continue;
      order[i] = visIds[k++];
    }
    /* ★ 홈은 맨 앞 고정 — 탭 바에서 끌어도 첫 칸은 홈입니다 */
    var hk = order.indexOf('home');
    if(hk > 0){ order.splice(hk, 1); order.unshift('home'); }
    var same = order.join('|') === prefs.order.join('|');
    prefs.order = order;
    return !same;
  }
  function startDrag(e){
    if(drag) return;
    if(e.button !== undefined && e.button !== 0) return;
    if(!mouseLike(e)) return;
    var tgt = e.target;
    var tab = tgt && tgt.closest ? tgt.closest('.tab') : null;
    if(tab && nav.contains(tab) && !tab.hidden){
      drag = { kind: 'tabs', host: tab, id: tab.getAttribute('data-tab'),
               x: e.clientX, y: e.clientY, active: false, slot: null };
      return;
    }
    var row = tgt && tgt.closest ? tgt.closest('.tm-row') : null;
    if(row && listEl && listEl.contains(row)){
      if(row.getAttribute('data-fixed')) return;              /* ★ 홈은 맨 앞 고정 — 끌지 않습니다 */
      if(tgt.closest('button')) return;                        /* ⌃ ⌄ ✕ 단추는 그대로 누르게 */
      drag = { kind: 'rows', host: row, id: row.getAttribute('data-id'),
               x: e.clientX, y: e.clientY, active: false, slot: null };
    }
  }
  function onMove(e){
    if(!drag) return;
    if(!drag.active){
      if(Math.abs(e.clientX - drag.x) < DRAG_MIN && Math.abs(e.clientY - drag.y) < DRAG_MIN) return;
      drag.active = true;
      drag.host.classList.add('dragging');
      if(drag.kind === 'tabs') nav.classList.add('dragging');
      else if(listEl) listEl.classList.add('dragging');
    }
    var slot = slotAt(drag.kind, drag.id, e.clientX, e.clientY);
    clearMarks();
    drag.slot = slot;
    if(slot) markSlot(slot);
    if(e.cancelable) e.preventDefault();
  }
  function endDrag(applyIt, ev){
    if(!drag) return;
    var d = drag;
    drag = null;
    d.host.classList.remove('dragging');
    nav.classList.remove('dragging');
    if(listEl) listEl.classList.remove('dragging');
    clearMarks();
    if(!d.active) return;               /* 움직임이 없었으면 그냥 클릭 */
    /* 놓는 순간의 좌표로 한 번 더 판정 — 마지막 move 가 등록되지 않았어도 대충 놓은 자리로 */
    if(applyIt && ev && typeof ev.clientX === 'number'){
      var at2 = slotAt(d.kind, d.id, ev.clientX, ev.clientY);
      if(at2) d.slot = at2;
    }
    if(!applyIt || !d.slot){ suppressClickUntil = Date.now() + 320; return; }
    var ids = d.slot.els.map(function(el0){
      return el0.getAttribute('data-tab') || el0.getAttribute('data-id');
    });
    var arr = ids.slice();
    arr.splice(d.slot.at, 0, d.id);
    var changed = false;
    if(d.kind === 'tabs'){
      changed = applyVisibleOrder(arr);
    } else if(arr.join('|') !== prefs.order.join('|')){
      /* ★ 홈은 맨 앞 고정 — 어디에 놓아도 첫 칸은 홈입니다 */
      var hk = arr.indexOf('home');
      if(hk > 0){ arr.splice(hk, 1); arr.unshift('home'); }
      prefs.order = arr;
      changed = true;
    }
    /* apply() 가 숨긴 활성 탭을 대신 누를 수 있으므로, 그 클릭이 끝난 뒤에 막습니다 */
    suppressClickUntil = Date.now() + 320;   /* 드래그 뒤 따라오는 클릭으로 탭이 바뀌지 않게 */
    if(!changed) return;
    save();
    apply();
    if(d.kind === 'rows') render();
    toast('탭 순서를 저장했습니다');
  }

  nav.addEventListener('pointerdown', startDrag);
  if(listEl) listEl.addEventListener('pointerdown', startDrag);
  document.addEventListener('pointermove', onMove, { passive: false });
  document.addEventListener('pointerup', function(e){ endDrag(true, e); });
  document.addEventListener('pointercancel', function(){ endDrag(false); });
  /* 드래그가 끝난 직후의 클릭 한 번은 삼킵니다(탭 전환·버튼 오작동 방지) */
  nav.addEventListener('click', function(e){
    if(Date.now() < suppressClickUntil){
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  function open(){
    if(!modal) return;
    render();
    modal.hidden = false;
    if(closeBtn) closeBtn.focus();
  }
  function close(){
    if(modal) modal.hidden = true;
    /* v2219 — [탭 순서]가 [⋯ 더보기] 메뉴 안으로 들어와, 메뉴가 닫혀 있으면
       버튼이 화면에 없습니다. 그때는 메뉴 단추(⋯)로 초점을 돌려줍니다. */
    if(btn){
      var back = (window.__moreMenu && window.__moreMenu.focusOwner) ? window.__moreMenu.focusOwner(btn) : false;
      if(!back){ try{ btn.focus(); }catch(e){} }
    }
  }

  if(btn) btn.addEventListener('click', open);
  if(closeBtn) closeBtn.addEventListener('click', close);
  if(doneBtn) doneBtn.addEventListener('click', close);
  if(resetBtn) resetBtn.addEventListener('click', function(){
    prefs = defaultPrefs();
    save(); apply(); render();
  });
  if(startEl) startEl.addEventListener('change', function(){
    prefs.start = startEl.value;
    save();
  });
  if(modal) modal.addEventListener('click', function(e){ if(e.target === modal) close(); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modal && !modal.hidden) close();
  });

  load();
  if(migrated || cleaned) save();   /* v2.2.20 옛 시작 탭 · v2.2.27 모르는 탭 ID 를 한 번 고쳐 둡니다 */
  apply();
  window.__tabPrefs = {
    startTabId: startTabId,
    firstVisible: firstVisible,
    isHidden: isHidden,
    open: open,
    close: close,
    /* 확인용(읽기 전용) — 이 좌표에 놓으면 어느 탭 앞/뒤로 들어가는지 알려 줍니다 */
    probeDrop: function(px, py){
      var slot = slotAt('tabs', '', px, py);
      if(!slot) return null;
      var ids = slot.els.map(function(el0){ return el0.getAttribute('data-tab'); });
      return { at: slot.at, ids: ids,
               before: slot.at < ids.length ? ids[slot.at] : null,
               after: slot.at >= ids.length ? ids[ids.length - 1] : null };
    }
  };
})();
