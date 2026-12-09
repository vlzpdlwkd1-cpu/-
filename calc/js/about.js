
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v208';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.0.8 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🖨️ 02 예상수리비·⚡ 현장 퀵 뷰 하단에 [감열 출력]을 넣었습니다 — 고른 부품 금액을 삼성전자서비스 80mm 감열지(인쇄 폭 72mm) 예상수리비 표로 바로 찍습니다. 표는 동료가 쓰던 감열지 양식 그대로 「예상 수리비용 안내 · 모 델 · 수리비용(기본·리퍼·단품) · 수리부품 · *리퍼? · *단품?」',
    '👀 [감열 출력]을 누르면 실제 72mm 폭 그대로 미리보기가 먼저 뜨고, [🖨️ 바로 인쇄]로 Windows 감열 프린터에서 한 장 나옵니다(용지 80mm · 여백 2mm로 맞춰 인쇄)',
    '📱 SM-A156L(갤럭시 A15 5G) 신설 — A 시리즈 SM-A155N(A15 LTE) 옆에 넣었습니다 · 액정 반납가 90,500원 / 미반납가 130,500원 · 배터리 61,500원'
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
