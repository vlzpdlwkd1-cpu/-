/* ══════════════════ v2268 · 04 유용한 정보 > 광고 끄기·뷰어 (유튜브·앱 맞춤 광고 조치) ══════════════════
   · 개인 맞춤 광고 끄기 · 광고 ID 삭제 · 조치 후 확인 · 확장자별 권장 뷰어(.pdf/.xlsx/.hwp) 5장 카드.
   · 카드 본문은 index.html 의 #adList 가 원본이고, 여기서는 분류 칩(전체/맞춤 광고 끄기/광고 ID 삭제/권장 뷰어/조치·확인)과
     검색어(#adQ)로 보이는 카드만 남깁니다.
   · 검색은 이 기기 안에서만 돕니다(서버로 보내지 않음). */
(function(){
  'use strict';
  var root = document.getElementById('isub-adguide');
  var listEl = document.getElementById('adList');
  if(!root || !listEl) return;

  var qEl = document.getElementById('adQ');
  var clrEl = document.getElementById('adClear');
  var chipEl = document.getElementById('adChips');
  var cntEl = document.getElementById('adCount');
  var emptyEl = document.getElementById('adEmpty');

  var cards = Array.prototype.slice.call(listEl.querySelectorAll('.adg-card'));
  if(!cards.length) return;
  var TOTAL = cards.length;
  var cat = 'all';
  var q = '';

  function norm(s){
    return String(s == null ? '' : s).toLowerCase().replace(/[\s\u00b7\-_/().,+]+/g, '');
  }
  cards.forEach(function(c){
    c.__hay = norm((c.getAttribute('data-k') || '') + ' ' + c.textContent);
  });

  function tokens(){
    return String(qEl ? qEl.value : '').trim().split(/\s+/).filter(Boolean).map(norm).filter(Boolean);
  }
  function hit(card, toks){
    if(cat !== 'all' && card.getAttribute('data-cat') !== cat) return false;
    for(var i = 0; i < toks.length; i++){
      if(card.__hay.indexOf(toks[i]) < 0) return false;
    }
    return true;
  }
  function paint(){
    var toks = tokens();
    var raw = qEl ? String(qEl.value || '').trim() : '';
    var shown = 0;
    cards.forEach(function(c){
      var on = hit(c, toks);
      c.hidden = !on;
      if(on) shown++;
    });
    if(cntEl) cntEl.textContent = ((raw || shown !== TOTAL) ? shown + ' / ' + TOTAL : TOTAL) + '개 항목';
    if(emptyEl) emptyEl.hidden = shown !== 0;
    if(clrEl) clrEl.classList.toggle('on', !!raw);
  }
  function paintChips(){
    if(!chipEl) return;
    var bs = chipEl.querySelectorAll('.adg-chip');
    for(var i = 0; i < bs.length; i++){
      var on = bs[i].getAttribute('data-ac') === cat;
      bs[i].classList.toggle('on', on);
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  if(qEl){
    qEl.addEventListener('input', paint);
    qEl.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){ qEl.value = ''; paint(); }
    });
  }
  if(clrEl) clrEl.addEventListener('click', function(){
    if(qEl){ qEl.value = ''; try{ qEl.focus(); }catch(e){} }
    paint();
  });
  if(chipEl) chipEl.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.adg-chip') : null;
    if(!b) return;
    cat = b.getAttribute('data-ac') || 'all';
    paintChips(); paint();
    if(listEl) listEl.scrollTop = 0;
  });

  /* v2268 — 전역 통합검색에서 이 칸을 열 때 검색어를 그대로 넘겨받을 수 있게 */
  window.__adguideFilter = function(text){
    if(qEl){ qEl.value = text || ''; }
    paint();
  };

  paintChips();
  paint();
})();
