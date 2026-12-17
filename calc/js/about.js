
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
    '⏳ <b>슬림바에 초미니 타이머가 들어왔습니다</b> — 한 줄 바의 <b>검색창 바로 오른쪽</b>에 [⏳ 10m] [20m] 칩이 있고, [⏱] 을 누르면 5m·30m 칩이 같은 자리에 펼쳐집니다. 누르면 바로 시작합니다',
    '⏱️ <b>09:59 처럼 조용히 줄어듭니다</b> — 창이 커지지 않고 32px 한 줄 바 안에서만 돕니다. 칩을 한 번 누르면 일시정지(⏸), 다시 누르면 이어서, [✕] 나 우클릭이면 취소입니다',
    '🔔 <b>00:00 이 되면 소리 없이 주황으로 은은하게 깜박입니다</b> — 고객 앞에서도 티가 나지 않습니다. 칩을 누르면 해제되고, 도는 중에 바를 접었다 켜거나 화면을 새로 열어도 이어서 돕니다',
    '⚙️ <b>[⚙ 슬림바 설정]에서 끌 수 있습니다</b> — 처음엔 켜져 있고, 좁은 폭(520~680px)에서는 20m·⏱ 을 접어 10m 하나만 남깁니다',
    '🧾 <b>04 유용한 정보를 처음 열어도 첫 화면이 바로 보입니다</b> — 새로 설치한 PC·폰, 기기를 바꾼 뒤, 사이트 데이터를 지운 뒤처럼 이 기기에 기억된 서브 탭이 없을 때 하위 메뉴 칸만 보이고 아래가 텅 비어 있던 문제를 고쳤습니다(처음이면 [응대 멘트]가 열려 있습니다)',
    '🪟 <b>02·03·05~09 탭과 2분할·미니창은 그대로</b> — 바 끝 [—] 최소화 · [□] 큰 창 · [✕] 숨기기, 폭 960 슬림바, 2분할 작업대 모두 예전 그대로입니다(단가표·금액·동기화·런처 파일 변화 없음)'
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
