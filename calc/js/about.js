
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v168';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v168 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🏠 홈 왼쪽 위 「오늘 챙길 일정 · 해피콜」 — [08 탭 보기] 버튼 자리에 [전체 ↗] 링크를 놓았습니다. 카드 글자를 덮던 툴팁도 뺐습니다',
    '🚚 그 아래에 오늘 발송 마감(기본 14:00)까지 남은 시간과 진행 막대를 넣었습니다 — 마감이 지나면 [마감 완료], 토·일은 「발송 없는 날」로 적힙니다',
    '☎️ 마감 띠 아래 한 줄은 오늘 메모장에 적어 둔 해피콜·발송 건수를 그대로 세어 보여 줍니다(예시 값 없음) — 오늘 것이 없으면 다음 일정을 알려 줍니다',
    '🔍 홈 왼쪽 아래 「빠른 실행」을 「빠른 수리비 · 액션」으로 — 탭과 겹치던 5칸을 없애고 기종·부품 한 줄 검색을 넣었습니다(S24 배터리 → 78,000원, 누르면 02 예상수리비에서 바로 열기)',
    '🅿️ 인기 칩 4개(S24 배터리 · 플립5 액정 · S25 Ultra · 노트20U) — 누르면 그 기종·부품으로 바로 갑니다',
    '⏱️ 원클릭 3타일 — 타이머(60분 바로 시작) · 새 메모(바로 쓰기) · 주차할인(차량 조회)',
    '📐 큰 창(1280×800)과 미니창(360×560) 모두 잘림·깨짐 없이 — 메모장·발송 스케줄·주차할인은 v1.6.6 그대로입니다'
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
