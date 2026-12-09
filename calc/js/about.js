
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v207';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.0.7 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🚀 폴드·플립도 동시 교체 공임 통합 대상에 넣었습니다 — 전면 액정+메인보드(폴드6 25,000원 · 플립7 36,000원), 전면+서브(22,000원), 액정+배터리(15,000원), 배터리+후면(폴드 7,500원 · 플립 14,500원)처럼 두 부품을 함께 하면 공임이 한 번만 들어가는 만큼 자동으로 뺍니다(02 예상수리비·⚡ 현장 퀵 뷰 같은 금액)',
    '🏷 폴드·플립 단품 공임을 공식 공임표(폴더블 칸)에 맞췄습니다 — 전면 액정 40,000 · 서브 액정 22,000 · 메인보드 40,000 · 배터리 37,000 · 후면 14,500원',
    '⚡ 현장 퀵 뷰의 「동시교체하면 …」 안내 칩이 부품을 고르는 중에도 사라지지 않고 계속 남습니다. 그 기종에서 가능한 조합을 모두 보여 주고, 지금 고른 조합은 파란 테두리와 [적용]으로 표시합니다'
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
