
/* 좌측 상단 '똑똑수첩' 클릭 → 버전·개발자 정보 카드 */
(function(){
  var VER = 'v2253';   /* sw.js 캐시 버전과 함께 올립니다 */
  function fmtVer(v){
    if(typeof window.fmtVer === 'function'){ try{ return window.fmtVer(v); }catch(e){} }
    return v;
  }
  var brand = document.getElementById('brandBtn');
  var modal = document.getElementById('aboutModal');
  var verEl = document.getElementById('amVer');
  if(!brand || !modal) return;
  if(verEl) verEl.textContent = fmtVer(VER);

  /* ── v2.2.48 · 이번 버전에 담긴 것 ──
     판을 올릴 때 이 목록만 새 버전 내용으로 갈아 끼우면 됩니다(카드의 버전 배지는 자동. */
  var NEW_IN = [
    '🖼️ <b>슬림바 둘레의 검은 액자를 없앴습니다</b> — 창의 캡션·테두리가 어두운 색으로 칠해져 바를 검게 둘러싸던 것을 맑은 파스텔(#EBF3FE)로 맞추고, 화면 바탕도 밝게 통일했습니다',
    '📏 <b>슬림바가 이제 한 줄만 보입니다</b> — Edge 가 창 위에 직접 그리던 자기 타이틀바(『똑똑수첩 — □ ✕』)를 그 두께만큼 정확히 잘라냈습니다. 검색창·단추가 통째로 사라지던 일이 없습니다',
    '↔️ <b>기본 폭 960 → 1100px</b> — 예전에 좁게(585px 등) 맞춰 둔 기기도 한 번 넓게 시작합니다. 설정에서 520~1600px 사이로 고를 수 있습니다',
    '🤏 <b>바 오른쪽 끝을 끌면 그 자리에서 넓어집니다</b> — 설정을 열지 않아도 됩니다(런처 v118 · 더블클릭하면 1100px)',
    '🔎 <b>검색창이 남는 가로 폭을 시원하게 채웁니다</b> — 폭을 넓힐수록 모델명·결과를 길게 보고 바로 다음 기종을 이어 칩니다(Esc 로 패널을 닫으면 커서가 검색창에 그대로)',
    '🧰 <b>런처 v118</b> — 창을 띄운 뒤 Edge 타이틀바 두께를 실측(outer−inner)해 위만 정확히 잘라내고, 오른쪽 끝 끌기(POST /win/resize)를 더했습니다. 단가표·계산·출력은 그대로입니다'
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
