
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v23000';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.3.0 · 이번 버전에 담긴 것 ──
     v2.3.0 — 전역 UI 리스킨 (M1 · 프로 워크벤치) · Pretendard · 400/600/700~800 굵기 위계 ·
     #3182F6 포인트 1색 + 중립 그레이 · 상단 탭 텍스트+2px 언더라인 · 02 1열 리스트 + 파이프라인 ·
     04 응대 멘트 본문 400/1.65/#333D4B · 신호등 점 3개 제거 */
  var NEW_IN = [
    '🎨 <b>전역 UI 리스킨 v2.3.0</b> — 똑똑수첩 전체를 <b>M1 · 프로 워크벤치</b> 디자인으로 다시 입혔습니다. Pretendard 글꼴 · 400/600/700~800 굵기 위계 · 포인트 블루 <b>#3182F6</b> 한 색 + 중립 그레이(#F2F4F6 바탕 · 흰 서피스 · 헤어라인)',
    '🏠 <b>상단 00~09 탭</b>은 네모 칩에서 <b>텍스트 + 2px 블루 언더라인</b> 내비로 바꿨고, 유틸바 버튼은 고스트로 정리했습니다(솔리드 버튼은 화면·섹션당 1개)',
    '🧾 <b>02 예상수리비</b> — 2열 카드 대신 <b>1열 화이트 리스트</b>(왼쪽 원형 체크 · 인셋 헤어라인 · 우측 tabular-nums 금액 1선 정렬)와 <b>연계성 파이프라인 한 줄</b>(● N건 선택 ─ 부품 ─ 공임 ─ KIT ─ 합계)을 넣었습니다(▲+3,000·▼-7,000 7일 배지 유지)',
    '💬 <b>04 응대 멘트</b> — 미리보기 창의 글자를 <b>Regular 400 · 줄간격 1.65 · 차콜 #333D4B</b>로 바꿔 긴 멘트도 눈이 편하게 읽힙니다(제목만 600). 창 머리의 신호등 점 3개는 없앴습니다',
    '✨ 홈·퀵뷰·슬림바·주차할인·메모장·계산기 등 모든 탭에 같은 토큰·글꼴·헤어라인·버튼 위계를 적용했습니다 — 기능·데이터·단축키·출력·단가표 128종은 그대로입니다',
    '🗂 웹 v2.2.117(v22117) · 런처 v139 · 서버 v18 그대로의 06 주차할인은 한 줄 상태(입차 N분 경과 · 2시간 등록됨/미등록)와 1시간/2시간 등록 원클릭 · Ctrl+K 주차 카드 로그인 → · 위젯 오안내 수정을 유지합니다',
    '🧾 v2.2.116(v22116)의 02 머리 정리 · v2.2.115(v22115)의 06 주차할인 총 무료 시간 요약(최대 3시간 · 남은 할인) · v2.2.114(v22114)의 02 단가 변경 알약 배지(▲+3,000 · ▼-7,000 · 7일이 지나면 자동 소멸) · v2.2.113(v22113) 홈 연말 문구(마지막 주 #D92D20 · 연말 마무리 잘 하세요🎆) · v2.2.112(v22112) 퀵 뷰 [🧾 원불 출력] · v2.2.111(v22111) SM-G998N 배터리 82,000원 · v2.2.110(v22110) 100원 절사 계산은 그대로입니다',
    '🅿️ 웹 v2.3.0(v23000) · 런처 v139 · 서버 v18 그대로 — 단가표 128종 · 100% 로컬 동작 · 켜 둔 위젯은 30분마다 또는 [업데이트 확인]으로 새 판을 받습니다'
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
