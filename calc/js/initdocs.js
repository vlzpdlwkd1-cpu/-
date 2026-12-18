/* ══════════════════ v2270 · 04 유용한 정보 > 📄 초기화 증빙서류 (보호 자료 initdocs) ══════════════════
   · 사내 모바일 잠금 초기화 대응 기준을 현장에서 읽기 쉽게 요점 카드로 다시 쓴 자료입니다.
   · 본문은 공개 소스(index.html · js · css)에 없습니다. 초대코드를 통과한 기기만 받는
     서버 secureData → SecureData.initdocs 에서만 내려오고, 이 화면은 그릴 틀만 담당합니다.
   · 맨 위 결론 — 신분증 필수(본인·대리인 방문) → 통신사별 필요 서류 → 분류 칩 · 검색 → 카드.
   · v2270: 결론 박스 최상단에 신분증 필수(hero.idCard) 강조 카드를 추가했습니다.
   · 통합검색(search.js)에서 초기화 · 증빙서류 · 통신사 서류 이름 등으로 찾으면
     이 탭으로 와서 입력한 검색어로 카드가 자동으로 걸러집니다(window.__initdocsFilter). */
(function(){
  'use strict';
  var root = document.getElementById('isub-initdocs');
  if(!root) return;
  var body = document.getElementById('idBody');
  var countEl = document.getElementById('idCount');
  if(!body) return;

  var DATA = null;          /* 보호 자료 initdocs */
  var STATE = 'idle';       /* idle(불러오는 중) · ok · locked · error */
  var cat = 'all';
  var q = '';
  var rawQ = '';
  var bound = false;

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s){ return String(s || '').toLowerCase().replace(/\s+/g, ''); }

  function emptyHtml(){
    if(STATE === 'idle')
      return '<div class="inf-empty idt-state"><b>초기화 증빙서류를 불러오는 중…</b><span>잠시만 기다려 주세요</span></div>';
    if(STATE === 'locked')
      return '<div class="inf-empty idt-state"><b>초대코드 인증 후 표시됩니다</b><span>이 기기에서 한 번 인증하면 다음부터 바로 열립니다</span></div>';
    if(STATE === 'error')
      return '<div class="inf-empty idt-state"><b>불러오지 못했습니다</b><span>화면을 한 번 새로고침해 주세요</span></div>';
    return '';
  }

  /* ── 맨 위 결론 — 신분증 필수(최상단) + 통신사별 필요 서류가 한눈에 ───────── */
  function idCardHtml(h){
    var id = h.idCard || null;
    if(!id || !(id.rows || []).length) return '';
    var html = '<div class="idt-idcard" role="note" aria-label="신분증 필수">';
    html += '<div class="idt-id-h">' +
      '<span class="idt-id-badge">' + esc(id.badge || '공통 필수') + '</span>' +
      '<strong class="idt-id-t">' + esc(id.title || '신분증 필수') + '</strong>' +
      (id.sub ? '<span class="idt-id-sub">' + esc(id.sub) + '</span>' : '') +
    '</div>';
    html += '<div class="idt-id-rows">';
    (id.rows || []).forEach(function(r){
      html += '<div class="idt-id-row idt-id-' + esc(r.id || '') + '">' +
        '<span class="idt-id-lab">' + esc(r.label || '') + '</span>' +
        '<div class="idt-id-items">';
      (r.items || []).forEach(function(t, idx){
        if(idx) html += '<span class="idt-id-plus" aria-hidden="true">+</span>';
        html += '<span class="idt-id-item">' + esc(t) + '</span>';
      });
      html += '</div></div>';
    });
    html += '</div>';
    if(id.except) html += '<p class="idt-id-ex">' + esc(id.except) + '</p>';
    return html + '</div>';
  }

  function heroHtml(){
    var h = DATA.hero || {};
    var cs = h.carriers || [];
    var html = '<section class="idt-hero" aria-label="통신사별 필요 서류 한눈에">';
    html += '<div class="idt-hero-top">' +
      '<span class="idt-kick">' + esc(h.kicker || '맨 위 결론') + '</span>' +
      '<h3 class="idt-hero-t">' + esc(h.title || '통신사별 필요 서류') + '</h3>' +
    '</div>';
    html += idCardHtml(h);
    html += '<div class="idt-cars">';
    for(var i = 0; i < cs.length; i++){
      var c = cs[i];
      html += '<div class="idt-car idt-c-' + esc(c.id || '') + '">' +
        '<div class="idt-car-h"><b>' + esc(c.name) + '</b></div>' +
        '<div class="idt-car-row"><span class="idt-lab idt-lab-live">' + esc(h.liveLabel || '개통 중인 단말') + '</span>' +
          '<strong>' + esc(c.live || '') + '</strong></div>' +
        '<div class="idt-car-row idt-ended"><span class="idt-lab">' + esc(h.endedLabel || '개통 해지 단말기') + '</span>' +
          '<strong>' + esc(c.ended || '') + '</strong></div>' +
      '</div>';
    }
    html += '</div>';
    var cm = h.common || {};
    if(cm.title || cm.lines){
      html += '<div class="idt-common">' +
        '<div class="idt-common-h"><span class="idt-badge">' + esc(cm.badge || '공통 필수') + '</span>' +
          '<b>' + esc(cm.title || '') + '</b></div>' +
        '<ul class="idt-lines">';
      (cm.lines || []).forEach(function(t){ html += '<li>' + esc(t) + '</li>'; });
      html += '</ul></div>';
    }
    if((h.checks || []).length){
      html += '<ul class="idt-checks">';
      (h.checks || []).forEach(function(t){ html += '<li>' + esc(t) + '</li>'; });
      html += '</ul>';
    }
    html += '</section>';
    return html;
  }

  function chipHtml(){
    var chips = DATA.chips || [{ id: 'all', name: '전체' }];
    var html = '<div class="idt-chips" role="group" aria-label="초기화 증빙서류 분류">';
    for(var i = 0; i < chips.length; i++){
      var on = chips[i].id === cat;
      html += '<button class="idt-chip' + (on ? ' on' : '') + '" type="button" data-idc="' + esc(chips[i].id) + '" ' +
        'aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(chips[i].name) + '</button>';
    }
    return html + '</div>';
  }

  function toolsHtml(){
    return '<div class="inf-search idt-search">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>' +
        '<input id="idQ" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" ' +
          'placeholder="검색  예: SKT, 해지, 인감증명서, 워치" aria-label="초기화 증빙서류 검색" value="' + esc(rawQ) + '">' +
        '<button class="inf-clear" type="button" id="idClear" aria-label="검색어 지우기">✕</button>' +
      '</div>' + chipHtml();
  }

  function cardHtml(c){
    var html = '<article class="idt-card" data-cat="' + esc(c.cat || '') + '" data-id="' + esc(c.id || '') + '">';
    html += '<div class="idt-card-h">';
    if(c.no) html += '<span class="idt-no">' + esc(c.no) + '</span>';
    html += '<h3 class="idt-card-t">' + esc(c.title || '') + '</h3>';
    if(c.badge) html += '<span class="idt-badge">' + esc(c.badge) + '</span>';
    html += '</div>';
    if(c.sub) html += '<p class="idt-tx">' + esc(c.sub) + '</p>';
    if((c.bullets || []).length){
      html += '<ul class="idt-bullets">';
      c.bullets.forEach(function(t){ html += '<li>' + esc(t) + '</li>'; });
      html += '</ul>';
    }
    if((c.steps || []).length){
      html += '<ol class="idt-steps">';
      c.steps.forEach(function(t){ html += '<li>' + esc(t) + '</li>'; });
      html += '</ol>';
    }
    if((c.need || []).length){
      html += '<div class="idt-need"><span class="idt-need-k">준비물</span><ul>';
      c.need.forEach(function(t){ html += '<li>' + esc(t) + '</li>'; });
      html += '</ul></div>';
    }
    if((c.items || []).length){
      html += '<div class="idt-items">';
      c.items.forEach(function(it){
        html += '<div class="idt-item"><span class="idt-item-no">' + esc(it.no || '') + '</span>' +
          '<div class="idt-item-b"><b>' + esc(it.title || '') + '</b>' +
          (it.desc ? '<span>' + esc(it.desc) + '</span>' : '') + '</div></div>';
      });
      html += '</div>';
    }
    if(c.note) html += '<p class="idt-note"><span aria-hidden="true">※</span> ' + esc(c.note) + '</p>';
    return html + '</article>';
  }

  function cardHay(c){
    var parts = [c.title || '', c.badge || '', c.sub || '', c.note || '', c.kw || ''];
    parts = parts.concat(c.bullets || [], c.steps || [], c.need || []);
    (c.items || []).forEach(function(it){ parts.push(it.no || '', it.title || '', it.desc || ''); });
    return norm(parts.join(' '));
  }

  function matches(c, toks){
    if(!toks.length) return true;
    var hay = cardHay(c);
    for(var i = 0; i < toks.length; i++) if(hay.indexOf(toks[i]) < 0) return false;
    return true;
  }

  function heroHay(){
    var h = (DATA && DATA.hero) || {};
    var parts = [h.kicker || '', h.title || '', h.liveLabel || '', h.endedLabel || ''];
    var idc = h.idCard || {};
    parts.push(idc.badge || '', idc.title || '', idc.sub || '', idc.except || '');
    (idc.rows || []).forEach(function(r){ parts.push(r.label || ''); parts = parts.concat(r.items || []); });
    (h.carriers || []).forEach(function(c){ parts.push(c.name || '', c.live || '', c.ended || '', c.kw || ''); });
    var cm = h.common || {};
    parts.push(cm.title || '');
    parts = parts.concat(cm.lines || [], h.checks || []);
    return norm(parts.join(' '));
  }
  function heroMatches(toks){
    if(!toks.length) return false;
    var hay = heroHay();
    for(var i = 0; i < toks.length; i++) if(hay.indexOf(toks[i]) < 0) return false;
    return true;
  }

  function paintList(){
    var secs = DATA.sections || [];
    var toks = String(q || '').trim().split(/\s+/).filter(Boolean).map(norm).filter(Boolean);
    var shown = 0, total = 0, html = '';
    for(var s = 0; s < secs.length; s++){
      var sec = secs[s];
      var cards = sec.cards || [];
      var one = '', n = 0;
      for(var i = 0; i < cards.length; i++){
        var c = cards[i];
        total++;
        if(cat !== 'all' && (c.cat || sec.id) !== cat) continue;
        if(!matches(c, toks)) continue;
        one += cardHtml(c);
        n++; shown++;
      }
      if(!n) continue;
      html += '<section class="idt-sec" data-sec="' + esc(sec.id || '') + '">' +
        '<div class="idt-sec-h"><span class="idt-sec-ic" aria-hidden="true">' + esc(sec.icon || '📄') + '</span>' +
          '<h4>' + esc(sec.name || '') + '</h4><span class="idt-sec-n">' + n + '</span></div>' +
        (sec.desc ? '<p class="idt-sec-d">' + esc(sec.desc) + '</p>' : '') +
        (sec.notice ? '<p class="idt-sec-notice">' + esc(sec.notice) + '</p>' : '') +
        '<div class="idt-cards">' + one + '</div>' +
      '</section>';
    }
    var listEl = document.getElementById('idList');
    var emptyEl = document.getElementById('idEmpty');
    var heroHit = (shown === 0 && toks.length && heroMatches(toks));
    if(listEl){
      if(heroHit)
        listEl.innerHTML = '<div class="idt-herohit"><b>✓ 위 결론 표에서 바로 확인하세요</b>' +
          '<span>통신사별 필요 서류에 ‘' + esc(rawQ) + '’ 가 들어 있어요.</span></div>';
      else listEl.innerHTML = html;
    }
    if(emptyEl){
      emptyEl.hidden = shown !== 0 || heroHit;
      if(shown === 0 && !heroHit){
        emptyEl.innerHTML = '<b>찾는 항목이 없습니다</b><span>다른 키워드로 찾아보세요' +
          (rawQ ? ' · ' + esc(rawQ) : '') + '</span>';
      }
    }
    if(countEl) countEl.textContent = heroHit ? '위 결론 표 확인' : (shown + ' / ' + total + '개 항목');
    var clr = document.getElementById('idClear');
    if(clr) clr.classList.toggle('on', !!q);
  }

  function render(){
    if(!DATA){ body.innerHTML = emptyHtml(); if(countEl) countEl.textContent = (STATE === 'locked' ? '🔒 인증 후 표시' : '—'); return; }
    body.innerHTML = heroHtml() + toolsHtml() +
      '<div class="idt-list" id="idList" aria-live="polite"></div>' +
      '<div class="inf-empty idt-empty" id="idEmpty" hidden></div>';
    var inp = document.getElementById('idQ');
    if(inp){
      inp.value = rawQ;
      inp.addEventListener('input', function(){ rawQ = inp.value; q = inp.value; paintList(); });
      inp.addEventListener('keydown', function(e){
        if(e.key === 'Escape' && inp.value){ e.stopPropagation(); inp.value = ''; rawQ = ''; q = ''; paintList(); }
      });
    }
    paintList();
  }

  /* ── 보호 자료(SecureData.initdocs) 붙이기 ─────────────────────── */
  function applySecure(d){
    var x = d && d.initdocs;
    if(x && x.hero && x.sections && x.sections.length){
      DATA = x;
      STATE = 'ok';
      if(cat !== 'all'){
        var okCat = false;
        (DATA.chips || []).forEach(function(c){ if(c.id === cat) okCat = true; });
        if(!okCat) cat = 'all';
      }
      render();
      return true;
    }
    return false;
  }
  function bindSecure(tries){
    if(bound) return;
    if(window.SecureData && window.SecureData.onData){
      bound = true;
      if(!applySecure(window.SecureData.data)){ STATE = 'locked'; render(); }
      window.SecureData.onData(function(d){ if(!applySecure(d)){ DATA = null; STATE = 'locked'; render(); } });
      return;
    }
    if((tries || 0) < 120) setTimeout(function(){ bindSecure((tries || 0) + 1); }, 50);
  }

  /* ── 분류 칩 · 검색어 지우기 · 통합검색 연결 ─────────────────────── */
  body.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.idt-chip') : null;
    if(b){
      cat = b.getAttribute('data-idc') || 'all';
      var chips = body.querySelectorAll('.idt-chip');
      Array.prototype.forEach.call(chips, function(x){
        var on = x === b;
        x.classList.toggle('on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      paintList();
      var list = document.getElementById('idList');
      if(list && list.scrollIntoView){ try{ list.scrollIntoView({ block: 'nearest' }); }catch(err){} }
      var sub = root; if(sub) sub.scrollTop = 0;
      return;
    }
    if(e.target && e.target.id === 'idClear'){
      var inp = document.getElementById('idQ');
      if(inp){ inp.value = ''; try{ inp.focus(); }catch(err){} }
      rawQ = ''; q = ''; paintList();
    }
  });

  window.__initdocsFilter = function(query){
    var raw = query == null ? '' : String(query);
    rawQ = raw;
    q = raw;
    if(!DATA) return false;
    var inp = document.getElementById('idQ');
    if(inp) inp.value = raw;
    cat = 'all';
    var chips = body.querySelectorAll('.idt-chip');
    Array.prototype.forEach.call(chips, function(x){
      var on = x.getAttribute('data-idc') === 'all';
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    paintList();
    return true;
  };
  window.__initdocsIndex = function(){
    if(!DATA) return [];
    var out = [];
    (DATA.sections || []).forEach(function(s){
      (s.cards || []).forEach(function(c){
        out.push({ id: c.id, cat: c.cat || s.id, title: c.title || '', badge: c.badge || '',
                   text: [c.bullets || '', c.steps || '', c.need || [], c.note || '', c.items || ''].join(' '),
                   kw: c.kw || '' });
      });
    });
    return out;
  };

  STATE = 'idle';
  render();
  bindSecure(0);
})();
