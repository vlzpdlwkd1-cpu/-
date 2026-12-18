
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2267';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.67 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📏 <b>슬림바 가로 폭 940 CSS px</b> — 늘어난 160px 전부 검색창으로 · 왼쪽 단추 + 오른쪽 아이콘 + 검색창 최소 100px 를 합산한 필요 폭을 <b>HudBarForm.MinimumSize</b> 로 잠가 어떤 폭에서도 ✕ 등 오른쪽 끝이 바 밖으로 잘리지 않습니다',
    '⚡ <b>퀵뷰가 3초 뒤 슬림바로 돌아가던 문제 완전 차단</b> — <b>hudUserLeft</b> 영구 잠금(force:true 만 통과 · reason user-left-hud) · hud-poll 액션에 빠져 있던 miniqv 수정 · 퀵뷰가 준비 전이면 재시도해 반드시 열립니다',
    '⏳ <b>타이머 직접 입력</b> — 네이티브 20m▾ 단추(또는 쉬는 중 ⏳ 라벨) → 10m · 20m · +5m · +10m · 직접 입력(1~180분) · 리셋 메뉴 · 웹 ⏱ 팝오버에도 직접 입력 칸 + [시작] · Enter',
    '📌 <b>항상 위 고정 ON</b> — 진한 파란 바탕(#2563EB→#1D4ED8) + 흰 아이콘으로 켜짐이 한눈에 보입니다',
    '🎯 <b>개인 MBO 내 항목 추가·삭제</b> — 항목명 · 목표 수치 · 단위 · 현재 수치를 넣어 내 MBO 카드 추가 · 기본 항목 숨김 · [항목 초기화(기본 복원)] · 이 브라우저 localStorage 에 저장',
    '🏷️ <b>런처 v133</b> · 웹 v2.2.67(v2267) — 평문 내장형 .bat · Trellix 우회 유지'
  ];

  (function fillNew(){
    var box = document.getElementById('amNew');
    if(!box || !NEW_IN.length) return;
    var html = '<div class="am-new-h">이번 버전 ' + fmtVer(VER) + '에 담긴 것</div><ul class="am-new-l">';
    for(var i = 0; i < NEW_IN.length; i++) html += '<li>' + NEW_IN[i] + '</li>';
    box.innerHTML = html + '</ul>';
    box.hidden = false;
  })();

  function open(){
    modal.hidden = false;
    var x = document.getElementById('amClose');
    if(x){ try{ x.focus({preventScroll:true}); }catch(e){} }
  }
  function close(){ modal.hidden = true; }
  brand.addEventListener('click', function(e){ e.preventDefault(); open(); });
  brand.addEventListener('keydown', function(e){
    if(e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'){ e.preventDefault(); open(); }
  });
  var bClose = document.getElementById('amClose');
  var bOk = document.getElementById('amOk');
  if(bClose) bClose.addEventListener('click', close);
  if(bOk) bOk.addEventListener('click', close);
  modal.addEventListener('click', function(e){ if(e.target === modal) close(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !modal.hidden) close(); });
})();
