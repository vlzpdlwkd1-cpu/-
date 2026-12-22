
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2291';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.91 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔌 <b>⚡ 충전 판별기 창에 「🔌 V·A 출력 판정」 탭을 더했습니다</b> — 어댑터에 적힌 V·A만 넣으면 W를 자동 계산해 초고속충전 2.0(45W) · 1.0(25W) · 일반 고속(15W) · 저속(10W) 중 지금 등급과 이유를 바로 보여 줍니다',
    '⚡ <b>프리셋 5종 + 직접 입력</b> — 5V·2A 10W / 9V·1.67A 15W / 9V·2.77A 25W / 15V·3A 45W / PPS 45W 를 누르면 V·A·PPS가 자동으로 채워지고, 33W·65W·100W 같은 어댑터도 숫자만 넣으면 바로 판정합니다',
    '🧭 <b>어댑터 → 케이블 → 기기 세 칸 중 병목 한 곳을 짚어 줍니다</b> — 5A 케이블·PPS 유무·기기 최대 W를 함께 보고, 해결 팁과 고객 안내 멘트(📋 복사)까지. 케이블을 모르면 3A로 보수 계산합니다',
    '🏷️ 웹 v2.2.91(v2291) · 런처 v139 그대로 — 기존 「⚡ 증상 진단」 탭과 단가표·다른 탭은 그대로입니다. 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
