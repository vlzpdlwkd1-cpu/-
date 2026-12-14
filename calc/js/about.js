
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2220';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.20 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🎯 「SNPS 목표」를 메인 탭에서 뺐습니다 — 이제 07 개인 MBO 안의 하위 탭 [📊 SNPS 목표] 로 들어갑니다',
    '🗂️ 07 개인 MBO 위에 [🎯 개인 MBO] [📊 SNPS 목표] 두 칸이 생겼습니다 — 앱을 열면 늘 🎯 개인 MBO 부터 보이고, 칸을 눌러 오갑니다',
    '🔢 SNPS 칸은 예전 03 페이지 그대로입니다 — 응답 건수 입력 · 목표 점수 시뮬레이션 · 결과 복사 · 전체 초기화 모두 그 자리에 있고, 초대코드 인증 뒤 서버 기준값으로 계산합니다',
    '🔎 메인 탭 번호를 00~08 로 다시 매겼습니다(03 발송 스케줄 · 04 유용한 정보 · 05 QR 안내 · 06 주차할인 · 07 개인 MBO · 08 업무교육자료). 옛 링크(#snps) · 옛 시작 탭 · 통합검색(Ctrl+K)의 SNPS 결과는 개인 MBO > SNPS 목표 칸으로 바로 열립니다',
    '01 계산기 · 02 예상수리비 · 04 발송 스케줄 · 05 유용한 정보는 v2.2.19 그대로입니다'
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
