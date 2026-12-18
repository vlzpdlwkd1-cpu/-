
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2263';   /* sw.js 캐시 버전과 함께 올립니다 */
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
    '🪟 <b>순수 Windows 네이티브 슬림바</b> — Edge 창을 잘라 붙이던 방식에서 WinForms <b>HudBarForm</b>(FormBorderStyle=None)으로 직접 그립니다. 타이틀바 0px → <b>위 공백 0px</b> · [✕] 는 Hide() 만 → <b>흰 사각형 잔상 0px</b>',
    '🎨 <b>파스텔 블루 한 줄 바</b> — <b>#E3F0FF → #D2E6FF</b> 그라데이션 · 1px 테두리 #93B8E8 · ⋮⋮ 끌어 이동 · 오른쪽 끝 6px 손잡이로 폭 520~1400px 조절 · 위치 기억(winpos-hud.txt)',
    '⌨️ <b>네이티브 검색창</b> — <b>모델명·유심·검색</b> 입력 후 Enter → 바 바로 아래 Edge 패널이 열리며 유심 변환 · 기종 수리비 · 통합검색을 실행. F1(보조 Alt+Q) 글로벌 핫키가 바를 앞으로 올리고 검색창에 커서를 넣습니다',
    '⏳ <b>타이머 칩</b> — ⏳10m · 20m 클릭으로 누적(+10m/+20m), 도는 중에는 mm:ss 카운트다운 · 클릭 일시정지/이어서 · 우클릭 리셋 · 웹 타이머와 동기화',
    '🧰 <b>6단추 · 아래 Edge 패널</b> — ⚡퀵뷰 🔍검색 📝메모 🧮계산기 🅿주차 📱유심을 누르면 바 바로 아래(bar.Width×360px)에 Edge 패널이 열립니다. 같은 단추를 한 번 더 누르거나 Esc 로 닫힘(토글) · 📌 항상 위 · ⚙ 설정 · ↗ 미니창 복원',
    '🧰 <b>런처 v129</b> — GET /win/hud-poll(액션) · POST /win/hud-panel · /win/hud-sync 추가 · /win/state hudDpr 따옴표 오타 수정(JSON 정상화). 570px 한 줄·단가표·계산·출력은 그대로입니다'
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
