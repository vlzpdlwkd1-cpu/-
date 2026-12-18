
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2268';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.68 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📵 <b>04 유용한 정보 · 광고 끄기·뷰어</b> — 유튜브·앱 개인 맞춤 광고 끄기(설정 → Google 서비스 → 로그인된 계정 → Google 계정 관리 → 데이터 및 개인 정보 보호 → 내 광고 센터 → 개인 맞춤 광고 끄기) · <b>광고 ID 삭제</b> · 조치 후 확인(통상 광고가 뜨면 해결 · 즉시~약 30분) · 확장자별 권장 뷰어(.pdf Samsung Notes · .xlsx Google Sheets · .hwp 한컴오피스 Viewer) + 분류 칩·검색',
    '🎯 <b>폴더블 고객 응대 멘트 24장</b> — 폴더블 화면 불량 유·무상 판정 기준을 고객 눈높이 멘트로 세부화 · 8상황 × 공감형·핵심형·재설명형 3버전 · 초대코드를 통과한 기기만 받는 보호 자료(고정 멘트 목록)에만 들어갑니다',
    '🔎 <b>통합검색 연결</b> — 폴더블 · 힌지 · UTG · CTC · 스위퍼 · 지그 · 멍 · 광고 ID · 뷰어로 찾으면 응대 멘트 카드·광고 칸으로 바로 이동합니다',
    '🏷️ <b>런처 v133</b> · 웹 v2.2.68(v2268) — 이번 판은 웹만 올렸습니다(런처 파일 그대로)'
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
