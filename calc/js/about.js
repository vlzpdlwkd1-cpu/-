
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2288';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.88 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '💬 <b>04 유용한 정보 → 응대 멘트 → 「멘트 1초 조립기」에 고정 멘트 목록의 핵심 내용을 대폭 반영했습니다</b> — 상황 태그 21 → 40개(방문·증상 18 · 수리·비용 16 · 필수 안내 6), 상황 세트 7개',
    '🌡️ <b>방문·증상에 「발열」·「급방전」·「제품 고장」·「충전 불량」·「터치·화면」·「폴더블 힌지·필름」·「폴더블 화면 크랙」·「폴더블 멍·명점」·「카메라·소리·통화」·「단순 설정·앱」·「대기·지연」을 추가했습니다</b> — 태그를 누르면 말로·카톡·완료 후 멘트가 한 번에 조립됩니다',
    '🔧 <b>수리·비용·필수 안내도 채웠습니다</b> — 「단기 고장(유상)」·「액정 파손(유상)」·「비용 부담 안내」·「재보증·재수리」·「폴더블 외관 약흔적(무상)」·「폴더블 힌지 찍힘(유상)」·「폴더블 펼침 각도·단차(유상)」·「동시교체 공임 절감」·「폴더블 정밀 검사」·「수리 후 계정 복원」·「폴더블 CTC·분해 전 안내」 / 「자재 주문·대기」는 「재고·부품 발주」로 정리했습니다',
    '🧹 <b>문구도 다듬었습니다</b> — 「메인보드 교체(수리)」(메인보드까지 문제 확인 시 진행 + 데이터 백업 필수 안내), 「데이터 백업·초기화」는 개인정보 보호 때문에 고객님께서 미리 직접 백업해 주셔야 한다는 안내 톤으로 바꿨습니다',
    '🏷️ 웹 v2.2.88(v2288) · 런처 v138 — 태그를 고르면 [📋 멘트 복사]로 바로 복사되고, 고정 멘트 목록의 발열·배터리 카드 4장과 같은 톤·기준입니다'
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
