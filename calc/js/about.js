
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v22116';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.116 · 이번 버전에 담긴 것 ──
     v2.2.116 — 02 예상수리비 머리 긴 정적 제목 삭제 · [📋 변동 내역] 왼쪽 · 단가·대조 기준일 오른쪽 */
  var NEW_IN = [
    '🧹 <b>02 예상수리비</b> 머리의 긴 정적 제목을 없앴습니다 — 왼쪽에 <b>📋 변동 내역</b> 버튼, 오른쪽에 <b>단가 · 대조 기준일</b>만 한 줄로 깔끔하게 놓았습니다',
    '📋 <b>📋 변동 내역</b> 모달(최근 단가 변동 83건 · 분류 칩 · 모델 누르면 그 기종 열기)은 그대로입니다 — 버튼 자리만 왼쪽으로 옮겼습니다',
    '🅿️ v2.2.115(v22115)의 <b>06 주차할인 총 무료 시간</b> 요약(최대 3시간 · 남은 할인 · 한도 완료 (3시간) · 추가 요금 0원)과 슬림바 요약 · v2.2.114(v22114)의 02 단가 변경 알약 배지(▲+3,000 · ▼-7,000 · 7일이 지나면 자동 소멸) · v2.2.113(v22113)의 홈 연말 문구(마지막 주 #D92D20 · 연말 마무리 잘 하세요🎆) · v2.2.112의 퀵 뷰 [🧾 원불 출력] · v2.2.111의 SM-G998N 배터리 82,000원 · 100원 절사(v2.2.110) 계산은 그대로입니다',
    '🅿️ 웹 v2.2.116(v22116) · 런처 v139 · 서버 v18 그대로 — 단가표 128종 · 100% 로컬 동작 · 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
