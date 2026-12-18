
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2262';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.62 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔄 <b>업데이트 재시작 뒤에도 슬림바 그대로</b> — 런처가 새 판으로 다시 뜨면 hud 상태가 풀려 [📌] 항상 위 · 드래그 · F1 핫키가 안 되던 문제. 웹이 120ms 확인에서 <b>hud:false</b> 를 보면 슬림바 요청을 1회 자동 재동기화(1.5초 쿨다운)해 창 영역(33px 절단) · F1/Alt+Q 핫키 · 항상 위를 즉시 되살립니다',
    '📌 <b>항상 위 · 드래그 수정</b> — [📌] 는 hudOn 이 아니라 <b>지금 보이는 창</b>이면 바로 HWND_TOPMOST 를 겁니다. 바 끌기도 재동기화 뒤 /win/drag-start 로 이어집니다',
    '🫥 <b>[✕] 흰 사각형 잔상 제거</b> — 숨길 때 창 영역을 풀지 않아(창 영역 원복 호출 제거) DWM 이 숨은 창을 다시 그리던 흰 사각형이 사라집니다. 다시 열 때 hudOn 이면 영역·핫키·항상 위를 재적용합니다',
    '🎨 <b>위 흰 공백 파스텔 통일</b> — Edge 창 캡션·테두리 색(DWMWA_CAPTION_COLOR 35)을 바 상단 색 <b>#E3F0FF</b> 로 맞춰, 위쪽에 어떤 여백이 잠깐 보여도 같은 파스텔 블루입니다',
    '🧰 <b>런처 v128</b> — /win/state 에 <b>hud: true|false</b> 추가(옛 자리 rect 는 hudRect) · Hide-Calc 영역 유지 · Show-Calc 복원 강화. 570×21px 슬림바·단가표·계산·출력은 그대로입니다'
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
