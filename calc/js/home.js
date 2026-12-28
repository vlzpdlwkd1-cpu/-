
/* ══════════════════ v126 · 홈(이번 주가 올해 마지막 주!! 연말 마무리 잘 하세요🎆) · v22113 연말 ══════════════════
   · 00 메모장(sangteol.memo.v1)에 적어 둔 날짜만 읽어 오늘·내일·7일 안쪽 일정을 모읍니다.
     알아보는 날짜: 2026-12-09 · 2026.12.09 · 12/09 · 12월 9일 (연도가 없으면 다가오는 날로 봅니다)
   · 메모가 없으면 안내만 보여 줍니다 — 예시 고객·가짜 일정은 넣지 않습니다.
   · 바뀐 단가·자료 줄은 실제 배포 이력에서 고른 것입니다(버전을 올릴 때 함께 봅니다).
   · v151 — `멘트` 줄을 넣었습니다. 누르면 05 유용한 정보 > 응대 멘트로 바로 갑니다(자료 줄과 같은 방식).
   · v144 — `단가` 줄은 data/price-changes.json 을 읽어 요약을 보여 주고,
     옆 화살표(▾)를 누르면 02 탭으로 가지 않고 그 자리에서 바뀐 내역을 한 줄에 1건씩 펼칩니다.
     펼친 줄을 누르면 02 예상수리비에서 그 기종이 바로 열립니다. 자료를 못 읽으면 기존 문구 그대로.
   · 다음 버전의 통합 검색(Ctrl+K)이 이 화면 위에 얹히기 쉽게, 홈은 자기 데이터만 스스로 그립니다.
   · v168 — ① 일정 카드: `08 탭 보기` → `전체 ↗`(툴팁 제거) + 머리 아래 발송 마감 띠(남은 시간·진행 막대·오늘 메모의 해피콜/발송 건수).
     ② 왼쪽 아래 카드를 `빠른 수리비 · 액션`으로 — 탭과 겹치던 5칸 대신 기종·부품 한 줄 검색(SB.get('repair-prices'))
        + 인기 칩 4개 + 원클릭 3타일(타이머 60분 · 새 메모 · 주차할인). */
(function(){
  'use strict';
  var page = document.getElementById('page-home');
  if(!page) return;

  var MEMO_KEY = 'sangteol.memo.v1';
  var MAX_ROWS = 3;      /* 카드에 보이는 일정 줄 수 — 카드 높이가 모자라면 fitSched 가 하나씩 줄입니다 */
  var NEAR = 7;          /* '임박'으로 볼 범위 — 오늘부터 7일 */
  var WD = ['일', '월', '화', '수', '목', '금', '토'];

  /* 이번 주 바뀐 단가·자료 — 실제로 반영된 것만 적습니다.
     name 이 있으면 오른쪽에 `05 유용한 정보`처럼 탭 이름까지 적고, 없으면 `05 탭`. */
  var UPDATES = [
    { tag: '단가', cls: '', text: '갤럭시 S21 배터리 71,500원 반영', tab: 'repair' },
    { tag: '멘트', cls: 'mt', text: '상황별 고객 응대 멘트 15종 (말투·문자 복사)', tab: 'info', name: '유용한 정보', sub: 'ment' },
    { tag: '자료', cls: 'doc', text: '충전·급방전 교육자료 · 검색·분류', tab: 'edu' },
    /* v220 — 줄이 6개가 되면 홈 카드(위젯 860×760)가 한 화면을 넘겨 스크롤이 생깁니다.
       가장 오래된 '보안' 줄(v125 초대코드 5회 잠금)을 내리고 최근 두 판(수정·변경)을 남깁니다. */
    /* v221 — 같은 이유로 v219 제보 줄을 내리고 액정·단품 줄을 올렸습니다(줄 수 6개 그대로). */
    /* v223 — 줄 수 5개 유지: v222 워치 충전 줄을 창모드 탭·충전기 크게 보기로 바꿔 올렸습니다. */
    { tag: '수정', cls: '', text: '창모드 탭 15개 한눈에 · 충전기 크게 보기', tab: 'info', name: '유용한 정보', sub: 'wcharge' },
    /* v224 — 줄 수 5개 유지: v221 '액정·옥타' 줄을 이번 판(퀵 뷰 제보)으로 교체해 올립니다.
       (줄이 6개가 되면 홈 카드(위젯 860×760)가 한 화면을 넘겨 스크롤이 생깁니다) */
    /* v225 — 알뜰폰 고객센터는 홈 카드 줄을 늘리지 않습니다(줄이 6개가 되면 위젯 한 화면을 넘김).
       이번 판 내용은 앱 정보 카드 '이번 버전에 담긴 것'에 적었습니다. */
    { tag: '수정', cls: '', text: '퀵 뷰 제보 수정 · 유심 각인 J=0', tab: 'repair' },
    /* v2.2.30 — 줄 수 5개 유지: v224 '퀵 뷰 제보' 줄을 이번 판으로 바꿔 올립니다(위젯 860×760 한 화면). */
    { tag: '신설', cls: 'mt', text: '유심 각인 모델 확인 — 상단 09 탭', tab: 'usimcode', name: '유심 각인' }
  ];

  /* ── v144 · 단가 변경 내역 (data/price-changes.json) ──
     목록은 오래된 것부터 쌓이므로 뒤집어 최근 것을 위에 놓습니다. */
  var PC_STATE = 'idle';          /* idle · ok · error */
  var PC_META = {}, PC_LIST = [];
  var pcOpen = false;             /* 화살표로 펼친 상태 */
  var PR_PART = [                 /* 단가표(02) 부품 키와 맞춥니다 */
    [/배터리/, 'bat'], [/후면/, 'back'], [/메인보드|메인/, 'mb'],
    [/액정/, 'main'], [/옥타|단품/, 'octa'], [/서브/, 'sub']
  ];

  var schedBox = document.getElementById('homeSched');
  var updBox = document.getElementById('homeUpd');
  var memoBox = document.getElementById('homeMemo');
  var dateEl = document.getElementById('homeDate');
  var verEl = document.getElementById('homeVer');
  var schedGo = document.getElementById('homeSchedGo');

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){
      return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c];
    });
  }
  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function won(n){
    n = Number(n);
    if(!isFinite(n) || !n) return '';
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function prKind(c){
    var t = String((c && c.type) || '').toLowerCase();
    return (t === 'down' || t === 'new') ? t : 'up';
  }
  function prGap(c){
    var d = (c && c.diff != null) ? Number(c.diff) : NaN;
    if(!isFinite(d)) d = (Number(c && c.after) || 0) - (Number(c && c.before) || 0);
    return d || 0;
  }
  /* 화면에는 '갤럭시 '를 빼고 짧게 — 좁은 창에서도 잘리지 않게 */
  function prName(c){ return String((c && (c.name || c.model)) || '').replace(/^갤럭시\s+/, ''); }
  function prPart(c){ return String((c && c.part) || ''); }
  function prDate(s){
    var p = String(s || '').split('-');
    return p.length === 3 ? (p[0] + '.' + p[1] + '.' + p[2]) : String(s || '');
  }
  function prPartKey(c){
    var p = prPart(c), i;
    for(i = 0; i < PR_PART.length; i++){ if(PR_PART[i][0].test(p)) return PR_PART[i][1]; }
    return '';
  }
  /* 단가 줄 요약 — 가장 최근 건(마지막 항목)의 이름·부품·금액. 자료가 없으면 '' (기존 문구 사용) */
  function prSummary(){
    if(PC_STATE !== 'ok' || !PC_LIST.length) return '';
    var last = PC_LIST[PC_LIST.length - 1], kind = prKind(last);
    var html = esc(prName(last));
    if(prPart(last)) html += ' <i class="prpt">' + esc(prPart(last)) + '</i>';
    html += ' ' + (won(last.after)
      ? (kind === 'new' ? '추가 ' : '') + won(last.after) + '원'
      : (kind === 'new' ? '신규' : '—'));
    return html;
  }
  /* 펼친 목록 — 한 줄에 1건씩 */
  function prAcHtml(){
    if(PC_STATE === 'idle') return '<div class="hac-meta">단가 변경 내역을 불러오는 중…</div>';
    if(PC_STATE === 'error'){
      return '<div class="hac-meta">변경 내역을 불러오지 못했습니다 · ' +
        esc(no('repair') || '02') + ' 예상수리비 탭에서 볼 수 있어요</div>';
    }
    if(!PC_LIST.length) return '<div class="hac-meta">기록된 단가 변경이 없습니다</div>';
    var meta = prDate(PC_META.checked || PC_META.basis), out = '', i;
    out += '<div class="hac-meta">' + (meta ? esc(meta) + ' 대조 · ' : '') +
      '변경 <b>' + PC_LIST.length + '건</b></div>';
    for(i = PC_LIST.length - 1; i >= 0; i--){
      var c = PC_LIST[i], kind = prKind(c), pr, bd, g;
      if(kind === 'new'){
        pr = '추가 ' + (won(c.after) ? won(c.after) + '원' : '—');
        bd = '<span class="prd new">신규</span>';
      } else {
        g = prGap(c);
        pr = (won(c.before) || '—') + ' → ' + (won(c.after) ? won(c.after) + '원' : '—');
        bd = '<span class="prd ' + (g >= 0 ? 'up' : 'down') + '">' +
          (g >= 0 ? '+' : '-') + won(Math.abs(g)) + '</span>';
      }
      out += '<button class="hpr" type="button" data-price-model="' + esc(c.model || '') + '"' +
        ' data-price-part="' + esc(prPartKey(c)) + '"' +
        ' title="' + esc(prName(c) + ' — ' + (no('repair') || '02') + ' 예상수리비에서 열기') + '">' +
        '<span class="prnm">' + esc(prName(c)) + '</span>' +
        (prPart(c) ? '<span class="prpt">' + esc(prPart(c)) + '</span>' : '') +
        '<span class="prp">' + pr + '</span>' + bd + '</button>';
    }
    out += '<button class="hpr hpr-all" type="button" data-price-go="repair">' +
      esc(no('repair') || '02') + ' 예상수리비에서 전체 보기 →</button>';
    return out;
  }
  function prLoad(){
    if(!(window.SB && SB.get)){ PC_STATE = 'error'; return; }
    PC_STATE = 'idle';
    SB.get('price-changes').then(function(d){
      PC_META = (d && typeof d === 'object') ? d : {};
      var raw = Array.isArray(PC_META.changes) ? PC_META.changes : [];
      PC_LIST = raw.filter(function(c){ return c && (c.model || c.name); })
        /* v220 — 리퍼 비용을 화면에서 빼었으므로 홈 '단가 변동' 펼치기에도 리퍼 행은 넣지 않습니다.
           (기록 자체는 data/price-changes.json 에 그대로 남습니다) */
        .filter(function(c){ return String(c.part || '').indexOf('리퍼') < 0; });
      PC_STATE = 'ok';
      renderUpd();
    }).catch(function(){
      PC_STATE = 'error';
      renderUpd();
    });
  }
  function togglePrice(){
    if(pcOpen){ closePrice(); return; }
    var p = pricePopEl();
    pcOpen = true;
    p.innerHTML = prAcHtml();
    p.hidden = false;
    renderUpd();                 /* 화살표 회전 · aria-expanded · 줄 제목 */
    placePrice();
  }
  function closePrice(){
    pcOpen = false;
    if(pricePop) pricePop.hidden = true;
    try{ renderUpd(); }catch(e){}
  }
  /* 카드가 아니라 화면에 떠 있는 상자 — 카드 높이에 잘리지 않게 body 에 붙입니다 */
  var pricePop = null;
  function pricePopEl(){
    if(pricePop && pricePop.parentNode) return pricePop;
    pricePop = document.createElement('div');
    pricePop.className = 'hac-pop';
    pricePop.id = 'homePriceAc';
    pricePop.setAttribute('role', 'region');
    pricePop.setAttribute('aria-label', '바뀐 단가 내역');
    pricePop.hidden = true;
    document.body.appendChild(pricePop);
    pricePop.addEventListener('click', function(e){
      var b = (e.target && e.target.closest) ? e.target.closest('[data-price-model],[data-price-go]') : null;
      if(!b) return;
      if(b.hasAttribute('data-price-model')){ openPriceModel(b); closePrice(); return; }
      var go = b.getAttribute('data-price-go');
      if(go){ goTab(go); closePrice(); }
    });
    return pricePop;
  }
  /* 단가 줄 바로 아래에 폭을 맞춰 띄웁니다 — 360 미니창과 넓은 창 모두 화면 안에 들어오게 */
  function placePrice(){
    var tb = updBox ? updBox.querySelector('[data-price-toggle]') : null;
    var p = pricePop;
    if(!tb || !p) return;
    var row = tb.parentNode || tb;
    var r = row.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth || 360;
    var vh = window.innerHeight || document.documentElement.clientHeight || 600;
    var w = Math.max(200, Math.min(r.width, vw - 12));
    var left = Math.max(6, Math.min(r.left, vw - w - 6));
    p.style.width = Math.round(w) + 'px';
    p.style.left = Math.round(left) + 'px';
    p.style.top = Math.round(r.bottom + 4) + 'px';
    p.style.maxHeight = Math.round(Math.min(420, Math.max(150, vh - r.bottom - 14))) + 'px';
  }
  window.addEventListener('resize', function(){ if(pcOpen) placePrice(); });
  window.addEventListener('scroll', function(e){
    if(!pcOpen) return;
    if(pricePop && e.target && pricePop.contains(e.target)) return;   /* 상자 안 목록 스크롤은 그대로 */
    closePrice();
  }, true);
  document.addEventListener('keydown', function(e){
    if(pcOpen && (e.key === 'Escape' || e.key === 'Esc')) closePrice();
  });
  document.addEventListener('click', function(e){
    if(!pcOpen) return;
    if(pricePop && pricePop.contains(e.target)) return;
    if(e.target && e.target.closest && e.target.closest('[data-price-toggle]')) return;
    closePrice();
  }, true);
  /* 홈이 아닌 탭으로 넘어가면(단축키 포함) 떠 있는 상자를 닫습니다 */
  try{
    new MutationObserver(function(){
      if(pcOpen && !page.classList.contains('on')) closePrice();
    }).observe(page, { attributes: true, attributeFilter: ['class'] });
  }catch(e){}
  /* 02 예상수리비에서 그 기종(부품까지) 바로 열기 — 단가 줄·검색 결과·인기 칩이 함께 씁니다 */
  function repairJump(code, parts){
    if(!code) return;
    goTab('repair');
    var tries = 0;
    (function jump(){
      if(window.__repairJump){
        try{ window.__repairJump(code, parts || null); }catch(e){}
        return;
      }
      if(++tries < 25) setTimeout(jump, 80);   /* 02 화면이 아직 준비 전이면 잠깐 기다립니다 */
    })();
  }
  function openPriceModel(b){
    var code = b.getAttribute('data-price-model') || '';
    var key = b.getAttribute('data-price-part') || '';
    repairJump(code, key ? [key] : null);
  }
  /* 탭 번호는 사용자가 순서를 바꾸면 달라지므로 화면의 번호를 그대로 읽어 씁니다 */
  function no(id){
    var b = document.querySelector('.tab[data-tab="' + id + '"] .tnum');
    return b ? String(b.textContent || '').trim() : '';
  }
  function goTab(id){
    if(!id) return;
    var b = document.querySelector('.tab[data-tab="' + id + '"]');
    if(b) b.click();
  }
  function openMemo(id, fresh){
    goTab('memo');
    if(window.__memoJump){ try{ window.__memoJump(id, fresh); }catch(e){} }
  }

  /* ── 메모 읽기 ── */
  function readNotes(){
    try{
      var d = JSON.parse(localStorage.getItem(MEMO_KEY) || 'null');
      return (d && d.notes && d.notes.length) ? d.notes : [];
    }catch(e){ return []; }
  }
  function noteTitle(n){
    var t = String(n.title || '').trim();
    if(t) return t;
    var lines = String(n.body || '').split('\n'), i;
    for(i = 0; i < lines.length; i++){
      var s = lines[i].replace(/\s+/g, ' ').trim();
      if(s) return s;
    }
    if(n.imgs && n.imgs.length) return '이미지 ' + n.imgs.length + '장';
    return '제목 없는 메모';
  }
  function noteText(n){
    return String(n.title || '') + '\n' + String(n.body || '') +
      ((n.imgs && n.imgs.length) ? '\n이미지 ' + n.imgs.length + '장' : '');
  }
  function stamp(t){
    var d = new Date(+t || Date.now());
    return pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  /* ── 날짜 찾기 ── */
  function startOfDay(d){ var x = new Date(+d); x.setHours(0, 0, 0, 0); return x; }
  function dayNum(d){ return Math.round((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function mkDate(y, m, d){
    if(!(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return null;
    var dt = new Date(y, m - 1, d);
    if(dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }
  var DRE = /(\d{4})\s*[.\-\/]\s*(\d{1,2})\s*[.\-\/]\s*(\d{1,2})|(\d{1,2})\s*\/\s*(\d{1,2})(?!\d)|(\d{1,2})\s*월\s*(\d{1,2})\s*일/g;
  function datesIn(text, t){
    var out = [], m;
    DRE.lastIndex = 0;
    while((m = DRE.exec(text))){
      var dt = m[1] ? mkDate(+m[1], +m[2], +m[3])
             : m[4] ? mkDate(t.getFullYear(), +m[4], +m[5])
             : mkDate(t.getFullYear(), +m[6], +m[7]);
      if(!dt) continue;
      /* 연도가 없는 날짜가 한참 지난 것이면 다가오는 해로 */
      if(!m[1] && dayNum(dt) < dayNum(t) - 30) dt = mkDate(dt.getFullYear() + 1, dt.getMonth() + 1, dt.getDate());
      if(dt) out.push(dt);
    }
    return out;
  }
  function kindOf(text){
    if(/해피콜/.test(text)) return { cls: 'hap', tag: '해피콜' };
    if(/재서비스/.test(text)) return { cls: 're', tag: '재서비스' };
    if(/방문|예약|약속|미팅|점검|교육|발송/.test(text)) return { cls: '', tag: '일정' };
    return { cls: '', tag: '메모' };
  }
  function ddLabel(dd){ return dd === 0 ? '오늘' : dd === 1 ? '내일' : 'D-' + dd; }

  /* 메모마다 가장 가까운 날짜 하나를 골라 오늘~7일 안쪽만 남깁니다 */
  function scanSched(){
    var t = startOfDay(new Date()), notes = readNotes(), out = [], i, j;
    for(i = 0; i < notes.length; i++){
      var n = notes[i], ds = datesIn(noteText(n), t), best = null;
      for(j = 0; j < ds.length; j++){
        var dd = dayNum(ds[j]) - dayNum(t);
        if(dd >= 0 && dd <= NEAR && (best === null || dd < best.dd)) best = { dd: dd, at: ds[j] };
      }
      if(best) out.push({ note: n, dd: best.dd, at: best.at });
    }
    out.sort(function(a, b){ return a.dd - b.dd || (+a.at - +b.at); });
    return out;
  }

  /* ── 그리기 ── */
  function appVer(){
    var a = document.getElementById('amVer');
    var v = a ? String(a.textContent || '').trim() : '';
    /* v151 — 화면에는 v1.5.1 처럼 보여 줍니다(내부 버전은 v151 그대로) */
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  function renderDate(){
    var d = new Date();
    if(dateEl) dateEl.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WD[d.getDay()] + '요일';
  }
  /* ── 일정 줄 그리기 (v216) ──
     `rows` 줄까지만 그리고, 남는 메모가 있으면 `외 N개 더` 안내를 붙입니다.
     · 위젯(860×760)처럼 카드 높이가 화면이 나뉜 만큼으로 정해지는 창에서는
       발송 마감 띠 + 착하기간 칸까지 넣으면 3줄이 들어가지 않습니다.
       그래서 fitSched 가 실제 높이를 재어 들어가는 만큼만(3 → 2) 보여 줍니다 —
       글꼴이 조금 달라도 목록에 스크롤이 생기지 않습니다. */
  function schedHtml(list, rows){
    var shown = list.slice(0, rows), html = '', i;
    for(i = 0; i < shown.length; i++){
      var it = shown[i], k = kindOf(noteText(it.note));
      html += '<button class="hrow" type="button" data-memo="' + esc(it.note.id) + '" title="눌러서 이 메모를 엽니다">' +
        '<span class="hbadge ' + k.cls + '">' + k.tag + '</span>' +
        '<span class="htxt">' + esc(noteTitle(it.note)) + '</span>' +
        '<span class="hdd' + (it.dd === 0 ? ' now' : '') + '">' + ddLabel(it.dd) + '</span>' +
      '</button>';
    }
    if(!shown.length){
      html = '<div class="hempty">메모장에 날짜나 <b>\'해피콜 12/09\'</b>처럼 적어두면 여기에 자동으로 떠요.</div>' +
        '<div class="hbtns">' +
          '<button type="button" data-go="sch">' + esc(no('sch') || '03') + ' 발송 스케줄</button>' +
          '<button type="button" data-go="memo">' + esc(no('memo') || '00') + ' 메모장</button>' +
        '</div>';
    } else if(list.length > rows){
      html += '<div class="hfoot">외 <b>' + (list.length - rows) + '개</b> 더 — ' +
        esc(no('memo') || '00') + ' 메모장에 있어요</div>';
    } else {
      html += '<div class="hfoot">눌러서 그 메모를 바로 엽니다 · 해피콜 역산은 ' +
        esc(no('sch') || '03') + ' 발송 스케줄</div>';
    }
    return html;
  }
  /* 목록 영역에 스크롤이 생기지 않을 때까지 줄 수를 줄입니다(3 → 2 → 1).
     scrollHeight 는 정수로 반올림되므로 1px 여유를 둡니다.
     · 메모가 없거나 아주 낮은 창이라 한 줄도 안 들어가면 `.tight` 를 붙여
       안내 줄(`외 N개 더`)·두 버튼을 접습니다 — 글자를 잘라 내지는 않습니다. */
  function fitSched(list){
    schedBox.classList.remove('tight');
    if(!list.length){
      schedBox.innerHTML = schedHtml(list, MAX_ROWS);
      if(schedBox.scrollHeight > schedBox.clientHeight + 1) schedBox.classList.add('tight');
      return MAX_ROWS;
    }
    var rows = MAX_ROWS;
    schedBox.innerHTML = schedHtml(list, rows);
    while(rows > 1 && schedBox.scrollHeight > schedBox.clientHeight + 1){
      rows--;
      schedBox.innerHTML = schedHtml(list, rows);
    }
    if(schedBox.scrollHeight > schedBox.clientHeight + 1) schedBox.classList.add('tight');
    return rows;
  }
  function renderSched(){
    if(!schedBox) return;
    /* v168 — `08 탭 보기` 대신 `전체 ↗`. 마우스를 올리면 뜨던 툴팁(title)은 카드 글자를 덮어서 뺐고,
       화면 낭독기용 이름(aria-label)만 남깁니다. */
    if(schedGo){
      schedGo.innerHTML = '전체 <span class="arw" aria-hidden="true">↗</span>';
      schedGo.removeAttribute('title');
      schedGo.setAttribute('aria-label', (no('sch') || '03') + ' 발송 스케줄 전체 보기');
    }
    var list = scanSched();
    schedBox.innerHTML = schedHtml(list, MAX_ROWS);
    renderDeadline(list);
    renderWarranty();
    /* v216 — 발송 마감 띠·착하기간 칸이 자리를 잡은 뒤 실제 높이로 다시 맞춥니다 */
    fitSched(list);
  }

  /* ══════════ v215 · 착하기간 (2주 불량판정서) ══════════
     · 제품을 개통(구입)한 뒤 2주 안에 불량이면 불량판정서가 나갑니다. 그 기간을 세는 계산기입니다.
     · 기간은 달력 일수 그대로입니다 — 중간에 낀 일요일·공휴일도 빼지 않습니다.
       개통일 + 14일이 막날입니다(예: 12/01 개통 → 12/15, 15일째).
     · 막날이 일요일이거나 대한민국 공휴일(대체공휴일 포함)일 때만 그다음 첫 영업일로 넘깁니다.
       토요일은 영업일로 봅니다.
     · 공휴일 목록은 js/schedule.js 한 곳(window.SANGTEOL_HOL)만 봅니다 — 두 곳에 적으면 어긋납니다.
     · 개통일을 고르지 않으면, 막날이 오늘(또는 그 뒤)이 되는 가장 이른 개통일을 역산해
       '오늘 기준 어느 날 이후 개통건까지 가능한지'를 보여 줍니다(어제가 막날이었어도 이월되면 포함).
     · 공휴일 목록은 2027-12-27 까지라, 막날이 그 뒤면 '2028년 공휴일 미반영'을 함께 적습니다. */
  var WT_DAYS = 14;
  var wtBox = null;
  var WT_IC = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="3"/>' +
    '<path d="M3.4 10h17.2M8.1 3.4v3.4M15.9 3.4v3.4M12 13.1v2.5l1.9 1.2"/></svg>';

  function wtHolidayMap(){
    var h = window.SANGTEOL_HOL;
    return (h && h.map) ? h.map : null;
  }
  function wtLastKnown(){
    var h = window.SANGTEOL_HOL;
    return (h && h.last) ? String(h.last) : '2027-12-27';
  }
  function wtKey(d){ return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function wtParse(s){
    var p = String(s || '').split('-').map(Number);
    if(p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
    return mkDate(p[0], p[1], p[2]);
  }
  /* 일요일과 공휴일 — 이 날은 막날이 될 수 없습니다(토요일은 영업일) */
  function wtClosed(d, hm){ return d.getDay() === 0 || (!!hm && hm.has(wtKey(d))); }
  /* 개통일 + 14일 (달력 그대로) */
  function wtRawEnd(start){
    var d = startOfDay(start);
    d.setDate(d.getDate() + WT_DAYS);
    return d;
  }
  /* 막날 — 일·공휴일이면 그다음 첫 영업일로 넘깁니다 */
  function wtEnd(start){
    var hm = wtHolidayMap(), d = wtRawEnd(start), guard = 0;
    while(wtClosed(d, hm) && guard++ < 60) d.setDate(d.getDate() + 1);
    return d;
  }
  /* 오늘 기준 — 막날이 오늘(또는 그 뒤)이 되는 가장 이른 개통일 */
  function wtFirst(today){
    var d = startOfDay(today), p, guard = 0;
    while(guard++ < 40){
      p = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      p.setDate(p.getDate() - 1);
      if(dayNum(wtEnd(p)) < dayNum(today)) break;
      d = p;
    }
    return d;
  }
  function wtMD(d){ return (d.getMonth() + 1) + '/' + pad2(d.getDate()); }
  function wtMDW(d){ return wtMD(d) + '(' + WD[d.getDay()] + ')'; }
  /* v227 — 복사 문구용 날짜: 2026.12.25(금) */
  function wtDotW(d){ return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + '(' + WD[d.getDay()] + ')'; }

  /* 한 건 계산 · purchase 가 없으면 '오늘 기준 가장 이른 개통일'만 구합니다 */
  function wtCalc(purchase){
    var today = startOfDay(new Date());
    var r = { today: today, first: wtFirst(today), pick: purchase || null,
              raw: null, exp: null, left: null, rolled: false,
              over: false, future: false, unknown: false };
    if(purchase){
      r.raw = wtRawEnd(purchase);
      r.exp = wtEnd(purchase);
      r.left = dayNum(r.exp) - dayNum(today);      /* 달력 일수 그대로 — 오늘 = 0 */
      r.rolled = wtKey(r.raw) !== wtKey(r.exp);
      r.over = r.left < 0;
      r.future = dayNum(purchase) > dayNum(today);
      r.unknown = wtKey(r.exp) > wtLastKnown();
    }
    return r;
  }
  /* 상태 배지 — 기간 지남 / 오늘 마감 / D-n 남음 / 개통 전 */
  function wtPill(r){
    if(!r.pick) return { cls: '', txt: '' };
    if(r.over) return { cls: ' over', txt: '기간 지남' };
    if(r.future) return { cls: ' wait', txt: '개통 전' };
    if(r.left === 0) return { cls: ' today', txt: '오늘 마감' };
    return { cls: (r.left <= 3 ? ' soon' : ''), txt: 'D-' + r.left + ' 남음' };
  }

  function wtBoxEl(){
    if(wtBox && wtBox.parentNode) return wtBox;
    if(!wtHolidayMap()) return null;          /* 공휴일 목록(schedule.js)이 아직 없으면 그리지 않습니다 */
    var card = page.querySelector('.hcard[aria-label="오늘 챙길 일정과 해피콜"]');
    if(!card || !schedBox) return null;
    wtBox = document.createElement('div');
    wtBox.className = 'hs-wt sg';
    wtBox.id = 'homeWarranty';
    wtBox.setAttribute('role', 'group');
    wtBox.setAttribute('aria-label', 'S/N 제조년월 · 보증 · 삼케플 판별기');
    /* v2213 — 시안(2026-12-12) 그대로: 머리 줄 + S/N·개통일 두 칸 + 해독 배지 + 결과 4줄.
       기존 착하기간 계산(wtCalc · wtEnd · 공휴일)은 그대로 쓰고, 그 아래에 삼케플 60일 ·
       배터리·액세서리 1년 · 본체 2년을 더합니다. */
    wtBox.innerHTML =
      '<div class="hs-wt-h">' +
        '<span class="hs-wt-ic">' + WT_IC + '</span>' +
        '<span class="hs-wt-lb">S/N · 보증 판별기</span>' +
        '<span class="sg-hint">제조년월 → 착하기간 · 삼케플 · 무상보증</span>' +
        '<button class="hs-wt-cp" type="button" id="homeWarrantyCopy" aria-label="판별 결과 복사">' + (window.__IC ? window.__IC('copy','xs') : '') + ' 복사</button>' +
      '</div>' +
      '<div class="sg-in">' +
        '<label class="sg-fld sn">' +
          '<span class="sg-lb">S/N</span>' +
          '<input class="sg-inp" id="snInput" type="text" spellcheck="false" autocomplete="off" ' +
            'inputmode="text" maxlength="20" placeholder="S/N 11자리" aria-label="제품 시리얼 번호(11자리)">' +
          '<button class="sg-clr" type="button" id="snClear" aria-label="S/N 지우기" hidden>' + (window.__IC ? window.__IC('x','xs') : '') + '</button>' +
        '</label>' +
        '<label class="sg-fld dt">' +
          '<span class="sg-lb">개통일</span>' +
          '<input class="sg-inp" id="actDateInput" type="date" aria-label="개통일(구입일)">' +
        '</label>' +
      '</div>' +
      '<div class="sg-dec" id="snDecode" hidden><span class="sg-badge"></span><span class="sg-legend"></span></div>' +
      '<div class="sg-rows" id="wtRows"></div>' +
      '<div class="sg-foot" id="wtFoot"><b>개통일을 비우면</b> S/N 제조일 기준으로 판별해요 · 막날이 일·공휴일이면 다음 영업일</div>' +
      '<div class="sg-need" id="wtNeed" hidden></div>';
    card.appendChild(wtBox);        /* 일정 목록(#homeSched) 바로 아래 = 카드 맨 아래 */

    var snIn = document.getElementById('snInput');
    var dtIn = document.getElementById('actDateInput');
    var clr = document.getElementById('snClear');
    var cp = document.getElementById('homeWarrantyCopy');
    if(snIn){
      snIn.value = snLs(SN_KEY);
      snIn.addEventListener('input', function(){ snSave(SN_KEY, snIn.value); renderWarranty(); });
      snIn.addEventListener('change', function(){ snSave(SN_KEY, snIn.value); renderWarranty(); });
    }
    if(dtIn){
      dtIn.value = snLs(ACT_KEY);
      dtIn.addEventListener('input', function(){ snSave(ACT_KEY, dtIn.value); renderWarranty(); });
      dtIn.addEventListener('change', function(){ snSave(ACT_KEY, dtIn.value); renderWarranty(); });
    }
    if(clr) clr.addEventListener('click', function(){
      if(snIn){ snIn.value = ''; snSave(SN_KEY, ''); }
      renderWarranty();
      if(snIn) snIn.focus();
    });
    if(cp) cp.addEventListener('click', function(){ wtCopy(); });
    return wtBox;
  }

  /* ══════════ v2213 · S/N 해독 ══════════
     · 11자리 S/N: 4번째 = 제조연도(W 2023 … Z 2026), 5번째 = 제조월(1~9, A 10, B 11, C 12),
       2~3번째 = 제조공장(3C · 37 · 58 한국 / 5C · FC 베트남 / Z8 인도).
     · 뒤 두 글자(연도·월)만 넣어도 같은 규칙으로 읽습니다.
     · 표에 없는 글자는 지어내지 않고 '생산지 미확인'으로 둡니다. */
  var SN_YEAR = { W:2023, X:2024, Y:2025, Z:2026, T:2022, R:2021, N:2020, M:2019, K:2018 };
  var SN_PLANT = { '3C':'한국', '37':'한국', '58':'한국', '5C':'베트남', 'FC':'베트남', 'Z8':'인도' };
  var SN_KEY = 'sangteol.home.sn.v1', ACT_KEY = 'sangteol.home.act.v1';
  function snMonth(ch){
    if(!ch) return null;
    if(ch >= '1' && ch <= '9') return +ch;
    if(ch === 'A') return 10;
    if(ch === 'B') return 11;
    if(ch === 'C') return 12;
    return null;
  }
  function snParse(raw){
    var s = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    var o = { raw:s, len:s.length, year:null, month:null, plant:'', plantName:'',
              yearCh:'', monthCh:'', ok:false };
    if(s.length >= 5){
      o.yearCh = s.charAt(3); o.monthCh = s.charAt(4); o.plant = s.substr(1, 2);
      o.year = SN_YEAR[o.yearCh] || null;
      o.month = snMonth(o.monthCh);
    } else if(s.length === 2){
      o.yearCh = s.charAt(0); o.monthCh = s.charAt(1);
      o.year = SN_YEAR[o.yearCh] || null;
      o.month = snMonth(o.monthCh);
    }
    if(o.plant) o.plantName = SN_PLANT[o.plant] || '';
    o.ok = !!(o.year && o.month);
    return o;
  }
  function snLs(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
  function snSave(k, v){ try{ if(v) localStorage.setItem(k, v); else localStorage.removeItem(k); }catch(e){} }

  /* 날짜 더하기 — 월·연 단위는 달력 그대로, 만료일은 하루 앞으로 당깁니다 */
  function addDays(d, n){ var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function addYears(d, n){ return new Date(d.getFullYear() + n, d.getMonth(), d.getDate()); }
  function minusDay(d){ return addDays(d, -1); }

  /* 한 번에 계산 — 개통일이 있으면 개통일 기준, 없으면 S/N 제조월 말일 기준 */
  function wtSpan(pick, sn){
    var r = { pick: pick || null, sn: sn, fromSn: false, base: null,
              wt: null, care: null, bat: null, body: null };
    if(pick){
      r.wt = wtCalc(pick);
      r.care = addDays(pick, 59);            /* 개통일 = 1일째 → 60일째 되는 날 마감 */
      r.bat = minusDay(addYears(pick, 1));   /* 배터리·액세서리 1년 */
      r.body = minusDay(addYears(pick, 2));  /* 본체 무상보증 2년 */
    } else if(sn && sn.ok){
      r.fromSn = true;
      r.base = new Date(sn.year, sn.month, 0);   /* 제조월 말일 */
      r.bat = minusDay(addYears(r.base, 1));
      r.body = minusDay(addYears(r.base, 2));
    }
    return r;
  }
  function wtLeft(d){ return dayNum(d) - dayNum(startOfDay(new Date())); }
  function wtYMD(d){ return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function wtYM(d){ return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월'; }

  /* 결과 4줄 — 시안 1 그대로(삼케플 줄만 크림 바탕 + D-day 배지) */
  function wtPeriodRow(k, tag, d, fromSn){
    if(!d) return '<div class="sg-row todo"><span class="sg-k">' + k + ' <i>' + tag + '</i></span>' +
                  '<span class="sg-v">S/N 필요</span></div>';
    var left = wtLeft(d);
    var val = fromSn ? ('~' + wtYM(d)) : ('~' + wtYMD(d));
    var tail = left < 0 ? '<em>만료</em>' : (fromSn ? '<em>제조일 기준</em>' : '<em>' + left + '일 남음</em>');
    return '<div class="sg-row' + (left < 0 ? ' over' : '') + '"><span class="sg-k">' + k + ' <i>' + tag + '</i></span>' +
           '<span class="sg-v">' + val + ' ' + tail + '</span></div>';
  }
  function wtRowsHtml(pick, sn){
    var R = wtSpan(pick, sn), h = '', careLeft;
    if(pick){
      var w = R.wt;
      if(w.over) h += '<div class="sg-row over"><span class="sg-k">착하기간 <i>14일</i></span>' +
                      '<span class="sg-v">만료 <em>' + wtMD(w.exp) + ' 종료</em></span></div>';
      else h += '<div class="sg-row"><span class="sg-k">착하기간 <i>14일</i></span>' +
                '<span class="sg-v"><b>' + wtMD(w.exp) + '</b>까지 <em>' +
                (w.left === 0 ? '오늘 마감' : 'D-' + w.left) + '</em></span></div>';
    } else {
      /* v2221 — 개통일을 비워도 착하기간 줄은 늘 보입니다: 오늘 기준 가장 이른 개통일(wtFirst)을
         역산해 'MM/DD(요일) 이후 개통건 가능'으로 적습니다(예전 v215 머리 줄과 같은 문장). */
      var w0 = wtCalc(null);
      h += '<div class="sg-row"><span class="sg-k">착하기간 <i>14일</i></span>' +
           '<span class="sg-v"><b>' + wtMDW(w0.first) + '</b> 이후 개통건 <em>가능</em></span></div>';
    }
    if(pick){
      careLeft = wtLeft(R.care);
      if(careLeft < 0){
        h += '<div class="sg-row over"><span class="sg-k">삼케플 가입 <i>60일</i></span>' +
             '<span class="sg-v">' + wtMD(R.care) + ' 마감 <em>가입 종료</em></span></div>';
      } else {
        h += '<div class="sg-row key"><span class="sg-k">삼케플 가입 <i>60일</i></span>' +
             '<span class="sg-v"><b>' + wtMD(R.care) + '</b> 마감 <u>' +
             (careLeft === 0 ? 'D-DAY' : 'D-' + careLeft) + '</u></span></div>';
      }
    } else {
      h += '<div class="sg-row todo"><span class="sg-k">삼케플 가입 <i>60일</i></span>' +
           '<span class="sg-v">개통일 필요</span></div>';
    }
    h += wtPeriodRow('배터리·액세서리', '1년', R.bat, R.fromSn);
    h += wtPeriodRow('본체 무상보증', '2년', R.body, R.fromSn);
    return h;
  }

  /* ══════════ v227 · [📋 복사] — 현장·전산에 바로 붙여넣는 한 줄 ══════════
     · 개통일을 골랐으면 막날·D-day·이월까지, 고르지 않았으면 '오늘 기준 어느 날 이후 개통건까지'.
     · 클립보드가 막히면(구형 브라우저) 글자를 임시 칸에 넣어 복사합니다 — schedule.js 와 같은 방식.
     · 복사한 글자는 토스트로 한 번만 알려 줍니다(카드 높이는 그대로). */
  var wtToastEl = document.getElementById('toast'), wtToastTimer = 0;
  function wtToast(msg, ms){
    if(!wtToastEl) return;
    wtToastEl.textContent = msg;
    wtToastEl.classList.add('show');
    clearTimeout(wtToastTimer);
    wtToastTimer = setTimeout(function(){ wtToastEl.classList.remove('show'); }, ms || 1800);
  }
  function wtFallbackCopy(t, done){
    try{
      var ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, ta.value.length);
      document.execCommand('copy'); document.body.removeChild(ta); done();
    }catch(e){ wtToast('복사가 막혔어요 — 길게 눌러 복사하세요', 2600); }
  }
  /* v2213 — 복사 문구: S/N 해독 · 착하기간 · 삼케플 60일 · 배터리 1년 · 본체 2년 */
  function wtCopyText(){
    var box = document.getElementById('homeWarranty');
    if(!box) return '';
    var snIn = box.querySelector('#snInput'), dtIn = box.querySelector('#actDateInput');
    var sn = snParse(snIn ? snIn.value : '');
    var pick = dtIn ? wtParse(dtIn.value) : null;
    var r = wtCalc(pick), p = wtPill(r), s, out = [];
    var R = wtSpan(pick, sn);
    if(sn.ok){
      out.push('[S/N] ' + sn.raw + ' · ' + sn.year + '년 ' + sn.month + '월' +
               (sn.plantName ? ' ' + sn.plantName + '(' + sn.plant + ') 생산' : ''));
    }
    if(pick){
      s = '[착하기간] ' + wtDotW(r.exp) + (r.over ? '까지였음' : '까지') +
          ' (개통일 ' + wtDotW(pick) + ' 기준 · 개통 +14일';
      if(r.rolled) s += ' · 휴일 이월(원래 ' + wtDotW(r.raw) + ' 마감)';
      if(p.txt) s += ' · ' + p.txt;
      if(r.unknown) s += ' · 2028년 공휴일 미반영';
      s += ')';
    } else {
      s = '[착하기간] 오늘 기준 ' + wtDotW(r.first) + ' 이후 개통건까지 가능' +
          ' (개통 +14일 · 막날이 일·공휴일이면 다음 영업일)';
    }
    out.push(s);
    if(pick){
      out.push('[삼케플] ' + wtDotW(R.care) + ' 마감 (개통일 포함 60일 · ' +
               (wtLeft(R.care) < 0 ? '가입 기간 지남' : 'D-' + wtLeft(R.care)) + ')');
      out.push('[배터리·액세서리] ~' + wtDotW(R.bat) + ' (' +
               (wtLeft(R.bat) < 0 ? '기간 지남' : wtLeft(R.bat) + '일 남음') + ')');
      out.push('[본체 무상보증] ~' + wtDotW(R.body) + ' (' +
               (wtLeft(R.body) < 0 ? '기간 지남' : wtLeft(R.body) + '일 남음') + ')');
    } else if(sn.ok){
      out.push('[배터리·액세서리] ~' + wtYM(R.bat) + ' (S/N 제조월 말일 기준 · ' +
               (wtLeft(R.bat) < 0 ? '기간 지남' : '대략 ' + wtLeft(R.bat) + '일 남음') + ')');
      out.push('[본체 무상보증] ~' + wtYM(R.body) + ' (S/N 제조월 말일 기준 · ' +
               (wtLeft(R.body) < 0 ? '기간 지남' : '대략 ' + wtLeft(R.body) + '일 남음') + ')');
    }
    return out.join('\n');
  }
  function wtCopy(){
    var t = wtCopyText();
    if(!t) return;
    var done = function(){
      wtToast('착하기간을 복사했습니다');
      try{ if(navigator.vibrate) navigator.vibrate(8); }catch(e){}
      var b = document.getElementById('homeWarrantyCopy');
      if(b){
        b.classList.add('cp-on');
        setTimeout(function(){ b.classList.remove('cp-on'); }, 900);
      }
    };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(t).then(done, function(){ wtFallbackCopy(t, done); });
    } else wtFallbackCopy(t, done);
  }

  function renderWarranty(){
    var box = wtBoxEl();
    if(!box) return;
    var snIn = box.querySelector('#snInput'), dtIn = box.querySelector('#actDateInput');
    var sn = snParse(snIn ? snIn.value : '');
    var pick = dtIn ? wtParse(dtIn.value) : null;
    var clr = box.querySelector('#snClear');
    if(clr) clr.hidden = !(snIn && snIn.value);

    /* 해독 배지 — 예) 2025년 10월 · 한국(3C) 생산 / 4자리 Y=2025 · 5자리 A=10월 · 2·3자리 3C=한국 */
    var dec = box.querySelector('#snDecode');
    var badge = box.querySelector('.sg-badge'), legend = box.querySelector('.sg-legend');
    if(dec) dec.hidden = !sn.ok;
    if(sn.ok){
      var bTxt = '<b>' + sn.year + '년 ' + sn.month + '월</b>';
      if(sn.plant) bTxt += ' · ' + (sn.plantName ? (esc(sn.plantName) + '(' + esc(sn.plant) + ') 생산')
                                                : ('생산지 ' + esc(sn.plant)));
      if(badge) badge.innerHTML = bTxt;
      var lTxt = '4자리 ' + esc(sn.yearCh) + '=' + sn.year + ' · 5자리 ' + esc(sn.monthCh) + '=' + sn.month + '월';
      if(sn.plantName) lTxt += ' · 2·3자리 ' + esc(sn.plant) + '=' + esc(sn.plantName);
      if(legend) legend.textContent = lTxt;
    }

    var rowsEl = box.querySelector('#wtRows');
    if(rowsEl) rowsEl.innerHTML = wtRowsHtml(pick, sn);

    /* 개통일이 비어 있으면 '개통일을 넣으면 …' 안내로 바꿉니다(시안 1b) */
    var need = box.querySelector('#wtNeed'), foot = box.querySelector('#wtFoot');
    if(need){
      need.hidden = !!pick;
      if(!pick) need.innerHTML = sn.ok
        ? '개통일을 넣으면 <b>착하기간·삼케플</b>까지 한 번에 나와요'
        : 'S/N과 <b>개통일</b>을 넣으면 착하기간·삼케플·무상보증을 한 번에 판별해요';
    }
    if(foot) foot.hidden = !!pick ? false : true;

    var R = wtSpan(pick, sn);
    var aria = 'S/N · 보증 판별기 — ' + (sn.ok ? (sn.year + '년 ' + sn.month + '월 생산') : 'S/N 미입력') +
               (pick ? (' · 개통일 ' + wtKey(pick) + ' · 착하기간 ' + wtMD(R.wt.exp) + '까지') : ' · 개통일 미입력');
    box.setAttribute('aria-label', aria);
  }

  /* 검증·디버그용 (v215 · v2213) — 화면 없이도 같은 계산을 부를 수 있게 둡니다 */
  window.__homeWarranty = {
    calc: function(key){
      var pick = key ? wtParse(key) : null;
      if(key && !pick) return null;
      var r = wtCalc(pick), p = wtPill(r);
      return { today: wtKey(r.today), first: r.first ? wtKey(r.first) : null,
               pick: pick ? wtKey(pick) : null, raw: r.raw ? wtKey(r.raw) : null,
               exp: r.exp ? wtKey(r.exp) : null,
               left: r.left, over: r.over, future: r.future, unknown: r.unknown, rolled: r.rolled,
               pill: p.txt, pillCls: p.cls };
    },
    /* v2213 — S/N 해독 · 삼케플/배터리/본체 만료일(검증용) */
    sn: function(v){
      var s = snParse(v);
      return { raw: s.raw, year: s.year, month: s.month, plant: s.plant, plantName: s.plantName,
               yearCh: s.yearCh, monthCh: s.monthCh, ok: s.ok };
    },
    span: function(key, snRaw){
      var pick = key ? wtParse(key) : null;
      var R = wtSpan(pick, snParse(snRaw || ''));
      var o = { fromSn: R.fromSn, base: R.base ? wtKey(R.base) : null };
      ['care', 'bat', 'body'].forEach(function(k){
        o[k] = R[k] ? wtKey(R[k]) : null;
        o[k + 'Left'] = R[k] ? wtLeft(R[k]) : null;
      });
      return o;
    },
    state: function(){
      var box = document.getElementById('homeWarranty');
      if(!box) return null;
      var snIn = box.querySelector('#snInput'), dtIn = box.querySelector('#actDateInput');
      var dec = box.querySelector('#snDecode'), need = box.querySelector('#wtNeed');
      var rows = [].map.call(box.querySelectorAll('#wtRows .sg-row'), function(r){
        return { k: (r.querySelector('.sg-k') || {}).textContent || '',
                 v: (r.querySelector('.sg-v') || {}).textContent || '',
                 cls: String(r.className || '').replace('sg-row', '').trim() };
      });
      return { sn: snIn ? snIn.value : '', act: dtIn ? dtIn.value : '',
               decode: dec && !dec.hidden ? (box.querySelector('.sg-badge') || {}).textContent || '' : '',
               legend: dec && !dec.hidden ? (box.querySelector('.sg-legend') || {}).textContent || '' : '',
               rows: rows,
               need: need && !need.hidden ? (need.textContent || '') : '',
               brand: (box.querySelector('.hs-wt-lb') || {}).textContent || '',
               copyShown: !!box.querySelector('.hs-wt-cp') && getComputedStyle(box.querySelector('.hs-wt-cp')).display !== 'none',
               aria: box.getAttribute('aria-label') || '' };
    },
    /* v227 — [📋 복사] 가 실제로 넣을 글자 (확인·디버그용) */
    copyText: function(){ return wtCopyText(); },
    copy: function(){ wtCopy(); return wtCopyText(); }
  };

  /* ══════════ v168 · 발송 마감 띠 ══════════
     · 마감 시각은 이 기기에 저장한 값(sangteol.home.deadline, 없으면 기본 14:00)을 씁니다.
     · 남은 시간·진행 막대는 지금 시각에서 매번 다시 계산합니다(창을 다시 열어도 어긋나지 않게).
     · 아래 한 줄은 오늘 메모장에 적어 둔 해피콜·발송 건수를 그대로 셉니다 — 예시 값은 넣지 않습니다.
     · 토·일은 이 앱의 발송 규칙(금·토·일 완결 → 수 발송)상 발송이 없는 날이라 그렇게 적습니다. */
  var DL_KEY = 'sangteol.home.deadline';
  var DL_OPEN = 9;                     /* 창구가 열리는 시각(09:00) — 진행 막대의 시작 */
  var dlBox = null;
  var DL_IC = {
    truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.2h9.4v9.6H3z"/>' +
      '<path d="M12.4 10.4h3.9l3.5 3.1v3.3h-7.4z"/><circle cx="7" cy="18.4" r="1.7"/>' +
      '<circle cx="16.8" cy="18.4" r="1.7"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.3 3.6h3.2l1.4 4.1-2 1.3a12.6 12.6 0 0 0 6.1 6.1l1.3-2 4.1 1.4v3.2a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4.3 5.8a2 2 0 0 1 2-2.2z"/></svg>'
  };
  function dlHM(){
    var s = '';
    try{ s = String(localStorage.getItem(DL_KEY) || ''); }catch(e){}
    var m = /^(\d{1,2}):(\d{2})$/.exec(s);
    return m ? { h: Math.min(23, +m[1]), m: Math.min(59, +m[2]) } : { h: 14, m: 0 };
  }
  function dlDate(d){ return pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + '(' + WD[d.getDay()] + ')'; }
  function dlBoxEl(){
    if(dlBox && dlBox.parentNode) return dlBox;
    var card = page.querySelector('.hcard[aria-label="오늘 챙길 일정과 해피콜"]');
    if(!card || !schedBox) return null;
    dlBox = document.createElement('div');
    dlBox.className = 'hs-dl';
    dlBox.id = 'homeDl';
    dlBox.setAttribute('role', 'group');
    dlBox.setAttribute('aria-label', '오늘 발송 마감과 해피콜 시간');
    dlBox.innerHTML =
      '<div class="hs-dl-top">' +
        '<span class="hs-dl-ic">' + DL_IC.truck + '</span>' +
        '<span class="hs-dl-tx">오늘 발송 마감</span>' +
        '<b class="hs-dl-time">14:00</b>' +
        '<span class="hs-dl-left calm">—</span>' +
      '</div>' +
      '<div class="hs-dl-bar" aria-hidden="true"><i style="width:0%"></i></div>' +
      '<div class="hs-dl-sub">' + DL_IC.phone + '<span class="hs-dl-txs"></span></div>';
    card.insertBefore(dlBox, schedBox);
    return dlBox;
  }
  function renderDeadline(list){
    var box = dlBoxEl();
    if(!box) return;
    var now = new Date(), hm = dlHM();
    var open = new Date(now.getFullYear(), now.getMonth(), now.getDate(), DL_OPEN, 0, 0);
    var shut = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hm.h, hm.m, 0);
    var wd = now.getDay(), off = (wd === 0 || wd === 6);
    var left = Math.round((shut - now) / 60000);      /* 남은 분 — 0 아래면 마감 지남 */
    var done = left <= 0;
    var lh = Math.floor(left / 60), lm = left % 60;
    var leftTxt = lh > 0 ? lh + '시간 ' + (lm ? lm + '분 ' : '') : lm + '분 ';
    var pill, calm;
    if(off){ pill = '주말 · 발송 없음'; calm = true; }
    else if(done){ pill = '마감 완료'; calm = true; }
    else if(left > 120){ pill = leftTxt + '남음'; calm = true; }
    else { pill = leftTxt + '남음'; calm = false; }
    var span = shut - open;
    var pct = done ? 100 : (span > 0 ? Math.min(100, Math.max(0, (now - open) / span * 100)) : 0);

    /* 오늘 메모에서 해피콜·발송·그 밖의 일정을 셉니다(scanSched 결과 그대로) */
    var hap = 0, snd = 0, etc = 0, next = null, i;
    for(i = 0; i < (list || []).length; i++){
      var it = list[i];
      if(it.dd === 0){
        var tx = noteText(it.note);
        if(/해피콜/.test(tx)) hap++;
        else if(/발송/.test(tx)) snd++;
        else etc++;
      } else if(!next){ next = it; }
    }
    var bits = [];
    if(hap) bits.push('해피콜 <b>' + hap + '건</b>');
    if(snd) bits.push('발송 <b>' + snd + '건</b>');
    if(etc) bits.push('일정 <b>' + etc + '건</b>');
    var sub;
    if(bits.length){
      sub = '오늘 ' + bits.join(' · ') +
        (next ? ' <span class="sep">·</span> 다음 <b>' + esc(dlDate(next.at)) + '</b>' : '');
    } else if(next){
      var nt = noteTitle(next.note);
      sub = '오늘은 없음 <span class="sep">·</span> 다음 <b>' + esc(dlDate(next.at)) + '</b> ' +
        esc(nt.length > 14 ? nt.slice(0, 14) + '…' : nt);
    } else {
      sub = '오늘 메모에 적어 둔 해피콜·발송 없음';
    }

    var txEl = box.querySelector('.hs-dl-tx');
    var timeEl = box.querySelector('.hs-dl-time');
    var leftEl = box.querySelector('.hs-dl-left');
    var barEl = box.querySelector('.hs-dl-bar');
    var fill = box.querySelector('.hs-dl-bar i');
    var subEl = box.querySelector('.hs-dl-txs');
    if(txEl) txEl.textContent = off ? '오늘은 발송 없는 날' : '오늘 발송 마감';
    if(timeEl){ timeEl.textContent = pad2(hm.h) + ':' + pad2(hm.m); timeEl.hidden = off; }
    if(leftEl){ leftEl.textContent = pill; leftEl.className = 'hs-dl-left' + (calm ? ' calm' : ''); }
    if(barEl){ barEl.hidden = off; }
    if(fill) fill.style.width = pct.toFixed(1) + '%';
    if(subEl) subEl.innerHTML = sub;
    box.setAttribute('aria-label', (off ? '오늘은 발송 없는 날' : '오늘 발송 마감 ' + pad2(hm.h) + ':' + pad2(hm.m)) +
      ' · ' + pill + ' · ' + sub.replace(/<[^>]+>/g, ''));
  }
  function renderUpd(){
    if(!updBox) return;
    if(verEl) verEl.textContent = appVer();
    var html = '', i;
    /* ① 단가 줄 — 요약 + 화살표(펼치기) + [02 탭](이동). 자료를 못 읽으면 기존 문구 그대로 */
    var u0 = UPDATES[0], num0 = u0.tab ? no(u0.tab) : '', sum = prSummary();
    var cnt = (PC_STATE === 'ok' && PC_LIST.length > 1)
      ? '<span class="hcnt">외 ' + (PC_LIST.length - 1) + '건</span>' : '';
    html += '<div class="hrow hprice' + (pcOpen ? ' on' : '') + '">' +
      '<button class="hpt" type="button" data-price-toggle="1" aria-expanded="' + (pcOpen ? 'true' : 'false') + '"' +
        ' aria-controls="homePriceAc" title="' + (pcOpen ? '바뀐 단가 내역 접기' : '바뀐 단가 내역 펼치기') + '">' +
        '<span class="hbadge ' + u0.cls + '">' + esc(u0.tag) + '</span>' +
        '<span class="htxt">' + (sum || esc(u0.text)) + '</span>' + cnt +
        '<span class="hchev" aria-hidden="true">▾</span>' +
      '</button>' +
      (u0.tab ? '<button class="hpg" type="button" data-go="' + esc(u0.tab) + '"' +
        ' title="' + esc(num0) + ' 예상수리비 탭으로 이동">' + esc(num0 || '02') + ' 탭</button>' : '') +
    '</div>';
    /* 펼친 목록은 카드 밖에 뜨는 상자(hac-pop)로 그립니다 — 카드 높이에 잘리지 않습니다 */
    for(i = 1; i < UPDATES.length; i++){
      var u = UPDATES[i], num = u.tab ? no(u.tab) : '';
      var inner = '<span class="hbadge ' + u.cls + '">' + esc(u.tag) + '</span>' +
        '<span class="htxt">' + esc(u.text) + '</span>' +
        '<span class="hsub' + (u.name ? ' wide' : '') + '">' +
          (num ? esc(num) + (u.name ? ' <span class="hsn">' + esc(u.name) + '</span><span class="hsw"> 탭</span>' : ' 탭') : '자동') +
        '</span>';
      /* 하위 탭까지 바로 여는 줄(멘트)은 05 탭의 응대 멘트 화면으로 넘깁니다 */
      html += u.tab
        ? '<button class="hrow" type="button" data-go="' + esc(u.tab) + '"' +
          (u.sub === 'ment' ? ' data-ment-open="1"' : '') +
          (u.sub === 'wcharge' ? ' data-wc-open="1"' : '') +
          ' title="' + esc(u.text + (u.name ? ' — ' + num + ' ' + u.name + '에서 열기' : ' — 바로 보기')) + '">' + inner + '</button>'
        : '<div class="hrow static">' + inner + '</div>';
    }
    /* v137 — 카드 아래에 있던 버전·안내 줄은 지웠습니다.
       (왼쪽 위 이름을 눌러도 바뀐 내용이 열리지 않아 안내가 맞지 않았습니다 — 버전은 카드 머리의 vNNN 배지에만 남깁니다.) */
    updBox.innerHTML = html;
  }
  function renderMemo(){
    if(!memoBox) return;
    var list = readNotes().filter(function(n){
      return String(n.title || '').trim() || String(n.body || '').trim() || (n.imgs && n.imgs.length);
    });
    list.sort(function(a, b){
      return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (+b.updated || 0) - (+a.updated || 0);
    });
    var shown = list.slice(0, 3), html = '', i;
    for(i = 0; i < shown.length; i++){
      var n = shown[i], pin = !!n.pin;
      html += '<button class="hrow" type="button" data-memo="' + esc(n.id) + '" title="메모장에서 열기">' +
        '<span class="hbadge' + (pin ? ' pin' : '') + '">' + (pin ? '고정' : '메모') + '</span>' +
        '<span class="htxt">' + esc(noteTitle(n)) + '</span>' +
        '<span class="hsub">' + esc(stamp(n.updated)) + '</span>' +
      '</button>';
    }
    if(!shown.length){
      html = '<div class="hempty">아직 메모가 없어요. <b>[+ 새 메모]</b>로 오늘 챙길 일을 적어 두세요.</div>';
    } else {
      var pinCnt = 0;
      for(i = 0; i < shown.length; i++){ if(shown[i].pin) pinCnt++; }
      html += '<div class="hfoot">' + (pinCnt ? ('📌 고정 <b>' + pinCnt + '개</b> 먼저 · ') : '') +
        '최근에 쓴 메모 <b>' + shown.length + '개</b> · 눌러서 바로 열기</div>';
    }
    memoBox.innerHTML = html;
  }

  /* ══════════ v168 · 빠른 수리비 · 액션 (왼쪽 아래 카드) ══════════
     · 한 줄 검색 — data/repair-prices.json(SB.get('repair-prices'))의 실제 단가를 그대로 읽어
       기종·부품으로 거르고, 고르면 02 예상수리비에서 그 기종(부품까지)을 바로 엽니다.
     · 결과 판(.hq-res)은 카드 밖(body)에 fixed 로 띄웁니다 — 카드 높이에 잘리지 않게(02 탭 단가 펼치기와 같은 방식).
     · 인기 칩 4개는 누르는 즉시 그 기종·부품으로, 원클릭 3타일은 타이머(60분)·새 메모·주차할인으로 갑니다. */
  var HQ_PARTS = [
    { key: 'bat',  re: /(배터리|밧데리|밧대리)/, label: '배터리' },
    { key: 'main', re: /(액정|전면|디스플레이)/, label: '액정' },
    { key: 'back', re: /(후면|뒷판|백커버)/, label: '후면' },
    { key: 'mb',   re: /(메인보드|보드|fpcb)/, label: '메인보드' },
    { key: 'sub',  re: /(서브|커버액정)/, label: '서브 액정' },
    { key: 'octa', re: /(옥타|단품수리)/, label: '옥타 단품' }
  ];
  var hqState = 'idle', hqList = null, hqWait = [];
  var hqCard = null, hqInput = null, hqWrap = null, hqResEl = null;
  var hqRows = [];

  function hqShort(name){ return String(name || '').replace(/^갤럭시\s+/, ''); }
  function hqNorm(s){ return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }
  function hqNames(m){
    var out = [hqNorm(hqShort(m.name)), hqNorm(m.name), hqNorm(m.model)];
    var u = hqNorm(String(hqShort(m.name)).replace(/\s*ultra\b/i, 'u'));   /* 노트20U · S25U */
    if(u !== out[0]) out.push(u);
    return out;
  }
  function hqHay(m){
    return hqNorm(m.name) + ' ' + hqNorm(hqShort(m.name)) + ' ' + hqNorm(m.model) +
      ' ' + hqNorm(m.series) + ' ' + hqNames(m).join(' ');
  }
  function hqScore(m, q){
    if(!q) return -1;
    var names = hqNames(m), best = -1, i;
    for(i = 0; i < names.length; i++){
      var n = names[i];
      if(!n) continue;
      var s = (n === q) ? 0 : (n.indexOf(q) === 0 ? 1 : (n.indexOf(q) >= 0 ? 2 : -1));
      if(s >= 0 && (best < 0 || s < best)) best = s;
    }
    if(best >= 0) return best;
    return hqHay(m).indexOf(q) >= 0 ? 3 : -1;
  }
  function hqPartOf(raw){
    var s = String(raw || '').toLowerCase().replace(/\s+/g, ''), i;
    for(i = 0; i < HQ_PARTS.length; i++){ if(HQ_PARTS[i].re.test(s)) return HQ_PARTS[i]; }
    return null;
  }
  function hqPartLabel(key){
    for(var i = 0; i < HQ_PARTS.length; i++){ if(HQ_PARTS[i].key === key) return HQ_PARTS[i].label; }
    return '';
  }
  function hqPriceOf(m, key){
    if(!m) return 0;
    if(key === 'bat') return m.bat || 0;
    if(key === 'back') return m.back || 0;
    if(key === 'main') return (m.d && (m.d[0] || m.d[1])) || 0;
    if(key === 'mb'){
      var o = m.mb || {}, k = Object.keys(o)[0];
      return k ? (o[k] || 0) : 0;
    }
    if(key === 'sub') return (m.sub && (m.sub[0] || m.sub[1])) || m.subSingle || 0;
    if(key === 'octa') return m.octa || 0;
    return 0;
  }
  /* 검색어 → { head, rows:[{code,name,part,key,price}], empty, same } */
  function hqBuild(raw){
    var out = { head: '', rows: [], empty: '', same: false };
    var q = String(raw || '').trim();
    if(!q) return out;
    if(hqState === 'error'){ out.head = '단가표를 불러오지 못했습니다'; out.empty = '앱을 새로 고치면 다시 불러옵니다'; return out; }
    if(!hqList){ out.head = '단가표를 불러오는 중…'; return out; }
    var part = hqPartOf(q);
    var mq = hqNorm(part ? q.replace(part.re, ' ') : q);
    if(!mq){ out.head = '기종도 함께 넣어 주세요'; out.empty = '예: S24 배터리 · 플립5 액정'; return out; }
    var hits = [], i;
    for(i = 0; i < hqList.length; i++){
      var sc = hqScore(hqList[i], mq);
      if(sc < 0) continue;
      hits.push({ s: sc, i: i, m: hqList[i] });
    }
    if(!hits.length){
      out.head = '맞는 기종이 없습니다';
      out.empty = esc(no('repair') || '02') + ' 예상수리비에서 모델명으로 찾아보세요';
      return out;
    }
    hits.sort(function(a, b){
      return a.s - b.s || hqShort(a.m.name).length - hqShort(b.m.name).length || a.i - b.i;
    });
    var top = hits[0];
    if(part){
      out.head = esc(part.label) + ' 단가 <b>' + hits.length + '건</b>';
      out.rows = hits.slice(0, 4).map(function(h){
        return { code: h.m.model, name: hqShort(h.m.name), part: part.label, key: part.key,
                 price: hqPriceOf(h.m, part.key) };
      });
    } else if(top.s <= 2){
      /* 한 기종을 콕 집어 찾았으면 그 기종의 부품 단가를 펼칩니다 (S24 → 배터리·액정·후면·메인보드) */
      var keys = ['bat', 'main', 'back', 'mb'], rows2 = [], j;
      for(j = 0; j < keys.length && rows2.length < 4; j++){
        var pr = hqPriceOf(top.m, keys[j]);
        if(!pr) continue;
        rows2.push({ code: top.m.model, name: hqShort(top.m.name), part: hqPartLabel(keys[j]),
                     key: keys[j], price: pr });
      }
      out.head = esc(top.m.name) + ' · <b>' + rows2.length + '건</b>';
      out.rows = rows2;
      out.same = true;
    } else {
      out.head = '단가 <b>' + hits.length + '건</b>';
      out.rows = hits.slice(0, 4).map(function(h){
        var k = hqPriceOf(h.m, 'main') ? 'main' : 'bat';
        return { code: h.m.model, name: hqShort(h.m.name), part: hqPartLabel(k),
                 key: k, price: hqPriceOf(h.m, k) };
      });
    }
    return out;
  }
  function hqHide(){
    if(!hqResEl) return;
    hqResEl.hidden = true;
    if(hqWrap) hqWrap.classList.remove('on');
    if(hqInput) hqInput.setAttribute('aria-expanded', 'false');
  }
  function hqPlace(){
    if(!hqResEl || !hqWrap) return;
    var r = hqWrap.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth || 360;
    var vh = window.innerHeight || document.documentElement.clientHeight || 600;
    var w = Math.min(Math.max(220, r.width), vw - 16);
    hqResEl.style.width = Math.round(w) + 'px';
    hqResEl.style.left = Math.round(Math.max(8, Math.min(r.left, vw - w - 8))) + 'px';
    hqResEl.style.top = Math.round(r.bottom + 5) + 'px';
    hqResEl.style.maxHeight = Math.round(Math.min(300, Math.max(120, vh - r.bottom - 20))) + 'px';
  }
  function hqRender(raw){
    if(!hqResEl) return;
    if(!String(raw || '').trim()){ hqHide(); return; }
    var res = hqBuild(raw);
    hqRows = res.rows || [];
    var html = '<div class="hq-res-h">' + (res.head || '') + '</div>';
    if(!hqRows.length){
      html += '<div class="hq-res-f">' + (res.empty || '') + '</div>';
    } else {
      for(var i = 0; i < hqRows.length; i++){
        var r = hqRows[i];
        html += '<button class="hq-r' + (i === 0 ? ' sel' : '') + '" type="button" role="option"' +
          ' data-code="' + esc(r.code) + '" data-part="' + esc(r.key || '') + '"' +
          ' title="' + esc(r.name + ' · ' + r.part + ' — ' + (no('repair') || '02') + ' 예상수리비에서 열기') + '">' +
          (res.same ? '' : '<span class="nm">' + esc(r.name) + '</span>') +
          '<span class="pt' + (res.same ? ' big' : '') + '">' + esc(r.part) + '</span>' +
          '<span class="pr">' + (r.price ? won(r.price) + '원' : '—') + '</span>' +
          '<span class="ch" aria-hidden="true">›</span></button>';
      }
      html += '<div class="hq-res-f">' + esc(no('repair') || '02') + ' 예상수리비와 같은 표를 씁니다</div>';
    }
    hqResEl.innerHTML = html;
    hqResEl.hidden = false;
    if(hqWrap) hqWrap.classList.add('on');
    if(hqInput) hqInput.setAttribute('aria-expanded', 'true');
    hqPlace();
  }
  function hqMove(d){
    if(!hqRows.length) return;
    var list = hqResEl.querySelectorAll('.hq-r');
    if(!list.length) return;
    var cur = -1, i;
    for(i = 0; i < list.length; i++){ if(list[i].classList.contains('sel')) cur = i; }
    var next = (cur + d + list.length) % list.length;
    for(i = 0; i < list.length; i++) list[i].classList.toggle('sel', i === next);
  }
  /* 결과 한 줄을 고르면 화면을 닫고 02 예상수리비에서 그 기종(부품)을 바로 엽니다 */
  function hqPick(code, key){
    hqHide();
    if(hqInput) hqInput.value = '';
    repairJump(code, key ? [key] : null);
  }
  function hqLoad(){
    if(hqState === 'ok' || hqState === 'loading') return;
    if(!(window.SB && SB.get)){ hqState = 'error'; return; }
    hqState = 'loading';
    SB.get('repair-prices').then(function(d){
      hqList = (Object.prototype.toString.call(d) === '[object Array]' ? d : []).filter(function(m){
        return m && m.model && m.name;
      });
      hqState = 'ok';
      var q = hqWait; hqWait = [];
      if(hqInput && hqInput.value) hqRender(hqInput.value);
      for(var i = 0; i < q.length; i++){ try{ q[i](); }catch(e){} }
    }).catch(function(){
      hqState = 'error';
      if(hqInput && hqInput.value) hqRender(hqInput.value);
    });
  }
  function hqReady(fn){
    if(hqState === 'ok'){ fn(); return; }
    hqWait.push(fn);
    hqLoad();
  }
  function startQuickTimer(min){
    goTab('calc');
    if(window.__calcSubPick){ try{ window.__calcSubPick('timer'); }catch(e){} }
    if(window.__timerQuick){ try{ window.__timerQuick(min); }catch(e){} }
  }
  function hqInit(){
    hqCard = page.querySelector('[data-hq-card]');
    if(!hqCard) return;
    hqInput = hqCard.querySelector('#hqIn');
    hqWrap = hqCard.querySelector('.hq-search');
    if(!hqResEl){
      hqResEl = document.createElement('div');
      hqResEl.className = 'hq-res';
      hqResEl.id = 'hqRes';
      hqResEl.setAttribute('role', 'listbox');
      hqResEl.setAttribute('aria-label', '단가 검색 결과');
      hqResEl.hidden = true;
      document.body.appendChild(hqResEl);
      hqResEl.addEventListener('click', function(e){
        var b = (e.target && e.target.closest) ? e.target.closest('.hq-r') : null;
        if(!b) return;
        hqPick(b.getAttribute('data-code'), b.getAttribute('data-part'));
      });
    }
    if(hqInput){
      hqInput.addEventListener('input', function(){ hqLoad(); hqRender(hqInput.value); });
      hqInput.addEventListener('focus', function(){ if(hqInput.value) hqRender(hqInput.value); });
      hqInput.addEventListener('keydown', function(e){
        if(e.key === 'Enter'){
          e.preventDefault();
          if(hqRows.length) hqPick(hqRows[0].code, hqRows[0].key);
          return;
        }
        if(e.key === 'ArrowDown'){ e.preventDefault(); hqMove(1); return; }
        if(e.key === 'ArrowUp'){ e.preventDefault(); hqMove(-1); return; }
        if(e.key === 'Escape' || e.key === 'Esc') hqHide();
      });
    }
    var chips = hqCard.querySelectorAll('.hq-chip');
    for(var i = 0; i < chips.length; i++){
      (function(b){
        b.addEventListener('click', function(){
          var q = b.getAttribute('data-q') || '';
          hqReady(function(){
            var res = hqBuild(q);
            if(res.rows && res.rows.length){
              /* 부품까지 적힌 칩(S24 배터리)은 그 부품으로, 기종만 적힌 칩(S25 Ultra)은 그 기종만 연다 */
              hqPick(res.rows[0].code, hqPartOf(q) ? res.rows[0].key : '');
            } else {
              if(hqInput) hqInput.value = q;
              hqRender(q);
            }
          });
        });
      })(chips[i]);
    }
    window.addEventListener('scroll', function(){ if(hqResEl && !hqResEl.hidden) hqPlace(); }, true);
    window.addEventListener('resize', function(){ if(hqResEl && !hqResEl.hidden) hqPlace(); });
    document.addEventListener('click', function(e){
      if(!hqResEl || hqResEl.hidden) return;
      if(hqResEl.contains(e.target)) return;
      if(hqCard.contains(e.target)) return;
      hqHide();
    });
    document.addEventListener('keydown', function(e){
      if((e.key === 'Escape' || e.key === 'Esc') && hqResEl && !hqResEl.hidden) hqHide();
    });
    /* 다른 탭으로 넘어가면 떠 있는 결과 판을 닫습니다 */
    try{
      new MutationObserver(function(){
        if(hqResEl && !hqResEl.hidden && !page.classList.contains('on')) hqHide();
      }).observe(page, { attributes: true, attributeFilter: ['class'] });
    }catch(e){}
    /* 머리 오른쪽 `단가 12.08` — data/price-meta.json 의 기준일(실데이터) */
    if(window.SB && SB.get){
      SB.get('price-meta').then(function(d){
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String((d && d.basis) || ''));
        var el = document.getElementById('hqBasis');
        if(el && m) el.textContent = '단가 ' + m[2] + '.' + m[3];
      }).catch(function(){});
    }
  }
  function render(){
    renderDate();
    renderSched();
    renderUpd();
    renderMemo();
    var sel = page.querySelectorAll('.hgrid2 .hno, .hq-tip [data-no]');
    for(var i = 0; i < sel.length; i++) sel[i].textContent = no(sel[i].getAttribute('data-no')) || sel[i].textContent;
  }
  window.__homeRender = render;

  /* 카드 안의 바로가기 — 탭 버튼을 그대로 눌러 기존 전환 로직을 씁니다 */
  page.addEventListener('click', function(e){
    var t = e.target, b = (t && t.closest)
      ? t.closest('[data-timer],[data-go],[data-memo],[data-memo-new],[data-price-toggle],[data-price-model]') : null;
    if(!b || !page.contains(b)) return;
    if(b.hasAttribute('data-timer')){ startQuickTimer(parseInt(b.getAttribute('data-timer'), 10) || 60); return; }
    if(b.hasAttribute('data-price-toggle')){ togglePrice(); return; }
    if(b.hasAttribute('data-price-model')){ openPriceModel(b); return; }
    if(b.hasAttribute('data-memo-new')){ openMemo('', true); return; }
    if(b.hasAttribute('data-memo')){ openMemo(b.getAttribute('data-memo'), false); return; }
    var go = b.getAttribute('data-go');
    if(go) goTab(go);
  });

  /* ══════════ v218 · 📢 실시간 한 줄 공지 ══════════
     · 서버(Apps Script) action=notice 는 초대코드를 통과한 기기(sangrokInviteCode + sangrokDeviceId)에만
       공지를 돌려줍니다. 화면은 홈 머리 바로 아래 배너 한 줄입니다.
     · [×] 를 누르면 그 공지의 updatedAt 만 이 기기에 적어 두어 숨깁니다 —
       나중에 새 공지(updatedAt 변경)가 올라오면 다시 보여 줍니다.
     · 마지막으로 받은 공지는 오프라인 대비 이 기기에 남기고, 초대코드가 회수·잠금되면 함께 지웁니다.
     · 앱을 열 때 · 5분마다 · 화면으로 돌아올 때 조용히 확인합니다(실패해도 앱 사용에는 영향 없음). */
  var NT_CACHE = 'sangteol.notice.v1';         /* { code, notice:{text,tag,updatedAt} } */
  var NT_HIDE  = 'sangteol.notice.hide.v1';    /* { '<초대코드>': '<닫은 공지의 updatedAt>' } */
  var NT_GAP   = 5 * 60 * 1000;                /* 새 공지 확인 간격(5분) */
  var ntBox = document.getElementById('homeNotice');
  var ntTagEl = document.getElementById('homeNoticeTag');
  var ntTxEl = document.getElementById('homeNoticeText');
  var ntX = document.getElementById('homeNoticeClose');
  var ntBusy = false, ntLast = 0;

  function ntLs(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
  function ntSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function ntDel(k){ try{ localStorage.removeItem(k); }catch(e){} }
  function ntCode(){ return ntLs(window.INVITE_CODE_KEY || 'sangrokInviteCode'); }
  function ntDev(){ return ntLs(window.INVITE_DEVICE_KEY || 'sangrokDeviceId'); }
  function ntApi(){ return window.INVITE_API || ''; }
  function ntJson(k, d){
    try{ var o = JSON.parse(ntLs(k) || 'null'); return (o && typeof o === 'object') ? o : d; }catch(e){ return d; }
  }
  function ntHideMap(){ return ntJson(NT_HIDE, {}); }
  function ntClean(n){
    if(!n || typeof n !== 'object') return null;
    var t = String(n.text == null ? '' : n.text).trim();
    if(!t) return null;
    return { text: t, tag: String(n.tag == null ? '' : n.tag).trim() || '공지',
             updatedAt: String(n.updatedAt || '') };
  }
  /* 배너가 나타나거나 사라지면 카드가 쓸 높이가 바뀝니다 — 보이는 화면일 때만 일정 줄 수를 다시 맞춥니다 */
  function ntHide(){
    if(!ntBox) return;
    ntBox.hidden = true;
    try{ if(page.classList.contains('on')) renderSched(); }catch(e){}
  }
  function ntShow(n){
    n = ntClean(n);
    if(!n || !ntBox) return ntHide();
    var map = ntHideMap(), c = ntCode();
    if(n.updatedAt && map[c] === n.updatedAt) return ntHide();     /* 이 기기에서 닫아 둔 공지 */
    if(ntTagEl) ntTagEl.textContent = n.tag;
    if(ntTxEl){ ntTxEl.textContent = n.text; ntTxEl.setAttribute('title', n.text); }
    var was = ntBox.hidden;
    ntBox.hidden = false;
    if(was){ try{ if(page.classList.contains('on')) renderSched(); }catch(e){} }
  }
  function ntSave(n){
    n = ntClean(n);
    if(!n){ ntDel(NT_CACHE); return; }
    ntSet(NT_CACHE, JSON.stringify({ code: ntCode(), notice: n }));
  }
  function ntFromCache(){
    var c = ntJson(NT_CACHE, null);
    if(!c || !c.notice || c.code !== ntCode()) return null;
    return ntClean(c.notice);
  }
  function ntClear(){
    ntDel(NT_CACHE);
    ntHide();
  }
  function ntFetch(force, onFail){
    var api = ntApi(), code = ntCode(), dev = ntDev();
    if(!api || !code || !dev || !window.fetch) return;      /* 아직 인증 전 기기 — 조용히 넘어갑니다 */
    if(ntBusy) return;
    if(!force && Date.now() - ntLast < 15000) return;       /* 짧은 사이 여러 번 부르지 않습니다 */
    ntBusy = true; ntLast = Date.now();
    /* v2212 — 초대코드·기기ID 를 주소(쿼리)가 아니라 POST 본문으로(접속기록에 남지 않게) */
    var ctrl = null;
    var opts = { method: 'POST', cache: 'no-store', redirect: 'follow',
                 headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                 body: JSON.stringify({ action: 'notice', code: code, deviceId: dev }) };
    try{ if(window.AbortController){ ctrl = new AbortController(); opts.signal = ctrl.signal; } }catch(e){}
    var timer = setTimeout(function(){ try{ if(ctrl) ctrl.abort(); }catch(e){} ntBusy = false; }, 9000);
    fetch(api, opts)
      .then(function(r){ return r.text(); })
      .then(function(txt){
        clearTimeout(timer); ntBusy = false;
        var body = String(txt).replace(/^\s*\)\]\}'[^\n]*\n/, ''), obj = null;
        try{ obj = JSON.parse(body); }catch(e){}
        if(!obj || typeof obj !== 'object'){ if(onFail) onFail(); return; }  /* 응답을 못 읽으면 지금 배너를 그대로 둡니다 */
        if(obj.ok){ ntSave(obj.notice); ntShow(obj.notice); return; }
        /* 초대코드가 회수·타 기기·잠김이면 배너와 사본을 함께 지웁니다(초대 잠금과 같은 판정) */
        if(obj.reason === 'invalid' || obj.reason === 'already_used' || obj.reason === 'locked') ntClear();
      })
      .catch(function(){ clearTimeout(timer); ntBusy = false; if(onFail) onFail(); });  /* 오프라인 — 받아 둔 배너 유지 */
  }

  /* 다른 화면(초대 잠금·회수)에서도 부를 수 있게 열어 둡니다 */
  window.HomeNotice = { refresh: function(){ ntFetch(true); }, clear: ntClear };

  if(ntX) ntX.addEventListener('click', function(e){
    e.preventDefault();
    var cur = ntJson(NT_CACHE, null), n = cur && cur.notice ? ntClean(cur.notice) : null;
    if(n && n.updatedAt){
      var map = ntHideMap();
      map[ntCode()] = n.updatedAt;
      ntSet(NT_HIDE, JSON.stringify(map));
    }
    ntHide();
  });

  (function ntBoot(){
    var cached = ntFromCache(), done = false;
    function offline(){
      if(done) return;
      done = true;
      if(cached) ntShow(cached);            /* 서버에 못 닿을 때만 받아 둔 공지를 보여 줍니다 */
    }
    /* 내려간 공지를 받아 둔 사본으로 잠깐 띄우지 않도록, 먼저 서버에 물어보고
       실패(오프라인·응답 없음)했을 때만 캐시를 씁니다. */
    ntFetch(true, offline);
    setInterval(function(){ if(ntCode() && !document.hidden) ntFetch(true); }, NT_GAP);
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) ntFetch(false); });
    window.addEventListener('focus', function(){ ntFetch(false); });
    try{
      window.addEventListener('storage', function(e){
        if(e && e.key === NT_CACHE){ var c = ntFromCache(); if(c) ntShow(c); }
      });
    }catch(e){}
  })();

  try{ render(); }catch(e){}
  try{ hqInit(); }catch(e){}
  /* 단가 변경 내역은 화면을 먼저 그린 뒤 조용히 채웁니다(못 읽어도 기존 문구가 남습니다) */
  try{ prLoad(); }catch(e){}
  window.addEventListener('focus', function(){ if(page.classList.contains('on')) render(); });
  document.addEventListener('visibilitychange', function(){
    if(!document.hidden && page.classList.contains('on')) render();
  });
  window.addEventListener('storage', function(e){ if(!e || !e.key || e.key === MEMO_KEY) render(); });
  /* v216 — 창 크기(위젯 ↔ 넓은 창)가 바뀌면 보이는 줄 수를 다시 맞춥니다 */
  var fitT = 0;
  window.addEventListener('resize', function(){
    clearTimeout(fitT);
    fitT = setTimeout(function(){ if(page.classList.contains('on')){ try{ renderSched(); }catch(e){} } }, 120);
  });
  /* 홈 탭이 보이게 될 때(다른 탭에서 돌아옴) — 숨어 있는 동안에는 높이를 잴 수 없어 다시 맞춥니다 */
  try{
    new MutationObserver(function(){
      if(page.classList.contains('on')){ try{ renderSched(); }catch(e){} }
    }).observe(page, { attributes: true, attributeFilter: ['class'] });
  }catch(e){}
  /* 자정이 지나면 '오늘'이 바뀝니다 — 1분마다 날짜만 확인합니다 */
  var lastDay = dayNum(startOfDay(new Date()));
  setInterval(function(){
    var d = dayNum(startOfDay(new Date()));
    if(d !== lastDay){ lastDay = d; render(); return; }
    /* v168 — 같은 날에도 1분마다 발송 마감 남은 시간만 다시 계산합니다(다른 카드는 그대로) */
    if(page.classList.contains('on')){ try{ renderDeadline(scanSched()); }catch(e){} }
  }, 60000);
})();
