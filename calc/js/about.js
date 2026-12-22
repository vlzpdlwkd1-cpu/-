
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2294';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.94 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🚩 <b>02 예상수리비 — 가격 행 우측 끝 [🚩 제보] 단가 제보 깃발</b> — 단가가 표시되는 부품 카드(전면·서브 액정, 후면커버, 배터리, 메인보드, SUB+FPCB 등) 오른쪽 아래에 작은 깃발 알약(높이 19px)이 붙습니다. 금액이 없는 「액정 반납」 토글에는 붙지 않고, 깃발을 눌러도 카드 체크(선택)는 바뀌지 않습니다',
    '⚡ <b>깃발을 누르면 초간단 자동 채움 제보창</b> — 지금 화면의 <b>모델 · 부품 · 지금 단가(반납가 323,000원 등)</b>가 그대로 채워지고, <b>바뀐 금액(선택)</b>과 <b>한 줄 메모</b>만 적어 [🚩 제보 보내기]를 누르면 됩니다(기존 ✍️ 제보하기와 같은 전송 경로 · 단가 오류 제보)',
    '✍️ 기존 <b>[✍️ 제보하기] 버튼과 일반 제보창</b>(단가 오류 / 모델 누락 / 정보·기능 제안)은 그대로입니다',
    '🏷️ 웹 v2.2.94(v2294) · 런처 v139 그대로 — 다른 탭·단가표·Ctrl+K 통합검색은 그대로이고, 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
