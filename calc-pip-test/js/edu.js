
/* ══════════════════ 9페이지 · 업무교육자료 (v102 · v106 진단툴) ══════════════════ */
(function(){
  'use strict';
  var page = document.getElementById('page-edu');
  if(!page) return;
  var qEl = document.getElementById('eduQ');
  var clearEl = document.getElementById('eduClear');
  var emptyEl = document.getElementById('eduEmpty');
  var countEl = document.getElementById('eduCount');
  var secs = Array.prototype.slice.call(page.querySelectorAll('.edu-sec'));
  var TOTAL = page.querySelectorAll('[data-row]').length;

  /* 하위 메뉴 — 📱 휴대폰 기초 / 🛠️ 진단툴 (리셋 코드) */
  var titleEl = document.getElementById('eduTitle');
  var noteEl = document.getElementById('eduNote');
  var scrollEl = document.getElementById('eduScroll');
  var basicPanel = document.getElementById('eduBasic');
  var resetPanel = document.getElementById('eduReset');
  var basicTools = document.getElementById('eduSearchBasic');
  var resetTools = document.getElementById('eduSearchReset');
  var etabs = Array.prototype.slice.call(page.querySelectorAll('.etab'));
  var tab = 'basic';

  function norm(s){ return String(s || '').toLowerCase().replace(/\s+/g, ''); }

  /* 키워드 실시간 검색 — 줄 단위로 거르고, 묶음 제목이 맞으면 그 묶음은 통째로 보여 줍니다 */
  function draw(){
    var key = norm(qEl.value);
    var shown = 0;
    secs.forEach(function(sec){
      var h = sec.querySelector('.edu-h');
      var titleHit = !!key && h && norm(h.textContent).indexOf(key) >= 0;
      var rows = Array.prototype.slice.call(sec.querySelectorAll('[data-row]'));
      var any = false;
      rows.forEach(function(r){
        var hit = !key || titleHit || norm(r.textContent).indexOf(key) >= 0;
        r.hidden = !hit;
        if(hit) any = true;
      });
      if(!rows.length){ any = (!key || titleHit); }
      sec.hidden = !any;
      if(any) shown++;
    });
    emptyEl.hidden = !TOTAL || shown !== 0;   /* v133 — 본문을 받기 전에는 빈 결과 안내를 숨깁니다 */
    clearEl.classList.toggle('on', !!qEl.value);
    if(tab === 'basic'){
      countEl.textContent = !TOTAL ? '' : (key ? (shown + '개 묶음 · ' + TOTAL + '개 항목 중') : ('전체 ' + TOTAL + '개 항목'));
    }
  }
  qEl.addEventListener('input', draw);
  qEl.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ qEl.value = ''; draw(); } });
  clearEl.addEventListener('click', function(){ qEl.value = ''; qEl.focus(); draw(); });
  draw();

  /* ── 진단툴 (리셋 코드) — 코드·키워드 검색 + 대분류 필터 + 멘트 복사 ── */
  var rsQ = document.getElementById('rsQ');
  var rsClear = document.getElementById('rsClear');
  var rsEmpty = document.getElementById('rsEmpty');
  var cards = Array.prototype.slice.call(page.querySelectorAll('.rs-card'));
  var chips = Array.prototype.slice.call(page.querySelectorAll('.rschip'));
  var cat = '';

  function drawReset(){
    var key = norm(rsQ ? rsQ.value : '');
    var shown = 0;
    cards.forEach(function(c){
      var okCat = !cat || c.getAttribute('data-cat') === cat;
      var okKey = !key || norm(c.getAttribute('data-k') + ' ' + c.textContent).indexOf(key) >= 0;
      var hit = okCat && okKey;
      c.hidden = !hit;
      if(hit) shown++;
    });
    if(rsEmpty) rsEmpty.hidden = !cards.length || shown !== 0;
    if(rsClear) rsClear.classList.toggle('on', !!(rsQ && rsQ.value));
    chips.forEach(function(ch){
      var on = (ch.getAttribute('data-cat') || '') === cat;
      ch.classList.toggle('on', on);
      ch.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if(tab === 'reset'){
      countEl.textContent = !cards.length ? '' : ((key || cat)
        ? (shown + '개 코드 · ' + cards.length + '개 중')
        : ('전체 ' + cards.length + '개 코드'));
    }
  }
  if(rsQ){
    rsQ.addEventListener('input', drawReset);
    rsQ.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ rsQ.value = ''; drawReset(); } });
  }
  if(rsClear) rsClear.addEventListener('click', function(){ rsQ.value = ''; rsQ.focus(); drawReset(); });
  chips.forEach(function(ch){
    ch.addEventListener('click', function(){ cat = ch.getAttribute('data-cat') || ''; drawReset(); });
  });
  drawReset();

  /* ── v107 상황별 로그분석 — 증상·명령어 검색 + 분류 필터 ── */
  var lgQ = document.getElementById('lgQ');
  var lgClear = document.getElementById('lgClear');
  var lgEmpty = document.getElementById('lgEmpty');
  var logTools = document.getElementById('eduSearchLog');
  var logPanel = document.getElementById('eduLog');
  var lgCards = Array.prototype.slice.call(page.querySelectorAll('.lg-card'));
  var lgChips = logTools ? Array.prototype.slice.call(logTools.querySelectorAll('.rschip')) : [];
  var lgCat = '';

  function drawLog(){
    var key = norm(lgQ ? lgQ.value : '');
    var shown = 0;
    lgCards.forEach(function(c){
      var okCat = !lgCat || c.getAttribute('data-cat') === lgCat;
      var okKey = !key || norm(c.getAttribute('data-k') + ' ' + c.textContent).indexOf(key) >= 0;
      var hit = okCat && okKey;
      c.hidden = !hit;
      if(hit) shown++;
    });
    if(lgEmpty) lgEmpty.hidden = !lgCards.length || shown !== 0;
    if(lgClear) lgClear.classList.toggle('on', !!(lgQ && lgQ.value));
    lgChips.forEach(function(ch){
      var on = (ch.getAttribute('data-cat') || '') === lgCat;
      ch.classList.toggle('on', on);
      ch.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if(tab === 'log'){
      countEl.textContent = !lgCards.length ? '' : ((key || lgCat)
        ? (shown + '개 카드 · ' + lgCards.length + '개 중')
        : ('전체 ' + lgCards.length + '개 카드'));
    }
  }
  if(lgQ){
    lgQ.addEventListener('input', drawLog);
    lgQ.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ lgQ.value = ''; drawLog(); } });
    lgQ.addEventListener('focus', function(){ setTimeout(function(){ try{ lgQ.select(); }catch(e){} }, 0); }, { once: true });
  }
  if(lgClear) lgClear.addEventListener('click', function(){ lgQ.value = ''; lgQ.focus(); drawLog(); });
  lgChips.forEach(function(ch){
    ch.addEventListener('click', function(){ lgCat = ch.getAttribute('data-cat') || ''; drawLog(); });
  });
  drawLog();

  /* ── v108 디버그(송수신) — 지표·코드·주파수·증상 검색 + 분류 필터 ── */
  var dbQ = document.getElementById('dbQ');
  var dbClear = document.getElementById('dbClear');
  var dbEmpty = document.getElementById('dbEmpty');
  var dbTools = document.getElementById('eduSearchDebug');
  var dbPanel = document.getElementById('eduDebug');
  var dbCards = Array.prototype.slice.call(page.querySelectorAll('.db-card'));
  var dbChips = dbTools ? Array.prototype.slice.call(dbTools.querySelectorAll('.rschip')) : [];
  var dbCat = '';

  function drawDebug(){
    var key = norm(dbQ ? dbQ.value : '');
    var shown = 0;
    dbCards.forEach(function(c){
      var okCat = !dbCat || c.getAttribute('data-cat') === dbCat;
      var okKey = !key || norm(c.getAttribute('data-k') + ' ' + c.textContent).indexOf(key) >= 0;
      var hit = okCat && okKey;
      c.hidden = !hit;
      if(hit) shown++;
    });
    if(dbEmpty) dbEmpty.hidden = !dbCards.length || shown !== 0;
    if(dbClear) dbClear.classList.toggle('on', !!(dbQ && dbQ.value));
    dbChips.forEach(function(ch){
      var on = (ch.getAttribute('data-cat') || '') === dbCat;
      ch.classList.toggle('on', on);
      ch.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if(tab === 'debug'){
      countEl.textContent = !dbCards.length ? '' : ((key || dbCat)
        ? (shown + '개 카드 · ' + dbCards.length + '개 중')
        : ('전체 ' + dbCards.length + '개 카드'));
    }
  }
  if(dbQ){
    dbQ.addEventListener('input', drawDebug);
    dbQ.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ dbQ.value = ''; drawDebug(); } });
    dbQ.addEventListener('focus', function(){ setTimeout(function(){ try{ dbQ.select(); }catch(e){} }, 0); }, { once: true });
  }
  if(dbClear) dbClear.addEventListener('click', function(){ dbQ.value = ''; dbQ.focus(); drawDebug(); });
  dbChips.forEach(function(ch){
    ch.addEventListener('click', function(){ dbCat = ch.getAttribute('data-cat') || ''; drawDebug(); });
  });
  drawDebug();

  /* ── v118 충전·급방전 — 키워드 검색 + 4분류 필터 ── */
  var chgQ = document.getElementById('chgQ');
  var chgClear = document.getElementById('chgClear');
  var chgEmpty = document.getElementById('chgEmpty');
  var chgTools = document.getElementById('eduSearchCharge');
  var chgPanel = document.getElementById('eduCharge');
  var chgCards = Array.prototype.slice.call(page.querySelectorAll('.chg-card'));
  var chgChips = chgTools ? Array.prototype.slice.call(chgTools.querySelectorAll('.rschip')) : [];
  var chgCat = '';

  function drawCharge(){
    var key = norm(chgQ ? chgQ.value : '');
    var shown = 0;
    chgCards.forEach(function(c){
      var okCat = !chgCat || c.getAttribute('data-cat') === chgCat;
      var okKey = !key || norm(c.getAttribute('data-k') + ' ' + c.textContent).indexOf(key) >= 0;
      var hit = okCat && okKey;
      c.hidden = !hit;
      if(hit) shown++;
    });
    if(chgEmpty) chgEmpty.hidden = !chgCards.length || shown !== 0;
    if(chgClear) chgClear.classList.toggle('on', !!(chgQ && chgQ.value));
    chgChips.forEach(function(ch){
      var on = (ch.getAttribute('data-cat') || '') === chgCat;
      ch.classList.toggle('on', on);
      ch.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if(tab === 'charge'){
      countEl.textContent = !chgCards.length ? '' : ((key || chgCat)
        ? (shown + '개 카드 · ' + chgCards.length + '개 중')
        : ('전체 ' + chgCards.length + '개 카드'));
    }
  }
  if(chgQ){
    chgQ.addEventListener('input', drawCharge);
    chgQ.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ chgQ.value = ''; drawCharge(); } });
    chgQ.addEventListener('focus', function(){ setTimeout(function(){ try{ chgQ.select(); }catch(e){} }, 0); }, { once: true });
  }
  if(chgClear) chgClear.addEventListener('click', function(){ chgQ.value = ''; chgQ.focus(); drawCharge(); });
  chgChips.forEach(function(ch){
    ch.addEventListener('click', function(){ chgCat = ch.getAttribute('data-cat') || ''; drawCharge(); });
  });
  drawCharge();


  /* 멘트 복사 — 클립보드는 1초 안에 끝나고, 막히면 옛 방식으로 한 번 더 시도합니다 */
  function stripQuotes(t){
    return String(t || '').replace(/\s+/g, ' ').trim()
      .replace(/^[“"'\u2018\u2019]+/, '').replace(/[”"'\u2018\u2019]+$/, '').trim();
  }
  function legacyCopy(t){
    try{
      var ta = document.createElement('textarea');
      ta.value = t;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try{ ta.setSelectionRange(0, t.length); }catch(e){}
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    }catch(e){ return false; }
  }
  function copyText(t){
    if(navigator.clipboard && navigator.clipboard.writeText){
      return navigator.clipboard.writeText(t).then(function(){ return true; }, function(){ return legacyCopy(t); });
    }
    return Promise.resolve(legacyCopy(t));
  }
  if(resetPanel){
    resetPanel.addEventListener('click', function(e){
      var btn = e.target && e.target.closest ? e.target.closest('.rs-copy') : null;
      if(!btn || !resetPanel.contains(btn)) return;
      var box = btn.closest('.rs-say');
      if(!box) return;
      var lines = Array.prototype.map.call(box.querySelectorAll('p'), function(p){ return stripQuotes(p.textContent); })
        .filter(function(x){ return !!x; });
      var txt = lines.join('\n');
      if(!txt) return;
      copyText(txt).then(function(ok){
        btn.textContent = ok ? '복사됨' : '복사 실패';
        btn.classList.toggle('done', !!ok);
        clearTimeout(btn._t);
        btn._t = setTimeout(function(){ btn.textContent = '멘트 복사'; btn.classList.remove('done'); }, 1200);
        try{ if(navigator.vibrate) navigator.vibrate(5); }catch(err){}
      });
    });
  }

  /* 디버그(송수신) — 통신사별 Password 1초 복사 */
  if(dbPanel){
    dbPanel.addEventListener('click', function(e){
      var btn = e.target && e.target.closest ? e.target.closest('.db-copy') : null;
      if(!btn || !dbPanel.contains(btn)) return;
      var val = btn.getAttribute('data-copy') || '';
      if(!val) return;
      copyText(val).then(function(ok){
        var span = btn.querySelector('span');
        var old = span ? span.textContent : '';
        if(span) span.textContent = ok ? '복사됨' : '복사 실패';
        btn.classList.toggle('done', !!ok);
        clearTimeout(btn._t);
        btn._t = setTimeout(function(){ if(span) span.textContent = old; btn.classList.remove('done'); }, 1200);
        try{ if(navigator.vibrate) navigator.vibrate(5); }catch(err){}
      });
    });
  }

  /* 하위 메뉴 전환 — 검색창·목록을 함께 바꿉니다 (v108 · 디버그(송수신) 추가) */
  function setTab(name){
    tab = (name === 'reset' || name === 'log' || name === 'debug' || name === 'charge') ? name : 'basic';
    etabs.forEach(function(b){
      var on = b.getAttribute('data-edu') === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if(basicPanel) basicPanel.hidden = tab !== 'basic';
    if(resetPanel) resetPanel.hidden = tab !== 'reset';
    if(logPanel) logPanel.hidden = tab !== 'log';
    if(dbPanel) dbPanel.hidden = tab !== 'debug';
    if(chgPanel) chgPanel.hidden = tab !== 'charge';
    if(basicTools) basicTools.hidden = tab !== 'basic';
    if(resetTools) resetTools.hidden = tab !== 'reset';
    if(logTools) logTools.hidden = tab !== 'log';
    if(dbTools) dbTools.hidden = tab !== 'debug';
    if(chgTools) chgTools.hidden = tab !== 'charge';
    if(titleEl) titleEl.textContent = (tab === 'reset') ? '업무교육자료 · 진단툴 (리셋 코드)'
      : (tab === 'log') ? '업무교육자료 · 상황별 로그분석'
      : (tab === 'debug') ? '업무교육자료 · 디버그(송수신)'
      : (tab === 'charge') ? '업무교육자료 · 충전·급방전' : '업무교육자료 · 휴대폰 기초';
    if(noteEl) noteEl.textContent = (tab === 'reset') ? '14개 코드 · 3분류'
      : (tab === 'log') ? '19개 카드 · 5분류'
      : (tab === 'debug') ? '17개 카드 · 5분류'
      : (tab === 'charge') ? '10개 카드 · 4분류' : '88항목 · 도해 8종';
    if(scrollEl) scrollEl.scrollTop = 0;
    if(tab === 'reset') drawReset(); else if(tab === 'log') drawLog();
    else if(tab === 'debug') drawDebug(); else if(tab === 'charge') drawCharge(); else draw();
  }
  etabs.forEach(function(b){
    b.addEventListener('click', function(){
      setTab(b.getAttribute('data-edu'));
      try{ b.scrollIntoView({ block: 'nearest', inline: 'center' }); }catch(err){}
    });
  });

  /* ── v127 — 전역 통합검색(Ctrl+K): 그 자료로 바로 이동 ──
     검색어를 그 화면 검색창에 다시 넣으면 그 화면 좁은 규칙(단어 일부만) 때문에
     목록이 비는 일이 있어, 검색어는 비우고 찾은 카드·모음으로 스크롤합니다. */
  window.__eduJump = function(sub, q, key){
    setTab(sub || 'basic');
    var box = (tab === 'reset') ? rsQ : (tab === 'log') ? lgQ
            : (tab === 'debug') ? dbQ : (tab === 'charge') ? chgQ : qEl;
    if(box && box.value){ box.value = ''; }
    if(tab === 'reset') drawReset(); else if(tab === 'log') drawLog();
    else if(tab === 'debug') drawDebug(); else if(tab === 'charge') drawCharge(); else draw();
    if(scrollEl) scrollEl.scrollTop = 0;
    setTimeout(function(){
      var target = null, m = /^b(\d+)$/.exec(String(key || ''));
      if(m && tab === 'basic'){
        var secs2 = page.querySelectorAll('#eduBasic .edu-sec');
        target = secs2[+m[1]] || null;
      } else if(key){
        var sel2 = (tab === 'reset') ? '#eduReset .rs-card' : (tab === 'log') ? '#eduLog .lg-card'
                 : (tab === 'debug') ? '#eduDebug .db-card' : (tab === 'charge') ? '#eduCharge .chg-card' : '';
        if(sel2){
          var arr = page.querySelectorAll(sel2);
          target = arr[parseInt(String(key).replace(/^\D+/, ''), 10)] || null;
        }
      }
      if(!target && scrollEl){
        var list = scrollEl.querySelectorAll('.edu-sec, .rs-card, .lg-card, .db-card, .chg-card');
        for(var i = 0; i < list.length; i++){
          if(!list[i].hidden && list[i].offsetParent){ target = list[i]; break; }
        }
      }
      if(!target) return;
      try{ target.scrollIntoView({ block: 'center' }); }catch(e){}
      target.classList.add('edu-flash');
      setTimeout(function(){ target.classList.remove('edu-flash'); }, 1500);
    }, 60);
  };

  /* ── v133 — 09 본문은 초대코드를 통과한 기기만 서버(action=protectedData)에서 받아 붙입니다 ──
     · 붙이기 전에는 #eduLock 안내가 보이고, 붙인 뒤에는 목록을 다시 훑어(rescan) 검색·분류·개수를 맞춥니다.
     · 자료가 바뀌어 다시 붙을 때도 한 번만 넣습니다(data-v133 표시). */
  var lockEl = document.getElementById('eduLock');
  var lockMsgEl = document.getElementById('eduLockMsg');
  var lockRetryEl = document.getElementById('eduLockRetry');
  var rsListEl = document.getElementById('rsList');
  var lgListEl = document.getElementById('lgList');
  var dbListEl = document.getElementById('dbList');
  var chgListEl = document.getElementById('chgList');
  var eduReady = false;

  function lockShow(msg, retry){
    if(lockEl) lockEl.hidden = false;
    if(lockMsgEl) lockMsgEl.textContent = msg;
    if(lockRetryEl) lockRetryEl.hidden = !retry;
  }
  function lockHide(){ if(lockEl) lockEl.hidden = true; }
  function lockHint(){
    var st = (window.Protected && window.Protected.state) || 'idle';
    var err = (window.Protected && window.Protected.error) || '';
    if(st === 'loading') return ['자료를 불러오는 중입니다…', false];
    if(st === 'locked') return ['사내 교육자료는 초대코드를 통과한 기기에서만 표시됩니다 · 담당자에게 초대코드를 받아 주세요', false];
    if(st === 'error') return [err === 'nodata' ? '서버에 아직 사내 교육자료가 올라가지 않았습니다'
      : '지금은 사내 교육자료를 불러오지 못했습니다 · 잠시 뒤 다시 시도해 주세요', true];
    return ['초대코드 인증 후 표시됩니다', false];
  }
  function rescan(){
    secs = Array.prototype.slice.call(page.querySelectorAll('.edu-sec'));
    TOTAL = page.querySelectorAll('[data-row]').length;
    cards = Array.prototype.slice.call(page.querySelectorAll('.rs-card'));
    lgCards = Array.prototype.slice.call(page.querySelectorAll('.lg-card'));
    dbCards = Array.prototype.slice.call(page.querySelectorAll('.db-card'));
    chgCards = Array.prototype.slice.call(page.querySelectorAll('.chg-card'));
  }
  function fill(el, html){
    if(!el || !html || el.getAttribute('data-v133') === '1') return false;
    el.innerHTML = safeHtml(html);          /* v2212 — 붙이기 전 위험한 태그만 걸러 냅니다 */
    el.setAttribute('data-v133', '1');
    return true;
  }
  /* v2212 — 서버(09 업무교육자료)가 준 HTML 을 붙이기 전에 위험한 것만 걸러 냅니다.
     본문은 원래 HTML 문서라 모양(카드·표·강조·링크·인라인 SVG 그림)은 그대로 두고,
     스크립트·프레임·개체·폼·이벤트 속성(on*)·javascript:/data: 주소·SVG 실행 요소만 지웁니다.
     (관리자 키로만 바뀌는 자료라 실위험은 낮지만, 키가 샜을 때 저장형 XSS → 키 탈취를 막기 위함입니다.) */
  function safeHtml(html){
    var s = String(html == null ? '' : html);
    s = s.replace(/<\s*(script|iframe|object|embed|frame|frameset|link|meta|base|form|math|foreignobject|animate|animatemotion|animatetransform|set|discard)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
    s = s.replace(/<\s*(script|iframe|object|embed|frame|frameset|link|meta|base|input|form|math|foreignobject|animate|animatemotion|animatetransform|set|discard)\b[^>]*>/gi, '');
    s = s.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    s = s.replace(/(href|src|action|formaction|xlink:href)\s*=\s*("|')?\s*(javascript|vbscript|data)\s*:[^"'>\s]*/gi, '$1="#"');
    return s;
  }
  function mount(payload){
    if(!payload) return false;
    /* 이벤트·캐시 모두 { edu:{...}, wifi:{...} } 모양입니다 — edu 만 꺼내 씁니다 */
    var d = payload.edu || payload;
    if(!d || (!d.basic && !d.reset && !d.log && !d.debug && !d.charge)) return false;
    if(!eduReady){
      if(basicPanel && d.basic && basicPanel.getAttribute('data-v133') !== '1'){
        /* #eduBasic 안에는 빈 결과 안내(#eduEmpty)가 함께 있어, 본문은 맨 앞에 넣습니다 */
        basicPanel.insertAdjacentHTML('afterbegin', safeHtml(d.basic));   /* v2212 — 같은 정화를 거칩니다 */
        basicPanel.setAttribute('data-v133', '1');
      }
      fill(rsListEl, d.reset);
      fill(lgListEl, d.log);
      fill(dbListEl, d.debug);
      fill(chgListEl, d.charge);
      eduReady = true;
      rescan();
      try{ if(window.__gsEduReset) window.__gsEduReset(); }catch(e){}
      setTab(tab);
    }
    lockHide();
    return true;
  }
  document.addEventListener('sangteol:protected', function(e){
    if(mount(e.detail)) return;
    var h = lockHint();
    lockShow(h[0], h[1]);
  });
  if(lockRetryEl) lockRetryEl.addEventListener('click', function(){
    if(window.Protected){ try{ window.Protected.refresh(); }catch(e){} }
  });
  if(!mount(window.Protected && window.Protected.data)){
    var h0 = lockHint();
    lockShow(h0[0], h0[1]);
  }

  /* 그림 크게 보기 — 벡터(도해)를 그대로 복제해 확대합니다 */
  var lb = document.getElementById('eduLb');
  var stage = document.getElementById('eduLbStage');
  var cap = document.getElementById('eduLbCap');
  function closeLb(){ lb.hidden = true; stage.innerHTML = ''; cap.textContent = ''; }
  page.addEventListener('click', function(e){
    var fig = e.target.closest && e.target.closest('.edu-fig');
    if(!fig) return;
    var svg = fig.querySelector('svg');
    if(!svg) return;
    stage.innerHTML = '';
    stage.appendChild(svg.cloneNode(true));
    var c = fig.querySelector('figcaption');
    cap.textContent = c ? c.textContent : (fig.getAttribute('data-zoom') || '');
    lb.hidden = false;
    try { if(navigator.vibrate) navigator.vibrate(6); } catch(err){}
  });
  document.getElementById('eduLbX').addEventListener('click', closeLb);
  lb.addEventListener('click', function(e){ if(e.target === lb) closeLb(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !lb.hidden) closeLb(); });
})();

