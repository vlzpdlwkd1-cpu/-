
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
    '💬 <b>04 유용한 정보 → 응대 멘트 → 「멘트 1초 조립기」에 「발열」·「급방전」 태그를 추가했습니다</b> — 「발열」을 누르면 정상 발열(고속충전·영상·게임·업데이트 직후·백그라운드 앱·신호가 약한 곳) 구분과 바로 해볼 조치, 점검 필요한 발열(대기 중 지속·배터리 부풀음·충전 단자) 안내가 말로·카톡·완료 후 멘트로 한 번에 나옵니다',
    '🔋 <b>「급방전」을 누르면</b> 흔한 원인(배터리 노화·화면 밝기/주사율·신호가 약한 곳·업데이트 직후 최적화·백그라운드 앱)과 설정 → 디바이스 케어 → 배터리에서 소모 앱 확인·배터리 교체 기준이 조립됩니다',
    '🏷️ 웹 v2.2.88(v2288) · 런처 v138 — 고정 멘트 목록의 「발열·배터리」 카드 4장과 같은 톤·기준이고, 태그를 고르면 [📋 멘트 복사]로 바로 복사됩니다'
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
