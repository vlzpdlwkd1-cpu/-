
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2247';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.47 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🪄 <b>부팅 직후 슬림바가 하얀 빈 사각형으로 남던 문제를 고쳤습니다</b> — 「처음부터 슬림바로 시작」을 켜 두어도 PC 위젯(런처)이 준비될 때까지 600ms 간격으로 최대 10초 기다렸다가 한 줄 바로 들어갑니다. 위젯이 없는 폰·브라우저에서는 10초 뒤 그대로 슬림바가 됩니다',
    '🎛️ <b>[⚙] 슬림바 설정이 32px 창에 잘려 안 보이던 문제를 고쳤습니다</b> — 설정을 열기 전에 창 복원이 끝난 것을 확인하고, 창이 아직 작으면 슬림바를 강제로 풀고 설정 창을 무조건 엽니다',
    '⏱️ <b>초미니 타이머(v2.2.45) · 메모 검증(v2.2.46)은 그대로</b> — 런처 파일(v113)과 단가표·계산·출력·동기화는 바뀌지 않았습니다',
    '🧩 <b>런처 v113 유지</b> — 호환용 .bat 자동 업데이트(compat/compatsha256) 경로도 다시 검산했습니다'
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
