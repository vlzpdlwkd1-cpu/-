
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2237';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.37 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🪟 바 끝 <b>[—] [□] [✕]</b> 세 단추의 아이콘을 같은 크기·굵기의 선형 아이콘으로 통일했습니다 — 가운데 [□] 만 개미만하게 작아 보이던 것을 고쳤습니다',
    '🔎 결과 패널을 <b>Esc</b> 로 닫으면 <b>내가 마지막으로 맞춰 둔 바 폭·자리</b>로 그대로 돌아옵니다(700 기본값으로 튀지 않음)',
    '🛠️ [✕]·[—] 가 안 될 때 이유를 가려 안내합니다 — 위젯이 꺼져 있는지, 런처가 구버전인지 [⚙] → <b>PC 위젯 연결</b> 에서 보고 <b>[🔄 런처 업데이트 확인]</b> 한 번으로 새 판으로 갈아탑니다',
    '🚀 PC 위젯은 <b>껐다 켜면 곧바로 최신 런처</b>로 뜽니다 — 트레이에 남은 옛 위젯이 있으면 새 런처가 알아서 갈아탑니다(런처 v107)',
    '🧹 한 줄 바 창의 위 타이틀바를 0.8초마다 다시 잘라냅니다 — 창을 옮기거나 최소화에서 돌아와도 두 줄로 돌아가지 않습니다'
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
