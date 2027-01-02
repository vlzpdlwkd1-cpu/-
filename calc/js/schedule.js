/* ══════════════════ 3페이지 · SNPS 발송 스케줄 ══════════════════ */
/* v2299 — 2026-12-28 ~ 12-31 변경 일정만 예외로 적용합니다(그 밖의 날짜는 기존 규칙 그대로).
   · 12/28(월) → 11/24(화) 완결건
   · 12/29(화) 조사 → 11/25(수) 완결건
   · 12/30(수) 조사 → 11/26(목) ~ 11/29(일) 완결건
   · 12/31(목) 조사 → 11/30(월) 완결건
   이 4일 밖의 날짜(12/24 이전 · 2027-01 이후 포함)는 기존 규칙(요일별 기본 발송일 + 주말·공휴일 이월) 그대로입니다. */
(function(){
  'use strict';
  const WD = ['일','월','화','수','목','금','토'];
  /* 대한민국 공휴일 — 2026-12-25 + 2027년 월력요항 확정 24일 (대체공휴일 포함) */
  const HOLIDAYS = [
    ['2026-12-25','성탄절'],
    ['2027-01-01','신정'],
    ['2027-02-06','설날 연휴'],
    ['2027-02-07','설날'],
    ['2027-02-08','설날 연휴'],
    ['2027-02-09','대체공휴일(설날)'],
    ['2027-03-01','삼일절'],
    ['2027-05-01','노동절'],
    ['2027-05-03','대체공휴일(노동절)'],
    ['2027-05-05','어린이날'],
    ['2027-05-13','부처님오신날'],
    ['2027-06-06','현충일'],
    ['2027-07-17','제헌절'],
    ['2027-07-19','대체공휴일(제헌절)'],
    ['2027-08-15','광복절'],
    ['2027-08-16','대체공휴일(광복절)'],
    ['2027-09-14','추석 연휴'],
    ['2027-09-15','추석'],
    ['2027-09-16','추석 연휴'],
    ['2027-10-03','개천절'],
    ['2027-10-04','대체공휴일(개천절)'],
    ['2027-10-09','한글날'],
    ['2027-10-11','대체공휴일(한글날)'],
    ['2027-12-25','성탄절'],
    ['2027-12-27','대체공휴일(성탄절)']
  ];
  const HMAP = new Map(HOLIDAYS);
  /* 월(1)+31=목 · 화(2)+31=금 · 수(3)+33=월 · 목(4)+33=화 · 금(5)+33=수 · 토(6)+32=수 · 일(0)+31=수 */
  const OFF = [31, 31, 31, 33, 33, 33, 32];

  /* ── v2299 · 2026-12-28 ~ 12-31 조사일정 변경 (이 4일만 예외) ─────────────
     조사일(발송일) → 그 날 나가는 완결일 목록. 날짜만 있고 다른 정보는 없습니다. */
  const SCHED_CHANGE = {
    '2026-12-28': ['2026-11-24'],
    '2026-12-29': ['2026-11-25'],
    '2026-12-30': ['2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'],
    '2026-12-31': ['2026-11-30']
  };
  /* 완결일 → 바뀐 발송일 (위 4일의 완결일 7일만 들어 있습니다) */
  const CHG_SEND_BY_COMP = new Map();
  Object.keys(SCHED_CHANGE).forEach(k => SCHED_CHANGE[k].forEach(c => CHG_SEND_BY_COMP.set(c, k)));
  function isChangedSend(k){ return Object.prototype.hasOwnProperty.call(SCHED_CHANGE, k); }

  const pad2 = n => (n < 10 ? '0' : '') + n;
  const keyOf = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const parseKey = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const addDays = (d, n) => { const c = new Date(d.getFullYear(), d.getMonth(), d.getDate()); c.setDate(c.getDate() + n); return c; };
  const isWE = d => d.getDay() === 0 || d.getDay() === 6;
  const md = d => (d.getMonth() + 1) + '/' + d.getDate();
  const now = new Date();
  const TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const LAST_KNOWN = '2027-12-27';
  /* v215 — 00 홈의 '착하기간' 계산기도 이 목록 하나만 봅니다.
     목록을 두 곳에 적으면 한쪽만 고쳐져 계산이 어긋나므로, 여기 있는 것을 그대로 넘겨 씁니다.
     (home.js 는 이 스크립트가 먼저 실행된 뒤에 그리므로 항상 채워져 있습니다.) */
  window.SANGTEOL_HOL = { list: HOLIDAYS, map: HMAP, last: LAST_KNOWN };

  /* 완결일자 → 발송 예정일 (기본 + 공휴일·주말 이월 + v2299 12/28~31 변경) */
  function plan(k){
    const comp = parseKey(k);
    const base = addDays(comp, OFF[comp.getDay()]);
    let cur = base;
    const hols = [];
    let guard = 0;
    while((isWE(cur) || HMAP.has(keyOf(cur))) && guard++ < 60){
      const hn = HMAP.get(keyOf(cur));
      if(hn) hols.push(hn);
      cur = addDays(cur, 1);
    }
    /* v2299 — 12/28~31 조사일정 변경: 이 완결일들만 바뀐 발송일로 보냅니다 */
    const chg = CHG_SEND_BY_COMP.get(k);
    if(chg){
      return {comp, base, send: parseKey(chg), hols, pushed: keyOf(base) !== keyOf(cur), off: OFF[comp.getDay()], changed: true };
    }
    return {comp, base, send: cur, hols, pushed: keyOf(base) !== keyOf(cur), off: OFF[comp.getDay()], changed: false };
  }

  /* 발송일 → 대상 완결일 (역방향) ─ 정방향 plan()을 그대로 돌려 역산한다 */
  const REV_FROM = 50, REV_TO = 20;
  function matchesOf(k){
    const t = parseKey(k), out = [];
    for(let i = REV_FROM; i >= REV_TO; i--){
      const p = plan(keyOf(addDays(t, -i)));
      if(keyOf(p.send) === k) out.push(p);
    }
    return out;
  }
  function nextBiz(k){
    let d = addDays(parseKey(k), 1), guard = 0;
    while((isWE(d) || HMAP.has(keyOf(d))) && guard++ < 60) d = addDays(d, 1);
    return d;
  }
  function offLabel(k){
    const d = parseKey(k);
    return HMAP.get(k) || (isWE(d) ? WD[d.getDay()] + '요일' : '');
  }
  const mdp = d => pad2(d.getMonth() + 1) + '/' + pad2(d.getDate());

  const elDate = document.getElementById('schDate');
  const elRevSend = document.getElementById('revSend');
  const elRevWd = document.getElementById('revSendWd');
  const elRevDday = document.getElementById('revDday');
  const elRevBase = document.getElementById('revBase');
  const elRevChips = document.getElementById('revChips');
  const elRevTags = document.getElementById('revTags');
  const elRevRange = document.getElementById('revRange');
  const elRevBump = document.getElementById('revBump');
  const elRevNext = document.getElementById('revNext');
  const elRevNextDay = document.getElementById('revNextDay');
  const elRevNextChips = document.getElementById('revNextChips');
  const elRevNextRange = document.getElementById('revNextRange');
  const elBody = document.getElementById('wbody');
  const elWkLabel = document.getElementById('wkLabel');

  /* 발송일 기준(해피콜) 단독 · 기본값은 내일 */
  let sendKey = keyOf(addDays(TODAY, 1));
  let weekOffset = 0;
  /* 링크로 바로 열기: ?s=2026-12-02 (발송일) · ?d=2026-10-09 (완결일 → 그 완결건의 발송일) */
  try {
    const qs = new URLSearchParams(location.search);
    const pd = qs.get('d'), ps = qs.get('s');
    if(ps && /^\d{4}-\d{2}-\d{2}$/.test(ps)) sendKey = ps;
    else if(pd && /^\d{4}-\d{2}-\d{2}$/.test(pd)) sendKey = keyOf(plan(pd).send);
  } catch(e){}

  /* ── 발송일 → 대상 완결일 (해피콜) ── */
  function chipsHtml(ms){
    return ms.map(p => {
      const note = keyOf(p.comp) + '(' + WD[p.comp.getDay()] + ') 완결 → 기본 ' + md(p.base) + '(' + WD[p.base.getDay()] + ')' +
        (p.hols.length ? ' · ' + p.hols.join('·') + ' 이월' : p.pushed ? ' · 주말 이월' : '') +
        (p.changed ? ' · 변경 ' + md(p.send) + '(' + WD[p.send.getDay()] + ')' : '');
      return '<button class="chip' + (p.pushed ? ' gold' : '') + '" type="button" data-copy="' + keyOf(p.comp) + '" title="' + note + '">' +
        '<b>' + mdp(p.comp) + '</b><em>' + WD[p.comp.getDay()] + '</em>' +
        (p.pushed ? '<i class="pv">이월</i>' : '') + '</button>';
    }).join('');
  }
  function rangeText(ms){
    const a = ms[0].comp, b = ms[ms.length - 1].comp;
    return '완결 <b>' + keyOf(a) + '(' + WD[a.getDay()] + ')</b>' +
      (ms.length > 1 ? ' ~ <b>' + keyOf(b) + '(' + WD[b.getDay()] + ')</b>' : '') +
      ' · <b>' + ms.length + '일치</b>';
  }

  function renderRev(){
    const t = parseKey(sendKey);
    const diff = Math.round((t - TODAY) / 86400000);
    elRevSend.textContent = sendKey;
    elRevWd.textContent = WD[t.getDay()];
    elRevDday.textContent = diff === 0 ? '오늘 발송' : diff > 0 ? 'D-' + diff : 'D+' + (-diff) + ' 지남';
    elRevDday.classList.toggle('hot', diff <= 3);

    const ms = matchesOf(sendKey);
    let tags = '';
    elRevBump.hidden = true;
    elRevNext.hidden = true;

    if(ms.length){
      elRevBase.innerHTML = '이 날 나가는 설문의 <b>수리 완결일</b>';
      elRevChips.innerHTML = chipsHtml(ms);
      elRevChips.hidden = false;
      if(ms.length > 1) tags += '<span class="tg gold">' + ms.length + '일치 일괄</span>';
      if(ms.some(p => p.changed)) tags += '<span class="tg blue">일정 변경</span>';
      if(ms.some(p => p.pushed)) tags += '<span class="tg orange">공휴일 이월 포함</span>';
      if(ms.some(p => { const w = p.comp.getDay(); return w === 5 || w === 6 || w === 0; })) tags += '<span class="tg gold">금·토·일 묶음</span>';
      if(sendKey > LAST_KNOWN) tags += '<span class="tg">2028년 공휴일 미반영</span>';
      elRevRange.innerHTML = rangeText(ms) + ' · 날짜를 누르면 복사됩니다';
      elRevRange.hidden = false;
    } else {
      const ol = offLabel(sendKey);
      elRevBase.innerHTML = '이 날은 <b>발송이 없습니다</b>';
      elRevChips.innerHTML = '';
      elRevChips.hidden = true;
      elRevBump.textContent = ol ? '휴일(' + ol + ')이라 발송 없음' : '이 날로 나가는 완결건이 없습니다';
      elRevBump.hidden = false;
      elRevRange.hidden = true;

      const nb = nextBiz(sendKey);
      const nms = matchesOf(keyOf(nb));
      elRevNextDay.textContent = keyOf(nb) + '(' + WD[nb.getDay()] + ')';
      elRevNextChips.innerHTML = nms.length ? chipsHtml(nms) : '<span class="revnone">대상 완결건 없음</span>';
      elRevNextRange.innerHTML = nms.length ? rangeText(nms) : '';
      elRevNext.hidden = false;
    }
    elRevTags.innerHTML = tags;
  }

  /* ── 재서비스 90일 內 기간 (기준일 = 발송 기준일(sendKey)과 자동 동기화 — v2.2.102) ──
     · 발송 예정일 계산기의 [오늘]·[내일]·[−1일]·[+1일] 또는 기준일 입력을 바꿔도
       아래 재서비스 90일 기준일·결과 날짜가 같은 날짜 기준으로 즉시 다시 계산됩니다. */
  const elRvToday = document.getElementById('rvToday');
  const elRv90 = document.getElementById('rv90');
  const elRv60 = document.getElementById('rv60');
  const elRv14 = document.getElementById('rv14');
  function resvBase(){ return sendKey ? parseKey(sendKey) : TODAY; }
  function renderResv(){
    const base = resvBase();
    elRvToday.textContent = keyOf(base);
    elRv90.textContent = keyOf(addDays(base, -91));
    elRv60.textContent = keyOf(addDays(base, -61));
    elRv14.textContent = keyOf(addDays(base, -15));
  }

  /* 날짜 누르면 복사 */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function toast(msg, ms){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 1400);
  }
  function copyText(t){
    const done = () => { toast(t + ' 복사됨'); try { if(navigator.vibrate) navigator.vibrate(8); } catch(e){} };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(t).then(done).catch(() => fallbackCopy(t, done));
    } else fallbackCopy(t, done);
  }
  function fallbackCopy(t, done){
    try {
      const ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly',''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, ta.value.length);
      document.execCommand('copy'); document.body.removeChild(ta); done();
    } catch(e){ toast(t); }
  }
  document.querySelectorAll('#resvPanel .rvr').forEach(row => {
    row.addEventListener('click', () => {
      const b = row.querySelector('b');
      if(b && b.textContent && b.textContent !== '-') copyText(b.textContent);
    });
  });

  /* ══ 전체 복사 — 실제 엑셀 복사본과 똑같이 (v87 → v91) ═════════════════
     사내 메신저(삼성 Knox)는 그림·이미지 붙여넣기를 아예 막고, 엑셀에서 복사한 표만
     받습니다. 그래서 PC 위젯(똑똑수첩 런처)의 127.0.0.1:47391 브릿지에 rows 를 넘깁니다.
     · 1순위: POST /copy-rtf (rows JSON) → 런처가 CF_HTML + RTF + XML + 평문 네 포맷을
              한 DataObject 로 즉시(0.1초대) 넣습니다 — 응답 mode 'excel'.
              (v90 의 실제 Excel(COM) 복사는 사내 보안 때문에 수 초 멈추기만 해 v91 에서 없앴습니다)
     · 2순위: 브릿지가 없으면(런처 미실행·모바일) 브라우저에서 HTML 표를 execCommand 복사
     · 3순위: 그것도 막힌 환경에서만 평문 복사 */
  const IMG_BRIDGE = 'http://127.0.0.1:47391/copy-image';   /* v86 그림 브릿지(지금은 쓰지 않음) */
  const XLS_BRIDGE = 'http://127.0.0.1:47391/copy-rtf';
  /* v91 — 런처가 표를 즉시(0.1초대) 넣으므로 1.5초만 기다립니다(v90 의 6초/4초 대기 제거).
     · 위젯이 없거나(모바일·런처 미실행) 응답이 없으면 곧바로 브라우저 HTML 표 복사로 넘어갑니다. */
  const XLS_BRIDGE_WAIT = 1500;
  let xlsBridgeState = 'cold';   /* cold | warm | down — /ping 대신 응답 여부로만 갱신 */
  const CVF = '"Malgun Gothic", "맑은 고딕", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  const CVC = {
    ink:'#182338', ink2:'#223049', dim:'#4A5A73', faint:'#6E7E96',
    accent:'#1E56C4', accent2:'#2563EB', gold:'#C4841D',
    coralTx:'#A9530F'
  };
  function cvRgba(hex, a){
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
    if(!m) return 'rgba(30,86,196,' + a + ')';
    const n = parseInt(m[1], 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function cvRound(ctx, x, y, w, h, r){
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  /* 캔버스 → PNG Blob (없는 브라우저는 dataURL 로 대신) */
  function canvasBlob(canvas){
    return new Promise(resolve => {
      try {
        if(canvas.toBlob){ canvas.toBlob(b => resolve(b), 'image/png'); return; }
      } catch(e){}
      try {
        const url = canvas.toDataURL('image/png');
        const bin = atob(url.slice(url.indexOf(',') + 1));
        const buf = new Uint8Array(bin.length);
        for(let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        resolve(new Blob([buf], { type:'image/png' }));
      } catch(e){ resolve(null); }
    });
  }
  /* 1순위 — PC 위젯 브릿지에 PNG(base64)를 넘깁니다 (타임아웃 1.2초) */
  function bridgeCopyImage(canvas){
    return new Promise((resolve, reject) => {
      let b64 = '';
      try { b64 = (canvas.toDataURL('image/png').split(',')[1] || ''); } catch(e){ b64 = ''; }
      if(!b64){ reject(new Error('png-empty')); return; }
      if(!window.fetch || !window.JSON){ reject(new Error('no-fetch')); return; }
      let ctrl = null;
      try { if(window.AbortController) ctrl = new AbortController(); } catch(e){ ctrl = null; }
      const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch(e){} }, 1200) : null;
      const opt = {
        method:'POST',
        headers: window.bridgeHeaders({ 'Content-Type':'application/json' }),
        body: JSON.stringify({ pngBase64: b64 })
      };
      if(ctrl) opt.signal = ctrl.signal;
      fetch(IMG_BRIDGE, opt).then(res => {
        if(timer) clearTimeout(timer);
        if(res && res.ok) resolve('bridge');
        else reject(new Error('bridge-' + (res ? res.status : '?')));
      }).catch(err => {
        if(timer) clearTimeout(timer);
        reject(err);
      });
    });
  }
  /* 2순위 — 브라우저 이미지 클립보드
     v138 — ClipboardItem 을 만들기 전에 창 포커스·쓰기 권한을 먼저 봅니다.
     브라우저가 조용히 거절하면 '복사됨'이 뜨고 붙여넣기는 글자만 되는 일이 있어,
     막힌 이유(포커스 없음 · 권한 거부)를 구분해 돌려줍니다. */
  async function webCopyImage(canvas){
    if(!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)){
      throw new Error('clipboard-image-unsupported');
    }
    if(document.hasFocus && !document.hasFocus()) throw new Error('not-focused');
    if(navigator.permissions && navigator.permissions.query){
      try{
        const st = await navigator.permissions.query({ name: 'clipboard-write' });
        if(st && st.state === 'denied') throw new Error('clipboard-denied');
      }catch(e){
        if(String((e && e.message) || '') === 'clipboard-denied') throw e;
        /* 이름을 모르는 브라우저는 권한 조회를 건너뜁니다(오류 아님) */
      }
    }
    const blob = await canvasBlob(canvas);
    if(!blob) throw new Error('canvas-blob-failed');
    try{
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    }catch(e){
      const nm = String((e && e.name) || '');
      if(nm === 'NotAllowedError' || nm === 'SecurityError') throw new Error('clipboard-denied');
      throw e;
    }
    return 'web';
  }
  /* ── v138 — 카드를 PNG 파일로 저장 (클립보드 그림이 막힌 곳의 확실한 길) ── */
  function saveCanvasPng(canvas, base){
    if(!canvas) return false;
    try{
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = (base || '똑똑수첩-카드') + '.png';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { try{ a.parentNode && a.parentNode.removeChild(a); }catch(e){} }, 0);
      return true;
    }catch(e){ return false; }
  }
  /* 전체 복사 실행 — 브릿지 → 브라우저 이미지 → (막히면) PNG 저장 → 평문 */
  function copyCanvasToNativeOrWeb(canvas, plainText, btn, opts){
    opts = opts || {};
    window.__lastCopyCanvas = canvas || null;   /* 검증·디버그용 — 마지막으로 복사한 캔버스 */
    if(!canvas){ fallbackCopy(plainText, () => toast('텍스트로 복사됨')); return; }
    if(btn){ btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1200); }
    try { if(navigator.vibrate) navigator.vibrate(8); } catch(e){}
    bridgeCopyImage(canvas)
      .then(() => toast('그림으로 복사됨 · 대화방에 Ctrl+V'))
      .catch(err => {
        try { console.warn('[copy] 브릿지 없음 → 브라우저 이미지 클립보드', err); } catch(e){}
        webCopyImage(canvas)
          .then(() => toast('그림으로 복사됨 · 대화방에 Ctrl+V'))
          .catch(err2 => {
            try { console.warn('[copy] 이미지 클립보드 실패 → PNG 저장', err2); } catch(e){}
            const why = String((err2 && err2.message) || '');
            const saved = saveCanvasPng(canvas, opts.name);
            if(why === 'clipboard-denied' || why === 'not-focused'){
              toast(saved
                ? '이미지 복사가 차단됨 · PNG로 저장했으니 대화방에 그림으로 보내 주세요'
                : '이미지 복사가 차단됨 · 이미지 저장으로 이용해 주세요', 3400);
            }else if(saved){
              toast('PNG로 저장했으니 대화방에 그림으로 보내 주세요', 3400);
            }else{
              fallbackCopy(plainText, () => toast('텍스트로 복사됨'));
            }
          });
      });
  }

  /* ── 엑셀 방식(표) 복사 — 1순위 PC 위젯 브릿지 (v87 → v88) ─────────── */
  const XLS_FONT = "'맑은 고딕',Malgun Gothic,'Apple SD Gothic Neo',sans-serif";
  function xlsEsc(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* rows → 표 HTML — 런처가 클립보드에 넣는 CF_HTML 과 '같은 모양'(엑셀 복사본처럼 border=1 · 2열) */
  function xlsHtmlTable(rows, title){
    /* v95 — 표 폭을 못박습니다. 폭이 없으면 메신저가 칸을 '가장 좁게' 그려 '금\n일'처럼 한 글자씩 쪼갭니다. */
    const tdFont = 'font-family:' + XLS_FONT + ';font-size:10pt;vertical-align:middle;white-space:nowrap;';
    let h = "<table border=1 cellpadding=0 cellspacing=0 width=440 style='border-collapse:collapse;table-layout:fixed;width:440px'>";
    if(title){
      h += "<tr height=28><td colspan=2 width=440 style='width:440px;background:#1e3a8a;color:#ffffff;" + tdFont + "font-size:11pt;font-weight:700'>" + xlsEsc(title) + '</td></tr>';
    }
    (rows || []).forEach(r => {
      if(!r) return;
      const col = r.color || '#182338';
      const bg = r.bg || '#ffffff';
      h += "<tr><td width=140 style='width:140px;background:#f8fafc;color:#182338;font-weight:600;" + tdFont + "'>" + xlsEsc(r.label || '') + '</td>';
      h += "<td width=300 style='width:300px;background:" + bg + ";color:#182338;" + tdFont + "'>";
      if(r.val) h += "<font color='" + col + "'><b>" + xlsEsc(r.val) + '</b></font>';
      if(r.tail) h += xlsEsc(r.tail);
      h += '</td></tr>';
    });
    h += '</table>';
    return h;
  }
  /* 1순위 — 런처 브릿지(엑셀 복사)에 rows 를 넘깁니다 (v91 — 항상 1.5초 대기)
     v89 — 응답의 mode 를 함께 돌려줍니다: 'excel' 이면 CF_HTML 표, 'rtf' 면 색 서식만 들어간 것입니다.
            v90 의 'excel-com'(실제 Excel COM)은 사내 보안에서 매번 멈춰 v91 에서 없앴습니다. */
  function bridgeCopyExcel(rows, title, html){
    return new Promise((resolve, reject) => {
      if(!window.fetch || !window.JSON){ reject(new Error('no-fetch')); return; }
      let ctrl = null;
      try { if(window.AbortController) ctrl = new AbortController(); } catch(e){ ctrl = null; }
      const waitMs = XLS_BRIDGE_WAIT;
      const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch(e){} }, waitMs) : null;
      const payload = { rows: (rows || []).map(r => ({
        label:r.label || '', val:r.val || '', tail:r.tail || '', color:r.color || '', bg:r.bg || ''
      })) };
      if(title) payload.title = title;
      /* v101 — 카드 HTML(있으면 런처가 CF_HTML 본문으로 그대로 감싸 표 대신 카드로 붙입니다) */
      if(html) payload.html = html;
      const opt = { method:'POST', headers: window.bridgeHeaders({ 'Content-Type':'application/json' }), body: JSON.stringify(payload) };
      if(ctrl) opt.signal = ctrl.signal;
      fetch(XLS_BRIDGE, opt).then(res => {
        if(timer) clearTimeout(timer);
        if(res && res.ok){
          xlsBridgeState = 'warm';
          return res.json().then(info => { resolve(info || {}); }).catch(() => { resolve({}); });
        }
        xlsBridgeState = 'down';
        reject(new Error('bridge-' + (res ? res.status : '?')));
      }).catch(err => {
        if(timer) clearTimeout(timer);
        xlsBridgeState = 'down';
        reject(err);
      });
    });
  }
  /* 2순위 — 브라우저에서 HTML 표를 그대로 복사 (서식이 함께 실립니다) */
  function richCopyHtml(rows, title, html){
    return new Promise((resolve, reject) => {
      let holder = null;
      try{
        holder = document.createElement('div');
        holder.style.cssText = 'position:fixed;left:-9999px;top:0;' + (html ? '' : 'white-space:nowrap;');
        holder.innerHTML = html || xlsHtmlTable(rows, title);
        document.body.appendChild(holder);
        const range = document.createRange();
        range.selectNodeContents(holder);
        const sel = window.getSelection();
        const prev = (sel && sel.rangeCount) ? sel.getRangeAt(0) : null;
        if(sel){ sel.removeAllRanges(); sel.addRange(range); }
        window.__richCopy = true;      /* 평문 가드를 잠시 풀어 HTML 서식이 실리게 */
        let ok = false;
        try { ok = document.execCommand('copy'); } catch(e){ ok = false; }
        window.__richCopy = false;
        if(sel){ sel.removeAllRanges(); if(prev){ try { sel.addRange(prev); } catch(e){} } }
        if(ok) resolve('html'); else reject(new Error('exec-command-failed'));
      }catch(err){
        window.__richCopy = false;
        reject(err);
      }finally{
        try { if(holder && holder.parentNode) holder.parentNode.removeChild(holder); } catch(e){}
      }
    });
  }
  /* 전체 복사 실행 — 엑셀 브릿지 → HTML 표 → 평문 */
  function copyExcelStyled(rows, title, plainText, btn, html){
    window.__lastCopyRows = rows || null;     /* 검증·디버그용 — 마지막으로 복사한 행 */
    window.__lastCopyHtml = html || null;     /* v101 — 검증용: 마지막으로 보낸 카드 HTML */
    if(btn){ btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1200); }
    try { if(navigator.vibrate) navigator.vibrate(8); } catch(e){}
    bridgeCopyExcel(rows, title, html)
      .then(info => {
        if(info && info.mode === 'rtf') toast('서식(색상)으로 복사됨 · 표가 안 되면 똑똑수첩을 다시 켜 주세요');
        /* v101 — 구버전 런처(v85)는 카드 html 을 모르므로, 카드가 아닌 표로 복사되면 안내 */
        else if(!html) toast('엑셀 서식으로 복사됨 (메신저에 Ctrl+V)');
        else if(info && !info.card) toast('복사됨 · 똑똑수첩을 껐다 켜면 카드로 복사됩니다');
        else toast('카드로 복사됨 (대화방에 Ctrl+V)');
      })
      .catch(err => {
        try { console.warn('[copy] 엑셀 브릿지 없음 → HTML 표 복사', err); } catch(e){}
        /* v122 — 브릿지 잠금(401)일 때는 원인을 한 줄로 알려 줍니다 */
        var em = String((err && err.message) || '');
        if(em === 'bridge-401' || em === 'bridge-403'){
          toast('표 복사는 똑똑수첩 위젯 창에서 됩니다 — 위젯을 껐다 켜고 아이콘으로 열어 주세요');
        }
        richCopyHtml(rows, title, html)
          /* v138 — 위젯 없이 브라우저에서만 복사하면 메신저에 따라 글자만 붙습니다.
             그때는 카드 안 [이 카드만 그림] 링크로 그림을 보내라고 한 번 더 알려 줍니다(v26130). */
          .then(() => toast(html ? '복사됨 · 글자만 붙으면 [이 카드만 그림]을 눌러 주세요' : '서식 복사됨', 3000))
          .catch(err2 => {
            try { console.warn('[copy] HTML 복사 실패 → 텍스트', err2); } catch(e){}
            fallbackCopy(plainText, () => toast(html ? '텍스트로 복사됨 · [이 카드만 그림]으로 보내면 모양 그대로 갑니다' : '텍스트로 복사됨', 3000));
          });
      });
  }

  /* ── 4행 표 데이터 (화면에 실제로 칠해진 색을 읽어 씁니다) ── */
  const RV_ROWS = [
    { id:'rvToday', label:'기준일',            tail:' 입니다',        fallback:'#1E56C4', bg:'#EEF3FC' },
    { id:'rv90',    label:'90일초과 재서비스', tail:' 부터 입니다.', fallback:'#B54F28', bg:'#FBEFE9' },
    { id:'rv60',    label:'60일초과 재서비스', tail:' 부터 입니다.', fallback:'#C4841D', bg:'#FDF5E6' },
    { id:'rv14',    label:'14일초과 재서비스', tail:' 부터 입니다.', fallback:'#2563EB', bg:'#EAF1FE' }
  ];
  /* 화면에 실제로 칠해진 색을 읽어 #RRGGBB 로 — CSS 를 고쳐도 복사 색이 따라갑니다 */
  function rvColorHex(el, fallback){
    try {
      const c = el ? getComputedStyle(el).color : '';
      const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || '');
      if(!m) return fallback;
      const h = n => ('0' + parseInt(n, 10).toString(16)).slice(-2).toUpperCase();
      return '#' + h(m[1]) + h(m[2]) + h(m[3]);
    } catch(e){ return fallback; }
  }
  function rvRowsData(){
    return RV_ROWS.map(r => {
      const b = document.getElementById(r.id);
      const val = (b && b.textContent) ? b.textContent.trim() : '-';
      return { label:r.label, tail:r.tail, val:val, color:rvColorHex(b, r.fallback), bg:r.bg };
    });
  }
  function rvPlainText(rows){
    return rows.map(r => r.label + ' : ' + r.val + r.tail).join('\n');
  }

  /* ── 02 재서비스 90일 內 기간 — 4행 표 캔버스 (금일 #1E56C4 · 90일 #B54F28 ·
        60일 #C4841D · 14일 #2563EB · 2배 해상도) ── */
  function rvCanvas(rows){
    const W = 560, S = 2, PAD = 22, RH = 46, GAP = 8;
    const headLine = PAD + 32;
    const rowTop = headLine + 12;
    const H = rowTop + rows.length * RH + (rows.length - 1) * GAP + PAD;
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * S);
    cv.height = Math.round(H * S);
    const ctx = cv.getContext('2d');
    if(!ctx) return null;
    ctx.scale(S, S);

    /* 카드 바탕 — 흰색 + 얇은 테두리 */
    ctx.fillStyle = '#FFFFFF';
    cvRound(ctx, 0.5, 0.5, W - 1, H - 1, 14);
    ctx.fill();
    ctx.strokeStyle = '#DBE4F0';
    ctx.lineWidth = 1;
    ctx.stroke();

    /* 헤더 — 왼쪽 제목 · 오른쪽 '발송일 기준 자동' */
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = '800 15px ' + CVF;
    ctx.fillStyle = '#1B2A44';
    ctx.fillText('재서비스 90일 內 기간', PAD, PAD + 17);
    ctx.textAlign = 'right';
    ctx.font = '600 11.5px ' + CVF;
    ctx.fillStyle = '#8A97AB';
    ctx.fillText('발송일 기준 자동', W - PAD, PAD + 16);
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#E7EEF8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD, headLine + 0.5);
    ctx.lineTo(W - PAD, headLine + 0.5);
    ctx.stroke();

    /* 4행 — 행 틴트 + 시그니처 색 막대 + 색·굵은 날짜 */
    rows.forEach((r, i) => {
      const y = rowTop + i * (RH + GAP);
      ctx.fillStyle = cvRgba(r.color, 0.075);
      cvRound(ctx, PAD, y, W - PAD * 2, RH, 10);
      ctx.fill();
      ctx.fillStyle = r.color;
      cvRound(ctx, PAD + 10, y + 13, 3, RH - 26, 1.5);
      ctx.fill();
      const mid = y + RH / 2;
      ctx.textBaseline = 'middle';
      let x = PAD + 24;
      ctx.font = '700 15px ' + CVF;
      ctx.fillStyle = '#55637A';
      const lab = r.label + ' : ';
      ctx.fillText(lab, x, mid + 0.5);
      x += ctx.measureText(lab).width;
      ctx.font = '800 19px ' + CVF;
      ctx.fillStyle = r.color;
      ctx.fillText(r.val, x, mid);
      x += ctx.measureText(r.val).width;
      ctx.font = '600 15px ' + CVF;
      ctx.fillStyle = '#22303F';
      ctx.fillText(r.tail, x, mid + 0.5);
    });
    return cv;
  }

  /* ── 01 발송 예정일 계산기 — #revBox 카드 캔버스 ──
     화면 박스(제목·D-day 배지·발송일·완결일 칩·안내문구·다음 영업일)를 실제 DOM 값과
     같은 배율(1.5배)로 다시 그립니다. 색·둥근 모서리·배지 모양은 CSS 와 같은 값입니다. */
  function revCanvas(){
    const box = document.getElementById('revBox');
    if(!box) return null;
    const S = 2, SC = 1.5;                    /* SC = 화면 CSS px → 이미지 px, S = 해상도 배율 */
    const W = Math.round(374 * SC), PAD = Math.round(10 * SC), INNER = W - PAD * 2;
    const mc = document.createElement('canvas').getContext('2d');
    if(!mc) return null;

    const px = n => Math.round(n * SC);
    const setF = (ctx, w, s, ls) => {
      ctx.font = w + ' ' + (Math.round(s * SC * 100) / 100) + 'px ' + CVF;
      try { ctx.letterSpacing = (ls || 0) + 'px'; } catch(e){}
    };
    const tw = (txt, w, s, ls) => { setF(mc, w, s, ls); return mc.measureText(txt || '').width; };
    /* 한 요소 안의 글자를 {t,b}(굵게 여부) 조각으로 — <b> 만 굵게 */
    function runsOf(el){
      const out = [];
      (function walk(node, bold){
        for(let i = 0; i < node.childNodes.length; i++){
          const n = node.childNodes[i];
          if(n.nodeType === 3){
            const t = n.textContent.replace(/\s+/g, ' ');
            if(t) out.push({ t:t, b:bold });
          } else if(n.nodeType === 1){
            const tag = n.tagName.toLowerCase();
            if(tag === 'br'){ out.push({ t:' ', b:bold }); continue; }
            walk(n, bold || tag === 'b' || tag === 'strong');
          }
        }
      })(el, false);
      return out;
    }
    function drawRuns(ctx, runs, x, y, o){
      let cx = x;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      runs.forEach(r => {
        setF(ctx, r.b ? (o.bw || 800) : o.w, o.s, 0);
        ctx.fillStyle = r.b ? (o.bc || o.c) : o.c;
        ctx.fillText(r.t, cx, y);
        cx += ctx.measureText(r.t).width;
      });
      ctx.textBaseline = 'alphabetic';
      return cx;
    }
    /* 줄바꿈 배치 — 폭이 넘치면 다음 줄로 (flex-wrap 과 같은 규칙) */
    function flow(items, y0, gap, lineGap, h){
      const pos = [];
      let y = y0, x = PAD, started = false;
      items.forEach(it => {
        if(started && (x + it.w) > (PAD + INNER + 0.5)){ y += h + lineGap; x = PAD; }
        pos.push({ it:it, x:x, y:y });
        x += it.w + gap;
        started = true;
      });
      return { pos:pos, bottom: pos.length ? (y + h) : y0 };
    }

    const ops = [];
    let y = PAD;
    const el = id => document.getElementById(id);
    const ddEl = el('revDday'), sendEl = el('revSend'), wdEl = el('revSendWd');
    const baseEl = el('revBase'), chipsEl = el('revChips'), tagsEl = el('revTags');
    const rangeEl = el('revRange'), bumpEl = el('revBump'), nextEl = el('revNext');

    /* 1) 제목 + D-day 배지 */
    const labEl = box.querySelector('.rtop .lab');
    const labTxt = labEl ? labEl.textContent.trim() : '발송일 → 대상 완결일 · 해피콜';
    const ddTxt = ddEl ? ddEl.textContent.trim() : '';
    const ddHot = !!(ddEl && ddEl.classList.contains('hot'));
    const ddW = ddTxt ? px(8) * 2 + 2 + Math.round(tw(ddTxt, 800, 10)) : 0;
    const ddH = px(19);
    const yTop = y;
    ops.push(ctx => {
      if(ddTxt){
        cvRound(ctx, W - PAD - ddW, yTop, ddW, ddH, ddH / 2);
        ctx.fillStyle = ddHot ? 'rgba(217,107,67,.13)' : 'rgba(30,86,196,.12)';
        ctx.fill();
        ctx.strokeStyle = ddHot ? 'rgba(217,107,67,.30)' : 'rgba(30,86,196,.24)';
        ctx.lineWidth = 1; ctx.stroke();
        setF(ctx, 800, 10, 0);
        ctx.fillStyle = ddHot ? CVC.coralTx : CVC.accent;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(ddTxt, W - PAD - ddW / 2, yTop + ddH / 2 + 0.5);
        ctx.textAlign = 'left';
      }
      setF(ctx, 800, 10, 0.6 * SC);
      ctx.fillStyle = CVC.dim;
      ctx.textBaseline = 'middle';
      ctx.fillText(labTxt, PAD, yTop + ddH / 2 + 0.5);
      ctx.textBaseline = 'alphabetic';
    });
    y += ddH + px(4);

    /* 2) 발송일 + 요일 배지 */
    const sendTxt = sendEl ? sendEl.textContent.trim() : '-';
    const wdTxt = wdEl ? wdEl.textContent.trim() : '';
    const dH = px(34);
    const yDate = y;
    ops.push(ctx => {
      const cy = yDate + dH / 2;
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      setF(ctx, 800, 30, -0.9 * SC);
      ctx.fillStyle = CVC.ink2;
      ctx.fillText(sendTxt, PAD, cy + 1);
      const x1 = PAD + ctx.measureText(sendTxt).width;
      if(wdTxt){
        const bw = Math.round(tw(wdTxt, 800, 13)) + px(6) * 2 + 2;
        const bh = px(21);
        const bx = x1 + px(5), by = cy - bh / 2;
        const g = ctx.createLinearGradient(0, by, 0, by + bh);
        g.addColorStop(0, CVC.accent2); g.addColorStop(1, CVC.accent);
        cvRound(ctx, bx, by, bw, bh, px(7));
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(30,86,196,.40)'; ctx.lineWidth = 1; ctx.stroke();
        setF(ctx, 800, 13, 0);
        ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
        ctx.fillText(wdTxt, bx + bw / 2, cy + 0.5);
        ctx.textAlign = 'left';
      }
      ctx.textBaseline = 'alphabetic';
    });
    y += dH;

    /* 3) "이 날 나가는 설문의 수리 완결일" */
    const baseRuns = baseEl ? runsOf(baseEl) : [];
    if(baseRuns.length){
      const h = px(14);
      const yBase = y;
      ops.push(ctx => drawRuns(ctx, baseRuns, PAD, yBase + h / 2, { w:600, s:10, c:CVC.faint, bw:800, bc:CVC.dim }));
      y += h;
    }

    /* 4) 완결일 칩 */
    function drawChip(ctx, it, x, yy){
      cvRound(ctx, x, yy, it.w, it.h, px(9));
      ctx.fillStyle = it.gold ? '#FFFAF2' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = it.gold ? 'rgba(196,132,29,.38)' : 'rgba(30,86,196,.26)';
      ctx.lineWidth = 1; ctx.stroke();
      const cy = yy + it.h / 2 + 0.5;
      let xx = x + px(8) + 1;
      ctx.textBaseline = 'middle';
      setF(ctx, 800, 15, -0.2 * SC);
      ctx.fillStyle = CVC.ink2; ctx.textAlign = 'left';
      ctx.fillText(it.dateT, xx, cy);
      xx += ctx.measureText(it.dateT).width;
      if(it.wdT){
        xx += px(3);
        setF(ctx, 800, 10, 0);
        ctx.fillStyle = it.gold ? CVC.gold : CVC.faint;
        ctx.fillText(it.wdT, xx, cy + SC);
        xx += ctx.measureText(it.wdT).width;
      }
      if(it.pvT){
        xx += px(3);
        const pw = Math.round(tw(it.pvT, 800, 8.5)) + px(6);
        const ph = px(11);
        cvRound(ctx, xx, yy + it.h / 2 - ph / 2, pw, ph, px(4));
        ctx.fillStyle = 'rgba(217,107,67,.15)'; ctx.fill();
        setF(ctx, 800, 8.5, 0);
        ctx.fillStyle = CVC.coralTx; ctx.textAlign = 'center';
        ctx.fillText(it.pvT, xx + pw / 2, cy);
        ctx.textAlign = 'left';
      }
      ctx.textBaseline = 'alphabetic';
    }
    function chipsBlock(boxEl, y0){
      if(!boxEl || boxEl.hidden) return y0;
      const chs = boxEl.querySelectorAll('.chip');
      if(!chs.length){
        const t = boxEl.textContent.trim();
        if(!t) return y0;
        const h = px(15);
        ops.push(ctx => {
          setF(ctx, 700, 10.5, 0);
          ctx.fillStyle = CVC.faint; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
          ctx.fillText(t, PAD, y0 + h / 2);
          ctx.textBaseline = 'alphabetic';
        });
        return y0 + h;
      }
      const gap = px(5), lineGap = px(4), h = px(24);
      const items = Array.prototype.slice.call(chs).map(ch => {
        const dEl = ch.querySelector('b'), wEl = ch.querySelector('em'), pEl = ch.querySelector('.pv');
        const dateT = dEl ? dEl.textContent.trim() : '';
        const wdT = wEl ? wEl.textContent.trim() : '';
        const pvT = pEl ? pEl.textContent.trim() : '';
        let w = px(8) * 2 + 2 + tw(dateT, 800, 15);
        if(wdT) w += px(3) + tw(wdT, 800, 10);
        if(pvT) w += px(3) + tw(pvT, 800, 8.5) + px(6);
        return { dateT:dateT, wdT:wdT, pvT:pvT, w:Math.round(w), h:h, gold:ch.classList.contains('gold') };
      });
      const f = flow(items, y0, gap, lineGap, h);
      ops.push(ctx => f.pos.forEach(p => drawChip(ctx, p.it, p.x, p.y)));
      return f.bottom;
    }
    if(chipsEl && !chipsEl.hidden){
      y += px(5);
      y = chipsBlock(chipsEl, y);
    }

    /* 5) 참고 태그 (공휴일 이월 포함 · 금·토·일 묶음 …) */
    if(tagsEl && tagsEl.querySelector('.tg')){
      y += px(5);
      const gap = px(5), lineGap = px(4), h = px(17);
      const items = Array.prototype.slice.call(tagsEl.querySelectorAll('.tg')).map(tg => {
        const t = tg.textContent.trim();
        const cls = ' ' + (tg.className || '') + ' ';
        const gold = cls.indexOf(' gold ') >= 0;
        const orange = cls.indexOf(' orange ') >= 0;
        const blue = cls.indexOf(' blue ') >= 0;
        return { t:t, w:Math.round(px(6) * 2 + 2 + tw(t, 800, 9.5)), h:h, gold:gold, orange:orange, blue:blue };
      });
      const f = flow(items, y, gap, lineGap, h);
      ops.push(ctx => f.pos.forEach(p => {
        const it = p.it, ctx2 = ctx;
        cvRound(ctx2, p.x, p.y, it.w, it.h, px(6));
        if(it.gold){ ctx2.fillStyle = 'rgba(196,132,29,.12)'; ctx2.fill(); ctx2.strokeStyle = 'rgba(196,132,29,.30)'; ctx2.lineWidth = 1; ctx2.stroke(); }
        else if(it.orange){ ctx2.fillStyle = 'rgba(217,107,67,.12)'; ctx2.fill(); ctx2.strokeStyle = 'rgba(217,107,67,.30)'; ctx2.lineWidth = 1; ctx2.stroke(); }
        else if(it.blue){ ctx2.fillStyle = 'rgba(30,86,196,.12)'; ctx2.fill(); ctx2.strokeStyle = 'rgba(30,86,196,.30)'; ctx2.lineWidth = 1; ctx2.stroke(); }
        setF(ctx2, 800, 9.5, 0);
        ctx2.fillStyle = it.gold ? CVC.gold : (it.orange ? '#B54F28' : (it.blue ? CVC.accent : CVC.dim));
        ctx2.textBaseline = 'middle'; ctx2.textAlign = 'left';
        ctx2.fillText(it.t, p.x + px(6) + 1, p.y + it.h / 2 + 0.5);
        ctx2.textBaseline = 'alphabetic';
      }));
      y = f.bottom;
    }

    /* 6) "완결 … · 3일치 · 날짜를 누르면 복사됩니다" */
    if(rangeEl && !rangeEl.hidden && rangeEl.textContent.trim()){
      y += px(5);
      const runs = runsOf(rangeEl);
      const h = px(14);
      const yRange = y;
      ops.push(ctx => drawRuns(ctx, runs, PAD, yRange + h / 2, { w:600, s:9.5, c:CVC.faint, bw:800, bc:CVC.dim }));
      y += h;
    }

    /* 7) 발송 없는 날 — 휴일 안내 상자 */
    if(bumpEl && !bumpEl.hidden && bumpEl.textContent.trim()){
      y += px(6);
      const t = bumpEl.textContent.trim();
      const padX = px(7), h = px(11) + px(5) * 2;
      const yBump = y;
      ops.push(ctx => {
        cvRound(ctx, PAD, yBump, INNER, h, px(8));
        ctx.fillStyle = 'rgba(217,107,67,.10)'; ctx.fill();
        ctx.strokeStyle = 'rgba(217,107,67,.22)'; ctx.lineWidth = 1; ctx.stroke();
        setF(ctx, 700, 10, 0);
        ctx.fillStyle = CVC.coralTx; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.fillText(t, PAD + padX, yBump + h / 2 + 0.5, INNER - padX * 2);
        ctx.textBaseline = 'alphabetic';
      });
      y += h;
    }

    /* 8) 다음 발송 영업일 */
    if(nextEl && !nextEl.hidden){
      y += px(8);
      const lineY = y;
      ops.push(ctx => {
        ctx.save();
        ctx.strokeStyle = 'rgba(217,107,67,.40)';
        ctx.lineWidth = 1;
        try { ctx.setLineDash([px(4), px(3)]); } catch(e){}
        ctx.beginPath();
        ctx.moveTo(PAD, lineY + 0.5);
        ctx.lineTo(W - PAD, lineY + 0.5);
        ctx.stroke();
        ctx.restore();
      });
      y += px(7);
      const tEl = nextEl.querySelector('.revnext-t');
      const tRuns = tEl ? runsOf(tEl) : [];
      if(tRuns.length){
        const h = px(15);
        const yTitle = y;
        ops.push(ctx => drawRuns(ctx, tRuns, PAD, yTitle + h / 2, { w:800, s:10.5, c:CVC.coralTx, bw:800, bc:CVC.coralTx }));
        y += h;
      }
      y += px(4);
      const nChips = nextEl.querySelector('.chips');
      if(nChips) y = chipsBlock(nChips, y);
      const rEl = nextEl.querySelector('.revrange');
      if(rEl && rEl.textContent.trim()){
        y += px(4);
        const runs = runsOf(rEl);
        const h = px(14);
        const yNRange = y;
        ops.push(ctx => drawRuns(ctx, runs, PAD, yNRange + h / 2, { w:600, s:9.5, c:CVC.faint, bw:800, bc:CVC.dim }));
        y += h;
      }
    }

    /* 카드 전체 그리기 */
    const H = Math.round(y + PAD);
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * S);
    cv.height = Math.round(H * S);
    const ctx = cv.getContext('2d');
    if(!ctx) return null;
    ctx.scale(S, S);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#D8E5F8');
    g.addColorStop(1, '#FDFEFF');
    cvRound(ctx, 0.5, 0.5, W - 1, H - 1, px(12));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,86,196,.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.save();
    cvRound(ctx, 0.5, 0.5, W - 1, H - 1, px(12));
    ctx.clip();
    ops.forEach(fn => { try { fn(ctx); } catch(e){ try { console.warn('[revCanvas]', e); } catch(e2){} } });
    ctx.restore();
    return cv;
  }

  /* 02 재서비스 90일 內 기간 — 4행 전체 복사 (엑셀 서식 표) */
  const elRvCopyAll = document.getElementById('rvCopyAll');
  if(elRvCopyAll){
    elRvCopyAll.addEventListener('click', () => {
      const rows = rvRowsData();
      if(rows.every(r => r.val === '-')){ toast('복사할 날짜가 없습니다'); return; }
      copyExcelStyled(rows, '재서비스 90일 內 기간', rvPlainText(rows), elRvCopyAll);
    });
  }

  /* ── 01 발송 예정일 계산기 — 평문 폴백용 rows ── */
  function revRowsData(){
    const rows = [];
    const d = parseKey(sendKey);
    rows.push({ label:'발송일', val: sendKey + '(' + WD[d.getDay()] + ')', tail:'', color:'#1E56C4', bg:'#EEF3FC' });
    const ms = matchesOf(sendKey);
    if(ms.length){
      const a = ms[0].comp, b = ms[ms.length - 1].comp;
      const span = keyOf(a) + '(' + WD[a.getDay()] + ')' +
        (ms.length > 1 ? ' ~ ' + keyOf(b) + '(' + WD[b.getDay()] + ')' : '');
      rows.push({ label:'수리 완결일', val: span, tail:' · ' + ms.length + '일치', color:'#B54F28', bg:'#FBEFE9' });
      const notes = [];
      if(ms.some(p => p.changed)) notes.push('일정 변경(12/28~31)');
      if(ms.some(p => p.pushed)) notes.push('공휴일·주말 이월');
      if(ms.some(p => { const w = p.comp.getDay(); return w === 5 || w === 6 || w === 0; })) notes.push('금·토·일 묶음');
      if(sendKey > LAST_KNOWN) notes.push('2028년 공휴일 미반영');
      if(notes.length) rows.push({ label:'참고', val: notes.join(' · '), tail:'', color:'#55637A', bg:'#F2F5F9' });
    }else{
      const ol = offLabel(sendKey);
      rows.push({ label:'안내', val: (ol ? '휴일(' + ol + ')' : '해당 완결건 없음'), tail:' 이라 이 날 발송 없음', color:'#B54F28', bg:'#FBEFE9' });
      const nb = nextBiz(sendKey);
      const nms = matchesOf(keyOf(nb));
      rows.push({ label:'다음 발송 영업일', val: keyOf(nb) + '(' + WD[nb.getDay()] + ')' + (nms.length ? '' : ' · 대상 없음'), tail:'', color:'#1E56C4', bg:'#EEF3FC' });
      if(nms.length){
        const a = nms[0].comp, b = nms[nms.length - 1].comp;
        const span = keyOf(a) + '(' + WD[a.getDay()] + ')' +
          (nms.length > 1 ? ' ~ ' + keyOf(b) + '(' + WD[b.getDay()] + ')' : '');
        rows.push({ label:'대상 완결일', val: span, tail:' · ' + nms.length + '일치', color:'#B54F28', bg:'#FBEFE9' });
      }
    }
    return rows;
  }
  /* rows → 평문 (서식 복사가 막힌 환경의 마지막 폴백) */
  function rowsPlain(rows){
    return rows.map(r => (r.label ? r.label + ' : ' : '') + r.val + (r.tail || '')).join('\n');
  }

  /* ── 01 발송 예정일 계산기 — 메신저 복사용 '카드' HTML (v101) ──────────
     화면 카드(#revBox)와 같은 문구·색을, 메신저 말풍선 폭(360px)에 맞는 표로
     다시 그립니다. Knox 메신저는 CF_HTML 표를 그대로 그리므로 div 대신
     바깥 표 + td 배경으로 카드를 만들고, 글자는 white-space:normal +
     word-break:keep-all 로 절대 잘리지 않게 합니다. */
  const RC_W = 360;                       /* 카드 폭 — 말풍선 안에서 잘리지 않는 폭 */
  const RC_FONT = "'맑은 고딕',Malgun Gothic,'Apple SD Gothic Neo','Noto Sans KR',sans-serif";
  const RC = { ink:'#223049', dim:'#4A5A73', faint:'#6E7E96', accent:'#1E56C4', gold:'#C4841D', coral:'#A9530F' };
  const RC_F = 'font-family:' + RC_FONT + ';';
  function rcEsc(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* 화면의 <b> 를 복사 카드에서도 굵게 (카드용 색으로) */
  function rcInline(html, color){
    const c = color || RC.dim;
    return String(html || '')
      .replace(/<b(\s[^>]*)?>/g, '<span style="font-weight:800;color:' + c + ';">')
      .replace(/<\/b>/g, '</span>');
  }
  /* 화면의 완결일 칩 → 카드용 칩 (테두리·요일·'이월' 배지까지 그대로) */
  function rcChips(container){
    if(!container) return '';
    const chs = container.querySelectorAll('.chip');
    if(!chs.length){
      const t = container.textContent.trim();
      return t ? '<span style="' + RC_F + 'font-size:11px;font-weight:700;color:' + RC.faint + ';">' + rcEsc(t) + '</span>' : '';
    }
    return Array.prototype.slice.call(chs).map(function(ch){
      const b = ch.querySelector('b'), em = ch.querySelector('em'), pv = ch.querySelector('.pv');
      const gold = ch.classList.contains('gold');
      let s = '<span style="' + RC_F + 'display:inline-block;margin:0 4px 4px 0;padding:2px 8px;border:1px solid ' +
        (gold ? '#E3C58E' : '#C9DAF3') + ';background:' + (gold ? '#FFFAF2' : '#FFFFFF') +
        ';border-radius:9px;font-size:15px;font-weight:800;letter-spacing:-.02em;color:' + RC.ink + ';white-space:nowrap;">' +
        rcEsc(b ? b.textContent : '');
      if(em) s += ' <span style="' + RC_F + 'font-size:10px;font-weight:800;color:' + (gold ? RC.gold : RC.faint) + ';">' + rcEsc(em.textContent) + '</span>';
      if(pv) s += ' <span style="' + RC_F + 'font-size:8.5px;font-weight:800;color:#B54F28;background:#FBEAE1;border-radius:4px;padding:0 3px;">' + rcEsc(pv.textContent) + '</span>';
      return s + '</span>';
    }).join('');
  }
  /* 화면의 참고 태그(일괄·이월·묶음) → 카드용 태그 */
  function rcTags(){
    const host = document.getElementById('revTags');
    if(!host) return '';
    return Array.prototype.slice.call(host.querySelectorAll('.tg')).map(function(tg){
      const cls = ' ' + (tg.className || '') + ' ';
      const gold = cls.indexOf(' gold ') >= 0, orange = cls.indexOf(' orange ') >= 0, blue = cls.indexOf(' blue ') >= 0;
      const fg = gold ? RC.gold : (orange ? '#B54F28' : (blue ? RC.accent : RC.dim));
      const bg = gold ? '#FBF3E3' : (orange ? '#FBEEE7' : (blue ? '#EAF1FE' : '#EEF2F8'));
      const bd = gold ? '#E8D3A8' : (orange ? '#EFC9B4' : (blue ? '#C9DAF3' : '#D8E1EE'));
      return '<span style="' + RC_F + 'display:inline-block;margin:5px 4px 0 0;padding:2px 6px;border:1px solid ' + bd +
        ';background:' + bg + ';border-radius:6px;font-size:9.5px;font-weight:800;color:' + fg + ';">' +
        rcEsc(tg.textContent.trim()) + '</span>';
    }).join('');
  }
  function revCardHtml(){
    const box = document.getElementById('revBox');
    if(!box) return '';
    const el = id => document.getElementById(id);
    const labEl = box.querySelector('.rtop .lab');
    const lab = labEl ? labEl.textContent.trim() : '발송일 → 대상 완결일 · 해피콜';
    const ddEl = el('revDday');
    const ddTxt = ddEl ? ddEl.textContent.trim() : '';
    const ddHot = !!(ddEl && ddEl.classList.contains('hot'));
    const sendTxt = ((el('revSend') || {}).textContent || '').trim();
    const wdTxt = ((el('revSendWd') || {}).textContent || '').trim();
    const baseEl = el('revBase');
    const baseHtml = baseEl ? baseEl.innerHTML : '';
    const ms = matchesOf(sendKey);

    let rows = '';
    /* 1) 소제목 + D-day 배지 (같은 줄 양쪽 정렬) */
    rows += '<tr>' +
      '<td style="' + RC_F + 'font-size:11px;font-weight:800;letter-spacing:.06em;color:' + RC.dim +
        ';line-height:1.3;white-space:normal;word-break:keep-all;vertical-align:middle;">' + rcEsc(lab) + '</td>' +
      (ddTxt ? '<td align="right" style="' + RC_F + 'white-space:nowrap;vertical-align:middle;padding-left:8px;">' +
        '<span style="display:inline-block;font-size:11px;font-weight:800;' +
        (ddHot ? 'color:#A9530F;background:#FBEEE7;border:1px solid #EFC9B4;' : 'color:' + RC.accent + ';background:#EAF1FE;border:1px solid #C9DAF3;') +
        'border-radius:999px;padding:2px 9px;">' + rcEsc(ddTxt) + '</span></td>' : '') +
      '</tr>';

    /* 2) 큰 발송일 + 요일 배지 */
    rows += '<tr><td colspan="2" style="' + RC_F + 'padding-top:6px;font-size:30px;line-height:1.12;font-weight:800;letter-spacing:-.03em;color:' + RC.ink + ';white-space:nowrap;">' +
      rcEsc(sendTxt) +
      (wdTxt ? '<span style="display:inline-block;margin-left:7px;font-size:13px;font-weight:800;color:#FFFFFF;background:' + RC.accent +
        ';border:1px solid #1B4CB0;border-radius:7px;padding:1px 7px;vertical-align:middle;">' + rcEsc(wdTxt) + '</span>' : '') +
      '</td></tr>';

    /* 3) 상태 안내 줄 — '이 날은 발송이 없습니다' / '이 날 나가는 설문의 수리 완결일' */
    rows += '<tr><td colspan="2" style="' + RC_F + 'padding-top:4px;font-size:11px;font-weight:600;color:' + RC.faint +
      ';line-height:1.45;white-space:normal;word-break:keep-all;">' + rcInline(baseHtml) + '</td></tr>';

    if(ms.length){
      /* 4-A) 영업일 — 완결일 칩 + 참고 태그 + 정상 안내 박스(완결 기간) */
      const chips = rcChips(el('revChips'));
      const tags = rcTags();
      const rEl = el('revRange');
      const rangeHtml = rEl ? rEl.innerHTML.replace(/\s*·\s*날짜를 누르면 복사됩니다\s*$/, '') : '';
      if(chips) rows += '<tr><td colspan="2" style="' + RC_F + 'padding-top:6px;white-space:normal;word-break:keep-all;">' + chips + '</td></tr>';
      if(tags) rows += '<tr><td colspan="2" style="' + RC_F + 'white-space:normal;word-break:keep-all;">' + tags + '</td></tr>';
      if(rangeHtml) rows +=
        '<tr><td colspan="2" style="' + RC_F + 'padding-top:7px;">' +
        '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="width:100%;border-collapse:collapse;background:#EEF3FC;border:1px solid #CFE0F8;border-radius:10px;">' +
        '<tr><td style="' + RC_F + 'padding:7px 9px;font-size:10.5px;font-weight:800;color:' + RC.dim +
        ';line-height:1.45;white-space:normal;word-break:keep-all;">' + rcInline(rangeHtml) + '</td></tr></table></td></tr>';
    }else{
      /* 4-B) 휴일 — 주황빛 강조 박스 + 점선 + 다음 발송 영업일 */
      const bEl = el('revBump');
      const bump = (bEl && !bEl.hidden) ? bEl.textContent.trim() : '';
      if(bump) rows +=
        '<tr><td colspan="2" style="' + RC_F + 'padding-top:7px;">' +
        '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="width:100%;border-collapse:collapse;background:#FBEEE7;border:1px solid #EFC9B4;border-radius:8px;">' +
        '<tr><td style="' + RC_F + 'padding:6px 9px;font-size:11px;font-weight:800;color:' + RC.coral +
        ';line-height:1.4;white-space:normal;word-break:keep-all;">' + rcEsc(bump) + '</td></tr></table></td></tr>';

      const nextEl = el('revNext');
      if(nextEl && !nextEl.hidden){
        const tEl = nextEl.querySelector('.revnext-t');
        const nChips = rcChips(nextEl.querySelector('.chips'));
        const rEl = nextEl.querySelector('.revrange');
        const nRange = (rEl && rEl.textContent.trim()) ? rEl.innerHTML : '';
        rows += '<tr><td colspan="2" style="' + RC_F + 'padding-top:9px;font-size:1px;line-height:1px;">&nbsp;</td></tr>';
        rows += '<tr><td colspan="2" style="' + RC_F + 'border-top:1px dashed #E5B394;padding-top:8px;font-size:10.5px;font-weight:800;color:' + RC.coral +
          ';line-height:1.4;white-space:normal;word-break:keep-all;">' + (tEl ? rcInline(tEl.innerHTML, RC.coral) : '') + '</td></tr>';
        if(nChips) rows += '<tr><td colspan="2" style="' + RC_F + 'padding-top:6px;white-space:normal;word-break:keep-all;">' + nChips + '</td></tr>';
        if(nRange) rows += '<tr><td colspan="2" style="' + RC_F + 'padding-top:3px;font-size:10.5px;font-weight:600;color:' + RC.faint +
          ';line-height:1.45;white-space:normal;word-break:keep-all;">' + rcInline(nRange) + '</td></tr>';
      }
    }

    return '<table border="0" cellpadding="0" cellspacing="0" width="' + RC_W + '" style="width:' + RC_W +
      'px;border-collapse:separate;border-spacing:0;background:#F6F8FC;border:1px solid #D5E1F4;border-radius:14px;' + RC_F +
      'mso-table-lspace:0pt;mso-table-rspace:0pt;">' +
      '<tr><td style="padding:12px 14px 13px;border-radius:14px;">' +
      '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="width:100%;border-collapse:collapse;">' +
      rows + '</table></td></tr></table>';
  }

  /* D-1 배지 · 카드 제목의 전체 복사 → 화면 카드 모양 그대로 복사 */
  function copyRevBox(btn){
    const rows = revRowsData();
    copyExcelStyled(rows, '발송 예정일 계산기', rowsPlain(rows), btn, revCardHtml());
  }
  const elRevDdayBtn = document.getElementById('revDday');
  if(elRevDdayBtn){
    elRevDdayBtn.setAttribute('role', 'button');
    elRevDdayBtn.setAttribute('title', '이 카드를 엑셀 서식으로 복사 (메신저에 Ctrl+V)');
    elRevDdayBtn.setAttribute('tabindex', '0');
    elRevDdayBtn.addEventListener('click', () => copyRevBox(elRevDdayBtn));
    elRevDdayBtn.addEventListener('keydown', e => {
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); copyRevBox(elRevDdayBtn); }
    });
  }
  const elRevCopyAll = document.getElementById('revCopyAll');
  if(elRevCopyAll){
    elRevCopyAll.addEventListener('click', () => copyRevBox(elRevCopyAll));
  }
  /* v138 — [그림] — 카드를 그림으로 복사하고, 막히면 PNG 파일로 저장합니다.
     v26130 — 머리의 [그림] 버튼은 없애고 결과 카드 안 오른쪽 아래 [이 카드만 그림] 링크(#revImg)로 옮겼습니다.
     위젯 없이 브라우저로 쓰는 PC 에서 카드가 글자만 붙는 경우를 위한 길입니다. */
  const elRevImg = document.getElementById('revImg');
  if(elRevImg){
    elRevImg.setAttribute('title', '이 카드만 그림으로 복사 — 붙여넣기가 안 되면 PNG 파일로 저장합니다');
    elRevImg.addEventListener('click', () => {
      const rows = revRowsData();
      const cv = revCanvas() || rvCanvas(rows);
      if(!cv){ toast('그림을 만들지 못했습니다 · [복사]를 이용해 주세요'); return; }
      copyCanvasToNativeOrWeb(cv, rowsPlain(rows), elRevImg, { name:'똑똑수첩-발송예정일-' + keyOf(TODAY) });
    });
  }

  /* ══ v26100 · [통합 한 장 복사] — ① 발송 예정일 + ② 재서비스 90일 內 기간 + ③ 착하기간(14일) ══════
     · 03 발송 스케줄 맨 위 01 발송 예정일 카드의 [통합 한 장 복사] 버튼 하나로 세 블록을
       메신저용 한 장(CF_HTML 카드 + RTF/XML rows + 평문)으로 한꺼번에 복사합니다.
     · 복사 경로는 기존 copyExcelStyled 그대로입니다(런처 127.0.0.1:47391/copy-rtf → 브라우저 HTML 표 → 평문).
     · 세 블록 모두 지금 기준일 sendKey(오늘/내일/−1/+1/날짜 선택)를 그대로 따라갑니다.
     · 착하기간 계산은 00 홈(home.js)의 wtRawEnd · wtEnd · wtFirst 와 같은 규칙, 같은 공휴일 목록(HMAP)입니다.
       - 개통일 +14일이 막날(wtRawEnd) · 막날이 일요일이거나 공휴일이면 다음 영업일로 이월(wtEnd · 토요일은 영업일)
       - wtFirst(base) = 막날(wtEnd)이 base 당일 또는 그 뒤가 되는 가장 이른 개통일 */
  const WT_DAYS = 14;
  function kd(d){ return keyOf(d) + '(' + WD[d.getDay()] + ')'; }
  function wtDayNum(d){ return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function wtRawEnd(start){
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    d.setDate(d.getDate() + WT_DAYS);
    return d;
  }
  function wtClosed(d){ return d.getDay() === 0 || HMAP.has(keyOf(d)); }
  function wtEnd(start){
    let d = wtRawEnd(start), guard = 0;
    while(wtClosed(d) && guard++ < 60) d = addDays(d, 1);
    return d;
  }
  function wtFirst(base){
    let d = new Date(base.getFullYear(), base.getMonth(), base.getDate()), p, guard = 0;
    while(guard++ < 40){
      p = addDays(d, -1);
      if(wtDayNum(wtEnd(p)) < wtDayNum(base)) break;
      d = p;
    }
    return d;
  }

  /* 화면의 재서비스 4행(기준일·90·60·14) 색 — RV_ROWS 와 같은 값(다크 모드에서도 메신저 카드는 흰 바탕 기준 색) */
  const RV_CARD = [
    { color:'#1E56C4', bg:'#EEF3FC' },
    { color:'#B54F28', bg:'#FBEFE9' },
    { color:'#C4841D', bg:'#FDF5E6' },
    { color:'#2563EB', bg:'#EAF1FE' }
  ];
  const ALL_ACC = '#1E56C4';
  const ALL_INK = '#223049';
  const ALL_DIM = '#4A5A73';
  const ALL_FAINT = '#6E7E96';
  const ALL_LINE = '#DCE5F2';

  /* 지금 기준일(sendKey)로 세 블록을 한 번에 계산 */
  function allState(){
    const base = sendKey ? parseKey(sendKey) : TODAY;
    const diff = Math.round((base - TODAY) / 86400000);
    const dday = diff === 0 ? '오늘 발송' : diff > 0 ? 'D-' + diff : 'D+' + (-diff) + ' 지남';
    const ms = matchesOf(sendKey);
    const st = {
      sendIso: sendKey, wd: WD[base.getDay()], diff: diff, dday: dday,
      title: kd(base) + ' 발송 · 재서비스 · 착하일',
      has: ms.length > 0, tags: [],
      compMain: '', compCnt: '',
      note: '', nextIso: '', nextCompMain: '', nextCompCnt: '', nextHas: false,
      rv: rvRowsData(),
      wtFirst: wtFirst(base), wtEx: wtEnd(base), wtExRaw: wtRawEnd(base)
    };
    st.wtRolled = keyOf(st.wtEx) !== keyOf(st.wtExRaw);
    st.wtUnknown = keyOf(st.wtEx) > LAST_KNOWN;
    if(ms.length){
      const a = ms[0].comp, b = ms[ms.length - 1].comp;
      st.compMain = kd(a) + (ms.length > 1 ? ' ~ ' + kd(b) : '');
      st.compCnt = ms.length + '일치';
      if(ms.length > 1) st.tags.push({ t: ms.length + '일치 일괄', c: 'gold' });
      if(ms.some(p => p.changed)) st.tags.push({ t: '일정 변경', c: 'blue' });
      if(ms.some(p => p.pushed)) st.tags.push({ t: '공휴일 이월 포함', c: 'orange' });
      if(ms.some(p => { const w = p.comp.getDay(); return w === 5 || w === 6 || w === 0; })) st.tags.push({ t: '금·토·일 묶음', c: 'gold' });
      if(sendKey > LAST_KNOWN) st.tags.push({ t: '2028년 공휴일 미반영', c: 'plain' });
    } else {
      const ol = offLabel(sendKey);
      st.note = ol ? '휴일(' + ol + ')이라 발송 없음' : '이 날로 나가는 완결건이 없습니다';
      const nb = nextBiz(sendKey);
      st.nextIso = kd(nb);
      const nms = matchesOf(keyOf(nb));
      if(nms.length){
        const a = nms[0].comp, b = nms[nms.length - 1].comp;
        st.nextCompMain = kd(a) + (nms.length > 1 ? ' ~ ' + kd(b) : '');
        st.nextCompCnt = nms.length + '일치';
        st.nextHas = true;
      }
    }
    return st;
  }
  function allTagPill(tg){
    const map = {
      gold:   ['#C4841D', '#FBF3E3', '#E8D3A8'],
      orange: ['#B54F28', '#FBEEE7', '#EFC9B4'],
      blue:   ['#1E56C4', '#EAF1FE', '#C9DAF3'],
      plain:  ['#4A5A73', '#EEF2F8', '#D8E1EE']
    };
    const c = map[tg.c] || map.plain;
    /* v2.6.11 — 줄 높이(line-height:1.3)를 주어 알약 글자가 위아래 테두리에 닿지 않게 다듬었습니다. */
    return '<span style="' + RC_F + 'display:inline-block;margin:5px 4px 0 0;padding:2px 6px;line-height:1.3;border:1px solid ' + c[2] +
      ';background:' + c[1] + ';border-radius:6px;font-size:9.5px;font-weight:800;color:' + c[0] + ';">' + rcEsc(tg.t) + '</span>';
  }
  function allDdayPill(st){
    const hot = st.diff <= 3;
    return '<span style="' + RC_F + 'display:inline-block;font-size:11px;font-weight:800;' +
      (hot ? 'color:#A9530F;background:#FBEEE7;border:1px solid #EFC9B4;' : 'color:' + ALL_ACC + ';background:#EAF1FE;border:1px solid #C9DAF3;') +
      'border-radius:999px;padding:2px 9px;white-space:nowrap;">' + rcEsc(st.dday) + '</span>';
  }
  /* 메신저에 붙여넣는 한 장 카드 HTML — 바깥 표 1개(360px) · 안쪽은 모두 인라인 style (revCardHtml 컨벤션) */
  function allCardHtml(st){
    const F = RC_F;
    const kw = 'white-space:normal;word-break:keep-all;';
    let r = '';

    /* 제목 띠 — 2027-01-04(월) 발송 · 재서비스 · 착하일 */
    r += '<tr><td colspan="2" style="' + F + 'background:' + ALL_ACC + ';color:#FFFFFF;font-size:13.5px;font-weight:800;letter-spacing:-.02em;' +
      'line-height:1.3;padding:8px 11px;border-radius:10px;' + kw + '">' + rcEsc(st.title) + '</td></tr>';

    /* ① 발송 예정일 (해피콜 대상) */
    r += '<tr><td style="' + F + 'padding-top:11px;font-size:11px;font-weight:800;color:' + ALL_ACC + ';white-space:nowrap;">' +
      '① 발송 예정일 <span style="font-weight:700;color:' + ALL_FAINT + ';">· 해피콜 대상</span></td>' +
      '<td align="right" style="' + F + 'padding-top:11px;white-space:nowrap;padding-left:8px;">' + allDdayPill(st) + '</td></tr>';
    r += '<tr><td colspan="2" style="' + F + 'padding-top:4px;font-size:24px;line-height:1.12;font-weight:800;letter-spacing:-.03em;color:' + ALL_INK + ';white-space:nowrap;">' +
      rcEsc(st.sendIso) + '<span style="display:inline-block;margin-left:6px;font-size:12px;font-weight:800;color:#FFFFFF;background:' + ALL_ACC +
      ';border-radius:6px;padding:1px 6px;vertical-align:middle;">' + rcEsc(st.wd) + '</span></td></tr>';
    if(st.has){
      r += '<tr><td colspan="2" style="' + F + 'padding-top:5px;font-size:12px;font-weight:700;color:' + ALL_DIM + ';line-height:1.45;' + kw + '">' +
        '수리 완결일 <span style="font-weight:800;color:#B54F28;">' + rcEsc(st.compMain) + '</span>' +
        ' · <span style="font-weight:800;color:' + ALL_INK + ';">' + rcEsc(st.compCnt) + '</span></td></tr>';
      if(st.tags.length){
        r += '<tr><td colspan="2" style="' + F + 'white-space:normal;word-break:keep-all;font-size:1px;line-height:1px;">' + st.tags.map(allTagPill).join('') + '</td></tr>';
      }
    } else {
      r += '<tr><td colspan="2" style="' + F + 'padding-top:5px;font-size:12px;font-weight:800;color:#A9530F;line-height:1.45;' + kw + '">' + rcEsc(st.note) + '</td></tr>';
      r += '<tr><td colspan="2" style="' + F + 'padding-top:4px;font-size:12px;font-weight:700;color:' + ALL_DIM + ';line-height:1.45;' + kw + '">' +
        '다음 발송 영업일 <span style="font-weight:800;color:' + ALL_ACC + ';">' + rcEsc(st.nextIso) + '</span></td></tr>';
      if(st.nextHas){
        r += '<tr><td colspan="2" style="' + F + 'padding-top:2px;font-size:12px;font-weight:700;color:' + ALL_DIM + ';line-height:1.45;' + kw + '">' +
          '대상 완결일 <span style="font-weight:800;color:#B54F28;">' + rcEsc(st.nextCompMain) + '</span>' +
          ' · <span style="font-weight:800;color:' + ALL_INK + ';">' + rcEsc(st.nextCompCnt) + '</span></td></tr>';
      } else {
        r += '<tr><td colspan="2" style="' + F + 'padding-top:2px;font-size:12px;font-weight:700;color:' + ALL_FAINT + ';line-height:1.45;' + kw + '">대상 완결건 없음</td></tr>';
      }
    }

    /* 구분선 */
    r += '<tr><td colspan="2" style="' + F + 'padding-top:10px;"><div style="border-top:1px solid ' + ALL_LINE + ';font-size:1px;line-height:1px;">&nbsp;</div></td></tr>';

    /* ② 재서비스 90일 內 기간 — 기준일 sendKey */
    r += '<tr><td style="' + F + 'padding-top:10px;font-size:11px;font-weight:800;color:' + ALL_ACC + ';white-space:nowrap;">② 재서비스 90일 內 기간</td>' +
      '<td align="right" style="' + F + 'padding-top:10px;padding-left:8px;font-size:10px;font-weight:700;color:' + ALL_FAINT + ';white-space:nowrap;">기준일 ' + rcEsc(st.sendIso) + '</td></tr>';
    {
      const labels = ['90일초과 재서비스', '60일초과 재서비스', '14일초과 재서비스'];
      let rows = '';
      for(let i = 1; i < st.rv.length; i++){
        const rv = st.rv[i];
        const c = RV_CARD[i] || RV_CARD[1];
        rows += '<tr>' +
          '<td width="122" style="width:122px;' + F + 'padding:3px 0;font-size:11px;font-weight:700;color:' + ALL_DIM + ';white-space:nowrap;">' + rcEsc(labels[i - 1] || rv.label) + '</td>' +
          '<td style="' + F + 'padding:3px 0;font-size:12.5px;font-weight:800;color:' + c.color + ';white-space:nowrap;">' + rcEsc(rv.val) +
          ' <span style="font-size:11px;font-weight:600;color:' + ALL_DIM + ';">부터</span></td></tr>';
      }
      r += '<tr><td colspan="2" style="' + F + 'padding-top:4px;"><table border="0" cellpadding="0" cellspacing="0" width="100%" style="width:100%;border-collapse:collapse;">' + rows + '</table></td></tr>';
    }

    /* 구분선 */
    r += '<tr><td colspan="2" style="' + F + 'padding-top:10px;"><div style="border-top:1px solid ' + ALL_LINE + ';font-size:1px;line-height:1px;">&nbsp;</div></td></tr>';

    /* ③ 착하기간 (14일 · 불량판정서) — 기준일 sendKey · home.js wtFirst 와 같은 계산 */
    r += '<tr><td style="' + F + 'padding-top:10px;font-size:11px;font-weight:800;color:' + ALL_ACC + ';white-space:nowrap;">③ 착하기간 ' +
      '<span style="font-weight:700;color:' + ALL_FAINT + ';">14일 · 불량판정서</span></td>' +
      '<td align="right" style="' + F + 'padding-top:10px;padding-left:8px;font-size:10px;font-weight:700;color:' + ALL_FAINT + ';white-space:nowrap;">기준일 ' + rcEsc(st.sendIso) + '</td></tr>';
    r += '<tr><td colspan="2" style="' + F + 'padding-top:5px;font-size:12px;font-weight:700;color:' + ALL_DIM + ';line-height:1.45;' + kw + '">' +
      '가능 개통일 <span style="font-size:14.5px;font-weight:800;color:' + ALL_ACC + ';">' + rcEsc(kd(st.wtFirst)) + '</span> 이후 개통건까지 가능</td></tr>';
    r += '<tr><td colspan="2" style="' + F + 'padding-top:3px;font-size:10.5px;font-weight:600;color:' + ALL_FAINT + ';line-height:1.45;' + kw + '">' +
      '개통일 +14일 · 막날이 일·공휴일이면 다음 영업일 이월' + (st.wtUnknown ? ' · 2028년 공휴일 미반영' : '') + '</td></tr>';
    r += '<tr><td colspan="2" style="' + F + 'padding-top:3px;font-size:11.5px;font-weight:700;color:' + ALL_DIM + ';line-height:1.45;' + kw + '">' +
      '예) ' + rcEsc(kd(parseKey(st.sendIso))) + ' 개통 → <span style="font-weight:800;color:' + ALL_INK + ';">' + rcEsc(kd(st.wtEx)) + '</span>까지' +
      (st.wtRolled ? ' <span style="font-weight:600;color:' + ALL_FAINT + ';">(일·공휴일 이월)</span>' : '') + '</td></tr>';

    return '<table border="0" cellpadding="0" cellspacing="0" width="360" style="width:360px;border-collapse:separate;border-spacing:0;background:#F6F8FC;border:1px solid #D5E1F4;border-radius:14px;' + F +
      'mso-table-lspace:0pt;mso-table-rspace:0pt;">' +
      '<tr><td style="padding:12px 14px 13px;border-radius:14px;">' +
      '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="width:100%;border-collapse:collapse;">' +
      r + '</table></td></tr></table>';
  }
  /* 평문 폴백 — 메신저 표가 막힌 환경에서도 세 블록이 그대로 읽히게 */
  function allPlainText(st){
    const L = [];
    L.push(st.title);
    L.push('');
    L.push('① 발송 예정일 (해피콜 대상)');
    L.push('· 발송일 : ' + kd(parseKey(st.sendIso)) + ' · ' + st.dday);
    if(st.has){
      L.push('· 수리 완결일 : ' + st.compMain + ' · ' + st.compCnt);
      if(st.tags.length) L.push('· 참고 : ' + st.tags.map(x => x.t).join(' · '));
    } else {
      L.push('· 안내 : ' + st.note);
      L.push('· 다음 발송 영업일 : ' + st.nextIso);
      L.push('· 대상 완결일 : ' + (st.nextHas ? (st.nextCompMain + ' · ' + st.nextCompCnt) : '대상 완결건 없음'));
    }
    L.push('');
    L.push('② 재서비스 90일 內 기간 (기준일 ' + st.sendIso + ')');
    for(let i = 1; i < st.rv.length; i++) L.push('· ' + st.rv[i].label + ' : ' + st.rv[i].val + ' 부터');
    L.push('');
    L.push('③ 착하기간 (14일 · 불량판정서) · 기준일 ' + st.sendIso);
    L.push('· 가능 개통일 : ' + kd(st.wtFirst) + ' 이후 개통건까지 가능');
    L.push('· 개통일 +14일 · 막날이 일·공휴일이면 다음 영업일 이월' + (st.wtUnknown ? ' · 2028년 공휴일 미반영' : ''));
    L.push('· 예) ' + kd(parseKey(st.sendIso)) + ' 개통 → ' + kd(st.wtEx) + '까지' + (st.wtRolled ? ' (일·공휴일 이월)' : ''));
    return L.join('\n');
  }

  /* ══ v26120 · [통합 한 장 그림] — allCanvas() ═══════════════════════════════
     ① 발송 예정일(해피콜 대상) + ② 재서비스 90일 內 기간 + ③ 착하기간(14일 · 불량판정서)을
     한 장 PNG 그림으로 그립니다. 폭 420px 기준 · 2배 해상도(840px) · Pretendard/맑은고딕.
     · 값은 화면·통합 카드(allState)와 같은 것(발송일 · 수리 완결일 · 참고 태그 · 재서비스 3행 ·
       가능 개통일 · 이월 기준 · 만료 예)을 그대로 씁니다.
     · 색은 라이트 카드 + 포인트 블루 1색, 테두리 남발 없이 옅은 틴트와 구분선만 씁니다. */
  function allCanvas(st){
    st = st || allState();
    const W = 420, S = 2, PAD = 22, INNER = W - PAD * 2;
    const mc = document.createElement('canvas').getContext('2d');
    if(!mc) return null;
    const FAM = "'Pretendard Variable', Pretendard, 'Malgun Gothic', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";
    const font = (w, s) => w + ' ' + s + 'px ' + FAM;
    const tw = (t, w, s) => { mc.font = font(w, s); return mc.measureText(String(t == null ? '' : t)).width; };
    const ACC = '#1E56C4', INK = '#182338', INK2 = '#223049', DIM = '#4A5A73', FAINT = '#6E7E96', CORAL = '#A9530F';
    const LINE = '#DCE5F2';

    const ops = [];
    let y = PAD;

    /* 글씨 조각(runs)을 단어 단위로 줄바꿈 배치 — 조각마다 굵기·크기·색을 따로 */
    function wrapRuns(runs, maxW){
      const toks = [];
      runs.forEach(r => {
        String(r.t == null ? '' : r.t).split(/(\s+)/).forEach(p => {
          if(p) toks.push({ t:p, r:r, sp:/^\s+$/.test(p), w:tw(p, r.w, r.s) });
        });
      });
      const lines = [];
      let cur = [], cw = 0;
      toks.forEach(tk => {
        if(tk.sp && !cur.length) return;
        if(!tk.sp && cur.length && cw + tk.w > maxW + 0.5){
          while(cur.length && cur[cur.length - 1].sp){ cw -= cur.pop().w; }
          lines.push({ toks:cur });
          cur = []; cw = 0;
        }
        cur.push(tk); cw += tk.w;
      });
      while(cur.length && cur[cur.length - 1].sp){ cur.pop(); }
      if(cur.length) lines.push({ toks:cur });
      return lines;
    }
    function drawLine(ctx, ln, x, cy){
      let cx = x;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ln.toks.forEach(tk => {
        ctx.font = font(tk.r.w, tk.r.s);
        ctx.fillStyle = tk.r.c || INK2;
        ctx.fillText(tk.t, cx, cy);
        cx += tk.w;
      });
      ctx.textBaseline = 'alphabetic';
    }
    function textBlock(runs, y0, lineH){
      const lines = wrapRuns(runs, INNER);
      ops.push(ctx => lines.forEach((ln, i) => drawLine(ctx, ln, PAD, y0 + lineH * i + lineH / 2)));
      return lines.length * lineH;
    }
    function divider(){
      y += 14;
      const ly = Math.round(y) + 0.5;
      ops.push(ctx => {
        ctx.strokeStyle = LINE; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(PAD, ly); ctx.lineTo(W - PAD, ly); ctx.stroke();
      });
      y += 14;
    }
    function secHead(y0, left, sub, right){
      ops.push(ctx => {
        const cy = y0 + 12;
        ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.font = font(800, 13); ctx.fillStyle = ACC;
        ctx.fillText(left, PAD, cy);
        const lw = ctx.measureText(left).width;
        if(sub){
          ctx.font = font(700, 12.5); ctx.fillStyle = FAINT;
          ctx.fillText(sub, PAD + lw, cy + 0.5);
        }
        if(right){
          ctx.font = font(700, 11.5); ctx.textAlign = 'right';
          ctx.fillText(right, W - PAD, cy + 0.5);
        }
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      });
    }

    /* 0) 제목 띠 — 2027-01-04(월) 발송 · 재서비스 · 착하일 */
    const bandY = y, bandH = 44;
    let bandFs = 15.5;
    while(bandFs > 11.5 && tw(st.title, 800, bandFs) > INNER - 32) bandFs -= 0.5;
    ops.push(ctx => {
      const g = ctx.createLinearGradient(PAD, bandY, W - PAD, bandY);
      g.addColorStop(0, '#2A63D6'); g.addColorStop(1, ACC);
      cvRound(ctx, PAD, bandY, INNER, bandH, 12);
      ctx.fillStyle = g; ctx.fill();
      ctx.font = font(800, bandFs); ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(st.title, PAD + 16, bandY + bandH / 2 + 0.5);
      ctx.textBaseline = 'alphabetic';
    });
    y += bandH + 16;

    /* ① 발송 예정일 (해피콜 대상) — 소제목 + D-day 알약 */
    const h1Y = y;
    const ddHot = st.diff <= 3;
    const ddH = 24, ddW = Math.round(tw(st.dday, 800, 11.5) + 20);
    ops.push(ctx => {
      const cy = h1Y + ddH / 2;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = font(800, 13); ctx.fillStyle = ACC;
      const a = '① 발송 예정일'; ctx.fillText(a, PAD, cy);
      const aw = ctx.measureText(a).width;
      ctx.font = font(700, 12.5); ctx.fillStyle = FAINT;
      ctx.fillText(' · 해피콜 대상', PAD + aw, cy + 0.5);
      cvRound(ctx, W - PAD - ddW, h1Y, ddW, ddH, ddH / 2);
      ctx.fillStyle = ddHot ? '#FBEEE7' : '#EAF1FE'; ctx.fill();
      ctx.font = font(800, 11.5); ctx.fillStyle = ddHot ? CORAL : ACC;
      ctx.textAlign = 'center';
      ctx.fillText(st.dday, W - PAD - ddW / 2, cy + 0.5);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    });
    y += ddH + 9;

    /* 큰 발송일 + 요일 배지 */
    const dFs = 34, dH = 42, wdFs = 15, wdH = 26;
    const dateY = y;
    const dW = tw(st.sendIso, 800, dFs);
    const wdW = Math.round(tw(st.wd, 800, wdFs) + 16);
    ops.push(ctx => {
      const cy = dateY + dH / 2;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = font(800, dFs); ctx.fillStyle = INK;
      ctx.fillText(st.sendIso, PAD, cy + 1);
      const bx = PAD + dW + 8, by = cy - wdH / 2;
      cvRound(ctx, bx, by, wdW, wdH, 8);
      ctx.fillStyle = ACC; ctx.fill();
      ctx.font = font(800, wdFs); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
      ctx.fillText(st.wd, bx + wdW / 2, cy + 0.5);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    });
    y += dH + 4;

    /* 수리 완결일 · 참고 태그 / 휴일이면 안내 + 다음 영업일 + 대상 완결일 */
    if(st.has){
      y += textBlock([
        { t:'수리 완결일 ', w:700, s:14, c:DIM },
        { t:st.compMain, w:800, s:14, c:'#B54F28' },
        { t:' · ', w:700, s:14, c:DIM },
        { t:st.compCnt, w:800, s:14, c:INK }
      ], y, 22);
      y += 6;
      if(st.tags.length){
        const tMap = {
          gold:   ['#C4841D', '#FBF3E3'],
          orange: ['#B54F28', '#FBEEE7'],
          blue:   [ACC, '#EAF1FE'],
          plain:  [DIM, '#EEF2F8']
        };
        const ph = 25, pfs = 11.5, px = 10, gap = 6, lg = 6;
        const pills = st.tags.map(tg => ({ t:tg.t, c:tMap[tg.c] || tMap.plain, w:Math.round(tw(tg.t, 800, pfs) + px * 2) }));
        let px0 = PAD, py = y;
        const pos = [];
        pills.forEach(p => {
          if(px0 + p.w > PAD + INNER + 0.5){ px0 = PAD; py += ph + lg; }
          pos.push({ p:p, x:px0, y:py });
          px0 += p.w + gap;
        });
        ops.push(ctx => {
          pos.forEach(o => {
            cvRound(ctx, o.x, o.y, o.p.w, ph, 8);
            ctx.fillStyle = o.p.c[1]; ctx.fill();
            ctx.font = font(800, pfs); ctx.fillStyle = o.p.c[0];
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(o.p.t, o.x + o.p.w / 2, o.y + ph / 2 + 0.5);
          });
          ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        });
        y = py + ph;
      }
    } else {
      y += textBlock([{ t:st.note, w:800, s:13.5, c:CORAL }], y, 22);
      y += 3;
      y += textBlock([
        { t:'다음 발송 영업일 ', w:700, s:14, c:DIM },
        { t:st.nextIso, w:800, s:14, c:ACC }
      ], y, 22);
      y += 2;
      if(st.nextHas){
        y += textBlock([
          { t:'대상 완결일 ', w:700, s:14, c:DIM },
          { t:st.nextCompMain, w:800, s:14, c:'#B54F28' },
          { t:' · ', w:700, s:14, c:DIM },
          { t:st.nextCompCnt, w:800, s:14, c:INK }
        ], y, 22);
      } else {
        y += textBlock([{ t:'대상 완결건 없음', w:700, s:14, c:FAINT }], y, 22);
      }
    }
    divider();

    /* ② 재서비스 90일 內 기간 — 기준일 sendKey · 90일/60일/14일초과 3행 */
    secHead(y, '② 재서비스 90일 內 기간', '', '기준일 ' + st.sendIso);
    y += 24 + 9;
    {
      const RH = 42, GAP = 7;
      for(let i = 1; i < st.rv.length; i++){
        const rv = st.rv[i], c = RV_CARD[i] || RV_CARD[1];
        const ry = y;
        ops.push(ctx => {
          cvRound(ctx, PAD, ry, INNER, RH, 10);
          ctx.fillStyle = cvRgba(c.color, 0.085); ctx.fill();
          cvRound(ctx, PAD + 13, ry + 11, 3, RH - 22, 1.5);
          ctx.fillStyle = c.color; ctx.fill();
          const cy = ry + RH / 2;
          ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
          ctx.font = font(700, 14); ctx.fillStyle = DIM;
          ctx.fillText(rv.label, PAD + 27, cy + 0.5);
          const lw = ctx.measureText(rv.label).width;
          ctx.font = font(800, 18); ctx.fillStyle = c.color;
          ctx.fillText(rv.val, PAD + 27 + lw + 8, cy);
          const vw = ctx.measureText(rv.val).width;
          ctx.font = font(600, 13.5); ctx.fillStyle = DIM;
          ctx.fillText(' 부터', PAD + 27 + lw + 8 + vw, cy + 0.5);
          ctx.textBaseline = 'alphabetic';
        });
        y += RH + GAP;
      }
      y -= GAP;
    }
    divider();

    /* ③ 착하기간 (14일 · 불량판정서) — 기준일 sendKey · home.js wtFirst · wtEnd 와 같은 계산 */
    secHead(y, '③ 착하기간', ' 14일 · 불량판정서', '기준일 ' + st.sendIso);
    y += 24 + 9;
    y += textBlock([
      { t:'가능 개통일 ', w:700, s:14, c:DIM },
      { t:kd(st.wtFirst), w:800, s:17, c:ACC },
      { t:' 이후 개통건까지 가능', w:700, s:14, c:DIM }
    ], y, 24);
    y += 3;
    y += textBlock([
      { t:'개통일 +14일 · 막날이 일·공휴일이면 다음 영업일 이월' + (st.wtUnknown ? ' · 2028년 공휴일 미반영' : ''), w:600, s:12, c:FAINT }
    ], y, 18);
    y += 3;
    {
      const ex = [
        { t:'예) ', w:700, s:13.5, c:DIM },
        { t:kd(parseKey(st.sendIso)) + ' 개통 → ', w:700, s:13.5, c:DIM },
        { t:kd(st.wtEx), w:800, s:13.5, c:INK2 },
        { t:'까지', w:700, s:13.5, c:DIM }
      ];
      if(st.wtRolled) ex.push({ t:' (일·공휴일 이월)', w:600, s:12.5, c:FAINT });
      y += textBlock(ex, y, 20);
    }

    const H = Math.round(y + PAD);
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * S);
    cv.height = Math.round(H * S);
    const ctx = cv.getContext('2d');
    if(!ctx) return null;
    ctx.scale(S, S);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(1, '#F3F7FD');
    cvRound(ctx, 0.5, 0.5, W - 1, H - 1, 18);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = 'rgba(30,86,196,.16)';
    ctx.lineWidth = 1; ctx.stroke();
    ctx.save();
    cvRound(ctx, 0.5, 0.5, W - 1, H - 1, 18);
    ctx.clip();
    ops.forEach(fn => { try { fn(ctx); } catch(e){ try { console.warn('[allCanvas]', e); } catch(e2){} } });
    ctx.restore();
    return cv;
  }

  /* rows — 런처 브릿지의 RTF · XML · 평문이 모두 이 rows 로 만들어집니다(카드 HTML 은 html 로) */
  function allRowsData(st){
    const rows = [];
    const R = (label, val, tail, color, bg) => rows.push({ label: label, val: val || '', tail: tail || '', color: color || '#182338', bg: bg || '#FFFFFF' });
    R('① 발송 예정일 (해피콜 대상)', '', '', ALL_ACC, '#EAF1FE');
    R('발송일', kd(parseKey(st.sendIso)), ' · ' + st.dday, ALL_ACC, '#EEF3FC');
    if(st.has){
      R('수리 완결일', st.compMain, ' · ' + st.compCnt, '#B54F28', '#FBEFE9');
      if(st.tags.length) R('참고', st.tags.map(x => x.t).join(' · '), '', ALL_DIM, '#F2F5F9');
    } else {
      R('안내', st.note, '', '#B54F28', '#FBEFE9');
      R('다음 발송 영업일', st.nextIso, '', ALL_ACC, '#EEF3FC');
      R('대상 완결일', st.nextHas ? st.nextCompMain : '대상 완결건 없음', st.nextHas ? (' · ' + st.nextCompCnt) : '', '#B54F28', '#FBEFE9');
    }
    R('② 재서비스 90일 內 기간', '', '', ALL_ACC, '#EAF1FE');
    for(let i = 0; i < st.rv.length; i++){
      const rv = st.rv[i], c = RV_CARD[i] || RV_CARD[0];
      R(rv.label, rv.val, i === 0 ? ' 입니다' : ' 부터', c.color, c.bg);
    }
    R('③ 착하기간 (14일 · 불량판정서)', '', '', ALL_ACC, '#EAF1FE');
    R('가능 개통일', kd(st.wtFirst), ' 이후 개통건까지 가능', ALL_ACC, '#EEF3FC');
    R('이월 기준', '개통일 +14일 · 막날이 일·공휴일이면 다음 영업일 이월' + (st.wtUnknown ? ' · 2028년 공휴일 미반영' : ''), '', ALL_DIM, '#F2F5F9');
    R('착하일 만료 예', kd(parseKey(st.sendIso)) + ' 개통 → ' + kd(st.wtEx) + '까지' + (st.wtRolled ? ' (일·공휴일 이월)' : ''), '', ALL_INK, '#F6F8FC');
    return rows;
  }
  /* [통합 한 장 그림] 버튼 (v26120) — 기존 [그림] 과 같은 이미지 길 그대로:
     1순위 런처 그림 브릿지 → 2순위 브라우저 이미지 클립보드 → 3순위 PNG 파일 저장.
     PNG 생성 자체가 실패할 때만 예전 표/평문 복사로 넘어갑니다. */
  const elRevCopyOne = document.getElementById('revCopyOne');
  if(elRevCopyOne){
    elRevCopyOne.setAttribute('title', '발송 예정일 · 재서비스 90일 · 착하기간을 한 장 그림으로 복사 — 붙여넣기가 안 되면 PNG 파일로 저장합니다');
    elRevCopyOne.addEventListener('click', () => {
      const st = allState();
      const cv = allCanvas(st);
      if(!cv){
        copyExcelStyled(allRowsData(st), st.title, allPlainText(st), elRevCopyOne, allCardHtml(st));
        return;
      }
      copyCanvasToNativeOrWeb(cv, allPlainText(st), elRevCopyOne, { name:'발송-재서비스-착하일-' + st.sendIso });
    });
  }

  function mondayOf(d){
    const w = d.getDay();
    return addDays(d, w === 0 ? -6 : 1 - w);
  }

  function weekAnchor(){
    const ms = matchesOf(sendKey);
    return ms.length ? keyOf(ms[0].comp) : sendKey;
  }

  function renderWeek(){
    const anchor = parseKey(weekAnchor());
    const start = addDays(mondayOf(anchor), weekOffset * 7);
    const end = addDays(start, 6);
    elWkLabel.textContent = md(start) + ' – ' + md(end);

    let html = '';
    for(let i = 0; i < 7; i++){
      const d = addDays(start, i);
      const p = plan(keyOf(d));
      const wd = d.getDay();
      const gold = wd === 5 || wd === 6 || wd === 0;
      /* v2218 — 주간 표의 파란 테두리는 '오늘 발송 줄'입니다.
         전에는 위 발송일(sendKey, 기본값 내일)을 따라가서 화면을 열면 늘 내일 줄에 테두리가 쳤습니다.
         (발송일 기본값 자체는 그대로 내일 — 01 해피콜 계산 기준입니다.) */
      const sel = keyOf(p.send) === keyOf(TODAY);
      const hn = HMAP.get(keyOf(d)) || '';
      html += '<div class="wrow' + (gold ? ' gold' : '') + (sel ? ' sel' : '') + '">' +
        '<span class="wc"><b>' + md(d) + '</b><em>' + WD[wd] + '</em>' + (hn ? '<span class="hh">' + hn + '</span>' : '') + '</span>' +
        '<span class="ws"><b>' + md(p.send) + '</b><em>' + WD[p.send.getDay()] + '</em>' +
          (p.changed ? '<span class="hb chg">변경</span>' : p.pushed ? '<span class="hb">이월</span>' : '') + '</span>' +
      '</div>';
    }
    elBody.innerHTML = html;
  }

  /* v2299 — 12/28~31 조사일정 변경 안내 상자 (날짜만 표기) */
  function renderChange(){
    const box = document.getElementById('schChg');
    const list = document.getElementById('schChgList');
    if(!box || !list) return;
    const cells = Object.keys(SCHED_CHANGE).sort().map(sendK => {
      const sd = parseKey(sendK);
      const comps = SCHED_CHANGE[sendK].map(parseKey);
      const a = comps[0], b = comps[comps.length - 1];
      const span = comps.length > 1
        ? mdp(a) + '(' + WD[a.getDay()] + ')~' + mdp(b) + '(' + WD[b.getDay()] + ')'
        : mdp(a) + '(' + WD[a.getDay()] + ')';
      return '<span><b>' + mdp(sd) + '(' + WD[sd.getDay()] + ') 조사</b> → ' + span + ' 완결건</span>';
    });
    list.innerHTML = cells.join('');
    box.hidden = false;
  }

  function renderHolidays(){
    document.getElementById('hlist').innerHTML = HOLIDAYS.map(h => {
      const d = parseKey(h[0]);
      const we = isWE(d);
      const sub = h[1].indexOf('대체') === 0;
      const day = h[0].slice(5).replace('-', '.');
      return '<div class="hrow' + (we ? ' we' : '') + (sub ? ' sub' : '') + '" title="' + h[0] + ' ' + WD[d.getDay()] + ' ' + h[1] + '">' +
        '<span class="hd">' + day + '</span><span class="hw">' + WD[d.getDay()] + '</span><span class="hn">' + h[1] + '</span>' +
      '</div>';
    }).join('');
  }

  function paintQuick(){
    const t = keyOf(TODAY), tm = keyOf(addDays(TODAY, 1));
    document.querySelectorAll('#schCalc .qb').forEach(b => {
      const q = b.dataset.q;
      b.classList.toggle('on', (q === 'today' && sendKey === t) || (q === 'tomorrow' && sendKey === tm));
    });
  }

  function render(){
    renderRev();
    renderResv();
    renderWeek();
    paintQuick();
  }

  function setSend(v){
    if(!v) return;
    sendKey = v;
    weekOffset = 0;
    if(elDate.value !== v) elDate.value = v;
    render();
  }

  elDate.value = sendKey;
  elDate.addEventListener('change', () => setSend(elDate.value));
  elDate.addEventListener('input', () => { if(elDate.value) setSend(elDate.value); });

  document.querySelectorAll('#schCalc .qb').forEach(b => {
    b.addEventListener('click', () => {
      const q = b.dataset.q;
      const base = sendKey ? parseKey(sendKey) : TODAY;
      const next = q === 'today' ? TODAY : q === 'tomorrow' ? addDays(TODAY, 1) : addDays(base, q === '-1' ? -1 : 1);
      setSend(keyOf(next));
      try { if(navigator.vibrate) navigator.vibrate(8); } catch(e){}
    });
  });

  /* 완결일 칩 누르면 복사 */
  [elRevChips, elRevNextChips].forEach(box => {
    box.addEventListener('click', e => {
      const c = e.target.closest('.chip');
      if(!c || !c.dataset.copy) return;
      const d = parseKey(c.dataset.copy);
      copyText(c.dataset.copy + '(' + WD[d.getDay()] + ')');
    });
  });

  document.getElementById('wkPrev').addEventListener('click', () => {
    if(weekOffset <= -26) return;
    weekOffset--; renderWeek();
  });
  document.getElementById('wkNext').addEventListener('click', () => {
    if(weekOffset >= 26) return;
    weekOffset++; renderWeek();
  });

  /* ══ v22107 · 03 자급제폰 27개월 초과 — 100% 로컬 계산 (외부 요청 0건 · 입력값 저장 안 함) ══════════
     · 제조일·개통일 + 27개월(월말 클램프)이 오늘보다 전이거나 같으면 초과(구입증빙 필요), 이후면 이내.
     · '오늘'은 이 스크립트가 열릴 때의 브라우저 날짜(TODAY)를 그대로 씁니다. */
  const jmEls = {
    cut: document.getElementById('jmCut'),
    cutBadge: document.getElementById('jmCutBadge'),
    cutNote: document.getElementById('jmCutNote'),
    input: document.getElementById('jmInput'),
    cal: document.getElementById('jmCalBtn'),
    date: document.getElementById('jmDate'),
    res: document.getElementById('jmRes'),
    box: document.getElementById('jmRBox'),
    badge: document.getElementById('jmBadge'),
    big: document.getElementById('jmBig'),
    small: document.getElementById('jmSmall'),
    copy: document.getElementById('jmCopy'),
    msg: document.getElementById('jmMsg'),
    eg: document.getElementById('jmEg')
  };
  function jmIso(d){ return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function jmDays(a, b){  /* b − a (일) — 시간대·서머타임 영향 없는 순수 날짜 차이 */
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  }
  /* 월 더하기 — 그 달에 같은 날이 없으면 그 달 마지막 날로 클램프 (setMonth 오버플로 버그 방지)
     예) 2024-07-31 + 27개월 → 2026-10-31 · 2024-05-31 + 27개월 → 2026-08-31 · 2023-11-30 + 27개월 → 2026-02-28 */
  function jmAddMonths(date, months){
    const y = date.getFullYear(), m = date.getMonth() + months, d = date.getDate();
    const first = new Date(y, m, 1);
    const ty = first.getFullYear(), tm = first.getMonth();
    const last = new Date(ty, tm + 1, 0).getDate();
    return new Date(ty, tm, Math.min(d, last));
  }
  /* '20240701' · '240701' · '2024-07-01' · '2024.7.1' · '2024/07/01' · '2024 07 01' → Date (없으면 null) */
  function jmParse(raw){
    const text = String(raw == null ? '' : raw).trim();
    if(!text) return null;
    let y, mo, da;
    const parts = text.split(/[\s\-./]+/).filter(Boolean);
    if(parts.length === 3){
      if(!/^\d{2}$|^\d{4}$/.test(parts[0]) || !/^\d{1,2}$/.test(parts[1]) || !/^\d{1,2}$/.test(parts[2])) return null;
      y = parseInt(parts[0], 10); if(parts[0].length === 2) y += 2000;
      mo = parseInt(parts[1], 10); da = parseInt(parts[2], 10);
    } else if(parts.length === 1){
      const s = parts[0];
      if(!/^\d{6}$/.test(s) && !/^\d{8}$/.test(s)) return null;
      if(s.length === 6){ y = 2000 + parseInt(s.slice(0, 2), 10); mo = parseInt(s.slice(2, 4), 10); da = parseInt(s.slice(4, 6), 10); }
      else { y = parseInt(s.slice(0, 4), 10); mo = parseInt(s.slice(4, 6), 10); da = parseInt(s.slice(6, 8), 10); }
    } else return null;
    if(y < 2000 || y > 2100 || mo < 1 || mo > 12 || da < 1) return null;
    if(da > new Date(y, mo, 0).getDate()) return null;
    return new Date(y, mo - 1, da);
  }
  /* 오늘 기준 경계일 = '이 날 이전(당일 포함)' 이면 초과인 가장 늦은 날짜.
     보통 오늘 − 27개월 그대로지만, 오늘이 31일이고 27개월 전 달이 짧으면(예: 2026-12-31 → 9월 30일)
     +1일 보정해 만료일이 오늘과 같은 날(경계일)이 되게 맞춥니다. */
  function jmCutoff(today){
    let c = jmAddMonths(today, -27), guard = 0;
    while(jmDays(jmAddMonths(addDays(c, 1), 27), today) >= 0 && guard++ < 4) c = addDays(c, 1);
    return c;
  }
  /* 판정 — 오늘(today) 기준 27개월 경과 여부 */
  function jmJudge(raw, today){
    const t = today || TODAY;
    const d = jmParse(raw);
    if(!d) return { ok: false };
    const exp = jmAddMonths(d, 27);
    const diff = jmDays(exp, t);   /* +면 만료일이 오늘보다 지남(초과) · 0이면 경계일(초과) · −면 아직 이내 */
    const iso = jmIso(d), expIso = jmIso(exp);
    if(diff >= 0){
      const big = diff === 0 ? '27개월 경계일 (초과)' : '27개월 초과 +' + diff + '일';
      const copy = diff === 0
        ? iso + ' 제조·개통 기준 27개월 경계일(초과)입니다. 만료일 ' + expIso + ' — 구입증빙이 필요합니다.'
        : iso + ' 제조·개통 기준 27개월 초과입니다. 만료일 ' + expIso + ' · 오늘 기준 +' + diff + '일 — 구입증빙이 필요합니다.';
      return { ok: true, cls: 'over', iso: iso, expiry: expIso, diff: diff, big: big,
               small: '만료일 ' + expIso + ' · ' + iso + ' + 27개월', copy: copy };
    }
    const dd = -diff;
    return { ok: true, cls: 'within', iso: iso, expiry: expIso, diff: diff, big: '27개월 이내 (D-' + dd + ')',
             small: '만료일 ' + expIso + ' · ' + iso + ' + 27개월',
             copy: iso + ' 제조·개통 기준 27개월 이내입니다. 만료일 ' + expIso + ' · 오늘 기준 D-' + dd };
  }
  let jmCur = null;   /* 마지막 판정 결과 (복사 버튼용) */
  let jmCopyTimer = null;
  function jmRender(){
    if(!jmEls.input) return;
    const raw = jmEls.input.value.trim();
    jmCur = null;
    jmEls.msg.hidden = true;
    jmEls.res.hidden = true;
    jmEls.input.classList.remove('bad');
    if(!raw) return;
    const r = jmJudge(raw);
    if(!r.ok){
      jmEls.input.classList.add('bad');
      jmEls.msg.hidden = false;
      return;
    }
    jmCur = r;
    const within = r.cls === 'within';
    jmEls.box.classList.toggle('within', within);
    jmEls.badge.className = 'jm-badge ' + (within ? 'within' : 'over');
    jmEls.badge.textContent = within ? '이내' : '초과';
    jmEls.big.textContent = r.big;
    jmEls.small.textContent = r.small;
    jmEls.res.hidden = false;
    const pd = jmParse(raw);
    if(pd) jmEls.date.value = jmIso(pd);
  }
  function jmInit(){
    if(!jmEls.cut || !jmEls.input) return;
    const cut = jmCutoff(TODAY), cutIso = jmIso(cut), nextIso = jmIso(addDays(cut, 1));
    jmEls.cut.textContent = cutIso;
    jmEls.cutNote.textContent = '오늘 − 27개월로 매일 자동 계산 · ' + cutIso + ' 이전(당일 포함)이면 구입증빙 필요 (' + nextIso + ' 이후는 이내)';
    /* 오늘 날짜 기준 예시 두 줄 (초과·이내) — 매일 다시 계산됩니다 */
    const parts = [];
    ['20240701', '20241115'].forEach(function(raw){
      const r = jmJudge(raw);
      if(!r.ok) return;
      const o = r.cls !== 'within';
      parts.push('<span class="' + (o ? 'o' : 'i') + '"><b>' + (o ? '초과' : '이내') + ' 예</b> ' + r.iso.replace(/-/g, '') + ' → ' + (o ? '+' + r.diff + '일' : 'D-' + (-r.diff)) + '</span>');
    });
    jmEls.eg.innerHTML = parts.join('');
    jmEls.eg.hidden = !parts.length;
    jmEls.input.addEventListener('input', jmRender);
    jmEls.input.addEventListener('change', jmRender);
    jmEls.cal.addEventListener('click', function(){
      try { if(jmEls.date.showPicker){ jmEls.date.showPicker(); return; } } catch(e){}
      try { jmEls.date.focus(); jmEls.date.click(); } catch(e){}
    });
    jmEls.date.addEventListener('change', function(){
      if(!jmEls.date.value) return;
      jmEls.input.value = jmEls.date.value;   /* YYYY-MM-DD → 그대로 판정 */
      jmRender();
    });
    jmEls.copy.addEventListener('click', function(){
      if(!jmCur) return;
      const txt = jmCur.copy;
      const jmTx = jmEls.copy.querySelector('.scopy-tx');
      const setTx = function(s){ if(jmTx) jmTx.textContent = s; else jmEls.copy.textContent = s; };
      const done = function(){
        toast('안내 복사됨');
        jmEls.copy.classList.add('done');
        setTx('복사됨');
        clearTimeout(jmCopyTimer);
        jmCopyTimer = setTimeout(function(){ jmEls.copy.classList.remove('done'); setTx('복사'); }, 1400);
      };
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(txt).then(done).catch(function(){ fallbackCopy(txt, done); });
      } else fallbackCopy(txt, done);
    });
  }

  /* v2299 — 검증용 읽기 전용 문 (날짜 계산 결과만) */
  window.SANGTEOL_SCHED = {
    change: SCHED_CHANGE,
    isChangedSend: isChangedSend,
    resvBase: function(){ return keyOf(resvBase()); },
    plan: function(k){
      const p = plan(k);
      return { comp: keyOf(p.comp), base: keyOf(p.base), send: keyOf(p.send), changed: !!p.changed, pushed: !!p.pushed, hols: p.hols.slice() };
    },
    matchesOf: function(k){ return matchesOf(k).map(p => keyOf(p.comp)); }
  };
  /* v22107 — 자급제폰 27개월 검증용 문 (읽기 전용 · 날짜만) */
  window.SANGTEOL_SCHED.jm = {
    today: function(){ return keyOf(TODAY); },
    parse: function(raw){ const d = jmParse(raw); return d ? jmIso(d) : null; },
    addMonths: function(iso, n){
      const p = String(iso).split('-').map(Number);
      return jmIso(jmAddMonths(new Date(p[0], p[1] - 1, p[2]), n));
    },
    cutoff: function(iso){
      const p = String(iso || jmIso(TODAY)).split('-').map(Number);
      return jmIso(jmCutoff(new Date(p[0], p[1] - 1, p[2])));
    },
    judge: function(raw, todayIso){
      let t = TODAY;
      if(todayIso){ const p = String(todayIso).split('-').map(Number); t = new Date(p[0], p[1] - 1, p[2]); }
      const r = jmJudge(raw, t);
      return r.ok ? { ok: true, cls: r.cls, iso: r.iso, expiry: r.expiry, diff: r.diff, big: r.big, small: r.small, copy: r.copy } : { ok: false };
    }
  };
  /* v26100 — 통합 한 장 복사 검증용 문(읽기 전용) */
  window.SANGTEOL_SCHED.all = function(){
    const st = allState();
    return {
      title: st.title, rows: allRowsData(st), html: allCardHtml(st), plain: allPlainText(st),
      dday: st.dday, has: st.has, comp: st.compMain, compCnt: st.compCnt, note: st.note,
      nextBiz: st.nextIso, nextComp: st.nextCompMain,
      tags: st.tags.map(function(x){ return x.t; }),
      rv: st.rv.map(function(r){ return r.val; }),
      wtFirst: keyOf(st.wtFirst), wtExp: keyOf(st.wtEx), wtRaw: keyOf(st.wtExRaw), wtRolled: st.wtRolled, wtUnknown: st.wtUnknown
    };
  };
  window.SANGTEOL_SCHED.wt = {
    first: function(iso){ return keyOf(wtFirst(iso ? parseKey(iso) : resvBase())); },
    end: function(iso){ return keyOf(wtEnd(parseKey(iso))); },
    rawEnd: function(iso){ return keyOf(wtRawEnd(parseKey(iso))); }
  };

  jmInit();
  renderChange();
  renderHolidays();
  render();
})();

