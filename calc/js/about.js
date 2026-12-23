
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v22103';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.103 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🗑️ <b>10 실전 꿀팁 탭 제거</b> — 상단 탭바와 화면에서 실전 꿀팁 탭·글 목록·팁 등록 창·꿀팁 전용 검색을 정리했습니다. 상단 메뉴는 <b>홈 + 00~09 10개 탭</b>으로 돌아가고, 넓은 창에서도 5열 × 2줄로 고르게 펼쳐집니다',
    '⌨️ <b>Ctrl+K 통합 검색은 그대로</b> — 어느 탭에서든 모델·단가·자료·내 메모·탭 이동을 한 창에서 찾습니다',
    '🚩 <b>단가 제보·모델명 없는 자유 제보</b> — 02 예상수리비의 [🚩 제보]와 슬림바 모든 패널 머리줄 [🚩 제보]는 그대로입니다 · <b>SM-S918N 배터리 81,000원</b> · <b>03 재서비스 90일 기준일 자동 동기화</b> · <b>초대코드 일시 오류 로그아웃 방지</b>도 그대로',
    '🏷️ 웹 v2.2.103(v22103) · 런처 v139 · 서버 v18 그대로 — 단가표 128종 · 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
