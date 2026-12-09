
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v204';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.0.4 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '⚡ 현장 퀵 뷰 — 수리비 카드를 누르면 복사 대신 선택(✓)됩니다. 하단 합계 바에 「선택 2개 · 427,500원 (동시교체 -20,000원 적용) [복사] [해제]」처럼 나오고, [복사]를 눌러야 클립보드에 들어갑니다',
    '➕ 카드를 1개만 골라도 합계 바가 떠서 금액을 바로 확인·복사할 수 있습니다. 전면 액정·메인보드·배터리·후면커버를 2개 이상 고르면 동시 교체 공임 차감을 자동으로 빼 줍니다',
    '📶 퀵 뷰 사내 Wi-Fi QR 두 장을 144→104px 로 줄였습니다 — 미니창에서 수리비 카드가 아래로 밀리지 않고 한눈에 들어옵니다(탭하면 크게 보기 그대로)',
    '📁 [폴더 지정] 창이 똑똑수첩 창 뒤(맨 밑)로 숨던 문제 수정 — 이제 항상 맨 위에 뜹니다',
    '💾 업데이트 뒤 창 위치·메모 폴더 지정이 초기화되어 보이던 문제 수정 — 갈아타기 직전 자리 저장·설정 백업(.bak)·자동 재연결',
    '🔁 미니창에서 큰 창으로 돌아가지 못하던 문제 수정 — 미니 판정을 넓히고(520px) 큰 창은 최소 640×600 으로 복원합니다'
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
