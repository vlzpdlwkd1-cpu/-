
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v211';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.1.1 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🛡️ 삼케플 자기부담금에 30% · 35%를 더했습니다 — 02 예상수리비와 ⚡ 현장 퀵 뷰 모두 15 · 20 · 25 · 30 · 35% 다섯 구간에서 고를 수 있습니다 (동료 제보 · 보험 평균 30% 부담 안내)',
    '🧮 계산 규칙은 그대로입니다 — 자기부담금 = max(3만 원, 합계 × 비율), 합계가 3만 원 미만이면 삼케플 적용 불가. 임직원 25% 할인과는 예전처럼 서로 배타입니다',
    '🧾 30% · 35%를 켜면 안내 복사와 감열지 영수증에도 「삼케플 30% 자기부담금」처럼 고른 비율 그대로 찍힙니다',
    '✂️ 감열지 표를 더 짧게 — 리퍼·단품 설명은 표 안의 행에서 빼서 「※ 리퍼: …」「※ 단품: …」 표 아래 주석으로 내렸습니다(동료 제안). 표에는 모델 · 수리비용 · 수리부품만 남습니다',
    '🔢 05 유용한 정보에 「유심 각인 · 모델 확인」을 넣었습니다 — 유심트레이 각인 4글자만 넣으면 모델코드로 바꿔 기종을 찾아 줍니다(예: FGCA → F731 · SM-F731N 갤럭시 Z 플립5). [02 예상수리비 바로 가기]로 그 기종을 바로 올립니다',
    '🖨️ 감열지 글자를 한 단계 더 진하게 — 글자 굵기 800 · 획 보강 0.35px(제목·금액은 900 + 0.5px)로 바꿔 흐리게 찍히던 PC에서도 진하게 나옵니다. 미리보기 버튼 위에 「흐리게 나오면: 앱 [업데이트 확인] 후, 프린터 속성에서 인쇄 농도(진하기)를 높여 주세요」 안내도 넣었습니다'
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
