
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2289';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.89 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🖥️ <b>홈(오늘) 첫 카드 「오늘 챙길 일정 · 해피콜」이 위젯 기본 창(860×760)에서 아래가 잘리고, 날짜 메모로 만든 일정 줄이 보이지 않던 문제를 고쳤습니다</b> — S/N · 보증 판별기 카드가 들어온 뒤로 카드 내용이 높이보다 길어져 생긴 문제입니다',
    '📐 <b>넓은 창이면서 높이가 낮을 때(≤979px)만 첫 카드를 촘촘하게</b> — 여백과 줄 높이를 조금 줄이고 도움말 두 줄을 접어 «일정 1줄 이상 + S/N · 보증 판별기 4줄»이 한 카드에 다 들어갑니다(값·날짜 줄은 그대로)',
    '📜 <b>아주 낮은 창에서는 첫 카드가 스스로 스크롤</b> — 일정 칸이 0 높이로 짜부라져 안 보이는 일이 없게 최소 높이를 지킵니다. 넓고 높은 창은 예전 모습 그대로입니다',
    '🏷️ 웹 v2.2.89(v2289) · 런처 v138 — 런처·단가표·다른 탭은 그대로입니다. 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
