
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2264';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.64 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🧩 <b>아래 Edge 패널 복구</b> — 패널 창을 X 로 닫았거나 창이 없어도 포기하지 않고 <b>Start-EdgeApp</b> 으로 Edge 앱을 바로 새로 띄워 슬림바 단추·검색이 그대로 열립니다(대기 중 액션은 큐에 남아 전달)',
    '🖼️ <b>하얀 빈 창 수정</b> — 숨겨 둔 Edge 패널을 다시 띄울 때 SW_SHOW + SWP_FRAMECHANGED|SWP_SHOWWINDOW + RedrawWindow(INVALIDATE|UPDATENOW|ALLCHILDREN) 로 WebView 를 즉시 다시 그립니다',
    '📐 <b>아래 패널 크기</b> — Math.max(바 폭, 560) × 400 CSS px · SetWindowRgn 없음(흰 사각형 잔상 0) · 웹은 /win/state·hud-poll·mode 응답의 panel·panelKind 를 보고 부팅 즉시 body.hud-panel 과 해당 패널을 엽니다',
    '🔤 <b>단추 글자 잘림 수정</b> — 네이티브 바 기본 폭을 570 → <b>720 CSS px</b> 로 넓히고(저장된 폭이 680 미만이면 1회 720 자동 상향), 모든 단추를 TextRenderer.MeasureText(글자, 글꼴).Width + 10 CSS px 실측폭으로 배치해 ⚡퀵뷰 🔍검색 📝메모 🧮계산기 🅿주차 📱유심 이 1px 도 안 잘립니다 · 검색창이 남는 폭을 다 채웁니다',
    '🧰 <b>런처 v130</b> — /win/mode 응답에 panel·panelKind 추가 · X 닫기 뒤 열린 패널 표식 초기화 · 패널 표시 로그 강화. 단가표·계산·출력은 그대로입니다'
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
