
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2271';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.71 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔎 <b>네이티브 슬림바 · 통합검색 결과</b> — 아래 패널 통합검색에서 항목(예: 초기화 증빙서류)을 눌러도 미니창으로 튀지 않고, 슬림바는 그대로 둔 채 <b>아래 패널 안에서 그 화면</b>을 바로 엽니다(← 검색으로 · ✕ 닫기 · Esc)',
    '⚙ <b>슬림바 커스텀 메뉴가 네이티브 바에 그대로 반영</b> — 설정에서 메뉴 추가·제거·순서 변경·가로 폭을 바꾸면 슬림바에 바로 그려지고, 다음 실행에도 유지됩니다',
    '📐 바 길이가 꽉 차면 <b>“바 길이가 꽉 찼어요! 기존 메뉴를 하나 빼거나 아래 ‘바 가로 폭’을 넓혀 주세요.”</b> 로 안내하고 추가를 막습니다',
    '🏷️ <b>런처 v133 → v134</b> · 웹 v2.2.71(v2271) — 지난 v2.2.70의 초기화 증빙서류(통신사별 필요 서류 한눈에 · 신분증 필수 · 본인 방문 / 대리인 방문) 화면은 그대로 두고, 슬림바 조작감 2가지를 고쳤습니다'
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
