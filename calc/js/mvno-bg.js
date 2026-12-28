/* 01 계산기 · 타이머 — 알뜰폰 고객센터를 '주변 배경'에 (v2.2.11)
   ─────────────────────────────────────────────────────────────────────────────
   계산기 본체는 그대로(560px · 키 크기 그대로) 두고, 36개 번호만 주변에 깝니다.
     ① 벽지(nwWall)      — 창 뒤에 옅게 깔리는 번호(장식, 탭 불가)
     ② PC 번호판         — 1240px 이상, 창 바깥 좌우 여백의 카드 2장
     ③ 레일(gutL·gutR)   — 860~1239px, 계산기 좌우 여백(18 + 18)
     ④ 폰 시트           — 859px 이하, [📞 36] → 아래에서 올라오는 목록
   번호를 탭하면 클립보드로 복사 + 토스트. 검색·칩은 모든 목록에 함께 걸립니다.
   목록은 js/mvno-data.js 한 곳(05 유용한 정보 카드와 같은 36개)에서 읽습니다. */
(function () {
  'use strict';
  var D = window.MVNO || [];
  var LB = window.MVNO_LABEL || { skt: 'SKT', kt: 'KT', lgu: 'LG U+' };
  if (!D.length) return;                  /* 데이터가 없으면 아무것도 그리지 않습니다 */
  var SPLIT = 18;                         /* 왼쪽 = 앞 18개(SKT 9 + KT 9) */
  var q = '', car = 'all';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }

  /* ── ① 벽지 : 화면 뒤에 번호를 깔아 둡니다 ── */
  function buildWall() {
    var wall = document.getElementById('nwWall');
    if (!wall) return;
    var W = innerWidth, H = innerHeight, colW = 138, rowH = 40, html = '';
    var cols = Math.ceil(W / colW) + 1, rows = Math.ceil(H / rowH) + 1;
    for (var c = 0; c < cols; c++) {
      for (var r = 0; r < rows; r++) {
        var d = D[(c * 11 + r * 5 + 3) % D.length];
        var op = (0.042 + ((c + r) % 4) * 0.008).toFixed(3);
        html += '<span style="left:' + (c * colW + 8 + (r % 3) * 7) + 'px;top:' + (r * rowH + 4) +
                'px;opacity:' + op + '">' + d.t + '</span>';
      }
    }
    wall.innerHTML = html;
  }

  /* ── 레일 한 칸 (번호판·여백 레일·폰 시트가 같은 알맹이를 씁니다) ── */
  function rowsHtml(list) {
    var out = '', lastCar = '';
    list.forEach(function (d) {
      if (d.c !== lastCar) {
        var n = 0;
        for (var i = 0; i < D.length; i++) if (D[i].c === d.c) n++;
        out += '<div class="nw-sec" data-car="' + d.c + '"><i class="nw-dot"></i>' + LB[d.c] +
               '<b>' + n + '</b></div>';
        lastCar = d.c;
      }
      out += '<button class="nw-row" type="button" data-i="' + D.indexOf(d) + '" data-no="' + d.t +
             '" data-car="' + d.c + '" data-k="' + esc(d.n + ' ' + d.em + ' ' + d.t + ' ' + LB[d.c]) + '"' +
             (d.alt ? ' data-alt="' + d.alt.join(' ') + '"' : '') + '>' +
             '<span class="nw-nm">' + esc(d.n) + '</span>' +
             '<span class="nw-no">' + d.t + (d.alt ? '<i class="nw-more">+1</i>' : '') + '</span></button>';
    });
    return out;
  }

  function railHtml(list, opt) {
    opt = opt || {};
    var head = opt.small
      ? '<div class="nw-rh nw-rh-sm"><span class="nw-rh-ic" aria-hidden="true">' + (window.__IC ? window.__IC('phone','xs') : '') + '</span><b>알뜰폰</b><i class="nw-cnt">' +
        D.length + '</i><button class="nw-sbtn" type="button" aria-label="번호 검색" data-sbtn>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button></div>'
      : '<div class="nw-rh"><span class="nw-rh-ic" aria-hidden="true">' + (window.__IC ? window.__IC('phone','xs') : '') + '</span>' +
        '<div class="nw-rh-t"><b>' + (opt.title || '알뜰폰 고객센터') + '</b><span>' +
        (opt.sub || D.length + '개 · 탭하면 복사') + '</span></div>' +
        '<button class="nw-sbtn" type="button" aria-label="번호 검색" data-sbtn>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button></div>';
    return head +
      '<div class="nw-search" data-search hidden>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>' +
        '<input type="search" placeholder="' + (opt.small ? '검색' : '사업자·번호 검색 (예: 아이즈, 1522)') +
        '" aria-label="알뜰폰 고객센터 검색" autocomplete="off">' +
        '<button class="nw-x" type="button" aria-label="검색 닫기">✕</button>' +
      '</div>' +
      '<div class="nw-rows" data-rows>' + rowsHtml(list) + '</div>' +
      (opt.small ? '' : '<p class="nw-foot">사내 공유 표 기준 · 안내 전에 한 번 더 확인</p>');
  }

  var rails = [];
  function mountRails() {
    [
      ['panL', D.slice(0, SPLIT)],
      ['panR', D.slice(SPLIT)],
      ['gutL', D.slice(0, SPLIT)],
      ['gutR', D.slice(SPLIT)]
    ].forEach(function (m) {
      var el = document.getElementById(m[0]);
      if (!el) return;
      var small = m[0].indexOf('gut') === 0;
      el.innerHTML = railHtml(m[1], { small: small });
      rails.push(el);
      var sb = el.querySelector('[data-sbtn]');
      if (sb) sb.addEventListener('click', function () { toggleSearch(el); });
      var x = el.querySelector('.nw-x');
      if (x) x.addEventListener('click', function () { setQuery(el.querySelector('input'), ''); });
      var inp = el.querySelector('input');
      if (inp) inp.addEventListener('input', function () { setQuery(inp, inp.value); });
    });
  }

  function toggleSearch(el) {
    var s = el.querySelector('[data-search]');
    if (!s) return;
    var on = s.hasAttribute('hidden');
    if (on) {
      s.removeAttribute('hidden');
      el.classList.add('searching');
      var i = s.querySelector('input');
      try { i.focus(); } catch (e) {}
    } else {
      s.setAttribute('hidden', '');
      el.classList.remove('searching');
      setQuery(s.querySelector('input'), '');
    }
  }

  function setQuery(from, v) {
    q = (v || '').trim().toLowerCase();
    rails.forEach(function (el) {
      var inp = el.querySelector('input');
      if (inp && inp !== from && inp.value !== v) inp.value = v;
      applyRail(el);
    });
    applySheet();
  }

  function hay(d) {
    return (d.n + ' ' + d.em + ' ' + (d.k || '') + ' ' + d.t + ' ' + (d.alt || []).join(' ') + ' ' + LB[d.c]).toLowerCase();
  }
  function match(d) {
    if (car !== 'all' && d.c !== car) return false;
    if (!q) return true;
    return hay(d).indexOf(q) >= 0;
  }

  function applyRail(el) {
    var n = 0;
    [].forEach.call(el.querySelectorAll('.nw-row'), function (b) {
      var d = D[+b.getAttribute('data-i')];
      var ok = d ? match(d) : true;
      b.hidden = !ok;
      if (ok) n++;
    });
    /* 사업자 이름표는 그 막에 보이는 줄이 있을 때만 */
    [].forEach.call(el.querySelectorAll('.nw-sec'), function (sec) {
      var any = false, b = sec.nextElementSibling;
      while (b && b.classList.contains('nw-row')) { if (!b.hidden) any = true; b = b.nextElementSibling; }
      sec.hidden = !any;
    });
    el.classList.toggle('empty', n === 0);
    var c = el.querySelector('.nw-cnt');
    if (c) c.textContent = n;
    var sub = el.querySelector('.nw-rh-t span');
    if (sub) sub.textContent = (q || car !== 'all') ? n + '개 찾음' : D.length + '개 · 탭하면 복사';
  }

  /* ── ④ 폰 시트 ── */
  function applySheet() {
    var list = document.getElementById('nwList');
    if (!list) return;
    var n = 0;
    [].forEach.call(list.querySelectorAll('.nw-row'), function (b) {
      var d = D[+b.getAttribute('data-i')];
      var ok = d ? match(d) : true;
      b.hidden = !ok;
      if (ok) n++;
    });
    [].forEach.call(list.querySelectorAll('.nw-sec'), function (sec) {
      var any = false, b = sec.nextElementSibling;
      while (b && b.classList.contains('nw-row')) { if (!b.hidden) any = true; b = b.nextElementSibling; }
      sec.hidden = !any;
    });
    var hit = document.getElementById('nwHit');
    if (hit) hit.textContent = (q || car !== 'all')
      ? n + '개 사업자 찾음 · 번호를 탭하면 복사'
      : D.length + '개 사업자 · 번호를 탭하면 복사';
  }

  function mountSheet() {
    var list = document.getElementById('nwList');
    if (!list) return;
    list.innerHTML = rowsHtml(D);
    var chips = document.querySelectorAll('.nw-chip');
    [].forEach.call(chips, function (c) {
      c.addEventListener('click', function () {
        [].forEach.call(chips, function (x) { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); });
        c.classList.add('on');
        c.setAttribute('aria-selected', 'true');
        car = c.getAttribute('data-c');
        setQuery(null, q);
      });
    });
    var inp = document.getElementById('nwQ');
    if (inp) inp.addEventListener('input', function () { setQuery(inp, inp.value); });
    var clr = document.getElementById('nwClr');
    if (clr) clr.addEventListener('click', function () { setQuery(inp, ''); });
  }

  function openSheet(on) {
    var sh = document.getElementById('nwSheet'), sc = document.getElementById('nwScrim');
    if (!sh) return;
    sh.classList.toggle('on', on);
    if (sc) sc.classList.toggle('on', on);
    var cta = document.getElementById('nwCta');
    if (cta) cta.setAttribute('aria-expanded', on ? 'true' : 'false');
  }

  /* ── 복사 + 토스트 (05 카드와 같은 토스트를 씁니다) ── */
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window.__mvToastTimer);
    window.__mvToastTimer = setTimeout(function () { t.classList.remove('show'); }, 1900);
  }
  function fallbackCopy(text) {
    var ok = false;
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { ok = false; }
    return ok;
  }
  function copy(text, row, name) {
    var done = function (ok) {
      if (!ok) { toast('복사할 수 없습니다 · 길게 눌러 복사해 주세요'); return; }
      var alt = row.getAttribute('data-alt');
      toast('복사됨: ' + text + (alt ? ' (' + name + ' 다른 번호 ' + alt + ')' : ''));
      row.classList.add('hit');
      setTimeout(function () { row.classList.remove('hit'); }, 900);
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); },
        function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.nw-row') : null;
    if (!b) return;
    var no = b.getAttribute('data-no');
    var nm = b.querySelector('.nw-nm');
    copy(no, b, nm ? nm.textContent : '');
  });

  /* ── 계산기 탭이 보일 때만 (다른 탭·타이머 칸에서는 배경 번호를 걷습니다) ── */
  function syncOn() {
    var page = document.getElementById('page-calc');
    var sub = document.getElementById('csub-calc');
    var on = !!(page && page.classList.contains('on') && (!sub || sub.classList.contains('on')));
    document.body.classList.toggle('nw-on', on);
  }

  /* ── 시작 ── */
  buildWall();
  mountRails();
  mountSheet();
  syncOn();
  (function watch() {
    var page = document.getElementById('page-calc');
    var sub = document.getElementById('csub-calc');
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(syncOn);
    if (page) mo.observe(page, { attributes: true, attributeFilter: ['class'] });
    if (sub) mo.observe(sub, { attributes: true, attributeFilter: ['class'] });
  })();

  var cta = document.getElementById('nwCta');
  if (cta) cta.addEventListener('click', function () { openSheet(true); });
  var close = document.getElementById('nwClose');
  if (close) close.addEventListener('click', function () { openSheet(false); });
  var scrim = document.getElementById('nwScrim');
  if (scrim) scrim.addEventListener('click', function () { openSheet(false); });
  /* 시트가 열려 있을 때 Esc 는 시트만 닫습니다(계산기 C 로 새지 않게 캡처 단계에서 잡습니다) */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var sh = document.getElementById('nwSheet');
    if (sh && sh.classList.contains('on')) { e.stopPropagation(); e.preventDefault(); openSheet(false); }
  }, true);

  var rT = null;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(buildWall, 150); });
})();
