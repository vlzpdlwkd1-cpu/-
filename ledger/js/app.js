/* 나만의 가계부 — v1.2.1
   v1.2.0에 "이번 달로 돌아가기" 라벨 명확화 + 남은 돈 카드 클릭(시작 잔액 조정) 추가.
   이 기기 브라우저(localStorage)에만 저장합니다. 서버·로그인·공유 없음. */
(function () {
  'use strict';

  var APP_VERSION = '1.2.1';
  var KEY_ENTRIES = 'ledger_v1_entries';
  var KEY_MEMO = 'ledger_v1_memo';
  var KEY_UI = 'ledger_v1_ui';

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
  var memoText = '';
  var memoMode = 'memo';
  var view = { month: todayMonth(), tab: 'home', selDay: todayStr() };
  var ui = { lastCat: { expense: '식비', income: '월급' }, memoSavedAt: 0, opening: {} };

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

  /* ── 저장 ── */
  function isValidEntry(e) {
    return e && typeof e === 'object' &&
      (e.type === 'expense' || e.type === 'income') &&
      isFinite(e.amount) && Number(e.amount) > 0 &&
      typeof e.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date);
  }
  function normalizeEntry(e) {
    return {
      id: typeof e.id === 'string' && e.id ? e.id : uid(),
      type: e.type,
      amount: Math.round(Number(e.amount)) || 0,
      cat: catName(e.type, e.cat),
      memo: typeof e.memo === 'string' ? e.memo.slice(0, 60) : '',
      date: e.date,
      ts: Number(e.ts) || Date.now()
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY_ENTRIES);
      var arr = raw ? JSON.parse(raw) : [];
      entries = Array.isArray(arr) ? arr.filter(isValidEntry).map(normalizeEntry) : [];
    } catch (err) { entries = []; }
    try { memoText = localStorage.getItem(KEY_MEMO) || ''; } catch (err) { memoText = ''; }
    try {
      var u = JSON.parse(localStorage.getItem(KEY_UI) || '{}');
      if (u && typeof u === 'object') {
        if (u.lastCat && u.lastCat.expense) ui.lastCat.expense = catName('expense', u.lastCat.expense);
        if (u.lastCat && u.lastCat.income) ui.lastCat.income = catName('income', u.lastCat.income);
        if (u.memoSavedAt) ui.memoSavedAt = Number(u.memoSavedAt) || 0;
        ui.opening = normalizeOpening(u.opening);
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

  /* ── 월 시작 잔액(기초 잔액) ── */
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
    if (exp > 0 && base > 0) {
      var p = view.month.split('-');
      var head = (view.month === todayMonth()) ? (Number(p[1]) + '월 ' + base + '일까지') : (Number(p[1]) + '월');
      foot.textContent = head + ' 하루 평균 지출 ' + won(Math.round(exp / base));
    } else if (exp > 0) {
      foot.textContent = '하루 평균 지출 —';
    } else {
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
  }

  /* ── 지출 / 수익 컬럼 ── */
  function entryRow(e, full) {
    var title = e.memo ? e.memo : e.cat;
    var sign = e.type === 'expense' ? '−' : '+';
    var cls = e.type === 'income' ? ' inc' : '';
    if (full) {
      return '<button class="detail-row" type="button" data-id="' + e.id + '">' +
        '<i class="cat-dot" style="background:' + catColor(e.type, e.cat) + '"></i>' +
        '<span class="detail-main"><span class="detail-title">' + escapeHtml(title) + '</span>' +
        '<span class="detail-sub">' + escapeHtml(e.cat) + (e.memo ? ' · ' : '') + dateShort(e.date) + '</span></span>' +
        '<span class="detail-amt' + cls + '">' + sign + fmt(e.amount) + '</span>' +
        '</button>';
    }
    return '<li><button class="entry' + cls + '" type="button" data-id="' + e.id + '">' +
      '<span class="entry-row"><span class="entry-title">' + escapeHtml(title) + '</span>' +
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
      var inner = '<span class="d">' + d + '</span>';
      if (sums.exp > 0) inner += '<span class="amt exp">−' + compact(sums.exp) + '</span>';
      if (sums.inc > 0) inner += '<span class="amt inc">+' + compact(sums.inc) + '</span>';
      if (sums.exp === 0 && sums.inc === 0) inner += '<span class="marks" aria-hidden="true"></span>';
      html += '<button class="' + cls + '" type="button" data-date="' + dateStr + '" aria-label="' + dateLabel(dateStr) + '">' + inner + '</button>';
    }
    grid.innerHTML = html;
    renderDayDetail();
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
    var parts = [];
    if (exp > 0) parts.push('지출 −' + fmt(exp));
    if (inc > 0) parts.push('수익 +' + fmt(inc));

    var html = '<div class="detail-head"><div class="detail-date">' + dateLabel(view.selDay) +
      '<span>' + weekday(view.selDay) + '요일</span></div>' +
      '<div class="detail-sum">' + (parts.length ? parts.join(' · ') : '기록 없음') + '</div></div>';

    if (list.length) {
      html += '<div class="detail-list">' + list.map(function (e) { return entryRow(e, true); }).join('') + '</div>';
    } else {
      html += '<p class="detail-empty">이 날은 기록이 없어요.</p>';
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
    renderMonths();
    renderSummary();
    renderColumns();
    renderMemo();
    if (view.tab === 'cal') renderCalendar();
    if (view.tab === 'stat') renderStats();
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
    editingId = entry ? entry.id : null;
    formType = entry ? entry.type : (type || 'expense');
    setAmount(entry ? entry.amount : 0);
    renderCatChips(entry ? entry.cat : null);
    $('#fMemo').value = entry ? entry.memo : '';
    $('#fDate').value = entry ? entry.date : (date || defaultDate());
    $('#btnDelete').hidden = !editingId;
    setTypeUI();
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
    } else {
      entries.push({
        id: uid(), type: formType, amount: amount, cat: formCat,
        memo: memo, date: date, ts: now
      });
    }
    ui.lastCat[formType] = formCat;
    saveUi();
    if (!saveEntries()) return;

    var wasEdit = !!editingId;
    editingId = null;
    hideSheet($('#entrySheet'));
    if (monthOf(date) !== view.month) {
      view.month = monthOf(date);
      view.selDay = date;
    }
    renderAll();
    toast(wasEdit ? '수정했어요' : '기록했어요');
  }

  function deleteEntry() {
    if (!editingId) return;
    var target = entries.filter(function (e) { return e.id === editingId; })[0];
    if (!target) return;
    entries = entries.filter(function (e) { return e.id !== editingId; });
    if (!saveEntries()) { entries.push(target); return; }
    editingId = null;
    hideSheet($('#entrySheet'));
    renderAll();
    toast('삭제했어요', '되돌리기', function () {
      entries.push(target);
      saveEntries();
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
    showSheet($('#settingsSheet'));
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

  function exportBackup() {
    var payload = {
      app: 'ledger',
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      memo: memoText,
      opening: ui.opening,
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
      if (!arr.length) { toast('불러올 기록이 없어요'); return; }
      pendingImport = {
        entries: arr.map(normalizeEntry),
        memo: typeof data.memo === 'string' ? data.memo : '',
        opening: normalizeOpening(data.opening)
      };
      toast('기록 ' + arr.length + '건을 불러올까요? 지금 기록은 바뀝니다', '불러오기', function () {
        if (!pendingImport) return;
        entries = pendingImport.entries;
        memoText = pendingImport.memo;
        ui.opening = pendingImport.opening || {};
        pendingImport = null;
        saveEntries();
        saveUi();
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
    memoText = '';
    ui.lastCat = { expense: '식비', income: '월급' };
    ui.memoSavedAt = 0;
    ui.opening = {};
    try {
      localStorage.removeItem(KEY_ENTRIES);
      localStorage.removeItem(KEY_MEMO);
      localStorage.removeItem(KEY_UI);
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
      var add = ev.target.closest('[data-add]');
      if (add) { openEntrySheet(null, add.getAttribute('data-add')); return; }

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
        setTypeUI();
        renderCatChips(null);
      });
    });

    $('#fAmount').addEventListener('input', function (ev) {
      var digits = ev.target.value.replace(/[^0-9]/g, '').slice(0, 12);
      amountDigits = digits.replace(/^0+(?=\d)/, '');
      formatAmountInput();
    });
    $('#fAmount').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); commitEntry(); }
    });

    $$('#quickChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        var plus = Number(b.getAttribute('data-plus'));
        if (!plus) { amountDigits = ''; }
        else { amountDigits = String((Number(amountDigits) || 0) + plus); }
        formatAmountInput();
      });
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

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (!$('#balanceSheet').hidden) hideSheet($('#balanceSheet'));
        else if (!$('#entrySheet').hidden) hideSheet($('#entrySheet'));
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

  /* ── 시작 ── */
  function init() {
    load();
    if (view.month !== todayMonth()) view.month = todayMonth();
    $('#versionText').textContent = '버전 ' + APP_VERSION;
    bind();
    initInstall();
    setTab('home');
    renderAll();
    autosizeMemo();

    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () { /* 오프라인 미지원 */ });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
