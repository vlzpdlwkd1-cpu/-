
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v22117';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.117 · 이번 버전에 담긴 것 ──
     v2.2.117 — 06 주차할인 한 줄 상태(입차 N분 경과 · 2시간 등록됨/미등록) · 1시간/2시간 등록 원클릭 ·
     Ctrl+K 주차 카드 '로그인 →' · '입차당 할인 한도 적용 불가' 위젯 오안내 수정 */
  var NEW_IN = [
    '🅿️ <b>06 주차할인</b>을 한 줄로 단순하게 바꿨습니다 — 차량 카드에는 <b>입차 N분 경과 · 2시간 등록됨/미등록</b>만 보여 줍니다(적용 전/후 무료 시간 박스와 기본 무료 드롭다운은 삭제)',
    '⚡ <b>1시간 등록 · 2시간 등록</b>은 누르는 즉시 등록됩니다 — 다시 확인 버튼(2차 확인 창) 없이 한 번에 등록합니다(처리 중에만 버튼 잠금 · 적용 취소 기능은 그대로)',
    '🔎 <b>Ctrl+K 통합검색</b> 주차 카드 아래 링크를 <b>로그인 →</b>으로 바꿨고, 차량 카드에도 입차 경과·등록 여부를 한 줄로 보여 줍니다(누르면 06 주차할인 탭으로 바로 이동)',
    '🐛 <b>위젯 오안내 수정</b> — <b>입차당 할인 한도 적용 불가</b> 같은 주차 서버 응답 오류가 <b>PC 위젯이 켜져 있어야 주차할인을 쓸 수 있습니다</b>로 잘못 뜨던 문제를 고쳤습니다(실제 사유만 짧게 표시)',
    '🅿️ v2.2.116(v22116)의 02 예상수리비 머리 정리([📋 변동 내역] 왼쪽 · 단가·대조 기준일 오른쪽) · v2.2.115(v22115)의 06 주차할인 총 무료 시간 요약(최대 3시간 · 남은 할인 · 한도 완료 (3시간) · 추가 요금 0원) · v2.2.114(v22114)의 02 단가 변경 알약 배지(▲+3,000 · ▼-7,000 · 7일이 지나면 자동 소멸) · v2.2.113(v22113)의 홈 연말 문구(마지막 주 #D92D20 · 연말 마무리 잘 하세요🎆) · v2.2.112의 퀵 뷰 [🧾 원불 출력] · v2.2.111의 SM-G998N 배터리 82,000원 · 100원 절사(v2.2.110) 계산은 그대로입니다',
    '🅿️ 웹 v2.2.117(v22117) · 런처 v139 · 서버 v18 그대로 — 단가표 128종 · 100% 로컬 동작 · 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
