
/* ══════════════════ v126 · 홈(이번 한 주도 화이팅😍) ══════════════════
   · 00 메모장(sangteol.memo.v1)에 적어 둔 날짜만 읽어 오늘·내일·7일 안쪽 일정을 모읍니다.
     알아보는 날짜: 2026-12-09 · 2026.12.09 · 12/09 · 12월 9일 (연도가 없으면 다가오는 날로 봅니다)
   · 메모가 없으면 안내만 보여 줍니다 — 예시 고객·가짜 일정은 넣지 않습니다.
   · 바뀐 단가·자료 세 줄은 실제 배포 이력에서 고른 것입니다(버전을 올릴 때 함께 봅니다).
   · 다음 버전의 통합 검색(Ctrl+K)이 이 화면 위에 얹히기 쉽게, 홈은 자기 데이터만 스스로 그립니다. */
(function(){
  'use strict';
  var page = document.getElementById('page-home');
  if(!page) return;

  var MEMO_KEY = 'sangteol.memo.v1';
  var MAX_ROWS = 3;      /* 카드에 보이는 일정 줄 수 */
  var NEAR = 7;          /* '임박'으로 볼 범위 — 오늘부터 7일 */
  var WD = ['일', '월', '화', '수', '목', '금', '토'];

  /* 이번 주 바뀐 단가·자료 — 실제로 반영된 것만 적습니다 */
  var UPDATES = [
    { tag: '단가', cls: '', text: '갤럭시 S21 배터리 71,500원 반영', tab: 'repair' },
    { tag: '자료', cls: 'doc', text: '충전·급방전 교육자료 · 검색·분류', tab: 'edu' },
    { tag: '보안', cls: 'sec', text: '초대코드 5회 틀리면 5분 잠금', tab: '' }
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
    return a ? String(a.textContent || '').trim() : '';
  }
  function renderDate(){
    var d = new Date();
    if(dateEl) dateEl.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WD[d.getDay()] + '요일';
  }
  function renderSched(){
    if(!schedBox) return;
    if(schedGo) schedGo.textContent = (no('sch') || '04') + ' 탭 보기';
    var list = scanSched(), shown = list.slice(0, MAX_ROWS), html = '', i;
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
          '<button type="button" data-go="sch">' + esc(no('sch') || '04') + ' 발송 스케줄</button>' +
          '<button type="button" data-go="memo">' + esc(no('memo') || '00') + ' 메모장</button>' +
        '</div>';
    } else if(list.length > MAX_ROWS){
      html += '<div class="hfoot">외 <b>' + (list.length - MAX_ROWS) + '개</b> 더 — ' +
        esc(no('memo') || '00') + ' 메모장에 있어요</div>';
    } else {
      html += '<div class="hfoot">눌러서 그 메모를 바로 엽니다 · 해피콜 역산은 ' +
        esc(no('sch') || '04') + ' 발송 스케줄</div>';
    }
    schedBox.innerHTML = html;
  }
  function renderUpd(){
    if(!updBox) return;
    if(verEl) verEl.textContent = appVer();
    var html = '', i;
    for(i = 0; i < UPDATES.length; i++){
      var u = UPDATES[i], num = u.tab ? no(u.tab) : '';
      var inner = '<span class="hbadge ' + u.cls + '">' + esc(u.tag) + '</span>' +
        '<span class="htxt">' + esc(u.text) + '</span>' +
        '<span class="hsub">' + (num ? esc(num) + ' 탭' : '자동') + '</span>';
      html += u.tab
        ? '<button class="hrow" type="button" data-go="' + esc(u.tab) + '" title="' + esc(u.text) + ' — 바로 보기">' + inner + '</button>'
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
  function render(){
    renderDate();
    renderSched();
    renderUpd();
    renderMemo();
    var sel = page.querySelectorAll('.hgrid2 .hno');
    for(var i = 0; i < sel.length; i++) sel[i].textContent = no(sel[i].getAttribute('data-no')) || sel[i].textContent;
  }
  window.__homeRender = render;

  /* 카드 안의 바로가기 — 탭 버튼을 그대로 눌러 기존 전환 로직을 씁니다 */
  page.addEventListener('click', function(e){
    var t = e.target, b = (t && t.closest) ? t.closest('[data-go],[data-memo],[data-memo-new]') : null;
    if(!b || !page.contains(b)) return;
    if(b.hasAttribute('data-memo-new')){ openMemo('', true); return; }
    if(b.hasAttribute('data-memo')){ openMemo(b.getAttribute('data-memo'), false); return; }
    var go = b.getAttribute('data-go');
    if(go) goTab(go);
  });

  try{ render(); }catch(e){}
  window.addEventListener('focus', function(){ if(page.classList.contains('on')) render(); });
  document.addEventListener('visibilitychange', function(){
    if(!document.hidden && page.classList.contains('on')) render();
  });
  window.addEventListener('storage', function(e){ if(!e || !e.key || e.key === MEMO_KEY) render(); });
  /* 자정이 지나면 '오늘'이 바뀝니다 — 1분마다 날짜만 확인합니다 */
  var lastDay = dayNum(startOfDay(new Date()));
  setInterval(function(){
    var d = dayNum(startOfDay(new Date()));
    if(d !== lastDay){ lastDay = d; render(); }
  }, 60000);
})();
