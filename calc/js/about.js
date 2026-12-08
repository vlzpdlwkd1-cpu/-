
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v165';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v164 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '💙 00 메모장만 새 얼굴 — 고른 시안 「B · 네이비 헤더 프로 노트」로 바꿨습니다. 위쪽 제목·폴더 탭·검색/백업/복원/+새 메모가 진한 네이비 카드 하나로 묶이고, 목록은 연회색 트레이에 흰 카드로 놓였습니다',
    '📋 고른 메모는 진한 파란 테두리 + 연파랑, 📌 고정한 메모는 연노랑으로 바로 알아보게 했습니다. 편집창 제목줄도 네이비이고 본문은 흰 종이처럼 보입니다',
    '⚡ 빠른 삽입 칩 4개 — 📞 해피콜(해피콜 MM/DD) · ☑️ 체크(□) · 📅 오늘날짜(YYYY-MM-DD) · 💡 메모템플릿([증상]/[안내]/[후속])을 누르면 커서 자리에 들어가고 그대로 자동 저장됩니다',
    '🛠 메모장 기능은 그대로 — 폴더 자유 추가·삭제, 통합 검색, 고정, 삭제 확인 창, .txt 내보내기, PC 위젯 폴더 저장이 모두 이전과 같습니다(다른 탭과 상단 머리는 손대지 않았습니다)'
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
