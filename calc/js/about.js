
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v22115';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.115 · 이번 버전에 담긴 것 ──
     v2.2.115 — 06 주차할인 적용 전/후 총 무료 시간 1줄 + 계정 할인 한도(최대 3시간 · 2시간×1 + 1시간×1) · 슬림바 동일 적용 */
  var NEW_IN = [
    '🅿️ <b>06 주차할인</b> 차량 카드에 <b>적용 전 → 적용 후 총 무료 시간</b> 1줄이 생겼습니다 — 예: <b>무료 30분 → 총 2시간 30분 무료</b> · 오른쪽 알약 <b>추가 요금 0원</b>(초록) / <b>무료 초과 N분</b>(빨강) · 할인권을 고르거나 매수 −/＋ 를 누르면 <b>적용 후</b> 가 미리보기로 바로 바뀝니다',
    '⏱️ <b>계정 할인 한도</b> 도 함께 보여 줍니다 — <b>최대 3시간 · 2시간×1 + 1시간×1</b> · 2시간을 적용하면 <b>남은 할인: 1시간×1</b>, 둘 다 적용하면 <b>한도 완료 (3시간)</b>, 이미 적용한 할인을 또 고르면 빨간 안내(적용은 막지 않음) · <b>기본 무료</b> 시간은 차량·할인 적용 머리의 작은 설정(기본 0분 · 이 기기에만 저장)',
    '📱 <b>슬림바 🅿 주차 패널</b> 차량 카드에도 같은 요약줄이 잘림·넘침 없이 들어갔습니다 · 적용 내역 매수 표시를 <b>appliedCount</b> 기준으로 고쳤습니다(2매 적용 시 ×2) · v2.2.114(v22114)의 02 단가 변경 알약 배지(▲+3,000 · ▼-7,000 · 7일이 지나면 자동 소멸) · v2.2.113(v22113)의 홈 연말 문구(마지막 주 #D92D20 · 연말 마무리 잘 하세요🎆) · v2.2.112의 퀵 뷰 [🧾 원불 출력] · v2.2.111의 SM-G998N 배터리 82,000원 · 100원 절사(v2.2.110) 계산은 그대로입니다',
    '🅿️ 웹 v2.2.115(v22115) · 런처 v139 · 서버 v18 그대로 — 단가표 128종 · 100% 로컬 동작 · 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
