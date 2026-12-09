
(function(){
  'use strict';
  var root  = document.documentElement;
  var API   = window.INVITE_API || '';
  var CKEY  = window.INVITE_CODE_KEY || 'sangrokInviteCode';
  var DKEY  = window.INVITE_DEVICE_KEY || 'sangrokDeviceId';
  var gate  = document.getElementById('inviteGate');
  var form  = document.getElementById('ivForm');
  var input = document.getElementById('ivCode');
  var btn   = document.getElementById('ivGo');
  var msg   = document.getElementById('ivMsg');
  if(!gate || !form || !input) return;

  function ls(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  /* v132 — 코드 비교용 정규화: 하이픈·공백·밑줄을 지우고 대문자로.
     기존 SR-XXXX(4자리)와 새 8자리 코드(예: ABCD-2345 → ABCD2345)를 모두 받습니다. */
  function norm(s){ return String(s || '').replace(/[\s\-_]/g, '').toUpperCase(); }
  function isOpen(){ return (' ' + root.className + ' ').indexOf(' iv-ok ') !== -1; }

  /* ── 이 기기 고유 ID — 한 번 만들면 계속 씁니다. 초대코드가 이 ID 에 묶입니다 ── */
  function deviceId(){
    var v = ls(DKEY);
    if(v && v.length >= 8 && v.length <= 64) return v;
    var id = '';
    try{ if(window.crypto && crypto.randomUUID) id = crypto.randomUUID(); }catch(e){}
    if(!id) id = 'd' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
    lsSet(DKEY, id);
    return id;
  }
  var DEV = deviceId();

  /* ── 서버 호출: GET 은 CORS preflight 가 없습니다. fetch 가 막히면 JSONP 로 한 번 더 ── */
  function api(params, cb){
    if(!API){ cb(new Error('no_api')); return; }
    var parts = [], k;
    for(k in params){ if(Object.prototype.hasOwnProperty.call(params, k)) parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k])); }
    parts.push('_=' + Date.now());
    var url = API + '?' + parts.join('&');
    var settled = false;
    function done(err, obj){ if(settled) return; settled = true; cb(err, obj); }

    function jsonp(){
      var name = 'ivJp' + Math.floor(Math.random() * 1e9).toString(36);
      var s = document.createElement('script');
      var fin = false;
      var t = setTimeout(function(){ end(new Error('timeout')); }, 6000);
      function end(err, obj){
        if(fin) return; fin = true;
        clearTimeout(t);
        try{ delete window[name]; }catch(e){ window[name] = void 0; }
        if(s.parentNode) s.parentNode.removeChild(s);
        done(err, obj);
      }
      window[name] = function(obj){ end(null, obj); };
      s.onerror = function(){ end(new Error('jsonp')); };
      s.src = url + '&callback=' + name;
      document.head.appendChild(s);
    }

    if(!(window.fetch && window.Promise)){ jsonp(); return; }
    var ctrl = null;
    var opts = { method: 'GET', cache: 'no-store', redirect: 'follow' };
    try{ if(window.AbortController){ ctrl = new AbortController(); opts.signal = ctrl.signal; } }catch(e){}
    var t2 = setTimeout(function(){ try{ if(ctrl) ctrl.abort(); }catch(e){} }, 5000);
    fetch(url, opts)
      .then(function(r){ return r.text(); })
      .then(function(txt){
        clearTimeout(t2);
        var body = String(txt).replace(/^\s*\)\]\}'[^\n]*\n/, '');
        var obj = null;
        try{ obj = JSON.parse(body); }catch(e){}
        if(obj && typeof obj === 'object'){ done(null, obj); }
        else { jsonp(); }
      })
      .catch(function(){ clearTimeout(t2); jsonp(); });
  }

  /* ── 화면 ── */
  function say(text, ok){
    msg.textContent = text || '';
    msg.className = 'iv-msg' + (ok ? ' ok' : '');
    input.classList.toggle('iv-bad', !ok && !!text);
  }
  function shake(){
    var card = gate.querySelector('.iv-card');
    if(!card) return;
    card.classList.remove('iv-shake');
    void gate.offsetWidth;
    card.classList.add('iv-shake');
  }
  /* 잠긴 동안에는 계산기의 키보드 단축키(숫자·Enter 등)가 입력을 가로채지 않게 막습니다 */
  var keysBlocked = false;
  function blockKeys(ev){ ev.stopPropagation(); }
  function setBlockKeys(on){
    if(on && !keysBlocked){ window.addEventListener('keydown', blockKeys, true); keysBlocked = true; }
    if(!on && keysBlocked){ window.removeEventListener('keydown', blockKeys, true); keysBlocked = false; }
  }
  function focusInput(){
    try{ if(window.matchMedia && window.matchMedia('(pointer:fine)').matches) input.focus(); }catch(e){}
  }
  function unlock(code){
    lsSet(CKEY, code);
    lsSet(DKEY, DEV);
    /* v123 — 인증된 기기만 서버에서 사내 자료(용어집·인트라넷 링크)를 받아 옵니다 */
    try{ if(window.SecureData) window.SecureData.refresh(); }catch(e){}
    /* v133 — 09 업무교육자료·Wi-Fi QR 보호 자료도 함께 받습니다 */
    try{ if(window.Protected) window.Protected.refresh(); }catch(e){}
    /* v129 — 이 기기가 오늘 처음 들어왔으면 서버에 '실사용' 1회만 알립니다(조용히) */
    try{ if(window.VisitPing) window.VisitPing.ping(); }catch(e){}
    /* v218 — 초대코드를 통과했으니 홈의 📢 한 줄 공지를 바로 확인합니다 */
    try{ if(window.HomeNotice) window.HomeNotice.refresh(); }catch(e){}
    say('확인되었습니다 · 계산기를 엽니다', true);
    setBlockKeys(false);
    gate.classList.add('iv-out');
    setTimeout(function(){
      if(!isOpen()) root.className = (root.className + ' iv-ok').trim();
    }, 260);
  }
  function lock(text){
    lsSet(CKEY, '');
    /* v123 — 코드가 회수·무효가 되면 이 기기에 받아 둔 사내 자료도 함께 지웁니다 */
    try{ if(window.SecureData) window.SecureData.clear(); }catch(e){}
    /* v133 — 보호 자료(09 본문·Wi-Fi) 사본도 함께 지웁니다 */
    try{ if(window.Protected) window.Protected.clear(); }catch(e){}
    /* v218 — 받아 둔 한 줄 공지도 함께 지웁니다(남의 화면에 사내 공지가 남지 않게) */
    try{ if(window.HomeNotice) window.HomeNotice.clear(); }catch(e){}
    root.className = root.className.replace(/(^|\s)iv-ok(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
    gate.classList.remove('iv-out');
    setBlockKeys(true);
    if(text){ say(text, false); shake(); }
    focusInput();
  }
  function reasonText(r){
    if(r === 'already_used') return '이미 다른 기기에서 사용된 초대코드입니다 · 캐시·기록을 지웠다면 관리자에게 초기화(재인증)를 요청해 주세요';
    if(r === 'invalid')      return '유효하지 않거나 만료된 초대코드입니다';
    if(r === 'locked')       return '초대코드를 5회 틀려 잠겼습니다';
    if(r === 'busy')         return '잠시 뒤 다시 시도해 주세요';
    if(r === 'unauthorized') return '서버가 요청을 거부했습니다';
    return '확인하지 못했습니다 · 잠시 뒤 다시 시도해 주세요';
  }

  /* ── v125 — 5회 실패 잠금 (서버가 최종 판정, 화면도 같은 규칙으로 미리 잠급니다) ──
     서버: 같은 기기(deviceId)에서 연속 5회 실패 → 5분 잠금(lockedUntil·retryAfter 를 내려 줌).
     화면: 받은 남은 횟수·잠금 시간을 그대로 보여 주고, 버튼을 잠가 다시 누르지 못하게 합니다. */
  var FAIL_KEY = 'sangrokIvFails';
  var MAX_FAILS = 5, LOCK_MS = 5 * 60 * 1000;
  var lockTimer = null, lockUntil = 0;

  function failState(){
    try{
      var o = JSON.parse(localStorage.getItem(FAIL_KEY) || 'null');
      if(o && typeof o === 'object') return { n: Number(o.n || 0), t: Number(o.t || 0), until: Number(o.until || 0) };
    }catch(e){}
    return { n: 0, t: 0, until: 0 };
  }
  function setFailState(o){ try{ localStorage.setItem(FAIL_KEY, JSON.stringify(o)); }catch(e){} }
  function clearFails(){ try{ localStorage.removeItem(FAIL_KEY); }catch(e){} }
  function mmss(ms){
    var t = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2);
  }
  function lockLine(left){ return '초대코드를 ' + MAX_FAILS + '회 틀려 잠겼습니다 · ' + mmss(left) + ' 뒤에 다시 시도할 수 있습니다'; }

  function endLock(){
    input.disabled = false;
    if(btn){ btn.disabled = false; btn.textContent = '입장하기'; }
    say('다시 시도할 수 있습니다', false);
    focusInput();
  }
  function applyLock(until, text){
    lockUntil = Number(until) || 0;
    if(lockTimer){ clearInterval(lockTimer); lockTimer = null; }
    if(lockUntil <= Date.now()){ lockUntil = 0; endLock(); return; }
    input.disabled = true;
    if(btn){ btn.disabled = true; btn.textContent = '잠금 ' + mmss(lockUntil - Date.now()); }
    say(text || lockLine(lockUntil - Date.now()), false);
    lockTimer = setInterval(function(){
      var left = lockUntil - Date.now();
      if(left <= 0){ clearInterval(lockTimer); lockTimer = null; lockUntil = 0; endLock(); return; }
      if(msg){ msg.textContent = lockLine(left); msg.className = 'iv-msg'; }
      if(btn) btn.textContent = '잠금 ' + mmss(left);
    }, 1000);
  }

  /* ── 입력·제출 리스너 (백그라운드 재검증으로 잠기는 경우에도 바로 다시 넣을 수 있게) ── */
  input.addEventListener('input', function(){
    var v = input.value.toUpperCase();
    if(v !== input.value) input.value = v;
    if(msg.textContent) say('', false);
  });

  form.addEventListener('submit', function(ev){
    ev.preventDefault();
    if(lockUntil > Date.now()){ applyLock(lockUntil); shake(); return; }
    var code = norm(input.value);
    if(!code){ say('초대코드를 넣어 주세요', false); input.focus(); return; }
    if(btn){ btn.disabled = true; btn.textContent = '확인 중…'; }
    say('', false);
    api({ action: 'verify', code: code, deviceId: DEV }, function(err, res){
      if(btn){ btn.disabled = false; btn.textContent = '입장하기'; }
      if(err || !res){
        say('서버에 연결할 수 없습니다 · 잠시 뒤 다시 시도해 주세요', false);
        shake();
        return;
      }
      if(res.ok){ clearFails(); unlock(code); return; }

      /* 서버가 잠금을 알려 왔을 때(5회째 실패 포함) */
      if(res.reason === 'locked'){
        var until = Date.now() + Math.max(1, Number(res.retryAfter || Math.round(LOCK_MS / 1000))) * 1000;
        setFailState({ n: MAX_FAILS, t: Date.now(), until: until });
        applyLock(until, res.message || null);
        shake();
        return;
      }

      /* 아직 잠기기 전 — 남은 횟수를 그대로 보여 줍니다 */
      var st = failState();
      var n = Number(st.n || 0) + 1;
      var left = (res.remaining != null) ? Number(res.remaining) : Math.max(0, MAX_FAILS - n);
      if(left <= 0){
        var u2 = Date.now() + Math.round(LOCK_MS);
        setFailState({ n: MAX_FAILS, t: Date.now(), until: u2 });
        applyLock(u2, null);
        shake();
        return;
      }
      setFailState({ n: n, t: Date.now(), until: 0 });
      say(reasonText(res.reason) + ' · 남은 시도 ' + left + '회', false);
      shake();
      try{ input.select(); }catch(e){}
    });
  });

  /* ── 1) 이미 통과한 기기: 앱은 이미 열려 있고, 서버에 유효한지 다시 확인 ── */
  var saved = ls(CKEY);
  if(saved){
    setBlockKeys(false);
    api({ action: 'verify', code: saved, deviceId: DEV }, function(err, res){
      if(err || !res) return;              // 서버에 못 닿음 — 이 기기 인증은 그대로 유지(오프라인)
      if(res.ok){
        try{ if(window.SecureData) window.SecureData.refresh(); }catch(e){}
        try{ if(window.Protected) window.Protected.refresh(); }catch(e){}
        return;
      }
      input.value = saved;                 // 회수됐거나 다른 기기에서 쓰였으면 즉시 잠급니다
      lock(reasonText(res.reason));
      if(res.reason === 'locked'){
        /* v125 — 이 기기가 5회 실패로 잠긴 상태면 남은 시간까지 버튼을 잠급니다 */
        var u3 = Date.now() + Math.max(1, Number(res.retryAfter || Math.round(LOCK_MS / 1000))) * 1000;
        setFailState({ n: MAX_FAILS, t: Date.now(), until: u3 });
        applyLock(u3, res.message || null);
      }
    });
    return;
  }

  /* ── 2) 아직 코드가 없는 기기: 입력 화면 ── */
  setBlockKeys(true);
  focusInput();
  /* v125 — 앞서 5회 실패로 잠긴 기기면 남은 시간을 그대로 이어서 보여 줍니다 */
  (function restoreLock(){
    var st = failState();
    if(!st.until) return;
    if(st.until > Date.now()) applyLock(st.until, null);
    else clearFails();
  })();
})();
