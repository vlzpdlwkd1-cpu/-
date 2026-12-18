
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2254';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.54 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📏 <b>슬림바가 더 얇아졌습니다</b> — 바 높이를 32 → <b>26px</b> 로 줄이고, 창이 바 바로 그 띠만 남기게 고쳤습니다. 바 위·아래로 보이던 빈 창 여백이 0px 입니다',
    '↔️ <b>기본 폭 1100 → 840px</b> — 주차 단추 선에 맞춘 컴팩트한 폭입니다. 예전에 1100px 로 저장된 기기도 한 번 840px 로 시작하고, 오른쪽 끝을 끌어 늘리면 그 폭을 기억합니다(더블클릭 840px)',
    '🧮 <b>계산기도 슬림바 아래에서</b> — [🧮 계산기]를 눌러도 창이 새로 열리지 않고, 바 바로 아래 320px 패널에서 숫자·연산·키보드 입력·결과 복사·지금 타이머까지 한 번에 됩니다(Esc 로 닫기)',
    '🅿️ <b>주차할인도 슬림바 아래에서</b> — 차량번호 4자리 조회 → 입차 차량·할인권(남은 매수)·매수 → [할인 적용]까지 360px 패널에서 끝납니다. 실제 할인권은 <b>한 번 더</b> 눌러야 차감됩니다',
    '⋮⋮ <b>옮길 곳이 보입니다</b> — 바 맨 왼쪽에 이동 손잡이(점 6개)를 두었습니다. 여기나 바의 빈 곳을 잡아 끌면 그대로 움직입니다',
    '🧰 <b>런처 v120</b> — 웹이 잰 바의 실제 자리·높이(barTop·barH)만큼만 창 영역을 잡고, 창이 짧게 나오는 PC 는 한 번 보정해 정확히 26px 를 남깁니다. 단가표·계산·출력은 그대로입니다'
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
