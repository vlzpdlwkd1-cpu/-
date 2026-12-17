
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2238';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.38 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🚑 <b>PC 위젯이 켜지지 않던 문제를 긴급히 고쳤습니다</b> — 런처 v108. 한국어 윈도우가 위젯 스크립트를 잘못된 인코딩으로 읽어 시작하자마자 꺼지던 것이었고, 이제 표식을 붙여 올바로 읽습니다',
    '🪟 새 `.bat` 은 필요 없습니다 — <b>이미 받아 둔 똑똑수첩.bat</b> 을 다시 더블클릭하면 서버에서 고친 스크립트를 받아 바로 뜹니다',
    '🛡️ 다시 빠지지 않게 배포 검사에 <b>인코딩 표식(UTF-8 BOM)</b> 검사를 넣었습니다 — 앞으로 빌드·배포 전에 자동으로 확인합니다',
    '🪟 바 끝 <b>[—] [□] [✕]</b> 세 단추 아이콘 통일 · <b>Esc</b> 로 닫으면 내 폭·자리로 복귀 · [⚙] → <b>PC 위젯 연결</b> 에서 런처 버전 확인은 v2.2.37 그대로입니다'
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
