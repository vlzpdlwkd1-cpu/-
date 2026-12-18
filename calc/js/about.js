
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2257';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.57 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📏 <b>580×19px 초슬림</b> — 폭을 580px 로 줄여 eZone <b>긴급메시지</b> 칸을 넘지 않습니다. 높이도 22 → 19px, 글자 위·아래 공백을 0 으로 깎아 더 얇아졌습니다',
    '⌨️ <b>F2 로 바로 검색</b> — eZone 등 다른 창을 보다가 F2 를 누르면 똑똑수첩이 앞으로 오며 찾기 칸에 커서가 들어갑니다(바 안에서 F2 를 눌러도 바로 입력)',
    '✂️ <b>첫 실행 글자 잘림 수정</b> — 첫 진입 때 창이 줄어든 뒤의 실제 위 크롬(Edge 타이틀바)을 다시 재어 맞추고, 추정값은 30 CSS px 로 보수적으로 잡아 첫 화면부터 글자가 다 보입니다',
    '🪟 <b>혼자 커지던 문제 수정</b> — 런처 업데이트로 다시 시작할 때 이어받은 창을 미니 크기로 되돌리지 않습니다. 슬림바가 갑자기 커져도 웹이 스스로 580×19 한 줄로 되돌립니다',
    '🧰 <b>런처 v123</b> — 6단추 이름표(퀵뷰·검색·메모·계산기·주차·유심)가 580px 한 줄에 다 들어가고, 620px 미만에서는 [미니] 단추만 접힙니다. 단가표·계산·출력은 그대로입니다'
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
