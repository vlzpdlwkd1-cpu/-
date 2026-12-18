
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2269';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.69 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📄 <b>04 유용한 정보 · 초기화 증빙서류</b> — 잠금 초기화 때 필요한 소유증빙을 현장용 카드로 정리 · 맨 위에 <b>통신사별 필요 서류 한눈에</b>(SKT · KT · LGU+ 통신사별 서류 · 개통 해지 단말기 서류 · 모델명·일련번호 포함본 공통 기준)',
    '🪪 <b>인감증명서 · 본인서명사실확인서</b> · <b>예외 상황별 준비 서류</b>(입원 · 해외유학·이민 · 행방불명 · 사망 · 해지 단말기 · WiFi/BT 전용) · <b>소유증빙 ①~⑥</b> · <b>계정·기기 등록으로 소유 확인 방법</b>(삼성닷컴 · 다른 삼성폰 · 삼성멤버스 · STF/SmartThings · 구글 기기찾기 · 워치 잠금 웨어러블)',
    '🔒 <b>초대코드를 통과한 기기만</b> 받는 보호 자료로만 들어갑니다(공개 화면에는 잠금 안내만) · 분류 칩·검색 · 통합검색에서 초기화·증빙서류·통신사 서류 이름·인감증명서 등으로 바로 이동',
    '🏷️ <b>런처 v133</b> · 웹 v2.2.69(v2269) — 이번 판은 웹만 올렸습니다(런처 파일 그대로)'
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
