
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2290';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.90 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '⏳ <b>설정창(⚙)의 「초미니 타이머」 토글을 PC 위젯 네이티브 슬림바에도 연결했습니다</b> — 지금까지 웹 바에만 먹히던 토글이 이제 슬림바에도 적용되어, 끄면 <b>⏳10m · 20m▾</b> 칩 두 개가 사라집니다',
    '📏 <b>끄면 슬림바 최소 가로 폭이 그 두 칸만큼 줄어듭니다(약 86~100px)</b> — 바가 최소 폭 상태였으면 바로 따라 줄고(예: 676 → 약 576px), 바가 더 넓으면 폭은 그대로 두고 남은 자리가 전부 검색창으로 갑니다. 다시 켜면 원래대로 돌아옵니다',
    '💾 <b>꺼 둔 설정은 위젯을 다시 켜도 기억합니다</b> — 기본값은 켜짐(ON)이라 기존 사용자는 달라지는 것이 없습니다. 타이머 자체(누적·완료)는 칩을 숨겨도 그대로 굴러갑니다',
    '🏷️ 웹 v2.2.90(v2290) · 런처 v139 — 위젯 런처(.bat)도 함께 새 판입니다. 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
