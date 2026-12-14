
/* ══════════════════ [용어집 v123] 검색 · 초성 필터 · 복사 ══════════════════
   · 용어 원본은 이 파일에 없습니다. 초대코드를 통과한 기기만 서버(SecureData)에서 받습니다.
   · 4자리 암호는 없앴습니다 — 초대코드 인증이 그 자리를 대신합니다(기기 1대 고정). */
(function(){
  'use strict';
  /* ── DOM ── */
  var lockEl  = document.getElementById('glLock');
  var msgEl   = document.getElementById('glMsg');
  var retryEl = document.getElementById('glRetry');
  var wrapEl  = document.getElementById('glWrap');
  var relockEl= document.getElementById('glRelock');
  var listEl  = document.getElementById('glList');
  var qEl     = document.getElementById('glQ');
  var clearEl = document.getElementById('glClear');
  var hitEl   = document.getElementById('glHit');
  var cntEl   = document.getElementById('glCount');
  var chipsEl = document.getElementById('glChips');
  var viewEl  = document.getElementById('glView');
  if(!lockEl || !listEl) return;

  var DATA = null, activeGroup = null, tableMode = false;
  var coll = new Intl.Collator('ko', {numeric:true, sensitivity:'base'});
  var CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  var SORTED = [];

  /* ── 가나다/영문/숫자 그룹 ── */
  function groupOf(term){
    var c = term.trim().charAt(0);
    if(/[0-9]/.test(c)) return {key:'0', label:'숫자', order:0};
    if(/[A-Za-z]/.test(c)){ var L = c.toUpperCase(); return {key:L, label:L, order:2}; }
    var code = c.charCodeAt(0);
    if(code >= 0xAC00 && code <= 0xD7A3){
      return {key:CHO[Math.floor((code - 0xAC00) / 588)], label:CHO[Math.floor((code - 0xAC00) / 588)], order:1};
    }
    return {key:'#', label:'기타', order:3};
  }
  function norm(s){ return (s || '').toLowerCase().replace(/\s+/g, ''); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[m]; }); }
  function hl(text, tokens){
    var out = esc(text);
    if(!tokens.length) return out;
    tokens.forEach(function(tk){
      if(!tk) return;
      var re = new RegExp('(' + tk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }
  function groupCount(key){
    var n = 0;
    for(var i = 0; i < SORTED.length; i++) if(SORTED[i].g.key === key) n++;
    return n;
  }
  function matchesGroup(d){
    if(activeGroup === null) return true;
    if(activeGroup === '__latin') return d.g.order === 2;
    return d.g.key === activeGroup;
  }

  function buildChips(){
    var counts = {}, latin = 0;
    SORTED.forEach(function(d){
      counts[d.g.key] = (counts[d.g.key] || 0) + 1;
      if(d.g.order === 2) latin++;
    });
    var keys = Object.keys(counts).sort(function(a, b){
      var ga = null, gb = null;
      for(var i = 0; i < SORTED.length; i++){
        if(SORTED[i].g.key === a && !ga) ga = SORTED[i].g;
        if(SORTED[i].g.key === b && !gb) gb = SORTED[i].g;
      }
      return (ga.order - gb.order) || coll.compare(ga.label, gb.label);
    });
    var html = '<button class="gl-chip' + (activeGroup === null ? ' on' : '') + '" type="button" data-g="">전체 ' + SORTED.length + '</button>';
    keys.forEach(function(k){
      var g = null;
      for(var i = 0; i < SORTED.length; i++) if(SORTED[i].g.key === k){ g = SORTED[i].g; break; }
      if(g.order === 2) return;                 /* 영문은 A–Z 칩 하나로 묶음 */
      html += '<button class="gl-chip' + (activeGroup === k ? ' on' : '') + '" type="button" data-g="' + esc(k) + '">'
            + esc(g.label) + ' ' + counts[k] + '</button>';
    });
    html += '<button class="gl-chip' + (activeGroup === '__latin' ? ' on' : '') + '" type="button" data-g="__latin">A–Z ' + latin + '</button>';
    chipsEl.innerHTML = html;
  }

  function render(){
    if(!DATA) return;
    var q = norm(qEl.value);
    var tokens = q ? q.split(/\s+/) : [];
    var rows = SORTED.filter(function(d){
      if(!matchesGroup(d)) return false;
      if(!tokens.length) return true;
      var hay = norm(d.t) + '\u0001' + norm(d.d);
      return tokens.every(function(tk){ return hay.indexOf(tk) !== -1; });
    });

    hitEl.textContent = (tokens.length || activeGroup !== null)
      ? rows.length + '건 / 전체 ' + SORTED.length + '개'
      : '전체 ' + SORTED.length + '개 용어 · 탭하면 복사';
    cntEl.textContent = rows.length + '개';
    clearEl.classList.toggle('on', !!qEl.value);

    if(!rows.length){
      listEl.innerHTML = '<div class="gl-empty">검색 결과가 없습니다.<br>다른 단어로 찾아보세요.</div>';
      return;
    }

    var html = '', lastG = null;
    rows.forEach(function(d){
      if(d.g.key !== lastG){
        lastG = d.g.key;
        html += '<div class="gl-group"><b>' + esc(d.g.label) + '</b><span>' + groupCount(d.g.key) + '</span></div>';
      }
      html += '<button class="gl-card" type="button" data-i="' + SORTED.indexOf(d) + '">'
            +   '<div class="gl-h"><span class="gl-t">' + hl(d.t, tokens) + '</span></div>'
            +   '<div class="gl-d">' + hl(d.d, tokens) + '</div>'
            + '</button>';
    });
    listEl.innerHTML = html;
  }

  /* ── 복사 · 토스트 ── */
  var toastEl = document.createElement('div');
  toastEl.className = 'gl-toast';
  document.body.appendChild(toastEl);
  var toastTimer = null;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('on'); }, 1600);
  }
  function copyText(txt){
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); showToast('복사했습니다 · 붙여넣기 하세요'); }catch(e){}
      document.body.removeChild(ta);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){ showToast('복사했습니다 · 붙여넣기 하세요'); }, fallback);
    } else { fallback(); }
  }
  listEl.addEventListener('click', function(e){
    var card = e.target.closest ? e.target.closest('.gl-card') : null;
    if(!card) return;
    var d = SORTED[+card.dataset.i];
    if(d) copyText(d.t + '\n' + d.d);
  });

  /* ── 화면 전환 ── */
  function showLock(text, ok){
    wrapEl.hidden = true;
    lockEl.hidden = false;
    msgEl.textContent = text || '';
    msgEl.className = 'gl-msg' + (ok ? ' ok' : '');
  }
  function openWith(terms){
    DATA = terms.map(function(p){ return {t: p[0], d: p[1]}; });
    DATA.forEach(function(d){ d.g = groupOf(d.t); });
    DATA.sort(function(a, b){
      if(a.g.order !== b.g.order) return a.g.order - b.g.order;
      if(a.g.key !== b.g.key) return coll.compare(a.g.label, b.g.label);
      return coll.compare(a.t, b.t);
    });
    SORTED = DATA;
    activeGroup = null; tableMode = false;
    listEl.classList.remove('table');
    viewEl.textContent = '표로 보기';
    viewEl.classList.remove('on');
    qEl.value = '';
    msgEl.textContent = '';
    msgEl.className = 'gl-msg';
    lockEl.hidden = true;
    wrapEl.hidden = false;
    buildChips();
    render();
  }
  function relock(){
    DATA = null; SORTED = [];
    listEl.innerHTML = ''; chipsEl.innerHTML = '';
    showLock('닫았습니다 · 아래 <b>다시 불러오기</b>로 바로 열 수 있습니다', true);
  }

  /* ── 불러오기 ── */
  function reasonText(e){
    var r = (e && e.message) || '';
    if(r === 'invalid' || r === 'already_used') return '초대코드가 유효하지 않습니다 · 담당자에게 문의해 주세요';
    if(r === 'no_code' || r === 'no_api') return '초대코드를 통과하면 자동으로 열립니다';
    if(r === 'nodata') return '서버에 자료가 아직 올라가지 않았습니다';
    return '지금은 불러오지 못했습니다 · 잠시 뒤 다시 불러오기';
  }
  function useData(d){
    if(d && d.terms && d.terms.length){ openWith(d.terms); return true; }
    return false;
  }
  function load(manual){
    if(!window.SecureData){
      showLock('초대코드를 통과하면 자동으로 열립니다');
      return;
    }
    if(!manual){
      if(useData(SecureData.data)) return;         /* 이 기기에 받아 둔 사본이 있으면 바로 */
      showLock('초대코드 인증을 확인하는 중입니다…');
      SecureData.whenReady(function(d){
        if(!useData(d)) showLock('아직 사내 자료를 받지 못했습니다 · <b>다시 불러오기</b>');
      });
      return;
    }
    showLock('서버에서 용어집을 불러오는 중입니다…', true);
    SecureData.refresh(function(err, d){
      if(!err && useData(d)){ showToast('용어집 ' + d.terms.length + '개를 불러왔습니다'); return; }
      if(useData(SecureData.data)) return;          /* 새로 받기만 실패 — 사본이 있으면 그대로 */
      showLock(reasonText(err));
    });
  }

  retryEl.addEventListener('click', function(){ load(true); });
  relockEl.addEventListener('click', relock);

  qEl.addEventListener('input', render);
  clearEl.addEventListener('click', function(){ qEl.value = ''; render(); qEl.focus(); });
  chipsEl.addEventListener('click', function(e){
    var chip = e.target.closest ? e.target.closest('.gl-chip') : null;
    if(!chip) return;
    activeGroup = chip.dataset.g || null;
    buildChips(); render();
    listEl.scrollTop = 0;
  });
  viewEl.addEventListener('click', function(){
    tableMode = !tableMode;
    listEl.classList.toggle('table', tableMode);
    viewEl.textContent = tableMode ? '카드로 보기' : '표로 보기';
    viewEl.classList.toggle('on', tableMode);
  });

  /* 처음 열 때: 사본이 있으면 바로, 없으면 잠금 안내 */
  load(false);
})();
