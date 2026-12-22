
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2295';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.95 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '💡 <b>10 실전 꿀팁 — 새 탭</b> — 현장에서 겪은 노하우를 <b>실명</b>(초대코드 기준 서버 자동 표기)으로 나누는 단일 피드입니다. 카테고리 칩 없이 <b>정렬 칩(도움돼요 순 · 최신순)</b> · 검색 · <b>[+ 팁 등록]</b>만 있습니다',
    '📝 <b>1줄 제한 없는 여러 줄 본문</b>(최대 1,000자 · 줄바꿈 그대로 표시) · 모델명은 선택 입력(단가표 기종 자동완성 또는 자유 입력) · 노란 주의 띠 안내(고객 이름·연락처·S/N·사내 대외비·kzone·SPM 그대로 복붙 금지)',
    '👍 <b>따봉 · 댓글 · 답글</b> — 글·댓글·답글 각각 1기기(초대코드) 1표 토글 · 댓글 아래 └ 답글 · 본인 글만 삭제 · 댓글 입력칸에 내 이름이 자동 입력됨',
    '⌨️ <b>Ctrl+K</b> — 10 실전 꿀팁 탭에서는 통합 커맨드 창 대신 이 화면의 <b>꿀팁 검색창</b>으로 바로! 다른 탭에서는 기존 통합 커맨드 창 그대로',
    '🔒 <b>실명은 서버 비공개(초대코드 → 이름)에만</b> — 공개 저장소에 이름 0건 · 서버 v17(tips*) 배포 후 열립니다(미배포 시 준비 안내 배너)',
    '🏷️ 웹 v2.2.95(v2295) · 런처 v139 그대로 — 다른 탭·단가표·런처는 그대로이고, 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
