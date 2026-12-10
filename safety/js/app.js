/* 안전수첩 — 화면 동작 (탭 · 홈 지표 · 안전 119 · 위험성평가 · 10초 점검 · 물질 · 통합검색) */
(function(){
  'use strict';

  var S = window.SAFETY || {};
  var TBM = S.tbm || [];
  var EM  = S.emergency || [];
  var MS  = S.msds || [];
  var PR  = S.processes || [];

  function $(id){ return document.getElementById(id); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function pad(n){ return ('0' + n).slice(-2); }
  function dateKey(d){ d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function koDate(d){
    d = d || new Date();
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' +
      ['일','월','화','수','목','금','토'][d.getDay()] + '요일';
  }
  function dotDate(d){ d = d || new Date(); return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }
  function shortDate(d){ d = d || new Date(); return (d.getMonth() + 1) + '.' + d.getDate(); }

  var LS_TBM = 'safetyTbm';
  var LS_LOG = 'safetyLog';

  /* ══════════ 저장소 ══════════ */
  function readTbm(){
    try{
      var o = JSON.parse(localStorage.getItem(LS_TBM) || '{}');
      return (o && typeof o === 'object') ? o : {};
    }catch(e){ return {}; }
  }
  function writeTbm(o){ try{ localStorage.setItem(LS_TBM, JSON.stringify(o)); }catch(e){} }
  function entryOf(k){ var o = readTbm(); var e = o[k]; return (e && typeof e === 'object') ? e : null; }
  function itemsOf(k){ var e = entryOf(k); return (e && Array.isArray(e.items)) ? e.items : []; }
  function isFull(k){ return itemsOf(k).length >= TBM.length && TBM.length > 0; }
  function setTodayItems(arr){
    var o = readTbm(); var k = dateKey();
    var e = (o[k] && typeof o[k] === 'object') ? o[k] : {};
    e.items = arr; e.at = new Date().toISOString();
    o[k] = e;
    writeTbm(o);
  }
  function setTodayMemo(v){
    var o = readTbm(); var k = dateKey();
    var e = (o[k] && typeof o[k] === 'object') ? o[k] : { items: [] };
    e.memo = v; e.at = new Date().toISOString();
    o[k] = e;
    writeTbm(o);
  }

  function readLog(){
    try{ var a = JSON.parse(localStorage.getItem(LS_LOG) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; }
  }
  function hash(s){
    var h = 5381, i;
    for(i = 0; i < s.length; i++){ h = ((h << 5) + h + s.charCodeAt(i)) | 0; }
    return 'h' + (h >>> 0).toString(36);
  }
  function addLog(type, title, text){
    var a = readLog();
    var h = hash(type + '|' + title + '|' + text);
    var i;
    for(i = 0; i < a.length; i++){ if(a[i] && a[i].h === h) return false; }
    a.unshift({ t: type, n: title, h: h, at: new Date().toISOString(), d: dateKey() });
    if(a.length > 300) a.length = 300;
    try{ localStorage.setItem(LS_LOG, JSON.stringify(a)); }catch(e){}
    renderKpi();
    return true;
  }

  /* ══════════ 토스트 · 복사 ══════════ */
  var toastTimer = null;
  function toast(msg){
    var t = $('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.classList.remove('on'); }, 1900);
  }
  function copyText(text, okMsg){
    function done(){ toast(okMsg || '복사되었습니다'); }
    function fallback(){
      try{
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if(ok) done(); else toast('복사하지 못했습니다 · 길게 눌러 선택해 주세요');
      }catch(e){ toast('복사하지 못했습니다 · 길게 눌러 선택해 주세요'); }
    }
    if(navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext){
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  /* ══════════ 탭 ══════════ */
  var TABS = ['home','em','risk','tbm','msds','health'];
  var curTab = 'home';
  function setTab(name){
    if(TABS.indexOf(name) < 0) name = 'home';
    curTab = name;
    var i;
    for(i = 0; i < TABS.length; i++){
      var t = TABS[i];
      var pane = $('pane-' + t);
      var btns = document.querySelectorAll('.tab[data-tab="' + t + '"]');
      var on = (t === name);
      if(pane) pane.hidden = !on;
      Array.prototype.forEach.call(btns, function(b){
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    if(name === 'home') renderKpi();
    if(name === 'tbm') renderTbm();
    if(name === 'health') renderHealth();
    return false;
  }
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function(b){
    b.addEventListener('click', function(){ setTab(b.getAttribute('data-tab')); });
  });

  /* ══════════ 홈 · KPI ══════════ */
  var RING_C = 2 * Math.PI * 35;

  function streakDays(){
    var d = new Date();
    var n = 0;
    if(!isFull(dateKey(d))) d.setDate(d.getDate() - 1);
    var guard = 0;
    while(isFull(dateKey(d)) && guard < 400){ n++; d.setDate(d.getDate() - 1); guard++; }
    return n;
  }

  function renderKpi(){
    var k = dateKey();
    var items = itemsOf(k);
    var done = items.length;
    var total = TBM.length || 5;
    var pct = total ? Math.round(done / total * 100) : 0;

    var hd = $('homeDate');
    if(hd) hd.textContent = koDate(new Date());
    var kd = $('kpiDate');
    if(kd) kd.textContent = dotDate(new Date()) + ' (' + ['일','월','화','수','목','금','토'][new Date().getDay()] + ')';

    var ring = $('kpiRing');
    if(ring){
      ring.setAttribute('stroke-dasharray', RING_C.toFixed(2));
      ring.setAttribute('stroke-dashoffset', (RING_C * (1 - pct / 100)).toFixed(2));
    }
    var pctEl = $('kpiPct');
    if(pctEl) pctEl.innerHTML = pct + '<small>%</small>';
    var fracEl = $('kpiFrac');
    if(fracEl) fracEl.textContent = done + ' / ' + total;

    var st = $('kpiStreak');
    if(st) st.innerHTML = streakDays() + '<em>일</em>';
    var rp = $('kpiReports');
    if(rp) rp.innerHTML = readLog().length + '<em>건</em>';
    var dc = $('kpiHealth');
    if(dc) dc.innerHTML = hRoutineDone() + '<em>/' + (S.health ? S.health.routine.length : 4) + '</em>';

    /* 홈 점검 카드 */
    var hb = $('homeTbmBadge');
    if(hb) hb.textContent = done + '/' + total;
    var hn = $('homeTbmNum');
    if(hn) hn.innerHTML = done + '<small>/' + total + '</small>';
    var hbar = $('homeTbmBar');
    if(hbar){
      hbar.style.width = pct + '%';
      hbar.classList.toggle('done', done >= total);
    }
    renderWeek($('homeWeek'), 7);
  }

  function renderWeek(box, n){
    if(!box) return;
    qsaRemove(box);
    var today = new Date();
    var arr = [];
    var i, d;
    for(i = n - 1; i >= 0; i--){
      d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      arr.push(d);
    }
    for(i = 0; i < arr.length; i++){
      d = arr[i];
      var k = dateKey(d);
      var it = itemsOf(k);
      var cls = 'wd';
      if(k === dateKey(today)) cls += ' today';
      if(it.length >= TBM.length && TBM.length) cls += ' full';
      else if(it.length > 0) cls += ' part';
      var w = el('div', cls);
      w.innerHTML = '<span>' + ['일','월','화','수','목','금','토'][d.getDay()] + '</span><i></i>';
      box.appendChild(w);
    }
  }
  function qsaRemove(box){ while(box.firstChild) box.removeChild(box.firstChild); }

  /* ══════════ 01 현장 안전 119 ══════════ */
  function renderEmergency(){
    var box = $('emList');
    if(!box) return;
    var groups = S.groups || [];
    var html = '';
    groups.forEach(function(g){
      var list = EM.filter(function(e){ return e.group === g.id; });
      if(!list.length) return;
      html += '<div class="em-group"><div class="em-group-h"><b>' + g.icon + ' ' + esc(g.name) + '</b><span class="gl"></span><span class="badge gray">' + list.length + '</span></div>';
      list.forEach(function(e){
        html += '<div class="card em-card" id="card-' + e.id + '">'
          + '<button class="em-sum" type="button" aria-expanded="false" data-em="' + e.id + '">'
          +   '<span class="es-i' + (e.hot ? ' hot' : '') + '" aria-hidden="true">' + e.icon + '</span>'
          +   '<span class="es-t"><b>' + esc(e.title) + '</b><span>' + esc(e.signal) + '</span></span>'
          +   '<span class="es-x" aria-hidden="true">▾</span>'
          + '</button>'
          + '<div class="em-body">'
          +   '<p class="lbl">✅ 해야 할 것 (순서대로)</p>'
          +   '<ol class="steps">' + e.todo.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>'
          +   '<p class="lbl stop">🚫 절대 금지</p>'
          +   '<ul class="stops">' + e.dont.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'
          +   (e.note ? '<p class="em-note">' + esc(e.note) + '</p>' : '')
          + '</div></div>';
      });
      html += '</div>';
    });
    box.innerHTML = html;
    Array.prototype.forEach.call(box.querySelectorAll('.em-sum'), function(b){
      b.addEventListener('click', function(){
        var card = b.parentNode;
        var open = card.classList.toggle('open');
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  }

  var hitTimer = null;
  function flash(node){
    if(!node) return;
    node.classList.add('hit');
    clearTimeout(hitTimer);
    hitTimer = setTimeout(function(){ node.classList.remove('hit'); }, 1800);
  }
  function openEmergency(id){
    setTab('em');
    var card = $('card-' + id);
    if(!card) return;
    Array.prototype.forEach.call(document.querySelectorAll('.em-card.open'), function(c){ c.classList.remove('open'); });
    card.classList.add('open');
    var sum = card.querySelector('.em-sum');
    if(sum) sum.setAttribute('aria-expanded', 'true');
    try{ card.scrollIntoView({ block:'center', behavior:'smooth' }); }catch(e){ card.scrollIntoView(); }
    flash(card);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-em]'), function(b){
    if(b.classList.contains('em-sum')) return;
    b.addEventListener('click', function(){ openEmergency(b.getAttribute('data-em')); });
  });

  /* ══════════ 02 위험성평가 ══════════ */
  var PDESC = {
    bat: '충전 잔량과 손상 상태에 따라 발화 위험이 큰 공정',
    heat: '고온의 열원과 인화물이 함께 있는 공정',
    glass: '날카로운 파편이 발생하는 공정',
    elec: '전원과 배선을 다루는 공정',
    load: '중량물과 적재물을 다루는 공정',
    chem: '인화성 · 자극성 물질을 사용하는 공정'
  };

  var selProc = (PR[0] && PR[0].id) || '';
  var selHaz = {};   /* processId -> { hazardId: true } */

  function procById(id){
    var i;
    for(i = 0; i < PR.length; i++){ if(PR[i].id === id) return PR[i]; }
    return null;
  }
  function selectedList(){
    var p = procById(selProc);
    if(!p) return [];
    var m = selHaz[selProc] || {};
    return p.hazards.filter(function(h){ return !!m[h.id]; });
  }
  function renderProcessSelect(){
    var sel = $('riskProcess');
    if(!sel) return;
    sel.innerHTML = PR.map(function(p){ return '<option value="' + p.id + '">' + p.icon + ' ' + esc(p.name) + '</option>'; }).join('');
    sel.value = selProc;
  }
  function renderFactors(){
    var box = $('riskFacs');
    if(!box) return;
    var p = procById(selProc);
    if(!p){ box.innerHTML = ''; return; }
    var m = selHaz[selProc] || {};
    box.innerHTML = p.hazards.map(function(h){
      var on = !!m[h.id];
      return '<button class="fac' + (on ? ' on' : '') + '" type="button" data-hz="' + h.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">'
        + '<span class="fc" aria-hidden="true">' + (on ? '✓' : '') + '</span>'
        + '<span>' + esc(h.name) + '<span style="display:block;margin-top:2px;font-size:9.5px;font-weight:800;color:#6B7C8F">' + esc(h.type) + ' · 위험도 ' + h.level + '</span></span>'
        + '</button>';
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('.fac'), function(b){
      b.addEventListener('click', function(){
        var id = b.getAttribute('data-hz');
        var map = selHaz[selProc] || (selHaz[selProc] = {});
        if(map[id]) delete map[id]; else map[id] = true;
        renderFactors();
        updateRiskCount();
      });
    });
    updateRiskCount();
  }
  function updateRiskCount(){
    var n = selectedList().length;
    var c = $('riskCount');
    if(c) c.textContent = n + '개 선택';
  }

  function gradeOf(list){
    var i, g = '하';
    for(i = 0; i < list.length; i++){
      if(list[i].level === '상') return '상';
      if(list[i].level === '중') g = '중';
    }
    return g;
  }

  function buildRiskText(){
    var p = procById(selProc);
    if(!p) return '';
    var list = selectedList();
    if(!list.length) return '';
    var place = ($('riskPlace') && $('riskPlace').value.trim()) || '상록센터 수리 작업대';
    var author = ($('riskAuthor') && $('riskAuthor').value.trim()) || '';
    var grade = gradeOf(list);
    var high = list.filter(function(h){ return h.level === '상'; }).length;
    var types = [];
    list.forEach(function(h){
      h.type.split(' · ').forEach(function(t){
        t = t.trim();
        if(t && types.indexOf(t) < 0) types.push(t);
      });
    });

    var L = [];
    L.push('위험성평가 · 개선활동 보고서');
    L.push('━━━━━━━━━━━━━━━━━━━━━━');
    L.push('');
    L.push('■ 평가 개요');
    L.push(' · 대상 공정 : ' + p.name);
    L.push(' · 작업 장소 : ' + place);
    L.push(' · 평가 일자 : ' + dotDate(new Date()) + '.');
    L.push(' · 작 성 자 : ' + (author || '-'));
    L.push(' · 위험도 : ' + grade + '  (고위험 ' + high + '건 / 전체 ' + list.length + '건)');
    L.push('');
    L.push('■ 현황');
    L.push('  ' + place + '에서 이루어지는 「' + p.name + '」 공정은 ' + (PDESC[p.id] || '반복 작업이 이루어지는 공정') + '으로, 작업 특성상 ' + types.join(' · ') + ' 위험이 상존한다. 현장을 확인한 결과 아래와 같이 ' + list.length + '건의 위험요인이 확인되었다.');
    L.push('');
    L.push('■ 위험요인');
    list.forEach(function(h, i){
      L.push('  ' + (i + 1) + '. ' + h.name + '  [' + h.type + ' / 위험도 ' + h.level + ']');
      L.push('     - ' + h.risk + '.');
    });
    L.push('');
    L.push('■ 개선대책');
    list.forEach(function(h, i){
      L.push('  ' + (i + 1) + '. ' + h.name);
      L.push('     - ' + h.action);
    });
    L.push('');
    L.push('■ 기대효과');
    L.push('  - 위험요인을 사전에 파악하고 제거하여 현장 사고 발생 가능성을 낮춘다.');
    if(types.join(' ').indexOf('화재') >= 0) L.push('  - 배터리 발화 · 인화로 인한 화재 확산 위험을 줄인다.');
    if(types.join(' ').indexOf('감전') >= 0) L.push('  - 감전과 정전기로 인한 인체 사고 및 부품 손상을 예방한다.');
    if(types.join(' ').indexOf('베임') >= 0 || types.join(' ').indexOf('안구') >= 0) L.push('  - 유리 파편에 의한 절상 · 안구 손상 위험을 낮춘다.');
    if(types.join(' ').indexOf('화상') >= 0) L.push('  - 열원 접촉과 약품 접촉에 의한 화상을 예방한다.');
    L.push('  - 작업자가 스스로 위험을 인지하고 대응하는 안전 문화를 정착시킨다.');
    L.push('  - 개선활동 이력을 남겨 유사 · 반복 재해를 예방한다.');
    L.push('');
    L.push('━━━━━━━━━━━━━━━━━━━━━━');
    L.push(' ' + dotDate(new Date()) + '.        작성자 : ' + (author || '________________') + '   (서명)');
    return L.join('\n');
  }

  function showOut(title, name, text, meta){
    var box = $('outBox'), empty = $('outEmpty');
    if(empty) empty.hidden = true;
    if(box) box.hidden = false;
    var ta = $('outText');
    if(ta){ ta.value = text; ta.classList.remove('edited'); }
    var t = $('outTitle'); if(t) t.textContent = title;
    var n = $('outName'); if(n) n.textContent = name || '현장 문구';
    var m = $('outMeta'); if(m) m.textContent = meta || '완성';
    var oc = $('outCard');
    if(oc){ try{ oc.scrollIntoView({ block:'start', behavior:'smooth' }); }catch(e){} }
  }

  function makeRisk(){
    var list = selectedList();
    if(!list.length){
      toast('위험요인을 1개 이상 골라 주세요');
      flash($('riskFacs'));
      return;
    }
    var text = buildRiskText();
    var p = procById(selProc);
    var g = gradeOf(list);
    showOut('위험성평가 보고서', '위험성평가 · 개선활동 보고서', text, g + ' · ' + list.length + '건');
    addLog('risk', p ? p.name : '위험성평가', text);
    toast('보고서가 완성되었습니다 · 복사해서 붙여넣으세요');
  }

  /* 아차사고 */
  function fillNearCauses(){
    var sel = $('nearCause');
    if(!sel) return;
    var cs = S.nearCauses || [];
    sel.innerHTML = cs.map(function(c){ return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('');
  }
  function nearActionFor(id){
    var cs = S.nearCauses || [], i;
    for(i = 0; i < cs.length; i++){ if(cs[i].id === id) return cs[i].action; }
    return '';
  }
  function buildNearText(){
    var when = ($('nearDate') && $('nearDate').value) || dateKey();
    var place = ($('nearPlace') && $('nearPlace').value.trim()) || '상록센터 수리 작업대';
    var what = ($('nearWhat') && $('nearWhat').value.trim()) || '';
    var causeSel = $('nearCause');
    var causeId = causeSel ? causeSel.value : '';
    var causeName = '';
    (S.nearCauses || []).forEach(function(c){ if(c.id === causeId) causeName = c.name; });
    var action = ($('nearAction') && $('nearAction').value.trim()) || nearActionFor(causeId);
    var d = new Date(when + 'T00:00:00');
    var L = [];
    L.push('아차사고 기록 · 재발방지 대책');
    L.push('━━━━━━━━━━━━━━━━━━━━━━');
    L.push('');
    L.push('■ 발생 개요');
    L.push(' · 일시 : ' + (isNaN(d.getTime()) ? when : d.getFullYear() + '. ' + pad(d.getMonth() + 1) + '. ' + pad(d.getDate()) + '.'));
    L.push(' · 장소 : ' + place);
    L.push(' · 구분 : 아차사고(인적 · 물적 피해 없음)');
    L.push('');
    L.push('■ 상황');
    L.push('  ' + (what || '(상황을 입력해 주세요)'));
    L.push('');
    L.push('■ 원인 (추정)');
    L.push('  - ' + (causeName || '기타'));
    L.push('');
    L.push('■ 재발방지 대책');
    L.push('  1. ' + (action || '(대책을 입력해 주세요)'));
    L.push('  2. 위험요인을 10초 안전점검 항목에 반영해 작업 전에 확인한다.');
    L.push('  3. 같은 상황이 반복되지 않도록 작업자에게 공유하고 2주간 재확인한다.');
    L.push('');
    L.push('■ 공유 · 확인');
    L.push('  - 작업 전 TBM에서 사례를 공유하고, 개선 조치 이행 여부를 확인한다.');
    L.push('');
    L.push('━━━━━━━━━━━━━━━━━━━━━━');
    L.push(' ' + dotDate(new Date()) + '.        작성자 : ________________   (서명)');
    return L.join('\n');
  }
  function makeNear(){
    var what = ($('nearWhat') && $('nearWhat').value.trim()) || '';
    if(!what){ toast('어떤 상황이었는지 먼저 적어 주세요'); if($('nearWhat')) $('nearWhat').focus(); return; }
    var text = buildNearText();
    var place = ($('nearPlace') && $('nearPlace').value.trim()) || '아차사고';
    showOut('아차사고 기록', '아차사고 · 재발방지 대책', text, '기록 완료');
    addLog('near', place, text);
    toast('아차사고 기록이 완성되었습니다');
  }

  function setMode(mode){
    var isRisk = (mode !== 'near');
    var rf = $('riskForm'), nf = $('nearForm');
    if(rf) rf.hidden = !isRisk;
    if(nf) nf.hidden = isRisk;
    Array.prototype.forEach.call(document.querySelectorAll('.seg button'), function(b){
      var on = (b.getAttribute('data-mode') === (isRisk ? 'risk' : 'near'));
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var rc = $('riskCount');
    if(rc) rc.textContent = isRisk ? (selectedList().length + '개 선택') : '아차사고';
    if(!isRisk && $('nearDate') && !$('nearDate').value) $('nearDate').value = dateKey();
    clearOut();
  }
  function clearOut(){
    var box = $('outBox'), empty = $('outEmpty');
    if(box) box.hidden = true;
    if(empty) empty.hidden = false;
    var ta = $('outText'); if(ta) ta.value = '';
    var m = $('outMeta'); if(m) m.textContent = '대기';
    var t = $('outTitle'); if(t) t.textContent = '보고서';
  }

  /* ══════════ 03 10초 안전점검 ══════════ */
  function renderTbm(){
    var k = dateKey();
    var items = itemsOf(k);
    var total = TBM.length;
    var done = items.length;
    var pct = total ? Math.round(done / total * 100) : 0;

    var dt = $('tbmDateTx');
    if(dt) dt.textContent = koDate(new Date());

    var list = $('tbmList');
    if(list){
      list.innerHTML = TBM.map(function(t, i){
        var on = items.indexOf(t.id) >= 0;
        return '<li><button class="tbm-it' + (on ? ' on' : '') + '" type="button" data-tbm="' + t.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">'
          + '<span class="cb" aria-hidden="true">' + (on ? '✓' : '') + '</span>'
          + '<span class="tt">' + esc(t.title) + '</span>'
          + '<span class="tn">' + (i + 1) + '</span>'
          + '</button></li>';
      }).join('');
      Array.prototype.forEach.call(list.querySelectorAll('.tbm-it'), function(b){
        b.addEventListener('click', function(){
          var id = b.getAttribute('data-tbm');
          var arr = itemsOf(dateKey());
          var i = arr.indexOf(id);
          if(i >= 0) arr.splice(i, 1); else arr.push(id);
          setTodayItems(arr);
          renderTbm();
          renderKpi();
          if(arr.length >= TBM.length) toast('오늘의 안전점검 완료 · ' + TBM.length + '/' + TBM.length);
        });
      });
    }
    var b1 = $('tbmBadge'); if(b1) b1.textContent = done + '/' + total;
    var n1 = $('tbmNum'); if(n1) n1.innerHTML = done + '<small>/' + total + '</small>';
    var bar = $('tbmBar');
    if(bar){ bar.style.width = pct + '%'; bar.classList.toggle('done', done >= total); }

    var memo = $('tbmMemo');
    var e = entryOf(k);
    if(memo && document.activeElement !== memo) memo.value = (e && e.memo) ? e.memo : '';

    renderHist();
    var st = streakDays();
    var sx = $('tbmStreakTx');
    if(sx) sx.textContent = st > 0 ? ('연속 ' + st + '일 안전점검을 이어가고 있습니다.') : '오늘 점검을 완료하면 연속 기록이 시작됩니다.';
  }

  function renderHist(){
    var box = $('tbmHist');
    if(!box) return;
    qsaRemove(box);
    var today = new Date();
    var i, d;
    for(i = 6; i >= 0; i--){
      d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      var k = dateKey(d);
      var it = itemsOf(k);
      var full = it.length >= TBM.length && TBM.length > 0;
      var h = el('div', 'hd ' + (full ? 'full' : (it.length ? '' : 'none')));
      h.innerHTML = '<b>' + shortDate(d) + '</b><i>' + (full ? '✓' : (it.length ? it.length + '/' + TBM.length : '–')) + '</i>';
      box.appendChild(h);
    }
  }

  function tbmSummaryText(){
    var k = dateKey();
    var items = itemsOf(k);
    var total = TBM.length;
    var e = entryOf(k);
    var L = [];
    L.push('[안전수첩] 오늘의 10초 안전점검 (TBM)');
    L.push(dotDate(new Date()) + '. (' + ['일','월','화','수','목','금','토'][new Date().getDay()] + ')');
    L.push('진행 ' + items.length + '/' + total + ' (' + (total ? Math.round(items.length / total * 100) : 0) + '%)');
    L.push('');
    TBM.forEach(function(t, i){
      L.push((items.indexOf(t.id) >= 0 ? '✓ ' : '□ ') + (i + 1) + '. ' + t.title);
    });
    if(e && e.memo){ L.push(''); L.push('특이사항: ' + e.memo); }
    L.push('');
    L.push('연속 점검 ' + streakDays() + '일 · 상록센터');
    return L.join('\n');
  }

  /* ══════════ 04 물질 · 보관 ══════════ */
  function renderMsds(filter){
    var box = $('msList');
    if(!box) return;
    var q = String(filter || '').trim().toLowerCase();
    var html = '';
    MS.forEach(function(m){
      var hay = (m.name + ' ' + m.alias + ' ' + m.tags.join(' ') + ' ' + m.sections.map(function(s){ return s.k + ' ' + s.items.join(' '); }).join(' ')).toLowerCase();
      var hide = q && hay.indexOf(q) < 0;
      html += '<div class="card ms-card' + (hide ? ' ms-hidden' : '') + '" id="ms-' + m.id + '">'
        + '<div class="ms-h">'
        +   '<span class="ms-i" aria-hidden="true">' + m.icon + '</span>'
        +   '<div class="ms-t"><b>' + esc(m.name) + '</b><span class="ms-alias">' + esc(m.alias) + '</span>'
        +     '<div class="ms-tags">' + m.tags.map(function(t){ return '<span class="badge warn">' + esc(t) + '</span>'; }).join('') + '</div>'
        +   '</div>'
        + '</div>';
      m.sections.forEach(function(s){
        var stop = /금지|주의|위험|응급/.test(s.k);
        html += '<div class="ms-sec' + (stop ? ' stop' : '') + '"><h4>' + esc(s.k) + '</h4><ul>'
          + s.items.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
      });
      html += '</div>';
    });
    box.innerHTML = html;
  }

  /* ══════════ 통합검색 ══════════ */
  var IDX = null;
  function buildIndex(){
    if(IDX) return IDX;
    var a = [];
    EM.forEach(function(e){
      a.push({
        tab:'em', key:'em', badge:'01 안전 119', title:e.title, sub:e.signal, id:e.id,
        hay:(e.title + ' ' + e.signal + ' ' + e.todo.join(' ') + ' ' + e.dont.join(' ') + ' ' + e.note).toLowerCase()
      });
    });
    TBM.forEach(function(t){
      a.push({ tab:'tbm', key:'tbm', badge:'03 10초 점검', title:t.title, sub:t.hint, id:t.id,
        hay:(t.title + ' ' + t.hint).toLowerCase() });
    });
    MS.forEach(function(m){
      a.push({ tab:'msds', key:'msds', badge:'04 물질 보관', title:m.name, sub:m.alias, id:m.id,
        hay:(m.name + ' ' + m.alias + ' ' + m.tags.join(' ') + ' ' + m.sections.map(function(s){ return s.k + ' ' + s.items.join(' '); }).join(' ')).toLowerCase() });
    });
    PR.forEach(function(p){
      p.hazards.forEach(function(h){
        a.push({ tab:'risk', key:'risk', badge:'02 위험성평가', title:h.name, sub:p.name + ' · ' + h.type + ' · 위험도 ' + h.level,
          id:p.id, hz:h.id, hay:(p.name + ' ' + h.name + ' ' + h.type + ' ' + h.risk + ' ' + h.action).toLowerCase() });
      });
    });
    IDX = a;
    return a;
  }
  function search(q){
    var idx = buildIndex();
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if(!words.length) return [];
    var out = [];
    idx.forEach(function(it){
      var ok = true, i;
      for(i = 0; i < words.length; i++){ if(it.hay.indexOf(words[i]) < 0){ ok = false; break; } }
      if(!ok) return;
      var score = 0;
      if(it.title.toLowerCase().indexOf(words[0]) >= 0) score += 10;
      score += (it.hay.indexOf(words[0]) < 40) ? 3 : 0;
      out.push({ it:it, s:score });
    });
    out.sort(function(a, b){ return b.s - a.s; });
    return out.map(function(o){ return o.it; });
  }
  function mark(s, words){
    var out = esc(s);
    words.forEach(function(w){
      if(!w) return;
      try{
        var re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
        out = out.replace(re, '<mark>$1</mark>');
      }catch(e){}
    });
    return out;
  }

  var sOpen = false;
  function openSearch(){
    var m = $('sModal');
    if(!m) return;
    m.hidden = false;
    sOpen = true;
    var inp = $('sInput');
    if(inp){ inp.value = ''; setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 30); }
    renderSearch('');
    var body = $('sBody');
    if(body) body.scrollTop = 0;
  }
  function closeSearch(){
    var m = $('sModal');
    if(m) m.hidden = true;
    sOpen = false;
  }
  function renderSearch(q){
    var body = $('sBody');
    if(!body) return;
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if(!q.trim()){
      body.innerHTML = '<p class="s-hint"><b>수칙 · 점검 · 물질 · 위험요인</b>을 한 번에 찾습니다.<br>예: 알코올, 팽창, 화상, 감전, 눈, 유리</p>';
      return;
    }
    var res = search(q);
    if(!res.length){
      body.innerHTML = '<p class="s-empty">‘' + esc(q) + '’에 맞는 자료가 없습니다.<br>다른 낱말로 찾아보세요.</p>';
      return;
    }
    var groups = {};
    res.forEach(function(it){ (groups[it.badge] = groups[it.badge] || []).push(it); });
    var html = '';
    Object.keys(groups).forEach(function(g){
      html += '<div class="s-group">' + esc(g) + '</div>';
      groups[g].slice(0, 8).forEach(function(it){
        html += '<button class="s-res" type="button" data-tab="' + it.tab + '" data-id="' + it.id + '" data-hz="' + (it.hz || '') + '">'
          + '<span class="sr-b badge navy">' + esc(it.badge.slice(0, 2)) + '</span>'
          + '<span class="sr-t"><b>' + mark(it.title, words) + '</b><span>' + mark(it.sub, words) + '</span></span>'
          + '</button>';
      });
    });
    body.innerHTML = html;
    Array.prototype.forEach.call(body.querySelectorAll('.s-res'), function(b){
      b.addEventListener('click', function(){
        var tab = b.getAttribute('data-tab');
        var id = b.getAttribute('data-id');
        var hz = b.getAttribute('data-hz');
        closeSearch();
        if(tab === 'em') openEmergency(id);
        else if(tab === 'msds'){
          setTab('msds');
          var c = $('ms-' + id);
          if(c){ try{ c.scrollIntoView({ block:'start', behavior:'smooth' }); }catch(e){ c.scrollIntoView(); } flash(c); }
        } else if(tab === 'tbm'){
          setTab('tbm');
          var t = $('pane-tbm');
          if(t) t.scrollTop = 0;
          flash($('tbmList'));
        } else if(tab === 'risk'){
          setTab('risk');
          setMode('risk');
          selProc = id;
          var ps = $('riskProcess'); if(ps) ps.value = id;
          renderProcessSelect();
          if(hz){ selHaz[id] = selHaz[id] || {}; selHaz[id][hz] = true; }
          renderFactors();
          setTimeout(makeRisk, 120);
        }
      });
    });
  }

  /* ══════════ 수정한 보고서 복사 · 인쇄는 새 작성으로 세지 않습니다 (중복 집계 방지) ══════════ */

  /* ══════════ 05 내 건강 (어떠케어) ══════════
     · 모든 기록은 이 기기 localStorage 에만 저장합니다. 서버로 보내지 않습니다. */
  var LS_H  = 'safetyHealth';
  var LS_HR = 'safetyHealthRoutine';
  var HM = (S.health && S.health.metrics) || [];
  var HRT = (S.health && S.health.routine) || [];

  function readH(){
    try{ var o = JSON.parse(localStorage.getItem(LS_H) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; }
  }
  function saveH(o){ try{ localStorage.setItem(LS_H, JSON.stringify(o)); }catch(e){} }
  function hData(){ var o = readH(); return { sex: o.sex === 'f' ? 'f' : 'm', v: (o.v && typeof o.v === 'object') ? o.v : {} }; }
  function hSetValue(id, val){
    var o = readH();
    o.sex = o.sex === 'f' ? 'f' : 'm';
    o.v = (o.v && typeof o.v === 'object') ? o.v : {};
    if(val === '' || val == null) delete o.v[id]; else o.v[id] = val;
    o.at = new Date().toISOString();
    saveH(o);
  }
  function hSetSex(s){ var o = readH(); o.sex = (s === 'f') ? 'f' : 'm'; saveH(o); }

  function readHR(){ try{ var o = JSON.parse(localStorage.getItem(LS_HR) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
  function hRItems(k){ var o = readHR(); var a = o[k]; return Array.isArray(a) ? a : []; }
  function hRSet(k, arr){ var o = readHR(); o[k] = arr; try{ localStorage.setItem(LS_HR, JSON.stringify(o)); }catch(e){} }
  function hRoutineDone(){ return hRItems(dateKey()).length; }
  function hRoutineFull(k){ return hRItems(k).length >= HRT.length && HRT.length > 0; }
  function healthStreak(){
    var d = new Date(), n = 0;
    if(!hRoutineFull(dateKey(d))) d.setDate(d.getDate() - 1);
    var guard = 0;
    while(hRoutineFull(dateKey(d)) && guard < 400){ n++; d.setDate(d.getDate() - 1); guard++; }
    return n;
  }

  function hJudge(m, raw, sex){
    var v = parseFloat(raw);
    if(!isFinite(v)) return null;
    var r = m.judge(v, sex) || { lv:'정상', tag:'정상' };
    return { v:v, lv:r.lv, tag:r.tag, tip:(m.tip && m.tip[r.lv]) || '' };
  }
  function hAll(){
    var d = hData(), out = [];
    HM.forEach(function(m){
      var raw = d.v[m.id];
      if(raw == null || raw === '') return;
      var r = hJudge(m, raw, d.sex);
      if(r) out.push({ m:m, r:r });
    });
    return out;
  }
  function displayVal(m, v){
    return (m.dec === 0) ? String(Math.round(v)) : v.toFixed(m.dec);
  }

  function renderHealthInputs(){
    var box = $('hlInputs');
    if(!box) return;
    var d = hData();
    box.innerHTML = HM.map(function(m){
      var raw = (d.v[m.id] != null) ? d.v[m.id] : '';
      return '<label class="hl-f"><span class="hl-l">' + esc(m.name) + ' <em>' + esc(m.unit) + '</em></span>'
        + '<input id="hlv-' + m.id + '" type="number" inputmode="decimal" step="' + m.step + '"'
        + ' placeholder="예: ' + m.ph + '" value="' + esc(raw) + '" aria-label="' + esc(m.name) + '"></label>';
    }).join('');
    HM.forEach(function(m){
      var inp = $('hlv-' + m.id);
      if(!inp) return;
      inp.addEventListener('input', function(){
        hSetValue(m.id, inp.value.trim());
        renderHealthResults();
        renderKpi();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.hl-sex button'), function(b){
      b.classList.toggle('on', b.getAttribute('data-sex') === d.sex);
      b.onclick = function(){
        hSetSex(b.getAttribute('data-sex'));
        Array.prototype.forEach.call(document.querySelectorAll('.hl-sex button'), function(x){ x.classList.toggle('on', x === b); });
        renderHealthResults();
      };
    });
  }

  function renderHealthResults(){
    var rows = hAll();
    var box = $('hlResults'), empty = $('hlEmpty'), sumEl = $('hlSummary');
    if(!box) return;
    if(!rows.length){
      box.hidden = true;
      if(empty) empty.hidden = false;
      if(sumEl) sumEl.textContent = '—';
      return;
    }
    if(empty) empty.hidden = true;
    box.hidden = false;

    var cnt = { '정상':0, '주의':0, '위험':0 };
    rows.forEach(function(o){ cnt[o.r.lv] = (cnt[o.r.lv] || 0) + 1; });

    var sumTx;
    if(cnt['위험'] > 0) sumTx = '<b>위험</b> 항목이 ' + cnt['위험'] + '개입니다. 의료기관 상담을 권장합니다.';
    else if(cnt['주의'] >= 2) sumTx = '<b>주의</b> 항목이 ' + cnt['주의'] + '개입니다. 생활 습관을 2주간 점검해 보세요.';
    else if(cnt['주의'] === 1) sumTx = '대체로 안정 범위입니다. <b>주의</b> 1건만 관리하면 좋습니다.';
    else sumTx = '모든 항목이 <b>정상</b> 범위입니다. 지금 습관을 유지하세요.';
    if(cnt['위험'] > 0) sumTx += ' 검진 결과와 함께 병원에 보여 주세요.';

    var badge = cnt['위험'] ? ['stop','위험 ' + cnt['위험']] : (cnt['주의'] ? ['warn','주의 ' + cnt['주의']] : ['ok','정상']);
    if(sumEl){
      sumEl.textContent = badge[1];
      sumEl.className = 'cver';
      sumEl.style.background = cnt['위험'] ? 'var(--danger-soft)' : (cnt['주의'] ? 'var(--warn-soft)' : 'var(--accent-soft)');
      sumEl.style.borderColor = cnt['위험'] ? 'var(--danger-line)' : (cnt['주의'] ? 'var(--warn-line)' : 'var(--accent-line)');
      sumEl.style.color = cnt['위험'] ? '#991B1B' : (cnt['주의'] ? '#92400E' : 'var(--accent-deep)');
    }

    box.innerHTML = '<p class="hsum">' + sumTx + '</p>' + rows.map(function(o){
      var m = o.m, r = o.r;
      var bc = r.lv === '위험' ? 'stop' : (r.lv === '주의' ? 'warn' : 'ok');
      return '<div class="hres"><div class="hr-h"><b>' + esc(m.name) + '</b>'
        + '<span class="hr-v">' + displayVal(m, r.v) + '</span><span class="hr-t">' + esc(m.unit) + '</span>'
        + '<span class="badge ' + bc + '">' + esc(r.tag) + '</span></div>'
        + '<p class="hr-tip">' + esc(r.tip) + '</p></div>';
    }).join('');

    renderKpi();
  }

  function renderHealthRoutine(){
    var list = $('hlList');
    if(!list) return;
    var k = dateKey();
    var items = hRItems(k);
    list.innerHTML = HRT.map(function(t, i){
      var on = items.indexOf(t.id) >= 0;
      return '<li><button class="tbm-it' + (on ? ' on' : '') + '" type="button" data-hr="' + t.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">'
        + '<span class="cb" aria-hidden="true">' + (on ? '✓' : '') + '</span>'
        + '<span class="tt">' + t.icon + ' ' + esc(t.title)
        + '<span style="display:block;margin-top:1px;font-size:9.5px;font-weight:800;color:#6B7C8F">' + esc(t.hint) + '</span></span>'
        + '<span class="tn">' + (i + 1) + '</span>'
        + '</button></li>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('.tbm-it'), function(b){
      b.addEventListener('click', function(){
        var id = b.getAttribute('data-hr');
        var arr = hRItems(dateKey());
        var i = arr.indexOf(id);
        if(i >= 0) arr.splice(i, 1); else arr.push(id);
        hRSet(dateKey(), arr);
        renderHealthRoutine();
        renderKpi();
        if(arr.length >= HRT.length) toast('오늘의 건강 루틴 완료 · ' + HRT.length + '/' + HRT.length);
      });
    });

    var done = items.length, total = HRT.length || 4;
    var pct = total ? Math.round(done / total * 100) : 0;
    var b1 = $('hlBadge'); if(b1) b1.textContent = done + '/' + total;
    var n1 = $('hlNum'); if(n1) n1.innerHTML = done + '<small>/' + total + '</small>';
    var bar = $('hlBar');
    if(bar){ bar.style.width = pct + '%'; bar.classList.toggle('done', done >= total); }

    var hist = $('hlHist');
    if(hist){
      qsaRemove(hist);
      var today = new Date(), d;
      for(var j = 6; j >= 0; j--){
        d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - j);
        var kk = dateKey(d);
        var it = hRItems(kk);
        var full = it.length >= HRT.length && HRT.length > 0;
        var h = el('div', 'hd ' + (full ? 'full' : (it.length ? '' : 'none')));
        h.innerHTML = '<b>' + shortDate(d) + '</b><i>' + (full ? '✓' : (it.length ? it.length + '/' + HRT.length : '–')) + '</i>';
        hist.appendChild(h);
      }
    }
    var st = healthStreak();
    var sx = $('hlStreak');
    if(sx) sx.textContent = st > 0 ? ('연속 ' + st + '일 건강 루틴을 이어가고 있습니다.') : '오늘 루틴을 완료하면 연속 기록이 시작됩니다.';
  }

  function renderHealth(){ renderHealthInputs(); renderHealthResults(); renderHealthRoutine(); }

  function healthSummaryText(){
    var rows = hAll();
    if(!rows.length) return '';
    var cnt = { '정상':0, '주의':0, '위험':0 };
    rows.forEach(function(o){ cnt[o.r.lv] = (cnt[o.r.lv] || 0) + 1; });
    var L = [];
    L.push('[안전수첩] 내 건강 요약');
    L.push(dotDate(new Date()) + '.');
    L.push('');
    rows.forEach(function(o){
      L.push(o.m.name + ' ' + displayVal(o.m, o.r.v) + ' ' + o.m.unit + ' · ' + o.r.lv + (o.r.tag && o.r.tag !== '정상' ? '(' + o.r.tag + ')' : ''));
    });
    L.push('');
    L.push('요약: 정상 ' + cnt['정상'] + ' · 주의 ' + cnt['주의'] + ' · 위험 ' + cnt['위험']);
    L.push('건강 루틴 오늘 ' + hRoutineDone() + '/' + (HRT.length || 4) + ' · 연속 ' + healthStreak() + '일');
    L.push('');
    L.push('※ 참고용 생활 관리 기록입니다. 의학적 진단이 아닙니다.');
    return L.join('\n');
  }

  /* ══════════ 초기화 ══════════ */
  function init(){
    /* 탭 */
    setTab('home');

    /* 홈 */
    renderKpi();
    renderWeek($('homeWeek'), 7);

    /* 01 */
    renderEmergency();

    /* 02 */
    renderProcessSelect();
    renderFactors();
    fillNearCauses();
    if($('riskProcess')){
      $('riskProcess').addEventListener('change', function(){
        selProc = $('riskProcess').value;
        renderFactors();
      });
    }
    if($('riskMake')) $('riskMake').addEventListener('click', makeRisk);
    if($('riskReset')) $('riskReset').addEventListener('click', function(){
      selHaz[selProc] = {};
      renderFactors();
      clearOut();
      toast('선택을 초기화했습니다');
    });
    if($('nearCause')) $('nearCause').addEventListener('change', function(){
      var a = $('nearAction');
      if(a) a.value = nearActionFor($('nearCause').value);
    });
    if($('nearMake')) $('nearMake').addEventListener('click', makeNear);
    Array.prototype.forEach.call(document.querySelectorAll('.seg button'), function(b){
      b.addEventListener('click', function(){ setMode(b.getAttribute('data-mode')); });
    });

    /* 결과 */
    if($('outCopy')) $('outCopy').addEventListener('click', function(){
      var ta = $('outText');
      var v = ta ? ta.value.trim() : '';
      if(!v){ toast('먼저 보고서를 만들어 주세요'); return; }
      copyText(v, '복사되었습니다 · 붙여넣기 하세요');
    });
    if($('outPrint')) $('outPrint').addEventListener('click', function(){
      var ta = $('outText');
      var v = ta ? ta.value.trim() : '';
      if(!v){ toast('먼저 보고서를 만들어 주세요'); return; }
      var pt = $('printText');
      if(pt) pt.textContent = v;
      try{ window.print(); }catch(e){ toast('인쇄 창을 열지 못했습니다'); }
    });
    if($('outClear')) $('outClear').addEventListener('click', function(){ clearOut(); });
    if($('outText')) $('outText').addEventListener('input', function(){ $('outText').classList.add('edited'); var oc = $('outBox'); if(oc) oc.classList.add('edited'); });

    /* 03 */
    renderTbm();
    if($('tbmMemo')) $('tbmMemo').addEventListener('input', function(){ setTodayMemo($('tbmMemo').value); });
    if($('tbmCopy')) $('tbmCopy').addEventListener('click', function(){ copyText(tbmSummaryText(), '점검 결과를 복사했습니다'); });
    if($('tbmCopyTop')) $('tbmCopyTop').addEventListener('click', function(){ copyText(tbmSummaryText(), '점검 결과를 복사했습니다'); });
    if($('tbmAll')) $('tbmAll').addEventListener('click', function(){
      var all = TBM.map(function(t){ return t.id; });
      if(itemsOf(dateKey()).length >= TBM.length){ setTodayItems([]); toast('전체 체크를 해제했습니다'); }
      else { setTodayItems(all); toast('전체 체크 완료 · 오늘의 안전점검 마무리'); }
      renderTbm(); renderKpi();
    });

    /* 04 */
    renderMsds('');
    if($('msSearch')) $('msSearch').addEventListener('input', function(){ renderMsds($('msSearch').value); });

    /* 05 내 건강 */
    renderHealth();
    if($('hlNote')) $('hlNote').textContent = (S.health && S.health.note) || '';
    if($('hlSample')) $('hlSample').addEventListener('click', function(){
      var sample = { bmi:'24.1', glu:'108', tc:'218', ldl:'142', tg:'168', ggt:'78' };
      var o = readH();
      o.v = sample;
      o.at = new Date().toISOString();
      saveH(o);
      renderHealth();
      renderKpi();
      toast('샘플 값입니다 · 실제 검진 수치로 바꿔 주세요');
    });
    var clearArmed = false, clearTimer = null;
    if($('hlClear')) $('hlClear').addEventListener('click', function(){
      var b = $('hlClear');
      if(!clearArmed){
        clearArmed = true;
        b.textContent = '한 번 더 누르면 지웁니다';
        b.classList.add('danger');
        clearTimeout(clearTimer);
        clearTimer = setTimeout(function(){
          clearArmed = false;
          b.textContent = '기록 지우기';
          b.classList.remove('danger');
        }, 3200);
        return;
      }
      clearArmed = false;
      clearTimeout(clearTimer);
      b.textContent = '기록 지우기';
      b.classList.remove('danger');
      try{ localStorage.removeItem(LS_H); }catch(e){}
      renderHealth();
      renderKpi();
      toast('이 기기의 건강 기록을 지웠습니다');
    });
    if($('hlCopy')) $('hlCopy').addEventListener('click', function(){
      var v = healthSummaryText();
      if(!v){ toast('먼저 검진 수치를 입력해 주세요'); return; }
      copyText(v, '건강 요약을 복사했습니다 · 공유에 주의하세요');
    });

    /* 검색 */
    var os = [$('homeSearch')];
    os.forEach(function(b){ if(b) b.addEventListener('click', openSearch); });
    if($('sClose')) $('sClose').addEventListener('click', closeSearch);
    if($('sInput')) $('sInput').addEventListener('input', function(){ renderSearch($('sInput').value); });
    if($('sModal')) $('sModal').addEventListener('click', function(ev){ if(ev.target === $('sModal')) closeSearch(); });

    /* 홈 버튼 */
    if($('homeGoTbm')) $('homeGoTbm').addEventListener('click', function(){ setTab('tbm'); });
    if($('kpiGoTbm')) $('kpiGoTbm').addEventListener('click', function(){ setTab('tbm'); });
    if($('kpiGoRisk')) $('kpiGoRisk').addEventListener('click', function(){ setTab('risk'); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function(b){
      b.addEventListener('click', function(){
        var t = b.getAttribute('data-go');
        setTab(t);
        if(t === 'risk' && b.getAttribute('data-risk')) setMode(b.getAttribute('data-risk'));
      });
    });

    /* 앱 정보 */
    function openAbout(){ var m = $('aModal'); if(m) m.hidden = false; }
    function closeAbout(){ var m = $('aModal'); if(m) m.hidden = true; }
    if($('brandBtn')) $('brandBtn').addEventListener('click', openAbout);
    if($('aClose')) $('aClose').addEventListener('click', closeAbout);
    if($('aOk')) $('aOk').addEventListener('click', closeAbout);
    if($('aModal')) $('aModal').addEventListener('click', function(ev){ if(ev.target === $('aModal')) closeAbout(); });

    /* 새로고침 */
    if($('reloadBtn')) $('reloadBtn').addEventListener('click', function(){
      var b = $('reloadBtn');
      b.classList.add('busy');
      try{
        if('caches' in window){
          caches.keys().then(function(keys){ return Promise.all(keys.map(function(k){ return caches.delete(k); })); }).then(function(){ location.reload(); }, function(){ location.reload(); });
        } else location.reload();
      }catch(e){ location.reload(); }
    });

    /* 키보드 */
    document.addEventListener('keydown', function(ev){
      if((ev.ctrlKey || ev.metaKey) && (ev.key === 'k' || ev.key === 'K')){
        ev.preventDefault();
        if(sOpen) closeSearch(); else openSearch();
        return;
      }
      if(ev.key === 'Escape'){
        if(sOpen){ closeSearch(); return; }
        var am = $('aModal');
        if(am && !am.hidden){ am.hidden = true; return; }
      }
    });

    /* 앱 설치 */
    var deferred = null;
    var isStandalone = false;
    try{
      isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    }catch(e){}
    var installBtn = $('installBtn');
    function showInstall(){
      if(!installBtn) return;
      var touch = false;
      try{ touch = window.matchMedia('(pointer:coarse)').matches; }catch(e){}
      if(isStandalone){ installBtn.style.display = 'none'; return; }
      installBtn.style.display = (deferred || touch || window.innerWidth < 820) ? 'flex' : 'none';
    }
    window.addEventListener('beforeinstallprompt', function(ev){
      ev.preventDefault();
      deferred = ev;
      showInstall();
    });
    window.addEventListener('appinstalled', function(){ isStandalone = true; showInstall(); });
    showInstall();
    if(installBtn) installBtn.addEventListener('click', function(){
      if(deferred){
        deferred.prompt();
        deferred.userChoice.then(function(){ deferred = null; showInstall(); }, function(){ deferred = null; });
        return;
      }
      toast('브라우저 메뉴에서 [앱 설치]를 눌러 주세요');
    });

    /* 서비스 워커 */
    if('serviceWorker' in navigator){
      window.addEventListener('load', function(){
        navigator.serviceWorker.register('./sw.js').catch(function(){});
      });
    }
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
