
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v22102';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.102 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🗑️ <b>10 실전 꿀팁 삭제 즉시 반영</b> — [삭제 확인]을 누르는 순간 화면에서 바로 사라집니다. 서버 응답을 기다리지 않고 먼저 지우고, 실패하면 원래 자리 그대로 되살립니다',
    '🚩 <b>제보는 모델명 없이도</b> — 🚩 단가 제보 창의 <b>[모델명 빼기]</b>로 모델명 없이 오타·기능 제안·새 모델 요청·일반 메모를 보낼 수 있고, 슬림바 모든 패널 머리줄의 <b>[🚩 제보]</b>로 어디서든 자유 제보 창이 열립니다(기존 기종·부품 단가 제보는 그대로)',
    '🔄 <b>03 발송 스케줄 재서비스 90일</b> — 발송 예정일 계산기의 [오늘]·[내일]이나 기준일을 바꾸면, 아래 재서비스 90일 기준일과 90/60/14일 날짜도 같은 날짜 기준으로 바로 바뀝니다',
    '🔐 <b>초대코드 재확인 안전화</b> — 서버가 잠시 바쁘거나 일시적 오류일 때는 인증을 풀지 않습니다. 회수·다른 기기 사용·5회 실패 잠금일 때만 잠급니다',
    '🏷️ 웹 v2.2.102(v22102) · 런처 v139 · 서버 v17 그대로 — 단가표 128종 · 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
