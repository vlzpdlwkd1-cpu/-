
/* ══════════════════ [v123·v125·v169] 사내 자료 · 초대코드 인증 기기만 내려받기 ══════════════════
   · 서비스 용어집(357개)·사내 인트라넷 링크·임직원 할인 규정·주차장 접속 설정은
     저장소(index.html·data/*.json)에 없습니다.
   · v169 — 방수 실링포인트·지그(waterproof) · 상황별 응대 멘트(ment) · SNPS 가중치와
     기본 목표(snps)도 같은 보호 자료로 옮겼습니다(공개 파일에서는 지웠습니다).
     초대코드를 통과한 기기(sangrokInviteCode + sangrokDeviceId)만 Apps Script 서버의
     action=secureData 에서 받아 옵니다.
   · 한 번 받은 자료는 이 기기 localStorage(sangteolSecure.v1)에 두어 다음부터는 바로 열립니다.
   · 코드가 회수되면 초대 잠금이 걸리면서 이 사본도 함께 지워집니다(SecureData.clear).
   · 화면의 <a data-sec-link="u01"> 자리표시자는 자료가 오면 실제 주소로 채워집니다.
   · v125 — 같은 자료에 임직원 할인 규정(discount rules)과 주차장 접속 설정(parking)이 더해져,
     `04 할인·승인` 화면과 `07 주차할인` 이 서버에서 받은 값으로 채워집니다.
   · v169 — `05 유용한 정보`의 방수 포인트·응대 멘트와 `03 SNPS 목표`의 기준값이
     같은 자료(waterproof · ment · snps)에서 채워집니다. */
window.SecureData = (function(){
  'use strict';
  var KEY = 'sangteolSecure.v1';
  var PLACEHOLDER = '🔒 인증 후 표시';
  var DATA = null, waiters = [], busy = null;
  var listeners = [];   /* v125 — 자료가 새로 올 때마다 화면에 알립니다(할인 규정·주차 설정) */

  function api(){ return window.INVITE_API || ''; }
  function ls(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
  function myCode(){ return ls(window.INVITE_CODE_KEY || 'sangrokInviteCode'); }
  function myDevice(){ return ls(window.INVITE_DEVICE_KEY || 'sangrokDeviceId'); }

  function parse(s){
    try{
      var d = JSON.parse(s);
      if(d && (d.terms && d.terms.length)) return d;
      if(d && (d.rules || d.parking || (d.links && Object.keys(d.links).length))) return d;  /* v125 */
      if(d && (d.waterproof || d.ment || d.snps)) return d;                              /* v169 */
    }catch(e){}
    return null;
  }

  /* 자리표시자 → 실제 링크 / 다시 잠금 */
  function fillLinks(){
    var nodes = document.querySelectorAll('[data-sec-link]');
    var links = (DATA && DATA.links) || {};
    for(var i = 0; i < nodes.length; i++){
      var a = nodes[i];
      var url = links[a.getAttribute('data-sec-link')];
      if(url){
        a.setAttribute('href', url);
        a.textContent = url;
        a.setAttribute('title', url);
        a.removeAttribute('aria-disabled');
        if(a.classList) a.classList.remove('pc-locked');
      }else{
        a.removeAttribute('href');
        a.removeAttribute('title');
        a.textContent = PLACEHOLDER;
        a.setAttribute('aria-disabled', 'true');
        if(a.classList) a.classList.add('pc-locked');
      }
    }
  }

  function notify(){
    var list = waiters; waiters = [];
    for(var i = 0; i < list.length; i++){ try{ list[i](DATA); }catch(e){} }
    for(var j = 0; j < listeners.length; j++){ try{ listeners[j](DATA); }catch(e){} }
  }

  function setData(d, source){
    DATA = { terms: d.terms || [], links: d.links || {}, rules: d.rules || null, parking: d.parking || null,
             waterproof: d.waterproof || null, ment: d.ment || null, snps: d.snps || null };   /* v169 */
    try{
      localStorage.setItem(KEY, JSON.stringify({
        v: 2,
        source: source || '',
        savedAt: new Date().toISOString(),
        links: DATA.links,
        terms: DATA.terms,
        rules: DATA.rules,
        parking: DATA.parking,
        waterproof: DATA.waterproof,
        ment: DATA.ment,
        snps: DATA.snps
      }));
    }catch(e){}
    fillLinks();
    notify();
  }

  function clear(){
    DATA = null;
    try{ localStorage.removeItem(KEY); }catch(e){}
    fillLinks();
    notify();
  }

  /* 서버 호출 — GET(CORS preflight 없음), fetch 가 막히면 JSONP */
  function call(params, cb){
    if(!api()){ cb(new Error('no_api')); return; }
    var parts = [], k;
    for(k in params){
      if(Object.prototype.hasOwnProperty.call(params, k)) parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
    }
    parts.push('_=' + Date.now());
    var url = api() + '?' + parts.join('&');
    var settled = false;
    function done(err, obj){ if(settled) return; settled = true; cb(err, obj); }

    function jsonp(){
      var name = 'sdJp' + Math.floor(Math.random() * 1e9).toString(36);
      var s = document.createElement('script');
      var fin = false;
      var t = setTimeout(function(){ end(new Error('timeout')); }, 12000);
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
    var t2 = setTimeout(function(){ try{ if(ctrl) ctrl.abort(); }catch(e){} }, 12000);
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

  /* 서버에서 다시 받아오기 — 실패하면 지금 가진 사본은 그대로 둡니다 */
  function refresh(done){
    var c = myCode(), d = myDevice();
    function back(err, data){ if(done){ try{ done(err, data); }catch(e){} } }
    if(!c || !d){ back(new Error('no_code')); return; }
    if(busy){ if(done) busy.then(function(v){ back(null, v); }, function(e){ back(e); }); return; }
    busy = new Promise(function(resolve, reject){
      call({ action: 'secureData', code: c, deviceId: d }, function(err, res){
        if(err || !res){ reject(err || new Error('no_res')); return; }
        if(!res.ok){
          /* 회수·타 기기 사용이면 이 기기의 사본도 지워 잠급니다 */
          if(res.reason === 'invalid' || res.reason === 'already_used') clear();
          reject(new Error(res.reason || 'error'));
          return;
        }
        setData({ terms: res.terms || [], links: res.links || {}, rules: res.rules || null,
                  parking: res.parking || null, waterproof: res.waterproof || null,
                  ment: res.ment || null, snps: res.snps || null }, res.version || '');
        resolve(DATA);
      });
    });
    busy.then(function(){ busy = null; }, function(){ busy = null; });
    busy.then(function(v){ back(null, v); }, function(e){ back(e); });
  }

  function whenReady(cb){
    if(DATA){ cb(DATA); return; }
    waiters.push(cb);
  }

  /* 시작 — 이 기기에 남은 사본이 있으면 바로 채웁니다 */
  (function boot(){
    var cached = parse(ls(KEY));
    if(cached) DATA = { terms: cached.terms || [], links: cached.links || {},
                        rules: cached.rules || null, parking: cached.parking || null,
                        waterproof: cached.waterproof || null, ment: cached.ment || null,
                        snps: cached.snps || null };
    fillLinks();
  })();

  return {
    get data(){ return DATA; },
    whenReady: whenReady,
    onData: function(cb){ if(typeof cb === 'function'){ listeners.push(cb); } return cb; },
    refresh: refresh,
    clear: clear,
    fillLinks: fillLinks,
    /* v133 — 보호 자료(Protected)가 같은 서버 호출 규칙(fetch → JSONP)을 쓰도록 열어 둡니다 */
    request: call
  };
})();
