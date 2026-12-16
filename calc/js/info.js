/* ══════════════════ 4페이지 · 유용한 정보 서브 탭 (방수 포인트·달성률·IMEI·기술자격·할인 승인 기준) ══════════════════ */
(function(){
  /* v2219 — 하위 메뉴 칩(.itab) 중 data-isub 가 있는 것만 서브 탭입니다.
     [⚡ 충전 판별] [🌐 모델코드] [💧 침수·방수] 칩은 창을 여는 도구라 data-isub 가 없어
     여기서 빠집니다(누르면 kq.js 가 그대로 창을 엽니다). */
  const tabs = document.querySelectorAll('#page-info .itab[data-isub]');
  if(!tabs.length) return;
  const panels = {
    ment: document.getElementById('isub-ment'),
    water: document.getElementById('isub-water'),
    grade: document.getElementById('isub-grade'),
    imei: document.getElementById('isub-imei'),
    qual: document.getElementById('isub-qual'),
    auth: document.getElementById('isub-auth'),
    ops: document.getElementById('isub-ops'),
    usim: document.getElementById('isub-usim'),
    pc: document.getElementById('isub-pc'),
    dgopt: document.getElementById('isub-dgopt'),
    secunlock: document.getElementById('isub-secunlock'),
    watch: document.getElementById('isub-watch'),
    usimcode: document.getElementById('isub-usimcode'),
    wcharge: document.getElementById('isub-wcharge')
  };
  const SUB_KEY = 'sangrokLastSubtab';
  function readSub(){ try{ return localStorage.getItem(SUB_KEY) || ''; }catch(e){ return ''; } }
  function pick(name){
    /* v2.2.27 — 서비스 용어집 탭 제거: 예전 저장본(sangrokLastSubtab='glossary')은
       아래 기본값(water)으로 안전하게 정리됩니다. panels 에 다시 들어오면 그대로 열립니다. */
    if(!panels[name]) name = 'water';
    try{ localStorage.setItem(SUB_KEY, name); }catch(e){}
    tabs.forEach(t => {
      const on = t.dataset.isub === name;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Object.keys(panels).forEach(k => {
      if(!panels[k]) return;
      const on = k === name;
      panels[k].classList.toggle('on', on);
      if(on) panels[k].scrollTop = 0;
    });
  }
  tabs.forEach(t => t.addEventListener('click', () => pick(t.dataset.isub)));

  /* ── v127 — 전역 통합검색(Ctrl+K): 하위 탭으로 바로 이동 ──
     서버 자료(규정)는 이미 받아 둔 화면이 있을 때만 그 화면을 열어 줍니다. */
  window.__infoJump = function(sub, q, anchor){
    pick(sub || 'water');
    if(q != null && sub === 'water'){
      const w = document.getElementById('infQ');
      if(w){ w.value = q; try{ w.dispatchEvent(new Event('input')); }catch(e){} }
    }
    /* v225 — 통합검색에서 알뜰폰 사업자를 찾았으면 그 카드(10번)로 바로 내립니다 */
    if(anchor){
      setTimeout(function(){
        const el = document.getElementById(anchor);
        const pane = panels[sub || 'water'] || null;
        if(!el) return;
        try{
          if(pane) pane.scrollTop += el.getBoundingClientRect().top - pane.getBoundingClientRect().top - 6;
        }catch(e){}
      }, 60);
    }
  };
  /* 옛 '#tel' 링크로 들어오면 통신사 비교 탭을 펼칩니다 */
  if(window.__startSubtab) pick(window.__startSubtab);
  else if(/^#(tel|call|tab6|6)$/.test(location.hash)) pick('ops');
  else { const s = readSub(); if(s) pick(s); }   /* 마지막에 보던 서브 탭 */
})();

/* ══════════════════ 4페이지 · 개발자 옵션 검색 (v96) — 항목·섹션 즉시 필터 ══════════════════ */
(function(){
  var root = document.getElementById('isub-dgopt');
  if(!root) return;
  var q = document.getElementById('dgoQ');
  var clr = document.getElementById('dgoClear');
  var cnt = document.getElementById('dgoCount');
  var empty = document.getElementById('dgoEmpty');
  var secs = Array.prototype.slice.call(root.querySelectorAll('.dgo-sec'));
  var total = root.querySelectorAll('.dgo-item').length;
  secs.forEach(function(s){ s.__items = Array.prototype.slice.call(s.querySelectorAll('.dgo-item')); });
  function norm(s){ return String(s || '').toLowerCase().replace(/\s+/g, ''); }
  function apply(){
    var k = norm(q ? q.value : '');
    var shown = 0;
    secs.forEach(function(s){
      var hit = 0;
      s.__items.forEach(function(it){
        var hay = norm((it.textContent || '') + ' ' + (it.getAttribute('data-k') || ''));
        var on = !k || hay.indexOf(k) >= 0;
        it.hidden = !on;
        if(on) hit++;
      });
      s.hidden = !hit;
      shown += hit;
      var tag = s.querySelector('.dgo-tag');
      if(tag) tag.textContent = k ? (hit + ' / ' + s.__items.length) : (s.__items.length + '개');
    });
    if(cnt) cnt.textContent = k ? (shown + ' / ' + total + '개') : (total + '개 항목');
    if(empty) empty.hidden = shown !== 0;
    if(clr) clr.classList.toggle('on', !!k);
  }
  if(q){
    q.addEventListener('input', apply);
    q.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ q.value = ''; apply(); } });
  }
  if(clr) clr.addEventListener('click', function(){ if(q){ q.value = ''; apply(); q.focus(); } });
  apply();
})();

/* ══════════════════ 05 보안솔루션해제(수리모드) 검색 · 값 복사 (v98) ══════════════════ */
(function(){
  var root = document.getElementById('isub-secunlock');
  if(!root) return;
  var q = document.getElementById('secQ');
  var clr = document.getElementById('secClear');
  var cnt = document.getElementById('secCount');
  var empty = document.getElementById('secEmpty');
  var secs = Array.prototype.slice.call(root.querySelectorAll('.sec-sec'));
  var total = secs.length;
  function norm(s){ return String(s || '').toLowerCase().replace(/\s+/g, ''); }
  var keys = secs.map(function(s){ return norm((s.textContent || '') + ' ' + (s.getAttribute('data-k') || '')); });
  function apply(){
    var k = norm(q ? q.value : '');
    var shown = 0;
    secs.forEach(function(s, i){
      var on = !k || keys[i].indexOf(k) >= 0;
      s.hidden = !on;
      if(on) shown++;
    });
    if(cnt) cnt.textContent = k ? (shown + ' / ' + total + '개 가이드') : (total + '개 가이드');
    if(empty) empty.hidden = shown !== 0;
    if(clr) clr.classList.toggle('on', !!k);
  }
  if(q){
    q.addEventListener('input', apply);
    q.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ q.value = ''; apply(); } });
  }
  if(clr) clr.addEventListener('click', function(){ if(q){ q.value = ''; apply(); q.focus(); } });

  /* 복사 버튼 — Retail-9102 · M729Q16K8545 · k zone 글번호 */
  root.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.sec-cp') : null;
    if(!b) return;
    var v = b.getAttribute('data-copy') || '';
    var done = function(){
      b.classList.add('on');
      setTimeout(function(){ b.classList.remove('on'); }, 1200);
    };
    var fallback = function(){
      var t = document.createElement('textarea');
      t.value = v; t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;top:-999px;left:0;opacity:0';
      document.body.appendChild(t); t.select();
      try{ document.execCommand('copy'); }catch(err){}
      document.body.removeChild(t);
      done();
    };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(v).then(done, fallback);
    } else fallback();
  });

  apply();
})();

/* ══════════════════ 04·05 목업 크게 보기 (v98) — 누르면 화면 가득, 배경·버튼·Esc 로 닫기 ══════════════════ */
(function(){
  var lb = document.getElementById('dgoLb');
  var stage = document.getElementById('dgoLbStage');
  if(!lb || !stage) return;
  var cap = document.getElementById('dgoLbCap');
  var bg = document.getElementById('dgoLbBg');
  var btn = document.getElementById('dgoLbX');
  var back = null;

  function open(from){
    var svg = from.querySelector('svg');
    if(!svg) return;
    back = from;
    stage.innerHTML = '';
    var c = svg.cloneNode(true);
    var vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number);
    if(vb.length === 4 && vb[2] > 0 && vb[3] > 0){
      var maxW = Math.min(window.innerWidth - 28, 780);
      var maxH = window.innerHeight - 130;
      var k = Math.min(maxW / vb[2], maxH / vb[3]);
      if(k > 1){ c.setAttribute('width', Math.round(vb[2] * k)); c.setAttribute('height', Math.round(vb[3] * k)); }
    }
    stage.appendChild(c);
    var fig = from.closest ? from.closest('figure') : null;
    var fc = fig ? fig.querySelector('figcaption') : null;
    var text = fc ? fc.textContent : (from.getAttribute('aria-label') || '');
    cap.textContent = text || '';
    cap.hidden = !text;
    lb.hidden = false;
    if(btn && btn.focus) btn.focus();
  }
  function close(){
    if(lb.hidden) return;
    lb.hidden = true;
    stage.innerHTML = '';
    cap.textContent = '';
    if(back && back.focus) back.focus();
    back = null;
  }

  document.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;
    var um = t.closest('.um[data-mock]');
    if(!um) return;
    e.preventDefault();
    open(um);
  });

  if(bg) bg.addEventListener('click', close);
  if(btn) btn.addEventListener('click', close);
  lb.addEventListener('click', function(e){ if(e.target === lb) close(); });
  document.addEventListener('keydown', function(e){
    if(!lb.hidden && (e.key === 'Escape' || e.key === 'Esc')){ e.preventDefault(); close(); }
  });
})();

/* ══════════════════ 4페이지 · 신규 PC변경 및 포멧 (신규 PC · 포멧 후 · 체크 저장) ══════════════════ */
(function(){
  var root = document.getElementById('isub-pc');
  if(!root) return;
  var KEY = 'sangrokPcChk';
  var segs = Array.prototype.slice.call(root.querySelectorAll('.pc-sg'));
  var prog = document.getElementById('pcProg');
  var resetBtn = document.getElementById('pcReset');
  var on = [];
  try{
    var raw = localStorage.getItem(KEY);
    if(raw){ var arr = JSON.parse(raw); if(Array.isArray(arr)) on = arr.filter(function(x){ return typeof x === 'string'; }); }
  }catch(e){ on = []; }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(on)); }catch(e){} }
  function mode(){
    for(var i = 0; i < segs.length; i++){ if(segs[i].classList.contains('on')) return segs[i].dataset.pcmode; }
    return 'new';
  }
  function bodyOf(m){ return root.querySelector('.pc-body[data-pcmode="' + m + '"]'); }
  function paint(){
    var b = bodyOf(mode());
    var boxes = b ? Array.prototype.slice.call(b.querySelectorAll('.pc-ck')) : [];
    var done = 0;
    boxes.forEach(function(box){
      var v = on.indexOf(box.dataset.k) >= 0;
      box.checked = v;
      var item = box.closest ? box.closest('.pc-item') : null;
      if(item) item.classList.toggle('done', v);
      if(v) done++;
    });
    var total = boxes.length;
    if(prog) prog.textContent = total ? (done + ' / ' + total + ' · ' + Math.round(done / total * 100) + '%') : '0 / 0';
  }
  function show(m){
    if(m !== 'fmt') m = 'new';
    segs.forEach(function(s){
      var v = s.dataset.pcmode === m;
      s.classList.toggle('on', v);
      s.setAttribute('aria-selected', v ? 'true' : 'false');
    });
    Array.prototype.forEach.call(root.querySelectorAll('.pc-body'), function(el){
      el.hidden = el.dataset.pcmode !== m;
    });
    paint();
  }
  segs.forEach(function(s){ s.addEventListener('click', function(){ show(s.dataset.pcmode); }); });
  root.addEventListener('change', function(e){
    var box = e.target;
    if(!box || !box.classList || !box.classList.contains('pc-ck')) return;
    var k = box.dataset.k;
    var i = on.indexOf(k);
    if(box.checked){ if(i < 0) on.push(k); } else if(i >= 0){ on.splice(i, 1); }
    save(); paint();
  });
  if(resetBtn) resetBtn.addEventListener('click', function(){
    var b = bodyOf(mode());
    if(!b) return;
    var keys = Array.prototype.slice.call(b.querySelectorAll('.pc-ck')).map(function(x){ return x.dataset.k; });
    on = on.filter(function(k){ return keys.indexOf(k) < 0; });
    save(); paint();
  });
  show('new');
})();

/* ══════════════════ 통신사 비교 · 통신사 필터 (04 유용한 정보 서브 탭) ══════════════════ */
(function(){
  /* 통신사 필터 — 고른 사업자 줄만 남기고, 남는 줄이 없는 카드는 카드째 숨깁니다 */
  const chips = document.querySelectorAll('#isub-ops .op-chip');
  const cards = document.querySelectorAll('#isub-ops .op-card');
  if(!chips.length) return;
  function filter(name){
    chips.forEach(c => {
      const on = c.dataset.opf === name;
      c.classList.toggle('on', on);
      c.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    cards.forEach(card => {
      let shown = 0;
      card.querySelectorAll('[data-op]').forEach(el => {
        const on = (name === 'all') || (el.dataset.op === name);
        el.hidden = !on;
        if(on) shown++;
      });
      card.hidden = (shown === 0);
    });
  }
  chips.forEach(c => c.addEventListener('click', () => filter(c.dataset.opf)));
})();

/* ══════════════════ v225 · 알뜰폰(MVNO) 고객센터 — 카드 안 검색 · 번호 탭하면 복사 ══════════════════
   · 목록은 index.html 의 #opMvnoCard 가 원본입니다(사업자명·번호·fonts).
   · 검색어를 넣으면 맞는 사업자 줄만 남고, 지우면 전체로 돌아옵니다.
     위 SKT/KT/LG U+ 칩은 각 망 덩어리(.op-op[data-op])를 숨기므로 둘이 같이 동작합니다. */
(function(){
  const root = document.getElementById('isub-ops');
  const card = document.getElementById('opMvnoCard');
  if(!root || !card) return;
  /* v2.2.11 — 36개 목록은 js/mvno-data.js 한 곳이 원본입니다(01 계산기 주변 배경과 같은 데이터).
     화면에 적어 둔 36줄을 같은 내용으로 다시 그려, 두 화면의 번호가 어긋나지 않게 합니다.
     (데이터 파일을 못 불러오면 화면에 적힌 목록을 그대로 씁니다) */
  (function renderFromData(){
    const D = window.MVNO;
    if(!Array.isArray(D) || !D.length) return;
    function escHtml(s){
      return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){
        return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c];
      });
    }
    Array.prototype.forEach.call(card.querySelectorAll('.op-op[data-op]'), function(g){
      const op = g.getAttribute('data-op');
      const list = g.querySelector('.mv-list');
      if(!list) return;
      const CLS = 'mv-it';      /* 화면(index.html)에 적힌 줄과 같은 모양 */
      let html = '';
      D.forEach(function(d){
        if(d.c !== op) return;
        html += '<button class="' + CLS + '" type="button" data-k="' + escHtml(d.k) + '" data-no="' + d.t + '">' +
                '<span class="mv-n">' + escHtml(d.n) + (d.em ? '<em>' + escHtml(d.em) + '</em>' : '') + '</span>' +
                '<span class="mv-nums">' +
                  '<span class="mv-num"' + (d.alt && d.alt.length ? ' data-no="' + d.t + '"' : '') + '>' + d.t + '</span>' +
                  (d.alt || []).map(function(a){ return '<span class="mv-num" data-no="' + a + '">' + a + '</span>'; }).join('') +
                '</span></button>';
      });
      list.innerHTML = html;
    });
  })();
  const q = document.getElementById('mvnoFilter');
  const clr = document.getElementById('mvnoClear');
  const hit = document.getElementById('mvnoHit');
  const empty = document.getElementById('mvnoEmpty');
  const items = Array.prototype.slice.call(card.querySelectorAll('.mv-it'));
  if(!items.length) return;
  const TOTAL = items.length;
  const toastEl = document.getElementById('toast');

  function norm(s){
    return String(s == null ? '' : s).toLowerCase().replace(/[\s\-·(),./+]/g, '');
  }
  items.forEach(function(it){
    const nums = Array.prototype.map.call(it.querySelectorAll('.mv-num'), function(n){
      return (n.getAttribute('data-no') || '') + ' ' + n.textContent;
    }).join(' ');
    it.__hay = norm((it.getAttribute('data-k') || '') + ' ' + it.textContent + ' ' + nums);
  });
  function opOf(it){
    const g = it.closest ? it.closest('.op-op') : null;
    return g ? (g.getAttribute('data-op') || '') : '';
  }
  function chipOn(){
    const on = root.querySelector('.op-chip.on');
    return on ? (on.dataset.opf || 'all') : 'all';
  }
  function matches(it, toks){
    for(let i = 0; i < toks.length; i++){ if(it.__hay.indexOf(toks[i]) < 0) return false; }
    return true;
  }
  /* 검색어만 적용합니다. 망 숨감은 위 칩 필터가 하고, 여기서는 그 상태를 읽어 개수만 셁니다. */
  function apply(){
    const raw = q ? String(q.value || '') : '';
    const toks = raw.trim().split(/\s+/).filter(Boolean).map(norm).filter(Boolean);
    const opf = chipOn();
    let shown = 0;
    items.forEach(function(it){
      const ok = matches(it, toks);
      it.hidden = !ok;
      if(ok && (opf === 'all' || opOf(it) === opf)) shown++;
    });
    /* PC 3기동 배치 — 남는 줄이 없는 망은 통째로 숨깁니다(빈 'KT' 배지만 덩그러니 남지 않게). */
    Array.prototype.forEach.call(card.querySelectorAll('.op-op'), function(g){
      const onChip = (opf === 'all' || g.getAttribute('data-op') === opf);
      const any = Array.prototype.some.call(g.querySelectorAll('.mv-it'), function(it){ return !it.hidden; });
      g.hidden = !(onChip && any);
    });
    if(clr) clr.hidden = !raw.trim();
    if(hit){
      hit.textContent = toks.length
        ? ('‘' + raw.trim() + '’ ' + shown + '개 사업자')
        : (TOTAL + '개 사업자 · 번호를 탭하면 복사됩니다');
    }
    if(empty){
      empty.hidden = !(toks.length && !items.some(function(it){ return !it.hidden; }));
      if(!empty.hidden) empty.textContent = '‘' + raw.trim() + '’에 맞는 사업자가 없습니다 — \'아이즈\'·\'1522\'처럼 짧게 넣어 보세요.';
    }
  }
  if(q){
    q.addEventListener('input', apply);
    q.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && q.value){ e.stopPropagation(); q.value = ''; apply(); }
    });
  }
  if(clr) clr.addEventListener('click', function(){
    if(q){ q.value = ''; apply(); try{ q.focus(); }catch(e){} }
  });
  /* 위 칩(SKT/KT/LG U+)을 누르면 개수 표시도 다시 — 칩의 필터가 먼저 돌고 나서 이어서 샐니다 */
  Array.prototype.forEach.call(root.querySelectorAll('.op-chip'), function(c){
    c.addEventListener('click', function(){ setTimeout(apply, 0); });
  });

  /* ── 번호 복사 ── */
  function toast(msg, ms){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(window.__mvToastTimer);
    window.__mvToastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, ms || 1900);
  }
  function fallbackCopy(t){
    let ok = false;
    try{
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, t.length);
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    }catch(e){ ok = false; }
    return ok;
  }
  function doCopy(no, from){
    if(!no) return;
    const done = function(ok){
      if(!ok){ toast('복사할 수 없습니다 · 길게 눌러 복사해 주세요'); return; }
      toast('복사됨: ' + no);
      const it = from && from.closest ? from.closest('.mv-it') : null;
      if(it){
        it.classList.add('copied');
        clearTimeout(it.__copyTimer);
        it.__copyTimer = setTimeout(function(){ it.classList.remove('copied'); }, 900);
      }
      try{ if(navigator.vibrate) navigator.vibrate(8); }catch(e){}
    };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(no).then(function(){ done(true); }, function(){ done(fallbackCopy(no)); });
    } else {
      done(fallbackCopy(no));
    }
  }
  card.addEventListener('click', function(e){
    const t = e.target && e.target.closest ? e.target.closest('[data-no]') : null;
    if(!t) return;
    doCopy(t.getAttribute('data-no'), t);
  });

  apply();
})();

/* ══════════════════ ⌚ 워치 번호공유 · 통신사·증상 필터 (v109) ══════════════════ */
(function(){
  const root = document.getElementById('isub-watch');
  if(!root) return;
  const cChips = Array.prototype.slice.call(root.querySelectorAll('.wn-frow.cn .wn-chip'));
  const iChips = Array.prototype.slice.call(root.querySelectorAll('.wn-ichip'));
  const cards = Array.prototype.slice.call(root.querySelectorAll('.wn-card'));
  let cSel = 'all', iSel = 'all';
  function paint(){
    cChips.forEach(function(c){
      const on = c.dataset.wc === cSel;
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    iChips.forEach(function(c){
      const on = c.dataset.it === iSel;
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    cards.forEach(function(card){
      const cok = (cSel === 'all') || (card.dataset.wc === cSel);
      /* 요약 카드는 전체 비교일 때만 */
      card.hidden = !cok || (card.dataset.wc === 'all' && cSel !== 'all');
      card.querySelectorAll('[data-it]').forEach(function(el){
        el.hidden = !(iSel === 'all' || el.dataset.it === iSel);
      });
    });
  }
  cChips.forEach(function(c){ c.addEventListener('click', function(){ cSel = c.dataset.wc; paint(); }); });
  iChips.forEach(function(c){ c.addEventListener('click', function(){ iSel = c.dataset.it; paint(); }); });
  paint();
})();

/* ══════════════════ 4페이지 · 할인 · 승인 기준 (특별처리 승인 권한 · 임직원 할인 확인) ══════════════════
   v125 — 사내 규정 조항·확인 멘트·승인 권한표는 공개 HTML 에 없습니다.
   초대코드를 통과한 기기가 서버(secureData)에서 받아 온 rules 로 이 화면을 채웁니다. */
(function(){
  'use strict';
  const sec = document.getElementById('isub-auth');
  if(!sec) return;
  const input = document.getElementById('authAmt');
  const out = document.getElementById('authOut');
  const who = document.getElementById('authWho');
  const note = document.getElementById('authNote');
  const cardsEl = document.getElementById('authCards');
  const unitBtns = sec.querySelectorAll('.ac-u');
  const quickBtns = sec.querySelectorAll('.ac-q');
  const tierTagEl = document.getElementById('authTierTag');
  const bannerEl = document.getElementById('authBanner');
  const applyNoteEl = document.getElementById('authApplyNote');
  const tierLock = document.getElementById('authTierLock');
  const empTagEl = document.getElementById('authEmpTag');
  const empLock = document.getElementById('authEmpLock');
  const empBody = document.getElementById('authEmpBody');
  const empRowsEl = document.getElementById('authEmpRows');
  const empWarnEl = document.getElementById('authEmpWarn');
  const empNoteEl = document.getElementById('authEmpNote');
  const yesNoEl = document.getElementById('authYesNo');
  const famEl = document.getElementById('authFam');
  const quoteBtn = document.getElementById('authQuote');
  const quoteLabelEl = document.getElementById('authQuoteLabel');
  const quoteTextEl = document.getElementById('authQuoteText');

  let TIERS = [];          /* 서버에서 받은 승인 권한 계단 */
  let quoteText = '';
  let unit = 'won';
  let cards = [];

  function esc(v){
    return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function show(el, on){ if(el) el.hidden = !on; }

  /* ── 서버에서 받은 규정으로 화면 채우기 ───────────────────────── */
  function renderTiers(tiers){
    TIERS = (tiers || []).map(function(t){
      const max = (t.max == null) ? Infinity : Number(t.max);
      return { role: String(t.role || ''), lim: String(t.lim || ''), max: max, range: String(t.range || '') };
    });
    cardsEl.innerHTML = TIERS.map(function(t, i){
      return '<div class="acard" role="cell"><span class="ac-n">' + (i + 1) + '</span>' +
        '<b class="ac-role">' + esc(t.role) + '</b><span class="ac-lim">' + esc(t.lim) + '</span></div>';
    }).join('');
    cards = Array.prototype.slice.call(cardsEl.querySelectorAll('.acard'));
    show(cardsEl, TIERS.length > 0);
    show(tierLock, TIERS.length === 0);
  }

  function applyRules(rules){
    if(!rules){ return; }
    if(rules.tiers && rules.tiers.length) renderTiers(rules.tiers);

    if(rules.tierTag){ tierTagEl.textContent = rules.tierTag; show(tierTagEl, true); }
    if(rules.banner){
      bannerEl.innerHTML = '<span class="ib-ic" aria-hidden="true">!</span><span>' + rules.banner + '</span>';
      show(bannerEl, true);
    }
    if(rules.applyNote){ applyNoteEl.innerHTML = rules.applyNote; show(applyNoteEl, true); }

    if(rules.empRows && rules.empRows.length){
      empRowsEl.innerHTML = rules.empRows.map(function(r){
        return '<div class="ae-row">' +
          '<span class="ae-k">' + esc(r.k) + (r.em ? '<em>' + esc(r.em) + '</em>' : '') + '</span>' +
          '<span class="ae-v">' + (r.v || '') + '</span>' +
          '<span class="ae-x">' + (r.x || '') + '</span></div>';
      }).join('');
    }
    if(rules.empWarn && rules.empWarn.length){
      empWarnEl.innerHTML = rules.empWarn.map(function(w){
        return '<span' + (w.w ? ' class="w"' : '') + '>' + (w.t || '') + '</span>';
      }).join('');
    }
    if(rules.quote){
      quoteText = String(rules.quote);
      quoteTextEl.textContent = quoteText;
      if(rules.quoteLabel) quoteLabelEl.innerHTML = esc(rules.quoteLabel) + ' <em>눌러서 복사</em>';
    }
    if(rules.yesNo){
      yesNoEl.innerHTML = '<span class="ayn-y"><b>예</b> ' + (rules.yesNo.y || '') + '</span>' +
                          '<span class="ayn-n"><b>아니오</b> ' + (rules.yesNo.n || '') + '</span>';
    }
    if(rules.fam){
      famEl.innerHTML = '<span class="af-k">' + esc(rules.fam.k || '') + '</span>' +
                        '<span class="af-v">' + esc(rules.fam.v || '') + '</span>' +
                        '<span class="af-x">' + esc(rules.fam.x || '') + '</span>';
    }
    if(rules.empNote){ empNoteEl.innerHTML = rules.empNote; }

    if(rules.empTag){ empTagEl.textContent = rules.empTag; show(empTagEl, true); }
    const got = !!(rules.empRows && rules.empRows.length);
    show(empBody, got);
    show(empLock, !got);
    update();
  }

  function readFromSecure(){
    const d = window.SecureData && window.SecureData.data;
    if(d && d.rules) applyRules(d.rules);
  }

  /* ── 금액 → 승인권자 ─────────────────────────────────────────── */
  function parse(){
    let t = String(input.value || '').replace(/[\s,]/g, '');
    if(!t) return null;
    const hasMan = /만/.test(t);
    t = t.replace(/만원?/g, '').replace(/원/g, '');
    if(!/^\d+(?:\.\d+)?$/.test(t)) return null;
    let n = parseFloat(t);
    if(!isFinite(n)) return null;
    n = hasMan ? n * 10000 : (unit === 'man' ? n * 10000 : n);
    return Math.round(n);
  }
  function wonText(n){ return n.toLocaleString('ko-KR') + '원'; }

  function update(){
    const n = parse();
    cards.forEach(c => c.classList.remove('on'));
    if(!TIERS.length){
      who.textContent = '-';
      out.classList.remove('on');
      note.textContent = '초대코드 인증 후 표시됩니다';
      return;
    }
    if(n === null){
      who.textContent = '-';
      out.classList.remove('on');
      note.textContent = '금액을 입력하면 바로 표시됩니다';
      return;
    }
    let idx = TIERS.findIndex(t => n <= t.max);
    if(idx < 0) idx = TIERS.length - 1;
    const t = TIERS[idx];
    who.textContent = t.role;
    out.classList.add('on');
    if(cards[idx]) cards[idx].classList.add('on');
    note.textContent = wonText(n) + ' · ' + t.range;
  }

  input.addEventListener('input', update);
  input.addEventListener('blur', () => {
    const n = parse();
    if(n === null) return;
    input.value = unit === 'man' ? String(n / 10000) : n.toLocaleString('ko-KR');
    update();
  });

  unitBtns.forEach(btn => btn.addEventListener('click', () => {
    const next = btn.dataset.unit;
    if(next === unit) return;
    const n = parse();
    unit = next;
    unitBtns.forEach(b => {
      const on = b.dataset.unit === unit;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if(n !== null) input.value = unit === 'man' ? String(n / 10000) : n.toLocaleString('ko-KR');
    update();
  }));

  quickBtns.forEach(btn => btn.addEventListener('click', () => {
    const amt = parseInt(btn.dataset.won, 10) || 0;
    input.value = unit === 'man' ? String(amt / 10000) : amt.toLocaleString('ko-KR');
    update();
  }));

  /* 표준 응대 화법 — 눌러서 복사 (문구는 서버에서 받은 규정) */
  function toast(msg){
    const t = document.getElementById('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('show'), 1600);
  }
  if(quoteBtn){
    quoteBtn.addEventListener('click', () => {
      if(!quoteText){ toast('초대코드 인증 후 복사할 수 있어요'); return; }
      const done = () => toast('표준 응대 화법을 복사했어요');
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(quoteText).then(done).catch(() => toast('복사가 막혔어요 — 길게 눌러 복사하세요'));
      } else {
        const ta = document.createElement('textarea');
        ta.value = quoteText;
        ta.setAttribute('readonly','');
        ta.style.cssText = 'position:fixed;top:-1000px;left:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try{ ok = document.execCommand('copy'); }catch(e){ ok = false; }
        document.body.removeChild(ta);
        ok ? done() : toast('복사가 막혔어요 — 길게 눌러 복사하세요');
      }
    });
  }

  /* 처음 · 자료가 새로 올 때마다 서버 규정으로 채웁니다.
     이 화면 스크립트는 사내 자료 로더(SecureData)보다 앞에서 실행되므로, 로더가 준비될 때까지
     잠깐 기다렸다가 붙습니다(순서가 바뀌어도 규정이 비지 않게). */
  var sdBound = false;
  function bindSecure(tries){
    if(sdBound) return;
    if(window.SecureData && window.SecureData.onData){
      sdBound = true;
      readFromSecure();
      window.SecureData.onData(readFromSecure);
      return;
    }
    if((tries || 0) < 120) setTimeout(function(){ bindSecure((tries || 0) + 1); }, 50);
  }
  bindSecure(0);
  update();
})();


