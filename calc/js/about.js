
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v24000';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.4.0 · 이번 버전에 담긴 것 ──
     v2.4.0 — UI v3 플래그십(차분한 편집 지면) · 머리 슬림화(탭 바 101 → 62px) · 크롬 이모지 0(선형 SVG) ·
     최소 글자 11px · 02 예상수리비 46px 합계·가격 1선 정렬 · 04 응대 멘트 400/15px/1.65/#333D4B + 2px 밑줄 ·
     메모장 머리글 gap 8px 복구 · KIT −2,000원 표기 일관화 · 런처 v140 비동기 /parcs · sw 프리캐시 경량화 */
  var NEW_IN = [
    '<b>UI v3 플래그십</b> — 똑똑수첩 전체를 「차분한 편집 지면」으로 다시 잡았습니다. 바탕 #F1F3F6 · 흰 카드(테두리·그림자 없음) · 헤어라인 · 포인트 블루 #3182F6 한 색 · 굵기 400/500/600/700/800 · 최소 글자 11px',
    '<b>머리 슬림화</b> — 유틸바 38px + 홈 안내 줄 30px + 00~09 내비 62px(숫자+라벨 한 줄 · 활성 = 잉크 700 + 숫자 블루 + 2px 언더라인). 상단 탭 바가 101px → 62px로 줄었습니다',
    '<b>크롬 이모지 0개</b> — 화면 곳곳의 이모지를 모두 얇은 선 모노크롬 SVG 아이콘(1.5px · 24그리드)으로 바꿨습니다(홈 · 메모장 · 계산기 · 발송 스케줄 · 유용한 정보 · 개인 MBO · 업무교육자료 · 유심 각인 · 퀵 뷰 · 슬림바)',
    '<b>02 예상수리비</b> — 기종 선택 카드(계열 트랙 · 상자 없는 모델 행 · 스펙 · 용량)와 56px 1열 부품 리스트(가격 우측 1선 tabular-nums 정렬 · 제보 깃발 · 7일 변동 ▼-7,000), 46px 합계, 버튼 3단(안내 복사 · 감열 출력 · 원불 출력)을 v3 시안 그대로 적용했습니다',
    '<b>04 응대 멘트</b> — 하위 탭을 가로 스크롤 레일로, 미리보기는 헤어라인으로 나눈 편집 지면으로 바꿨습니다. 본문은 Pretendard 400 · 15px · 줄간격 1.65 · #333D4B이고, 핵심이 되는 첫 문장에는 2px 밑줄을 그었습니다',
    '<b>표기·간격 수정</b> — 00 메모장 머리글 「메모장 폴더 자유 추가 · 삭제」 간격(gap 8px)을 바로잡았고, 02의 배터리 KIT −2,000원을 합계 설명(부품 합계 112,000원 + 통합 공임 +20,000원 · 배터리 KIT −2,000원 제외)과 파이프라인(부품 112,000 · 공임 +20,000 · KIT −2,000 · 합계 130,000)이 똑같이 보이게 맞췄습니다(계산식은 그대로)',
    '<b>반응속도</b> — 런처 v140은 주차 콘솔(/parcs) 호출을 백그라운드 runspace로 돌려 주차 등록 직후에도 F1 단축키(35ms)와 화면이 멈추지 않습니다. 서비스워커는 필수 코어만 먼저 받고 나머지(교육자료 · 단가 데이터 등)는 뒤에서 받습니다',
    '<b>이어지는 기능</b> — v2.2.117(v22117) 06 주차할인 한 줄 상태(입차 N분 경과 · 2시간 등록됨/미등록) · 원클릭 등록 · 로그인 → · 위젯 오안내 수정, v2.2.116(v22116) 02 머리 정리, v2.2.115(v22115) 06 주차할인 총 무료 시간 요약, v2.2.114(v22114) 02 단가 변경 알약 배지(▲+3,000 · ▼-7,000 · 7일이 지나면 자동 소멸), v2.2.113(v22113) 홈 연말 문구(마지막 주 #D92D20 · 연말), v2.2.112(v22112) 퀵 뷰 원불 출력, v2.2.111(v22111) SM-G998N 배터리 82,000원, v2.2.110(v22110) 100원 절사는 그대로입니다',
    '<b>웹 v2.4.0(v24000) · 런처 v140 · 서버 v18</b> — 단가표 128종(변동 89건) · 계산식 · 단축키(F1 · Alt+Q · Ctrl+K) · 초대코드 게이트 · 주차할인 로직 · localStorage · 출력은 그대로이고 100% 로컬 동작. 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
