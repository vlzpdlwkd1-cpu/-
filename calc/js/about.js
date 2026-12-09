
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v209';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.0.9 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🖨️ 실제 감열지 출력물을 보고 찍은 대로 다듬었습니다 — 회색을 없애고 글자·표 선을 전부 순수 검정으로, 글자는 한 단계 굵고 크게(금액 15px · 제목 16.5px) 했습니다. 감열 프린터는 가는 선(1px)·회색 글씨를 점선으로 흐리게 찍어서, 표 선은 1.5px · 외곽 2px로 두껍게 해 은은하게 나오지 않습니다.',
    '✍️ 표 문구를 깔끔하게 — 리퍼·단품 설명 라벨의 물음표와 콜론을 덜어 내고 「리퍼 안내」·「단품 안내」로 바꿨습니다. 「모델 · 기본 · 리퍼 · 단품」 라벨도 콜론 없이 정돈했고, 기본·리퍼·단품 금액은 오른쪽 정렬 굵은 글씨로 한눈에 들어옵니다',
    '✂️ 맨 아래 잘림 방지 — 종이 아래 여백 5mm + 인쇄 여백 6mm(위 2mm)로 두어 「※ 전면(메인) 액정 반납가 기준」 줄이 절단선에 걸리지 않습니다'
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
