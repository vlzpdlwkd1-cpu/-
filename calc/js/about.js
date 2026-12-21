
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2287';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.87 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🌡️ <b>04 유용한 정보 → 응대 멘트에 「발열」 멘트 2장을 추가했습니다</b> — 정상적인 발열(고속충전·영상·게임·업데이트 직후·백그라운드 앱·신호가 약한 곳)과 점검 필요한 발열(대기 중 지속·배터리 부풀음·충전 단자 발열)을 나눠, 바로 해볼 조치까지 말로·문자로 복사합니다',
    '🔋 <b>「급방전」 멘트 2장도 추가했습니다</b> — 배터리 노화·화면 밝기/주사율·신호가 약한 곳·업데이트 직후·백그라운드 앱 같은 원인과, 설정 → 디바이스 케어 → 배터리에서 소모 앱 확인·배터리 교체 기준을 안내합니다',
    '🏷️ 웹 v2.2.87(v2287) · 런처 v138 — 고정 멘트 목록의 새 분류 칩 「발열·배터리」에서 모아 볼 수 있고, 검색어 「발열」·「급방전」으로도 바로 찾아집니다'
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
