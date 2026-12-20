
/* ══════════════ [v138] 단축키 · 보안 안내 카드 ══════════════
   · 여는 곳: 홈(이번주는 공휴일이 있습니다!! 메리크리스마스🎄 오늘하루도 화이팅 하세요!) 위쪽 [⌨️ 단축키 · 보안 안내], 앱 정보 카드(왼쪽 위 '똑똑수첩')의 같은 버튼.
   · 닫기: 오른쪽 위 [닫기] · [확인] · 바깥 클릭 · Esc.
   · 안내 내용은 화면(index.html)에 들어 있습니다. 이 스크립트는 여닫기만 합니다. */
(function(){
  'use strict';
  var modal = document.getElementById('guideModal');
  if(!modal) return;
  var opener = null;

  function open(from){
    opener = from || document.activeElement || null;
    /* 앱 정보 카드에서 눌렀으면 그 카드는 먼저 닫습니다(카드가 겹치지 않게) */
    var about = document.getElementById('aboutModal');
    if(about && !about.hidden) about.hidden = true;
    modal.hidden = false;
    var x = modal.querySelector('.gd-x');
    if(x){ try{ x.focus({ preventScroll: true }); }catch(e){} }
    modal.scrollTop = 0;
  }
  function close(){
    if(modal.hidden) return;
    modal.hidden = true;
    if(opener && opener.focus){ try{ opener.focus({ preventScroll: true }); }catch(e){} }
  }
  function isOpen(){ return !modal.hidden; }

  document.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;
    var openBtn = t.closest('[data-guide]');
    if(openBtn){ e.preventDefault(); open(openBtn); return; }
    if(!isOpen()) return;
    if(t === modal || t.closest('[data-guide-close]')){ e.preventDefault(); close(); }
  }, false);

  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && isOpen()){ e.preventDefault(); close(); }
  }, false);

  window.__guide = { open: open, close: close, isOpen: isOpen };
})();
