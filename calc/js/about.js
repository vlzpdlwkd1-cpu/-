
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2261';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.61 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '⌨️ <b>eZone 위에서도 F1 · Alt+Q 뚫기</b> — eZone 창을 마우스로 눌러 놓으면 일반 핫키(RegisterHotKey) 가 전혀 안 오던 문제를, 순수 Win32 <b>GetAsyncKeyState 에지 감지(35ms)</b> · <b>Alt 키 흉내(keybd_event) 포커스 잠금 해제</b>로 뚫었습니다. 키보드 훅은 쓰지 않아 사내 보안(Trellix) 오탐이 없습니다',
    '⬜ <b>바 위 파스텔 공백(~10~14px) 제거</b> — 최소 크롬 하한을 <b>30 CSS px + 테두리</b>(1.10x 기준 33+7=40px · guess30)로 5px 올려 무잘림·무공백 경계에 맞췄습니다(v126 의 25 CSS px 은 공백이 남고 v124 의 38px 는 글자가 잘렸습니다)',
    '🎯 <b>포커스 한 번 더 확인</b> — 찾기 칸 focus()+select() 후 60ms 뒤 아직 포커스가 안 들어왔으면 한 번 더 잡고, 120ms 확인 타이머도 그대로 돕니다',
    '🧰 <b>런처 v127</b> — GetAsyncKeyState 35ms 폴링(F1 · Alt+Q · Ctrl/Alt/Shift 단품 가드) · RegisterHotKey 와 250ms/300ms 중복 방지 · 최소 크롬 30 CSS px. 570×21px 슬림바·단가표·계산·출력은 그대로입니다'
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
