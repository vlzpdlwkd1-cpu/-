
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2256';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.56 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🪶 <b>얇은 슬림바 그대로</b> — 700×22px 한 줄을 유지했습니다. 손잡이·로고·검색창·타이머(+5m·+10m)·6단추·창 제어가 예전처럼 한 줄에 다 들어갑니다',
    '🧹 <b>바 아래 빈 칸을 없앴습니다</b> — 사진에서 보이던 흰/회색 여백(18~20px)의 원인을 런처에서 고쳤습니다. 창 영역은 언제나 「위 자름 + 22px」에서 끊고, 0.8초마다 실제 영역을 재서 Edge 가 풀면 그 자리에서 다시 자릅니다',
    '🎨 <b>바탕까지 같은 파스텔 블루</b> — 창 배경(html·body)과 바닥을 #CBE2FF 로 똑같이 덮고, 위젯에서는 바 테두리를 없애 <b>창 = 파스텔 한 덩어리</b>로 보입니다',
    '🔄 <b>[새로고침] = 런처까지 함께</b> — 새로고침을 누르면 쿨다운을 기다리지 않고 런처를 확인해, 뒤처져 있으면 그 자리에서 새 판으로 올립니다(지금 v122)',
    '🧰 <b>런처 v122</b> — 단가표·계산·출력은 그대로입니다. 얇은 바를 원하시는 말씀대로 2줄로 키우지 않았습니다'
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
