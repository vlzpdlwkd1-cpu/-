
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2221';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.21 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📅 홈 「S/N · 보증 판별기」의 착하기간 14일 줄이 개통일 없이도 바로 보입니다 — 앱을 열면 그 자리에 오늘 기준 MM/DD(요일) 이후 개통건 가능이 적혀 있습니다',
    '🧮 그 날짜는 예전 착하기간 계산 그대로입니다 — 오늘 기준으로 막날(개통 +14일, 일·공휴일이면 다음 영업일)이 오늘이나 그 뒤가 되는 가장 이른 개통일을 역산합니다',
    '✍️ 개통일을 넣으면 예전처럼 MM/DD까지 D-n · 기간이 지났으면 만료 MM/DD 종료로 바뀝니다. 삼케플 60일 줄은 개통일이 있어야 계산되므로 그대로 개통일이 필요합니다',
    '01 계산기 · 02 예상수리비 · 07 개인 MBO(🎯 개인 MBO · 📊 SNPS 목표) · 05 유용한 정보는 v2.2.20 그대로입니다'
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
