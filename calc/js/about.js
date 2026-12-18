
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2255';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.55 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '⏳ <b>타이머에 시간을 더합니다</b> — 30분 상한을 풀어 최대 <b>180분</b>까지 이어갑니다. 도는 중·일시정지 중에 바의 <b>+5m · +10m</b> 를 누르면 남은 시간에 바로 더해집니다(09:50 → +10m → 19:50). 계산기 패널 아래에도 같은 단추가 있습니다',
    '🔁 <b>한 번 더 누르면 접힙니다</b> — 🧮 계산기·🅿 주차·⚡ 퀵뷰·🔍 검색·📝 메모·📱 유심은 이미 열린 상태에서 같은 단추를 다시 누르면 1줄 슬림바로 바로 돌아옵니다',
    '📐 <b>폭 700px · 높이 22px</b> — eZone 상단 「긴급메시지」를 가리지 않는 700px 폭으로 맞추고, 바를 26 → <b>22px</b> 로 더 얇게 줄였습니다. 기본 6단추 이름표가 한 줄에 다 들어갑니다(더블클릭 700px · 640/700/840/1200)',
    '🎨 <b>똑똑수첩 아이콘의 파스텔 블루</b> — 슬림바 배경을 #E3F0FF → #CBE2FF 그라데이션·#96C2F8 테두리로 바꾸고, 검색창·타이머·단추·핀/원복/창 버튼의 글자를 또렷하게 맞췄습니다',
    '🧰 <b>런처 v121</b> — 띠 하한을 16 CSS px 로 낮추고 아래 안전 여백을 1px 만 두어 실제 창도 22~23px 급으로 얇아졌습니다. 단가표·계산·출력은 그대로입니다'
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
