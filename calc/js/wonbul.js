
/* ══════════════════ v226 · 원불 출력 (원자재불량 육안검사 확인서) ══════════════════
   · v227 — 실물 감열지가 "원래(엑셀)보다 많이 작다"는 현장 피드백으로 종이를 72mm → 76mm 로 넓히고
     글자·칸 높이를 1.4배 이상 키웠습니다(제목 18.5px · 라벨/값 12.5~13.5px · 불량증상 34mm).
     서명란 이름도 `자재팀장` → `지원팀장` 으로 바꿨습니다(현장에서 부르는 이름).
   · v228 — "쪼끔만 더 작게, 예상수리비용안내보단 크게": 가로 76mm·글씨 크기·선명도는 그대로 두고
     세로만 155.3mm → 약 125mm 로 줄였습니다(불량증상 34→22mm · 서명 16→12.5mm · 라벨 줄 10.5→8.6mm ·
     아래 절단 여백 6→3.5mm · 칸 상하 패딩).
   · v2210 — 80mm 실물 감열지에서 왼쪽 외곽 테두리(3px)가 잘려 나온다는 현장 제보(실물 감열지 사진):
     80mm 프린터의 실제 인쇄 가능 폭은 좌우 hardware 여백 약 4mm 씩을 뺀 72mm 입니다.
     종이를 76mm → 72mm 로 줄이고 @page 여백을 위 2mm · 좌우 4mm · 아래 6mm 로 바꿨습니다
     (js/receipt.js 예상수리비 감열지와 같은 안전 여백). 글씨 크기는 한 자리도 바꾸지 않았습니다.
   · 02 예상수리비 [🖨️ 감열 출력] 옆의 [🧾 원불 출력]과 퀵 뷰(v22112) 아래 [🧾 원불 출력]이 이 창을 엽니다.
     (어느 화면에서든 `data-wb-open` 이 붙은 버튼이면 이 창을 엽니다 — 자리를 옮겨도 코드는 그대로)
   · 동료가 "원불 출력 해주세요"로 제보한 엑셀 양식을 그대로 옮겼습니다:
       원자재불량 육안검사 확인서 / 센터·CSP 명 / 접수번호 / 자재코드 / 반품일자
       / 휴대폰 개통일·제조라벨 확인(월·일 · Y/N) / 불량증상 / 하단 두 줄 문구
     · v227 — 서명란은 `내근팀장 | 지원팀장`, Y/N 아래 작은 글씨는 `지원팀장 작성`.
   · 본인이 적는 칸은 왼쪽(폰·미니창은 위), 종이 미리보기는 그 옆(아래)에 두고 적는 대로 바로 그립니다.
   · 종이는 80mm 감열지(인쇄 폭 72mm — 80mm 용지에서 좌우 여백 4mm 씩, 프린터가 실제로 찍는 폭) 기준입니다.
     글자·표 선은 순수 검정(#000), 굵게 —
     감열 프린터에서 회색·가는 선이 흐리게 찍히지 않게 js/receipt.js(예상수리비 감열지)와 같은 규칙입니다.
   · A4 로도 찍을 수 있습니다([📄 A4 인쇄]) — @page 만 A4 로 바꾸고 종이 폭·글자를 함께 키웁니다.
   · 센터명·CSP 명만 이 기기에 남깁니다(localStorage sangteol.wonbul.v1) — 접수번호·자재코드는 남기지 않습니다.
     서버로 보내는 값은 없습니다. */
(function(){
  'use strict';
  var wrap = document.getElementById('wbModal');
  if(!wrap) return;

  var box      = wrap.querySelector('.wb-box');
  var scrimEl  = document.getElementById('wbScrim');
  var paperEl  = document.getElementById('wbPaper');
  var centerEl = document.getElementById('wbCenter');
  var cspEl    = document.getElementById('wbCsp');
  var rcptEl   = document.getElementById('wbReceipt');
  var partEl   = document.getElementById('wbPart');
  var dateEl   = document.getElementById('wbDate');
  var monEl    = document.getElementById('wbMon');
  var dayEl    = document.getElementById('wbDay');
  var symEl    = document.getElementById('wbSymptom');
  var printEl  = document.getElementById('wbPrint');
  var a4El     = document.getElementById('wbPrintA4');
  var clearEl  = document.getElementById('wbClear');
  var closeEl  = document.getElementById('wbClose');
  var xEl      = document.getElementById('wbX');

  var STORE = 'sangteol.wonbul.v1';
  var prevFocus = null, offTimer = 0;
  var DEFAULT_CENTER = '상록센터';

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function val(el){ return el ? String(el.value == null ? '' : el.value) : ''; }
  function trim(el){ return val(el).replace(/\s+$/, '').replace(/^\s+/, ''); }
  function digits(s){ return String(s || '').replace(/[^0-9]/g, ''); }

  /* ── 이 기기에 남기는 값: 센터명 · CSP 명 (매번 자기 이름을 치지 않게) ── */
  function loadStore(){
    try{
      var d = JSON.parse(localStorage.getItem(STORE) || 'null');
      return (d && typeof d === 'object') ? d : {};
    }catch(e){ return {}; }
  }
  function saveStore(){
    try{
      localStorage.setItem(STORE, JSON.stringify({
        center: trim(centerEl), csp: trim(cspEl)
      }));
    }catch(e){}
  }

  /* ── 날짜 ── */
  function todayISO(){
    var d = new Date(), p = function(n){ return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  /* '2026-12-10' → { y:2026, m:12, d:10 } (없으면 null) */
  function parseISO(s){
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    if(!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3] };
  }
  function dateText(){
    var d = parseISO(val(dateEl));
    if(!d) return '<span class="wb-blank"></span>년 <span class="wb-blank"></span>월 <span class="wb-blank"></span>일';
    return d.y + '년 ' + d.m + '월 ' + d.d + '일';
  }
  /* 개통일 — 비우면 손으로 적을 수 있게 빈칸(밑줄)을 남깁니다.
     좁은 종이에서 '월/일'이 다음 줄로 넘어가지 않게 칸 사이는 &nbsp; 로 붙입니다. */
  function openDateText(){
    var m = digits(val(monEl)).slice(0, 2), d = digits(val(dayEl)).slice(0, 2);
    var mi = m ? Math.min(12, Math.max(1, +m)) : 0;
    var di = d ? Math.min(31, Math.max(1, +d)) : 0;
    return (mi ? String(mi) : '<span class="wb-blank"></span>') + '월&nbsp;'
         + (di ? String(di) : '<span class="wb-blank"></span>') + '일';
  }

  /* ── 종이 한 장 ── */
  function build(){
    var center = trim(centerEl) || DEFAULT_CENTER;
    var csp = trim(cspEl);
    var rcpt = trim(rcptEl);
    var part = trim(partEl);
    var sym = val(symEl).replace(/\r\n?/g, '\n');

    var centerLine = esc(center) + ' / ' + (csp ? esc(csp) : '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;') + ' (인)';

    var h = '<table class="wbt" aria-label="원자재불량 육안검사 확인서">' +
      '<colgroup><col class="wb-q1"><col class="wb-q1"><col class="wb-q2"><col class="wb-q2"><col class="wb-q2">' +
      '<col class="wb-q3"><col class="wb-q1"><col class="wb-q1"></colgroup>' +
      /* 1~2행 — 제목 · 서명 · 내근팀장 · 지원팀장 (v227 — 자재팀장 → 지원팀장) */
      '<tr>' +
        '<td class="wb-t" colspan="5" rowspan="2">원자재불량<br>육안검사 확인서</td>' +
        '<td class="wb-vs" rowspan="2">서<br>명</td>' +
        '<td class="wb-hd">내근<br>팀장</td>' +
        '<td class="wb-hd">지원<br>팀장</td>' +
      '</tr>' +
      '<tr><td class="wb-sign"></td><td class="wb-sign"></td></tr>' +
      /* 4행 — 센터 / CSP 명 */
      '<tr><td class="wb-l" colspan="2">센터/CSP 명</td><td class="wb-v" colspan="6">' + centerLine + '</td></tr>' +
      /* 5행 — 접수번호 */
      '<tr><td class="wb-l" colspan="2">접수번호</td><td class="wb-v wb-code" colspan="6">' + (rcpt ? esc(rcpt) : '&nbsp;') + '</td></tr>' +
      /* 6행 — 자재코드 */
      '<tr><td class="wb-l" colspan="2">자재코드</td><td class="wb-v wb-code" colspan="6">' + (part ? esc(part) : '&nbsp;') + '</td></tr>' +
      /* 7행 — 반품일자 */
      '<tr><td class="wb-l" colspan="2">반품일자</td><td class="wb-v" colspan="6">' + dateText() + '</td></tr>' +
      /* 8행 — 휴대폰 개통일 / 제조라벨 확인 (왼쪽 CSP 작성 · 오른쪽 지원팀장 작성) */
      '<tr>' +
        '<td class="wb-l wb-l2" colspan="2">휴대폰 개통일<br>제조라벨 확인</td>' +
        '<td class="wb-v wb-half" colspan="3">' + openDateText() +
          '<i class="wb-sub">CSP 작성</i></td>' +
        '<td class="wb-v wb-half" colspan="3">Y&nbsp; / &nbsp;N<i class="wb-sub">지원팀장 작성</i></td>' +
      '</tr>' +
      /* 9행 — 불량증상 (넉넉한 높이 · 적은 그대로 줄바꿈) */
      '<tr><td class="wb-l" colspan="2">불량증상</td>' +
        '<td class="wb-v wb-sym" colspan="6">' + (sym ? esc(sym) : '&nbsp;') + '</td></tr>' +
      /* 10행 — 하단 두 줄 문구 */
      '<tr><td class="wb-fin" colspan="8">상기 자재는 입고시 원형상태를 보존하여 반품함을 확인합니다.<br>' +
        '(실물상이, 사용흔적 등은 센터 리턴대상)</td></tr>' +
      '</table>';
    return h;
  }

  function paint(){
    if(!paperEl) return;
    paperEl.innerHTML = build();
  }

  /* ── 열기 · 닫기 ── */
  function open(){
    if(!wrap.hidden) { paint(); return; }
    prevFocus = document.activeElement;
    paint();
    wrap.hidden = false;
    try{ document.body.classList.add('wb-open'); }catch(e){}
    var sc = wrap.querySelector('.wb-scroll');
    if(sc) sc.scrollTop = 0;
    /* 폰·미니창에서는 CSP 명부터 (이미 적어 둔 값이면 접수번호부터) — 한 손으로 바로 적게 */
    var first = (trim(cspEl) ? rcptEl : cspEl) || rcptEl;
    if(first && first.focus){ try{ first.focus({ preventScroll:true }); }catch(e){ try{ first.focus(); }catch(e2){} } }
  }
  function close(){
    if(wrap.hidden) return;
    wrap.hidden = true;
    try{ document.body.classList.remove('wb-open'); }catch(e){}
    if(prevFocus && prevFocus.focus){ try{ prevFocus.focus({ preventScroll:true }); }catch(e){} }
    prevFocus = null;
  }

  /* ── 인쇄 ──
     · 80mm: @page size:80mm auto · 여백 좌우 4mm / 위 2mm / 아래 6mm
       (v2210 — 80mm 프린터의 인쇄 가능 폭 72mm 에 맞춰 종이를 72mm 로. 좌우 4mm 는 hardware 여백이라
        외곽 3px 테두리가 잘리지 않습니다. 아래 6mm 는 절단선 여유)
     · A4  : @page size:A4 · 여백 12mm — 종이와 글자를 함께 키워 한 장에 깔끔하게 (js/app.css 의 body.wb-print-a4)
     · body.wb-print 가 붙은 동안에는 이 창의 종이만 찍힙니다. afterprint 로 되돌립니다. */
  function doPrint(a4){
    if(wrap.hidden) return;
    document.body.classList.add('wb-print');
    if(a4) document.body.classList.add('wb-print-a4');
    else document.body.classList.remove('wb-print-a4');
    var pageStyle = document.getElementById('wbPageStyle');
    if(!pageStyle){
      pageStyle = document.createElement('style');
      pageStyle.id = 'wbPageStyle';
      document.head.appendChild(pageStyle);
    }
    pageStyle.textContent = a4
      ? '@page{size:A4;margin:12mm}@media print{html,body{width:auto}}'
      : '@page{size:80mm auto;margin:2mm 4mm 6mm}@media print{html,body{width:72mm}}';
    var off = function(){
      document.body.classList.remove('wb-print');
      document.body.classList.remove('wb-print-a4');
      var st = document.getElementById('wbPageStyle');
      if(st && st.parentNode) st.parentNode.removeChild(st);
      clearTimeout(offTimer);
      offTimer = 0;
      window.removeEventListener('afterprint', off);
    };
    window.addEventListener('afterprint', off);
    clearTimeout(offTimer);
    offTimer = setTimeout(off, 60000);
    setTimeout(function(){
      try{ window.print(); }catch(e){ off(); }
    }, 60);
  }

  /* ── 초기화 — 센터명·CSP 명(내 이름)은 그대로, 이번 건의 값만 비웁니다 ── */
  function reset(){
    if(rcptEl) rcptEl.value = '';
    if(partEl) partEl.value = '';
    if(symEl) symEl.value = '';
    if(monEl) monEl.value = '';
    if(dayEl) dayEl.value = '';
    if(dateEl) dateEl.value = todayISO();
    paint();
    if(rcptEl && rcptEl.focus){ try{ rcptEl.focus({ preventScroll:true }); }catch(e){} }
  }

  /* ── 처음 값 ── */
  (function initFields(){
    var s = loadStore();
    if(centerEl) centerEl.value = s.center || DEFAULT_CENTER;
    if(cspEl) cspEl.value = s.csp || '';
    if(dateEl) dateEl.value = todayISO();
    paint();
  })();

  /* ── 적는 대로 종이를 다시 그림 ── */
  [centerEl, cspEl, rcptEl, partEl, dateEl, symEl].forEach(function(el){
    if(!el) return;
    el.addEventListener('input', function(){
      if(el === centerEl || el === cspEl) saveStore();
      paint();
    });
    el.addEventListener('change', paint);
  });
  /* 월·일은 숫자 두 자리까지 (12월·31일을 넘으면 잘라 냄 · 앞자리 0 은 떼고) */
  [[monEl, 12], [dayEl, 31]].forEach(function(pair){
    var el = pair[0];
    if(!el) return;
    el.addEventListener('input', function(){
      var d = digits(val(el)).slice(0, 2);
      if(d && +d > pair[1]) d = String(pair[1]);
      if(d.length === 2 && d.charAt(0) === '0') d = d.charAt(1);
      if(val(el) !== d) el.value = d;
      paint();
    });
  });

  if(printEl) printEl.addEventListener('click', function(){ doPrint(false); });
  if(a4El) a4El.addEventListener('click', function(){ doPrint(true); });
  if(clearEl) clearEl.addEventListener('click', reset);
  if(closeEl) closeEl.addEventListener('click', close);
  if(xEl) xEl.addEventListener('click', close);
  if(scrimEl) scrimEl.addEventListener('click', close);

  /* ── 여는 고리 — [data-wb-open] 이면 어디에 두어도 이 창을 엽니다 ── */
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-wb-open]') : null;
    if(!t) return;
    e.preventDefault();
    open();
  });

  document.addEventListener('keydown', function(e){
    if(wrap.hidden) return;
    if(e.key === 'Escape' || e.key === 'Esc'){
      /* 아래에 겹쳐 있는 퀵 뷰·감열 미리보기까지 함께 닫히지 않게 여기서 멈춥니다 */
      e.preventDefault();
      if(e.stopImmediatePropagation) e.stopImmediatePropagation();
      close();
    }
  });

  window.__wonbul = {
    open: open,
    close: close,
    print: doPrint,
    reset: reset,
    isOpen: function(){ return !wrap.hidden; },
    paper: function(){ return paperEl ? (paperEl.innerText || '').trim() : ''; },
    html: function(){ return paperEl ? paperEl.innerHTML : ''; },
    today: todayISO
  };
})();
