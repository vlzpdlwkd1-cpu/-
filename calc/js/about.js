
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2285';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.85 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🅿 <b>슬림바에서 단추를 눌러 연 패널이 곧바로 닫히던 오류를 고쳤습니다</b> — 아래 패널 창이 새로 뜨는 순간 같은 클릭이 두 번 처리되던 문제 · 이제 주차·유심·메모·계산기·검색·탭 화면이 눌린 채로 유지됩니다',
    '⬛ <b>새로 뜬 패널에서 [04 유용한 정보] 같은 탭 화면 단추가 검색 화면으로 덮이던 오류를 고쳤습니다</b> — 탭 화면이 그대로 열립니다',
    '🔄 <b>「처음부터 슬림바로 시작」 상태에서 일반 새로고침을 했을 때 슬림바가 저절로 켜지던 오류를 고쳤습니다</b> — [지금 적용] 뒤 복귀 표식이 남지 않게 정리했습니다',
    '🏷️ 웹 v2.2.85(v2285) · 런처 v138 — 주차·계산·단가·출력과 v2.2.84 의 첫 클릭 수정은 그대로입니다'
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
