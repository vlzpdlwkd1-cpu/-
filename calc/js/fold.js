
/* ══════════════ [v138] 상단 메뉴(탭 목록) 접기 · 펼치기 ══════════════
   · 위쪽 [접기] 버튼(또는 접힌 줄의 '메뉴 펼치기 ▾')을 누르면 탭 목록이
     지금 보고 있는 탭 한 줄로 접힙니다. 계산기·타이머 본문이 위로 올라와 세로 공간을 씁니다.
   · 탭 버튼은 화면에서만 감추고(DOM 은 그대로) 두므로,
     Alt+1~9 · Alt+0 · Alt+H · Ctrl+1~9 · Ctrl+K 단축키와 탭 순서 바꾸기는 그대로 됩니다.
   · 접힘 상태는 이 기기(localStorage.sangteol.menuFold.v1)에 저장 — 새로고침해도 유지.
   · 서버로 보내지 않습니다. */
(function(){
  'use strict';
  var KEY = 'sangteol.menuFold.v1';
  var nav = document.getElementById('tabsNav') || document.querySelector('.tabs');
  var btn = document.getElementById('foldBtn');
  if(!nav) return;

  function read(){
    try{ return localStorage.getItem(KEY) === '1'; }catch(e){ return false; }
  }
  function save(v){
    try{ localStorage.setItem(KEY, v ? '1' : '0'); }catch(e){}
  }
  function isFolded(){ return nav.classList.contains('folded'); }

  function paint(folded, persist){
    nav.classList.toggle('folded', folded);
    nav.setAttribute('data-folded', folded ? '1' : '0');
    if(btn){
      btn.setAttribute('aria-expanded', folded ? 'false' : 'true');
      btn.setAttribute('aria-label', folded ? '상단 메뉴 펼치기' : '상단 메뉴 접기');
      /* v161 — 기본 title 대신 머리 툴팁(data-tip)도 같은 이름으로 바꿉니다 */
      btn.setAttribute('data-tip', folded ? '상단 메뉴 펼치기' : '상단 메뉴 접기');
      var lbl = btn.querySelector('.lbl-fold');
      if(lbl) lbl.textContent = folded ? '메뉴' : '접기';
      /* v2219 — [⋯ 더보기] 메뉴 안의 긴 이름도 상태를 따라갑니다 */
      var tx = btn.querySelector('.umore-tx');
      if(tx) tx.textContent = folded ? '상단 메뉴 펼치기' : '상단 메뉴 접기';
    }
    if(persist) save(folded);
  }

  function toggle(){
    paint(!isFolded(), true);
  }

  paint(read(), false);

  if(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      toggle();
    });
  }

  /* 접힌 줄의 빈 곳·'메뉴 펼치기 ▾'를 눌러도 펼쳐집니다(탭 자체를 누른 것은 제외) */
  nav.addEventListener('click', function(e){
    if(!isFolded()) return;
    var t = e.target;
    if(t && t.closest && t.closest('.tab')) return;
    paint(false, true);
  });

  /* 탭을 하나 고르면 접힌 줄에 그 탭 이름이 바로 보입니다(CSS 가 .tab.on 만 남김) */
  function syncTitle(){
    if(!isFolded() || !btn) return;
    var on = nav.querySelector('.tab.on');
    if(!on) return;
    var name = String(on.textContent || '').replace(/\s+/g, ' ').trim();
    if(name) btn.setAttribute('data-tip', '지금 ' + name + ' · 메뉴 펼치기');
  }
  nav.addEventListener('click', syncTitle, false);
  document.addEventListener('keydown', function(e){
    if(!e.altKey && !e.ctrlKey && !e.metaKey) return;
    setTimeout(syncTitle, 30);
  }, false);

  window.__menuFold = { toggle: toggle, isFolded: isFolded, set: function(v){ paint(!!v, true); } };
})();
