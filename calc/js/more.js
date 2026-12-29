
/* ══════════════ v2219 · 상단 머리 [⋯ 더보기] 메뉴 ══════════════
   · 머리에 다 펼쳐 두던 보조 도구 다섯(📶 센터 Wi-Fi QR · 🗔 새 창 하나 더 ·
     ⇄ 탭 순서 · ⌃ 상단 메뉴 접기 · 💾 오프라인 파일 저장)을 이 메뉴 안으로 접었습니다.
   · 메뉴 항목은 각자 원래 id(#wifiBtn · #newWinBtn · #tabEditBtn · #foldBtn · #saveBtn)를
     그대로 쓰므로 wifi.js · newwin.js · tab-order.js · fold.js · util.js 의 클릭 처리가
     v2.2.18 과 똑같이 동작합니다. 이 파일은 '여닫는 일'만 합니다.
   · 바깥을 누르거나 Esc 를 누르면 닫힙니다. 항목을 누르면 그 일을 시킨 뒤 닫힙니다.
   · 서버로 보내는 값은 없습니다(화면 안에서만). */
(function(){
  'use strict';
  var btn = document.getElementById('moreBtn');
  var menu = document.getElementById('moreMenu');
  if(!btn || !menu) return;
  var wrap = btn.closest ? btn.closest('.umore') : null;

  function isOpen(){ return !menu.hidden; }
  function items(){
    return Array.prototype.slice.call(menu.querySelectorAll('button'));
  }
  function open(){
    if(isOpen()) return;
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    if(wrap) wrap.classList.add('on');
  }
  function close(back){
    if(!isOpen()) return;
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if(wrap) wrap.classList.remove('on');
    if(back && btn.focus){ try{ btn.focus({preventScroll:true}); }catch(e){ btn.focus(); } }
  }
  function toggle(){ isOpen() ? close(true) : open(); }

  /* 메뉴가 닫혀 있을 때 그 안의 단추로 초점을 돌려주려 하면, 화면에 없는 단추 대신
     [⋯] 로 돌려줍니다(창을 닫은 뒤 키보드 초점이 사라지지 않게). 돌려줬으면 true. */
  function focusOwner(el){
    if(!el || !menu.contains(el) || !menu.hidden) return false;
    try{ btn.focus({preventScroll:true}); }catch(e){ try{ btn.focus(); }catch(e2){} }
    return true;
  }

  btn.addEventListener('click', function(e){
    e.preventDefault();
    e.stopPropagation();
    toggle();
  });

  /* 메뉴 항목 — 각 버튼의 원래 클릭 처리를 그대로 두고, 누른 뒤에만 메뉴를 닫습니다.
     (창을 여는 항목은 창이 뜬 다음에 닫아야 포커스가 창으로 넘어갑니다) */
  menu.addEventListener('click', function(e){
    var it = e.target && e.target.closest ? e.target.closest('button') : null;
    if(!it) return;
    /* v2.5.0 — 맨 첫 줄 [다크 모드] 스위치는 메뉴를 열어 둔 채로 ON/OFF (켜지는 모습을 보며 다시 끌 수 있게) */
    if(it.id === 'darkToggle') return;
    setTimeout(function(){ close(false); }, 0);
  });

  /* 바깥 누르기 — 메뉴·버튼 밖이면 닫습니다. capture 로 먼저 받아 다른 화면의
     클릭 처리(탭 이동 등)가 그대로 이어지게 합니다. */
  document.addEventListener('click', function(e){
    if(!isOpen()) return;
    var t = e.target;
    if((btn.contains && btn.contains(t)) || t === btn || menu.contains(t)) return;
    close(false);
  }, true);

  /* Esc — 열려 있을 때만 닫고, 다른 화면(퀵뷰·판별기 창·계산기 지우기)에 Esc 를 넘기지 않습니다.
     초대코드 화면·판별기 창처럼 window capture 로 keydown 을 먼저 받는 코드가 있어(v2215)
     여기서도 window capture 로 받습니다 — 메뉴는 어느 화면에서나 같은 방식으로 닫힙니다. */
  window.addEventListener('keydown', function(e){
    if(!isOpen()) return;
    if(e.key === 'Escape' || e.key === 'Esc'){
      e.preventDefault();
      e.stopPropagation();
      close(true);
    }
  }, true);

  /* ↑ ↓ ← → · Home · End — 메뉴 안에서 항목 사이를 옮겨 다님 */
  menu.addEventListener('keydown', function(e){
    var list = items();
    if(!list.length) return;
    var i = list.indexOf(document.activeElement);
    var k = e.key;
    if(k === 'ArrowDown' || k === 'ArrowUp'){
      e.preventDefault();
      var d = (k === 'ArrowDown') ? 1 : -1;
      var next = (i < 0) ? (d > 0 ? 0 : list.length - 1) : (i + d + list.length) % list.length;
      list[next].focus();
    } else if(k === 'Home' || k === 'End'){
      e.preventDefault();
      list[k === 'Home' ? 0 : list.length - 1].focus();
    } else if(k === 'Tab'){
      /* Tab 은 메뉴를 닫고 다음 요소로 — 메뉴가 열린 채 남지 않게 */
      close(false);
    }
  });

  /* 창 크기가 바뀌면(미니창 전환 등) 자리가 어긋나므로 닫습니다 */
  window.addEventListener('resize', function(){ if(isOpen()) close(false); });

  /* 메뉴 항목 중 하나가 숨겨지면(단일 파일 배포본의 [파일 저장] 등) 빈 줄을 남기지 않음 */
  window.__moreMenu = { open: open, close: close, toggle: toggle, isOpen: isOpen, focusOwner: focusOwner };
})();
