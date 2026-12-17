
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2240';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.40 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🎯 <b>슬림바가 이제 한 줄로 제대로 뜹니다</b> — 런처 v110. Edge 앱 창이 위에 그리는 자기 타이틀바(똑똑수첩 — □ ✕)는 창 영역으로 잘라내고, 화면에는 검색창·단추가 있는 우리 한 줄만 남깁니다',
    '↔️ <b>슬림바 기본 폭을 820px 로 넓혔습니다</b> — eZone 상단 긴급메시지 앞까지 쓸 수 있습니다(직접 고른 폭은 그대로, [⚙] 에서 580·700·820 으로 바로 바꿀 수 있음)',
    '🔎 검색에 <b>s928</b> 처럼 모델명을 치면 바로 아래에 수리비 안내가 열리고, <b>Esc</b> 를 누르면 내가 정해 둔 폭·자리의 한 줄 바로 돌아갑니다',
    '🧩 창을 키우거나 줄여도 <b>안쪽 높이를 한 번 더 맞춰</b> 32px 바·420px 패널이 화면 배율이 다른 PC 에서도 정확히 맞습니다 — [—] 최소화 · [□] 큰 창 · [✕] 숨기기는 한 줄 안에서 그대로'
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
