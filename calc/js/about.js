
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2259';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.59 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📏 <b>570×21px 슬림바</b> — eZone <b>[모바일상록센터]…[백승규]</b> 줄에 딱 맞는 570px 폭으로 맞췄습니다. 검색창(~95px) · 타이머 · 단추 6개 이름표(퀵뷰·검색·메모·계산기·주차·유심) · 📌 ⚙ 원복 — □ ✕ 가 글씨 깨짐·줄바꿈 없이 한 줄에 들어갑니다(프리셋 520/570/650/840)',
    '✂️ <b>글씨 윗부분 잘림 수정</b> — 창 영역을 위에서 2px 더 자르던 것을 없애고 첫 추정을 30 CSS px 로 낮춰 <b>10m 20m</b>·<b>퀵뷰</b>·<b>검색</b> 글자가 온전히 보입니다. 바 높이는 21px, 단추·입력은 17px 로 위아래 2px 여유를 두어 선명합니다',
    '⌨️ <b>F2 로 바로 검색</b> — eZone 등 다른 창을 보다가 F2 를 누르면 똑똑수첩이 앞으로 오며 찾기 칸에 커서가 들어갑니다(UI 스레드 핫키 창에서 WM_HOTKEY 수신 · 렌더러 SetFocus)',
    '🫥 <b>[✕] 숨김 잔상·렉 제거</b> — 숨기기 직전에 흰 창이 번쩍이던 문제를 고쳤습니다. 먼저 창을 화면에서 감춘 뒤 영역을 풀어 흰 여백 잔상이 남지 않습니다',
    '🧰 <b>런처 v125</b> — 570×21px · F2 핫키 수신(UI 스레드) · 숨김 순서 · 위 잘림 수정. 단가표·계산·출력은 그대로입니다'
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
