
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v212';   /* sw.js 캐시 버전과 함께 올립니다 */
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
    '🧾 리퍼 · 단품 금액도 이제 표 안의 행이 아니라 표 아래 「※ 리퍼: 203,000원 (…)」 주석 한 줄로 내렸습니다 — 표에는 모델 · 수리비용 · 수리부품만 남습니다',
    '🖨️ 「액정 수리 방식 비교」 머리줄과 리퍼 · 단품 가격 행을 표에서 완전히 뺐습니다 — 플립5처럼 리퍼·단품이 있는 기종도 액정을 고르면 표에는 고른 부품 금액(내역 · 동시교체 할인 · 총 합계)만 찍힙니다',
    '🖋️ 주석의 리퍼 · 단품 금액은 굵고 크게(굵기 900 · 12.5px) — 80mm 감열지에서도 금액이 한눈에 들어옵니다. 액정 단독 · 리퍼·단품 없는 기종의 반납가/미반납가 비교는 예전 그대로 표 안에 둡니다'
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
