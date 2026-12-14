
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2219';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.19 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🧹 화면을 정돈했습니다 — 05 유용한 정보 위에 따로 떠 있던 [⚡ 충전 판별 · 🌐 모델코드 · 💧 침수·방수] 세 단추를 아래 메뉴 칩 안으로 합쳤습니다(15개 → 18개 · 같은 크기, 누르면 예전과 똑같이 창이 열립니다)',
    '📔 상단 머리는 핵심만 남겼습니다 — 앱 정보 · 미니창 · ⚡퀵뷰 · 검색 · 새로고침 + [⋯ 더보기]',
    '⋯ 더보기 안에 📶 센터 Wi-Fi QR · 🗔 새 창 하나 더 · ⇄ 탭 순서 · 숨기기 · ⌃ 상단 메뉴 접기/펼치기 · 💾 오프라인 파일 저장 — 쓰던 자리 그대로 동작합니다(바깥을 누르거나 Esc 로 닫힘)',
    '📥 내려받기 화면 — 접속하자마자 .bat 이 저절로 받아지던 동작을 없앴습니다. 사내 보안(EDR)에 걸리지 않는 [Edge 앱으로 설치]를 1순위로 올렸고, .bat 은 화면 위 캐릭터 위젯이 필요한 분만 아래에서 받습니다',
    '01 계산기 · 02 예상수리비 · 04 주간 발송표 · 05 응대 멘트 조립기는 v2.2.18 그대로입니다'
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
