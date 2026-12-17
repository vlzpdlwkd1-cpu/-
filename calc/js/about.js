
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2239';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.39 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔎 <b>PC 위젯이 안 뜰 때 이제 이유를 보여 줍니다</b> — 런처 v109. 시작하지 못하면 검은 창이 그 까닭(실행 정책·백신 차단·스크립트 오류)과 최근 기록을 보여 주고 기다립니다. 조용히 사라지지 않습니다',
    '🧩 <b>호환용 런처</b>를 새로 만들었습니다 — 위젯 스크립트를 파일 안에 통째로 품고 있어 내려받기(curl)·프록시를 거치지 않고 바로 뜹니다(안 열리는 PC 전용)',
    '🪟 자동 업데이트가 <b>호환용 런처를 클린 .bat 으로 덮지 않습니다</b> — 덮으면 그 PC 에서 다시 안 열리기 때문입니다',
    '🖥 위젯은 켜 둔 채 30분마다 · [⚙] 의 <b>[🔄 런처 업데이트 확인]</b> 으로도 새 판을 확인합니다(화면은 v2.2.38 그대로 — [—] [□] [✕] 세 단추 아이콘 통일 · Esc 뒤 내 폭 복귀 포함)'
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
