
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2242';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.42 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🫥 <b>[✕] 숨기면 화면에 하얀 빈 사각형이 남던 문제를 고쳤습니다</b> — 런처 v112. 슬림바 [✕]를 누르면 창은 숨는데 Edge 가 마지막 화면을 계속 그려 흰 사각형이 남았습니다',
    '🧹 <b>숨길 때 창을 제대로 닫아 둡니다</b> — 창을 잘라내던 영역을 먼저 풀고, Windows 에게 "이 창은 그리지 마라"를 함께 알린 뒤 숨깁니다(멈춘 화면이 남지 않음)',
    '⏱️ <b>숨은 창은 감시하지 않습니다</b> — 0.8초마다 창 모양을 다시 잡던 감시 타이머가 숨은 동안에는 아무것도 하지 않게 막았습니다(흰 잔상이 다시 살아나던 원인)',
    '↩️ <b>다시 열면 보던 모드 그대로</b> — 슬림바였으면 한 줄 바 모양과 [📌] 항상 위까지 그대로 되살아납니다. 바탕화면 아이콘을 더블클릭하면 됩니다',
    '📌 <b>[📌 항상 위]·끌기·폭 960px 은 그대로</b> — v2.2.41 의 슬림바 조작과 바 끝 <b>[—] 최소화</b> · <b>[□] 큰 창</b> · <b>[✕] 숨기기</b> 단추는 그대로이고, 이번 판은 숨기기만 고쳤습니다'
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
