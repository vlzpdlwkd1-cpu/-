
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v166';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v166 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📝 00 메모장 본문이 노트 종이로 — 크림색 종이(#FFFDF7)에 가로 줄선과 왼쪽 빨간 여백선을 그렸습니다. v1.6.5에서 고른 시안 「B · 네이비 헤더 프로 노트」의 네이비 헤더와 빠른 삽입 칩 4개는 그대로입니다',
    '✍️ 글자 높이와 줄선 간격을 26px로 똑같이 맞춰 글자가 줄 위에 가지런히 앉습니다. 메모가 길어져 스크롤해도 줄선이 글자를 따라 움직여 어긋나지 않습니다',
    '🖼️ 이미지자료 탭의 서식 칸도 같은 종이입니다 — 붙여넣은 표는 흰 바탕 그대로 읽히고, 그림 첨부·붙여넣기·끌어다 놓기와 크게 보기는 이전과 똑같이 됩니다',
    '📱 미니창(360)에서는 여백선과 줄 간격을 좁혀 본문 폭을 살렸습니다. 다른 탭과 메모장 기능(폴더 추가·검색·고정·백업·.txt 내보내기)은 손대지 않았습니다'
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
