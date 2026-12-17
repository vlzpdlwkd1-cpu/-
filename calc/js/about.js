
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2235';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.35 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔎 슬림바에 s928·SM-S928N·플립6 을 넣고 Enter — 바는 그대로, **바로 아래**에 그 기종 부품별 수리비(전면 액정 반납/미반납 · 후면커버 · 배터리 · 메인보드 · 옥타 단품)가 바로 뜨고, 삼케플 계산과 [📋 안내 복사]까지 한 자리에서',
    '📱 유심 각인 네 글자(FGCA) → FGCA → F731 · SM-F731N · 갤럭시 Z 플립5 와 [예상수리비 바로 보기]',
    '⤢ 결과가 열린 채 Esc(또는 패널 ✕) → 패널만 닫히고 내가 정한 폭·자리의 32px 한 줄 바로 복귀(큰 창으로 가지 않음) — [⚡ 퀵뷰]·[📝 메모] 잠깐 펼칩도 같게',
    '🪟 제목 표시줄이 없어도 창을 내릴 수 있게 바 끝에 [—] 최소화 · [✕] 숨기기 (숨긴 창은 바탕화면 아이콘을 다시 더블클릭)'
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
