
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v22114';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.114 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🏷️ <b>02 예상수리비</b> 부품 카드 <b>가격 옆에</b> 최근 7일 안에 바뀐 값이면 작은 알약 배지가 붙습니다 — 인상 <b>▲+3,000</b>(빨강) · 인하 <b>▼-7,000</b>(파랑)',
    '🖱️ 배지에 마우스를 올리면 <b>12.26 변경: 79,000원 → 82,000원 (7일간 표시)</b> 처럼 언제·얼마가 바뀌었는지 1줄로 보여 줍니다 · <b>7일이 지나면 저절로 사라집니다</b> · v2.2.113(v22113)의 홈 연말 문구(마지막 주 #D92D20 · 연말 마무리 잘 하세요🎆) · v2.2.112의 퀵 뷰 [🧾 원불 출력] · v2.2.111의 SM-G998N 배터리 82,000원 · 100원 절사(v2.2.110) 계산은 그대로입니다',
    '🏷️ 웹 v2.2.114(v22114) · 런처 v139 · 서버 v18 그대로 — 단가표 128종 · 100% 로컬 동작 · 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
