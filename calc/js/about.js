
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2258';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.58 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '📏 <b>650×19px 중간 폭</b> — 580px 은 <b>유심</b> 단추가 빠질 만큼 좁고 700px 은 eZone <b>긴급메시지</b> 칸을 살짝 넘어서, 딱 중간 650px 으로 맞췄습니다. 기본 650 · 프리셋 580/650/760/960',
    '🧹 <b>바 위쪽 흰 줄 제거</b> — 파스텔 블루 바 맨 위에 걸쳐 있던 ~3px 흰 줄을 없앱니다. 첫 추정을 33 CSS px 로 맞추고 창 영역을 위에서 2px 더 내려 자르며, 맨 위 가장자리까지 바의 색(#E3F0FF)을 빈틈없이 칠합니다',
    '⌨️ <b>F2 글로벌 핫키 실제 동작</b> — eZone 등 다른 창을 보다가 F2 를 누르면 똑똑수첩이 앞으로 오며 찾기 칸에 커서가 들어갑니다(메시지 필터 + AttachThreadInput 으로 포커스까지 확실히)',
    '🔎 <b>650px 한 줄 무잘림</b> — 검색창(~115px) · 타이머(10m 20m ⏱ / +5m +10m ✕) · 단추 6개 이름표(퀵뷰·검색·메모·계산기·주차·유심) · 📌 ⚙ 원복 — □ ✕ 가 넘침·잘림 없이 들어갑니다',
    '🧰 <b>런처 v124</b> — 650px 기본 폭 · 위쪽 흰 줄 제거 · F2 메시지 필터(IMessageFilter) + 포커스 전환. 단가표·계산·출력은 그대로입니다'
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
