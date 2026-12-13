
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2216';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.16 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '💬 05 유용한 정보 > 응대 멘트 위에 [상황별 멘트 1초 조립기]를 붙였습니다 — 방문·증상 6개 · 수리·비용 6개 · 필수 안내 4개, 상황 태그만 누르면 고객께 말할 멘트가 바로 완성됩니다',
    '🗣️ 말로 안내 · 💬 카톡·문자 두 벌 — 쿠션어 → 공감·양해 → 구체적 이유 → 안심·후속 안내 순서로, 1 현재 상태 · 2 필수 사전 안내 · 3 진행 안내 세 문단으로 조립합니다',
    '🪟 옆 창 미리보기 — 📌 위에 고정(다른 탭을 봐도 남습니다) · 🖥️ 큰 글씨(고객께 화면을 보여 줄 때) · 문단별 📋 · 📋 멘트 복사 · 🔄 지우기',
    '⭐ 자주 쓰는 상황 세트 4개와 ➕ 한 줄 추가 — 마지막에 고른 조합은 이 기기에만 남고 서버로 보내지 않습니다'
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
