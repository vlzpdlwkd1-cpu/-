
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2270';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.70 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🪪 <b>04 유용한 정보 · 초기화 증빙서류</b> — 맨 위 결론 박스(<b>통신사별 필요 서류 한눈에</b>) 최상단에 <b>신분증 필수</b> 강조 카드를 추가했습니다',
    '🙋 <b>본인 방문</b> = 본인 신분증 + 통신사 서류(모델명·일련번호 포함본) 또는 소유증빙 1가지 · <b>대리인 방문</b> = 방문자 신분증 + 소유자 신분증(또는 사본) + 인감증명서 또는 본인서명사실확인서 + 소유증빙 1가지',
    '🧩 예외 — 입원·행방불명·사망은 직계가족·법정대리인 + 가족관계증명서(또는 주민등록등본) + 해당 증빙서류 · 통신사 발행 서류 카드에도 신분증 필수 한 줄 추가 · 아래 체크 칩은 겹치던 신분증 항목을 정리',
    '🏷️ <b>런처 v133</b> · 웹 v2.2.70(v2270) — 이번 판은 웹만 올렸습니다(런처 파일 그대로)'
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
