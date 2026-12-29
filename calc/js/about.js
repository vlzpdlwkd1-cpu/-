
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v25100';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.5.1 · 이번 버전에 담긴 것 ──
     v2.5.1(v25100) — 다크 슬림바 아래 패널(퀵뷰 · [repair] 예상수리비) 배경 복구(부품 행 카드 #161B22 + 1px #2B3340 ·
     버튼·칩 #1E2530 + 1px #303949 · 선택 #1A2637/#16273F + #4C9AFF · Primary 1개 #2F6FD6 · 헤더 #10151C · 하단 줄 구분선) ·
     v2.5.0(v25000) — 매트 다크 모드(⋯ 더보기 맨 첫 줄 '다크 모드' ON/OFF 스위치 · 기본 라이트 · localStorage st_theme ·
     <head> 인라인 복원으로 깜빡임 0 · js/theme.js) · 전 탭 다크 커버(홈 · 00~09 · 04 하위 19탭 · 퀵뷰 · 슬림바 · 모달) ·
     01 계산기·타이머 상단 틀 폭 1040px 고정(탭 전환 폭 점프 0px · 숫자판 560px 그대로) · 런처 v141 유지.
     v2.4.3(v24300) — 04 유용한 정보 하위 메뉴(.itabs) 자동 줄바꿈 복구 · v2.4.2(v24200) 숨긴 탭·접힌 상단 메뉴 복구 ·
     v2.4.3 — 04 유용한 정보 하위 메뉴(.itabs) 자동 줄바꿈 복구(v2.4.0 레이어의 flex-wrap:nowrap · height:44px ·
     scrollbar-width:none 이 하위 탭 19개를 한 줄에 밀어 넣어 오른쪽 탭이 잘리고 스크롤바도 사라지던 회귀) ·
     CSS 단일 핫픽스 · 런처 v141 유지 ·
     v2.4.2(v24200) — 숨긴 탭 · 접힌 상단 메뉴 노출 회귀 긴급 복구(v2.4.0 레이어의 탭 버튼 display:flex!important 가
     [hidden] · .tabs.folded .tab 숨김 규칙을 덮어쓰던 특이성 문제) · CSS 단일 핫픽스 ·
     v2.4.1 — 고대비 클린(#E7EBF0 바탕 · #FFFFFF 카드 + 1px #D6DCE5 경계 · 삼케플·S 시리즈 트랙 #E6EAF1 + #D2D9E3) ·
     좁은 창모드(≤420px) 5열×2줄 내비 고정 · 모델명/부품명 잘림 0 · 짧은 창(높이 ≤580px) 세로 압축 ·
     홈 4개 카드 가독성(제목 16px 700 · 본문 13~13.5px · 보조 #4E5968) · 내비 13px (#3F4956 · 활성 #111827 + #2563EB) ·
     런처 v141 (/parcs no-result 긴급 수정 — 검증된 동기 Invoke-ParcsProxy 로 롤백) */
  var NEW_IN = [
    '<b>다크 퀵뷰 · 예상수리비 패널 배경 복구</b> — 다크 모드에서 슬림바 아래 패널(퀵뷰 · 02 예상수리비 빠른 조회)의 부품 행 · 15~35% 칩 · [함께 교체] · 하단 버튼(안내 복사 · 제보 · 02 탭에서 열기)이 바탕에 묻혀 투명하게 보이던 문제를 고쳤습니다. 이제 02 예상수리비 다크 시안과 같은 톤(바탕 #0E1117 · 헤더 #10151C · 부품 행 카드 #161B22 + 1px #2B3340 · 버튼·칩 #1E2530 + 1px #303949 · 고른 행 #1A2637 + #4C9AFF 테두리 · 솔리드 버튼은 안내 복사 1개 #2F6FD6)으로 또렷하게 보입니다. 아래 하단 줄에는 구분선을 넣었습니다',
    '<b>다크 모드 (⋯ 더보기 &gt; 다크 모드)</b> — 머리 오른쪽 ⋯ 더보기 메뉴 맨 첫 줄에 달 아이콘과 ON/OFF 스위치를 넣었습니다. 켜면 화면 전체가 눈부심 없는 매트 다크(바탕 #0E1117 · 상단바 #10151C · 카드 #161B22 + 1px #2B3340 · 본문 #E6EDF3 · 보조 #9BA6B2 · 포인트 1색 #4C9AFF · Primary 버튼 #2F6FD6 · 선택한 행 #1A2637)로 바뀝니다. 기본값은 꺼짐(라이트)이고 켠 기기에만 저장되어(이 기기 전용) 앱을 다시 열어도 그대로이며, 본문이 그려지기 전에 먼저 복원해 깜빡임이 없습니다',
    '<b>전 탭 다크 커버</b> — 홈 · 00 메모장 · 01 계산기·타이머 · 02 예상수리비 · 03 발송 스케줄 · 04 유용한 정보(하위 탭 19개 · 응대 멘트) · 05 QR 안내 · 06 주차할인 · 07 개인 MBO · 08 업무교육자료 · 09 유심 각인 · 퀵뷰 · 슬림바 · ⋯ 메뉴와 모달까지 같은 다크 토큰으로 맞췄습니다. 라이트 모드(기본값) 화면은 이전과 같습니다',
    '<b>01 계산기·타이머 폭 고정</b> — 01 탭에 들어가도 상단 틀(머리 · 00~09 내비) 폭이 1040 → 860 으로 줄지 않습니다. 탭을 오가도 상단 틀이 튀지 않고, 계산기 숫자판은 560px 그대로입니다',
    '<b>유용한 정보 하위 메뉴 복구 (긴급 수정)</b> — v2.4.0 UI 개편에서 04 유용한 정보의 하위 메뉴 줄이 한 줄 고정으로 바뀌면서, 오른쪽 메뉴(방수 포인트 · 달성률 기준 · 기술자격 · 보안솔루션해제(수리모드) · 워치 번호공유 · 워치 충전 · 광고 끄기·뷰어 · 초기화 증빙서류 · QR 안내 · USB 업로드모드 제한 등)가 잘려 보이지 않고 스크롤바도 없던 문제를 고쳤습니다. 이제 충전 판별 · 모델코드 · 침수·방수부터 응대 멘트까지 19개 메뉴가 창 폭에 맞춰 자동으로 줄바꿈되어 한눈에 모두 보입니다(높이 34px · 12.5px 글자 · 활성 #111827 700 + #2563EB 밑줄 · 하단 헤어라인 #D6DCE5)',
    '<b>숨긴 탭 · 접힌 상단 메뉴 복구 (긴급 수정)</b> — v2.4.0 UI 개편의 탭 버튼 표시 규칙이 숨김 표시를 덮어써, 탭 순서 설정에서 숨긴 탭과 [접기]로 접어 둔 상단 메뉴의 탭이 모두 다시 보이던 문제를 고쳤습니다. 이제 숨긴 탭은 보이지 않고 보이는 탭만 순서대로 정렬되며, 접힌 줄에서는 지금 보고 있는 탭 하나만 남습니다',
    '<b>고대비 클린</b> — 사무실 모니터에서도 카드 경계가 또렷하게 보이도록 바탕 #E7EBF0 · 흰 카드 + 1px #D6DCE5 경계 + 옅은 그림자로 맞췄습니다. 삼케플 · S 시리즈 세그먼트 트랙은 #E6EAF1 + #D2D9E3 테두리, 선택 칩은 흰 바탕 + #3182F6 테두리, 감열 출력 · 원불 출력 버튼은 #EAEFF5 + #D0D7E2, 리스트 구분선은 #E1E6EE입니다',
    '<b>좁은 창모드(≤420px)</b> — 커스텀 탭 순서에서도 00~09 내비가 5열 × 2줄 고정입니다(번호 위 · 이름 아래, 폭에 맞춰 10~12px 자동 크기 — 잘림·찢어짐 0). 모델명은 SM-S942N · 갤럭시 S26 까지 전부 보이고(고정 버튼은 아이콘만), 부품 이름을 잡아먹던 오른쪽 40px 빈 여백을 없애고 ⚑ 제보는 아이콘만 둡니다. 높이 580px 이하의 짧은 창은 부품 행 56→48px 등 세로 여백을 압축했습니다',
    '<b>홈 메인 탭 가독성</b> — 홈 4개 카드(오늘 챙길 일정 · 이번 주 바뀐 단가 · 빠른 수리비 · 내 메모)에 카드 경계와 그림자를 넣고, 제목 16px 700 · 본문/목록 13~13.5px · 보조 글자 #4E5968로 올렸습니다. 인기 칩(S24 배터리 등)과 타이머 · 새 메모 · 주차할인 · 발송 스케줄 · 메모장 버튼은 연회색 #EAEFF5 바탕 + #D0D7E2 테두리, S/N · 보증 판별기 입력/결과는 13px입니다',
    '<b>상단 00~09 내비</b> — 글자 13px(좁은 창은 자동 크기), 비활성 #3F4956 · 활성 #111827 700 + #2563EB 언더라인으로 올려 잘 보이게 했습니다',
    '<b>런처 v141 긴급 수정</b> — v140에서 주차 콘솔(/parcs) 호출을 백그라운드 runspace로 옮기며 주차 로그인이 &lsquo;no-result&rsquo;로 실패하던 문제를, 검증된 동기 Invoke-ParcsProxy 경로로 되돌려 고쳤습니다. 주차 로그인 · 1시간/2시간 등록이 정상 동작합니다',
    '<b>이어지는 기능</b> — v2.4.0(v24000) UI v3 플래그십(차분한 편집 지면 · 머리 슬림화 · 크롬 이모지 0 · 02 46px 합계 · 04 응대 멘트 400/15px/1.65/#333D4B · 00 메모장 머리글 gap 8px · KIT −2,000원 표기 일관), v2.2.117(v22117) 06 주차할인 한 줄 상태(입차 N분 경과 · 2시간 등록됨/미등록) · 원클릭 등록 · 로그인 → · 위젯 오안내 수정, v2.2.116(v22116) 02 머리 정리, v2.2.115(v22115) 총 무료 시간 요약, v2.2.114(v22114) 02 단가 변경 알약 배지(▲+3,000 · ▼-7,000 · 7일이 지나면 자동 소멸), v2.2.113(v22113) 홈 연말 문구(마지막 주 #D92D20 · 연말), v2.2.112(v22112) 퀵 뷰 원불 출력, v2.2.111(v22111) SM-G998N 배터리 82,000원, v2.2.110(v22110) 100원 절사는 그대로입니다',
    '<b>웹 v2.5.1(v25100) · 런처 v141 · 서버 v18</b> — 단가표 128종(변동 89건) · 계산식 · 단축키(F1 · Alt+Q · Ctrl+K) · 초대코드 게이트 · 주차할인 로직 · localStorage · 출력은 그대로이고 100% 로컬 동작. 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
