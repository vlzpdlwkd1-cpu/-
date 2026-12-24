
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v22107';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.107 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📱 <b>03 발송 스케줄 — 자급제폰 27개월 초과</b> 카드를 02 재서비스 90일 바로 옆에 넣었습니다 · 제조일·개통일만 넣으면 27개월 초과/이내를 바로 판정합니다',
    '📅 <b>상시 기준일</b>은 오늘 − 27개월로 매일 자동 계산(오늘 기준 <b>2024-09-24</b> 이전이면 <b>초과</b> · 구입증빙 필요) · 8자리·6자리·구분자(− . /) 아무거나 · 월말은 그 달 마지막 날로 보정',
    '📋 <b>안내 복사</b> 버튼 — “2024-07-01 제조·개통 기준 27개월 초과입니다. 만료일 2026-10-01 · 오늘 기준 +84일 — 구입증빙이 필요합니다.” 그대로 복사',
    '🏷️ 웹 v2.2.107(v22107) · 런처 v139 · 서버 v18 그대로 — 100% 로컬 계산(외부 서버 요청 0건) · 기존 발송 예정일·재서비스 90일·주간 발송표·공휴일·02 예상수리비 그대로'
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
