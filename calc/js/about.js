
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v213';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.1.3 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔧 02 예상수리비 단가 정정 — 갤럭시 A16 LTE(SM-A165N) 전면 액정을 반납가 82,000원 · 미반납가 135,000원으로 바로잡았습니다. 공식 안내가 121,500원 한 값이라 계산이 어긋나던 기종입니다',
    '↩️ 액정 카드 아래에 「반납 82,000 / 미반납 135,000」 두 줄과 [액정 반납] 토글이 생겼습니다 — 파손 액정을 반납하면 82,000원, 반납하지 않으면 135,000원으로 합계가 바뀝니다',
    '🧾 ⚡ 현장 퀵 뷰와 80mm 감열지에도 같은 두 값이 찍히고, 표 아래에 「반납가 기준: 파손 액정 반납 시 적용 / 미반납가: 액정을 반납하지 않을 때 적용」 주석이 붙습니다',
    '📋 02 [변동 내역]에 2026.12.09 자로 「A16 LTE 전면 액정 반납 121,500 → 82,000원 · 미반납 121,500 → 135,000원」이 올라갑니다. 배터리(60,000원) · 후면(22,000원) · 메인보드는 그대로입니다'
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
