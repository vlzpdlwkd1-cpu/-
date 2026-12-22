
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2292';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.92 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '✨ <b>통합검색(Ctrl+K)이 「말하듯 치면 바로 답」 통합 커맨드 창으로 바뀌었습니다</b> — 입력하는 그 순간, 결과 목록 바로 위에 「말로 읽기」 해석 칩과 즉시 답 카드가 뜹니다(브라우저 로컬 · AI·서버 호출 0원)',
    '🔧 <b>예상수리비 즉시 카드</b> — 「s24 울트라 액정 삼케플」처럼 치면 SM-S928N 반납가 323,000원 · 미반납가 396,000원과 삼케플 15~35% 자기부담금(최소 3만 원)까지 바로. [📋 멘트 복사] · [탭 열기 →]',
    '⚡ <b>충전 V·A 출력 판정 즉시 카드</b> — 「45w 3a」처럼 치면 판정 규칙 그대로 어댑터 → 케이블 → 기기 병목을 짚어 「초고속충전 1.0 · 25W까지만」처럼 경고하고, [⚡ 판별기 열기 →]로 값을 채워 엽니다',
    '💬 <b>응대 멘트 즉시 카드</b> — 「백업 멘트」「발열 멘트」「방수 안내」처럼 치면 말로 안내 / 카톡·문자 칩으로 바로 보고 복사합니다(초대코드 인증 기기의 보호 자료만 사용)',
    '📅 <b>개통 14일 · 날짜 계산</b> — 「12/10 14일」「12/10 +14」「20261210 14일」처럼 치면 착하기간(개통 +14일 · 막날 일·공휴일 이월)과 D-day를 그 자리에서 계산해 [날짜 계산 열기 →]로 홈 보증 판별기를 채워 엽니다',
    '🚗 <b>차량번호 4자리 → 주차할인</b> — 「7769」처럼 4자리를 치면 차량번호로 읽어 [🚗 주차 조회 열기 →]로 06 주차할인에 번호가 들어가 조회합니다(일반 검색 목록도 그대로)',
    '🏷️ 웹 v2.2.92(v2292) · 런처 v139 그대로 — 전체 검색 / 📁 내 PC 폴더 검색 탭, 추천 검색어·최근 본 항목·[바로 열기], 단가표·다른 탭은 그대로입니다. 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
