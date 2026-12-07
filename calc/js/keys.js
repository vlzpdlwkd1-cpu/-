
/* ══════════════ [v130] 키보드 단축키 (D6) ══════════════
   · Alt+1 ~ Alt+9 — 화면에 보이는 탭 번호(01~09)로 바로 이동 (탭 순서·숨김을 바꿔도 그 번호 그대로)
   · Alt+0 — 00 메모장 · Alt+H — 홈
   · Ctrl+1~9 — 보조 키. 브라우저가 자기 탭 전환으로 먼저 가로채는 곳이 있어 Alt 를 먼저 씁니다.
   · Ctrl+K 통합검색 · Esc 열린 창 닫기 — 기존 그대로(이 스크립트는 건드리지 않습니다).
   · Alt 조합은 글자를 넣지 않으므로 계산기·검색창에 커서가 있어도 안전합니다.
     입력한 숫자가 바뀌거나 하지 않도록 preventDefault 만 하고, 탭만 바꿉니다. */
(function(){
  'use strict';
  function tabs(){
    var nav = document.querySelector('.tabs');
    if(!nav) return [];
    var out = [];
    Array.prototype.forEach.call(nav.querySelectorAll('.tab'), function(b){
      if(!b.hidden) out.push(b);
    });
    return out;
  }
  function numOf(b){
    var s = b.querySelector('.tnum');
    return s ? String(s.textContent || '').replace(/\s+/g, '') : '';
  }
  /* v138 — 탭 단축키를 처리한 시각을 남깁니다.
     Windows 브라우저는 Alt+1 같은 조합에서 같은 키를 한 번 더(수정키 없는 keydown 으로)
     보내는 경우가 있어, 그 글자가 계산기·검색창에 찍히지 않게 다른 스크립트가 이 시각을 봅니다. */
  function markKey(){ window.__tabKeyAt = Date.now(); }
  /* 화면에 보이는 탭 중 번호가 n 인 탭으로 (skipHome 이면 홈은 건너뜀) */
  function goNum(n, skipHome){
    var list = tabs(), i, b;
    for(i = 0; i < list.length; i++){
      b = list[i];
      if(skipHome && b.getAttribute('data-tab') === 'home') continue;
      if(numOf(b) === n){ b.click(); return true; }
    }
    return false;
  }
  function goHome(){
    markKey();
    var b = document.querySelector('.tab[data-tab="home"]');
    if(b && !b.hidden){ b.click(); return true; }
    return false;
  }
  function digitOf(e){
    var k = e.key || '';
    if(/^[0-9]$/.test(k)) return k;
    var c = e.code || '';
    if(/^Digit[0-9]$/.test(c)) return c.slice(5);
    if(/^Numpad[0-9]$/.test(c)) return c.slice(6);
    return '';
  }
  function goDigit(d){
    markKey();
    if(d === '0'){ if(!goNum('00', true)) goHome(); return; }
    goNum('0' + d, false);
  }
  document.addEventListener('keydown', function(e){
    if(e.isComposing) return;
    var d = digitOf(e);
    /* Alt+1~9 · Alt+0 · Alt+H */
    if(e.altKey && !e.ctrlKey && !e.metaKey){
      if(d !== ''){ e.preventDefault(); goDigit(d); return; }
      var k = e.key || '';
      if(k === 'h' || k === 'H' || k === 'ㅗ'){ e.preventDefault(); goHome(); return; }
      return;
    }
    /* Ctrl+1~9 (보조) — 브라우저가 먼저 처리하는 곳에서는 그냥 브라우저 탭이 바뀜니다 */
    if((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && d !== ''){
      e.preventDefault(); goDigit(d);
    }
  }, false);
  /* 탭 이름에 단축키를 title 로 달아 둡니다(마우스를 올리면 보임). 순서를 바꿔 번호가 달라져도 따라갑니다. */
  function decorate(){
    var list = tabs();
    for(var i = 0; i < list.length; i++){
      var b = list[i], n = numOf(b), id = b.getAttribute('data-tab');
      var key = id === 'home' ? 'Alt+H' : (n === '00' ? 'Alt+0' : (n ? 'Alt+' + String(parseInt(n, 10)) : ''));
      var label = String(b.textContent || '').replace(/\s+/g, ' ').trim();
      b.title = key ? label + ' (키보드 ' + key + ')' : label;
    }
  }
  decorate();
  var nav = document.querySelector('.tabs');
  if(nav && window.MutationObserver){
    var pend = false;
    new MutationObserver(function(){
      if(pend) return;
      pend = true;
      setTimeout(function(){ pend = false; decorate(); }, 60);
    }).observe(nav, { childList: true, subtree: true, characterData: true });
  }
  window.__tabKeys = { go: goDigit, home: goHome, decorate: decorate };
})();
