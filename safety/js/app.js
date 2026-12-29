/* 안전수첩 — 4탭(안전수칙 · 119 귀가체크 · 냉장고 기한 · 관리자 대시보드)
   모든 기록은 이 기기 localStorage에만 저장됩니다. 위치 정보는 수집하지 않습니다. */
(function () {
  'use strict';

  var STORE = 'safety_v2_state';
  var THEME_KEY = 'safety_v2_theme';
  var INSTALL_KEY = 'safety_v2_install_dismissed';
  var deferredInstall = null;

  var DEFAULT_STAFF = ['엔지니어 A', '엔지니어 B', '엔지니어 C', '엔지니어 D', '엔지니어 E', '팀원 A', '팀원 B', '팀원 C', '팀원 D', '팀원 E'];

  var COLD_RULES = [
    ['한랭질환 예방 · 보온장구 착용', '작업복 · 장갑 · 방한화 등 방한 장구를 반드시 착용'],
    ['따뜻한 물 수시 섭취 · 주기적 휴식', '체온이 떨어지지 않도록 따뜻한 물을 자주 마셔요'],
    ['이상 증상 시 작업 중지 · 관리자 보고', '어지러움 · 발열 · 심한 떨림이 있으면 즉시 멈추고 보고'],
    ['블랙아이스 구간 감속 20~50%', '평소보다 20~50% 감속하고 안전거리를 2배 이상 확보'],
    ['야외 · 고소 작업 2인 1조', '출장 · 이동 전 기상정보와 우회도로를 미리 확인']
  ];

  var WD = '일월화수목금토';

  /* 03 냉장고 — 자주 쓰는 품목 원탭 프리셋 (누르면 품명 + 기본 기한/주기 자동 선택) */
  var FRIDGE_PRESETS = [
    { name: '우유', mode: 'expiry', days: 7 },
    { name: '도시락', mode: 'expiry', days: 3 },
    { name: '반찬', mode: 'cycle', cycle: 5 },
    { name: '음료', mode: 'expiry', days: 30 },
    { name: '과일', mode: 'expiry', days: 7 },
    { name: '소스/장류', mode: 'expiry', days: 30 },
    { name: '기타', mode: 'expiry', days: 7, direct: true }
  ];
  var EXP_QUICK = [3, 7, 14, 30];

  /* 02 119 — 오늘 회식 원탭 열기 프리셋 */
  var DINNER_PRESETS = [
    { start: '19:00', end: '21:00' },
    { start: '18:00', end: '20:00' },
    { start: '18:30', end: '20:30' }
  ];

  var POSTER_MAX = 8;

  /* 02 119 카톡 복붙 자동 체크 — 귀가 완료 키워드 */
  var HOME_KW = ['도착', '집', '귀가', '완료', '드감', '들어가', 'ㄱㄱ', 'ㅇㅋ'];
  var REPORT_FOOTER = '제작 · 삼성전자서비스 백승규 · 인치민';

  /* v2.4까지 초기 시드로 들어 있던 '오늘 19:00~21:00 회식 + 도착 8명' 지문 —
     실제로 열지 않은 예시 데이터는 v2.5에서 자동으로 비웁니다. */
  var LEGACY_SEED_ARR = {
    '엔지니어 A': '19:32', '엔지니어 B': '19:41', '엔지니어 C': '19:55', '엔지니어 D': '20:03', '엔지니어 E': '20:07',
    '팀원 A': '19:28', '팀원 B': '20:12', '팀원 E': '20:19'
  };

  /* 핵심가치 5종 — 삼성전자서비스 핵심가치 (영상 원문 그대로 · act는 안전·119·청결 현장 실천 1줄) */
  var CORE_VALUES = [
    { en: 'CUSTOMER', ko: '고객 최우선', desc: '모든 가치의 중심에 고객을 최우선', icon: '#i-cv-customer', act: '고객이 오면 먼저 웃으며 맞이하고, 안내는 끝까지 친절하게' },
    { en: 'TECHNOLOGY', ko: '최고의 기술력', desc: '전문성을 바탕으로 최상의 서비스 제공', icon: '#i-cv-technology', act: '정비 전 안전수칙 한 번 더 확인 · 정확한 수리로 신뢰' },
    { en: 'INNOVATION', ko: '끝없는 혁신', desc: '창의적 사고와 과감한 도전', icon: '#i-cv-innovation', act: '불편한 일은 오늘 하나씩 바꿔 보기' },
    { en: 'COMMUNICATION', ko: '열린 소통', desc: '존중과 하나된 마음으로 행복한 일터 실현', icon: '#i-cv-communication', act: '동료에게 먼저 인사 · 119 회식은 귀가 보고로 서로 챙기기' },
    { en: 'RESPONSIBILITY', ko: '사회적 공헌', desc: '사회적 책임을 다하고 사회와 공존', icon: '#i-cv-responsibility', act: '부품·포장재 분리배출 · 청결한 작업장 유지' }
  ];
  var CV_MS = 4500;

  var state, theme = 'light', draft, activeTab = 'rules', onlyMissing = false;
  var aliasNewVal = '';
  var resetArmed = false, resetTimer = null;
  var toastTimer = null;
  var lastDay = '';
  var directOpen = false;
  var posterViewId = '', posterDelArmed = false, posterDelTimer = null;
  var cvIdx = 0, cvTimer = null, cvHover = false, cvFocusIn = false, cvPaused = false, cvSwipedAt = 0, cvDown = null;
  var cvReduced = false;
  var kakaoPreview = null, kakaoArmedAt = 0;
  var reportDataUrl = '', reportFileNameTxt = '';
  var fridgePhotoId = '';
  /* v2.6 — 119 명단 편집 모달 작업본 { rows:[{id,name}], bulkOpen } */
  var rosterDraft = null;
  var ROSTER_MAX = 60; /* 명단 최대 인원 */

  /* ── 날짜 · 문자 도우미 ─────────────────────────────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayYmd() { return ymd(new Date()); }
  function parseYmd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); }
  function diffDays(a, b) { return Math.round((parseYmd(a).getTime() - parseYmd(b).getTime()) / 86400000); }
  function isYmd(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
  function isHM(s) { return typeof s === 'string' && /^\d{2}:\d{2}$/.test(s); }
  function md(s) { var d = parseYmd(s); return pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }
  function dateDotW(s) { var d = parseYmd(s); return (d.getMonth() + 1) + '.' + d.getDate() + ' (' + WD[d.getDay()] + ')'; }
  function nowHM() { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid() { return 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function sUid() { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ── 119 명단(직원) — v2.6부터 {id, name} 객체 · 도착 기록은 id 키로 매칭 ──
     이름을 바꿔도 id가 그대로라 오늘의 귀가 완료/미보고 상태가 유지됩니다. */
  function normStaffName(s) {
    return String(s == null ? '' : s).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20);
  }
  function makeStaff(names) {
    return names.map(function (n) { return { id: sUid(), name: n }; });
  }
  function staffWithIds(names, src) {
    var byName = {};
    (src || []).forEach(function (x) {
      if (x && x.name && byName[x.name] === undefined) byName[x.name] = x.id;
    });
    var used = {};
    return names.map(function (n) {
      var id = byName[n];
      if (!id || used[id]) id = sUid();
      used[id] = 1;
      return { id: id, name: n };
    });
  }
  function staffById(id) {
    if (!state || !Array.isArray(state.staff)) return null;
    for (var i = 0; i < state.staff.length; i++) if (state.staff[i].id === id) return state.staff[i];
    return null;
  }
  function staffName(id) {
    var s = staffById(id);
    return s ? s.name : '';
  }
  /* 삭제된 인원의 도착 기록을 모든 날짜에서 걷어냅니다 (집계·복사·보고서에 남지 않게) */
  function pruneArrivals() {
    var ids = {};
    state.staff.forEach(function (x) { ids[x.id] = 1; });
    Object.keys(state.arrivals).forEach(function (d) {
      var m = state.arrivals[d];
      if (!m || typeof m !== 'object') { delete state.arrivals[d]; return; }
      Object.keys(m).forEach(function (k) { if (!ids[k]) delete m[k]; });
      if (!Object.keys(m).length) delete state.arrivals[d];
    });
  }

  /* ── 저장된 기록 ────────────────────────────────────── */
  function seedState() {
    var t = todayYmd();
    var st = makeStaff(DEFAULT_STAFF);
    return {
      v: 1,
      rules: { checks: [true, true, true, false, false], confirmedAt: '' },
      staff: st,
      who: st[0].id,
      /* v2.5 — 처음 열었을 때 오늘 회식은 '열지 않은' 빈 상태로 시작 (예시 회식·도착 데이터 없음) */
      dinner: null,
      arrivals: {},
      fridge: [
        { id: uid(), name: '우유 1L', photo: '', added: addDays(t, -7), mode: 'expiry', expiry: t, cycle: 0, checkedAt: '' },
        { id: uid(), name: '두부 1모', photo: '', added: addDays(t, -5), mode: 'expiry', expiry: addDays(t, 1), cycle: 0, checkedAt: '' },
        { id: uid(), name: '김치 반찬통', photo: '', added: addDays(t, -5), mode: 'cycle', expiry: '', cycle: 5, checkedAt: '' },
        { id: uid(), name: '콩나물', photo: '', added: addDays(t, -3), mode: 'expiry', expiry: addDays(t, 2), cycle: 0, checkedAt: '' },
        { id: uid(), name: '계란 10구', photo: '', added: addDays(t, -2), mode: 'expiry', expiry: addDays(t, 6), cycle: 0, checkedAt: '' },
        { id: uid(), name: '슬라이스 치즈', photo: '', added: addDays(t, -1), mode: 'expiry', expiry: addDays(t, 10), cycle: 0, checkedAt: '' }
      ],
      posters: [],
      sundayMute: true
    };
  }

  function isLegacySeedArr(a) {
    if (!a || typeof a !== 'object') return false;
    var keys = Object.keys(LEGACY_SEED_ARR);
    if (Object.keys(a).length !== keys.length) return false;
    for (var i = 0; i < keys.length; i++) if (a[keys[i]] !== LEGACY_SEED_ARR[keys[i]]) return false;
    return true;
  }

  function normalize(p) {
    var base = seedState();
    var out = { v: 1 };
    /* v2.6 — 명단을 {id, name} 객체로 통일. v2.5 이하의 문자열 배열은 새 id를 붙이고,
       같은 이름의 옛 도착 기록(이름 키)도 그 id 키로 옮겨 옵니다. */
    var staff = [], idSet = {}, nameToId = {};
    function addStaffObj(x) {
      var name = '', id = '';
      if (typeof x === 'string') name = normStaffName(x);
      else if (x && typeof x === 'object') { name = normStaffName(x.name); id = String(x.id || ''); }
      if (!name) return;
      if (!id || idSet[id]) id = sUid();
      idSet[id] = 1;
      staff.push({ id: id, name: name });
      if (nameToId[name] === undefined) nameToId[name] = id;
    }
    if (Array.isArray(p.staff)) p.staff.forEach(addStaffObj);
    if (!staff.length) {
      base.staff.forEach(function (x) { idSet[x.id] = 1; staff.push(x); if (nameToId[x.name] === undefined) nameToId[x.name] = x.id; });
    }
    if (staff.length > ROSTER_MAX) staff = staff.slice(0, ROSTER_MAX);
    out.staff = staff;
    /* 현재 선택 인원 — v2.5는 이름, v2.6은 id */
    var who = '';
    if (typeof p.who === 'string') {
      if (idSet[p.who]) who = p.who;
      else if (nameToId[p.who] !== undefined) who = nameToId[p.who];
    }
    out.who = who || staff[0].id;
    out.rules = { checks: [false, false, false, false, false], confirmedAt: '' };
    if (p.rules && Array.isArray(p.rules.checks)) {
      for (var i = 0; i < 5; i++) out.rules.checks[i] = !!p.rules.checks[i];
      if (typeof p.rules.confirmedAt === 'string') out.rules.confirmedAt = p.rules.confirmedAt;
    }
    out.dinner = null;
    if (p.dinner && typeof p.dinner === 'object' && isYmd(p.dinner.date)) {
      out.dinner = { date: p.dinner.date, start: isHM(p.dinner.start) ? p.dinner.start : '19:00', end: isHM(p.dinner.end) ? p.dinner.end : '21:00' };
      if (p.dinner.demo === true) out.dinner.demo = true;
    }
    var rawArr = (p.arrivals && typeof p.arrivals === 'object') ? p.arrivals : {};
    var dropDates = {};
    /* v2.5 마이그레이션 — v2.4까지 초기 시드로 들어 있던 '예시 회식 19:00~21:00 + 도착 8명' 지문이면
       실제로 연 적이 없는 예시 데이터이므로 오늘 회식·도착 기록을 비웁니다. */
    if (out.dinner && out.dinner.demo !== true && out.dinner.start === '19:00' && out.dinner.end === '21:00' && isLegacySeedArr(rawArr[out.dinner.date])) {
      dropDates[out.dinner.date] = 1;
      out.dinner = null;
    }
    /* 날짜가 지난 예시(demo) 회식은 자동 정리 */
    if (out.dinner && out.dinner.demo === true && out.dinner.date !== todayYmd()) {
      dropDates[out.dinner.date] = 1;
      out.dinner = null;
    }
    out.arrivals = {};
    Object.keys(rawArr).forEach(function (d) {
      if (dropDates[d]) return;
      var m = rawArr[d];
      if (!m || typeof m !== 'object') return;
      var nm = {};
      Object.keys(m).forEach(function (k) {
        var v = m[k];
        if (!isHM(v)) return;
        var sid = idSet[k] ? k : (nameToId[k] !== undefined ? nameToId[k] : '');
        if (sid && !nm[sid]) nm[sid] = v;
      });
      if (Object.keys(nm).length) out.arrivals[d] = nm;
    });
    out.fridge = [];
    if (Array.isArray(p.fridge)) {
      p.fridge.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        var mode = it.mode === 'cycle' ? 'cycle' : 'expiry';
        out.fridge.push({
          id: String(it.id || uid()),
          name: String(it.name || '품목'),
          photo: (typeof it.photo === 'string' && it.photo.indexOf('data:image') === 0) ? it.photo : '',
          added: isYmd(it.added) ? it.added : todayYmd(),
          mode: mode,
          expiry: isYmd(it.expiry) ? it.expiry : (mode === 'expiry' ? todayYmd() : ''),
          cycle: [3, 5, 7].indexOf(+it.cycle) >= 0 ? +it.cycle : (mode === 'cycle' ? 5 : 0),
          checkedAt: isYmd(it.checkedAt) ? it.checkedAt : ''
        });
      });
    }
    out.posters = [];
    if (Array.isArray(p.posters)) {
      p.posters.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        if (typeof it.data !== 'string' || it.data.indexOf('data:image') !== 0) return;
        out.posters.push({
          id: String(it.id || uid()),
          data: it.data,
          added: isYmd(it.added) ? it.added : todayYmd()
        });
      });
    }
    out.sundayMute = p.sundayMute !== false;
    return out;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          var nn = normalize(p);
          try { localStorage.setItem(STORE, JSON.stringify(nn)); } catch (e1) {}
          return nn;
        }
      }
    } catch (e) {}
    var s = seedState();
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) {}
    return s;
  }

  function saveState() {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
      return true;
    } catch (e) {
      showToast('저장 공간이 부족해요. 사진이 있는 오래된 품목이나 포스터를 삭제해 주세요.');
      return false;
    }
  }

  /* ── 테마 ───────────────────────────────────────────── */
  function applyTheme(t, persist) {
    theme = t === 'dark' ? 'dark' : 'light';
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    var btn = document.getElementById('themeBtn');
    if (btn) btn.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
    var mt = document.getElementById('metaTheme');
    if (mt) mt.setAttribute('content', theme === 'dark' ? '#161B22' : '#FFFFFF');
    if (persist) { try { localStorage.setItem(THEME_KEY, theme); } catch (e) {} }
  }
  function toggleTheme() {
    var t = theme === 'dark' ? 'light' : 'dark';
    applyTheme(t, true);
    showToast(t === 'dark' ? '다크 모드 ON' : '다크 모드 OFF');
  }

  /* ── 홈 화면 설치 안내 (PWA) ─────────────────────────
     Android·Chrome: beforeinstallprompt 수신 시 [앱으로 설치] 칩,
     iOS Safari: "공유 → 홈 화면에 추가" 1줄 팁. 닫으면 이 기기에 기억합니다. */
  function isStandalone() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (e) {}
    return !!(window.navigator && window.navigator.standalone === true);
  }
  function installDismissed() {
    try { return localStorage.getItem(INSTALL_KEY) === '1'; } catch (e) { return false; }
  }
  function showInstallBar(mode) {
    var bar = document.getElementById('installBar');
    if (!bar) return;
    var tx = document.getElementById('ibTx');
    var btn = document.getElementById('ibInstall');
    bar.setAttribute('data-mode', mode);
    if (tx) tx.textContent = mode === 'ios' ? '공유 → 홈 화면에 추가' : '홈 화면에 추가하고 앱처럼 쓰기';
    if (btn) btn.hidden = (mode !== 'prompt');
    bar.hidden = false;
  }
  function hideInstallBar(remember) {
    var bar = document.getElementById('installBar');
    if (bar) bar.hidden = true;
    if (remember) { try { localStorage.setItem(INSTALL_KEY, '1'); } catch (e) {} }
  }
  function initInstall() {
    if (isStandalone() || installDismissed()) return;
    window.addEventListener('beforeinstallprompt', function (e) {
      try { e.preventDefault(); } catch (err) {}
      deferredInstall = e;
      showInstallBar('prompt');
    });
    window.addEventListener('appinstalled', function () {
      deferredInstall = null;
      hideInstallBar(true);
    });
    var ua = navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS && !window.MSStream) showInstallBar('ios');
    var btn = document.getElementById('ibInstall');
    if (btn) btn.addEventListener('click', function () {
      var ev = deferredInstall;
      if (!ev || !ev.prompt) { hideInstallBar(false); return; }
      deferredInstall = null;
      try {
        ev.prompt();
        if (ev.userChoice && ev.userChoice.then) {
          ev.userChoice.then(function (res) {
            hideInstallBar(!!(res && res.outcome === 'accepted'));
          }, function () { hideInstallBar(false); });
        }
      } catch (err) { hideInstallBar(false); }
    });
    var x = document.getElementById('ibClose');
    if (x) x.addEventListener('click', function () { hideInstallBar(true); });
  }

  /* ── 119 회식 계산 ──────────────────────────────────── */
  function dinnerTimes(d) {
    var sp = (d.start || '19:00').split(':');
    var ep = (d.end || '21:00').split(':');
    var st = parseYmd(d.date), en = parseYmd(d.date);
    st.setHours(+sp[0], +sp[1], 0, 0);
    en.setHours(+ep[0], +ep[1], 0, 0);
    if (en <= st) en.setDate(en.getDate() + 1);
    return { st: st, en: en };
  }
  function dinnerInfo() {
    if (!state.dinner) return null;
    var t = dinnerTimes(state.dinner), now = new Date();
    var phase = now < t.st ? 'before' : (now < t.en ? 'live' : 'done');
    return { st: t.st, en: t.en, phase: phase, date: state.dinner.date };
  }
  function arrivalsOf(date) {
    if (!date) return {};
    return state.arrivals[date] || {};
  }
  function callStats() {
    if (!state.dinner) return { done: [], miss: [], total: state.staff.length };
    var arr = arrivalsOf(state.dinner.date);
    var done = [], miss = [];
    state.staff.forEach(function (st) {
      if (arr[st.id]) done.push({ id: st.id, name: st.name, time: arr[st.id] });
      else miss.push({ id: st.id, name: st.name });
    });
    return { done: done, miss: miss, total: state.staff.length };
  }
  function fmtRemain(ms) {
    if (ms <= 0) return '00:00';
    var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    if (h >= 24) { var d = Math.floor(h / 24); h = h % 24; return d + '일 ' + pad(h) + ':' + pad(m); }
    if (h > 0) return h + ':' + pad(m) + ':' + pad(ss);
    return pad(m) + ':' + pad(ss);
  }
  /* 119 종료 타이머 — 01:23:45 형식 (시도 항상 2자리) */
  function fmtHMS(ms) {
    if (ms <= 0) return '00:00:00';
    var t = Math.floor(ms / 1000);
    var h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), ss = t % 60;
    return pad(h) + ':' + pad(m) + ':' + pad(ss);
  }
  /* 119 종료 타이머 상태 — 시작 전 / 1시간 전 / 30분 전 / 종료 임박 / 종료 시각 경과 */
  function tmrStatus(info) {
    var now = new Date();
    var rem = info.en - now;
    if (info.phase === 'before') return { key: 'before', label: '시작 전' };
    if (rem <= 0) return { key: 'over', label: '종료 시각 경과' };
    if (rem <= 10 * 60000) return { key: 'soon', label: '종료 임박' };
    if (rem <= 30 * 60000) return { key: 'half', label: '30분 전' };
    return { key: 'far', label: '1시간 전' };
  }
  function tmrHtml() {
    if (!state.dinner) {
      return '<section class="tmr off" id="tmr119" aria-label="119 종료 타이머"><span class="tmr-empty">오늘 회식 열기 누르면 119 타이머가 시작됩니다</span></section>';
    }
    var info = dinnerInfo(), ts = tmrStatus(info);
    return '<section class="tmr" id="tmr119" data-state="' + ts.key + '" aria-label="119 종료 타이머">' +
      '<span class="tmr-l"><span class="tmr-b">119</span><span class="tmr-t">종료 타이머</span></span>' +
      '<b class="tmr-cd" id="tmrCd">' + fmtHMS(info.en - new Date()) + '</b>' +
      '<span class="tmr-st" id="tmrSt">' + ts.label + '</span>' +
    '</section>';
  }
  function durTxt(mins) {
    if (mins >= 120) {
      var h = Math.floor(mins / 60), m = mins % 60;
      return h + '시간' + (m ? ' ' + m + '분' : '');
    }
    return mins + '분';
  }
  function callSubText(info) {
    var now = new Date(), hm = nowHM();
    if (info.phase === 'before') {
      var mins = Math.max(0, Math.ceil((info.st - now) / 60000));
      return '지금 ' + hm + ' · 회식 시작 ' + state.dinner.start + ' · 시작까지 ' + durTxt(mins);
    }
    if (info.phase === 'live') {
      var left = Math.max(0, Math.ceil((info.en - now) / 60000));
      return '지금 ' + hm + ' · 회식 시작 ' + state.dinner.start + ' · 남은 시간 ' + durTxt(left);
    }
    var s = callStats();
    return '지금 ' + hm + ' · 회식 종료 ' + state.dinner.end + ' · 미보고 ' + s.miss.length + '명';
  }
  function remindText() {
    if (!state.dinner) return '오늘 예정된 119 회식이 없어요.';
    var s = callStats();
    if (!s.miss.length) return '오늘은 모두 귀가 보고를 마쳤어요. 안전하게 도착했는지 한 번 더 확인해 주세요.';
    return '아직 귀가 보고가 안 들어왔어요(' + s.miss.map(function (x) { return x.name; }).join(', ') + '). 집에 도착하면 안전수첩에서 ‘집 도착했어요’ 한 번만 눌러 주세요.';
  }

  /* ── 냉장고 계산 ────────────────────────────────────── */
  function fridgeInfo(it) {
    var t = todayYmd();
    if (it.mode === 'cycle') {
      var due = addDays(it.added, it.cycle || 5);
      var left = diffDays(due, t);
      return {
        kind: 'cycle', left: left, due: due,
        label: left > 0 ? ('D-' + left) : '주기 도래',
        cls: left > 0 ? (left <= 1 ? 'warn' : 'norm') : 'danger'
      };
    }
    var l = diffDays(it.expiry, t);
    var label = l === 0 ? 'D-Day' : (l > 0 ? ('D-' + l) : ('D+' + (-l) + ' 경과'));
    var cls = l <= 0 ? 'danger' : (l === 1 ? 'warn' : 'norm');
    return { kind: 'expiry', left: l, due: it.expiry, label: label, cls: cls };
  }
  function fkey(it) {
    var i = fridgeInfo(it);
    if (i.kind === 'expiry' && i.left <= 0) return [0, i.left];
    if (i.kind === 'expiry' && i.left === 1) return [1, 0];
    if (i.kind === 'cycle' && i.left <= 0) return [2, 0];
    return [3, i.left];
  }
  function sortedFridge() {
    return state.fridge.slice().sort(function (a, b) {
      var ka = fkey(a), kb = fkey(b);
      if (ka[0] !== kb[0]) return ka[0] - kb[0];
      return ka[1] - kb[1];
    });
  }
  function fridgeSummary() {
    var dday = 0, d1 = 0, cycleDue = 0, dueSoon = 0;
    state.fridge.forEach(function (it) {
      var i = fridgeInfo(it);
      if (i.kind === 'expiry') {
        if (i.left === 0) dday++;
        if (i.left === 1) d1++;
        if (i.left <= 1) dueSoon++;
      } else if (i.left <= 0) {
        cycleDue++;
      }
    });
    return { dday: dday, d1: d1, cycleDue: cycleDue, dueSoon: dueSoon, total: state.fridge.length };
  }
  function alimNote() {
    var sun = new Date().getDay() === 0;
    if (sun) return state.sundayMute ? '오늘은 일요일 · 알림 무음 (월~토요일에만 발송)' : '오늘은 일요일 · 알림 발송 (일요일 무음 OFF)';
    return state.sundayMute ? '알림은 월~토요일에만 발송 · 일요일은 무음' : '알림은 매일 발송 · 일요일 무음 OFF';
  }
  /* 입고 등록 미리보기 문구 (직접 입력 중에도 실시간 갱신) */
  function pickDueText() {
    var picked = String(draft.name || '').trim();
    if (!picked) return '';
    if (draft.cycle) return draft.cycle + '일 주기로 관리';
    var t = todayYmd(), left = diffDays(draft.expiry, t);
    if (left === 0) return '오늘 만기';
    return left > 0 ? ('D-' + left + ' · ' + md(draft.expiry) + '까지') : ('D+' + (-left) + ' · ' + md(draft.expiry) + ' 경과');
  }
  function syncPick() {
    var pb = document.querySelector('#pane-fridge .pickbar');
    if (!pb) return;
    var picked = String(draft.name || '').trim();
    var due = pickDueText();
    pb.classList.toggle('empty', !picked);
    pb.innerHTML = picked
      ? '<b class="pk-nm">' + esc(picked) + '</b><span class="pk-due">' + esc(due) + '</span>'
      : '<span class="pk-empty">품목을 고르면 기한까지 자동으로 채워져요</span>';
    var chips = document.querySelectorAll('#pane-fridge .fchip');
    for (var i = 0; i < chips.length; i++) {
      var p = FRIDGE_PRESETS[+chips[i].getAttribute('data-i')];
      var on = !!(p && picked === p.name);
      chips[i].classList.toggle('on', on);
      chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var qbs = document.querySelectorAll('#pane-fridge .qexp');
    for (var k = 0; k < qbs.length; k++) {
      var dd = +qbs[k].getAttribute('data-d');
      var qon = !draft.cycle && draft.expiry === addDays(todayYmd(), dd);
      qbs[k].classList.toggle('on', qon);
      qbs[k].setAttribute('aria-pressed', qon ? 'true' : 'false');
    }
    var under = document.querySelector('#pane-fridge .form .under');
    if (under) under.textContent = picked ? ('[' + picked + '] ' + due + ' · [입고 등록] 1탭으로 끝') : '품목 칩을 누르거나 [직접 입력]에서 직접 적어 주세요';
  }

  /* ── 카톡 공지 문구 ─────────────────────────────────── */
  function notice119() {
    if (!state.dinner) {
      var t0 = '오늘 예정된 119 회식이 없어요. 안전한 하루 보내세요.';
      return { title: '119 종료 리마인드', html: esc(t0), text: t0 };
    }
    var d = state.dinner;
    var when = d.date === todayYmd() ? '오늘' : (parseYmd(d.date).getMonth() + 1) + '월 ' + parseYmd(d.date).getDate() + '일';
    var rule = '1차에서 · 1가지 술로 · ' + d.end + ' 전 종료';
    var tail = ' 집에 도착하면 안전수첩에서 ‘집 도착했어요’ 한 번만 눌러 주세요.';
    return {
      title: '119 종료 리마인드',
      html: when + ' 119 회식은 <strong>' + esc(rule) + '</strong>입니다.' + tail,
      text: when + ' 119 회식은 ' + rule + '입니다.' + tail
    };
  }
  function notice119Start() {
    if (!state.dinner) {
      return '오늘 예정된 119 회식이 없어요. 안전한 하루 보내세요.';
    }
    var d = state.dinner;
    var when = d.date === todayYmd() ? '오늘' : (parseYmd(d.date).getMonth() + 1) + '월 ' + parseYmd(d.date).getDate() + '일';
    var rule = '1차에서 · 1가지 술로 · ' + d.end + ' 전 종료';
    var tail = ' 집에 도착하면 안전수첩에서 ‘집 도착했어요’ 한 번만 눌러 주세요.';
    return when + ' 119 회식이 ' + d.start + '에 시작합니다. ' + rule + '입니다.' + tail;
  }
  function fridgeDueLabels() {
    var out = [];
    sortedFridge().forEach(function (it) {
      var i = fridgeInfo(it);
      if (i.kind === 'expiry') {
        if (i.left < 0) out.push(it.name + ' (' + (-i.left) + '일 지남)');
        else if (i.left === 0) out.push(it.name + ' (오늘 만기)');
        else if (i.left === 1) out.push(it.name + ' (내일 만기)');
      } else if (i.left <= 0) {
        out.push(it.name + ' (' + it.cycle + '일 주기 도래)');
      }
    });
    return out;
  }
  function noticeFridge() {
    var labels = fridgeDueLabels();
    var tail = '확인 후 폐기 완료 처리 부탁드립니다.';
    if (!labels.length) {
      var t0 = '냉장고에 오늘 폐기할 품목이 없어요. 모두 신선하게 관리되고 있어요.';
      return { title: '냉장고 폐기 안내', html: esc(t0), text: t0 };
    }
    var line = labels.join(', ');
    return {
      title: '냉장고 폐기 안내',
      html: '냉장고에 확인이 필요한 품목이 있어요: <strong>' + esc(line) + '</strong>. ' + tail,
      text: '냉장고에 확인이 필요한 품목이 있어요: ' + line + '. ' + tail
    };
  }
  function noticeCold() {
    return {
      title: '한파 출동 안전 공지',
      html: '<strong>한파·폭설 특보</strong> 중입니다. 출동 전 차량 점검 · <strong>감속 20~50%</strong> · 안전거리 2배 · 야외 작업 2인 1조 지켜 주세요.',
      text: '한파·폭설 특보 중입니다. 출동 전 차량 점검 · 감속 20~50% · 안전거리 2배 · 야외 작업 2인 1조 지켜 주세요.'
    };
  }
  function notices() { return [notice119(), noticeFridge(), noticeCold()]; }

  /* ── 핵심가치 5종 프리미엄 롤링 배너 (v2.5) ─────────── */
  function cvPad2(n) { return (n < 10 ? '0' : '') + n; }
  function cvDotsHtml() {
    return CORE_VALUES.map(function (v, i) {
      var on = i === cvIdx;
      return '<button class="cvd' + (on ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" aria-label="' + esc(v.en + ' ' + v.ko) + '" data-action="cvGo" data-i="' + i + '"><i></i></button>';
    }).join('');
  }
  function cvSlideHtml() {
    var v = CORE_VALUES[cvIdx];
    var total = CORE_VALUES.length;
    return '<span class="cv-badge"><svg class="ic"><use href="' + v.icon + '"/></svg></span>' +
      '<div class="cv-tx">' +
        '<div class="cv-top"><span class="cv-en">' + esc(v.en) + '</span>' +
          '<span class="cv-count" aria-label="' + (cvIdx + 1) + ' / ' + total + '"><b>' + cvPad2(cvIdx + 1) + '</b><i>/</i>' + cvPad2(total) + '</span></div>' +
        '<b class="cv-ko">' + esc(v.ko) + '</b>' +
        '<p class="cv-desc">' + esc(v.desc) + '</p>' +
        '<div class="cv-foot">' +
          '<div class="cv-dots" id="cvDots" role="tablist" aria-label="핵심가치 선택">' + cvDotsHtml() + '</div>' +
          '<button class="cv-all" type="button" data-action="openCoreValues">전체 보기<svg class="ic"><use href="#i-chev"/></svg></button>' +
        '</div>' +
      '</div>';
  }
  function tplCoreRoll() {
    return '<section class="cv-roll" id="cvRoll" aria-label="삼성전자서비스 핵심가치 5종">' +
      '<div class="cv-card" id="cvCard" data-action="cvNext" data-i="' + cvIdx + '">' +
        '<div class="cv-slide" id="cvSlide">' + cvSlideHtml() + '</div>' +
        '<div class="cv-prog" aria-hidden="true"><i id="cvProg"></i></div>' +
      '</div>' +
    '</section>';
  }
  /* 하단 2px 진행 게이지 — 4.5초 자동 전환 타이머와 동기화 (멈춤 = paused, 재시작 = 0부터) */
  function cvProgReset(run) {
    var p = document.getElementById('cvProg');
    if (!p) return;
    p.style.animation = 'none';
    void p.offsetWidth;
    p.style.animation = '';
    p.style.animationPlayState = (run && !cvReduced) ? 'running' : 'paused';
  }
  function stopCvTimer() {
    if (cvTimer) { clearTimeout(cvTimer); cvTimer = null; }
    var p = document.getElementById('cvProg');
    if (p) p.style.animationPlayState = 'paused';
  }
  function cvHeld() { return cvReduced || cvHover || cvFocusIn || cvPaused || activeTab !== 'rules'; }
  function restartCvTimer() {
    stopCvTimer();
    if (cvHeld()) { cvProgReset(false); return; }
    cvProgReset(true);
    cvTimer = setTimeout(function () {
      cvTimer = null;
      if (cvHeld()) return;
      cvIdx = (cvIdx + 1) % CORE_VALUES.length;
      paintCv(1);
      restartCvTimer();
    }, CV_MS);
  }
  function paintCv(dir) {
    var sl = document.getElementById('cvSlide');
    var card = document.getElementById('cvCard');
    if (!sl) return;
    sl.innerHTML = cvSlideHtml();
    if (card) card.setAttribute('data-i', cvIdx);
    if (dir && !cvReduced) {
      sl.classList.remove('cv-r', 'cv-l');
      void sl.offsetWidth;
      sl.classList.add(dir > 0 ? 'cv-r' : 'cv-l');
    }
  }
  function cvGoTo(i, fromUser) {
    var n = CORE_VALUES.length;
    i = ((i % n) + n) % n;
    var step = i - cvIdx;
    if (step === 0) { if (fromUser) restartCvTimer(); return; }
    var dir = step > 0 ? 1 : -1;
    cvIdx = i;
    paintCv(dir);
    if (fromUser) {
      var ae = document.activeElement;
      if (ae && ae.classList && ae.classList.contains('cvd')) {
        var dot = document.querySelector('#cvDots .cvd.on');
        if (dot) dot.focus();
      }
    }
    restartCvTimer();
  }
  function corevalListHtml() {
    return CORE_VALUES.map(function (v) {
      return '<div class="cvm-row">' +
        '<span class="cv-badge sm"><svg class="ic"><use href="' + v.icon + '"/></svg></span>' +
        '<div class="cvm-tx">' +
          '<div class="cvm-top"><span class="cv-en">' + esc(v.en) + '</span><b>' + esc(v.ko) + '</b></div>' +
          '<p class="cvm-desc">' + esc(v.desc) + '</p>' +
          '<p class="cvm-act"><em>현장 실천</em>' + esc(v.act) + '</p>' +
        '</div></div>';
    }).join('');
  }
  function openCoreValues() {
    var l = document.getElementById('cvmList');
    if (l) l.innerHTML = corevalListHtml();
    var m = document.getElementById('corevalModal');
    if (!m) return;
    m.hidden = false;
    cvPaused = true;
    stopCvTimer();
    var x = m.querySelector('.xbtn');
    if (x && x.focus) x.focus();
  }
  function closeCoreValues() {
    var m = document.getElementById('corevalModal');
    if (!m || m.hidden) return;
    m.hidden = true;
    cvPaused = false;
    restartCvTimer();
  }

  /* ── 화면 그리기 ────────────────────────────────────── */
  function tplRules() {
    var c = state.rules.checks;
    var n = c.filter(Boolean).length;
    var pct = Math.round(n / 5 * 100);
    var confirmedToday = state.rules.confirmedAt && state.rules.confirmedAt.slice(0, 10) === todayYmd();
    var under = confirmedToday
      ? '오늘 ' + state.rules.confirmedAt.slice(11, 16) + ' 확인 완료 · 대시보드에 반영됐어요'
      : '확인하면 관리자 대시보드 확인율에 바로 반영돼요';
    var items = COLD_RULES.map(function (r, i) {
      return '<li class="' + (c[i] ? 'on' : '') + '" role="checkbox" tabindex="0" aria-checked="' + (c[i] ? 'true' : 'false') + '" data-action="rule" data-i="' + i + '">' +
        '<span class="cbox"><svg class="ic"><use href="#i-check"/></svg></span>' +
        '<div><b>' + esc(r[0]) + '</b><p>' + esc(r[1]) + '</p></div></li>';
    }).join('');

    return '' +
    tplCoreRoll() +
    '<div class="ptitle"><h1>안전수칙</h1><p>안전사이렌 — 배터리 연소 대응 · 한파·폭설 대비</p></div>' +
    '<section class="card steps">' +
      '<div class="cardhead"><span class="ctag">배터리 열폭주 · 연소 대응</span><span class="ctime">4단계</span></div>' +
      '<ol class="steplist">' +
        '<li><span class="num">1</span><div class="tx"><b>수리매트 옆에 소방포 준비</b><p>배터리 분리 시 메탈·플라스틱 헤라, 핀셋은 <em class="no">절대 사용 금지</em></p></div></li>' +
        '<li><span class="num">2</span><div class="tx"><b>연소 발생 시 소방포로 재빨리 덮기</b><p>불꽃이 보이면 망설이지 말고 수리매트 위에서 바로 덮습니다</p></div></li>' +
        '<li><span class="num">3</span><div class="tx"><b>철제 휴지통에 넣기</b><p>소방포에 싼 그대로 철제 휴지통에 담습니다</p></div></li>' +
        '<li><span class="num">4</span><div class="tx"><b>외부로 이동</b><p>휴지통째 들고 건물 밖 안전한 곳으로 이동합니다</p></div></li>' +
      '</ol>' +
      '<div class="note"><i class="dot danger"></i>연기·불꽃이 커지면 즉시 119에 신고하고 대피</div>' +
    '</section>' +
    '<section class="card check">' +
      '<div class="cardhead"><span class="ctag">한파 · 폭설 대비 안전수칙</span><span class="ctime" id="ruleCount">확인 ' + n + ' / 5</span></div>' +
      '<div class="pbar"><i id="ruleBar" style="width:' + pct + '%"></i></div>' +
      '<ul class="checklist">' + items + '</ul>' +
      '<button class="act wide' + (n >= 5 ? ' on' : '') + '" type="button" data-action="ruleAll" id="ruleAll"><svg class="ic"><use href="#i-check"/></svg>전체 체크 완료</button>' +
      '<button class="primary" type="button" data-action="ruleDone" id="ruleDone"><svg class="ic"><use href="#i-check"/></svg>안전수칙 확인 완료</button>' +
      '<p class="under" id="ruleUnder">' + esc(under) + '</p>' +
    '</section>' +
    tplPosters();
  }

  /* 01 공식 안전 포스터/공지 보관함 — 이미지 그대로 압축 저장 · 탭하면 크게 보기 */
  function tplPosters() {
    var ps = state.posters || [];
    var tiles = ps.map(function (p) {
      return '<button class="pthumb" type="button" data-action="openPoster" data-id="' + esc(p.id) + '" aria-label="보관한 안전 포스터 크게 보기 ' + esc(md(p.added)) + '">' +
        '<img src="' + p.data + '" alt="안전 포스터 · 공지">' +
        '<span class="pdate">' + esc(md(p.added)) + '</span></button>';
    }).join('');
    var addTile = ps.length < POSTER_MAX
      ? '<label class="pthumb padd" for="posterFile" aria-label="안전 포스터 · 공지 추가"><svg class="ic"><use href="#i-plus"/></svg><span>추가</span></label>'
      : '';
    var body;
    if (ps.length) {
      body = '<div class="pst-grid">' + tiles + addTile + '</div>' +
        '<p class="pst-cap">회사 배포 포스터 · 공지를 그대로 올려 두고 탭해서 크게 보세요 · 최대 ' + POSTER_MAX + '장</p>';
    } else {
      body = '<div class="pst-empty">' +
        '<span class="pst-ic"><svg class="ic"><use href="#i-image"/></svg></span>' +
        '<b>아직 보관한 공지가 없어요</b>' +
        '<p>회사에서 받은 안전 포스터 · 공지를 사진으로 올려 두면 여기서 바로 꺼내 크게 볼 수 있어요</p>' +
        '<label class="act on pst-addbtn" for="posterFile"><svg class="ic"><use href="#i-upload"/></svg>포스터 · 공지 추가</label>' +
      '</div>';
    }
    return '<section class="card posters">' +
      '<div class="cardhead"><span class="ctag">공식 안전 포스터/공지 보관함</span><span class="ctime">' + (ps.length ? ps.length + '장 · 탭하면 크게 보기' : '이 기기에만 저장') + '</span></div>' +
      body +
    '</section>';
  }

  function countBlock(info) {
    var now = new Date();
    var total = info.en - info.st;
    var pct = total > 0 ? Math.max(0, Math.min(100, Math.round((now - info.st) / total * 100))) : 100;
    return '<div class="count"><div class="cnum"><b id="cdTime">' + fmtRemain(info.en - now) + '</b><span>종료까지</span></div>' +
      '<div class="cbar"><i id="cdBar" style="width:' + pct + '%"></i></div><span class="cpct" id="cdPct">' + pct + '%</span></div>' +
      '<div class="csub" id="cdSub">' + esc(callSubText(info)) + '</div>';
  }

  function tplCall() {
    var d = state.dinner, info = dinnerInfo(), s = callStats();
    var t = todayYmd();
    var top, ruleHtml, countHtml;

    if (d) {
      var metaB = d.date === t ? '오늘 회식 등록됨' : (dateDotW(d.date) + ' 회식 등록됨');
      var metaS = dateDotW(d.date) + ' ' + d.start + ' 시작 · ' + d.end + ' 종료';
      var pill = info.phase === 'live' ? '<span class="live"><i class="dot"></i>진행 중</span>'
        : info.phase === 'before' ? '<span class="live"><i class="dot"></i>예정</span>'
        : '<span class="live off"><i class="dot"></i>종료</span>';
      top = '<div class="top"><span class="b119">119</span><div class="meta"><b>' + esc(metaB) + '</b><span>' + esc(metaS) + '</span></div>' + pill + '</div>';
      ruleHtml = '<h2 class="rule">1차에서 · 1가지 술로 · <span>' + esc(d.end) + ' 전 종료</span></h2>';
      countHtml = countBlock(info);
    } else {
      top = '<div class="top"><span class="b119">119</span><div class="meta"><b>등록된 회식이 없어요</b><span>회식을 등록하면 여기에 표시돼요</span></div><span class="live off"><i class="dot"></i>미등록</span></div>';
      ruleHtml = '<h2 class="rule">1차에서 · 1가지 술로 · <span>21:00 전 종료</span></h2>';
      countHtml = '<div class="count"><div class="cnum"><b id="cdTime">00:00</b><span>종료까지</span></div><div class="cbar"><i id="cdBar" style="width:0%"></i></div><span class="cpct" id="cdPct">0%</span></div>' +
        '<div class="csub" id="cdSub">[회식 등록]으로 오늘 회식을 등록해 주세요</div>';
    }

    var arr = d ? arrivalsOf(d.date) : {};
    var who = (state.who && staffById(state.who)) ? state.who : state.staff[0].id;
    var whoNm = staffName(who);
    var arrTime = arr[who];
    var whoSub = !d ? '등록된 회식이 없어요'
      : (arrTime ? '도착 보고 완료 · ' + arrTime : (d.date === t ? '오늘 119 회식 참석' : dateDotW(d.date) + ' 회식 참석') + ' · 도착 보고 전');
    var opts = state.staff.map(function (st) {
      return '<option value="' + esc(st.id) + '"' + (st.id === who ? ' selected' : '') + '>' + esc(st.name) + '</option>';
    }).join('');
    var arriveBtn = arrTime
      ? '<button class="primary big is-done" type="button" data-action="arrive" id="arriveBtn"><svg class="ic"><use href="#i-check"/></svg>도착 보고 완료 · ' + esc(arrTime) + '</button>'
      : '<button class="primary big" type="button" data-action="arrive" id="arriveBtn"><svg class="ic"><use href="#i-homecheck"/></svg>집 도착했어요</button>';

    var pct = s.total ? Math.round(s.done.length / s.total * 100) : 0;
    /* v2.6 — [명단 편집] 버튼을 전체 N명 옆에 항상 노출 (회식 미등록 시에도 진입 가능) */
    var rosterRow = '<div class="togrow' + (d ? '' : ' ro-only') + '">' +
      (d ? '<button class="togbtn" type="button" data-action="toggleOnlyMiss" aria-pressed="' + (onlyMissing ? 'true' : 'false') + '"><span class="msw"><i></i></span>미보고자만 보기</button>' : '') +
      '<div class="togright">' +
        '<span class="togcnt" id="rosterCnt">' + (d ? (onlyMissing ? ('미보고 ' + s.miss.length + '명') : ('전체 ' + s.total + '명')) : ('전체 ' + state.staff.length + '명')) + '</span>' +
        '<button class="rosterbtn" type="button" data-action="openRoster" id="rosterBtn"><svg class="ic"><use href="#i-pencil"/></svg>명단 편집</button>' +
      '</div>' +
    '</div>';
    var statusInner;
    if (!d) {
      statusInner = '<div class="empty">등록된 회식이 없어 집계할 내용이 없어요.</div>' + rosterRow;
    } else {
      var missHtml = s.miss.length
        ? s.miss.map(function (x) { return '<div class="mrow"><span class="nm">' + esc(x.name) + '</span><span class="st"><i class="dot warn"></i>미보고</span></div>'; }).join('')
        : '<div class="allok">모두 귀가 보고를 마쳤어요.</div>';
      var doneHtml = '';
      if (!onlyMissing) {
        doneHtml = '<div class="done"><span class="dl">귀가 완료 ' + s.done.length + '명</span><div class="chips">' +
          s.done.map(function (x) { return '<span class="chip">' + esc(x.name) + '<i>' + esc(x.time) + '</i></span>'; }).join('') +
          '</div></div>';
      }
      statusInner =
        '<div class="s2">' +
          '<div class="cell"><span class="lb">귀가 완료</span><b>' + s.done.length + '<small>명</small></b></div>' +
          '<div class="cell"><span class="lb"><i class="dot warn"></i>미보고</span><b class="' + (s.miss.length ? 'warnv' : '') + '">' + s.miss.length + '<small>명</small></b></div>' +
        '</div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        rosterRow +
        '<div class="missing">' + missHtml + '</div>' +
        doneHtml;
    }

    /* 오늘 회식 원탭 열기 — 19:00~21:00 큰 버튼 + 퀵 칩 2종 */
    var qd = '';
    DINNER_PRESETS.forEach(function (p, k) {
      var pOn = !!(d && d.date === t && d.start === p.start && d.end === p.end);
      if (k === 0) {
        qd += '<button class="qd-main' + (pOn ? ' on' : '') + '" type="button" data-action="quickDinner" data-k="0" aria-pressed="' + (pOn ? 'true' : 'false') + '"><svg class="ic"><use href="' + (pOn ? '#i-check' : '#i-plus') + '"/></svg>오늘 회식 열기 · ' + p.start + '~' + p.end + '</button>';
      } else {
        if (k === 1) qd += '<div class="qd-chips">';
        qd += '<button class="qd-chip' + (pOn ? ' on' : '') + '" type="button" data-action="quickDinner" data-k="' + k + '" aria-pressed="' + (pOn ? 'true' : 'false') + '">' + p.start + '~' + p.end + '</button>';
      }
    });
    qd += '</div>';

    var mgrActs = '<div class="mgr-acts">' +
      '<button class="act mgr-main" type="button" data-action="allArrive"><svg class="ic"><use href="#i-users"/></svg>전원 귀가 처리</button>' +
      '<div class="mgr-sub">' +
        '<button class="act" type="button" data-action="copyRemind"><svg class="ic"><use href="#i-copy"/></svg>미보고자 카톡 복사</button>' +
        '<button class="act" type="button" data-action="copy119Start"><svg class="ic"><use href="#i-copy"/></svg>119 시작 공지 복사</button>' +
      '</div>' +
    '</div>';

    var collect = '<div class="sec"><h2>관리자 1초 취합</h2><span class="hint">설치 0번 · 붙여넣기 · PNG</span></div>' +
      '<section class="card collect" aria-label="관리자 1초 취합">' +
        '<div class="col-btns">' +
          '<button class="col-btn main" type="button" data-action="openKakao" id="btnKakao">' +
            '<span class="col-ic"><svg class="ic"><use href="#i-chat"/></svg></span>' +
            '<span class="col-tx"><b>카톡 복붙으로 자동 체크</b><span>단톡방 대화 통째로 붙여넣기 → 자동 분류</span></span>' +
            '<svg class="ic col-go"><use href="#i-chev"/></svg>' +
          '</button>' +
          '<button class="col-btn" type="button" data-action="saveReport" id="btnReport">' +
            '<span class="col-ic"><svg class="ic"><use href="#i-report"/></svg></span>' +
            '<span class="col-tx"><b>보고서 이미지 저장</b><span>한 장 PNG · 1080px · 카톡 공유용</span></span>' +
            '<svg class="ic col-go"><use href="#i-chev"/></svg>' +
          '</button>' +
        '</div>' +
      '</section>';

    return '' +
    '<div class="ptitle"><h1>119 귀가체크</h1><p>회식은 1차에서 · 1가지 술로 · 21:00 전 종료, 집에 도착하면 한 번만 누르세요</p></div>' +
    tmrHtml() +
    '<section class="qdinner" aria-label="오늘 회식 원탭 열기">' + qd + '</section>' +
    '<section class="card c119" id="c119" data-phase="' + (info ? info.phase : 'none') + '">' + top + ruleHtml + countHtml +
      '<div class="c119-act">' +
        (d ? '<button class="editbtn danger din-reset" type="button" data-action="resetDinner"><svg class="ic"><use href="#i-close"/></svg>회식 종료 / 초기화</button>' : '') +
        '<button class="editbtn" type="button" data-action="openDinner"><svg class="ic"><use href="#i-pencil"/></svg>' + (d ? '회식 수정' : '회식 등록') + '</button>' +
      '</div>' +
    '</section>' +
    '<div class="sec"><h2>직원 화면</h2><span class="hint">도착하면 버튼 한 번</span></div>' +
    '<section class="card arrive">' +
      '<div class="arr-head">' +
        '<span class="avatar"><svg class="ic"><use href="#i-person"/></svg></span>' +
        '<div class="who"><b id="whoName">' + esc(whoNm) + '</b><span id="whoSub">' + esc(whoSub) + '</span></div>' +
        '<select class="who-sel" id="whoSel" aria-label="이름(별칭) 선택">' + opts + '</select>' +
      '</div>' +
      arriveBtn +
      '<p class="under">위치 정보는 수집하지 않아요 · 누른 시각만 기록</p>' +
      (arrTime ? '<button class="linkbtn" type="button" data-action="undoArrive">보고 취소</button>' : '') +
    '</section>' +
    '<div class="sec"><h2>관리자 현황</h2><span class="hint" id="nowHint">' + nowHM() + ' 기준</span></div>' +
    '<section class="card status">' + statusInner + mgrActs + '</section>' +
    collect +
    '<section class="card copycard">' +
      '<div class="cb-head"><b>미보고자 카톡 리마인드</b><button class="copybtn" type="button" data-action="copyRemind"><svg class="ic"><use href="#i-copy"/></svg>문구 복사</button></div>' +
      '<p class="cb-msg" id="remindMsg">' + esc(remindText()) + '</p>' +
    '</section>';
  }

  function tplFridge() {
    var t = todayYmd();
    var list = sortedFridge();
    var sum = fridgeSummary();
    var cyc = draft.cycle;
    var picked = String(draft.name || '').trim();
    var quickOn = 0;
    if (!cyc) {
      EXP_QUICK.forEach(function (d) { if (draft.expiry === addDays(t, d)) quickOn = d; });
    }
    var sumDue = picked ? pickDueText() : '';

    var chips = FRIDGE_PRESETS.map(function (p, i) {
      var on = picked === p.name;
      return '<button class="fchip' + (on ? ' on' : '') + '" type="button" data-action="fridgePreset" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(p.name) + '</button>';
    }).join('');

    var quicks = EXP_QUICK.map(function (d) {
      var on = quickOn === d;
      return '<button class="qexp' + (on ? ' on' : '') + '" type="button" data-action="expQuick" data-d="' + d + '" aria-pressed="' + (on ? 'true' : 'false') + '">+' + d + '일</button>';
    }).join('');

    var pickedHtml = picked
      ? '<b class="pk-nm">' + esc(picked) + '</b><span class="pk-due">' + esc(sumDue) + '</span>'
      : '<span class="pk-empty">품목을 고르면 기한까지 자동으로 채워져요</span>';

    var up = draft.photo
      ? '<label class="upload has" for="photoFile" aria-label="사진 다시 찍기"><img src="' + draft.photo + '" alt="입고 사진 미리보기"><span class="up-ov">사진 다시 찍기</span></label>'
      : '<label class="upload" for="photoFile" aria-label="사진 찍어 첨부"><span class="up-ic"><svg class="ic"><use href="#i-camera"/></svg></span><b>사진 찍어 첨부</b><span class="up-sub">폰 카메라로 바로 찰칵 · PC는 파일 선택</span></label>';
    var upLinks = '<div class="up-links">' +
      '<label class="up-alb" for="photoAlbum"><svg class="ic"><use href="#i-image"/></svg>앨범에서 고르기</label>' +
      (draft.photo ? '<button class="linkbtn danger" type="button" data-action="clearDraftPhoto">사진 빼기</button>' : '') +
    '</div>';

    var seg = [3, 5, 7].map(function (d) {
      return '<button type="button" data-action="cycle" data-d="' + d + '" class="' + (cyc === d ? 'on' : '') + '" aria-pressed="' + (cyc === d ? 'true' : 'false') + '">' + d + '일</button>';
    }).join('');

    var directBody = '' +
      '<div class="fields">' +
        '<div class="frow"><label class="fl" for="fName">품명</label><input class="fv-text" id="fName" type="text" maxlength="30" placeholder="예: 우유 1L" value="' + esc(draft.name) + '" autocomplete="off"></div>' +
        '<div class="frow"><span class="fl">입고일</span><span class="fv">' + t + ' <em class="auto">자동</em></span></div>' +
        '<div class="frow' + (cyc ? ' off' : '') + '"><label class="fl" for="fExp">유통기한 <small>' + (cyc ? '반찬 주기 사용 중' : '달력에서 선택') + '</small></label>' +
          '<span class="fv input"><input id="fExp" type="date" value="' + (cyc ? '' : esc(draft.expiry)) + '"' + (cyc ? ' disabled' : '') + ' aria-label="유통기한"><svg class="ic"><use href="#i-cal"/></svg></span></div>' +
      '</div>' +
      '<div class="cycle">' +
        '<div class="cy-head"><b>기한 없는 반찬</b><span>김치 · 나물 · 장아찌 등</span></div>' +
        '<div class="seg">' + seg + '</div>' +
        '<p class="cy-hint">' + (cyc ? (cyc + '일 주기로 관리해요 · 다시 누르면 해제') : '고르면 유통기한 대신 주기로 관리해요') + '</p>' +
      '</div>';

    var checkableN = 0, checkedN = 0, dueN = 0;
    list.forEach(function (it) {
      var ii = fridgeInfo(it);
      if (ii.left > 0) { checkableN++; if (it.checkedAt === t) checkedN++; }
      else dueN++;
    });
    var allChecked = checkableN > 0 && checkedN === checkableN;

    var rows = list.length ? list.map(function (it) {
      var i = fridgeInfo(it);
      var sub = (i.kind === 'cycle' ? ('반찬 ' + it.cycle + '일 주기') : ('유통기한 ' + md(it.expiry))) + ' · 입고 ' + md(it.added) +
        (it.checkedAt === t ? ' · 오늘 확인' : '');
      var due = i.left <= 0;
      var checked = it.checkedAt === t;
      var actBtn = due
        ? '<button class="act dispose" type="button" data-action="disposeFridge" data-id="' + esc(it.id) + '">폐기 완료</button>'
        : '<button class="act' + (checked ? ' on' : '') + '" type="button" data-action="checkFridge" data-id="' + esc(it.id) + '">' + (checked ? '확인됨' : '확인') + '</button>';
      return '<div class="srow">' +
        (it.photo ? '<button class="sphoto-btn" type="button" data-action="openFridgePhoto" data-id="' + esc(it.id) + '" aria-label="' + esc(it.name) + ' 입고 사진 크게 보기"><img class="sphoto" src="' + it.photo + '" alt=""></button>' : '') +
        '<div class="sl"><b>' + esc(it.name) + '</b><span>' + esc(sub) + '</span></div>' +
        '<div class="sr"><span class="dday ' + i.cls + '">' + esc(i.label) + '</span>' +
          '<div class="acts">' + actBtn + '<button class="act ghost" type="button" data-action="delFridge" data-id="' + esc(it.id) + '">삭제</button></div>' +
        '</div></div>';
    }).join('') : '<div class="stock-empty">보관 중인 품목이 없어요. 위에서 입고 등록을 해 주세요.</div>';

    var stockTop = '<div class="stock-top">' +
      '<div class="st-tx"><b>오늘 확인 ' + checkedN + ' / ' + checkableN + '</b><span>' + (dueN ? ('폐기 대기 ' + dueN + '개') : (allChecked ? '모두 확인했어요' : '안 누른 항목 한 번에 확인')) + '</span></div>' +
      '<button class="act checkall' + (allChecked ? ' on' : '') + '" type="button" data-action="checkAllFridge"><svg class="ic"><use href="#i-check"/></svg>오늘 전체 확인 완료</button>' +
    '</div>';

    return '' +
    '<div class="ptitle"><h1>냉장고 기한 관리</h1><p>품목 칩 한 번 + 등록 한 번 · 타이핑 없이 2탭 등록</p></div>' +
    '<section class="card form">' +
      '<div class="cardhead"><span class="ctag">입고 등록</span><span class="ctime">오늘 ' + md(t) + ' (' + WD[parseYmd(t).getDay()] + ')</span></div>' +
      '<div class="fq">' +
        '<div class="fq-head"><b>자주 쓰는 품목</b><span>누르면 기한까지 자동 선택</span></div>' +
        '<div class="fchips">' + chips + '</div>' +
      '</div>' +
      '<div class="fq">' +
        '<div class="fq-head"><b>유통기한 빠른 선택</b><span>오늘 기준</span></div>' +
        '<div class="qexps">' + quicks + '</div>' +
      '</div>' +
      '<div class="pickbar' + (picked ? '' : ' empty') + '">' + pickedHtml + '</div>' +
      up +
      '<p class="up-cap">' + (draft.photo ? '사진 첨부됨 · [입고 등록]을 누르면 함께 저장돼요' : '사진을 찍어 두면 입고일이 자동으로 입력돼요') + '</p>' +
      upLinks +
      '<div class="sun">' +
        '<span class="sun-ic"><svg class="ic"><use href="#i-moon"/></svg></span>' +
        '<div class="sun-tx"><b>일요일 알림 OFF</b><span>' + (state.sundayMute ? '월~토요일만 알림 · 일요일은 무음' : '일요일에도 알림 · 매일 알림') + '</span></div>' +
        '<button class="switch' + (state.sundayMute ? ' on' : '') + '" type="button" role="switch" aria-checked="' + (state.sundayMute ? 'true' : 'false') + '" aria-label="일요일 알림 OFF" data-action="sunMute"><i></i></button>' +
      '</div>' +
      '<button class="primary" type="button" data-action="addFridge"><svg class="ic"><use href="#i-check"/></svg>입고 등록</button>' +
      '<p class="under">' + (picked ? ('[' + esc(picked) + '] ' + esc(sumDue) + ' · [입고 등록] 1탭으로 끝') : '품목 칩을 누르거나 [직접 입력]에서 직접 적어 주세요') + '</p>' +
      '<div class="direct">' +
        '<button class="dirtog" type="button" data-action="toggleDirect" aria-expanded="' + (directOpen ? 'true' : 'false') + '" aria-controls="dirBody">' +
          '<svg class="ic"><use href="#i-chev"/></svg><b>직접 입력</b><span>품명 · 달력 날짜 · 반찬 주기</span>' +
        '</button>' +
        '<div class="dirbody" id="dirBody"' + (directOpen ? '' : ' hidden') + '>' + directBody + '</div>' +
      '</div>' +
    '</section>' +
    '<div class="sec"><h2>보관 현황</h2><span class="hint">총 ' + sum.total + '개 · 만기 임박 ' + sum.dueSoon + '개</span></div>' +
    '<section class="card stock">' + (list.length ? stockTop : '') + rows + '</section>' +
    '<p class="alim-note"><svg class="ic"><use href="#i-moon"/></svg>' + esc(alimNote()) + '</p>';
  }

  function tplAdmin() {
    var s = callStats(), sum = fridgeSummary();
    var checked = state.rules.checks.filter(Boolean).length;
    var rulePct = Math.round(checked / 5 * 100);
    var confirmedToday = state.rules.confirmedAt && state.rules.confirmedAt.slice(0, 10) === todayYmd();
    var sunToday = new Date().getDay() === 0;

    var kpi1Sub = state.dinner ? ('119 회식 · 종료 ' + state.dinner.end) : '등록된 회식 없음';
    var kpi2Sub = 'D-Day ' + sum.dday + ' · D-1 ' + sum.d1 + (sum.cycleDue ? ' · 주기 ' + sum.cycleDue : '');
    var kpi3Sub = checked + ' / 5 항목 확인' + (confirmedToday ? ' · ' + state.rules.confirmedAt.slice(11, 16) + ' 완료' : '');
    var kpi4Sub = sunToday
      ? (state.sundayMute ? '오늘은 일요일 · 알림 무음' : '오늘은 일요일 · 알림 발송')
      : (state.sundayMute ? '일요일만 알림 OFF · 월~토 정상' : '일요일에도 알림 · 매일 정상');

    var msgs = notices().map(function (n, i) {
      return '<div class="msg"><div class="mh"><b>' + esc(n.title) + '</b><button class="copybtn" type="button" data-action="copyNotice" data-k="' + i + '"><svg class="ic"><use href="#i-copy"/></svg>복사</button></div><p>' + n.html + '</p></div>';
    }).join('');

    var aliasRows = state.staff.map(function (st, i) {
      return '<div class="arow"><span class="aidx">' + (i + 1) + '</span><input type="text" maxlength="20" value="' + esc(st.name) + '" data-alias="' + i + '" aria-label="명단 ' + (i + 1) + ' 이름"><button class="xdel" type="button" data-action="delAlias" data-i="' + i + '" aria-label="' + esc(st.name) + ' 삭제"><svg class="ic"><use href="#i-close"/></svg></button></div>';
    }).join('');

    return '' +
    '<div class="ptitle"><h1>관리자 대시보드</h1><p>오늘 요약을 한눈에 보고, 카톡 공지 문구는 1초 만에 복사</p></div>' +
    '<section class="card qk">' +
      '<div class="cardhead"><span class="ctag">빠른 실행</span><span class="ctime">관리자 1탭 단축</span></div>' +
      '<div class="quick3">' +
        '<button class="qa" type="button" data-action="quickDinner" data-k="0"><span class="qa-ic"><svg class="ic"><use href="#i-plus"/></svg></span><b>오늘 회식 열기</b><span>19:00~21:00</span></button>' +
        '<button class="qa" type="button" data-action="checkAllFridge"><span class="qa-ic"><svg class="ic"><use href="#i-check"/></svg></span><b>냉장고 전체 확인</b><span>오늘 확인 일괄</span></button>' +
        '<button class="qa" type="button" data-action="copyAllNotices"><span class="qa-ic"><svg class="ic"><use href="#i-copy"/></svg></span><b>공지 전체 복사</b><span>카톡 공지 3종</span></button>' +
      '</div>' +
      (state.dinner
        ? '<div class="qk-act"><button class="editbtn danger din-reset" type="button" data-action="resetDinner"><svg class="ic"><use href="#i-close"/></svg>회식 종료 / 초기화</button><span class="qk-note">' + (state.dinner.date === todayYmd() ? '오늘 회식 닫기 · 미귀가 0명' : '등록된 회식 닫기 · 도착 기록 비움') + '</span></div>'
        : '') +
    '</section>' +
    '<section class="card kpi">' +
      '<div class="k"><span class="kl"><i class="dot warn"></i>미귀가 인원</span><b class="' + (s.miss.length ? 'warnv' : '') + '">' + s.miss.length + '<small>명</small></b><span class="ks">' + esc(kpi1Sub) + '</span></div>' +
      '<div class="k"><span class="kl">냉장고 만기 임박</span><b>' + sum.dueSoon + '<small>건</small></b><span class="ks">' + esc(kpi2Sub) + '</span></div>' +
      '<div class="k"><span class="kl">안전수칙 확인율</span><b>' + rulePct + '<small>%</small></b><span class="ks">' + esc(kpi3Sub) + '</span></div>' +
      '<div class="k"><span class="kl"><svg class="ic mini"><use href="#i-moon"/></svg>일요일 무음 상태</span><b class="word">' + (state.sundayMute ? 'ON' : 'OFF') + '</b><span class="ks">' + esc(kpi4Sub) + '</span></div>' +
    '</section>' +
    '<div class="sec"><h2>원클릭 카톡 공지 문구</h2><span class="hint">복사해서 바로 붙여넣기</span></div>' +
    '<section class="card msgs">' + msgs + '</section>' +
    '<div class="sec"><h2>직원 별칭 관리</h2><span class="hint">직원 화면 · 집계에 바로 반영</span></div>' +
    '<section class="card aliases">' + aliasRows +
      '<div class="aadd"><input id="aliasNew" type="text" maxlength="20" placeholder="새 이름 (예: 홍길동)" value="' + esc(aliasNewVal) + '" autocomplete="off" aria-label="새 이름"><button class="act" type="button" data-action="addAlias"><svg class="ic" style="width:13px;height:13px;stroke-width:2.2"><use href="#i-plus"/></svg>추가</button></div>' +
      '<div class="alias-foot"><button class="linkbtn" type="button" data-action="openRoster" id="adminRosterBtn"><svg class="ic"><use href="#i-pencil"/></svg>명단 편집</button><button class="linkbtn" type="button" data-action="resetAliases"><svg class="ic"><use href="#i-refresh"/></svg>기본 예시 10명으로</button></div>' +
    '</section>' +
    '<div class="sec"><h2>백업 · 초기화</h2><span class="hint">이 기기 localStorage에 저장돼요</span></div>' +
    '<section class="card backup">' +
      '<div class="bk-row"><div><b>JSON 내보내기</b><span>모든 기록을 파일 하나로 백업</span></div><button class="act" type="button" data-action="export"><svg class="ic"><use href="#i-download"/></svg>내보내기</button></div>' +
      '<div class="bk-row"><div><b>JSON 불러오기</b><span>백업 파일에서 복원</span></div><button class="act" type="button" data-action="import"><svg class="ic"><use href="#i-upload"/></svg>불러오기</button></div>' +
      '<div class="bk-row"><div><b>초기화</b><span>샘플 데이터 복원 · 오늘 회식·도착 기록 비움</span></div><button class="act' + (resetArmed ? ' armed' : '') + '" type="button" data-action="reset" id="resetBtn">' + (resetArmed ? '한 번 더 누르면 초기화' : '초기화') + '</button></div>' +
    '</section>';
  }

  function updateHeaderDate() {
    var d = new Date();
    var el = document.getElementById('tbDate');
    if (el) el.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WD[d.getDay()];
  }

  function renderAll() {
    document.getElementById('pane-rules').innerHTML = tplRules();
    document.getElementById('pane-call').innerHTML = tplCall();
    document.getElementById('pane-fridge').innerHTML = tplFridge();
    document.getElementById('pane-admin').innerHTML = tplAdmin();
    document.querySelectorAll('.tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === activeTab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['rules', 'call', 'fridge', 'admin'].forEach(function (k) {
      document.getElementById('pane-' + k).hidden = (k !== activeTab);
    });
    updateHeaderDate();
    tick(true);
    restartCvTimer();
  }

  function tick(force) {
    var now = new Date();
    if (todayYmd() !== lastDay) {
      lastDay = todayYmd();
      if (!force) { renderAll(); return; }
    }
    var hint = document.getElementById('nowHint');
    if (hint) hint.textContent = nowHM() + ' 기준';

    var c = document.getElementById('c119');
    if (c && state.dinner) {
      var info = dinnerInfo();
      if (info.phase !== c.getAttribute('data-phase')) { renderAll(); return; }
      var elT = document.getElementById('cdTime');
      if (elT) {
        var total = info.en - info.st;
        var pct = total > 0 ? Math.max(0, Math.min(100, Math.round((now - info.st) / total * 100))) : 100;
        var elB = document.getElementById('cdBar'), elP = document.getElementById('cdPct'), elS = document.getElementById('cdSub');
        elT.textContent = fmtRemain(info.en - now);
        if (elB) elB.style.width = pct + '%';
        if (elP) elP.textContent = pct + '%';
        if (elS) elS.textContent = callSubText(info);
      }
      /* 119 종료 타이머 슬림 바 — 매초 카운트다운 */
      var tinfo = dinnerInfo(), ts = tmrStatus(tinfo);
      var tcd = document.getElementById('tmrCd');
      if (tcd) tcd.textContent = fmtHMS(tinfo.en - now);
      var tst = document.getElementById('tmrSt');
      if (tst) tst.textContent = ts.label;
      var tm = document.getElementById('tmr119');
      if (tm && tm.getAttribute('data-state') !== ts.key) tm.setAttribute('data-state', ts.key);
    }
  }

  /* ── 안내 토스트 ────────────────────────────────────── */
  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  /* ── 클립보드 복사 ──────────────────────────────────── */
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '0';
      ta.style.top = '0';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  function copyText(text, okMsg) {
    function done(ok) { showToast(ok ? (okMsg || '복사했어요 · 카톡에 붙여넣기') : '복사가 안 됐어요. 길게 눌러 직접 복사해 주세요.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  }

  /* ── 02 카톡 복붙 자동 체크 ────────────────────────────
     단톡방 메시지를 통째로 붙여넣으면 등록된 별칭 기준으로
     이름 + 귀가 키워드가 있는 줄을 찾아 귀가 완료로 분류합니다. */
  function hasHomeKw(s) {
    var t = String(s || '');
    for (var i = 0; i < HOME_KW.length; i++) if (t.indexOf(HOME_KW[i]) >= 0) return true;
    return false;
  }
  function matchStaff(text) {
    var t = String(text || '');
    var tn = t.replace(/\s+/g, '');
    var best = null, bestLen = 0;
    state.staff.forEach(function (st) {
      var n = st.name, nn = n.replace(/\s+/g, '');
      if (!nn) return;
      if ((t.indexOf(n) >= 0 || tn.indexOf(nn) >= 0) && n.length > bestLen) { best = st; bestLen = n.length; }
    });
    return best;
  }
  function parseKakaoTime(s) {
    var m = String(s || '').match(/(오전|오후)?\s*(\d{1,2}):(\d{2})/);
    if (!m) return '';
    var h = +m[2], mi = +m[3];
    if (m[1] === '오후' && h < 12) h += 12;
    if (m[1] === '오전' && h === 12) h = 0;
    if (h > 23 || mi > 59) return '';
    return pad(h) + ':' + pad(mi);
  }
  function parseKakao(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n');
    /* v2.6 — found는 이름이 아니라 명단 id 키로 모읍니다 (이름을 바꿔도 매칭 유지) */
    var found = {};
    var senderId = '', pendingTime = '';
    function mark(st, time) {
      if (!st || !st.id) return;
      if (!Object.prototype.hasOwnProperty.call(found, st.id)) found[st.id] = time || '';
      senderId = ''; pendingTime = '';
    }
    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i].replace(/\u00a0/g, ' ').trim();
      if (!raw) continue;
      if (/^\d{4}년\s*\d{1,2}월\s*\d{1,2}일/.test(raw)) continue;
      if (/^[-=]{3,}$/.test(raw)) continue;

      /* [이름] [오후 9:12] 메시지 */
      var mb = raw.match(/^\[([^\[\]]{1,24})\]\s*(?:\[?\s*((?:오전|오후)?\s*\d{1,2}:\d{2})\s*\]?)?\s*(.*)$/);
      if (mb) {
        var bst = matchStaff(mb[1]);
        if (bst) {
          var btime = parseKakaoTime(mb[2] || '');
          var bmsg = mb[3] || '';
          if (hasHomeKw(bmsg)) { mark(bst, btime || parseKakaoTime(bmsg)); continue; }
          senderId = bst.id; pendingTime = btime;
          continue;
        }
      }
      /* 이름 : 메시지 */
      var mc = raw.match(/^(.{1,24}?)\s*[:：]\s*(.*)$/);
      if (mc) {
        var cst = matchStaff(mc[1]);
        if (cst) {
          if (hasHomeKw(mc[2])) { mark(cst, parseKakaoTime(mc[2])); continue; }
          senderId = cst.id; pendingTime = parseKakaoTime(mc[2]);
          continue;
        }
      }
      /* 이름 오후 9:12 메시지 (대괄호 없이) */
      var mt = raw.match(/^(.{1,24}?)\s+((?:오전|오후)\s*\d{1,2}:\d{2}|\d{1,2}:\d{2})\s*(.*)$/);
      if (mt) {
        var tst = matchStaff(mt[1]);
        if (tst) {
          var ttime = parseKakaoTime(mt[2]);
          if (hasHomeKw(mt[3])) { mark(tst, parseKakaoTime(mt[3]) || ttime); continue; }
          senderId = tst.id; pendingTime = ttime;
          continue;
        }
      }
      /* 이름만 있는 줄 (카톡 복사: 이름 → 시간 → 메시지 3줄 형식) */
      var bare = matchStaff(raw);
      if (bare && raw.length <= bare.name.length + 2) {
        senderId = bare.id; pendingTime = '';
        continue;
      }
      /* 시간만 있는 줄 */
      if (/^(?:오전|오후)?\s*\d{1,2}:\d{2}$/.test(raw)) {
        if (senderId) pendingTime = parseKakaoTime(raw);
        continue;
      }
      /* 발신자 다음 메시지 줄 */
      if (senderId) {
        var other = matchStaff(raw);
        if (other && other.id !== senderId && hasHomeKw(raw)) { mark(other, parseKakaoTime(raw) || pendingTime); continue; }
        if (hasHomeKw(raw)) { mark({ id: senderId }, pendingTime || parseKakaoTime(raw)); continue; }
        if (other && other.id !== senderId) { senderId = other.id; pendingTime = ''; }
        continue;
      }
      /* 한 줄에 이름 + 키워드 */
      if (bare && hasHomeKw(raw)) mark(bare, parseKakaoTime(raw));
    }
    return found;
  }
  function openKakao() {
    kakaoPreview = null;
    var ta = document.getElementById('kakaoText');
    if (ta) ta.value = '';
    var res = document.getElementById('kkRes');
    if (res) { res.hidden = true; res.innerHTML = ''; }
    var ap = document.getElementById('kkApply');
    if (ap) ap.hidden = true;
    var m = document.getElementById('kakaoModal');
    if (!m) return;
    m.hidden = false;
    if (ta && ta.focus) { try { ta.focus(); } catch (e) {} }
  }
  function closeKakao() {
    var m = document.getElementById('kakaoModal');
    if (m) m.hidden = true;
    kakaoPreview = null;
  }
  function fillKakaoSample() {
    var s = state.staff;
    var arr = state.dinner ? arrivalsOf(state.dinner.date) : {};
    var miss = s.filter(function (x) { return !arr[x.id]; });
    var done = s.filter(function (x) { return !!arr[x.id]; });
    var now = new Date();
    var out = [now.getFullYear() + '년 ' + (now.getMonth() + 1) + '월 ' + now.getDate() + '일 ' + WD[now.getDay()] + '요일'];
    if (done.length) out.push('[' + done[0].name + '] [오후 8:52] 집 도착! 오늘 수고하셨어요');
    if (miss.length >= 2) out.push('[' + miss[1].name + '] [오후 8:40] 조금 있다 가요');
    var a = miss[0] || done[0] || s[0];
    if (a) out.push('[' + a.name + '] [오후 9:03] 도착완료');
    var ta = document.getElementById('kakaoText');
    if (ta) { ta.value = out.join('\n'); }
    var res = document.getElementById('kkRes');
    if (res) { res.hidden = true; res.innerHTML = ''; }
    var ap = document.getElementById('kkApply');
    if (ap) ap.hidden = true;
    kakaoPreview = null;
    showToast('예시 카톡을 넣었어요 · [자동 분석·체크]를 눌러 보세요');
  }
  function analyzeKakao() {
    var ta = document.getElementById('kakaoText');
    var txt = ta ? ta.value : '';
    if (!String(txt).trim()) { showToast('복사한 카톡 내용을 붙여넣어 주세요.'); return; }
    var found = parseKakao(txt);
    var hasDinner = !!state.dinner;
    var arr = hasDinner ? arrivalsOf(state.dinner.date) : {};
    var newly = [], already = [], missingAfter = [];
    state.staff.forEach(function (st) {
      if (Object.prototype.hasOwnProperty.call(found, st.id)) {
        if (arr[st.id]) already.push({ id: st.id, name: st.name, time: arr[st.id] });
        else newly.push({ id: st.id, name: st.name, time: found[st.id] || '' });
      } else if (!arr[st.id]) {
        missingAfter.push(st.name);
      }
    });
    kakaoPreview = { newly: newly, already: already, missingAfter: missingAfter, date: hasDinner ? state.dinner.date : '' };
    kakaoArmedAt = Date.now();
    renderKakaoPreview();
  }
  function renderKakaoPreview() {
    var box = document.getElementById('kkRes');
    var ap = document.getElementById('kkApply');
    if (!box || !ap) return;
    if (!kakaoPreview) { box.hidden = true; box.innerHTML = ''; ap.hidden = true; return; }
    var k = kakaoPreview;
    var h = '';
    if (!state.dinner) h += '<p class="kk-note">회식이 열려 있지 않아요. [오늘 회식 열기]로 회식을 연 뒤 [적용하기]를 눌러 주세요.</p>';
    h += '<div class="kk-stats">' +
      '<div class="kk-stat new"><span>체크될 인원</span><b>' + k.newly.length + '</b></div>' +
      '<div class="kk-stat"><span>이미 완료</span><b>' + k.already.length + '</b></div>' +
      '<div class="kk-stat' + (k.missingAfter.length ? ' warn' : '') + '"><span>미보고</span><b>' + k.missingAfter.length + '</b></div>' +
    '</div>';
    if (k.newly.length) {
      h += '<div><p class="kk-sub">새로 체크될 인원</p><div class="kk-list">' + k.newly.map(function (x) {
        return '<span class="kk-chip on">' + esc(x.name) + '<i>' + esc(x.time || '지금') + '</i></span>';
      }).join('') + '</div></div>';
    }
    if (k.already.length) {
      h += '<div><p class="kk-sub">이미 완료된 인원</p><div class="kk-list">' + k.already.map(function (x) {
        return '<span class="kk-chip">' + esc(x.name) + '<i>' + esc(x.time) + '</i></span>';
      }).join('') + '</div></div>';
    }
    if (k.missingAfter.length) {
      h += '<div><p class="kk-sub">반영 후 미보고</p><div class="kk-list">' + k.missingAfter.map(function (n) {
        return '<span class="kk-chip">' + esc(n) + '</span>';
      }).join('') + '</div></div>';
    }
    if (!k.newly.length && !k.already.length) {
      h += '<p class="kk-note">등록된 별칭과 일치하는 귀가 메시지를 찾지 못했어요. 이름 표기를 확인해 주세요.</p>';
    }
    box.innerHTML = h;
    box.hidden = false;
    ap.hidden = k.newly.length === 0;
    ap.innerHTML = '<svg class="ic"><use href="#i-check"/></svg>적용하기';
    if (k.newly.length && box.scrollIntoView) { try { box.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
  }
  function applyKakao() {
    if (!kakaoPreview) return;
    if (!state.dinner) { showToast('먼저 [오늘 회식 열기]로 회식을 열어 주세요.'); return; }
    var date = state.dinner.date;
    if (kakaoPreview.date !== date) { showToast('회식 일정이 바뀌었어요 · [자동 분석·체크]를 다시 눌러 주세요.'); return; }
    var arr = arrivalsOf(date);
    var n = 0;
    kakaoPreview.newly.forEach(function (x) {
      if (!arr[x.id]) { arr[x.id] = x.time || nowHM(); n++; }
    });
    state.arrivals[date] = arr;
    saveState();
    closeKakao();
    renderAll();
    showToast(n ? ('카톡 분석 결과 반영 · ' + n + '명 귀가 완료') : '새로 체크할 인원이 없어요');
  }

  /* ── 02 한 장 보고서 이미지(PNG · 1080px) ──────────── */
  function rrPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function reportFileTitle() {
    var d = state.dinner;
    return '119-귀가체크-보고-' + (d ? d.date : todayYmd()) + '.png';
  }
  function buildReportCanvas() {
    var d = state.dinner;
    if (!d) return null;
    var s = callStats();
    var W = 1080, PAD = 64, CW = W - PAD * 2;
    var rowH = 78, rowY0 = 498;
    var H = rowY0 + s.total * rowH + 46 + 64 + 40;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var F = 'Pretendard, "Noto Sans KR", sans-serif';
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0381FE'; c.fillRect(0, 0, W, 10);

    /* 헤더 */
    rrPath(c, PAD, 56, 96, 54, 15); c.fillStyle = '#E6F2FF'; c.fill();
    c.fillStyle = '#0466CC'; c.font = '800 30px ' + F; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('119', PAD + 48, 84);
    c.textAlign = 'left'; c.fillStyle = '#101826'; c.font = '800 48px ' + F;
    c.fillText('119 귀가 체크 보고', PAD + 118, 85);
    var dd = parseYmd(d.date);
    c.fillStyle = '#334153'; c.font = '600 27px ' + F;
    c.fillText(d.date.replace(/-/g, '. ') + ' (' + WD[dd.getDay()] + ')  ·  ' + d.start + '~' + d.end, PAD, 150);
    c.fillStyle = '#55647A'; c.font = '600 23px ' + F;
    c.fillText('1차에서 · 1가지 술로 · ' + d.end + ' 전 종료', PAD, 192);

    /* 요약 3칸 */
    var gap = 20, bw = (CW - gap * 2) / 3, by = 232, bh = 152;
    var boxes = [
      { label: '귀가 완료', val: s.done.length, unit: '명', bg: '#F1F7FF', fg: '#0466CC' },
      { label: '미보고', val: s.miss.length, unit: '명', bg: '#F3F6FA', fg: s.miss.length ? '#A85B00' : '#101826' },
      { label: '전체', val: s.total, unit: '명', bg: '#F3F6FA', fg: '#101826' }
    ];
    boxes.forEach(function (b, i) {
      var x = PAD + i * (bw + gap);
      rrPath(c, x, by, bw, bh, 24); c.fillStyle = b.bg; c.fill();
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      c.fillStyle = '#55647A'; c.font = '600 24px ' + F;
      c.fillText(b.label, x + 26, by + 48);
      c.fillStyle = b.fg; c.font = '800 62px ' + F;
      var num = String(b.val);
      c.fillText(num, x + 26, by + 122);
      var nw = c.measureText(num).width;
      c.fillStyle = '#55647A'; c.font = '600 26px ' + F;
      c.fillText(b.unit, x + 26 + nw + 8, by + 120);
    });

    /* 직원별 현황 */
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillStyle = '#101826'; c.font = '700 28px ' + F;
    c.fillText('직원별 현황', PAD, 446);
    c.textAlign = 'right'; c.fillStyle = '#55647A'; c.font = '600 22px ' + F;
    c.fillText('완료 ' + s.done.length + ' / ' + s.total, W - PAD, 446);
    c.textAlign = 'left';

    var rarr = arrivalsOf(d.date);
    state.staff.forEach(function (st, i) {
      var y = rowY0 + i * rowH;
      var done = !!rarr[st.id];
      var time = done ? rarr[st.id] : '';
      var name = st.name;
      /* 상태 원 */
      c.beginPath(); c.arc(PAD + 15, y + 38, 14, 0, Math.PI * 2);
      if (done) {
        c.fillStyle = '#0381FE'; c.fill();
        c.strokeStyle = '#FFFFFF'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(PAD + 8.5, y + 38.5); c.lineTo(PAD + 13.2, y + 43.2); c.lineTo(PAD + 21.5, y + 33.6); c.stroke();
      } else {
        c.strokeStyle = '#C2CCD9'; c.lineWidth = 2.6; c.stroke();
      }
      /* 이름 */
      c.fillStyle = '#101826'; c.font = '700 30px ' + F;
      c.fillText(name, PAD + 46, y + 48);
      /* 완료 시각 / 미보고 태그 */
      var tw = done ? 186 : 132, tx = W - PAD - tw, ty = y + 15, th = 46;
      rrPath(c, tx, ty, tw, th, 12);
      c.fillStyle = done ? '#E6F2FF' : '#F3F6FA'; c.fill();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = done ? '#0466CC' : '#A85B00'; c.font = '700 24px ' + F;
      c.fillText(done ? ('완료 · ' + time) : '미보고', tx + tw / 2, ty + th / 2 + 1);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      /* 구분선 */
      c.fillStyle = '#E8EDF3'; c.fillRect(PAD, y + rowH - 1, CW, 1.5);
    });

    /* 푸터 */
    var fy = rowY0 + s.total * rowH + 44;
    c.fillStyle = '#E8EDF3'; c.fillRect(PAD, fy, CW, 1.5);
    c.textAlign = 'center'; c.fillStyle = '#8B97A8'; c.font = '600 24px ' + F;
    c.fillText(REPORT_FOOTER, W / 2, fy + 54);
    c.textAlign = 'left';
    return cv;
  }
  function openReportModal(dataUrl) {
    var img = document.getElementById('rpImg');
    if (img) img.src = dataUrl;
    var m = document.getElementById('reportModal');
    if (!m) return;
    var sb = document.getElementById('rpShare');
    if (sb) sb.hidden = !(navigator.share && navigator.canShare);
    m.hidden = false;
  }
  function closeReport() {
    var m = document.getElementById('reportModal');
    if (m) m.hidden = true;
  }
  function triggerReportDownload() {
    if (!reportDataUrl) return;
    try {
      var a = document.createElement('a');
      a.href = reportDataUrl;
      a.download = reportFileNameTxt || reportFileTitle();
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {}
  }
  function saveReportImage() {
    if (!state.dinner) { showToast('먼저 [오늘 회식 열기]로 회식을 열어 주세요.'); return; }
    function go() {
      try {
        var cv = buildReportCanvas();
        if (!cv) { showToast('보고서를 만들 수 없어요.'); return; }
        reportDataUrl = cv.toDataURL('image/png');
        reportFileNameTxt = reportFileTitle();
        triggerReportDownload();
        openReportModal(reportDataUrl);
        showToast('보고서 이미지를 저장했어요 · PNG 1080px');
      } catch (err) {
        showToast('보고서 이미지를 만들지 못했어요.');
      }
    }
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('800 48px Pretendard'),
        document.fonts.load('700 30px Pretendard'),
        document.fonts.load('600 24px Pretendard')
      ]).then(go, go);
    } else go();
  }
  function shareReportImage() {
    if (!reportDataUrl) return;
    try {
      var b64 = reportDataUrl.split(',')[1] || '';
      var bin = atob(b64);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var file = new File([arr], reportFileNameTxt || reportFileTitle(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], title: '119 귀가 체크 보고' }).catch(function () {});
      } else {
        showToast('이 브라우저는 공유 시트가 없어요 · 이미지를 길게 눌러 저장해 주세요.');
      }
    } catch (e) {
      showToast('공유를 열지 못했어요 · 이미지를 길게 눌러 저장해 주세요.');
    }
  }

  /* ── 03 냉장고 입고 사진 크게 보기 ──────────────────── */
  function openFridgePhoto(id) {
    var it = null;
    state.fridge.forEach(function (x) { if (x.id === id) it = x; });
    if (!it || !it.photo) { showToast('사진이 있는 품목을 찾을 수 없어요.'); return; }
    fridgePhotoId = id;
    var inf = fridgeInfo(it);
    var img = document.getElementById('fpImg');
    if (img) img.src = it.photo;
    var nm = document.getElementById('fpName');
    if (nm) nm.textContent = it.name;
    var sub = document.getElementById('fpSub');
    if (sub) sub.textContent = (inf.kind === 'cycle' ? ('반찬 ' + it.cycle + '일 주기') : ('유통기한 ' + md(it.expiry))) + ' · ' + inf.label + ' · 입고 ' + md(it.added);
    var m = document.getElementById('fridgePhotoModal');
    if (m) m.hidden = false;
  }
  function closeFridgePhoto() {
    var m = document.getElementById('fridgePhotoModal');
    if (m) m.hidden = true;
    fridgePhotoId = '';
  }

  /* ── 회식 등록 모달 ─────────────────────────────────── */
  function openDinner() {
    var d = state.dinner || { date: todayYmd(), start: '19:00', end: '21:00' };
    document.getElementById('dmDate').value = d.date;
    document.getElementById('dmStart').value = d.start;
    document.getElementById('dmEnd').value = d.end;
    document.getElementById('dmEndTxt').textContent = d.end;
    document.getElementById('dmDelete').hidden = !state.dinner;
    document.getElementById('dmTitle').textContent = state.dinner ? '119 회식 수정' : '119 회식 등록';
    document.getElementById('dinnerModal').hidden = false;
  }
  function closeDinner() {
    var m = document.getElementById('dinnerModal');
    if (m) m.hidden = true;
  }
  function saveDinner() {
    var date = document.getElementById('dmDate').value;
    var start = document.getElementById('dmStart').value || '19:00';
    var end = document.getElementById('dmEnd').value || '21:00';
    if (!isYmd(date)) { showToast('회식 날짜를 골라 주세요.'); return; }
    if (!isHM(start) || !isHM(end)) { showToast('시작·종료 시각을 골라 주세요.'); return; }
    if (end <= start) { showToast('종료 시각은 시작 시각보다 늦어야 해요.'); return; }
    if (state.dinner && state.dinner.demo === true) delete state.arrivals[state.dinner.date];
    state.dinner = { date: date, start: start, end: end };
    saveState();
    closeDinner();
    renderAll();
    showToast('회식 일정을 저장했어요 · ' + dateDotW(date) + ' ' + start + '~' + end);
  }
  function deleteDinner() {
    if (state.dinner) delete state.arrivals[state.dinner.date];
    state.dinner = null;
    saveState();
    closeDinner();
    renderAll();
    showToast('회식 등록을 삭제했어요');
  }

  /* ── 사진 · 백업 ────────────────────────────────────── */
  function handlePhoto(input) {
    var file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { showToast('사진 파일만 올릴 수 있어요.'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        try {
          var MAX = 900;
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          var sc = Math.min(1, MAX / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
          var cv = document.createElement('canvas');
          cv.width = cw; cv.height = ch;
          var cx = cv.getContext('2d');
          cx.fillStyle = '#FFFFFF';
          cx.fillRect(0, 0, cw, ch);
          cx.drawImage(img, 0, 0, cw, ch);
          draft.photo = cv.toDataURL('image/jpeg', 0.68);
          renderAll();
          showToast('사진을 찍어 첨부했어요 · [입고 등록]을 누르면 함께 저장돼요');
        } catch (err) {
          showToast('사진을 처리하지 못했어요.');
        }
      };
      img.onerror = function () { showToast('사진을 읽지 못했어요.'); };
      img.src = reader.result;
    };
    reader.onerror = function () { showToast('사진을 읽지 못했어요.'); };
    reader.readAsDataURL(file);
  }

  /* ── 01 공식 안전 포스터/공지 보관함 ────────────────── */
  function openPoster(id) {
    var p = null;
    (state.posters || []).forEach(function (x) { if (x.id === id) p = x; });
    if (!p) { showToast('보관한 포스터를 찾을 수 없어요.'); return; }
    posterViewId = id;
    posterDelArmed = false;
    if (posterDelTimer) { clearTimeout(posterDelTimer); posterDelTimer = null; }
    var img = document.getElementById('pmImg');
    if (img) img.src = p.data;
    var meta = document.getElementById('pmMeta');
    if (meta) meta.textContent = md(p.added) + ' (' + WD[parseYmd(p.added).getDay()] + ') 보관 · 이 기기에만 저장';
    var del = document.getElementById('pmDelete');
    if (del) del.textContent = '보관함에서 삭제';
    var m = document.getElementById('posterModal');
    if (m) m.hidden = false;
  }
  function closePoster() {
    var m = document.getElementById('posterModal');
    if (m) m.hidden = true;
    posterViewId = '';
    posterDelArmed = false;
    if (posterDelTimer) { clearTimeout(posterDelTimer); posterDelTimer = null; }
    var del = document.getElementById('pmDelete');
    if (del) del.textContent = '보관함에서 삭제';
  }
  function deletePoster() {
    var del = document.getElementById('pmDelete');
    if (!posterViewId) return;
    if (!posterDelArmed) {
      posterDelArmed = true;
      if (del) del.textContent = '한 번 더 누르면 삭제';
      if (posterDelTimer) clearTimeout(posterDelTimer);
      posterDelTimer = setTimeout(function () {
        posterDelArmed = false;
        if (del) del.textContent = '보관함에서 삭제';
      }, 3200);
      return;
    }
    posterDelArmed = false;
    if (posterDelTimer) { clearTimeout(posterDelTimer); posterDelTimer = null; }
    var target = posterViewId;
    var before = state.posters.length;
    state.posters = state.posters.filter(function (x) { return x.id !== target; });
    saveState();
    closePoster();
    renderAll();
    if (state.posters.length < before) showToast('포스터를 보관함에서 삭제했어요');
  }
  function handlePoster(input) {
    var file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { showToast('사진 파일만 올릴 수 있어요.'); return; }
    if ((state.posters || []).length >= POSTER_MAX) {
      showToast('보관함은 최대 ' + POSTER_MAX + '장까지 저장할 수 있어요. 오래된 포스터를 먼저 삭제해 주세요.');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        try {
          var MAXD = 1200;
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          var sc = Math.min(1, MAXD / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
          var cv = document.createElement('canvas');
          cv.width = cw; cv.height = ch;
          var cx = cv.getContext('2d');
          cx.fillStyle = '#FFFFFF';
          cx.fillRect(0, 0, cw, ch);
          cx.drawImage(img, 0, 0, cw, ch);
          var data = cv.toDataURL('image/jpeg', 0.72);
          state.posters.unshift({ id: uid(), data: data, added: todayYmd() });
          if (!saveState()) { state.posters.shift(); return; }
          renderAll();
          showToast('안전 포스터를 보관함에 추가했어요 · 탭하면 크게 보기');
        } catch (err) {
          showToast('포스터를 처리하지 못했어요.');
        }
      };
      img.onerror = function () { showToast('포스터 이미지를 읽지 못했어요.'); };
      img.src = reader.result;
    };
    reader.onerror = function () { showToast('포스터 이미지를 읽지 못했어요.'); };
    reader.readAsDataURL(file);
  }

  function exportData() {
    var payload = { app: '안전수첩', ver: 2, exportedAt: new Date().toISOString(), theme: theme, state: state };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = '안전수첩-백업-' + todayYmd() + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      showToast('백업 파일을 내려받았어요');
    } catch (e) {
      showToast('내보내기에 실패했어요.');
    }
  }

  function handleImport(input) {
    var file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var p = JSON.parse(reader.result);
        var st = p && p.state ? p.state : p;
        if (!st || !Array.isArray(st.staff) || !Array.isArray(st.fridge)) throw new Error('bad');
        state = normalize(st);
        saveState();
        renderAll();
        showToast('백업을 불러왔어요');
      } catch (e) {
        showToast('백업 파일을 읽을 수 없어요. 안전수첩에서 내보낸 JSON인지 확인해 주세요.');
      }
    };
    reader.onerror = function () { showToast('파일을 읽지 못했어요.'); };
    reader.readAsText(file);
  }

  /* ── 02 119 명단 편집 모달 (v2.6) ──────────────────── */
  function rosterRowHtml(r, i) {
    return '<div class="rs-row" data-rid="' + esc(r.id) + '">' +
      '<span class="rs-idx">' + (i + 1) + '</span>' +
      '<input class="rs-in" type="text" maxlength="20" value="' + esc(r.name) + '" data-rsrow="' + i + '" placeholder="이름 (예: 홍길동)" autocomplete="off" aria-label="명단 ' + (i + 1) + ' 이름">' +
      '<button class="rs-del" type="button" data-action="rosterDelRow" data-i="' + i + '" aria-label="' + esc(r.name || ('명단 ' + (i + 1))) + ' 삭제"><svg class="ic"><use href="#i-close"/></svg></button>' +
    '</div>';
  }
  function paintRosterList() {
    if (!rosterDraft) return;
    var list = document.getElementById('rsList');
    if (list) {
      list.innerHTML = rosterDraft.rows.length
        ? rosterDraft.rows.map(rosterRowHtml).join('')
        : '<div class="rs-empty">명단이 비어 있어요 · [+ 인원 추가]로 이름을 넣어 주세요</div>';
    }
    var cnt = document.getElementById('rsCount');
    if (cnt) cnt.textContent = '현재 ' + rosterDraft.rows.length + '명';
    var bd = document.getElementById('rsBulkBody');
    var tg = document.getElementById('rsBulkTog');
    if (bd) bd.hidden = !rosterDraft.bulkOpen;
    if (tg) tg.setAttribute('aria-expanded', rosterDraft.bulkOpen ? 'true' : 'false');
    var sh = document.querySelector('#rosterModal .sheet');
    if (sh) sh.classList.toggle('bulk-open', !!rosterDraft.bulkOpen);
    updateRosterDupes();
  }
  function updateRosterDupes() {
    if (!rosterDraft) return;
    var list = document.getElementById('rsList');
    if (!list) return;
    var seen = {}, dupNames = {};
    rosterDraft.rows.forEach(function (r) {
      var k = normStaffName(r.name);
      var row = list.querySelector('.rs-row[data-rid="' + r.id + '"]');
      var dup = !!(k && seen[k]);
      if (dup) dupNames[k] = 1;
      seen[k] = seen[k] || r.id;
      if (row) row.classList.toggle('dup', dup);
    });
    var w = document.getElementById('rsWarn');
    if (w) {
      var n = Object.keys(dupNames).length;
      w.hidden = !n;
      w.textContent = n ? ('중복된 이름 ' + n + '개가 있어요 · 저장하면 하나만 남겨요') : '';
    }
  }
  function updateRosterBulkCount() {
    var ta = document.getElementById('rsBulkText');
    var c = document.getElementById('rsBulkCnt');
    if (!ta || !c) return;
    c.textContent = splitRosterNames(ta.value).length + '명 인식';
  }
  /* 카톡·엑셀에서 복사한 이름 나누기 — 줄바꿈·쉼표·공백.
     '엔지니어 A'처럼 기본/기존 이름과 똑같거나 '단어+1~2자 코드'인 조각은 이름 안의 공백으로 보고 통째로 둡니다. */
  function splitRosterNames(txt) {
    var out = [];
    if (!rosterDraft) return out;
    var keep = {};
    DEFAULT_STAFF.forEach(function (n) { keep[n] = 1; });
    rosterDraft.rows.forEach(function (r) { var k = normStaffName(r.name); if (k) keep[k] = 1; });
    String(txt || '').replace(/\r/g, '\n').replace(/\u00a0/g, ' ')
      .split(/[\n,，、;；\t]+/)
      .forEach(function (seg) {
        var s = seg.replace(/\s+/g, ' ').trim();
        if (!s) return;
        if (keep[s] || /^\S+\s+[A-Za-z0-9]{1,2}$/.test(s)) { out.push(s); return; }
        s.split(' ').forEach(function (t) { if (t) out.push(t); });
      });
    return out;
  }
  function openRoster() {
    rosterDraft = {
      rows: state.staff.map(function (x) { return { id: x.id, name: x.name }; }),
      bulkOpen: false
    };
    var ta = document.getElementById('rsBulkText');
    if (ta) ta.value = '';
    updateRosterBulkCount();
    paintRosterList();
    var m = document.getElementById('rosterModal');
    if (!m) return;
    m.hidden = false;
  }
  function closeRoster() {
    var m = document.getElementById('rosterModal');
    if (m) m.hidden = true;
    rosterDraft = null;
  }
  function rosterAddRow() {
    if (!rosterDraft) return;
    if (rosterDraft.rows.length >= ROSTER_MAX) { showToast('명단은 최대 ' + ROSTER_MAX + '명까지 넣을 수 있어요.'); return; }
    rosterDraft.rows.push({ id: sUid(), name: '' });
    paintRosterList();
    var list = document.getElementById('rsList');
    if (!list) return;
    var ins = list.querySelectorAll('.rs-in');
    var last = ins[ins.length - 1];
    if (last) {
      try { last.scrollIntoView({ block: 'nearest' }); } catch (e) {}
      last.focus();
    }
  }
  function rosterDelRow(i) {
    if (!rosterDraft || rosterDraft.rows[i] === undefined) return;
    rosterDraft.rows.splice(i, 1);
    paintRosterList();
  }
  function rosterBulkAdd() {
    if (!rosterDraft) return;
    var ta = document.getElementById('rsBulkText');
    var names = splitRosterNames(ta ? ta.value : '');
    if (!names.length) { showToast('붙여넣은 이름이 없어요.'); return; }
    var have = {};
    rosterDraft.rows.forEach(function (r) { var k = normStaffName(r.name); if (k) have[k] = 1; });
    var added = 0, skipped = 0;
    names.forEach(function (n) {
      var k = normStaffName(n);
      if (!k) return;
      if (have[k] || rosterDraft.rows.length >= ROSTER_MAX) { skipped++; return; }
      have[k] = 1;
      rosterDraft.rows.push({ id: sUid(), name: k });
      added++;
    });
    if (ta) ta.value = '';
    updateRosterBulkCount();
    paintRosterList();
    if (!added) { showToast(skipped ? ('이미 명단에 있는 이름이에요 · ' + skipped + '명 건너뜀') : '추가할 이름이 없어요.'); return; }
    showToast(added + '명 일괄 추가됨' + (skipped ? (' · 이미 있는 ' + skipped + '명 건너뜀') : '') + ' · [저장]을 눌러 반영');
  }
  function rosterBulkReplace() {
    if (!rosterDraft) return;
    var ta = document.getElementById('rsBulkText');
    var names = splitRosterNames(ta ? ta.value : '');
    if (!names.length) { showToast('붙여넣은 이름이 없어요.'); return; }
    var prev = {};
    rosterDraft.rows.forEach(function (r) { var k = normStaffName(r.name); if (k && prev[k] === undefined) prev[k] = r; });
    var seen = {}, rows = [], dup = 0;
    names.forEach(function (n) {
      var k = normStaffName(n);
      if (!k) return;
      if (seen[k] || rows.length >= ROSTER_MAX) { dup++; return; }
      seen[k] = 1;
      rows.push({ id: prev[k] ? prev[k].id : sUid(), name: k });
    });
    if (!rows.length) { showToast('교체할 이름이 없어요.'); return; }
    rosterDraft.rows = rows;
    if (ta) ta.value = '';
    updateRosterBulkCount();
    paintRosterList();
    showToast('명단을 ' + rows.length + '명으로 교체했어요' + (dup ? (' · 중복 ' + dup + '건 제외') : '') + ' · [저장]을 눌러 반영');
  }
  function rosterResetDefaults() {
    if (!rosterDraft) return;
    var prev = {};
    rosterDraft.rows.forEach(function (r) { var k = normStaffName(r.name); if (k && prev[k] === undefined) prev[k] = r; });
    rosterDraft.rows = DEFAULT_STAFF.map(function (n) {
      return { id: prev[n] ? prev[n].id : sUid(), name: n };
    });
    paintRosterList();
    showToast('기본 예시 10명으로 되돌렸어요 · [저장]을 눌러 반영');
  }
  function saveRoster() {
    if (!rosterDraft) return;
    var seen = {}, rows = [], dupNames = {}, removedEmpty = 0, dupCount = 0;
    rosterDraft.rows.forEach(function (r) {
      var k = normStaffName(r.name);
      if (!k) { removedEmpty++; return; }
      if (seen[k]) { dupNames[k] = 1; dupCount++; return; }
      seen[k] = 1;
      rows.push({ id: r.id || sUid(), name: k });
    });
    if (!rows.length) { showToast('이름을 1명 이상 남겨 주세요.'); return; }
    state.staff = rows;
    if (!staffById(state.who)) state.who = rows[0].id;
    pruneArrivals();
    saveState();
    closeRoster();
    renderAll();
    var msg = '명단 저장 완료 · ' + rows.length + '명';
    if (dupCount) msg += ' · 중복 이름 ' + Object.keys(dupNames).length + '개는 하나로 합쳤어요';
    else if (removedEmpty) msg += ' · 빈 이름 ' + removedEmpty + '개 정리';
    showToast(msg);
  }

  /* ── 별칭 ───────────────────────────────────────────── */
  function renameAlias(i, val) {
    var st = state.staff[i];
    if (!st) return;
    var name = normStaffName(val);
    if (!name) { showToast('이름은 비울 수 없어요.'); renderAll(); return; }
    if (name === st.name) return;
    for (var k = 0; k < state.staff.length; k++) {
      if (k !== i && state.staff[k].name === name) { showToast('이미 있는 이름이에요.'); renderAll(); return; }
    }
    var old = st.name;
    st.name = name; /* id는 그대로 — 오늘의 귀가 완료/미보고 상태 유지 */
    saveState();
    renderAll();
    showToast(old + ' → ' + name + ' 변경했어요');
  }

  /* ── 동작 ───────────────────────────────────────────── */
  function setTab(k) {
    if (activeTab === k) return;
    activeTab = k;
    renderAll();
    window.scrollTo(0, 0);
  }

  function doAction(action, el) {
    var i;
    switch (action) {
      case 'rule':
        i = +el.getAttribute('data-i');
        state.rules.checks[i] = !state.rules.checks[i];
        state.rules.confirmedAt = '';
        saveState();
        renderAll();
        break;
      case 'ruleDone': {
        var n = state.rules.checks.filter(Boolean).length;
        if (n < 5) { showToast('아직 ' + (5 - n) + '개 항목이 남았어요. 모두 확인한 뒤 눌러 주세요.'); return; }
        state.rules.confirmedAt = todayYmd() + 'T' + nowHM();
        saveState();
        renderAll();
        showToast('안전수칙 확인 완료 · ' + nowHM() + ' 저장');
        break;
      }
      case 'ruleAll': {
        var before = state.rules.checks.filter(Boolean).length;
        if (before >= 5) { showToast('이미 5개 항목을 모두 체크했어요'); return; }
        state.rules.checks = [true, true, true, true, true];
        state.rules.confirmedAt = '';
        saveState();
        renderAll();
        showToast('한파 체크리스트 5개 항목 전체 체크 · [안전수칙 확인 완료]로 저장');
        break;
      }
      case 'openDinner': openDinner(); break;
      case 'closeDinner': closeDinner(); break;
      case 'saveDinner': saveDinner(); break;
      case 'deleteDinner': deleteDinner(); break;
      case 'arrive': {
        if (!state.dinner) { showToast('먼저 회식 등록을 해 주세요.'); return; }
        var date = state.dinner.date;
        var arr = arrivalsOf(date);
        var who = state.who;
        var whoNm = staffName(who);
        if (arr[who]) { showToast(whoNm + ' 님은 이미 도착 보고를 했어요 · ' + arr[who]); return; }
        arr[who] = nowHM();
        state.arrivals[date] = arr;
        saveState();
        renderAll();
        showToast(whoNm + ' 도착 보고 완료 · ' + arr[who]);
        break;
      }
      case 'undoArrive': {
        if (!state.dinner) return;
        var d0 = state.dinner.date;
        var a0 = arrivalsOf(d0);
        if (!a0[state.who]) return;
        delete a0[state.who];
        saveState();
        renderAll();
        showToast(staffName(state.who) + ' 도착 보고를 취소했어요');
        break;
      }
      case 'openRoster': openRoster(); break;
      case 'closeRoster': closeRoster(); break;
      case 'rosterAddRow': rosterAddRow(); break;
      case 'rosterDelRow': rosterDelRow(+el.getAttribute('data-i')); break;
      case 'toggleRosterBulk': {
        if (!rosterDraft) return;
        rosterDraft.bulkOpen = !rosterDraft.bulkOpen;
        paintRosterList();
        if (rosterDraft.bulkOpen) {
          var rsTa = document.getElementById('rsBulkText');
          if (rsTa && rsTa.focus) { try { rsTa.focus(); } catch (e) {} }
        }
        break;
      }
      case 'rosterBulkAdd': rosterBulkAdd(); break;
      case 'rosterBulkReplace': rosterBulkReplace(); break;
      case 'rosterResetDefault': rosterResetDefaults(); break;
      case 'saveRoster': saveRoster(); break;
      case 'toggleOnlyMiss':
        onlyMissing = !onlyMissing;
        renderAll();
        break;
      case 'copyRemind': {
        var t = remindText();
        copyText(t, '리마인드 문구를 복사했어요 · 카톡에 붙여넣기');
        break;
      }
      case 'cycle': {
        var d = +el.getAttribute('data-d');
        draft.cycle = (draft.cycle === d) ? 0 : d;
        renderAll();
        break;
      }
      case 'toggleDirect':
        directOpen = !directOpen;
        renderAll();
        break;
      case 'fridgePreset': {
        var pi = +el.getAttribute('data-i');
        var pr = FRIDGE_PRESETS[pi];
        if (!pr) return;
        draft.name = pr.name;
        if (pr.mode === 'cycle') {
          draft.cycle = pr.cycle;
        } else {
          draft.cycle = 0;
          draft.expiry = addDays(todayYmd(), pr.days);
        }
        if (pr.direct) directOpen = true;
        renderAll();
        if (pr.direct) {
          var fn0 = document.getElementById('fName');
          if (fn0) { fn0.focus(); if (fn0.select) fn0.select(); }
        }
        showToast(pr.name + ' 선택 · ' + (pr.mode === 'cycle' ? (pr.cycle + '일 주기') : ('+' + pr.days + '일')) + ' 자동 입력');
        break;
      }
      case 'expQuick': {
        var qd = +el.getAttribute('data-d');
        if (EXP_QUICK.indexOf(qd) < 0) return;
        draft.cycle = 0;
        draft.expiry = addDays(todayYmd(), qd);
        renderAll();
        showToast('유통기한 +' + qd + '일 · ' + md(draft.expiry) + '까지');
        break;
      }
      case 'checkAllFridge': {
        var dt = todayYmd(), cntF = 0, dueF = 0;
        state.fridge.forEach(function (it) {
          var inf = fridgeInfo(it);
          if (inf.left > 0) { if (it.checkedAt !== dt) { it.checkedAt = dt; cntF++; } }
          else dueF++;
        });
        if (!cntF) {
          showToast(state.fridge.length ? (dueF ? ('새로 확인할 품목은 없어요 · 폐기 대기 ' + dueF + '개') : '오늘 확인할 품목이 없어요') : '보관 중인 품목이 없어요.');
          return;
        }
        saveState();
        renderAll();
        showToast('오늘 확인 완료 · ' + cntF + '개 품목' + (dueF ? (' · 폐기 대기 ' + dueF + '개') : ''));
        break;
      }
      case 'quickDinner': {
        var qk = +el.getAttribute('data-k');
        var qp = DINNER_PRESETS[qk];
        if (!qp) return;
        var qt = todayYmd();
        var sameOpen = !!(state.dinner && state.dinner.date === qt && state.dinner.start === qp.start && state.dinner.end === qp.end);
        var isDemo = !!(state.dinner && state.dinner.demo === true);
        /* 이미 사용자가 직접 연 오늘 회식이면 막지 않고 02 119 체크 탭으로 이동 */
        if (sameOpen && !isDemo) {
          setTab('call');
          showToast('열려 있는 오늘 119 회식으로 이동했어요');
          break;
        }
        /* 예시(데모) 회식이면 예시 도착 기록을 비우고 오늘 날짜 새 회식으로 전환 */
        if (isDemo) delete state.arrivals[state.dinner.date];
        state.dinner = { date: qt, start: qp.start, end: qp.end };
        saveState();
        renderAll();
        showToast(isDemo ? ('예시를 지우고 오늘 119 회식 열기 · ' + qp.start + '~' + qp.end) : ('오늘 119 회식 열기 · ' + qp.start + '~' + qp.end));
        break;
      }
      case 'resetDinner': {
        if (!state.dinner) { showToast('열려 있는 회식이 없어요'); return; }
        var rdd = state.dinner.date;
        var rdemo = state.dinner.demo === true;
        delete state.arrivals[rdd];
        state.dinner = null;
        saveState();
        renderAll();
        showToast(rdemo ? '예시 회식 정리 완료 · 미귀가 0명' : '오늘 119 회식 종료 · 미귀가 0명');
        break;
      }
      case 'allArrive': {
        if (!state.dinner) { showToast('먼저 [오늘 회식 열기]로 회식을 열어 주세요.'); return; }
        var ad = state.dinner.date;
        var aa = state.arrivals[ad] || {};
        var atm = nowHM(), ac = 0;
        state.staff.forEach(function (st) { if (!aa[st.id]) { aa[st.id] = atm; ac++; } });
        state.arrivals[ad] = aa;
        if (!ac) { showToast('이미 전원 귀가 처리됐어요'); return; }
        saveState();
        renderAll();
        showToast('전원 귀가 처리 완료 · ' + ac + '명');
        break;
      }
      case 'copy119Start':
        copyText(notice119Start(), '119 시작 공지를 복사했어요 · 카톡에 붙여넣기');
        break;
      case 'openKakao': openKakao(); break;
      case 'closeKakao': closeKakao(); break;
      case 'fillKakaoSample': fillKakaoSample(); break;
      case 'analyzeKakao': analyzeKakao(); break;
      case 'applyKakao': applyKakao(); break;
      case 'saveReport': saveReportImage(); break;
      case 'closeReport': closeReport(); break;
      case 'downloadReport': triggerReportDownload(); showToast('보고서 PNG를 다시 저장했어요'); break;
      case 'shareReport': shareReportImage(); break;
      case 'openFridgePhoto': openFridgePhoto(el.getAttribute('data-id')); break;
      case 'closeFridgePhoto': closeFridgePhoto(); break;
      case 'clearDraftPhoto':
        draft.photo = '';
        renderAll();
        showToast('첨부한 사진을 뺐어요');
        break;
      case 'copyAllNotices': {
        var allN = notices().map(function (n) { return '[' + n.title + ']\n' + n.text; }).join('\n\n');
        copyText(allN, '공지 3종을 복사했어요 · 카톡에 붙여넣기');
        break;
      }
      case 'openPoster': openPoster(el.getAttribute('data-id')); break;
      case 'closePoster': closePoster(); break;
      case 'deletePoster': deletePoster(); break;
      case 'cvNext':
        if (Date.now() - cvSwipedAt < 400) break;
        cvGoTo(cvIdx + 1, true);
        break;
      case 'cvGo':
        if (Date.now() - cvSwipedAt < 400) break;
        cvGoTo(+el.getAttribute('data-i'), true);
        break;
      case 'openCoreValues': openCoreValues(); break;
      case 'closeCoreValues': closeCoreValues(); break;
      case 'sunMute':
        state.sundayMute = !state.sundayMute;
        saveState();
        renderAll();
        showToast(state.sundayMute ? '일요일 알림 OFF · 일요일은 무음' : '일요일 알림 OFF 해제 · 매일 알림');
        break;
      case 'addFridge': {
        var name = String(draft.name || '').trim();
        if (!name) {
          directOpen = true;
          renderAll();
          showToast('품목을 고르거나 [직접 입력]에서 적어 주세요.');
          var fn = document.getElementById('fName');
          if (fn) fn.focus();
          return;
        }
        var tt = todayYmd();
        var item;
        if (draft.cycle) {
          item = { id: uid(), name: name, photo: draft.photo || '', added: tt, mode: 'cycle', expiry: '', cycle: draft.cycle, checkedAt: '' };
        } else {
          if (!isYmd(draft.expiry)) {
            directOpen = true;
            renderAll();
            showToast('유통기한을 골라 주세요 · [직접 입력]의 달력에서 선택해요.');
            return;
          }
          item = { id: uid(), name: name, photo: draft.photo || '', added: tt, mode: 'expiry', expiry: draft.expiry, cycle: 0, checkedAt: '' };
        }
        state.fridge.unshift(item);
        if (!saveState()) { state.fridge.shift(); return; }
        draft = { name: '', photo: '', expiry: addDays(tt, 7), cycle: 0 };
        renderAll();
        showToast(name + ' 입고 등록 완료' + (item.photo ? ' · 사진 저장됨' : ''));
        break;
      }
      case 'checkFridge': {
        var idc = el.getAttribute('data-id');
        var itc = state.fridge.filter(function (x) { return x.id === idc; })[0];
        if (!itc) return;
        var wasChecked = itc.checkedAt === todayYmd();
        itc.checkedAt = wasChecked ? '' : todayYmd();
        saveState();
        renderAll();
        showToast(itc.name + (wasChecked ? ' 확인 해제' : ' 오늘 확인 완료'));
        break;
      }
      case 'disposeFridge': {
        var idd = el.getAttribute('data-id');
        var idxd = -1;
        for (var k = 0; k < state.fridge.length; k++) if (state.fridge[k].id === idd) { idxd = k; break; }
        if (idxd < 0) return;
        var nmd = state.fridge[idxd].name;
        state.fridge.splice(idxd, 1);
        saveState();
        renderAll();
        showToast(nmd + ' 폐기 완료 · 목록에서 뺐어요');
        break;
      }
      case 'delFridge': {
        var iddel = el.getAttribute('data-id');
        var idxdel = -1;
        for (var k2 = 0; k2 < state.fridge.length; k2++) if (state.fridge[k2].id === iddel) { idxdel = k2; break; }
        if (idxdel < 0) return;
        var nmdel = state.fridge[idxdel].name;
        state.fridge.splice(idxdel, 1);
        saveState();
        renderAll();
        showToast(nmdel + ' 삭제했어요');
        break;
      }
      case 'copyNotice': {
        var idx = +el.getAttribute('data-k');
        var ntc = notices()[idx];
        if (ntc) copyText(ntc.text, ntc.title + ' 문구를 복사했어요 · 카톡에 붙여넣기');
        break;
      }
      case 'addAlias': {
        var v = String(aliasNewVal || '').trim();
        if (!v) {
          var ai = document.getElementById('aliasNew');
          if (ai) v = String(ai.value || '').trim();
        }
        v = normStaffName(v);
        if (!v) { showToast('추가할 이름을 입력해 주세요.'); return; }
        if (state.staff.some(function (x) { return x.name === v; })) { showToast('이미 있는 이름이에요.'); return; }
        if (state.staff.length >= ROSTER_MAX) { showToast('명단은 최대 ' + ROSTER_MAX + '명까지 넣을 수 있어요.'); return; }
        state.staff.push({ id: sUid(), name: v });
        aliasNewVal = '';
        saveState();
        renderAll();
        showToast('명단에 추가했어요 · ' + v);
        break;
      }
      case 'delAlias': {
        i = +el.getAttribute('data-i');
        if (state.staff.length <= 1) { showToast('최소 1명의 이름은 남겨야 해요.'); return; }
        var stDel = state.staff[i];
        if (stDel === undefined) return;
        state.staff.splice(i, 1);
        if (state.who === stDel.id) state.who = state.staff[0].id;
        pruneArrivals();
        saveState();
        renderAll();
        showToast(stDel.name + ' 삭제했어요');
        break;
      }
      case 'resetAliases':
        state.staff = staffWithIds(DEFAULT_STAFF, state.staff);
        if (!staffById(state.who)) state.who = state.staff[0].id;
        pruneArrivals();
        saveState();
        renderAll();
        showToast('기본 예시 명단 10명으로 되돌렸어요');
        break;
      case 'export': exportData(); break;
      case 'import': document.getElementById('jsonFile').click(); break;
      case 'reset': {
        if (!resetArmed) {
          resetArmed = true;
          renderAll();
          showToast('한 번 더 누르면 초기화돼요 · 샘플 데이터로 복원');
          if (resetTimer) clearTimeout(resetTimer);
          resetTimer = setTimeout(function () {
            resetArmed = false;
            if (activeTab === 'admin') renderAll();
          }, 4000);
          return;
        }
        resetArmed = false;
        if (resetTimer) clearTimeout(resetTimer);
        state = seedState();
        draft = { name: '', photo: '', expiry: addDays(todayYmd(), 7), cycle: 0 };
        onlyMissing = false;
        aliasNewVal = '';
        saveState();
        renderAll();
        showToast('샘플 데이터로 초기화했어요');
        break;
      }
      default:
        break;
    }
  }

  /* ── 이벤트 ─────────────────────────────────────────── */
  function bind() {
    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      var tabBtn = target.closest('.tab[data-tab]');
      if (tabBtn) { setTab(tabBtn.getAttribute('data-tab')); return; }
      var el = target.closest('[data-action]');
      if (el) doAction(el.getAttribute('data-action'), el);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeDinner(); closePoster(); closeCoreValues(); closeKakao(); closeReport(); closeFridgePhoto(); closeRoster(); return; }
      var target = e.target;
      if ((e.key === 'Enter' || e.key === ' ') && target && target.getAttribute && target.getAttribute('role') === 'checkbox') {
        e.preventDefault();
        doAction(target.getAttribute('data-action'), target);
      }
    });

    /* 핵심가치 롤링 — 마우스 올리면 멈춤, 키보드 포커스면 멈춤, 좌우 스와이프 전환 */
    document.addEventListener('mouseover', function (e) {
      if (cvHover) return;
      if (e.target && e.target.closest && e.target.closest('#cvCard')) { cvHover = true; stopCvTimer(); }
    });
    document.addEventListener('mouseout', function (e) {
      if (!cvHover) return;
      var c = e.target && e.target.closest && e.target.closest('#cvCard');
      if (!c) return;
      var to = e.relatedTarget;
      if (to && c.contains(to)) return;
      cvHover = false;
      restartCvTimer();
    });
    document.addEventListener('focusin', function (e) {
      if (!e.target || !e.target.closest || !e.target.closest('#cvCard')) return;
      var fv = false;
      try { fv = !!(e.target.matches && e.target.matches(':focus-visible')); } catch (err) { fv = false; }
      if (fv) { cvFocusIn = true; stopCvTimer(); }
    });
    document.addEventListener('focusout', function (e) {
      if (!cvFocusIn) return;
      if (e.target && e.target.closest && e.target.closest('#cvCard')) { cvFocusIn = false; restartCvTimer(); }
    });
    document.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.closest && e.target.closest('#cvCard')) cvDown = { x: e.clientX, y: e.clientY };
      else cvDown = null;
    });
    document.addEventListener('pointerup', function (e) {
      if (!cvDown) return;
      var dx = e.clientX - cvDown.x, dy = e.clientY - cvDown.y;
      cvDown = null;
      if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        cvSwipedAt = Date.now();
        cvGoTo(cvIdx + (dx < 0 ? 1 : -1), true);
      }
    });
    document.addEventListener('pointercancel', function () { cvDown = null; });

    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t) return;
      if (t.id === 'fName') { draft.name = t.value; syncPick(); }
      else if (t.id === 'fExp') { draft.expiry = t.value; syncPick(); }
      else if (t.id === 'aliasNew') aliasNewVal = t.value;
      else if (t.id === 'rsBulkText') updateRosterBulkCount();
      else if (t.getAttribute && t.getAttribute('data-rsrow') !== null) {
        var rsi = +t.getAttribute('data-rsrow');
        if (rosterDraft && rosterDraft.rows[rsi]) {
          rosterDraft.rows[rsi].name = t.value;
          updateRosterDupes();
        }
      }
      else if (t.id === 'dmEnd') {
        var s = document.getElementById('dmEndTxt');
        if (s) s.textContent = t.value || '21:00';
      }
    });

    document.addEventListener('change', function (e) {
      var t = e.target;
      if (!t) return;
      if (t.id === 'whoSel') {
        state.who = t.value;
        saveState();
        renderAll();
      } else if (t.id === 'photoFile' || t.id === 'photoAlbum') {
        handlePhoto(t);
      } else if (t.id === 'posterFile') {
        handlePoster(t);
      } else if (t.id === 'jsonFile') {
        handleImport(t);
      } else if (t.id === 'dmEnd') {
        var s = document.getElementById('dmEndTxt');
        if (s) s.textContent = t.value || '21:00';
      } else if (t.getAttribute && t.getAttribute('data-alias') !== null) {
        renameAlias(+t.getAttribute('data-alias'), t.value);
      }
    });
  }

  /* ── 시작 ───────────────────────────────────────────── */
  function init() {
    state = loadState();
    lastDay = todayYmd();
    try {
      var cvMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      cvReduced = !!cvMq.matches;
      var cvMqOn = function () { cvReduced = !!cvMq.matches; restartCvTimer(); };
      if (cvMq.addEventListener) cvMq.addEventListener('change', cvMqOn);
      else if (cvMq.addListener) cvMq.addListener(cvMqOn);
    } catch (e) { cvReduced = false; }
    draft = { name: '', photo: '', expiry: addDays(todayYmd(), 7), cycle: 0 };
    var savedTheme = 'light';
    try { savedTheme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) {}
    applyTheme(savedTheme, false);
    renderAll();
    bind();
    initInstall();
    var tb = document.getElementById('themeBtn');
    if (tb) tb.addEventListener('click', toggleTheme);
    setInterval(tick, 1000);
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
