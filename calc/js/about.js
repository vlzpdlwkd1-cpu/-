
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2245';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.45 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🧾 <b>04 유용한 정보를 처음 열어도 첫 화면이 바로 보입니다</b> — 새로 설치한 PC·폰, 기기를 바꾼 뒤, 사이트 데이터를 지운 뒤처럼 <b>이 기기에 기억된 서브 탭이 없을 때</b> 하위 메뉴 칸만 보이고 아래가 텅 비어 있던 문제를 고쳤습니다',
    '💬 <b>처음이면 [응대 멘트]가 열려 있습니다</b> — 칩에서 이미 골라진 것으로 보이던 그 화면입니다. 방수 포인트·달성률 기준 같은 다른 칸은 예전처럼 누르면 열리고, 마지막에 보던 칸은 그대로 기억합니다',
    '🪟 <b>02·03·05~09 탭과 슬림바·2분할·미니창은 그대로</b> — 바 끝 [—] 최소화 · [□] 큰 창 · [✕] 숨기기, 폭 960 슬림바, 2분할 작업대 모두 예전 그대로입니다. 이번 판은 04 첫 화면 한 곳만 손봤습니다(단가표·금액·동기화·런처 파일 변화 없음)'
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
