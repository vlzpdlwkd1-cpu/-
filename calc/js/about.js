
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2260';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.60 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '⬜ <b>위쪽 흰 공백(~30px) 제거</b> — 보더리스(WS_POPUP) Edge 창은 창 여백을 7px 로 보고하지만 클라이언트 맨 위 ~25 CSS px 는 여전히 타이틀바 자리입니다. 런처가 <b>최소 크롬 하한(25 CSS px + 테두리 · 1.10x 기준 35px)</b> 보다 작게 자르지 못하게 클램프하고 첫 추정도 25 CSS px(guess25)로 낮춰, 글자는 안 잘리고 위 흰 공백은 0px 입니다',
    '⌨️ <b>F1 (보조 Alt+Q) 로 바로 검색</b> — eZone 이 F2 키를 선점해도 <b>F1</b> 을 누르면 똑똑수첩이 앞으로 오며 찾기 칸에 커서가 들어갑니다(보조 <b>Alt+Q</b> 도 함께 등록 · Edge 도움말 탭은 preventDefault 로 안 열림)',
    '🛡️ <b>calib 오측 가드</b> — outer − inner 가 14 CSS px 미만(WS_POPUP 측정 오류)이면 calib 요청을 보내지 않아 위 크롬을 7px 로 덮어쓰던 문제를 막았습니다',
    '🧰 <b>런처 v126</b> — 최소 크롬 하한 클램프 · guess25 · F1(id 9002)+Alt+Q(id 9003) 동시 등록. 570×21px 슬림바·단가표·계산·출력은 그대로입니다'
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
