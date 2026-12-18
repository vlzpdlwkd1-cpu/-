
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2265';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.65 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🪄 <b>아래 Edge 패널 = 네이티브 바와 한 몸</b> — <b>Set-HudPanelRgn</b> 으로 Edge 자체 타이틀바(똑똑수첩 — □ ✕ · ~36 CSS px × 배율)와 좌우하 테두리를 잘라내고 바 바로 아래 <b>0px 틈</b>에 붙입니다 · 바를 끌면 아래 패널도 실시간으로 따라옵니다(SetWindowPos)',
    '🧱 <b>흰 창 잔상 차단(승규 님 #64409)</b> — 숨길 때 ShowWindow(0) + SetWindowPos(SWP_HIDEWINDOW) + DwmFlush · 0.8초 감시가 패널 닫힘 상태의 보이는 Edge 창을 즉시 숨김 · Start-EdgeApp 은 화면 밖(-32000,-32000)에서 띄워 흰 376×572 네모가 번쩍이지 않습니다',
    '⚡ <b>퀵뷰 = 미니창 + 퀵뷰 모드</b> — 네이티브 바 [⚡퀵뷰] 를 누르면 슬림바를 숨기고 Edge 창을 일반 미니창(376×572 · SetWindowRgn 해제)으로 되돌려 현장 퀵 뷰(감열 출력 포함)를 바로 엽니다 · 미니창에서 [▬ 슬림바] 를 누르면 네이티브 슬림바로 복귀',
    '🔍 <b>검색창 +60px</b> — 네이티브 바 기본 폭 720 → <b>780 CSS px</b>(sizeVer&lt;131 · 760 미만은 1회 자동 상향) · 늘어난 폭 전부 검색창으로 · 오른쪽 손잡이 폭 조절 그대로',
    '⬇️ <b>구버전 v115 미만 안내 배너</b> — 평문 내장형 이전 런처(v88 등) PC 위젯에만 상단에 <b>구버전 v88 · 바로 받기</b> 배너 표시(최신 런처·브라우저는 숨김 · 닫기는 그날 동안) · <b>런처 v131</b>'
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
