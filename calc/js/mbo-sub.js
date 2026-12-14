/* ══════════════════ 08 개인 MBO — 하위 탭 두 칸 (🎯 개인 MBO · 📊 SNPS 목표) · v2.2.20 ══════════════════
   · v2.2.19까지 메인 탭이던 [03 SNPS 목표]를 이 화면 안의 하위 탭으로 옮겼습니다.
   · 두 칸(개인 MBO · SNPS 목표)이고, 그냥 07 개인 MBO 를 누르면 늘 🎯 개인 MBO 부터 보입니다.
   · 통합검색(Ctrl+K)의 'SNPS' 결과·옛 링크(#snps)·옛 시작 탭(tab:snps)은 📊 SNPS 목표 칸으로
     바로 열립니다 — window.__mboSubWant 에 'snps' 를 넣고 07 탭을 열면 core.js 가 이어 줍니다.
   · SNPS 칸의 입력칸·계산·복사·초기화는 예전 03 페이지 그대로입니다(js/snps.js 가 그대로 잡습니다). */
(function(){
  'use strict';
  var nav = document.getElementById('mboTabs');
  if(!nav) return;
  var panels = {
    mbo: document.getElementById('mbsub-mbo'),
    snps: document.getElementById('page-snps')
  };
  if(!panels.mbo || !panels.snps) return;
  var tabs = [].slice.call(nav.querySelectorAll('.ctab'));

  function pick(name){
    if(!panels[name]) name = 'mbo';
    tabs.forEach(function(t){
      var on = t.getAttribute('data-mbsub') === name;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    Object.keys(panels).forEach(function(k){
      var on = k === name;
      panels[k].classList.toggle('on', on);
      if(on){ try{ panels[k].scrollTop = 0; }catch(e){} }
    });
    window.__mboSub = name;
    return name;
  }

  tabs.forEach(function(t){
    t.addEventListener('click', function(){
      pick(t.getAttribute('data-mbsub'));
      try{ if(navigator.vibrate) navigator.vibrate(6); }catch(e){}
    });
  });
  /* 키보드 ← → 로 두 칸을 오갑니다(탭 목록 표준 동작 — 01 계산기·타이머와 같습니다) */
  nav.addEventListener('keydown', function(e){
    if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var i = tabs.indexOf(document.activeElement);
    if(i < 0) return;
    e.preventDefault();
    var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    if(next){ next.focus(); pick(next.getAttribute('data-mbsub')); }
  });

  window.__mboSubPick = pick;
  /* 다른 화면에 갔다 와도 보던 칸을 그대로 두고, 앱을 새로 열면 늘 🎯 개인 MBO 부터입니다. */
  window.__mboSub = 'mbo';
})();
