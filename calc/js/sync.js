
/* ══════════════════ [v177] 내 데이터 동기화 ══════════════════
   목적 — 이 PC 브라우저(localStorage)에만 있던 메모·탭 설정·MBO·마지막 기종을
          다른 PC에서도 그대로 열 수 있게, 초대코드를 통과한 서버 영역에 사본을 둡니다.
   · 자격: 초대코드를 통과한 이 기기 + 사용자가 정한 '동기화 키'. 둘 다 맞아야 서버가 내려 줍니다.
     키는 처음 [⬆ 올리기]를 누를 때 만들어 이 기기에만 저장하고, 두 번째 PC에서 [⬇ 내려받기] 때 한 번 넣습니다.
   · 서버에는 구역별 리비전만 두고, 자동으로 1분에 한 번쯤 새 것이 있는지 물어봅니다.
   · 끊기거나 서버가 막혀도 앱은 지금처럼 이 기기 사본으로 그대로 동작합니다(동기화는 덤).
   · 충돌(두 PC가 같은 구역을 각각 고침)이 나면 서버 사본을 이 기기에 백업해 두고 '최신 우선'으로 맞춥니다.
   · 그림(Data URL)은 크기 때문에 올리지 않습니다 — 메모 글·표·이미지 개수만 옮기고 그림 원본은 이 기기에 남습니다. */
window.Sync = (function(){
  'use strict';
  var KEY_LS   = 'sangteol.sync.v1';           /* { v, key, applied:{구역:리비전}, hashes:{구역:해시}, lastAt } */
  var BK_LS    = 'sangteol.sync.backup.v1';    /* 충돌·덮어쓰기 직전 사본(최근 3건) */
  var RELOAD_LS = 'sangteol.sync.reloaded';    /* 내려받은 뒤 새로고침을 한 번만 */
  var SECS = ['memo', 'settings', 'repair', 'mbo'];
  var MAX_SECTION = 140000;                    /* 서버 한도(160KB)보다 조금 작게 */
  var TICK_MS = 45000;
  var DEBOUNCE_MS = 5000;

  var st = { key: '', applied: {}, hashes: {}, lastAt: '', busy: false, timer: null, pushTimer: null };
  var last = { at: '', ok: false, text: '' };
  var listeners = [];

  function ls(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); return true; }catch(e){ return false; } }
  function lsDel(k){ try{ localStorage.removeItem(k); }catch(e){} }
  function code(){ return ls(window.INVITE_CODE_KEY || 'sangrokInviteCode'); }
  function device(){ return ls(window.INVITE_DEVICE_KEY || 'sangrokDeviceId'); }
  function apiUrl(){ return window.INVITE_API || ''; }
  function fmtTime(iso){
    if(!iso) return '';
    try{
      var d = new Date(iso);
      if(isNaN(d.getTime())) return '';
      return ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2) + ' ' +
             ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }catch(e){ return ''; }
  }
  function toast(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window.__syToast);
    window.__syToast = setTimeout(function(){ t.classList.remove('show'); }, 2800);
  }

  /* ── 저장된 상태 ── */
  function load(){
    try{
      var d = JSON.parse(ls(KEY_LS) || 'null');
      if(d && typeof d === 'object'){
        st.key = String(d.key || '');
        st.applied = (d.applied && typeof d.applied === 'object') ? d.applied : {};
        st.hashes = (d.hashes && typeof d.hashes === 'object') ? d.hashes : {};
        st.lastAt = String(d.lastAt || '');
      }
    }catch(e){}
  }
  function save(){
    lsSet(KEY_LS, JSON.stringify({ v: 1, key: st.key, applied: st.applied, hashes: st.hashes, lastAt: st.lastAt }));
  }

  /* ── 해시(내용이 바뀌었는지만 보면 되므로 가벼운 32비트) ── */
  function hash32(s){
    var h = 2166136261, i, c;
    for(i = 0; i < s.length; i++){
      c = s.charCodeAt(i);
      h ^= c;
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return h.toString(36) + ':' + s.length.toString(36);
  }

  /* ── 모으기 ── */
  function stripData(s){
    var t = String(s == null ? '' : s);
    if(t.indexOf('data:') < 0) return t;
    return t.replace(/data:[^\s"'()<>]{24,}/g, '[그림]');
  }
  function collectMemo(){
    var raw = ls('sangteol.memo.v1');
    if(!raw) return null;
    var d = null;
    try{ d = JSON.parse(raw); }catch(e){ return null; }
    if(!d || !d.notes) return null;
    var notes = [], i;
    for(i = 0; i < d.notes.length; i++){
      var n = d.notes[i] || {};
      var imgs = [], j, x;
      for(j = 0; j < (n.imgs || []).length; j++){
        x = n.imgs[j] || {};
        imgs.push({ id: String(x.id || ''), w: +x.w || 0, h: +x.h || 0,
                    name: String(x.name || '').slice(0, 60), at: +x.at || 0 });
      }
      notes.push({ id: String(n.id || ''), title: String(n.title || ''), body: stripData(n.body),
                   savedTitle: String(n.savedTitle || ''), slot: String(n.slot || 'default'),
                   pin: !!n.pin, updated: +n.updated || 0, rich: stripData(n.rich), imgs: imgs });
    }
    var folders = null;
    try{ folders = JSON.parse(ls('sangteol.memo.folders.v1') || 'null'); }catch(e){}
    return { v: 1, notes: notes, folders: folders, order: d.order || [], tab: String(d.tab || '') };
  }
  function collectSettings(){
    /* v177 — '마지막에 보던 화면'(sangrokLastView)은 기기마다 다른 화면 상태라 올리지 않습니다.
       탭을 누를 때마다 동기화가 도는 것을 막고, 시작 탭은 tabOrder.start 로 이미 옮겨집니다. */
    var out = { v: 1, tabOrder: null };
    try{ out.tabOrder = JSON.parse(ls('sangrokTabOrder.v1') || 'null'); }catch(e){}
    if(!out.tabOrder) return null;
    return out;
  }
  function collectRepair(){
    var sel = null, pins = null;
    try{ sel = JSON.parse(ls('sangrokRepairSel') || 'null'); }catch(e){}
    try{ pins = JSON.parse(ls('sangrokRepairPins') || 'null'); }catch(e){}
    if(!sel && !pins) return null;
    return { v: 1, sel: sel, pins: pins };
  }
  function collectMbo(){
    var raw = ls('sangrokMbo.v1');
    if(!raw) return null;
    try{
      var d = JSON.parse(raw);
      if(d && typeof d === 'object') return { v: 1, data: d };
    }catch(e){}
    return null;
  }
  function collect(sec){
    try{
      if(sec === 'memo') return collectMemo();
      if(sec === 'settings') return collectSettings();
      if(sec === 'repair') return collectRepair();
      if(sec === 'mbo') return collectMbo();
    }catch(e){}
    return null;
  }
  function snapshot(){
    var out = {}, i, sec, d, json;
    for(i = 0; i < SECS.length; i++){
      sec = SECS[i];
      d = collect(sec);
      if(d == null){ out[sec] = null; continue; }
      json = JSON.stringify(d);
      out[sec] = { data: d, json: json, hash: hash32(json), bytes: json.length };
    }
    return out;
  }

  /* ── 적용 ── */
  function applyMemo(d){
    var cur = null;
    try{ cur = JSON.parse(ls('sangteol.memo.v1') || 'null'); }catch(e){}
    var localImgs = {}, j;
    for(j = 0; cur && j < (cur.notes || []).length; j++){
      var ln = cur.notes[j] || {};
      if(ln.id && ln.imgs && ln.imgs.length) localImgs[String(ln.id)] = ln.imgs;
    }
    var notes = [], i, n;
    for(i = 0; i < (d.notes || []).length; i++){
      n = d.notes[i] || {};
      var o = { id: String(n.id || ('s' + i)), title: String(n.title || ''), body: String(n.body || ''),
                updated: +n.updated || Date.now(), savedTitle: String(n.savedTitle || ''),
                slot: String(n.slot || 'default'), pin: !!n.pin };
      if(n.rich) o.rich = String(n.rich);
      if(localImgs[o.id]) o.imgs = localImgs[o.id];       /* 이 기기에 있는 그림은 그대로 살립니다 */
      notes.push(o);
    }
    if(!notes.length) return false;
    var order = [];
    for(i = 0; i < notes.length; i++) order.push(String(notes[i].savedTitle || notes[i].title || ('#' + notes[i].id)));
    var curId = notes[0].id, k;
    for(k = 0; k < notes.length; k++){ if((d.cur || '') === notes[k].id){ curId = notes[k].id; break; } }
    lsSet('sangteol.memo.v1', JSON.stringify({ notes: notes, cur: curId, order: order, tab: String(d.tab || 'default') }));
    if(d.folders && d.folders.length) lsSet('sangteol.memo.folders.v1', JSON.stringify(d.folders));
    return true;
  }
  function applySettings(d){
    if(!d.tabOrder) return false;
    lsSet('sangrokTabOrder.v1', JSON.stringify(d.tabOrder));
    return true;
  }
  function applyRepair(d){
    if(d.sel) lsSet('sangrokRepairSel', JSON.stringify(d.sel));
    if(d.pins) lsSet('sangrokRepairPins', JSON.stringify(d.pins));
    return !!(d.sel || d.pins);
  }
  function applyMbo(d){
    if(!d || !d.data) return false;
    lsSet('sangrokMbo.v1', JSON.stringify(d.data));
    return true;
  }
  function apply(sec, data){
    try{
      if(sec === 'memo') return applyMemo(data || {});
      if(sec === 'settings') return applySettings(data || {});
      if(sec === 'repair') return applyRepair(data || {});
      if(sec === 'mbo') return applyMbo(data || {});
    }catch(e){}
    return false;
  }

  /* ── 백업 사본(충돌·덮어쓰기 직전) ── */
  function backup(section, rev, data, why){
    try{
      var d = JSON.parse(ls(BK_LS) || 'null');
      var items = (d && d.items) ? d.items : [];
      items.push({ at: new Date().toISOString(), section: section, rev: rev, why: why || '', data: data });
      while(items.length > 3) items.shift();
      lsSet(BK_LS, JSON.stringify({ items: items }));
    }catch(e){}
  }

  /* ── 서버 호출 ── */
  function get(params, cb){
    var base = apiUrl();
    if(!base || !code() || !device() || !st.key){ cb(new Error('no_auth')); return; }
    var parts = ['action=' + encodeURIComponent(params.action),
                 'code=' + encodeURIComponent(code()),
                 'deviceId=' + encodeURIComponent(device()),
                 'skey=' + encodeURIComponent(st.key), '_=' + Date.now()];
    if(params.section) parts.push('section=' + encodeURIComponent(params.section));
    var url = base + '?' + parts.join('&');
    function jsonp(){
      var name = 'syJp' + Math.floor(Math.random() * 1e9).toString(36);
      var s = document.createElement('script'), done = false;
      var t = setTimeout(function(){ end(new Error('timeout')); }, 8000);
      function end(err, obj){
        if(done) return; done = true;
        clearTimeout(t);
        try{ delete window[name]; }catch(e){ window[name] = undefined; }
        if(s.parentNode) s.parentNode.removeChild(s);
        cb(err, obj);
      }
      window[name] = function(obj){ end(null, obj); };
      s.onerror = function(){ end(new Error('jsonp')); };
      s.src = url + '&callback=' + name;
      document.head.appendChild(s);
    }
    var ctrl = null, opts = { method: 'GET', cache: 'no-store', redirect: 'follow' };
    try{ if(window.AbortController){ ctrl = new AbortController(); opts.signal = ctrl.signal; } }catch(e){}
    var timer = setTimeout(function(){ try{ if(ctrl) ctrl.abort(); }catch(e){} }, 8000);
    fetch(url, opts)
      .then(function(r){ return r.text(); })
      .then(function(txt){
        clearTimeout(timer);
        var body = String(txt).replace(/^\s*\)\]\}'[^\n]*\n/, '');
        var obj = null;
        try{ obj = JSON.parse(body); }catch(e){}
        if(obj && typeof obj === 'object') cb(null, obj);
        else jsonp();
      })
      .catch(function(){ clearTimeout(timer); jsonp(); });
  }
  function post(payload, cb){
    var base = apiUrl();
    if(!base || !code() || !device() || !st.key){ cb(new Error('no_auth')); return; }
    payload.code = code();
    payload.deviceId = device();
    payload.skey = st.key;
    var ctrl = null, opts = { method: 'POST', cache: 'no-store', redirect: 'follow',
                              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                              body: JSON.stringify(payload) };
    try{ if(window.AbortController){ ctrl = new AbortController(); opts.signal = ctrl.signal; } }catch(e){}
    var timer = setTimeout(function(){ try{ if(ctrl) ctrl.abort(); }catch(e){} }, 25000);
    fetch(base + '?action=syncpush', opts)
      .then(function(r){ return r.text(); })
      .then(function(txt){
        clearTimeout(timer);
        var body = String(txt).replace(/^\s*\)\]\}'[^\n]*\n/, '');
        cb(null, JSON.parse(body));
      })
      .catch(function(err){ clearTimeout(timer); cb(err); });
  }

  /* ── 상태 ── */
  function status(cb){
    get({ action: 'syncstatus' }, function(err, res){
      if(err || !res){ cb(err || new Error('no_res')); return; }
      if(res.ok !== true){ cb(res); return; }
      cb(null, res);
    });
  }
  function pull(secs, cb){
    get({ action: 'syncpull' }, function(err, res){
      if(err || !res){ cb && cb(err || new Error('no_res')); return; }
      if(res.ok !== true){ cb && cb(res); return; }
      cb && cb(null, res);
    });
  }

  /* ── 올리기 ── */
  function pushSections(secs, force, cb){
    var snap = snapshot(), body = {}, names = [], i, sec, tooBig = [];
    for(i = 0; i < secs.length; i++){
      sec = secs[i];
      if(!snap[sec]) continue;
      if(snap[sec].bytes > MAX_SECTION){ tooBig.push(sec); continue; }
      body[sec] = { baseRev: Number(st.applied[sec] || 0), data: snap[sec].data };
      names.push(sec);
    }
    if(!names.length){
      cb(null, { ok: true, skipped: tooBig, applied: [] });
      return;
    }
    post({ action: 'syncpush', sections: body, force: force ? 1 : 0 }, function(err, res){
      if(err || !res){ cb(err || new Error('no_res')); return; }
      if(res.ok !== true){ cb(res); return; }
      var conflicts = res.conflicts || {}, k;
      for(k in conflicts){
        if(!Object.prototype.hasOwnProperty.call(conflicts, k)) continue;
        backup(k, conflicts[k].rev, conflicts[k].data, 'conflict');
      }
      for(i = 0; i < (res.applied || []).length; i++){
        var a = res.applied[i];
        st.applied[a.section] = Number(a.rev || 0);
        if(snap[a.section]) st.hashes[a.section] = snap[a.section].hash;
      }
      st.lastAt = new Date().toISOString();
      save();
      cb(null, { ok: true, applied: res.applied || [], conflicts: conflicts, skipped: tooBig });
    });
  }

  /* ── 내려받아 적용 ── */
  function applyPulled(res, cb){
    var data = (res && res.data) || {}, k, changed = false, appliedAny = [];
    for(k in data){
      if(!Object.prototype.hasOwnProperty.call(data, k)) continue;
      if(apply(k, data[k])){ changed = true; appliedAny.push(k); }
    }
    var secs = (res && res.sections) || {};
    for(k in secs){
      if(!Object.prototype.hasOwnProperty.call(secs, k)) continue;
      st.applied[k] = Number(secs[k].rev || 0);
    }
    save();
    if(changed){
      /* 화면 모듈이 이미 그려진 뒤라 새로고침 한 번으로 다시 읽게 합니다(한 번만) */
      if(ls(RELOAD_LS) !== '1'){
        lsSet(RELOAD_LS, '1');
        setTimeout(function(){ try{ location.reload(); }catch(e){} }, 400);
      } else {
        lsDel(RELOAD_LS);
      }
    }
    cb && cb(null, appliedAny);
  }

  /* ── 자동: 새 것이 있으면 받고, 내가 고친 것이 있으면 올림 ── */
  var bootPull = false;
  function tick(manual, allowPull){
    if(st.busy) return;
    bootPull = !!allowPull;
    st.busy = true;
    status(function(err, res){
      if(err || (res && res.ok === false)){
        st.busy = false;
        setLast(false, describeErr(err || res));
        return;
      }
      var snap = snapshot(), srv = res.sections || {}, i, sec;
      var pullNeeded = [], dirty = [];
      for(i = 0; i < SECS.length; i++){
        sec = SECS[i];
        var sRev = Number((srv[sec] || {}).rev || 0);
        var aRev = Number(st.applied[sec] || 0);
        var isDirty = !!(snap[sec] && st.hashes[sec] && snap[sec].hash !== st.hashes[sec]);
        /* v177 — 자동으로 받아오는 것은 앱을 열 때(boot) 한 번만. 쓰는 중에 다른 PC가 새로고침되지 않게
           그 뒤에는 내가 고친 것만 올립니다. 받고 싶으면 [⬇ 내려받기]를 누릅니다. */
        if(bootPull && sRev > aRev && !isDirty) pullNeeded.push(sec);
        else if(isDirty) dirty.push(sec);
      }
      if(!pullNeeded.length && !dirty.length){
        st.busy = false;
        st.lastAt = new Date().toISOString();
        save();
        setLast(true, '최신');
        return;
      }
      if(dirty.length){
        pushSections(dirty, false, function(e2, r2){
          if(e2 || (r2 && r2.ok === false)){
            st.busy = false; setLast(false, describeErr(e2 || r2)); return;
          }
          if(r2.conflicts && Object.keys(r2.conflicts).length){
            /* 다른 PC 가 먼저 고친 구역 — 서버 사본을 백업한 뒤 이 기기 것을 최신으로 올립니다 */
            pushSections(dirty, true, function(e3, r3){
              st.busy = false;
              if(e3 || (r3 && r3.ok === false)){ setLast(false, describeErr(e3 || r3)); return; }
              setLast(true, '올림');
            });
            return;
          }
          st.busy = false;
          setLast(true, '올림');
        });
        return;
      }
      pull(pullNeeded, function(e4, r4){
        st.busy = false;
        if(e4 || (r4 && r4.ok === false)){ setLast(false, describeErr(e4 || r4)); return; }
        setLast(true, '받음');
        applyPulled(r4, function(){});
      });
    });
  }

  function describeErr(o){
    if(!o) return '연결 안 됨';
    var r = o.reason || (o.message ? '' : '');
    if(o.reason === 'locked' || o.reason === 'throttle') return '잠시 뒤 다시';
    if(o.reason === 'already_used') return '이 기기 인증 확인 필요';
    if(o.reason === 'invalid') return '초대코드 확인 필요';
    if(o.reason === 'quota') return '서버 공간 부족';
    if(o.reason === 'too_big') return '자료가 너무 큼';
    if(o.reason === 'bad_key') return '동기화 키 확인';
    if(o.reason === 'busy') return '잠시 뒤 다시';
    if(o.reason === 'post_required' || o.reason === 'bad_action') return '서버 버전 확인';
    if(o.reason) return String(r || o.reason);
    if(o.message) return String(o.message).slice(0, 24);
    return '연결 안 됨';
  }
  function setLast(ok, text){
    last.ok = ok; last.text = text; last.at = new Date().toISOString();
    paint();
    for(var i = 0; i < listeners.length; i++){ try{ listeners[i](info()); }catch(e){} }
  }
  function info(){
    return { on: !!st.key, key: st.key, applied: st.applied, last: { ok: last.ok, text: last.text, at: last.at } };
  }

  /* ── 화면(앱 정보 카드 안 작은 줄) ── */
  function paint(){
    var stateEl = document.getElementById('syState');
    var noteEl = document.getElementById('syNote');
    if(!stateEl) return;
    if(!st.key){
      stateEl.textContent = '꺼짐 · 처음 한 번 [⬆ 올리기]';
      if(noteEl) noteEl.textContent = '메모·탭 설정·MBO·마지막 기종을 다른 PC에서도 그대로 엽니다. 그림 파일은 이 기기에만 저장됩니다.';
      return;
    }
    var when = fmtTime(last.at || st.lastAt);
    if(last.ok) stateEl.textContent = '켜짐 · ' + (last.text || '최신') + (when ? ' · ' + when : '');
    else stateEl.textContent = '켜짐 · ' + (last.text || '확인 중') + (when ? ' · ' + when : '');
    if(noteEl) noteEl.textContent = '초대코드 인증 + 동기화 키로만 열립니다. 다른 PC에서는 [⬇ 내려받기]를 누르고 이 기기의 키를 한 번 넣으면 됩니다. 🔑에서 키를 비우면 이 기기에서 끕니다.';
  }

  function makeKey(){
    var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', out = '', i;
    try{
      var b = new Uint8Array(12);
      if(window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
      else for(i = 0; i < 12; i++) b[i] = Math.floor(Math.random() * 256);
      for(i = 0; i < 12; i++) out += A.charAt(b[i] % A.length);
    }catch(e){
      for(i = 0; i < 12; i++) out += A.charAt(Math.floor(Math.random() * A.length));
    }
    return out.slice(0, 4) + '-' + out.slice(4, 8) + '-' + out.slice(8, 12);
  }

  function withKey(ask, cb){
    if(st.key){ cb(); return; }
    var k = '';
    if(ask){
      try{ k = window.prompt('이미 쓰던 다른 PC의 동기화 키를 넣어 주세요.\n(처음이면 [⬆ 올리기]를 누르면 새 키가 만들어집니다.)', '') || ''; }catch(e){ k = ''; }
      k = String(k).replace(/[^0-9A-Za-z]/g, '').toUpperCase();
      if(k.length < 8){ toast('동기화 키가 비었거나 너무 짧습니다'); return; }
      st.key = k;
      save();
      cb();
      return;
    }
    /* 새로 만들기 — 값을 한 번 보여 주고 이 기기에만 저장합니다 */
    st.key = makeKey();
    save();
    try{ window.prompt('동기화를 켰습니다. 다른 PC에서 [⬇ 내려받기]를 누를 때 넣을 키입니다. (한 번만 보여 줍니다)', st.key); }catch(e){}
    cb();
  }

  function manualUp(){
    withKey(false, function(){
      toast('올리는 중…');
      pushSections(SECS, false, function(err, res){
        if(err || (res && res.ok === false)){ setLast(false, describeErr(err || res)); toast('올리지 못했습니다 · ' + describeErr(err || res)); return; }
        if(res.conflicts && Object.keys(res.conflicts).length){
          /* 다른 PC 가 먼저 바꾼 구역 — 사본을 남기고 이 기기 것을 올립니다 */
          pushSections(SECS, true, function(e2, r2){
            if(e2 || (r2 && r2.ok === false)){ setLast(false, describeErr(e2 || r2)); toast('올리지 못했습니다'); return; }
            setLast(true, '올림');
            toast('올렸습니다 · 다른 PC 사본은 이 기기에 백업해 두었습니다');
          });
          return;
        }
        setLast(true, '올림');
        toast(res.skipped && res.skipped.length ? '올렸습니다 (너무 큰 메모는 건너뜀)' : '올렸습니다');
      });
    });
  }
  function manualDown(){
    withKey(true, function(){
      toast('내려받는 중…');
      pull(SECS, function(err, res){
        if(err || (res && res.ok === false)){ setLast(false, describeErr(err || res)); toast('내려받지 못했습니다 · ' + describeErr(err || res)); return; }
        if(!res.data || !Object.keys(res.data).length){ setLast(true, '서버에 사본 없음'); toast('서버에 올라온 사본이 없습니다'); return; }
        backup('all', 0, res.data, 'before-pull');
        setLast(true, '받음');
        applyPulled(res, function(){
          toast('내려받았습니다');
        });
      });
    });
  }

  /* ── 감시(내용이 바뀌면 잠시 뒤 올림) ── */
  function watch(){
    if(st.timer) return;
    st.timer = setInterval(function(){
      if(!st.key || st.busy) return;
      var snap = snapshot(), i, sec, dirty = [];
      for(i = 0; i < SECS.length; i++){
        sec = SECS[i];
        if(!snap[sec]) continue;
        if(st.hashes[sec] && snap[sec].hash !== st.hashes[sec]) dirty.push(sec);
      }
      if(!dirty.length) return;
      clearTimeout(st.pushTimer);
      st.pushTimer = setTimeout(function(){ tick(false, false); }, DEBOUNCE_MS);
    }, 15000);
    try{
      document.addEventListener('visibilitychange', function(){
        if(!document.hidden && st.key) tick(false, false);
      });
    }catch(e){}
  }

  /* ── 시작 ── */
  function boot(){
    load();
    paint();
    var up = document.getElementById('syUp');
    var down = document.getElementById('syDown');
    var keyBtn = document.getElementById('syKey');
    if(up) up.addEventListener('click', manualUp);
    if(down) down.addEventListener('click', manualDown);
    if(keyBtn) keyBtn.addEventListener('click', function(){
      if(!st.key){ manualUp(); return; }
      var v = '';
      try{ v = window.prompt('이 기기의 동기화 키입니다. 다른 PC에서 [⬇ 내려받기] 때 넣으세요.\n· 바꾸려면 새 키(8자 이상)를 입력\n· 비우고 확인하면 이 기기에서 동기화를 끕니다', st.key) || ''; }catch(e){}
      var k = String(v).replace(/[^0-9A-Za-z]/g, '').toUpperCase();
      if(k === String(st.key).replace(/[^0-9A-Za-z]/g, '').toUpperCase()) return;
      if(!k){
        /* v177 — 키를 비우고 확인하면 이 기기에서 동기화를 끕니다(서버 사본은 그대로).
           다시 켜려면 [⬆ 올리기]를 누르거나 다른 PC의 키를 넣으면 됩니다. */
        st.key = ''; st.applied = {}; st.hashes = {};
        save(); paint();
        toast('동기화를 껐습니다 · 서버 사본은 그대로 있습니다');
        return;
      }
      if(k.length < 8){ toast('8자 이상으로 넣어 주세요'); return; }
      st.key = k; st.applied = {}; st.hashes = {};
      save(); paint();
      toast('동기화 키를 바꿨습니다');
    });
    if(!st.key) return;
    watch();
    /* 앱이 열린 직후 한 번 + 이후 45초마다 */
    setTimeout(function(){ tick(false, true); }, 1500);   /* 앱을 열 때 한 번 — 서버가 더 새로우면 받아 옵니다 */
    setInterval(function(){ tick(false, false); }, TICK_MS);
    lsDel(RELOAD_LS);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return {
    info: info,
    on: function(fn){ if(typeof fn === 'function') listeners.push(fn); },
    up: manualUp,
    down: manualDown,
    tick: function(cb){ tick(!!cb, false); },
    _internal: { collect: collect, apply: apply, snapshot: snapshot, state: st }
  };
})();
