
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2222';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.22 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔧 02 예상수리비 · Z 플립3(SM-F711N)에서 전면+서브 액정에 후면커버까지 함께 고르면 백글라스 테이프(KIT) 4,000원이 부품값에서 빠집니다',
    '👀 후면커버를 새 부품으로 갈면 테이프가 붙어 나와 KIT 를 다시 사지 않습니다 — 전면 457,000 + 서브 111,000 + 후면 40,500 에 공임 통합 36,500 · KIT 4,000 을 빼서 합계 568,000원입니다',
    '📋 KIT 값은 기종별로 data/repair-prices.json 의 backKit 에 값이 있을 때만 적용합니다 — 값이 없는 다른 기종은 금액이 하나도 바뀌지 않습니다',
    '합계 아래 줄 · 안내 복사 · 감열지 · 퀵 뷰 합계에도 후면커버 KIT 제외가 함께 적힙니다. 01 계산기 · 07 개인 MBO · 05 유용한 정보는 v2.2.21 그대로입니다'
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
