/* 나만의 가계부 — v1.4.0
   v1.4.0: ⚡ 자주 쓰는 지출 원탭 칩 + 이번 달 지출 한도 바 + 내역 검색.
           한도·칩 설정은 ledger_v1_ui 안에 함께 저장하고, 백업·복원·초기화에도 함께 넣습니다.
   v1.3.0: 월 고정(ledger_v1_fixed) 매달 자동 반영 + 캘린더 하루 마감(ledger_v1_closed)
   이 기기 브라우저(localStorage)에만 저장합니다. 서버·로그인·공유 없음. */
(function () {
  'use strict';

  var APP_VERSION = '1.4.0';
  var KEY_ENTRIES = 'ledger_v1_entries';
  var KEY_MEMO = 'ledger_v1_memo';
  var KEY_UI = 'ledger_v1_ui';
  var KEY_FIXED = 'ledger_v1_fixed';
  var KEY_CLOSED = 'ledger_v1_closed';

  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  var CATS = {
    expense: [
      { name: '식비', color: '#F04452' },
      { name: '카페', color: '#C4841D' },
      { name: '교통', color: '#3182F6' },
      { name: '쇼핑', color: '#E0568B' },
      { name: '고정비', color: '#4E5968' },
      { name: '의료', color: '#12A594' },
      { name: '여가', color: '#3F9E55' },
      { name: '기타', color: '#8B95A1' }
    ],
    income: [
      { name: '월급', color: '#3182F6' },
      { name: '부수입', color: '#0E9F6E' },
      { name: '중고', color: '#C4841D' },
      { name: '용돈', color: '#E0568B' },
      { name: '환급', color: '#12A594' },
      { name: '이자', color: '#4E5968' },
      { name: '기타', color: '#8B95A1' }
    ]
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ── 날짜·숫자 도구 ── */
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayStr() { return ymd(new Date()); }
  function todayMonth() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function monthOf(dateStr) { return String(dateStr || '').slice(0, 7); }
  function daysInMonth(ym) {
    var p = ym.split('-');
    return new Date(Number(p[0]), Number(p[1]), 0).getDate();
  }
  function addMonths(ym, delta) {
    var p = ym.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1 + delta, 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  function monthLabel(ym) {
    var p = ym.split('-');
    return Number(p[0]) + '년 ' + Number(p[1]) + '월';
  }
  function dateLabel(dateStr) {
    var p = dateStr.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return Number(p[1]) + '월 ' + Number(p[2]) + '일';
  }
  function weekday(dateStr) {
    var p = dateStr.split('-');
    return WEEK[new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])).getDay()];
  }
  function dateShort(dateStr) {
    var p = dateStr.split('-');
    return Number(p[1]) + '.' + Number(p[2]);
  }
  function hhmm(ts) {
    var d = new Date(ts);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function fmt(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function won(n) { return fmt(n) + '원'; }
  function compact(n) {
    function trim(v) { return String(Math.round(v * 10) / 10); }
    if (n >= 100000000) return trim(n / 100000000) + '억';
    if (n >= 10000) return trim(n / 10000) + '만';
    return fmt(n);
  }
  function sum(list) { return list.reduce(function (a, b) { return a + b.amount; }, 0); }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function catColor(type, name) {
    var found = CATS[type].filter(function (c) { return c.name === name; })[0];
    return found ? found.color : '#8B95A1';
  }
  function catName(type, name) {
    var found = CATS[type].filter(function (c) { return c.name === name; })[0];
    return found ? found.name : '기타';
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ── 상태 ── */
  var entries = [];
  var fixedList = [];
  var closedMap = {};
  var memoText = '';
  var memoMode = 'memo';
  var view = { month: todayMonth(), tab: 'home', selDay: todayStr() };
  var ui = { lastCat: { expense: '식비', income: '월급' }, memoSavedAt: 0, opening: {}, budget: 0, chips: [], chipHidden: [] };

  var editingId = null;
  var formType = 'expense';
  var formCat = '식비';
  var amountDigits = '';
  var pendingImport = null;
  var resetArmed = false;
  var resetTimer = null;
  var memoTimer = null;
  var memoDirty = false;
  var savedTimer = null;
  var toastTimer = null;
  var toastAction = null;
  var obDigits = '';
  var obNeg = false;
  var targetDigits = '';

  /* 고정지출 시트 상태 */
  var fxDigits = '';
  var fxDay = new Date().getDate();
  var fxCat = '고정비';
  var fxIncludeThis = true;
  var editingFixedId = null;
  var fxAmtId = null;
  var fxAmtDigits = '';

  /* ── 저장 ── */
  function isValidEntry(e) {
    return e && typeof e === 'object' &&
      (e.type === 'expense' || e.type === 'income') &&
      isFinite(e.amount) && Number(e.amount) > 0 &&
      typeof e.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date);
  }
  function normalizeEntry(e) {
    var out = {
      id: typeof e.id === 'string' && e.id ? e.id : uid(),
      type: e.type,
      amount: Math.round(Number(e.amount)) || 0,
      cat: catName(e.type, e.cat),
      memo: typeof e.memo === 'string' ? e.memo.slice(0, 60) : '',
      date: e.date,
      ts: Number(e.ts) || Date.now()
    };
    if (typeof e.fixedId === 'string' && e.fixedId) {
      out.fixedId = e.fixedId;
      out.fixedMonth = /^\d{4}-\d{2}$/.test(e.fixedMonth || '') ? e.fixedMonth : monthOf(e.date);
      var fd = Math.round(Number(e.fixedDay));
      if (isFinite(fd) && fd >= 1 && fd <= 31) out.fixedDay = fd;
      var ov = Math.round(Number(e.amountOverride));
      if (isFinite(ov) && ov > 0) out.amountOverride = ov;
    }
    return out;
  }

  /* ── 고정지출 저장 형식 ── */
  function isMonthKey(s) { return typeof s === 'string' && /^\d{4}-\d{2}$/.test(s); }
  function isDateKey(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }

  function normalizeFixed(f) {
    if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
    var name = typeof f.name === 'string' ? f.name.trim().slice(0, 30) : '';
    if (!name) return null;
    var amount = Math.round(Number(f.amount));
    if (!isFinite(amount) || amount <= 0 || amount > 1e12) return null;
    var day = Math.round(Number(f.day));
    if (!isFinite(day)) day = 1;
    day = Math.max(1, Math.min(31, day));
    var overrides = {};
    if (f.overrides && typeof f.overrides === 'object' && !Array.isArray(f.overrides)) {
      Object.keys(f.overrides).forEach(function (k) {
        if (!isMonthKey(k)) return;
        var v = Math.round(Number(f.overrides[k]));
        if (isFinite(v) && v > 0) overrides[k] = v;
      });
    }
    var skips = Array.isArray(f.skips) ? f.skips.filter(isMonthKey) : [];
    return {
      id: typeof f.id === 'string' && f.id ? f.id : uid(),
      name: name,
      day: day,
      amount: amount,
      cat: catName('expense', f.cat),
      memo: typeof f.memo === 'string' ? f.memo.slice(0, 40) : '',
      on: f.on !== false,
      startMonth: isMonthKey(f.startMonth) ? f.startMonth : null,
      overrides: overrides,
      skips: skips,
      createdAt: Number(f.createdAt) || Date.now()
    };
  }
  function normalizeFixedList(raw) {
    return Array.isArray(raw) ? raw.map(normalizeFixed).filter(Boolean) : [];
  }

  /* 마감한 날: { 'YYYY-MM-DD': { t: 마감시각, auto: 지난 날 자동 표시 } } — 예전 숫자 형식도 읽습니다 */
  function normalizeClosed(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      if (!isDateKey(k)) return;
      var v = raw[k];
      var t = 0;
      var auto = false;
      if (typeof v === 'number') t = v;
      else if (v && typeof v === 'object') { t = Number(v.t) || 0; auto = !!v.auto; }
      out[k] = { t: t || Date.now(), auto: auto };
    });
    return out;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY_ENTRIES);
      var arr = raw ? JSON.parse(raw) : [];
      entries = Array.isArray(arr) ? arr.filter(isValidEntry).map(normalizeEntry) : [];
    } catch (err) { entries = []; }
    try {
      fixedList = normalizeFixedList(JSON.parse(localStorage.getItem(KEY_FIXED) || '[]'));
    } catch (err) { fixedList = []; }
    try {
      closedMap = normalizeClosed(JSON.parse(localStorage.getItem(KEY_CLOSED) || '{}'));
    } catch (err) { closedMap = {}; }
    try { memoText = localStorage.getItem(KEY_MEMO) || ''; } catch (err) { memoText = ''; }
    try {
      var u = JSON.parse(localStorage.getItem(KEY_UI) || '{}');
      if (u && typeof u === 'object') {
        if (u.lastCat && u.lastCat.expense) ui.lastCat.expense = catName('expense', u.lastCat.expense);
        if (u.lastCat && u.lastCat.income) ui.lastCat.income = catName('income', u.lastCat.income);
        if (u.memoSavedAt) ui.memoSavedAt = Number(u.memoSavedAt) || 0;
        ui.opening = normalizeOpening(u.opening);
        ui.budget = normalizeBudget(u.budget);
        ui.chips = normalizeChips(u.chips);
        ui.chipHidden = normalizeChipHidden(u.chipHidden);
      }
    } catch (err) { /* 기본값 유지 */ }
  }
  function saveEntries() {
    try {
      localStorage.setItem(KEY_ENTRIES, JSON.stringify(entries));
      return true;
    } catch (err) {
      toast('저장 공간이 부족해 저장하지 못했어요');
      return false;
    }
  }
  function saveUi() {
    try { localStorage.setItem(KEY_UI, JSON.stringify(ui)); } catch (err) { /* 무시 */ }
  }
  function saveFixed() {
    try { localStorage.setItem(KEY_FIXED, JSON.stringify(fixedList)); } catch (err) { toast('저장 공간이 부족해 저장하지 못했어요'); }
  }
  function saveClosed() {
    try { localStorage.setItem(KEY_CLOSED, JSON.stringify(closedMap)); } catch (err) { /* 무시 */ }
  }

  /* ── 고정지출 계산 ── */
  function fixedAmountIn(f, ym) {
    var o = f.overrides ? f.overrides[ym] : 0;
    return (isFinite(o) && o > 0) ? o : f.amount;
  }
  function fixedDayIn(f, ym) { return Math.min(f.day, daysInMonth(ym)); }
  function fixedDateIn(f, ym) { return ym + '-' + pad(fixedDayIn(f, ym)); }
  /* 그 달에 실제로 잡히는 고정지출(사용 중 · 등록 달 이후 · 건너뛴 달 아님) */
  function fixedLive(ym) {
    return fixedList.filter(function (f) {
      if (!f.on) return false;
      if (f.startMonth && ym < f.startMonth) return false;
      if (f.skips && f.skips.indexOf(ym) >= 0) return false;
      return true;
    });
  }
  function daysFromToday(dateStr) {
    var a = new Date(todayStr() + 'T00:00:00');
    var b = new Date(dateStr + 'T00:00:00');
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }
  /* 그 달의 고정지출 요약: 나감(오늘까지) / 예정 / 가장 가까운 다음 결제 */
  function fixedSummary(ym) {
    var today = todayStr();
    var out = { items: [], count: 0, total: 0, paid: 0, up: 0, next: null };
    fixedLive(ym).forEach(function (f) {
      var amount = fixedAmountIn(f, ym);
      var date = fixedDateIn(f, ym);
      var row = { f: f, amount: amount, date: date, day: fixedDayIn(f, ym), paid: date <= today };
      out.items.push(row);
      out.total += amount;
      if (row.paid) out.paid += amount;
      else {
        out.up += amount;
        if (!out.next || date < out.next.date) out.next = row;
      }
    });
    out.count = out.items.length;
    return out;
  }
  /* 그 달 지출로 아직 안 만든 고정지출을 소급해서 만듭니다(같은 달·같은 고정지출은 한 번만) */
  function ensureFixedEntries(ym) {
    var today = todayStr();
    var added = false;
    fixedLive(ym).forEach(function (f) {
      var date = fixedDateIn(f, ym);
      if (date > today) return;
      var exists = entries.some(function (e) { return e.fixedId === f.id && e.fixedMonth === ym; });
      if (exists) return;
      entries.push({
        id: uid(), type: 'expense', amount: fixedAmountIn(f, ym), cat: f.cat,
        memo: f.name, date: date, ts: Date.now(),
        fixedId: f.id, fixedMonth: ym, fixedDay: fixedDayIn(f, ym)
      });
      added = true;
    });
    return added;
  }
  function findFixed(id) {
    return fixedList.filter(function (f) { return f.id === id; })[0] || null;
  }

  /* ── 하루 마감 ── */
  function isClosed(dateStr) { return !!closedMap[dateStr]; }
  function isLocked(dateStr) { return !!closedMap[dateStr] && !closedMap[dateStr].auto; }
  function monthNet(ym) {
    var list = entriesOf(ym);
    var exp = sum(list.filter(function (e) { return e.type === 'expense'; }));
    var inc = sum(list.filter(function (e) { return e.type === 'income'; }));
    return openingOf(ym) + inc - exp;
  }
  /* 마감을 안 누른 지난 날은 마감 표시만(자동) 해 둡니다 — 기록은 그대로 고칠 수 있어요 */
  function autoClosePastDays() {
    var today = todayStr();
    var changed = false;
    entries.forEach(function (e) {
      if (e.date >= today) return;
      if (closedMap[e.date]) return;
      closedMap[e.date] = { t: Date.now(), auto: true };
      changed = true;
    });
    if (changed) saveClosed();
  }

  /* ── 월 시작 잔액(기초 잔액) ── */
  /* ── v1.4.0: 한도 · 원탭 칩 저장 형식 ── */
  function normalizeBudget(raw) {
    var n = Math.round(Number(raw));
    if (!isFinite(n) || n <= 0 || n > 1e12) return 0;
    return n;
  }
  function normalizeChips(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (c) {
      return c && typeof c.name === 'string' && c.name.trim();
    }).slice(0, 12).map(function (c) {
      var amount = Math.round(Number(c.amount));
      return {
        name: c.name.trim().slice(0, 12),
        amount: isFinite(amount) && amount > 0 ? amount : 0,
        cat: catName('expense', c.cat)
      };
    });
  }
  function normalizeChipHidden(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    raw.forEach(function (n) {
      if (typeof n !== 'string' || !n.trim()) return;
      n = n.trim().slice(0, 12);
      if (out.indexOf(n) < 0) out.push(n);
    });
    return out.slice(0, 40);
  }

  function normalizeOpening(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      if (!/^\d{4}-\d{2}$/.test(k)) return;
      var n = Number(raw[k]);
      if (!isFinite(n) || n === 0) return;
      n = Math.round(n);
      if (Math.abs(n) > 1e12) return;
      out[k] = n;
    });
    return out;
  }
  function openingOf(ym) {
    var v = ui.opening ? ui.opening[ym] : 0;
    return isFinite(v) ? (Number(v) || 0) : 0;
  }
  function setOpening(ym, n) {
    if (!ui.opening) ui.opening = {};
    n = Math.round(Number(n) || 0);
    if (n === 0) delete ui.opening[ym];
    else ui.opening[ym] = n;
    saveUi();
  }

  /* ── 조회 ── */
  function entriesOf(ym) {
    return entries.filter(function (e) { return monthOf(e.date) === ym; });
  }
  function sortEntries(list) {
    return list.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.ts || 0) - (a.ts || 0);
    });
  }
  function avgBase(ym) {
    var cur = todayMonth();
    if (ym > cur) return 0;
    if (ym === cur) return new Date().getDate();
    return daysInMonth(ym);
  }

  /* ── 토스트 ── */
  function toast(msg, actionLabel, action, ms) {
    var el = $('#toast');
    var btn = $('#toastAction');
    $('#toastText').textContent = msg;
    if (actionLabel && typeof action === 'function') {
      btn.hidden = false;
      btn.textContent = actionLabel;
      toastAction = action;
    } else {
      btn.hidden = true;
      toastAction = null;
    }
    el.hidden = false;
    window.requestAnimationFrame(function () { el.classList.add('on'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, ms || 3200);
  }
  function hideToast() {
    var el = $('#toast');
    el.classList.remove('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 220);
  }
  $('#toastAction').addEventListener('click', function () {
    var fn = toastAction;
    toastAction = null;
    hideToast();
    if (fn) fn();
  });

  /* ── 요약 ── */
  function renderMonths() {
    var label = monthLabel(view.month);
    $('#mLabel').textContent = label;
    $('#calLabel').textContent = label;

    // "이번 달" 뱃지처럼 보이던 버튼 → 이동할 목표 달을 이름으로: '12월로 →'
    var isNow = view.month === todayMonth();
    var nowLabel = nowButtonText(view.month);
    ['#mNow', '#calNow'].forEach(function (sel) {
      var b = $(sel);
      if (!b) return;
      b.hidden = isNow;
      if (isNow) return;
      b.textContent = nowLabel.text;
      b.setAttribute('aria-label', nowLabel.aria);
      b.title = nowLabel.aria;
    });
  }

  function nowButtonText(ym) {
    var t = todayMonth();
    var tp = t.split('-');
    var p = ym.split('-');
    var name = (tp[0] === p[0])
      ? (Number(tp[1]) + '월')
      : (Number(tp[0]) + '년 ' + Number(tp[1]) + '월');
    return { text: name + '로', aria: monthLabel(t) + '(이번 달)로 돌아가기' };
  }

  function renderSummary() {
    var list = entriesOf(view.month);
    var exp = sum(list.filter(function (e) { return e.type === 'expense'; }));
    var inc = sum(list.filter(function (e) { return e.type === 'income'; }));
    var opening = openingOf(view.month);
    var flow = inc - exp;
    var net = opening + flow;

    var netEl = $('#sumNet');
    netEl.classList.toggle('neg', net < 0);
    netEl.innerHTML = (net < 0 ? '−' : '') + fmt(Math.abs(net)) + '<span class="won">원</span>';

    $('#sumInc').textContent = won(inc);
    $('#sumExp').textContent = won(exp);

    var basis = $('#sumBasis');
    if (opening !== 0) {
      $('#sumBasisText').textContent = '기초 잔액 ' + won(opening);
      basis.classList.add('set');
    } else {
      $('#sumBasisText').textContent = '시작 잔액 넣기';
      basis.classList.remove('set');
    }
    var editBtn = $('#sumEdit');
    if (editBtn) {
      editBtn.setAttribute('aria-label', opening !== 0
        ? '남은 돈 조정 — 기초 잔액 ' + won(opening)
        : '남은 돈 조정 — 시작 잔액 넣기');
    }

    var badge = $('#sumBadge');
    if (inc > 0) {
      var rate = Math.round((flow / inc) * 100);
      if (rate >= 100 && flow < inc) rate = 99;
      if (rate <= -100 && flow > -inc) rate = -99;
      badge.hidden = false;
      badge.classList.toggle('neg', rate < 0);
      badge.textContent = '저축률 ' + rate + '%';
    } else {
      badge.hidden = true;
    }

    var foot = $('#sumFoot');
    var base = avgBase(view.month);
    var fs = fixedSummary(view.month);
    var footParts = [];
    if (exp > 0 && base > 0) {
      footParts.push('하루 평균 지출 ' + won(Math.round(exp / base)));
    } else if (exp > 0) {
      footParts.push('하루 평균 지출 —');
    }
    var footRight = fs.up > 0 ? '예정 빼면 ' + won(net - fs.up) : '';
    if (!footParts.length && !footRight) {
      foot.hidden = true;
      foot.innerHTML = '';
      return;
    }
    foot.innerHTML = '<span>' + (footParts.join(' · ') || '') + '</span>' +
      (footRight ? '<span class="foot-r">' + footRight + '</span>' : '');
    foot.hidden = false;
  }

  /* ── 홈: 이번 달 고정지출 카드 ── */
  function renderFixedCard() {
    var card = $('#fxCard');
    if (!card) return;
    var fs = fixedSummary(view.month);

    if (!fs.count) {
      card.hidden = false;
      card.innerHTML =
        '<div class="fx-top"><span class="fx-k">고정지출</span>' +
          '<button class="fx-more" type="button" data-open-fixed aria-label="고정지출 관리">관리' +
          '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.5 6.5 15 12l-5.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button></div>' +
        '<div class="fx-empty">' +
          '<p class="fx-desc">월세·통신비·보험처럼 매달 나가는 돈을 한 번 등록해 두면 그 날짜에 자동으로 잡혀요.</p>' +
          '<button class="fx-add" type="button" data-fixed-add>+ 고정지출 추가</button>' +
        '</div>';
      return;
    }

    var paidPct = fs.total ? Math.round(fs.paid / fs.total * 100) : 0;
    var upPct = fs.total ? Math.round(fs.up / fs.total * 100) : 0;
    var next = fs.next;
    var nextHtml = '';
    if (next) {
      var d = daysFromToday(next.date);
      var isThisMonth = view.month === todayMonth();
      nextHtml = '<div class="fx-next">' +
        (isThisMonth && d >= 0
          ? '<span class="fx-dday' + (d === 0 ? ' today' : '') + '">' + (d === 0 ? '오늘' : 'D-' + d) + '</span>'
          : '') +
        '<span>' + dateLabel(next.date) + '</span>' +
        '<b>' + escapeHtml(next.f.name) + ' ' + won(next.amount) + '</b></div>';
    }

    card.hidden = false;
    card.innerHTML =
      '<div class="fx-top"><span class="fx-k">고정지출</span>' +
        '<button class="fx-more" type="button" data-open-fixed aria-label="고정지출 관리">관리' +
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.5 6.5 15 12l-5.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button></div>' +
      '<div class="fx-main">' +
        '<b class="fx-total">' + fmt(fs.total) + '<span class="won">원</span></b>' +
        '<span class="fx-pill">매달 ' + fs.count + '개</span>' +
      '</div>' +
      '<div class="fx-bar">' +
        '<i class="paid" style="width:' + paidPct + '%"></i>' +
        '<i class="up" style="width:' + upPct + '%"></i>' +
      '</div>' +
      '<div class="fx-legend">' +
        '<span><i class="dot exp"></i>나감 <b>' + won(fs.paid) + '</b></span>' +
        '<span><i class="dot up"></i>예정 <b>' + won(fs.up) + '</b></span>' +
      '</div>' + nextHtml;
  }

  /* ── 지출 / 수익 컬럼 ── */
  function entryRow(e, full) {
    var title = e.memo ? e.memo : e.cat;
    var sign = e.type === 'expense' ? '−' : '+';
    var cls = e.type === 'income' ? ' inc' : '';
    var chip = e.fixedId ? '<i class="fx-chip">고정</i>' : '';
    if (full) {
      var sub = e.fixedId
        ? '고정지출 · 매월 ' + (e.fixedDay || Number(e.date.slice(8, 10))) + '일'
        : escapeHtml(e.cat) + (e.memo ? ' · ' : '') + dateShort(e.date);
      return '<button class="detail-row" type="button" data-id="' + e.id + '">' +
        '<i class="cat-dot" style="background:' + catColor(e.type, e.cat) + '"></i>' +
        '<span class="detail-main"><span class="detail-title">' + escapeHtml(title) +
        (e.fixedId ? '<i class="detail-tag">고정</i>' : '') + '</span>' +
        '<span class="detail-sub">' + sub + '</span></span>' +
        '<span class="detail-amt' + cls + '">' + sign + fmt(e.amount) + '</span>' +
        '</button>';
    }
    return '<li><button class="entry' + cls + '" type="button" data-id="' + e.id + '">' +
      '<span class="entry-row"><span class="entry-title">' + escapeHtml(title) + chip + '</span>' +
      '<span class="entry-amt">' + sign + fmt(e.amount) + '</span></span>' +
      '<span class="entry-sub"><i class="cat-dot" style="background:' + catColor(e.type, e.cat) + '"></i>' +
      escapeHtml(e.cat) + '<span class="sep">·</span>' + dateShort(e.date) + '</span>' +
      '</button></li>';
  }

  function renderColumns() {
    ['expense', 'income'].forEach(function (type) {
      var list = sortEntries(entriesOf(view.month).filter(function (e) { return e.type === type; }));
      var total = sum(list);
      var totalEl = $(type === 'expense' ? '#expTotal' : '#incTotal');
      totalEl.textContent = total > 0 ? ((type === 'expense' ? '−' : '+') + fmt(total) + '원') : '0원';
      totalEl.classList.toggle('zero', total === 0);

      var ul = $(type === 'expense' ? '#expList' : '#incList');
      var empty = $(type === 'expense' ? '#expEmpty' : '#incEmpty');
      ul.innerHTML = list.map(function (e) { return entryRow(e, false); }).join('');
      ul.classList.toggle('scroll', list.length > 5);
      empty.hidden = list.length > 0;
      ul.hidden = list.length === 0;
    });

    // 지출 칸 합계 아래: 이번 달에 아직 안 나간 고정지출
    var colUp = $('#colUp');
    if (colUp) {
      var fs = fixedSummary(view.month);
      if (fs.up > 0) {
        colUp.hidden = false;
        colUp.innerHTML = '<i class="dot up"></i>고정 예정 <b>' + won(fs.up) + '</b>';
      } else {
        colUp.hidden = true;
        colUp.innerHTML = '';
      }
    }
  }

  /* ── 메모장 ── */
  function memoLen() { return memoText.length; }

  function updateMemoMeta() {
    var t = memoLen() + '자';
    if (ui.memoSavedAt) t += ' · ' + hhmm(ui.memoSavedAt);
    $('#memoMeta').textContent = t;
  }

  function flashSaved() {
    var b = $('#memoBadge');
    b.classList.add('on');
    clearTimeout(savedTimer);
    savedTimer = setTimeout(function () { b.classList.remove('on'); }, 1500);
  }

  function flushMemo(force) {
    if (!memoDirty && !force) return;
    memoDirty = false;
    try { localStorage.setItem(KEY_MEMO, memoText); } catch (err) { toast('메모를 저장하지 못했어요'); }
    ui.memoSavedAt = Date.now();
    saveUi();
    updateMemoMeta();
    flashSaved();
  }

  function scheduleMemoSave() {
    memoDirty = true;
    updateMemoMeta();
    clearTimeout(memoTimer);
    memoTimer = setTimeout(flushMemo, 400);
  }

  function autosizeMemo() {
    var t = $('#memoText');
    t.style.height = 'auto';
    var max = Math.round(window.innerHeight * 0.4);
    t.style.height = Math.max(92, Math.min(t.scrollHeight, max)) + 'px';
  }

  function memoLines() { return memoText.split('\n'); }

  function parseTodoLine(line) {
    var m = line.match(/^\s*[-*]\s*\[( |x|X)\]\s?(.*)$/);
    if (!m) return null;
    return { done: m[1].toLowerCase() === 'x', text: m[2] };
  }

  function setTodoDone(index, done) {
    var lines = memoLines();
    var item = parseTodoLine(lines[index]);
    if (!item) return;
    lines[index] = '- [' + (done ? 'x' : ' ') + '] ' + item.text;
    memoText = lines.join('\n');
    if (document.activeElement !== $('#memoText') && $('#memoText').value !== memoText) {
      $('#memoText').value = memoText;
    }
    flushMemo(true);
    renderMemo();
  }

  function renderTodoView() {
    var lines = memoLines();
    var html = [];
    var items = 0;
    lines.forEach(function (line, i) {
      var todo = parseTodoLine(line);
      if (todo) {
        items++;
        html.push('<li class="todo' + (todo.done ? ' done' : '') + '">' +
          '<button class="todo-btn" type="button" data-toggle="' + i + '" aria-pressed="' + (todo.done ? 'true' : 'false') + '">' +
          '<span class="todo-box">' +
          '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.8 9.6 17.4 19 8" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</span>' +
          '<span class="todo-text">' + escapeHtml(todo.text) + '</span></button></li>');
      } else if (line.trim() !== '') {
        html.push('<li class="todo-plain">' + escapeHtml(line) + '</li>');
      }
    });
    $('#todoList').innerHTML = html.join('');
    $('#todoEmpty').hidden = html.length > 0;
  }

  function renderMemo() {
    $$('[data-memo-mode]').forEach(function (btn) {
      var on = btn.getAttribute('data-memo-mode') === memoMode;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('#memoMemo').hidden = memoMode !== 'memo';
    $('#memoTodo').hidden = memoMode !== 'todo';
    $('#memoTodoAdd').hidden = memoMode === 'todo';

    if (memoMode === 'memo') {
      var ta = $('#memoText');
      if (document.activeElement !== ta && ta.value !== memoText) ta.value = memoText;
      if (document.activeElement !== ta) autosizeMemo();
    } else {
      renderTodoView();
    }
    updateMemoMeta();
  }

  /* ── 달력 ── */
  function renderCalendar() {
    var grid = $('#calGrid');
    var p = view.month.split('-');
    var y = Number(p[0]);
    var m = Number(p[1]);
    var firstDow = new Date(y, m - 1, 1).getDay();
    var dim = daysInMonth(view.month);
    var list = entriesOf(view.month);
    var byDay = {};
    list.forEach(function (e) {
      var d = Number(e.date.slice(8, 10));
      if (!byDay[d]) byDay[d] = { exp: 0, inc: 0 };
      if (e.type === 'expense') byDay[d].exp += e.amount; else byDay[d].inc += e.amount;
    });

    // 아직 안 나간 고정지출은 그 날짜에 회색 '예정'으로 미리 보여 줍니다
    var fs = fixedSummary(view.month);
    var upByDay = {};
    fs.items.forEach(function (r) {
      if (r.paid) return;
      var d = Number(r.date.slice(8, 10));
      upByDay[d] = (upByDay[d] || 0) + r.amount;
    });

    var html = '';
    for (var i = 0; i < firstDow; i++) html += '<span class="cal-cell" aria-hidden="true"></span>';

    for (var d = 1; d <= dim; d++) {
      var dateStr = view.month + '-' + pad(d);
      var dow = (firstDow + d - 1) % 7;
      var cls = 'cal-cell';
      if (dow === 0) cls += ' sun';
      if (dow === 6) cls += ' sat';
      if (dateStr === todayStr()) cls += ' today';
      if (dateStr === view.selDay) cls += ' sel';
      var sums = byDay[d] || { exp: 0, inc: 0 };
      var up = upByDay[d] || 0;
      var inner = '<span class="d">' + d + '</span>';
      if (sums.exp > 0) inner += '<span class="amt exp">−' + compact(sums.exp) + '</span>';
      if (sums.inc > 0) inner += '<span class="amt inc">+' + compact(sums.inc) + '</span>';
      if (up > 0) inner += '<span class="amt up">예정 ' + compact(up) + '</span>';
      if (isClosed(dateStr) && (sums.exp > 0 || sums.inc > 0)) {
        inner += '<span class="ok" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12.8 9.6 17.4 19 8" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
      }
      if (sums.exp === 0 && sums.inc === 0 && up === 0) inner += '<span class="marks" aria-hidden="true"></span>';
      html += '<button class="' + cls + '" type="button" data-date="' + dateStr + '" aria-label="' +
        dateLabel(dateStr) + (isClosed(dateStr) ? ' 마감 완료' : '') + '">' + inner + '</button>';
    }
    grid.innerHTML = html;
    renderDayDetail();
  }

  function pendingFixedOn(dateStr) {
    var ym = monthOf(dateStr);
    if (!isMonthKey(ym)) return [];
    return fixedSummary(ym).items.filter(function (r) { return !r.paid && r.date === dateStr; });
  }

  function renderDayDetail() {
    var box = $('#calDetail');
    if (!view.selDay) {
      box.innerHTML = '<p class="detail-empty">날짜를 누르면 그날 기록을 볼 수 있어요.</p>';
      return;
    }
    var list = sortEntries(entries.filter(function (e) { return e.date === view.selDay; }));
    var exp = sum(list.filter(function (e) { return e.type === 'expense'; }));
    var inc = sum(list.filter(function (e) { return e.type === 'income'; }));
    var pend = pendingFixedOn(view.selDay);
    var pendSum = sum(pend);
    var closed = closedMap[view.selDay] || null;

    var parts = [];
    if (exp > 0) parts.push('지출 −' + fmt(exp));
    if (inc > 0) parts.push('수익 +' + fmt(inc));
    if (pendSum > 0) parts.push('예정 ' + fmt(pendSum));
    if (!parts.length) parts.push('기록 없음');

    var badge = closed
      ? '<span class="cal-badge done"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12.8 9.6 17.4 19 8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>마감 완료</span>'
      : '<span class="cal-badge before">마감 전</span>';

    var html = '<div class="detail-head"><div class="detail-date">' + dateLabel(view.selDay) +
      '<span>' + weekday(view.selDay) + '요일</span></div>' + badge + '</div>' +
      '<div class="detail-line">' + parts.join(' · ') + '</div>';

    if (list.length || pend.length) {
      html += '<div class="detail-list">' + list.map(function (e) { return entryRow(e, true); }).join('');
      html += pend.map(function (r) {
        return '<button class="detail-row pending" type="button" data-fixed-pending="' + view.selDay + '">' +
          '<i class="cat-dot" style="background:' + catColor('expense', r.f.cat) + '"></i>' +
          '<span class="detail-main"><span class="detail-title">' + escapeHtml(r.f.name) +
            '<i class="detail-tag">고정</i></span>' +
          '<span class="detail-sub">매월 ' + r.day + '일 · 아직 나가지 않았어요</span></span>' +
          '<span class="detail-amt">예정 −' + fmt(r.amount) + '</span></button>';
      }).join('') + '</div>';
    } else {
      html += '<p class="detail-empty">이 날은 기록이 없어요.</p>';
    }

    var dayTotal = inc - exp - pendSum;
    html += '<div class="day-stats">' +
      '<div class="ds"><span class="k">' + (closed ? '하루 합계' : '하루 합계 (예정 포함)') + '</span>' +
        '<b class="v ' + (dayTotal < 0 ? 'neg' : (dayTotal > 0 ? 'inc' : '')) + '">' +
        (dayTotal < 0 ? '−' : (dayTotal > 0 ? '+' : '')) + fmt(Math.abs(dayTotal)) + '원</b></div>' +
      '<div class="ds"><span class="k">이달 잔액</span><b class="v">' +
        (monthNet(view.month) < 0 ? '−' + fmt(Math.abs(monthNet(view.month))) : fmt(monthNet(view.month))) +
        '원</b></div>' +
    '</div>';

    if (closed) {
      html += '<div class="day-actions"><button class="btn-ghost" type="button" data-reopen-day="' + view.selDay + '">다시 열기</button></div>' +
        '<p class="day-note">' + (closed.auto
          ? '지난 날은 마감 표시만 해 두었어요. 기록은 그대로 고칠 수 있어요.'
          : '마감한 날은 기록이 잠겨요. 다시 열면 고칠 수 있어요.') + '</p>';
    } else {
      html += '<div class="day-actions"><button class="btn-primary" type="button" data-close-day="' + view.selDay + '">하루 마감하기</button></div>' +
        '<p class="day-note">고정지출은 그날 지출에 자동으로 들어가요. 금액이 다르면 눌러서 고치면 돼요.</p>';
    }
    box.innerHTML = html;
  }

  /* ── 통계 ── */
  function renderStats() {
    var p = view.month.split('-');
    $('#statTitle').textContent = Number(p[1]) + '월 통계';

    var list = entriesOf(view.month);
    var exp = sum(list.filter(function (e) { return e.type === 'expense'; }));
    var inc = sum(list.filter(function (e) { return e.type === 'income'; }));

    $('#statNums').innerHTML =
      '<div class="stat-num"><div class="k">수익</div><div class="v inc">' + fmt(inc) + '원</div></div>' +
      '<div class="stat-num"><div class="k">지출</div><div class="v exp">' + fmt(exp) + '원</div></div>' +
      '<div class="stat-num"><div class="k">남은 돈</div><div class="v">' + fmt(inc - exp) + '원</div></div>';

    renderStatCard($('#statExpense'), '지출', 'expense', list, exp, false);
    renderStatCard($('#statIncome'), '수익', 'income', list, inc, true);
  }

  function renderStatCard(el, title, type, list, total, incomeCard) {
    el.classList.toggle('income', incomeCard);
    var rows = CATS[type].map(function (c) {
      var amount = list.filter(function (e) { return e.type === type && e.cat === c.name; })
        .reduce(function (a, b) { return a + b.amount; }, 0);
      return { name: c.name, color: c.color, amount: amount };
    }).filter(function (r) { return r.amount > 0; }).sort(function (a, b) { return b.amount - a.amount; });

    var head = '<h3>' + title + ' <span class="total">총 ' + won(total) + '</span></h3>';
    if (!rows.length) {
      el.innerHTML = head + '<p class="stat-empty">이번 달 ' + title + ' 기록이 없어요.</p>';
      return;
    }
    el.innerHTML = head + rows.map(function (r) {
      var pct = total > 0 ? Math.round((r.amount / total) * 100) : 0;
      var width = total > 0 ? Math.max(2, Math.round((r.amount / total) * 100)) : 2;
      return '<div class="cat-row">' +
        '<div class="line"><span class="name"><i class="cat-dot" style="background:' + r.color + '"></i>' +
        escapeHtml(r.name) + '<span class="pct">' + pct + '%</span></span>' +
        '<span class="amt">' + fmt(r.amount) + '원</span></div>' +
        '<div class="bar"><i style="width:' + width + '%"></i></div></div>';
    }).join('');
  }

  /* ── 전체 렌더 ── */
  function renderAll() {
    var added = ensureFixedEntries(view.month);
    if (ensureFixedEntries(todayMonth())) added = true;
    if (added) saveEntries();
    renderMonths();
    renderSummary();
    renderBudget();
    renderQuickAdd();
    renderFixedCard();
    renderColumns();
    renderMemo();
    if (view.tab === 'cal') renderCalendar();
    if (view.tab === 'stat') renderStats();
    if (sv.open) renderSearch();
  }

  /* ── 화면 전환 ── */
  function setTab(tab) {
    view.tab = tab;
    var map = { home: '#viewHome', cal: '#viewCal', stat: '#viewStat' };
    Object.keys(map).forEach(function (k) { $(map[k]).hidden = k !== tab; });
    $$('.tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (tab === 'cal') renderCalendar();
    if (tab === 'stat') renderStats();
    var active = $(map[tab]);
    if (active) active.scrollTop = 0;
  }

  function setMonth(ym, keepTab) {
    view.month = ym;
    view.selDay = ym === todayMonth() ? todayStr() : null;
    renderAll();
  }

  /* ── 시트 공통 ── */
  function showSheet(el) {
    hideToast();
    if (el._hideTimer) { clearTimeout(el._hideTimer); el._hideTimer = null; }
    el.hidden = false;
    $('#backdrop').hidden = false;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        $('#backdrop').classList.add('on');
        el.classList.add('on');
      });
    });
  }
  function hideSheet(el) {
    el.classList.remove('on');
    $('#backdrop').classList.remove('on');
    if (el._hideTimer) clearTimeout(el._hideTimer);
    el._hideTimer = window.setTimeout(function () {
      el._hideTimer = null;
      el.hidden = true;
      var anyOpen = $$('.sheet').some(function (s) { return !s.hidden; });
      if (!anyOpen) $('#backdrop').hidden = true;
    }, 300);
  }
  function closeSheets() {
    $$('.sheet').forEach(function (s) { if (!s.hidden) hideSheet(s); });
  }

  /* ── 입력 시트 ── */
  function defaultDate() {
    if (view.month === todayMonth()) return todayStr();
    var day = Math.min(new Date().getDate(), daysInMonth(view.month));
    return view.month + '-' + pad(day);
  }

  function setTypeUI() {
    $$('#typeSeg button').forEach(function (b) {
      var on = b.getAttribute('data-type') === formType;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var edit = !!editingId;
    $('#sheetTitle').textContent = (formType === 'expense' ? '지출' : '수익') + (edit ? ' 수정' : ' 추가');
    $$('#quickChips button').forEach(function (b) { b.disabled = false; });
  }

  function renderCatChips(selected) {
    var box = $('#catChips');
    box.classList.toggle('income', formType === 'income');
    formCat = selected || ui.lastCat[formType] || CATS[formType][0].name;
    box.innerHTML = CATS[formType].map(function (c) {
      return '<button type="button" data-cat="' + c.name + '" class="' + (c.name === formCat ? 'on' : '') + '">' +
        '<i style="background:' + c.color + '"></i>' + c.name + '</button>';
    }).join('');
  }

  function formatAmountInput() {
    var input = $('#fAmount');
    input.value = amountDigits ? Number(amountDigits).toLocaleString('ko-KR') : '';
    $('#amountField').classList.toggle('has-value', !!amountDigits);
  }

  function setAmount(n) {
    amountDigits = n ? String(Math.round(n)) : '';
    formatAmountInput();
  }

  function shakeAmount() {
    var f = $('#amountField');
    f.classList.remove('shake');
    void f.offsetWidth;
    f.classList.add('shake');
    window.setTimeout(function () { f.classList.remove('shake'); }, 460);
  }

  function openEntrySheet(entry, type, date) {
    if (entry && isLocked(entry.date)) {
      toast('마감한 날이에요. 달력에서 다시 열면 고칠 수 있어요');
      return;
    }
    editingId = entry ? entry.id : null;
    formType = entry ? entry.type : (type || 'expense');
    setAmount(entry ? entry.amount : 0);
    renderCatChips(entry ? entry.cat : null);
    $('#fMemo').value = entry ? entry.memo : '';
    $('#fDate').value = entry ? entry.date : (date || defaultDate());
    $('#btnDelete').hidden = !editingId;
    chipsEdit = false;
    appliedChip = null;
    setTypeUI();
    renderEntryChips();
    paintSaveLabel();
    showSheet($('#entrySheet'));
    var input = $('#fAmount');
    window.setTimeout(function () {
      try { input.focus({ preventScroll: true }); } catch (err) { input.focus(); }
    }, 330);
  }

  function commitEntry() {
    var amount = Number(amountDigits);
    if (!amount || amount <= 0) {
      shakeAmount();
      toast('금액을 입력해 주세요');
      return;
    }
    var date = $('#fDate').value;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) date = defaultDate();
    var memo = $('#fMemo').value.trim().slice(0, 30);
    var now = Date.now();

    if (editingId) {
      var target = entries.filter(function (e) { return e.id === editingId; })[0];
      if (!target) { toast('항목을 찾지 못했어요'); return; }
      target.type = formType;
      target.amount = amount;
      target.cat = formCat;
      target.memo = memo;
      target.date = date;
      target.ts = now;
      // 고정지출에서 자동으로 생긴 항목이면 이번 달만 금액을 바꾸고 원래 금액은 남김
      if (target.fixedId) {
        var fxRec = findFixed(target.fixedId);
        if (fxRec) {
          if (!fxRec.overrides) fxRec.overrides = {};
          if (amount === fxRec.amount) {
            delete fxRec.overrides[target.fixedMonth];
            delete target.amountOverride;
          } else {
            fxRec.overrides[target.fixedMonth] = amount;
            target.amountOverride = amount;
          }
          saveFixed();
        }
      }
    } else {
      entries.push({
        id: uid(), type: formType, amount: amount, cat: formCat,
        memo: memo, date: date, ts: now
      });
    }
    // 고친 날이 '자동 마감 표시'만 된 지난 날이면 표시를 풀어 둡니다
    if (closedMap[date] && closedMap[date].auto) {
      delete closedMap[date];
      saveClosed();
    }
    ui.lastCat[formType] = formCat;
    saveUi();
    if (!saveEntries()) return;

    var wasEdit = !!editingId;
    var justChip = appliedChip;
    editingId = null;
    appliedChip = null;
    hideSheet($('#entrySheet'));
    if (monthOf(date) !== view.month) {
      view.month = monthOf(date);
      view.selDay = date;
    }
    renderAll();
    toast(wasEdit ? '수정했어요' : (justChip ? justChip.name + ' ' + fmt(amount) + '원 기록했어요' : '기록했어요'));
  }

  function deleteEntry() {
    if (!editingId) return;
    var target = entries.filter(function (e) { return e.id === editingId; })[0];
    if (!target) return;
    entries = entries.filter(function (e) { return e.id !== editingId; });
    if (!saveEntries()) { entries.push(target); return; }
    // 고정지출에서 생긴 항목을 지우면 그 달은 다시 살아나지 않도록 기억
    var fixedRec = target.fixedId ? findFixed(target.fixedId) : null;
    if (fixedRec) {
      if (!fixedRec.skips) fixedRec.skips = [];
      if (fixedRec.skips.indexOf(target.fixedMonth) < 0) fixedRec.skips.push(target.fixedMonth);
      saveFixed();
    }
    editingId = null;
    hideSheet($('#entrySheet'));
    renderAll();
    toast(fixedRec ? '이번 달 고정지출에서 뺐어요' : '삭제했어요', '되돌리기', function () {
      entries.push(target);
      saveEntries();
      if (fixedRec) {
        fixedRec.skips = (fixedRec.skips || []).filter(function (m) { return m !== target.fixedMonth; });
        saveFixed();
      }
      renderAll();
    }, 5000);
  }

  /* ── 남은 돈 조정(시작 잔액) 시트 ── */
  function monthFlow(ym) {
    var list = entriesOf(ym);
    var exp = sum(list.filter(function (e) { return e.type === 'expense'; }));
    var inc = sum(list.filter(function (e) { return e.type === 'income'; }));
    return { exp: exp, inc: inc, flow: inc - exp };
  }

  function formatObInput() {
    var input = $('#obAmount');
    input.value = obDigits ? Number(obDigits).toLocaleString('ko-KR') : '';
    $('#obField').classList.toggle('has-value', !!obDigits);
  }

  function paintBalance() {
    var f = monthFlow(view.month);
    var start = (Number(obDigits) || 0) * (obNeg ? -1 : 1);
    var net = start + f.flow;
    var row = function (k, v) {
      return '<div class="r"><span>' + k + '</span><b>' + v + '</b></div>';
    };
    var html = row('시작 잔액', won(start)) +
      row('수익', '+ ' + won(f.inc)) +
      row('지출', '− ' + won(f.exp)) +
      '<div class="r sum"><span>남은 돈</span><b class="' + (net < 0 ? 'neg' : '') + '">' +
        (net < 0 ? '−' : '') + won(Math.abs(net)) + '</b></div>';
    $('#balEq').innerHTML = html;
    $('#btnOpeningClear').hidden = openingOf(view.month) === 0 && !obDigits;
  }

  function openBalanceSheet() {
    var saved = openingOf(view.month);
    obNeg = saved < 0;
    obDigits = String(Math.abs(saved) || '');
    targetDigits = '';
    $('#balMonth').textContent = monthLabel(view.month);
    $('#obTarget').value = '';
    $('#obTargetHint').textContent = '적으면 시작 잔액을 자동으로 계산해요.';
    $('#obTargetHint').classList.remove('warn');
    formatObInput();
    paintBalance();
    showSheet($('#balanceSheet'));
    var input = $('#obAmount');
    window.setTimeout(function () {
      try { input.focus({ preventScroll: true }); } catch (err) { input.focus(); }
    }, 330);
  }

  function applyTarget() {
    var hint = $('#obTargetHint');
    if (!targetDigits) {
      hint.textContent = '적으면 시작 잔액을 자동으로 계산해요.';
      hint.classList.remove('warn');
      return;
    }
    var target = Number(targetDigits);
    var start = target - monthFlow(view.month).flow;
    if (start < 0) {
      hint.textContent = '남은 돈을 ' + won(target) + '으로 맞추려면 시작 잔액이 −' + fmt(-start) +
        '원이어야 해요. 수익·지출을 먼저 조정해 주세요.';
      hint.classList.add('warn');
      return;
    }
    obNeg = false;
    obDigits = start ? String(start) : '';
    formatObInput();
    paintBalance();
    hint.textContent = '남은 돈 ' + won(target) + ' — 시작 잔액을 ' + won(start) + '으로 계산했어요.';
    hint.classList.remove('warn');
  }

  function saveOpening() {
    var n = (Number(obDigits) || 0) * (obNeg ? -1 : 1);
    var before = openingOf(view.month);
    setOpening(view.month, n);
    hideSheet($('#balanceSheet'));
    renderSummary();
    toast(n ? '기초 잔액을 ' + won(n) + '으로 저장했어요' : '기초 잔액을 지웠어요', '되돌리기', function () {
      setOpening(view.month, before);
      renderSummary();
    }, 5000);
  }

  function clearOpening() {
    var before = openingOf(view.month);
    if (!before) { obDigits = ''; formatObInput(); paintBalance(); return; }
    setOpening(view.month, 0);
    hideSheet($('#balanceSheet'));
    renderSummary();
    toast('기초 잔액을 지웠어요', '되돌리기', function () {
      setOpening(view.month, before);
      renderSummary();
    }, 5000);
  }

  /* ── 설정 ── */
  function openSettings() {
    pendingImport = null;
    updateCopyFixedDesc();
    updateFixedManageDesc();
    showSheet($('#settingsSheet'));
  }

  function updateFixedManageDesc() {
    var el = $('#fixedManageDesc');
    if (!el) return;
    var fs = fixedSummary(view.month);
    el.textContent = fs.count
      ? '매달 ' + fs.count + '개 · ' + monthLabel(view.month) + ' ' + won(fs.total)
      : '매달 같은 날짜에 자동으로 잡히는 지출';
  }

  function prevMonthFixed() {
    var prev = addMonths(view.month, -1);
    return entries.filter(function (e) {
      return e.type === 'expense' && e.cat === '고정비' && monthOf(e.date) === prev;
    });
  }

  function updateCopyFixedDesc() {
    var src = prevMonthFixed();
    var el = $('#copyFixedDesc');
    if (!src.length) {
      el.textContent = '지난달에 고정비 기록이 없어요';
      return;
    }
    var dim = daysInMonth(view.month);
    var fresh = src.filter(function (e) {
      var day = Math.min(Number(e.date.slice(8, 10)), dim);
      var date = view.month + '-' + pad(day);
      return !entries.some(function (x) {
        return x.type === 'expense' && x.cat === '고정비' && x.date === date &&
          x.amount === e.amount && x.memo === e.memo;
      });
    });
    el.textContent = fresh.length
      ? '지난달 고정비 ' + fresh.length + '건을 이번 달로'
      : '이번 달 고정비는 이미 다 넣었어요';
  }

  function copyFixed() {
    var src = prevMonthFixed();
    if (!src.length) { toast('지난달 고정비 기록이 없어요'); return; }
    var dim = daysInMonth(view.month);
    var added = [];
    src.forEach(function (e) {
      var day = Math.min(Number(e.date.slice(8, 10)), dim);
      var date = view.month + '-' + pad(day);
      var dup = entries.some(function (x) {
        return x.type === 'expense' && x.cat === '고정비' && x.date === date &&
          x.amount === e.amount && x.memo === e.memo;
      });
      if (dup) return;
      var copy = {
        id: uid(), type: 'expense', amount: e.amount, cat: '고정비',
        memo: e.memo, date: date, ts: Date.now()
      };
      entries.push(copy);
      added.push(copy.id);
    });
    if (!added.length) { toast('이번 달 고정비는 이미 다 넣었어요'); return; }
    saveEntries();
    renderAll();
    updateCopyFixedDesc();
    toast('고정비 ' + added.length + '건을 넣었어요', '되돌리기', function () {
      entries = entries.filter(function (e) { return added.indexOf(e.id) === -1; });
      saveEntries();
      renderAll();
      updateCopyFixedDesc();
    }, 5000);
  }

  /* ── 고정지출 관리 시트 ── */
  function fixedStateOf(f, ym) {
    if (!f.on) return { cls: '', text: '이번 달 쉼' };
    if (f.skips && f.skips.indexOf(ym) >= 0) return { cls: '', text: '이번 달 건너뜀' };
    if (f.startMonth && ym < f.startMonth) return { cls: 'up', text: monthLabel(f.startMonth) + '부터' };
    var date = fixedDateIn(f, ym);
    var t = todayStr();
    if (date < t) return { cls: 'paid', text: '나감 ' + dateShort(date) };
    if (date === t) return { cls: 'paid', text: '오늘 나감' };
    return { cls: 'up', text: dateShort(date) + ' 예정' };
  }

  function fixedRowHtml(f) {
    var ym = view.month;
    var st = fixedStateOf(f, ym);
    var amt = fixedAmountIn(f, ym);
    return '<li class="fx-row' + (f.on ? '' : ' off') + '">' +
      '<button class="fx-row-main" type="button" data-fx-row="' + f.id + '" aria-label="' + escapeHtml(f.name) + ' — 이번 달 금액 고치기">' +
        '<span class="fx-info">' +
          '<span class="fx-name">' + escapeHtml(f.name) + '</span>' +
          '<span class="fx-meta"><i class="cat-dot" style="background:' + catColor('expense', f.cat) + '"></i>' +
            '매월 ' + f.day + '일 · ' + escapeHtml(f.cat) + '</span>' +
        '</span>' +
        '<span class="fx-right"><b class="fx-amt">' + won(amt) + '</b>' +
          '<span class="fx-state ' + st.cls + '">' + st.text + '</span></span>' +
      '</button>' +
      '<button class="sw' + (f.on ? ' on' : '') + '" type="button" data-fx-toggle="' + f.id + '" role="switch" aria-checked="' + (f.on ? 'true' : 'false') + '" aria-label="' + escapeHtml(f.name) + ' 사용"></button>' +
      '</li>';
  }

  function renderFixedSheet() {
    var body = $('#fxBody');
    if (!body) return;
    $('#fxTitle').textContent = '고정지출 · ' + monthLabel(view.month);

    if (!fixedList.length) {
      body.innerHTML = '<p class="fx-none">아직 등록한 고정지출이 없어요.<br>월세·통신비·보험처럼 매달 나가는 돈을 등록해 두면 그 날짜에 자동으로 지출로 잡혀요.</p>' +
        '<button class="fx-add" type="button" data-fixed-add>+ 고정지출 추가</button>';
      return;
    }

    var fs = fixedSummary(view.month);
    var onList = fixedList.filter(function (f) { return f.on; });
    var offList = fixedList.filter(function (f) { return !f.on; });
    var paidPct = fs.total ? Math.round(fs.paid / fs.total * 100) : 0;
    var upPct = fs.total ? Math.round(fs.up / fs.total * 100) : 0;

    var sumHtml = '<div class="fx-sum">' +
      '<div class="r1"><span class="k">' + monthLabel(view.month) + ' 고정지출</span>' +
        '<b class="v">' + fmt(fs.total) + '<span>원</span></b></div>';
    if (fs.total > 0) {
      sumHtml += '<div class="fx-bar">' +
        '<i class="paid" style="width:' + paidPct + '%"></i>' +
        '<i class="up" style="width:' + upPct + '%"></i>' +
        '</div>' +
        '<div class="fx-legend">' +
          '<span><i class="dot exp"></i>나감 <b>' + won(fs.paid) + '</b></span>' +
          '<span><i class="dot up"></i>예정 <b>' + won(fs.up) + '</b></span>' +
        '</div>';
    }
    sumHtml += '</div>';

    body.innerHTML = sumHtml +
      '<div class="fs-label">사용 중 ' + onList.length + '개 <span>· 매달 이 날짜에 자동으로 잡혀요</span></div>' +
      (onList.length
        ? '<ul class="fx-list">' + onList.map(fixedRowHtml).join('') + '</ul>'
        : '<p class="fx-none">사용 중인 고정지출이 없어요.</p>') +
      '<div class="fs-label">쉬는 중 ' + offList.length + '개 <span>· 다시 켜면 그 달부터 잡혀요</span></div>' +
      (offList.length
        ? '<ul class="fx-list">' + offList.map(fixedRowHtml).join('') + '</ul>'
        : '<p class="fx-none">쉬는 중인 항목이 없어요.</p>') +
      '<button class="fx-add" type="button" data-fixed-add>+ 고정지출 추가</button>' +
      '<p class="fs-note">한 번 등록해 두면 매달 같은 날짜에 지출로 잡혀요. 항목을 누르면 그 달 것만 고칠 수 있고, 원래 금액은 그대로 남아요.<br>' +
      '31일이 없는 달은 그 달 마지막 날에 잡혀요.</p>';
  }

  function openFixedSheet() {
    renderFixedSheet();
    showSheet($('#fixedSheet'));
  }

  function toggleFixed(id) {
    var f = findFixed(id);
    if (!f) return;
    f.on = !f.on;
    if (f.on && f.skips) f.skips = f.skips.filter(function (m) { return m !== view.month; });
    saveFixed();
    if (ensureFixedEntries(view.month)) saveEntries();
    renderAll();
    renderFixedSheet();
    toast(f.on ? f.name + ' 다시 켰어요' : f.name + ' — ' + monthLabel(view.month) + '부터 쉴게요');
  }

  /* ── 고정지출 추가 시트 ── */
  function formatFxAmountInput() {
    var input = $('#fxAmount');
    input.value = fxDigits ? Number(fxDigits).toLocaleString('ko-KR') : '';
    $('#fxAmountField').classList.toggle('has-value', !!fxDigits);
  }

  function renderFxCats() {
    var box = $('#fxCats');
    box.innerHTML = CATS.expense.map(function (c) {
      return '<button type="button" data-fx-cat="' + c.name + '" class="' + (c.name === fxCat ? 'on' : '') + '">' +
        '<i style="background:' + c.color + '"></i>' + c.name + '</button>';
    }).join('');
  }

  function thisMonthLabel() {
    var ym = view.month;
    var isNow = ym === todayMonth();
    return isNow ? '이번 달' : (Number(ym.split('-')[1]) + '월');
  }

  function paintFxDay() {
    $('#fxDayVal').textContent = fxDay;
    $('#fxDayMinus').disabled = fxDay <= 1;
    $('#fxDayPlus').disabled = fxDay >= 31;
    $('#fxDayLast').classList.toggle('on', fxDay === 31);
    $('#fxThisTitle').textContent = thisMonthLabel() + ' 것도 넣기';
    updateThisMonthRow();
  }

  function updateThisMonthRow() {
    var row = $('#fxThisMonth');
    var sw = $('#fxThisSw');
    row.classList.toggle('off', !fxIncludeThis);
    row.setAttribute('aria-pressed', fxIncludeThis ? 'true' : 'false');
    sw.classList.toggle('on', fxIncludeThis);
    sw.setAttribute('aria-checked', fxIncludeThis ? 'true' : 'false');

    var dim = daysInMonth(view.month);
    var day = Math.min(fxDay, dim);
    var date = view.month + '-' + pad(day);
    var amount = Number(fxDigits) || 0;
    if (!fxIncludeThis) {
      $('#fxThisDesc').textContent = '다음 달(' + monthLabel(addMonths(view.month, 1)) + ')부터 잡혀요';
      return;
    }
    var when = (Number(view.month.split('-')[1])) + '월 ' + day + '일';
    $('#fxThisDesc').textContent = date <= todayStr()
      ? when + ' · ' + won(amount) + ' 지출로 기록' + (fxDelayNotice(date))
      : when + ' · ' + won(amount) + ' 예정으로 홈에 표시';
  }

  function fxDelayNotice(date) {
    return date < todayStr() ? ' (지난 날이라 바로 반영)' : '';
  }

  function openFixedAdd() {
    editingFixedId = null;
    fxDigits = '';
    fxCat = '고정비';
    fxDay = Math.min(new Date().getDate(), daysInMonth(view.month));
    fxIncludeThis = view.month >= todayMonth();
    $('#fxName').value = '';
    $('#fxAddTitle').textContent = '고정지출 추가';
    formatFxAmountInput();
    renderFxCats();
    paintFxDay();
    showSheet($('#fixedAddSheet'));
    var input = $('#fxAmount');
    window.setTimeout(function () {
      try { input.focus({ preventScroll: true }); } catch (err) { input.focus(); }
    }, 330);
  }

  function saveFixedAdd() {
    var amount = Number(fxDigits);
    if (!amount || amount <= 0) {
      var f = $('#fxAmountField');
      f.classList.remove('shake');
      void f.offsetWidth;
      f.classList.add('shake');
      window.setTimeout(function () { f.classList.remove('shake'); }, 460);
      toast('금액을 입력해 주세요');
      return;
    }
    var name = $('#fxName').value.trim().slice(0, 30);
    if (!name) {
      toast('이름을 입력해 주세요');
      $('#fxName').focus();
      return;
    }
    var ym = view.month;
    var rec = {
      id: uid(), name: name, day: fxDay, amount: amount, cat: fxCat, memo: '',
      on: true, startMonth: fxIncludeThis ? ym : addMonths(ym, 1),
      overrides: {}, skips: [], createdAt: Date.now()
    };
    fixedList.push(rec);
    saveFixed();
    if (ensureFixedEntries(ym)) saveEntries();
    hideSheet($('#fixedAddSheet'));
    renderAll();
    renderFixedSheet();
    toast(name + ' 고정지출을 등록했어요 · 매달 ' + fxDay + '일');
  }

  /* ── 이번 달 금액만 바꾸기 ── */
  function formatFxAmtInput() {
    var input = $('#fxAmtInput');
    input.value = fxAmtDigits ? Number(fxAmtDigits).toLocaleString('ko-KR') : '';
    $('#fxAmtField').classList.toggle('has-value', !!fxAmtDigits);
  }

  function paintFxAmtEq() {
    var f = findFixed(fxAmtId);
    var box = $('#fxAmtEq');
    if (!f || !box) return;
    var n = Number(fxAmtDigits) || 0;
    var diff = n - f.amount;
    var row = function (k, v, cls) {
      return '<div class="r' + (cls ? ' ' + cls : '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
    };
    box.innerHTML = row('원래 금액', won(f.amount)) +
      row('이번 달 금액', won(n)) +
      '<div class="r sum"><span>차이</span><b class="' + (diff < 0 ? 'neg' : '') + '">' +
      (diff === 0 ? '그대로' : (diff > 0 ? '+' : '') + fmt(diff) + '원') + '</b></div>';
  }

  function openFixedAmount(id) {
    var f = findFixed(id);
    if (!f) return;
    fxAmtId = id;
    fxAmtDigits = String(fixedAmountIn(f, view.month));
    $('#fxAmtTitle').textContent = '이번 달 금액';
    $('#fxAmtName').textContent = f.name + ' · ' + monthLabel(view.month);
    $('#fxAmtOrig').textContent = '원래 ' + won(f.amount);
    formatFxAmtInput();
    paintFxAmtEq();
    showSheet($('#fxAmtSheet'));
  }

  function applyFixedAmount(f, ym, n) {
    if (!f.overrides) f.overrides = {};
    if (n === f.amount) delete f.overrides[ym];
    else f.overrides[ym] = n;
    entries.forEach(function (e) {
      if (e.fixedId !== f.id || e.fixedMonth !== ym) return;
      e.amount = n;
      if (n === f.amount) delete e.amountOverride;
      else e.amountOverride = n;
    });
  }

  function saveFixedAmount() {
    var f = findFixed(fxAmtId);
    if (!f) { hideSheet($('#fxAmtSheet')); return; }
    var n = Number(fxAmtDigits);
    if (!n || n <= 0) { toast('금액을 입력해 주세요'); return; }
    var before = fixedAmountIn(f, view.month);
    var beforeEntries = entries.map(function (e) { return { id: e.id, amount: e.amount, ov: e.amountOverride }; });
    applyFixedAmount(f, view.month, n);
    saveFixed();
    saveEntries();
    hideSheet($('#fxAmtSheet'));
    renderAll();
    renderFixedSheet();
    toast(f.name + ' ' + monthLabel(view.month) + ' 금액을 ' + won(n) + '으로 바꿨어요', '되돌리기', function () {
      applyFixedAmount(f, view.month, before);
      beforeEntries.forEach(function (b) {
        var e = entries.filter(function (x) { return x.id === b.id; })[0];
        if (!e) return;
        e.amount = b.amount;
        if (b.ov) e.amountOverride = b.ov; else delete e.amountOverride;
      });
      saveFixed(); saveEntries(); renderAll(); renderFixedSheet();
    }, 5000);
  }

  function restoreFixedAmount() {
    var f = findFixed(fxAmtId);
    if (!f) return;
    applyFixedAmount(f, view.month, f.amount);
    saveFixed();
    saveEntries();
    hideSheet($('#fxAmtSheet'));
    renderAll();
    renderFixedSheet();
    toast('원래 금액 ' + won(f.amount) + '으로 되돌렸어요');
  }

  function deleteFixed() {
    var f = findFixed(fxAmtId);
    if (!f) return;
    var idx = fixedList.indexOf(f);
    fixedList.splice(idx, 1);
    saveFixed();
    hideSheet($('#fxAmtSheet'));
    renderAll();
    renderFixedSheet();
    toast(f.name + ' 고정지출을 지웠어요 · 이미 잡힌 지출은 그대로', '되돌리기', function () {
      fixedList.splice(idx, 0, f);
      saveFixed(); renderAll(); renderFixedSheet();
    }, 5000);
  }

  /* ── 하루 마감 ── */
  function closeDay(dateStr) {
    if (!isDateKey(dateStr)) return;
    var prev = closedMap[dateStr] || null;
    closedMap[dateStr] = { t: Date.now(), auto: false };
    saveClosed();
    if (monthOf(dateStr) === view.month) renderCalendar();
    toast(dateLabel(dateStr) + ' 하루 마감했어요', '되돌리기', function () {
      if (prev) closedMap[dateStr] = prev; else delete closedMap[dateStr];
      saveClosed();
      if (monthOf(dateStr) === view.month) renderCalendar();
    }, 5000);
  }

  function reopenDay(dateStr) {
    if (!isDateKey(dateStr)) return;
    delete closedMap[dateStr];
    saveClosed();
    if (monthOf(dateStr) === view.month) renderCalendar();
    toast(dateLabel(dateStr) + ' 다시 열었어요');
  }

  function exportBackup() {
    var payload = {
      app: 'ledger',
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      memo: memoText,
      opening: ui.opening,
      budget: budgetOf(),
      chips: normalizeChips(ui.chips),
      chipHidden: normalizeChipHidden(ui.chipHidden),
      fixed: fixedList,
      closed: closedMap,
      entries: entries
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = '나만의가계부-' + todayStr() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    toast('백업 파일을 내려받았어요');
  }

  function importFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var data;
      try { data = JSON.parse(String(reader.result)); } catch (err) { toast('백업 파일을 읽지 못했어요'); return; }
      var arr = data && Array.isArray(data.entries) ? data.entries.filter(isValidEntry) : [];
      var fx = normalizeFixedList(data && data.fixed);
      var budgetIn = normalizeBudget(data && data.budget);
      var chipsIn = normalizeChips(data && data.chips);
      if (!arr.length && !fx.length && !budgetIn && !chipsIn.length) { toast('불러올 기록이 없어요'); return; }
      pendingImport = {
        entries: arr.map(normalizeEntry),
        memo: typeof data.memo === 'string' ? data.memo : '',
        opening: normalizeOpening(data.opening),
        budget: budgetIn,
        chips: chipsIn,
        chipHidden: normalizeChipHidden(data.chipHidden),
        fixed: fx,
        closed: normalizeClosed(data && data.closed)
      };
      toast('기록 ' + arr.length + '건' + (fx.length ? ' · 고정지출 ' + fx.length + '개' : '') +
        (pendingImport.chips.length ? ' · 칩 ' + pendingImport.chips.length + '개' : '') +
        '를 불러올까요? 지금 기록은 바뀝니다', '불러오기', function () {
        if (!pendingImport) return;
        entries = pendingImport.entries;
        memoText = pendingImport.memo;
        ui.opening = pendingImport.opening || {};
        ui.budget = pendingImport.budget || 0;
        ui.chips = pendingImport.chips || [];
        ui.chipHidden = pendingImport.chipHidden || [];
        fixedList = pendingImport.fixed || [];
        closedMap = pendingImport.closed || {};
        pendingImport = null;
        saveEntries();
        saveUi();
        saveFixed();
        saveClosed();
        try { localStorage.setItem(KEY_MEMO, memoText); } catch (err) { /* 무시 */ }
        renderMemo(); autosizeMemo();
        renderAll();
        hideSheet($('#settingsSheet'));
        toast('불러왔어요');
      }, 8000);
    };
    reader.onerror = function () { toast('백업 파일을 읽지 못했어요'); };
    reader.readAsText(file);
  }

  function armReset() {
    var btn = $('#btnReset');
    if (!resetArmed) {
      resetArmed = true;
      btn.classList.add('confirming');
      btn.querySelector('.row-title').textContent = '한 번 더 누르면 모두 지웁니다';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(disarmReset, 4000);
      return;
    }
    clearTimeout(resetTimer);
    disarmReset();
    entries = [];
    fixedList = [];
    closedMap = {};
    memoText = '';
    ui.lastCat = { expense: '식비', income: '월급' };
    ui.memoSavedAt = 0;
    ui.opening = {};
    ui.budget = 0;
    ui.chips = [];
    ui.chipHidden = [];
    try {
      localStorage.removeItem(KEY_ENTRIES);
      localStorage.removeItem(KEY_MEMO);
      localStorage.removeItem(KEY_UI);
      localStorage.removeItem(KEY_FIXED);
      localStorage.removeItem(KEY_CLOSED);
    } catch (err) { /* 무시 */ }
    view.selDay = todayStr();
    $('#memoText').value = '';
    autosizeMemo();
    renderAll();
    hideSheet($('#settingsSheet'));
    toast('모두 지웠어요');
  }
  function disarmReset() {
    resetArmed = false;
    var btn = $('#btnReset');
    btn.classList.remove('confirming');
    btn.querySelector('.row-title').textContent = '전체 초기화';
  }

  /* ════════════════════════════════════════════════════════════
     v1.4.0 — ① 이번 달 지출 한도 바 ② ⚡ 자주 쓰는 지출 원탭 칩 ③ 내역 검색
     ════════════════════════════════════════════════════════════ */
  var CHIP_ICONS = { '식비': '🍚', '카페': '☕', '교통': '🚗', '쇼핑': '🛒', '고정비': '🧾', '의료': '💊', '여가': '🎬', '기타': '✨' };
  var currentChips = [];
  var appliedChip = null;
  var chipsEdit = false;
  var bgDigits = '';
  var sv = { open: false, q: '', scope: 'month', cat: '전체' };

  function chipIcon(cat) { return CHIP_ICONS[cat] || '✨'; }

  /* ── ① 이번 달 지출 한도 ── */
  function budgetOf() { return normalizeBudget(ui.budget); }
  function variableSpend(ym) {
    return sum(entriesOf(ym).filter(function (e) { return e.type === 'expense' && !e.fixedId; }));
  }
  function daysLeftIn(ym) {
    var days = daysInMonth(ym);
    if (ym !== todayMonth()) return days;
    return Math.max(1, days - new Date().getDate());
  }

  function renderBudget() {
    var tap = $('#budgetTap');
    if (!tap) return;
    var budget = budgetOf();
    var used = variableSpend(view.month);
    var isNow = view.month === todayMonth();
    var over = budget > 0 && used > budget;

    var label = $('#budgetLabel');
    if (label) {
      label.textContent = isNow ? '이번 달 지출 한도'
        : (Number(view.month.split('-')[1]) + '월 지출 한도');
    }
    tap.classList.toggle('warn', over);
    tap.classList.toggle('is-empty', !budget);

    var pctEl = $('#budgetPct');
    var fill = $('#budgetFill');
    var leftEl = $('#budgetLeft');
    var limitEl = $('#budgetLimit');

    if (!budget) {
      pctEl.textContent = '한도 정하기';
      pctEl.classList.add('cta');
      fill.style.width = '0%';
      leftEl.textContent = '변동지출 ' + won(used);
      limitEl.textContent = '목표를 정하면 남은 돈을 세어 드려요';
      tap.setAttribute('aria-label', '이번 달 지출 한도 정하기');
      return;
    }
    pctEl.classList.remove('cta');

    var pct = used / budget * 100;
    pctEl.textContent = pct >= 100 ? Math.min(999, Math.round(pct)) + '%'
      : (Math.round(pct * 10) / 10) + '%';
    fill.style.width = Math.min(100, pct) + '%';

    var left = budget - used;
    leftEl.textContent = over ? fmt(-left) + '원 넘었어요' : fmt(left) + '원 남음';
    limitEl.textContent = '한도 ' + won(budget);

    tap.setAttribute('aria-label', '이번 달 지출 한도 수정 — 한도 ' + won(budget) + ', ' +
      (over ? fmt(-left) + '원 초과' : fmt(left) + '원 남음'));
  }

  function bgRow(label, value, opt) {
    opt = opt || {};
    return '<div class="r' + (opt.sum ? ' sum' : '') + '">' +
      '<span>' + label + '</span><b' + (opt.neg ? ' class="neg"' : '') + '>' + value + '</b></div>';
  }

  function paintBudgetSheet() {
    var budget = Number(bgDigits) || 0;
    var used = variableSpend(view.month);
    var left = budget - used;
    var days = daysLeftIn(view.month);
    var rows = [];
    rows.push(bgRow('이번 달 변동지출', won(used)));
    rows.push(bgRow('한도', budget ? won(budget) : '—'));
    if (budget) {
      if (left >= 0) {
        rows.push(bgRow('남은 금액', won(left), { sum: true }));
        rows.push(bgRow('남은 ' + days + '일로 나누면', '하루 ' + won(Math.round(left / days)) + '씩'));
      } else {
        rows.push(bgRow('넘은 금액', '−' + won(-left), { sum: true, neg: true }));
        rows.push(bgRow('남은 ' + days + '일', '이미 한도를 넘었어요'));
      }
    }
    $('#bgEq').innerHTML = rows.join('');

    var hint = $('#bgHint');
    if (!budget) {
      hint.textContent = '목표를 정하면 이번 달 남은 돈과 하루에 쓸 수 있는 금액을 계산해 드려요.';
    } else if (view.month === todayMonth()) {
      var d = new Date().getDate();
      var paceAmt = Math.round(budget * d / daysInMonth(view.month));
      var diff = used - paceAmt;
      var paceText = diff > 0
        ? '오늘(' + d + '일) 페이스 ' + won(paceAmt) + '보다 ' + won(diff) + ' 더 썼어요.'
        : '오늘(' + d + '일) 페이스 ' + won(paceAmt) + '보다 ' + won(-diff) + ' 적게 썼어요.';
      hint.textContent = paceText + ' 한도는 매달 같은 금액으로 쓰여요.';
    } else {
      hint.textContent = '한도는 매달 같은 금액으로 쓰여요. 그 달 지출에서 고정지출은 빼고 셈합니다.';
    }
    $$('#bgPresets button').forEach(function (b) {
      b.classList.toggle('on', String(budget) === b.getAttribute('data-set'));
    });
  }

  function openBudgetSheet() {
    var b = budgetOf();
    bgDigits = b ? String(b) : '';
    $('#bgAmount').value = b ? fmt(b) : '';
    $('#budgetMonth').textContent = monthLabel(view.month) + (view.month === todayMonth() ? ' · 이번 달' : '');
    paintBudgetSheet();
    showSheet($('#budgetSheet'));
  }

  function saveBudget() {
    var n = Number(bgDigits) || 0;
    ui.budget = n > 0 ? Math.round(n) : 0;
    saveUi();
    hideSheet($('#budgetSheet'));
    renderBudget();
    toast(n > 0 ? '이번 달 지출 한도를 ' + won(n) + '로 정했어요' : '지출 한도를 지웠어요');
  }

  function clearBudget() {
    bgDigits = '';
    ui.budget = 0;
    saveUi();
    hideSheet($('#budgetSheet'));
    renderBudget();
    toast('지출 한도를 지웠어요');
  }

  /* ── ② ⚡ 자주 쓰는 지출 칩 ── */
  function chipsList() {
    var pinned = Array.isArray(ui.chips) ? ui.chips : [];
    var hidden = Array.isArray(ui.chipHidden) ? ui.chipHidden : [];
    var out = [];
    var seen = {};
    pinned.forEach(function (c) {
      if (!c || !c.name) return;
      var name = String(c.name).slice(0, 12);
      if (seen[name]) return;
      seen[name] = 1;
      out.push({ name: name, amount: Math.round(Number(c.amount) || 0), cat: catName('expense', c.cat), pinned: true });
    });

    var todayMs = new Date(todayStr() + 'T00:00:00').getTime();
    var map = {};
    entries.forEach(function (e) {
      if (e.type !== 'expense' || e.fixedId) return;
      var t = new Date(e.date + 'T00:00:00').getTime();
      if (todayMs - t > 59 * 86400000) return;
      var name = String(e.memo || e.cat).trim().slice(0, 12);
      if (!name) return;
      if (!map[name]) map[name] = { name: name, cat: e.cat, count: 0, last: '', amount: e.amount, amounts: {} };
      map[name].count++;
      map[name].amounts[e.amount] = (map[name].amounts[e.amount] || 0) + 1;
      if (e.date >= map[name].last) {
        map[name].last = e.date;
        map[name].cat = e.cat;
        map[name].lastAmount = e.amount;
      }
    });

    Object.keys(map).map(function (k) { return map[k]; })
      .filter(function (c) { return c.count >= 2 && !seen[c.name] && hidden.indexOf(c.name) < 0; })
      .sort(function (a, b) {
        if (b.count !== a.count) return b.count - a.count;
        return a.last < b.last ? 1 : -1;
      })
      .slice(0, 3)
      .forEach(function (c) {
        var amt = c.lastAmount || c.amount;
        var best = 0;
        Object.keys(c.amounts).forEach(function (a) {
          if (c.amounts[a] > best) { best = c.amounts[a]; amt = Number(a); }
        });
        out.push({ name: c.name, amount: amt, cat: catName('expense', c.cat), pinned: false });
      });

    return out.slice(0, 6);
  }

  function chipHtml(c, i, mode) {
    var inner = '<span class="ico" aria-hidden="true">' + chipIcon(c.cat) + '</span>' +
      '<span class="nm">' + escapeHtml(c.name) + '</span>' +
      '<span class="am">' + fmt(c.amount) + '</span>';
    if (mode === 'edit') {
      return '<button class="q1chip del" type="button" data-chipdel="' + i + '" aria-label="' + escapeHtml(c.name) + ' 칩 빼기">' +
        '<span class="x" aria-hidden="true">×</span>' + inner + '</button>';
    }
    var on = (mode === 'sheet' && appliedChip && appliedChip.name === c.name) ? ' on' : '';
    return '<button class="q1chip' + on + '" type="button" data-chip="' + i + '" aria-label="' + escapeHtml(c.name) + ' ' + won(c.amount) + '">' + inner + '</button>';
  }

  function renderQuickAdd() {
    var row = $('#qaRow');
    if (!row) return;
    currentChips = chipsList();
    row.innerHTML = currentChips.length
      ? currentChips.map(function (c, i) { return chipHtml(c, i, 'home'); }).join('')
      : '<span class="q1-empty">지출을 몇 번 기록하면 자주 쓰는 항목이 여기 모여요</span>';
  }

  function renderEntryChips() {
    var block = $('#q1Block');
    var row = $('#entryChips');
    var editBtn = $('#q1Edit');
    if (!block || !row) return;
    block.hidden = formType !== 'expense' || !!editingId; /* 수정할 때는 칩 대신 지금 값만 */
    if (block.hidden) return;

    currentChips = chipsList();
    var mode = chipsEdit ? 'edit' : 'sheet';
    var addHtml = chipsEdit
      ? '<button class="q1chip add" type="button" data-chipsave="1">+ 지금 값 고정</button>'
      : '';
    var html = addHtml + currentChips.map(function (c, i) { return chipHtml(c, i, mode); }).join('');
    if (!html) html = '<span class="q1-empty">기록이 쌓이면 자주 쓰는 지출이 여기 모여요</span>';
    row.innerHTML = html;

    editBtn.classList.toggle('on', chipsEdit);
    editBtn.setAttribute('aria-pressed', chipsEdit ? 'true' : 'false');
    editBtn.textContent = chipsEdit ? '완료' : '편집';
    $('#q1Hint').hidden = !chipsEdit;
  }

  function paintSaveLabel() {
    var b = $('#btnSave');
    if (!b) return;
    if (editingId || !appliedChip) { b.textContent = '저장'; return; }
    b.textContent = appliedChip.name.slice(0, 6) + ' ' + fmt(appliedChip.amount) + '원 저장';
  }

  function applyChip(chip) {
    if (!chip) return;
    if (formType !== 'expense') { formType = 'expense'; setTypeUI(); }
    renderCatChips(catName('expense', chip.cat));
    $('#fMemo').value = chip.name;
    amountDigits = String(chip.amount || '');
    formatAmountInput();
    appliedChip = { name: chip.name, amount: chip.amount };
    paintSaveLabel();
    renderEntryChips();
    var a = document.activeElement;
    if (a && a.tagName === 'INPUT' && a.blur) a.blur();
    var body = $('#entrySheet .sheet-body');
    if (body) body.scrollTop = 0;
  }

  function openEntryWithChip(i) {
    var c = currentChips[i];
    if (!c) return;
    openEntrySheet(null, 'expense');
    applyChip(c);
  }

  function removeChip(i) {
    var c = currentChips[i];
    if (!c) return;
    var beforeChips = (ui.chips || []).slice();
    var beforeHidden = (ui.chipHidden || []).slice();
    if (c.pinned) {
      ui.chips = beforeChips.filter(function (x) { return x.name !== c.name; });
    } else {
      ui.chipHidden = beforeHidden.concat([c.name]).filter(function (n, k, arr) { return arr.indexOf(n) === k; });
    }
    saveUi();
    renderQuickAdd();
    renderEntryChips();
    toast('‘' + c.name + '’ 칩을 뺐어요', '되돌리기', function () {
      ui.chips = beforeChips;
      ui.chipHidden = beforeHidden;
      saveUi();
      renderQuickAdd();
      renderEntryChips();
    }, 4000);
  }

  function pinCurrentChip() {
    var amount = Number(amountDigits) || 0;
    if (!amount) { shakeAmount(); toast('금액을 먼저 넣어 주세요'); return; }
    var name = ($('#fMemo').value || '').trim() || formCat;
    name = name.slice(0, 12);
    ui.chips = (ui.chips || []).filter(function (c) { return c.name !== name; });
    ui.chips.unshift({ name: name, amount: amount, cat: formCat });
    if (ui.chips.length > 8) ui.chips = ui.chips.slice(0, 8);
    ui.chipHidden = (ui.chipHidden || []).filter(function (n) { return n !== name; });
    saveUi();
    renderQuickAdd();
    renderEntryChips();
    toast('‘' + name + '’ 칩을 고정했어요');
  }

  /* ── ③ 내역 검색 ── */
  function searchList(q) {
    var base = sv.scope === 'all' ? entries.slice() : entriesOf(view.month);
    var needle = q.toLowerCase().replace(/\s+/g, '');
    return base.filter(function (e) {
      if (sv.cat !== '전체' && e.cat !== sv.cat) return false;
      if (!needle) return true;
      var hay = [e.memo, e.cat, String(e.amount), fmt(e.amount), e.type === 'expense' ? '지출' : '수익']
        .join(' ').toLowerCase().replace(/\s+/g, '');
      return hay.indexOf(needle) >= 0;
    }).sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.ts || 0) - (a.ts || 0);
    });
  }

  function svDayLabel(dateStr) {
    var year = dateStr.slice(0, 4);
    var label = dateLabel(dateStr);
    return year === todayStr().slice(0, 4) ? label : Number(year) + '년 ' + label;
  }

  function renderSearch() {
    var body = $('#svBody');
    if (!body) return;

    var monthBtn = $('#svScope [data-scope="month"]');
    var allBtn = $('#svScope [data-scope="all"]');
    if (monthBtn) {
      monthBtn.textContent = view.month === todayMonth() ? '이번 달'
        : (Number(view.month.split('-')[1]) + '월');
      monthBtn.classList.toggle('on', sv.scope === 'month');
      monthBtn.setAttribute('aria-selected', sv.scope === 'month' ? 'true' : 'false');
    }
    if (allBtn) {
      allBtn.classList.toggle('on', sv.scope === 'all');
      allBtn.setAttribute('aria-selected', sv.scope === 'all' ? 'true' : 'false');
    }

    var cats = ['전체'];
    CATS.expense.concat(CATS.income).forEach(function (c) {
      if (cats.indexOf(c.name) < 0) cats.push(c.name);
    });
    var catBox = $('#svCats');
    catBox.innerHTML = cats.map(function (n) {
      return '<button type="button" class="sv-cat' + (sv.cat === n ? ' on' : '') + '" data-svcat="' + n + '" aria-pressed="' + (sv.cat === n ? 'true' : 'false') + '">' + n + '</button>';
    }).join('');

    var q = sv.q.trim();
    var list = searchList(q);
    var exp = 0, inc = 0;
    list.forEach(function (e) { if (e.type === 'expense') exp += e.amount; else inc += e.amount; });

    var sums = [];
    if (exp) sums.push('<span class="exp">지출 −' + fmt(exp) + '원</span>');
    if (inc) sums.push('<span class="inc">수익 +' + fmt(inc) + '원</span>');
    var sumHtml = '<div class="sv-sum">' +
      '<span class="sv-count">총 ' + list.length + '건</span>' +
      '<span class="sv-sums">' + (sums.length ? sums.join('<i>·</i>') : '<span class="muted">합계 0원</span>') + '</span>' +
      '</div>';

    if (!list.length) {
      var empty = '<div class="sv-empty">' +
        '<div class="sv-empty-ico" aria-hidden="true">🔍</div>' +
        '<p>' + (q ? '‘' + escapeHtml(q) + '’로 찾은 내역이 없어요' : '이 달에는 내역이 없어요') + '</p>' +
        (sv.scope === 'month'
          ? '<button class="sv-more" type="button" data-sv-all="1">전체 기간에서 찾기</button>'
          : '<p class="sub">다른 말로 찾거나, 위에서 카테고리를 풀어 보세요</p>') +
        '</div>';
      body.innerHTML = sumHtml + empty;
      return;
    }

    var groups = {}, order = [];
    list.forEach(function (e) {
      if (!groups[e.date]) { groups[e.date] = { exp: 0, inc: 0, list: [] }; order.push(e.date); }
      groups[e.date].list.push(e);
      if (e.type === 'expense') groups[e.date].exp += e.amount; else groups[e.date].inc += e.amount;
    });

    var html = order.map(function (d) {
      var g = groups[d];
      var parts = [];
      if (g.exp) parts.push('<span class="exp">−' + fmt(g.exp) + '</span>');
      if (g.inc) parts.push('<span class="inc">+' + fmt(g.inc) + '</span>');
      var rows = g.list.map(function (e) {
        var title = e.memo || e.cat;
        return '<button class="detail-row sv-row" type="button" data-id="' + e.id + '">' +
          '<i class="cat-dot" style="background:' + catColor(e.type, e.cat) + '"></i>' +
          '<span class="detail-main">' +
            '<span class="detail-title">' + escapeHtml(title) + (e.fixedId ? '<i class="detail-tag">고정</i>' : '') + '</span>' +
            '<span class="detail-sub">' + escapeHtml(e.cat) + ' · ' + (e.type === 'expense' ? '지출' : '수익') + '</span>' +
          '</span>' +
          '<span class="detail-amt' + (e.type === 'income' ? ' inc' : '') + '">' +
            (e.type === 'expense' ? '−' : '+') + fmt(e.amount) + '</span>' +
        '</button>';
      }).join('');
      return '<div class="sv-day">' +
        '<div class="sv-day-head"><span class="d-date">' + svDayLabel(d) +
          '<i class="d-dow">' + weekday(d) + '요일</i></span>' +
        '<span class="d-sum">' + (g.list.length > 1 ? parts.join(' · ') : '') + '</span></div>' + rows + '</div>';
    }).join('');

    body.innerHTML = sumHtml + html;
    body.scrollTop = 0;
  }

  function openSearch() {
    sv.open = true;
    sv.q = '';
    sv.cat = '전체';
    sv.scope = 'month';
    $('#svInput').value = '';
    $('#svClear').hidden = true;
    var el = $('#searchView');
    el.hidden = false;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { el.classList.add('on'); });
    });
    renderSearch();
    window.setTimeout(function () {
      try { $('#svInput').focus({ preventScroll: true }); } catch (err) { $('#svInput').focus(); }
    }, 260);
  }

  function closeSearch() {
    sv.open = false;
    var el = $('#searchView');
    el.classList.remove('on');
    window.setTimeout(function () { if (!sv.open) el.hidden = true; }, 220);
  }

  /* ── 이벤트 ── */
  function bind() {
    $('#btnSettings').addEventListener('click', openSettings);
    $('#settingsClose').addEventListener('click', function () { hideSheet($('#settingsSheet')); });
    $('#sheetClose').addEventListener('click', function () { hideSheet($('#entrySheet')); });
    $('#backdrop').addEventListener('click', closeSheets);

    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
    });

    $('#mPrev').addEventListener('click', function () { setMonth(addMonths(view.month, -1)); });
    $('#mNext').addEventListener('click', function () { setMonth(addMonths(view.month, 1)); });
    $('#mNow').addEventListener('click', function () { setMonth(todayMonth()); });
    $('#calPrev').addEventListener('click', function () { setMonth(addMonths(view.month, -1)); });
    $('#calNext').addEventListener('click', function () { setMonth(addMonths(view.month, 1)); });
    $('#calNow').addEventListener('click', function () { setMonth(todayMonth()); });

    // 남은 돈 카드 → 시작 잔액 조정 시트
    $('#sumEdit').addEventListener('click', openBalanceSheet);
    $('#balanceClose').addEventListener('click', function () { hideSheet($('#balanceSheet')); });
    $('#btnOpeningSave').addEventListener('click', saveOpening);
    $('#btnOpeningClear').addEventListener('click', clearOpening);
    $('#obAmount').addEventListener('input', function (ev) {
      var digits = ev.target.value.replace(/[^0-9]/g, '').slice(0, 12);
      obDigits = digits.replace(/^0+(?=\d)/, '');
      obNeg = false;
      formatObInput();
      $('#obTarget').value = '';
      targetDigits = '';
      $('#obTargetHint').textContent = '적으면 시작 잔액을 자동으로 계산해요.';
      $('#obTargetHint').classList.remove('warn');
      paintBalance();
    });
    $('#obAmount').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); saveOpening(); }
    });
    $('#obTarget').addEventListener('input', function (ev) {
      var digits = ev.target.value.replace(/[^0-9]/g, '').slice(0, 12);
      targetDigits = digits.replace(/^0+(?=\d)/, '');
      ev.target.value = targetDigits ? Number(targetDigits).toLocaleString('ko-KR') : '';
      applyTarget();
    });
    $('#obTarget').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); applyTarget(); }
    });
    $$('#obChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        var plus = Number(b.getAttribute('data-plus'));
        if (!plus) { obDigits = ''; obNeg = false; }
        else { obDigits = String((Number(obDigits) || 0) + plus); obNeg = false; }
        formatObInput();
        $('#obTarget').value = '';
        targetDigits = '';
        $('#obTargetHint').textContent = '적으면 시작 잔액을 자동으로 계산해요.';
        $('#obTargetHint').classList.remove('warn');
        paintBalance();
      });
    });

    document.addEventListener('click', function (ev) {
      /* v1.4.0: ⚡ 칩 · 내역 검색 필터 */
      var chipDel = ev.target.closest('#entryChips [data-chipdel]');
      if (chipDel) { removeChip(Number(chipDel.getAttribute('data-chipdel'))); return; }
      if (ev.target.closest('[data-chipsave]')) { pinCurrentChip(); return; }
      var homeChip = ev.target.closest('#qaRow [data-chip]');
      if (homeChip) { openEntryWithChip(Number(homeChip.getAttribute('data-chip'))); return; }
      var sheetChip = ev.target.closest('#entryChips [data-chip]');
      if (sheetChip) { applyChip(currentChips[Number(sheetChip.getAttribute('data-chip'))]); return; }

      var svCat = ev.target.closest('[data-svcat]');
      if (svCat) { sv.cat = svCat.getAttribute('data-svcat'); renderSearch(); return; }
      if (ev.target.closest('[data-sv-all]')) { sv.scope = 'all'; renderSearch(); return; }

      var add = ev.target.closest('[data-add]');
      if (add) { openEntrySheet(null, add.getAttribute('data-add')); return; }

      if (ev.target.closest('[data-open-fixed]')) { openFixedSheet(); return; }
      if (ev.target.closest('[data-fixed-add]')) { openFixedAdd(); return; }

      var fxToggle = ev.target.closest('[data-fx-toggle]');
      if (fxToggle) { toggleFixed(fxToggle.getAttribute('data-fx-toggle')); return; }

      var fxRow = ev.target.closest('[data-fx-row]');
      if (fxRow) { openFixedAmount(fxRow.getAttribute('data-fx-row')); return; }

      var fxCatBtn = ev.target.closest('#fxCats [data-fx-cat]');
      if (fxCatBtn) {
        fxCat = fxCatBtn.getAttribute('data-fx-cat');
        $$('#fxCats [data-fx-cat]').forEach(function (b) {
          b.classList.toggle('on', b.getAttribute('data-fx-cat') === fxCat);
        });
        return;
      }

      var closeDayBtn = ev.target.closest('[data-close-day]');
      if (closeDayBtn) { closeDay(closeDayBtn.getAttribute('data-close-day')); return; }

      var reopenBtn = ev.target.closest('[data-reopen-day]');
      if (reopenBtn) { reopenDay(reopenBtn.getAttribute('data-reopen-day')); return; }

      var pendingBtn = ev.target.closest('[data-fixed-pending]');
      if (pendingBtn) {
        toast('아직 나가지 않은 고정지출이에요. 그날이 되면 자동으로 지출에 잡혀요');
        return;
      }

      var entryBtn = ev.target.closest('.entry, .detail-row');
      if (entryBtn) {
        var e = entries.filter(function (x) { return x.id === entryBtn.getAttribute('data-id'); })[0];
        if (e) openEntrySheet(e);
        return;
      }

      var cell = ev.target.closest('[data-date]');
      if (cell) {
        view.selDay = cell.getAttribute('data-date');
        renderCalendar();
        return;
      }

      var cat = ev.target.closest('#catChips [data-cat]');
      if (cat) {
        formCat = cat.getAttribute('data-cat');
        $$('#catChips [data-cat]').forEach(function (b) {
          b.classList.toggle('on', b.getAttribute('data-cat') === formCat);
        });
        if (appliedChip) { appliedChip = null; paintSaveLabel(); }
        if (chipsEdit) renderEntryChips();
        return;
      }

      var toggle = ev.target.closest('[data-toggle]');
      if (toggle) {
        var idx = Number(toggle.getAttribute('data-toggle'));
        var line = memoLines()[idx];
        var parsed = parseTodoLine(line);
        if (parsed) setTodoDone(idx, !parsed.done);
        return;
      }

      var mode = ev.target.closest('[data-memo-mode]');
      if (mode) {
        memoMode = mode.getAttribute('data-memo-mode');
        flushMemo();
        renderMemo();
        if (memoMode === 'todo') $('#todoInput').focus();
        return;
      }
    });

    // 입력 시트
    $$('#typeSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-type') === formType) return;
        formType = b.getAttribute('data-type');
        appliedChip = null;
        setTypeUI();
        renderCatChips(null);
        renderEntryChips();
        paintSaveLabel();
      });
    });

    $('#fAmount').addEventListener('input', function (ev) {
      var digits = ev.target.value.replace(/[^0-9]/g, '').slice(0, 12);
      amountDigits = digits.replace(/^0+(?=\d)/, '');
      appliedChip = null;
      formatAmountInput();
      paintSaveLabel();
      if (chipsEdit) renderEntryChips();
    });
    $('#fAmount').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); commitEntry(); }
    });

    $$('#quickChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        var plus = Number(b.getAttribute('data-plus'));
        if (!plus) { amountDigits = ''; }
        else { amountDigits = String((Number(amountDigits) || 0) + plus); }
        appliedChip = null;
        formatAmountInput();
        paintSaveLabel();
      });
    });

    $('#fMemo').addEventListener('input', function () {
      if (!appliedChip) return;
      appliedChip = null;
      paintSaveLabel();
    });

    $$('[data-day]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = new Date();
        if (b.getAttribute('data-day') === 'yesterday') d.setDate(d.getDate() - 1);
        $('#fDate').value = ymd(d);
      });
    });

    $('#btnSave').addEventListener('click', commitEntry);
    $('#btnDelete').addEventListener('click', deleteEntry);

    // ── v1.4.0: 한도 · 원탭 칩 · 내역 검색
    $('#budgetTap').addEventListener('click', openBudgetSheet);
    $('#budgetClose').addEventListener('click', function () { hideSheet($('#budgetSheet')); });
    $('#btnBudgetSave').addEventListener('click', saveBudget);
    $('#btnBudgetClear').addEventListener('click', clearBudget);
    $('#bgAmount').addEventListener('input', function (ev) {
      var digits = ev.target.value.replace(/[^0-9]/g, '').slice(0, 12);
      bgDigits = digits.replace(/^0+(?=\d)/, '');
      ev.target.value = bgDigits ? Number(bgDigits).toLocaleString('ko-KR') : '';
      paintBudgetSheet();
    });
    $('#bgAmount').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); saveBudget(); }
    });
    $$('#bgPresets button').forEach(function (b) {
      b.addEventListener('click', function () {
        bgDigits = String(Number(b.getAttribute('data-set')) || '');
        $('#bgAmount').value = bgDigits ? Number(bgDigits).toLocaleString('ko-KR') : '';
        paintBudgetSheet();
      });
    });

    $('#q1Edit').addEventListener('click', function () {
      chipsEdit = !chipsEdit;
      renderEntryChips();
    });
    $('#qaOpen').addEventListener('click', function () { openEntrySheet(null, 'expense'); });

    $('#btnSearch').addEventListener('click', openSearch);
    $('#svBack').addEventListener('click', closeSearch);
    $('#svInput').addEventListener('input', function (ev) {
      sv.q = ev.target.value;
      $('#svClear').hidden = !sv.q;
      renderSearch();
    });
    $('#svInput').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); }
    });
    $('#svClear').addEventListener('click', function () {
      sv.q = '';
      $('#svInput').value = '';
      $('#svClear').hidden = true;
      renderSearch();
      $('#svInput').focus();
    });
    $$('#svScope button').forEach(function (b) {
      b.addEventListener('click', function () {
        sv.scope = b.getAttribute('data-scope');
        renderSearch();
      });
    });

    // 메모
    var ta = $('#memoText');
    ta.addEventListener('input', function () {
      memoText = ta.value;
      scheduleMemoSave();
      autosizeMemo();
    });
    ta.addEventListener('blur', flushMemo);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) flushMemo();
    });
    window.addEventListener('pagehide', flushMemo);

    $('#memoTodoAdd').addEventListener('click', function () {
      memoMode = 'todo';
      flushMemo();
      renderMemo();
      window.setTimeout(function () { $('#todoInput').focus(); }, 60);
    });

    $('#memoClear').addEventListener('click', function () {
      if (!memoText) { toast('지울 내용이 없어요'); return; }
      var before = memoText;
      memoText = '';
      $('#memoText').value = '';
      flushMemo(true);
      autosizeMemo();
      renderMemo();
      toast('메모를 지웠어요', '되돌리기', function () {
        memoText = before;
        $('#memoText').value = memoText;
        flushMemo(true);
        autosizeMemo();
        renderMemo();
      }, 5000);
    });

    $('#todoForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = $('#todoInput');
      var text = input.value.trim();
      if (!text) return;
      memoText = (memoText && !/\n$/.test(memoText) ? memoText + '\n' : memoText) + '- [ ] ' + text;
      input.value = '';
      flushMemo(true);
      renderMemo();
      input.focus();
    });

    // 설정
    $('#btnExport').addEventListener('click', exportBackup);
    $('#btnImport').addEventListener('click', function () { $('#fileImport').click(); });
    $('#fileImport').addEventListener('change', function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (f) importFile(f);
      ev.target.value = '';
    });
    $('#btnReset').addEventListener('click', armReset);
    $('#btnCopyFixed').addEventListener('click', copyFixed);

    // 고정지출
    $('#btnFixedManage').addEventListener('click', function () {
      hideSheet($('#settingsSheet'));
      openFixedSheet();
    });
    $('#fxClose').addEventListener('click', function () { hideSheet($('#fixedSheet')); });
    $('#fixedDone').addEventListener('click', function () { hideSheet($('#fixedSheet')); });
    $('#fxAddClose').addEventListener('click', function () { hideSheet($('#fixedAddSheet')); });
    $('#fxAddCancel').addEventListener('click', function () { hideSheet($('#fixedAddSheet')); });
    $('#fxAddSave').addEventListener('click', saveFixedAdd);
    $('#fxAmtClose').addEventListener('click', function () { hideSheet($('#fxAmtSheet')); });
    $('#fxAmtSave').addEventListener('click', saveFixedAmount);
    $('#fxAmtDelete').addEventListener('click', deleteFixed);

    $('#fxAmount').addEventListener('input', function (ev) {
      var digits = ev.target.value.replace(/[^0-9]/g, '').slice(0, 12);
      fxDigits = digits.replace(/^0+(?=\d)/, '');
      formatFxAmountInput();
      updateThisMonthRow();
    });
    $('#fxAmount').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); $('#fxName').focus(); }
    });
    $('#fxName').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); saveFixedAdd(); }
    });
    $$('#fxChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        var plus = Number(b.getAttribute('data-plus'));
        if (!plus) fxDigits = '';
        else fxDigits = String((Number(fxDigits) || 0) + plus);
        formatFxAmountInput();
        updateThisMonthRow();
      });
    });
    $('#fxDayMinus').addEventListener('click', function () { fxDay = Math.max(1, fxDay - 1); paintFxDay(); });
    $('#fxDayPlus').addEventListener('click', function () { fxDay = Math.min(31, fxDay + 1); paintFxDay(); });
    $('#fxDayLast').addEventListener('click', function () { fxDay = 31; paintFxDay(); });
    $('#fxThisMonth').addEventListener('click', function () { fxIncludeThis = !fxIncludeThis; updateThisMonthRow(); });

    $('#fxAmtInput').addEventListener('input', function (ev) {
      var digits = ev.target.value.replace(/[^0-9]/g, '').slice(0, 12);
      fxAmtDigits = digits.replace(/^0+(?=\d)/, '');
      formatFxAmtInput();
      paintFxAmtEq();
    });
    $('#fxAmtInput').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); saveFixedAmount(); }
    });
    $$('#fxAmtChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        var plus = Number(b.getAttribute('data-plus'));
        if (!plus) fxAmtDigits = '';
        else fxAmtDigits = String((Number(fxAmtDigits) || 0) + plus);
        formatFxAmtInput();
        paintFxAmtEq();
      });
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (sv.open && !$$('.sheet').some(function (s) { return !s.hidden; })) { closeSearch(); return; }
        if (!$('#balanceSheet').hidden) hideSheet($('#balanceSheet'));
        else if (!$('#budgetSheet').hidden) hideSheet($('#budgetSheet'));
        else if (!$('#entrySheet').hidden) hideSheet($('#entrySheet'));
        else if (!$('#fixedAddSheet').hidden) hideSheet($('#fixedAddSheet'));
        else if (!$('#fxAmtSheet').hidden) hideSheet($('#fxAmtSheet'));
        else if (!$('#fixedSheet').hidden) hideSheet($('#fixedSheet'));
        else if (!$('#settingsSheet').hidden) hideSheet($('#settingsSheet'));
        else if (!$('#installSheet').hidden) hideSheet($('#installSheet'));
      }
    });
  }

  /* ── 앱 설치(PWA) ── */
  var deferredPrompt = null;

  function isStandalone() {
    try {
      var mq = window.matchMedia;
      if (mq && (mq('(display-mode: standalone)').matches ||
                 mq('(display-mode: fullscreen)').matches ||
                 mq('(display-mode: minimal-ui)').matches)) return true;
    } catch (e) { /* 구형 브라우저 */ }
    return !!(window.navigator && window.navigator.standalone);
  }

  function paintInstallButton() {
    var b = $('#btnInstall');
    if (!b) return;
    if (isStandalone()) {
      b.classList.add('installed');
      b.innerHTML = '✓ <span class="inst-lbl">설치됨</span>';
      b.title = '이미 앱처럼 설치되어 열려 있어요';
    } else {
      b.classList.remove('installed');
      b.innerHTML = '<span class="inst-ico" aria-hidden="true">📲</span><span class="inst-lbl">앱 설치</span>';
      b.title = '이 앱을 폰 홈 화면에 설치';
    }
  }

  var INSTALL_ENVS = {
    inapp: {
      name: '카카오톡·인앱 브라우저', ico: '💬',
      steps: [
        '지금은 앱 안의 간이 브라우저라서 설치가 안 돼요.',
        '오른쪽 위 <kbd>⋯</kbd> → <b>다른 브라우저로 열기</b>(크롬·사파리)를 눌러 주세요.',
        '브라우저로 열린 뒤 다시 <b>📲 앱 설치</b>를 누르면 돼요.'
      ]
    },
    ios: {
      name: '아이폰·아이패드 (사파리)', ico: '🍎',
      steps: [
        '사파리 하단의 <b>공유</b> 버튼(<kbd>□↑</kbd>)을 눌러요.',
        '목록을 내려 <b>홈 화면에 추가</b>를 눌러요.',
        '오른쪽 위 <b>추가</b>를 누르면 홈 화면에 <b>가계부</b> 아이콘이 생겨요.'
      ]
    },
    samsung: {
      name: '삼성 인터넷', ico: '🌐',
      steps: [
        '오른쪽 아래 <kbd>≡</kbd> 메뉴를 눌러요.',
        '<b>현재 페이지 추가</b> → <b>홈 화면</b>을 눌러요.',
        '이름은 <b>가계부</b>로 저장돼요.'
      ]
    },
    android: {
      name: '안드로이드 크롬', ico: '🤖',
      steps: [
        '주소창 오른쪽 <kbd>⋮</kbd> 메뉴를 눌러요.',
        '<b>홈 화면에 추가</b>(또는 <b>앱 설치</b>)를 눌러요.',
        '확인을 누르면 홈 화면에 아이콘이 생기고, 주소창 없는 앱으로 열려요.'
      ]
    },
    pc: {
      name: 'PC 크롬·엣지', ico: '💻',
      steps: [
        '주소창 오른쪽의 <b>설치 아이콘</b>(모니터에 ↓ 표시)을 눌러요.',
        '안 보이면 <kbd>⋮</kbd> 메뉴 → <b>앱 설치</b>(또는 <b>이 사이트 설치</b>)를 눌러요.',
        '바탕화면·작업표시줄에 아이콘이 생기고, 주소창 없이 열려요.'
      ]
    }
  };

  function detectInstallEnv() {
    var ua = navigator.userAgent || '';
    var iOS = /iPad|iPhone|iPod/.test(ua) ||
              (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (/KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps/i.test(ua)) return 'inapp';
    if (iOS) return 'ios';
    if (/SamsungBrowser/i.test(ua)) return 'samsung';
    if (/Android/i.test(ua)) return 'android';
    return 'pc';
  }

  function instCard(key, isNow) {
    var env = INSTALL_ENVS[key];
    if (!env) return '';
    var lis = env.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    return '<div class="inst-box' + (isNow ? ' now' : '') + '">' +
      '<span class="inst-emoji" aria-hidden="true">' + env.ico + '</span>' +
      '<div class="inst-main">' +
        '<div class="inst-name">' + env.name +
          (isNow ? '<span class="inst-nowtag">지금 여기</span>' : '') +
        '</div>' +
        '<ol class="inst-steps">' + lis + '</ol>' +
      '</div></div>';
  }

  function openInstallGuide() {
    var now = detectInstallEnv();
    $('#installNow').innerHTML = instCard(now, true);
    var others = Object.keys(INSTALL_ENVS).filter(function (k) { return k !== now; });
    $('#installOthers').innerHTML = others.map(function (k) { return instCard(k, false); }).join('');
    showSheet($('#installSheet'));
  }

  function initInstall() {
    paintInstallButton();

    $('#btnInstall').addEventListener('click', function () {
      if (isStandalone()) { toast('이미 앱처럼 설치되어 열려 있어요.'); return; }
      if (deferredPrompt) {
        var p = deferredPrompt;
        deferredPrompt = null;
        try { p.prompt(); } catch (e) { openInstallGuide(); return; }
        p.userChoice.then(function (choice) {
          if (choice && choice.outcome === 'accepted') {
            toast('앱을 설치했어요! 홈 화면에서 여세요.');
            paintInstallButton();
          } else {
            openInstallGuide();
          }
        }).catch(function () { openInstallGuide(); });
        return;
      }
      openInstallGuide();
    });

    $('#installClose').addEventListener('click', function () { hideSheet($('#installSheet')); });
    $('#installDone').addEventListener('click', function () { hideSheet($('#installSheet')); });

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
    });

    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      paintInstallButton();
      toast('앱을 설치했어요! 홈 화면에서 여세요.');
    });

    try {
      var mq = window.matchMedia('(display-mode: standalone)');
      if (mq && mq.addEventListener) mq.addEventListener('change', paintInstallButton);
    } catch (e) { /* noop */ }
  }

  /* ── 설치한 앱이 새 버전으로 스스로 업데이트 ── */
  var swReloading = false;
  function swReloadOnce() {
    if (swReloading) return;
    var KEY = 'ledger_v1_sw_reload';
    var last = 0;
    try { last = Number(sessionStorage.getItem(KEY) || 0); } catch (err) { last = 0; }
    // 무한 새로고침 방지: 20초 안에 이미 한 번 새로고침했다면 다시 하지 않음
    if (last && Date.now() - last < 20000) return;
    swReloading = true;
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch (err) { /* 무시 */ }
    flushMemo(true);
    window.location.reload();
  }

  function initUpdate() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    var sw = navigator.serviceWorker;
    var hadController = !!sw.controller;

    // 새 서비스워커가 제어를 넘겨받으면(이미 앱을 열어 둔 상태) 한 번만 새로고침
    sw.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }  // 첫 설치: 그냥 새 워커가 이어받음
      swReloadOnce();
    });

    function checkVersion(reg) {
      if (reg) { try { reg.update(); } catch (err) { /* 무시 */ } }
      fetch('./version.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (j) {
          if (j && j.version && String(j.version) !== APP_VERSION) swReloadOnce();
        })
        .catch(function () { /* 오프라인 */ });
    }

    window.addEventListener('load', function () {
      sw.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
        if (reg.waiting) { try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (err) { /* 무시 */ } }
        checkVersion(reg);
        // 앱으로 돌아올 때(다시 열기·백그라운드 복귀)마다 새 버전을 확인
        document.addEventListener('visibilitychange', function () {
          if (!document.hidden) checkVersion(reg);
        });
      }).catch(function () { /* 오프라인 미지원 */ });
    });
  }

  /* ── 시작 ── */
  function init() {
    load();
    if (view.month !== todayMonth()) view.month = todayMonth();
    $('#versionText').textContent = '버전 ' + APP_VERSION;
    bind();
    initInstall();
    setTab('home');
    renderAll();
    autoClosePastDays();
    autosizeMemo();
    initUpdate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
