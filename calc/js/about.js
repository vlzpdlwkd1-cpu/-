
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2236';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.36 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '⌨️ 이제 <b>모델명만 쳐도</b> 바로 아래에 수리비가 나옵니다 — s928 · SM-S928N · s24 · 플립6 을 넣으면 Enter 없이(250ms) 그 기종 부품별 수리비 · 삼케플 계산이 펼쳐지고, 백스페이스로 지우면 32px 한 줄 바로 돌아옵니다',
    '📱 유심 각인 네 글자(FGCA)도 치는 순간 변환 결과가 펼쳐집니다(한글 조합 중에는 기다렸다가)',
    '🪟 바 끝 창 단추가 <b>[—] 최소화 · [□] 큰 창으로 · [✕] 숨기기</b> 세 개 — 제목 표시줄이 없어도 한 줄에서 바로',
    '🧹 PC 위젯의 위 타이틀바를 <b>화면에서 100% 잘라냅니다</b> — 창 높이는 32px, 보이는 것은 한 줄 바뿐(런처 v106)',
    '🔄 새 판이 올라오면 화면이 <b>스스로 한 번 새로 열립니다</b> — Edge 위젯 창에서 Ctrl+F5 가 안 먹어도 옛 화면이 남지 않습니다'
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
