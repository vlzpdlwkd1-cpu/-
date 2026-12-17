
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2246';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.46 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔒 <b>메모 저장본 검증을 보강했습니다</b> — 손으로 고쳤거나 일부가 깨진 메모 파일이 들어와도 목록이 깨지지 않고, 이상한 값은 안전한 새 번호로 바꿔 읽습니다(메모 내용은 그대로)',
    '🧼 <b>화면·소스에 남아 있던 동료 이름 표기를 정리했습니다</b> — 기능 설명은 그대로 두고 이름만 뺐습니다',
    '🛠️ <b>운영 점검 결과</b> — 4가지 화면 크기(PC 1280·688, 미니창 390, 폰 375) × 11개 탭, 버튼 149개, 극단 입력값, 2분할+슬림바+타이머 동시 동작, 오프라인 새로고침, 서버 끊김까지 확인했고 화면 오류는 0건입니다',
    '🧾 <b>02 예상수리비 · 출력 · 동기화 · 런처는 그대로</b> — 금액·단가표·감열지·원불 확인서·발송 스케줄 계산, 저장·불러오기 동작은 예전 판과 같습니다'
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
