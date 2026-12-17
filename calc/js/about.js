
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2241';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.41 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🚀 <b>슬림바를 끌 때 더는 덜덜 떨리지 않습니다</b> — 런처 v111. 마우스를 누른 순간 딱 한 번만 런처에 알리고, 그 뒤로는 런처가 15ms 간격으로 커서를 따라가 창을 옮깁니다(HTTP 왕복 0ms · Windows 창 끄는 느낌)',
    '📌 <b>[📌 항상 위 고정]</b> — 기본으로 켜져 있어 eZone 을 클릭해도 한 줄 바가 뒤로 숨지 않습니다. 누르면 꺼지고, 고른 상태는 다음에도 그대로입니다',
    '⚡🔍📝 <b>퀵뷰 · 검색 · 메모도 바 아래에서 바로</b> — 큰 창으로 튕기지 않고 바로 아래에 펼쳐집니다(기종 검색·부품 수리비·삼케플·안내 복사 / 통합검색 결과 / 빠른 메모 작성). Esc 를 누르면 내 폭·자리의 한 줄 바로 돌아옵니다',
    '🎨 <b>슬림바를 파스텔 톤으로 다듬었습니다</b> — 뒤 eZone 화면이 비쳐 탁해 보이지 않게 불투명 배경으로 바꾸고, 맨 왼쪽 📒 똑똑수첩 배지와 위쪽 흰 여백도 바로잡았습니다',
    '↔️ <b>기본 폭 960px(최대 1150px)</b> — 오른쪽 긴급메시지 앞까지 넓게 쓰고, 모든 단추가 여유 있게 한 줄에 들어갑니다. 단추에 마우스만 올려도 정확한 이름이 뜹니다',
    '🧩 바 끝의 <b>[—] 최소화</b> · <b>[□] 큰 창</b> · <b>[✕] 숨기기</b>는 그대로 — 숨김이 다 버리면 바탕화면 아이콘을 다시 더블클릭하면 보던 모드 그대로 돌아옵니다'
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
