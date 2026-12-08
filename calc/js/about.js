
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v169';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v169 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔒 방수 실링포인트·지그, 상황별 응대 멘트 15종, SNPS 가중치·기본 목표가 공개 주소에서 사라졌습니다 — 초대코드를 통과한 기기만 서버에서 받아 봅니다',
    '📦 공개 저장소에서 방수·멘트 데이터 파일을 지웠습니다 — 주소를 알아도 받아 갈 수 없습니다',
    '💧 05 유용한 정보 > 방수 포인트 — 화면은 그대로이고, 처음 한 번 받아 두면 끊겨도 열립니다',
    '💬 05 유용한 정보 > 응대 멘트 — 분류 칩·검색·내 멘트 그대로, 문구만 서버 보호 자료에서 옵니다',
    '🎯 03 SNPS 목표 — 가중치와 기본 목표를 서버에서 받아 계산합니다. 인증 전에는 「초대코드 인증 후 표시됩니다」',
    '📐 다른 탭과 화면 모양은 v1.6.8 그대로입니다'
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
