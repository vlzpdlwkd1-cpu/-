
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2243';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.43 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '⚡ <b>슬림바를 껐다 켜도 버벅이지 않습니다</b> — 런처 v113. 켤 때마다 따로 보내던 창 요청 세 갈래를 <b>한 번</b>으로 합치고, 지난 요청·되맞춤 타이머는 새로 켜는 순간 즉시 취소합니다',
    '🧠 <b>런처 확인은 한 번만</b> — 두 번 켜기부터는 런처에 다시 묻지 않고 바로 전환합니다(예전엔 켤 때마다 1.4초를 기다렸습니다)',
    '📌 <b>[📌 항상 위]도 같은 요청에 실어 보냅니다</b> — 창 모드를 바꾸는 요청 하나로 크기·자리·항상 위를 함께 처리합니다',
    '🪟 <b>런처가 창을 바꾸는 시간을 줄였습니다</b> — 크기가 그대로면 창 영역(타이틀바 잘라내기)과 항상 위를 다시 걸지 않고, 맞춰 보느라 멈춰 있던 대기(150·140ms)를 짧게 줄였습니다',
    '🔄 <b>[새로고침] 한 번이면 런처까지 같이 올라갑니다</b> — 화면이 launcher-version.json 과 지금 런처 판을 비교해, 뒤처져 있으면 런처도 백그라운드로 업데이트합니다(세션 1회 · 10분 쿨다운, 화면은 그대로)',
    '🧩 <b>호환용 .bat 으로 쓰는 PC도 업데이트가 막히지 않습니다</b> — 호환용 .bat 은 호환용 .bat 으로만 갈아 끼웁니다(클린 .bat 으로 덮으면 사내 보안이 막는 PC에서 다시 안 열립니다)',
    '🪟 <b>바 끝 [—] 최소화 · [□] 큰 창 · [✕] 숨기기 · 끌기 · 폭 960px 은 그대로</b> — 이번 판은 껐다 켜기와 업데이트 길만 손봤습니다'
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
