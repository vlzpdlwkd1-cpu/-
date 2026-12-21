
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2286';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.86 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🧹 <b>슬림바 설정 [기본값] 을 누른 뒤 설정을 다시 열거나 새로고침하면 브라우저 슬림바가 320px 로 쪼그라들던 오류를 고쳤습니다</b> — 초기화가 「내가 맞춘 폭 없음」을 320px 로 바꿔 저장하던 문제 · 이제 기본 폭 940px 그대로 돌아옵니다',
    '⌨️ <b>탭 순서 설정에서 키보드 ↑ 로 두 번째 탭을 맨 위로 올리면 ★홈이 밀려나던 오류를 고쳤습니다</b> — 홈은 끌기·버튼·키보드 어느 쪽으로도 맨 앞에 고정됩니다',
    '⚠️ <b>슬림바 단추가 꽉 차서 나온 경고가 [기본값] 복구·설정 다시 열기 뒤에도 남아 있던 문제를 고쳤습니다</b> — 설정을 다시 그릴 때 함께 지웁니다',
    '🏷️ 웹 v2.2.86(v2286) · 런처 v138 — 슬림바 단추 추가·제거·순서·초기화, 탭 숨김·복원, 메모 폴더·설정 토글 전수 점검에서 나온 3건만 고쳤고 기존 동작은 그대로입니다'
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
