
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2217';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.17 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '✅ 응대 멘트에 [완료 후 멘트]를 넣었습니다 — 수리·점검을 마치고 기기를 드릴 때 건네는 말로, 말로 안내 · 카톡·문자와 함께 세 번째 칸입니다',
    '💬 응대 멘트 조립기에 ‘고객과실 없음(유상)’을 넣었습니다 — 흠집·침수 흔적은 없는데 보증 기간만 지나 유상으로 가는 경우를 그대로 설명하고, 꼭 필요한 부분만 최소 비용으로 고쳐 드린다고 안내합니다',
    '📱 방문·증상에 ‘폴더블 CTC 증상’을 넣었습니다 — 힌지·폴딩 라인을 CTC 판정 기준으로 짚어 드리고, 출고 때 접힘부·힌지 동작까지 정상 확인했다고 안내합니다',
    '⭐ 세트 ‘증상재현·과실없음 유상’을 넣었습니다 — 증상 재현 · 과실 없음(유상) · 데이터 백업 세 가지가 1클릭으로 잡힙니다',
    '🗣️ 말로 안내 · 💬 카톡·문자 · ✅ 완료 후 세 벌 — 1 현재 상태 · 2 필수 사전 안내 · 3 진행 안내 문단으로 조립하고, 완료 후에는 [수리 결과 → 인도 시 안내 → 마무리 안내]로 바뀝니다',
    '🪟 옆 창 미리보기 — 📌 위에 고정(다른 탭을 봐도 남습니다) · 🖥️ 큰 글씨(고객께 화면을 보여 줄 때) · 문단별 📋 · 📋 멘트 복사 · 🔄 지우기',
    '⭐ 자주 쓰는 상황 세트 5개와 ➕ 한 줄 추가 — 마지막에 고른 조합은 이 기기에만 남고 서버로 보내지 않습니다'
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
