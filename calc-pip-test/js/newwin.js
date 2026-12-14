
/* ══════════════ [v138] 새 창 하나 더 열기 ══════════════
   · 위쪽 [새 창] 버튼 — 지금 창은 그대로 두고 독립된 팝업 창을 하나 더 엽니다.
     (예: 큰 창은 계산기·발송 스케줄, 작은 창은 메모장을 나란히 띄워 놓고 쓰기)
   · [미니창] 버튼은 예전처럼 '이 창의 크기'만 바꿉니다 — 두 버튼은 서로 간섭하지 않습니다.
   · 한 번 더 누르면 이미 열어 둔 새 창을 그대로 씁니다(창이 계속 쌓이지 않게).
   · 창 크기는 440×760 을 기본으로, 화면이 작으면 화면 안에 들어오게 줄입니다. */
(function(){
  'use strict';
  var btn = document.getElementById('newWinBtn');
  if(!btn) return;

  var NAME = 'sangrokCalcSecond';

  function popupUrl(){
    try{
      var u = new URL(location.href);
      u.hash = '';
      u.searchParams.set('v', String(Date.now()));      /* 캐시에 묶인 옛 화면 대신 새 화면 */
      if(window.BRIDGE_TOKEN) u.searchParams.set('bt', window.BRIDGE_TOKEN);
      return u.toString();
    }catch(e){ return location.href.split('#')[0]; }
  }

  function toast(msg){
    var el = document.getElementById('toast');
    if(!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__newWinToast);
    window.__newWinToast = setTimeout(function(){ el.classList.remove('show'); }, 2600);
  }

  btn.addEventListener('click', function(e){
    e.preventDefault();
    var aw = screen.availWidth || screen.width || 1280;
    var ah = screen.availHeight || screen.height || 800;
    var w = Math.min(440, Math.max(320, aw - 24));
    var h = Math.min(760, Math.max(480, ah - 40));
    var left = Math.max(0, Math.round(aw - w - 16));
    var top = Math.max(0, Math.round((ah - h) / 2));
    var feat = 'popup=yes,width=' + w + ',height=' + h + ',left=' + left + ',top=' + top +
      ',resizable=yes,scrollbars=yes,noopener=no';
    var pop = null;
    try{ pop = window.open(popupUrl(), NAME, feat); }catch(err){ pop = null; }
    if(pop && !pop.closed){
      try{ pop.focus(); }catch(err){}
      toast('새 창을 열었습니다 · 이 창은 그대로 둡니다', 2400);
    }else{
      toast('새 창이 차단되었습니다 · 주소창 오른쪽 팝업 허용을 눌러 주세요', 3600);
    }
  });
})();
