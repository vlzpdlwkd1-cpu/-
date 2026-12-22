
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2293';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.93 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📐 <b>V·A 출력 판정 「W 자동」 글자 세로 정중앙</b> — 어댑터 출력 칸(25W 자동 등)의 숫자·W·자동 묶음이 위로 치우치던 것을 바깥 칸 가운데 정렬 + 안쪽 기준선 유지로 위·아래 여백을 똑같이 맞췄습니다',
    '⏎ <b>Ctrl+K 즉시 답 카드 — Enter 한 번으로 바로 실행</b> — 카드가 떠 있을 때 Enter 를 누르면 1차 버튼(복사 또는 열기·등록)이 그대로 눌립니다. 1차 버튼에 <b>Enter ↵</b> 배지, 하단 안내도 「Enter 바로 실행 · 탭/화살표 이동 · Esc 닫기」로 바뀌었습니다',
    '🚗 <b>Ctrl+K 차량번호 4자리 — 그 자리에서 입차 조회·할인 등록</b> — 「7769」처럼 치면 카드 안에 <b>입차 사진 · 입차 시각 · 경과 시간 · 차량번호 전체</b>가 바로 뜨고, <b>[1시간 등록] · [2시간 등록]</b> 버튼으로 06 주차할인 탭에 들어가지 않고 바로 할인 등록까지 합니다(06 탭·슬림바와 같은 경로). 미로그인·조회 실패·차량 없음은 카드 안에서 깔끔하게 안내합니다',
    '🏷️ 웹 v2.2.93(v2293) · 런처 v139 그대로 — 전체 검색 / 📁 내 PC 폴더 검색 탭, 추천 검색어·최근 본 항목·[바로 열기], 단가표·다른 탭은 그대로입니다. 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
