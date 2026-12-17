
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2244';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.44 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔍 <b>슬림바 검색창에 낱말을 쳐도 큰 창으로 안 튀어나갑니다</b> — 모델명(s928)·유심각인(FGCA) 말고 <b>케어플러스 · 주차 · 방수 · 응대 멘트</b> 같은 말을 넣고 Enter 를 치면, 예전처럼 바가 사라지고 통합검색 창이 펼쳐졌습니다. 이제 [🔍 검색] 단추와 똑같이 <b>바로 아래 패널</b>에 결과가 열립니다',
    '🪟 <b>바는 그대로, 아래로만 늘어납니다</b> — 통합검색 패널(높이 460)이 한 줄 바 밑에 바로 열리고, 넣은 낱말로 결과를 그 자리에서 보여 줍니다(결과를 누르면 그때만 큰 창에서 엽니다)',
    '⌨️ <b>패널이 열린 채로 이어 치는 글자도 바로 찾습니다</b> — 바의 찾기 칸에 다음 낱말을 넣으면 패널이 접혔다 다시 열리지 않고 그 자리에서 결과만 바뀝니다',
    '↩️ <b>Esc 면 내 폭·자리의 32px 한 줄 바로 돌아옵니다</b> — 동시에 커서도 바의 찾기 칸으로 돌아옵니다(사라진 입력칸이 커서를 쥐고 있어 글자가 안 들어가던 문제)',
    '💰 <b>모델명(s928)은 부품별 수리비 · 유심각인(FGCA)은 변환 결과 그대로</b> — 이번 판은 검색창의 낱말 검색 길만 바꿨습니다',
    '🪟 <b>바 끝 [—] 최소화 · [□] 큰 창 · [✕] 숨기기 · 끌기 · 폭 960px 은 그대로</b> — 통합검색 패널의 높이(460)도 [🔍 검색] 단추로 열 때와 같습니다'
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
