
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v201';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.0.1 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🔢 01 계산기 — 미니창에서 결과 숫자가 커졌습니다(35→54px). 숫자 키 글씨도 커지고(23→30px) 키가 조금 넓어졌습니다(80→81px)',
    '🧾 위쪽 수식(45,000 + 10%)은 기록·백스페이스 아이콘과 같은 줄로 올라가 한 줄을 덜고 그 높이를 결과 숫자에 줬습니다',
    '🖤 연산 기호(÷ × − +)의 파란 글씨를 검정으로 — 파란색은 버튼 바탕에만 남겼습니다',
    '🔄 내 데이터 동기화 — 00 메모장·탭 순서/시작 탭·08 MBO·02 마지막 기종을 다른 PC에서도 그대로 엽니다 (앱 정보 카드의 [⬆ 올리기]·[⬇ 내려받기])',
    '🔑 처음 한 번 [⬆ 올리기]를 누르면 동기화 키가 만들어집니다. 두 번째 PC에서는 [⬇ 내려받기]를 누르고 그 키를 한 번 넣으면 됩니다',
    '🖼️ 그림 파일은 크기 때문에 올리지 않습니다 — 메모 글·표·이미지 개수만 옮기고 그림 원본은 그 PC에 남습니다',
    '🔒 초대코드 인증 + 동기화 키가 모두 맞아야 서버가 내려 줍니다. 끊겨도 앱은 이 기기 사본으로 그대로 동작합니다',
    '🅿️ 07 주차할인 — 비밀번호를 브라우저에 저장하지 않습니다. 아이디와 로그인 유지(토큰)만 두고, 필요할 때 한 번 더 입력합니다',
    '🛡️ 초대코드 대입 방어 강화 — 기기ID 를 바꿔 가는 시도는 전체 10분 40회에서 잠시 닫히고, 묶인 코드를 다른 기기가 시도하면 관리자 목록에 복사 시도로 남습니다',
    '📋 08 MBO 기본 목표치도 서버 보호 자료에서 받습니다(공개 소스 0건)'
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
