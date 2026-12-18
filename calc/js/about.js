
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2266';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.66 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🚫 <b>미니 ↔ 슬림바 경합 차단</b> — ⚡퀵뷰·복원 전환 직후 3초 동안 자동 <b>mode:hud</b> 재동기화를 런처가 거절(<b>ignored:true</b>) · 웹은 먼저 hud-on·hud-native·hud-panel 클래스를 벗기고 120ms hud-poll 을 즉시 멈춘 뒤 5초간 자동 hud 요청을 막습니다(사용자가 직접 누른 [▬ 슬림바] 는 force:true 로 통과)',
    '🪟 <b>흰 빈 창 원천 제거</b> — SW_HIDE 대신 <b>WS_EX_LAYERED + WS_EX_TRANSPARENT + WS_EX_TOOLWINDOW</b> · SetLayeredWindowAttributes(Alpha=0 · 투명 + 클릭 통과 + 작업표시줄 숨김)로 숨기고, 다시 띄울 때 Alpha=255 로 되돌려 GPU 백버퍼를 살린 채 0.001초 만에 선명하게 표시 · 0.8초 감시는 보임이 아니라 알파로 판정',
    '🧩 <b>Edge 프로세스 중복 방지 락</b> — Start-EdgeApp · Start-CalcWindow 앞에 살아 있는 hWnd 가 있으면 새 프로세스를 절대 띄우지 않고 기존 창만 사용(edgeStartingUntil)',
    '🏷️ <b>런처 v132</b> · 웹 v2.2.66(v2266) — 슬림바 780 CSS px · 아래 Edge 패널 일체형 · ⚡퀵뷰 미니창 + 퀵뷰 모드 그대로'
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
