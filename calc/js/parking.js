
/* ══════════════════ 07 주차할인 — 센터 주차 콘솔 ══════════════════
   · 주차 콘솔 API 는 다른 출처(github.io)의 브라우저 요청을 CORS 로 막습니다.
     그래서 이 PC 에서 켜 둔 똑똑수첩 위젯(런처)의 127.0.0.1:47391 /parcs 가 대신 호출합니다.
   · v125 — 콘솔 주소와 호출 경로는 이 파일에 없습니다. 초대코드를 통과한 기기가 서버(secureData)에서
     받아 온 parking 설정의 경로를 그대로 넘기고, 실제 주소는 런처가 자기 안에서 붙입니다.
   · 로그인 아이디·비밀번호는 이 기기(브라우저)에만 저장되고 서버로 가지 않습니다(로그아웃하면 삭제).
   · 실제 운영 계정의 할인권을 쓰는 '할인 적용'은 누르기 전에 한 번 더 확인합니다. */
(function(){
  'use strict';
  var BRIDGE = 'http://127.0.0.1:47391/parcs';
  var SK = 'sangrokParcs';
  var page = document.getElementById('page-park');
  if(!page) return;

  /* ── v125 — 주차 콘솔 호출 경로(서버 인증 기기만 받음) ──────────────
     window.SecureData.data.parking = { base:'…', paths:{ auth:'…', … } }
     설정이 아직 없으면 빈 값 → api() 가 안내 문구와 함께 멈춥니다(공개 HTML 에는 주소·경로가 없습니다). */
  function parkCfg(){
    var d = window.SecureData && window.SecureData.data;
    return (d && d.parking) ? d.parking : null;
  }
  function P(k){
    var c = parkCfg();
    return (c && c.paths && c.paths[k]) ? String(c.paths[k]) : '';
  }
  /* v128 — 콘솔 주소(base)도 서버 설정에서만 받습니다. 런처 v95 는 이 값을 받아 형식을 검사한 뒤
     대신 호출하고, 런처 v94 는 이 값을 무시하고 자기 주소를 씁니다(그래서 두 런처 모두에서 동작). */
  function PB(){
    var c = parkCfg();
    return (c && c.base) ? String(c.base) : '';
  }
  function cfgErr(){
    var e = new Error('parking-config');
    e.parkingConfig = true;
    return e;
  }

  var S = {
    id:'', pw:'', save:true, at:'', rt:'', exp:0,
    siteId:'', storeId:'', storeName:'', account:'',
    discounts:[], vehicles:[], history:{}, raw:'', raws:null, discountErr:'', bridge:null, booted:false, busy:false,
    msg:'', msgKind:'',   /* v2254 — 슬림바 인라인 주차 패널이 읽어 가는 마지막 안내 */
    lastApply:null,      /* v2279 — 방금 적용한 할인(슬림바 패널에 '적용 완료' 로 남겨 둡니다) */
    baseFree:0,          /* v22115 — 기본 무료 분(이 기기 localStorage · 기본 0분) */
    glow:{}              /* v22115 — 방금 적용 직후 표시(적용 전 → 적용 후 확정) */
  };

  function $(id){ return document.getElementById(id); }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  /* v177 — 비밀번호는 이 브라우저에 저장하지 않습니다.
     예전 판(평문 저장)으로 남아 있는 비밀번호는 이 기기에서 지우고, 아이디·리프레시 토큰만 남깁니다.
     토큰으로 다시 못 들어가면 그때 화면에서 비밀번호를 한 번 더 넣습니다. */
  function store(){
    try{
      var raw = localStorage.getItem(SK);
      var o = raw ? JSON.parse(raw) : null;
      if(o && o.id){
        S.id = o.id; S.save = o.save !== false; S.at = o.at || ''; S.rt = o.rt || ''; S.exp = o.exp || 0;
        if(o.pw){                                   /* 옛 저장본 — 평문 비밀번호 삭제 */
          try{
            localStorage.setItem(SK, JSON.stringify({ id:S.id, save:true, at:S.at, rt:S.rt, exp:S.exp }));
          }catch(e){}
        }
      }
    }catch(e){}
  }
  function persist(){
    try{
      if(!S.save || !S.id){ localStorage.removeItem(SK); return; }
      /* 비밀번호(pw)는 넣지 않습니다 — 화면을 새로 열면 토큰으로 다시 붙습니다 */
      localStorage.setItem(SK, JSON.stringify({ id:S.id, save:true, at:S.at, rt:S.rt, exp:S.exp }));
    }catch(e){}
  }
  function say(text, kind, second){
    /* v2254 — 슬림바 인라인 주차 패널도 같은 안내를 보여 줍니다(hud.js 가 state() 로 읽어감) */
    S.msg = text || ''; S.msgKind = kind || '';
    var el = second ? $('pkMsg2') : $('pkMsg');
    if(!el) return;
    el.textContent = text || '';
    el.className = 'pk-msg' + (kind ? ' ' + kind : '');
  }
  /* v99 — 단계별 원문을 한 번에 모아 둡니다(뒤에 부른 것이 앞의 원문을 지우지 않게). */
  function showRaw(o){
    try{
      if(!S.raws || typeof S.raws !== 'object') S.raws = {};
      var k = (o && o.step) ? String(o.step) : ('step' + (Object.keys(S.raws).length + 1));
      S.raws[k] = o;
      S.raw = JSON.stringify(S.raws, null, 1).slice(0, 20000);
      $('pkRaw').textContent = S.raw;
    }catch(e){}
  }
  /* v96 — 매장 정보(store.account)를 못 받으면 'API 원문 보기'를 저절로 펼쳐,
     스크롤·클릭 없이 담당자에게 보낼 JSON 원문이 바로 보이게 합니다. */
  function openDebug(){
    var el = $('pkDebug');
    if(!el) return;
    try{ el.open = true; }catch(e){ return; }
    try{
      setTimeout(function(){
        if(!el.open || !el.getClientRects().length) return;
        var page = document.getElementById('page-park');
        if(!page) return;
        var r = el.getBoundingClientRect(), p = page.getBoundingClientRect();
        if(r.bottom > p.bottom - 8) el.scrollIntoView({ block:'nearest' });
      }, 80);
    }catch(e){}
  }
  /* ── v99 — 응답 한 겹 더 감싸기 풀기 ─────────────────────────────
     주차 콘솔 게이트웨이는 응답 본문을 { status:200, meta:{...}, data:... } 로 한 겹 더 감싸 보냅니다
     (v95 매장 정보 · v97 차량 조회에서 확인). 할인 상품·크레딧·적용 내역·적용 결과는
     그 풀기가 빠져 있어 비어 보였습니다. 아래 세 함수가 어떤 모양이든 값을 찾아냅니다. */
  function levels(d){
    /* 응답 본문을 바깥 → 안쪽 순서의 배열로 폅니다. 문자열로 이중 인코딩된 본문도 풉니다. */
    var out = [], o = d, n = 0;
    while(n < 6){
      if(typeof o === 'string'){
        var t = o.trim();
        if(!t || (t.charAt(0) !== '{' && t.charAt(0) !== '[')) break;
        try{ o = JSON.parse(t); }catch(e){ break; }
        n++; continue;
      }
      out.push(o);
      if(o && typeof o === 'object' && !Array.isArray(o) && o.data !== undefined && o.data !== null){
        var nx = o.data;
        if(typeof nx === 'object'){ o = nx; n++; continue; }
        if(typeof nx === 'string'){
          var s = nx.trim();
          if(s && (s.charAt(0) === '{' || s.charAt(0) === '[')){
            try{ o = JSON.parse(s); n++; continue; }catch(e){}
          }
        }
      }
      break;
    }
    return out;
  }
  var LIST_KEYS = ['content','items','itemList','list','rows','records','results','resultList','result','data','discountItems','discountItemList','discountItemSecondaryList'];
  function pickList(d){
    var L = levels(d), i, k, v;
    for(i = 0; i < L.length; i++){ if(Array.isArray(L[i])) return L[i]; }
    for(i = L.length - 1; i >= 0; i--){
      var o = L[i];
      if(!o || typeof o !== 'object' || Array.isArray(o)) continue;
      for(k = 0; k < LIST_KEYS.length; k++){
        v = o[LIST_KEYS[k]];
        if(Array.isArray(v)) return v;
        if(v && typeof v === 'object'){
          var sub = pickList(v);
          if(sub && sub.length) return sub;
        }
      }
    }
    return [];
  }
  var NUM_KEYS = ['credit','storeCredit','creditAmount','remainCredit','remainAmount','balance','amount','value'];
  function pickNumber(d){
    var L = levels(d), i, k, v;
    function num(x){
      if(typeof x === 'number' && isFinite(x)) return x;
      if(typeof x === 'string' && x.trim() !== '' && isFinite(Number(x))) return Number(x);
      return null;
    }
    for(i = L.length - 1; i >= 0; i--){
      var o = L[i], n;
      n = num(o); if(n !== null) return n;
      if(!o || typeof o !== 'object' || Array.isArray(o)) continue;
      n = num(o.data); if(n !== null) return n;      /* { data: 12000 } */
      for(k = 0; k < NUM_KEYS.length; k++){ n = num(o[NUM_KEYS[k]]); if(n !== null) return n; }
    }
    return null;
  }
  function pickField(d, keys){
    var L = levels(d), i, k, v;
    for(i = 0; i < L.length; i++){
      var o = L[i];
      if(!o || typeof o !== 'object' || Array.isArray(o)) continue;
      for(k = 0; k < keys.length; k++){
        v = o[keys[k]];
        if(v !== undefined && v !== null && v !== '') return v;
      }
    }
    return '';
  }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  var WD = ['일','월','화','수','목','금','토'];
  /* v2281 — 시각 값이 없거나 이상하면 0 으로 돌려줍니다(숫자 ms · 숫자 문자열 · 날짜 문자열 모두 허용).
     전에는 입차 시각이 비면 durText 가 'NaN분' · fmtTime 이 1970년 을 찍어 화면이 깨졌습니다. */
  function toMs(v){
    if(v === null || v === undefined || v === '') return 0;
    if(typeof v === 'number') return (isFinite(v) && v > 0) ? v : 0;
    var s = String(v).trim();
    if(!s) return 0;
    if(/^\d+$/.test(s)){ var n = Number(s); return (isFinite(n) && n > 0) ? n : 0; }
    var t = new Date(s).getTime();
    return (isFinite(t) && t > 0) ? t : 0;
  }
  function fmtTime(ms){
    var t = toMs(ms);
    if(!t) return '-';
    var d = new Date(t);
    if(isNaN(d.getTime())) return '-';
    return d.getFullYear() + '.' + pad(d.getMonth()+1) + '.' + pad(d.getDate()) + ' (' + WD[d.getDay()] + ') ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function durText(ms){
    var t = toMs(ms);
    if(!t) return '';
    var m = Math.max(0, Math.floor((Date.now() - t) / 60000));
    var h = Math.floor(m / 60);
    m = m % 60;
    return (h > 0 ? h + '시간 ' : '') + m + '분';
  }
  /* v2281 — 차종(차량 모델) — 주차 콘솔 차량 조회 응답에 차종·모델 계열 필드가 오면 그대로 보여 줍니다.
     지금까지 확인된 응답과 MHP 콘솔 0.26.51 번들에는 차종 필드가 없고 inCarType 은
     입차유형(GENERAL/PERIOD)뿐이라, 없으면 빈 값으로 두어 화면에서 조용히 생략합니다. */
  var PK_CAR_KEYS = ['carTypeName','carModelName','vehicleModelName','carModel','vehicleModel',
                     'carKindName','carKind','modelName','carType','vehicleType','carName'];
  function carTypeOf(v){
    if(!v) return '';
    var inT = String(v.inCarType || '').toUpperCase();
    for(var i = 0; i < PK_CAR_KEYS.length; i++){
      var x = v[PK_CAR_KEYS[i]];
      if(x && typeof x === 'object') x = x.name || x.label || x.code || '';
      x = String(x == null ? '' : x).trim();
      if(!x) continue;
      var u = x.toUpperCase();
      if(u === inT || u === 'GENERAL' || u === 'PERIOD' || u === 'SEASON' || u === 'NONE') continue;
      return x;
    }
    return '';
  }
  /* v2281 — 입차유형 배지 글자. GENERAL → '입차중'(기존), SEASON/PERIOD → '정기권'.
     MHP 콘솔은 GENERAL/PERIOD 를 일반 차량 · 정기권 차량으로 부릅니다. */
  function inTypeLabel(v){
    var t = String((v && v.inCarType) || '').toUpperCase();
    if(!t || t === 'GENERAL' || t === 'NONE') return '입차중';
    if(t === 'SEASON' || t === 'PERIOD') return '정기권';
    return String(v.inCarType);
  }
  function jwtExp(tk){
    try{
      var p = String(tk).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      var o = JSON.parse(decodeURIComponent(escape(atob(p))));
      return Number(o.exp || 0) * 1000;
    }catch(e){ return 0; }
  }

  /* ── 런처 브릿지(/parcs) 호출 ────────────────────────────────── */
  /* v94 — 실패를 화면에 그대로 남겨 원인을 가릅니다.
     · 요청 자체가 안 나갔으면(fetch 예외 = Failed to fetch · CORS/PNA · 포트 닫힘) /ping 을 1.5초만 확인해
       '위젯은 살아 있는데 /parcs 만 막혔는지' '둘 다 막혔는지'를 구분합니다.
     · 화면 오류 끝에는 [상세: e.name: e.message · /ping 결과] 를 붙입니다. */
  var PING = 'http://127.0.0.1:47391/ping';
  function errDetail(e){
    if(!e) return 'unknown';
    var n = e.name ? String(e.name) : 'Error';
    var m = (e.message == null || e.message === '') ? '(메시지 없음)' : String(e.message);
    return n + ': ' + m;
  }
  function pingBridge(ms){
    return new Promise(function(resolve){
      var settled = false;
      function finish(o){ if(settled) return; settled = true; resolve(o); }
      if(!window.fetch){ finish({ ok:false, why:'no-fetch', detail:'fetch 없음' }); return; }
      var ctrl = null;
      try{ if(window.AbortController) ctrl = new AbortController(); }catch(e){}
      var timer = setTimeout(function(){
        try{ if(ctrl) ctrl.abort(); }catch(e){}
        finish({ ok:false, why:'timeout', detail:'Error: timeout (1500ms)' });
      }, ms || 1500);
      var opt = { method:'GET', cache:'no-store' };
      if(ctrl) opt.signal = ctrl.signal;
      fetch(PING, opt).then(function(r){
        return r.text().then(function(t){ return { status:r.status, text:t }; });
      }).then(function(o){
        clearTimeout(timer);
        var j = null;
        try{ j = JSON.parse(o.text); }catch(e){ j = null; }
        finish({ ok:true, status:o.status, json:j, text:String(o.text || '').slice(0, 400) });
      }).catch(function(e){
        clearTimeout(timer);
        finish({ ok:false, why:'fetch', detail:errDetail(e) });
      });
    });
  }
  function pingLine(p){
    if(!p) return '위젯 점검(/ping) 안 함';
    if(p.ok){
      var j = p.json || {};
      return '위젯 점검(/ping) 정상 — HTTP ' + p.status + ' · ver ' + (j.ver == null ? '?' : j.ver) + ' · parcs ' + (j.parcs == null ? '?' : j.parcs);
    }
    if(p.why === 'timeout') return '위젯 점검(/ping) 응답 없음 (1.5초 초과)';
    return '위젯 점검(/ping)도 실패 — ' + (p.detail || 'unknown');
  }
  function bridgeCall(payload, ms){
    return new Promise(function(resolve, reject){
      var settled = false;
      function done(ok, v){ if(settled) return; settled = true; if(ok) resolve(v); else reject(v); }
      if(!window.fetch || !window.JSON){ var ne = new Error('no-fetch'); ne.bridgePoint = 'fetch'; ne.bridgeOrig = 'Error: no-fetch'; done(false, ne); return; }
      var ctrl = null;
      try{ if(window.AbortController) ctrl = new AbortController(); }catch(e){}
      var timer = setTimeout(function(){
        try{ if(ctrl) ctrl.abort(); }catch(e){}
        var te = new Error('timeout'); te.bridgePoint = 'timeout'; done(false, te);
      }, ms || 15000);
      var opt = { method:'POST', headers: window.bridgeHeaders({ 'Content-Type':'application/json' }), body: JSON.stringify(payload) };
      if(ctrl) opt.signal = ctrl.signal;
      fetch(BRIDGE, opt).then(function(r){
        clearTimeout(timer);
        if(!r.ok){ var he = new Error('bridge-' + r.status); he.bridgePoint = 'http'; he.httpStatus = r.status; throw he; }
        return r.json().catch(function(err){
          var je = new Error('bridge-json'); je.bridgePoint = 'json'; je.bridgeOrig = errDetail(err); throw je;
        });
      }).then(function(j){ clearTimeout(timer); done(true, j); }).catch(function(e){
        clearTimeout(timer);
        if(settled) return;                      /* timeout 으로 이미 끝난 요청 */
        if(e && (e.bridgePoint === 'http' || e.bridgePoint === 'json')){ done(false, e); return; }
        pingBridge(1500).then(function(p){
          var ne = new Error('fetch-fail');
          ne.bridgePoint = 'fetch';
          ne.bridgePing = p;
          ne.bridgeOrig = errDetail(e);
          done(false, ne);
        });
      });
    });
  }
  /* api(method, path, {token, json, form, timeout}) → {status, data} */
  function api(method, path, opt){
    opt = opt || {};
    if(!path){ return Promise.reject(cfgErr()); }   /* v125 — 서버 설정(경로) 없음 */

    var payload = { method: method, path: path };
    if(PB()) payload.base = PB();          /* v128 — 런처 v95 는 이 주소로 호출합니다(형식 검사는 런처가) */
    if(opt.token) payload.token = opt.token;
    if(opt.json) payload.json = opt.json;
    if(opt.form) payload.form = opt.form;
    return bridgeCall(payload, opt.timeout || 15000).then(function(j){
      if(!j || j.ok === false){
        var err = new Error((j && j.error) || 'bridge');
        /* v128 — 런처 v95 가 주소(base)를 못 받았거나 형식이 틀렸을 때 → 서버 설정을 다시 받습니다 */
        if(j && j.error === 'base') err.parkingConfig = true;
        err.bridgeDown = true;
        throw err;
      }
      S.bridge = true;
      var data = null;
      try{ data = j.body ? JSON.parse(j.body) : null; }catch(e){ data = { __text: j.body }; }
      return { status: Number(j.status || 0), data: data };
    }).catch(function(e){
      if(e && e.bridgeDown) S.bridge = false;
      throw e;
    });
  }
  function errText(r){
    var d = r && r.data;
    if(!d) return '요청이 실패했습니다 (HTTP ' + (r ? r.status : '?') + ')';
    var msg = pickField(d, ['error_description','resultMessage','error','message','errorMessage']);
    return msg || ('HTTP ' + r.status);
  }
  function bridgeHint(e){
    /* v177 — 저장하지 않는 비밀번호를 쓰는 흐름: 토큰이 만료됐으면 다시 넣게 안내 */
    if(e && e.needPassword) return '로그인이 풀렸습니다 · 아이디와 비밀번호를 한 번 더 넣어 주세요.';
    var det = e && e.bridgeOrig ? e.bridgeOrig : errDetail(e);
    /* v125 — 서버에서 주차 설정(호출 경로)을 아직 못 받은 경우 */
    if(e && e.parkingConfig){
      try{ if(window.SecureData) window.SecureData.refresh(); }catch(x){}
      return '주차 설정을 서버에서 받아오는 중입니다.\n초대코드 인증이 끝나면 바로 쓸 수 있습니다 — 잠시 뒤 다시 시도해 주세요.';
    }
    /* 브라우저가 요청을 못 보냈을 때 — /ping 결과까지 붙여 원인을 가릅니다 (v94) */
    if(e && e.bridgePoint === 'fetch'){
      var p = e.bridgePing;
      var t = '[상세: ' + det + ' · ' + pingLine(p) + ']';
      if(p && p.ok) t += '\n→ 위젯은 살아 있습니다. /parcs 요청만 브라우저에서 막혔습니다.';
      else if(p) t += '\n→ 위젯 브릿지(127.0.0.1:47391)에 닿지 않습니다. 위젯을 껐다 켜 주세요.';
      showRaw({ step:'bridge-diagnosis', url:BRIDGE, error:det, ping:(p || null) });
      return 'PC에서 똑똑수첩 위젯(런처)이 켜져 있어야 주차할인을 쓸 수 있습니다.\n위젯을 켠 뒤 다시 시도해 주세요.\n' + t;
    }
    if(e && (e.message === 'timeout')) return '응답이 없습니다. 위젯이 켜져 있는지 확인해 주세요.\n[상세: ' + det + ']';
    /* 위젯은 켜져 있는데(j.ok=false) 위젯 → 주차 서버 통신이 실패한 경우 — 실제 원인을 그대로 보여 줍니다 */
    if(e && e.bridgeDown && e.message && e.message !== 'bridge') return '주차 서버 연결 오류: ' + e.message + '\n[상세: ' + det + ']';
    return 'PC에서 똑똑수첩 위젯(런처)이 켜져 있어야 주차할인을 쓸 수 있습니다.\n위젯을 켠 뒤 다시 시도해 주세요.\n[상세: ' + det + ']';
  }

  /* ── 로그인 / 토큰 ──────────────────────────────────────────── */
  function login(id, pw){
    return api('POST', P('auth'), {
      form: { username: id, password: pw, grant_type: 'password' },
      timeout: 20000
    }).then(function(r){
      var d = r.data || {};
      if(r.status !== 200 || !d.access_token) throw new Error(errText(r));
      S.at = d.access_token; S.rt = d.refresh_token || ''; S.exp = jwtExp(S.at);
      persist();
      return true;
    });
  }
  function refresh(){
    if(!S.rt) return Promise.reject(new Error('no-refresh'));
    return api('POST', P('auth'), { form: { refresh_token: S.rt, grant_type: 'refresh_token' }, timeout: 20000 })
      .then(function(r){
        var d = r.data || {};
        if(r.status !== 200 || !d.access_token) throw new Error(errText(r));
        S.at = d.access_token; S.rt = d.refresh_token || S.rt; S.exp = jwtExp(S.at);
        persist();
        return true;
      });
  }
  function needPw(){
    var e = new Error('비밀번호를 한 번 더 넣어 주세요.');
    e.needPassword = true;
    return e;
  }
  function ensureToken(){
    if(S.at && S.exp && S.exp - Date.now() > 60000) return Promise.resolve(true);
    if(S.rt){ return refresh().catch(function(){ return S.pw ? login(S.id, S.pw) : Promise.reject(needPw()); }); }
    return S.pw ? login(S.id, S.pw) : Promise.reject(needPw());
  }
  /* 인증이 필요한 호출 — 401 이면 토큰을 새로 받아 한 번만 다시 시도 */
  function call(method, path, body, opt){
    opt = opt || {};
    return ensureToken().then(function(){
      return api(method, path, { token: S.at, json: body, timeout: opt.timeout });
    }).then(function(r){
      if(r.status === 401){
        return refresh().catch(function(){ return S.pw ? login(S.id, S.pw) : Promise.reject(needPw()); }).then(function(){
          return api(method, path, { token: S.at, json: body, timeout: opt.timeout });
        });
      }
      return r;
    });
  }

  /* ── 매장 정보 · 할인 상품 · 크레딧 ─────────────────────────── */
  function loadStore(){
    return call('GET', P('store')).then(function(r){
      var d = r.data || {};
      showRaw({ step:'store', status:r.status, data:d });
      if(r.status !== 200){ openDebug(); throw new Error(errText(r)); }
      /* v95 — 서버가 { data:{...} } · [{...}] · { result:{...} } 로 한 겹 더 감싸 보내는 경우를 풉니다.
         (주차 콘솔도 매장 정보 응답을 s.data 로 한 번 더 꺼내 씁니다) */
      var u = (d && d.data && typeof d.data === 'object') ? (Array.isArray(d.data) ? d.data[0] : d.data)
            : (Array.isArray(d) ? d[0] : (d && d.result && typeof d.result === 'object' ? d.result : d)) || {};
      function pick(obj, keys){
        if(!obj || typeof obj !== 'object') return '';
        for(var i = 0; i < keys.length; i++){
          var v = obj[keys[i]];
          if(v !== undefined && v !== null && v !== '') return v;
        }
        return '';
      }
      var K_SITE = ['siteId','site_id','site'], K_STORE = ['storeId','store_id','store'], K_NAME = ['name','storeName','store_name'];
      S.siteId  = pick(u, K_SITE)  || pick(d, K_SITE)
                || (u.site  && (u.site.siteId  || u.site.id))  || (d.site  && (d.site.siteId  || d.site.id))  || '';
      S.storeId = pick(u, K_STORE) || pick(d, K_STORE)
                || (u.store && (u.store.storeId || u.store.id)) || (d.store && (d.store.storeId || d.store.id)) || '';
      /* site/store 가 문자열 id 로만 온 경우 */
      if(typeof S.siteId === 'object')  S.siteId  = S.siteId.siteId  || S.siteId.id  || '';
      if(typeof S.storeId === 'object') S.storeId = S.storeId.storeId || S.storeId.id || '';
      S.storeName = pick(u, K_NAME) || pick(d, K_NAME)
                || (u.store && u.store.name) || (d.store && d.store.name) || '내 매장';
      S.account = pick(u, ['account','userId','userName']) || pick(d, ['account','userId','userName']) || S.id;
      if(!S.siteId || !S.storeId){
        /* v96 — '이 계정에서 매장 정보…' 가 났을 때 API 원문을 자동으로 펼칩니다 */
        openDebug();
        throw new Error('이 계정에서 매장 정보(siteId·storeId)를 찾지 못했습니다. 응답: ' + JSON.stringify(d).slice(0, 240));
      }
      return true;
    });
  }
  function loadDiscounts(){
    return call('GET', P('discounts') + encodeURIComponent(S.siteId) + '/' + encodeURIComponent(S.storeId))
      .then(function(r){
        var raw = r && r.data;
        var ok = !!r && (r.status === 200 || r.status === 201);
        var list = ok ? pickList(raw) : [];
        S.discounts = list;
        S.discountErr = '';
        showRaw({ step:'discounts', status:r ? r.status : 0, siteId:S.siteId, storeId:S.storeId, count:list.length, data:list, raw: list.length ? undefined : raw });
        if(!ok){
          S.discountErr = '할인 상품을 불러오지 못했습니다 (' + errText(r) + ') · 아래 「API 원문 보기」를 펼쳐 담당자에게 보내 주세요.';
          openDebug();
        } else if(!list.length){
          S.discountErr = '할인 상품 목록이 비어 있습니다. 아래 「API 원문 보기」를 펼쳐 담당자에게 보내 주세요.';
          openDebug();
        }
        /* 이미 조회해 둔 차량이 있으면 할인 칸을 바로 다시 그립니다 */
        if(S.vehicles && S.vehicles.length){
          renderList();
          Object.keys(S.history || {}).forEach(function(k){ renderHistory(k); });
        }
        return list;
      });
  }
  function loadCredit(){
    return call('GET', P('credit') + encodeURIComponent(S.siteId) + '/' + encodeURIComponent(S.storeId))
      .then(function(r){
        var v = pickNumber(r && r.data);
        $('pkCredit').innerHTML = '스토어 크레딧 ' + (v == null ? '-' : ('<b>' + Number(v).toLocaleString('ko-KR') + '원</b>'));
        showRaw({ step:'credit', status:r ? r.status : 0, value:v, raw: v == null ? (r && r.data) : undefined });
      }).catch(function(){ $('pkCredit').textContent = ''; });
  }
  function discountLabel(it){
    var name = it.discountItemName || it.name || '할인';
    var base = (it.discountBases && it.discountBases[0]) || {};
    var unit = '';
    if(base.ratioType === 'T') unit = base.ratioValue + '분';
    else if(base.ratioType === 'D') unit = base.ratioValue + '일';
    else if(base.ratioType === 'M') unit = base.ratioValue + '개월';
    else if(base.ratioType === 'P') unit = base.ratioValue + '%';
    return { name: name, unit: unit, price: it.storeSellPrice };
  }
  function remainText(it){
    var lp = it.limitPolicy || {};
    if(lp.limitTermsType === 'MONTH') return '이번 달 말까지 ' + (lp.remainingCount != null ? lp.remainingCount : 0) + '개';
    if(lp.limitTermsType === 'DAY') return '오늘까지 ' + (lp.remainingCount != null ? lp.remainingCount : 0) + '개';
    return '제한없음';
  }

  /* ══════════ v22115 — 무료 시간 요약(적용 전 → 적용 후) · 계정 할인 한도 ══════════
     · 'use.list'(적용 내역) 행의 ratioType/ratioValue × 적용 매수(appliedCount) 를 합쳐
       실제 적용된 무료 분을 계산합니다(CANCEL 행은 뺌 · ratioType 'T' = 분만).
     · '적용 후' 는 지금 고른 할인권 × 매수 미리보기를 더한 값 — 적용이 끝나면 loadHistory 합으로 확정됩니다.
     · 기본 무료 분은 API 에 없는 값이라 이 기기의 localStorage(기본 0분)에서만 읽습니다.
     · 우리 계정 한도: 최대 3시간 — 2시간 할인 1회 + 1시간 할인 1회. 초과 선택은 막지 않고 안내만 합니다. */
  var BASE_FREE_KEY = 'sangrokParkBaseFree';
  var QUOTA_MAX_MIN = 180;
  var QUOTA_CAP_TX = '계정 할인 한도 최대 3시간 · 2시간×1 + 1시간×1';
  function loadBaseFree(){
    var n = 0;
    try{ n = parseInt(localStorage.getItem(BASE_FREE_KEY), 10); }catch(e){ n = 0; }
    if(!isFinite(n) || n < 0) n = 0;
    if(n > 600) n = 600;
    S.baseFree = Math.floor(n);
    return S.baseFree;
  }
  function saveBaseFree(v){
    var n = parseInt(v, 10);
    if(!isFinite(n) || n < 0) n = 0;
    if(n > 600) n = 600;
    S.baseFree = Math.floor(n);
    try{ localStorage.setItem(BASE_FREE_KEY, String(S.baseFree)); }catch(e){}
    return S.baseFree;
  }
  function fmtMin(m){
    m = Math.max(0, Math.round(Number(m) || 0));
    var h = Math.floor(m / 60), r = m % 60;
    if(h && r) return h + '시간 ' + r + '분';
    if(h) return h + '시간';
    return r + '분';
  }
  /* 적용 매수 — 실제 응답은 appliedCount, 옛 모사·다른 판은 applyCount (v22115: appliedCount 우선) */
  function rowCount(r){
    var raw = (r && r.appliedCount != null && r.appliedCount !== '') ? r.appliedCount : (r && r.applyCount);
    var n = Number(raw);
    if(!isFinite(n) || n < 1) n = 1;
    return Math.max(1, Math.floor(n));
  }
  function discountById(itemId){
    var list = S.discounts || [];
    for(var i = 0; i < list.length; i++){
      if(String(list[i].discountItemId) === String(itemId)) return list[i];
    }
    return null;
  }
  function itemMinutes(it){
    var b = (it && it.discountBases && it.discountBases[0]) || {};
    return b.ratioType === 'T' ? (Number(b.ratioValue) || 0) : 0;
  }
  /* 적용 내역 한 행의 무료 분 타입·값 — 행에 직접 있으면 그것, 없으면 같은 이름의 할인 상품에서 찾습니다 */
  function ratioOf(r){
    if(!r || typeof r !== 'object') return { type:'', value:0 };
    if(r.ratioType){ return { type:String(r.ratioType), value:Number(r.ratioValue) || 0 }; }
    var bs = r.discountBases || r.bases || null;
    if(Array.isArray(bs) && bs.length && bs[0]){
      return { type:String(bs[0].ratioType || ''), value:Number(bs[0].ratioValue) || 0 };
    }
    if(r.discountBase && typeof r.discountBase === 'object'){
      return { type:String(r.discountBase.ratioType || ''), value:Number(r.discountBase.ratioValue) || 0 };
    }
    var nm = String(r.discountItemName || r.name || '');
    var list = S.discounts || [];
    for(var i = 0; i < list.length; i++){
      if(String(list[i].discountItemName || '') === nm){
        var b = (list[i].discountBases && list[i].discountBases[0]) || {};
        return { type:String(b.ratioType || ''), value:Number(b.ratioValue) || 0 };
      }
    }
    return { type:'', value:0 };
  }
  function clearGlow(vid){
    if(S.glow && S.glow[String(vid)]){ delete S.glow[String(vid)]; }
  }
  function freeInfo(vid, selItemId, selCount, nowMs){
    vid = String(vid == null ? '' : vid);
    var v = null;
    (S.vehicles || []).forEach(function(x){ if(String(x._id || x.id) === vid) v = x; });
    var inMs = v ? toMs(v.inTime) : 0;
    var known = inMs > 0;
    var now = (nowMs != null && isFinite(nowMs)) ? Number(nowMs) : Date.now();
    var parked = known ? Math.max(0, Math.floor((now - inMs) / 60000)) : 0;
    var rows = S.history ? S.history[vid] : null;
    var loading = (rows === undefined || rows === null);
    rows = rows || [];
    var base = Number(S.baseFree) || 0;
    var applied = 0, used120 = 0, used60 = 0, lines = [];
    rows.forEach(function(r){
      if(String((r && r.discountUseState) || '') === 'CANCEL') return;
      var ra = ratioOf(r), c = rowCount(r);
      var nm = String((r && r.discountItemName) || '할인');
      if(ra.type === 'T' && ra.value > 0){
        applied += ra.value * c;
        if(ra.value === 120) used120 += c;
        if(ra.value === 60) used60 += c;
        lines.push({ name:nm, min:ra.value, count:c });
      } else {
        lines.push({ name:nm, min:0, count:c });
      }
    });
    var sel = null, add = 0, sel120 = 0, sel60 = 0;
    var it = selItemId ? discountById(selItemId) : null;
    if(it){
      var L = discountLabel(it);
      var val = itemMinutes(it);
      var cnt = Math.max(1, Math.min(20, parseInt(selCount, 10) || 1));
      sel = { id:String(selItemId), name:L.name, min:val, count:cnt };
      add = val * cnt;
      if(val === 120) sel120 = cnt;
      if(val === 60) sel60 = cnt;
    }
    /* 방금 적용한 직후: '적용 전' = 적용 직전 합, '적용 후' = 적용 내역 합 — 같은 선택을 또 더하지 않습니다 */
    var gl = S.glow ? S.glow[vid] : null;
    var just = !!(gl && sel && String(gl.itemId) === String(sel.id) && Number(gl.count) === Number(sel.count)
                  && applied >= Number(gl.add || 0));
    var before = just ? Number(gl.pre || 0) : (base + applied);
    var after = just ? (base + applied) : (base + applied + add);
    if(just){ add = 0; sel120 = 0; sel60 = 0; }
    var remain = known ? (after - parked) : null;
    var over = (remain != null && remain < 0) ? -remain : 0;
    var pillTx = '', pillCls = '';
    if(remain != null){
      if(over > 0){ pillTx = '무료 초과 ' + fmtMin(over); pillCls = 'over'; }
      else { pillTx = '추가 요금 0원'; pillCls = 'ok'; }
    }
    var parts = ['기본 무료 ' + fmtMin(base)];
    lines.forEach(function(x){ parts.push(x.name + ' ×' + x.count); });
    if(sel && !just) parts.push('선택 ' + sel.name + ' ×' + sel.count);
    if(known){
      parts.push('주차 ' + fmtMin(parked));
      parts.push(over > 0 ? ('무료 초과 ' + fmtMin(over)) : ('남은 무료 ' + fmtMin(Math.max(0, remain))));
    }
    var subTx = parts.join(' · ');
    /* 계정 할인 한도 — 최대 3시간(2시간×1 + 1시간×1). 막지 않고 안내만 */
    var t120 = used120 + sel120, t60 = used60 + sel60;
    var overQuota = (t120 > 1) || (t60 > 1) || ((applied + add) > QUOTA_MAX_MIN);
    var doneAll = (used120 >= 1 && used60 >= 1);
    var rem120 = Math.max(0, 1 - used120), rem60 = Math.max(0, 1 - used60);
    var leftParts = [];
    if(rem120 > 0) leftParts.push('2시간×' + rem120);
    if(rem60 > 0) leftParts.push('1시간×' + rem60);
    var quotaState, quotaLeftTx;
    if(doneAll){
      quotaState = overQuota ? 'warn' : 'done';
      quotaLeftTx = '한도 완료 (3시간)' + (overQuota ? ' · 추가 선택은 한도 초과예요' : '');
    } else if(overQuota){
      quotaState = 'warn';
      var why;
      if(sel120 > 0 && used120 >= 1) why = '이미 2시간 할인을 적용했어요';
      else if(sel60 > 0 && used60 >= 1) why = '이미 1시간 할인을 적용했어요';
      else if(sel120 > 1) why = '2시간 할인은 1번만 가능해요';
      else if(sel60 > 1) why = '1시간 할인은 1번만 가능해요';
      else why = '계정 한도 3시간을 넘는 선택이에요';
      quotaLeftTx = why + ' — 남은 할인: ' + leftParts.join(' + ');
    } else {
      quotaState = 'ok';
      quotaLeftTx = '남은 할인: ' + leftParts.join(' + ');
    }
    return { vid:vid, known:known, loading:loading, base:base, applied:applied, add:add,
             before:before, after:after, parked:parked, remain:remain, over:over,
             beforeTx:('무료 ' + fmtMin(before)), afterTx:('총 ' + fmtMin(after) + ' 무료'),
             pillTx:pillTx, pillCls:pillCls, subTx:subTx,
             quotaCapTx:QUOTA_CAP_TX, quotaLeftTx:quotaLeftTx, quotaState:quotaState,
             quotaOver:overQuota, quotaDone:doneAll, used120:used120, used60:used60,
             sel:sel, just:just };
  }
  function footHtml(fi){
    var pill = fi.loading
      ? '<span class="pk-ft-pill wait">내역 확인 중…</span>'
      : (fi.pillTx ? '<span class="pk-ft-pill ' + esc(fi.pillCls) + '">' + esc(fi.pillTx) + '</span>' : '');
    var sub = fi.loading ? '할인 내역 불러오는 중…' : fi.subTx;
    var quota = fi.loading
      ? '<div class="pk-ft-quota"><span class="pk-ft-cap">' + esc(fi.quotaCapTx) + '</span></div>'
      : '<div class="pk-ft-quota ' + esc(fi.quotaState) + '"><span class="pk-ft-cap">' + esc(fi.quotaCapTx) + '</span>' +
        '<span class="pk-ft-left">' + esc(fi.quotaLeftTx) + '</span></div>';
    return '<div class="pk-ft-r1">' +
        '<span class="pk-ft-tag">무료 시간</span>' +
        '<span class="pk-ft-pair bef"><i>적용 전</i><b>' + esc(fi.beforeTx) + '</b></span>' +
        '<span class="pk-ft-arr" aria-hidden="true">→</span>' +
        '<span class="pk-ft-pair aft"><i>적용 후</i><b>' + esc(fi.afterTx) + '</b></span>' +
        pill + '</div>' +
      '<div class="pk-ft-sub">' + esc(sub) + '</div>' + quota;
  }
  function footFor(vid, itemId, count){ return footHtml(freeInfo(vid, itemId, count)); }
  function updateFoot(card){
    if(!card) return;
    var el = card.querySelector('.pk-ft');
    if(!el) return;
    var vid = card.getAttribute('data-id') || '';
    var radio = card.querySelector('input[type="radio"]:checked');
    var inp = card.querySelector('.pk-count');
    el.innerHTML = footFor(vid, radio ? radio.value : '', inp ? inp.value : 1);
  }
  function updateFootVid(vid){
    var list = $('pkList');
    if(!list) return;
    list.querySelectorAll('.pk-v').forEach(function(card){
      if(String(card.getAttribute('data-id')) === String(vid)) updateFoot(card);
    });
  }
  function refreshBaseFreeUI(){
    var bf = $('pkBaseFree');
    if(!bf) return;
    var v = String(S.baseFree);
    var has = false;
    for(var i = 0; i < bf.options.length; i++){ if(bf.options[i].value === v){ has = true; break; } }
    if(!has){ var o = document.createElement('option'); o.value = v; o.textContent = v + '분'; bf.appendChild(o); }
    bf.value = v;
  }
  function refreshAllFeet(){
    (S.vehicles || []).forEach(function(x){ updateFootVid(x._id || x.id); });
  }

  /* ── 화면 ─────────────────────────────────────────────────── */
  function renderShell(){
    $('pkStore').textContent = S.storeName || '내 매장';
    $('pkWho').textContent = (S.account ? S.account + ' · ' : '') + '자동 로그인 중';
  }
  function renderList(){
    var box = $('pkList');
    if(!S.vehicles.length){
      box.innerHTML = '<div class="pk-empty">' + (S.lastQuery ? '입차 중인 차량이 없습니다. 번호를 다시 확인해 주세요.' : '4자리 차량번호를 입력하면 입차 중인 차량이 나옵니다.') + '</div>';
      return;
    }
    var html = '';
    S.vehicles.forEach(function(v, idx){
      var id = v._id || v.id || ('v' + idx);
      var plate = v.plateNumber || v.plate || v.vehicleNumber || '-';
      var img = v.inImageUri || v.imageUri || v.inImageUrl || '';
      var isGen = !v.inCarType || v.inCarType === 'GENERAL' || v.inCarType === 'NONE';
      var tag = '<span class="pk-tag' + (isGen ? ' gray' : '') + '">' + esc(inTypeLabel(v)) + '</span>';
      var inMs = toMs(v.inTime);
      var ct = carTypeOf(v);
      var oneOpen = (S.vehicles.length === 1);
      var firstId = (S.discounts && S.discounts.length) ? S.discounts[0].discountItemId : '';
      html += '<div class="pk-v' + (oneOpen ? ' open' : '') + '" data-id="' + esc(id) + '">' +
        '<div class="pk-vh"><span class="pk-plate">' + esc(plate) + '</span>' + tag +
          '<button class="pk-mini pk-vact" type="button" data-act="toggle">' + (oneOpen ? '할인 닫기' : '할인 열기') + '</button></div>' +
        '<div class="pk-vbody">' +
          (img ? '<img class="pk-img" src="' + esc(img) + '" alt="입차 사진" loading="lazy" onerror="this.style.display=\'none\'">' : '') +
          '<div class="pk-vmeta">' +
            (inMs ? '<div>입차 <b>' + fmtTime(inMs) + '</b></div>' : '') +
            (inMs ? '<div>주차 <b>' + durText(inMs) + '</b></div>' : '') +
            (ct ? '<div>차종 <b>' + esc(ct) + '</b></div>' : '') +
          '</div>' +
        '</div>' +
        '<div class="pk-ft" data-ft="' + esc(id) + '">' + footFor(id, firstId, 1) + '</div>' +
        '<div class="pk-dl" data-dl="' + esc(id) + '">' + discountBoxHtml(id) + '</div>' +
      '</div>';
    });
    box.innerHTML = html;

    box.querySelectorAll('[data-act="toggle"]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var card = btn.closest('.pk-v');
        card.classList.toggle('open');
        btn.textContent = card.classList.contains('open') ? '할인 닫기' : '할인 열기';
      });
    });
    box.querySelectorAll('.pk-again').forEach(function(btn){
      btn.addEventListener('click', function(){
        if(btn.disabled) return;
        btn.disabled = true;
        btn.textContent = '불러오는 중…';
        loadDiscounts().catch(function(){}).then(function(){
          S.discounts = S.discounts || [];
          renderList();
          Object.keys(S.history || {}).forEach(function(k){ renderHistory(k); });
        });
      });
    });
    box.querySelectorAll('.pk-apply-btn').forEach(function(btn){
      btn.addEventListener('click', function(){ onApply(btn); });
    });
    /* v22115 — 선택 상품·매수 변경 → '적용 후' 미리보기 실시간 갱신 */
    box.querySelectorAll('.pk-v').forEach(function(card){
      var cid = card.getAttribute('data-id') || '';
      card.querySelectorAll('input[type="radio"]').forEach(function(r){
        r.addEventListener('change', function(){ clearGlow(cid); updateFoot(card); });
      });
      var ci = card.querySelector('.pk-count');
      if(ci) ci.addEventListener('input', function(){ clearGlow(cid); updateFoot(card); });
    });
    box.querySelectorAll('.pk-qty button').forEach(function(btn){
      btn.addEventListener('click', function(){
        var inp = btn.parentNode.querySelector('input');
        var n = parseInt(inp.value, 10) || 1;
        n = btn.getAttribute('data-d') === '-' ? Math.max(1, n - 1) : Math.min(20, n + 1);
        inp.value = String(n);
        var card = btn.closest('.pk-v');
        if(card){ clearGlow(card.getAttribute('data-id')); updateFoot(card); }
      });
    });
  }
  function discountBoxHtml(vid){
    if(!S.discounts || !S.discounts.length){
      return '<div class="pk-empty" style="padding:10px">' +
        esc(S.discountErr || '할인 상품을 불러오지 못했습니다. 아래 「API 원문 보기」를 펼쳐 담당자에게 보내 주세요.') +
        '<br><button class="pk-mini pk-again" type="button" style="margin-top:8px">다시 불러오기</button></div>';
    }
    var h = '';
    S.discounts.forEach(function(it, i){
      var L = discountLabel(it);
      h += '<label class="pk-opt"><input type="radio" name="pkopt_' + esc(vid) + '" value="' + esc(it.discountItemId) + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<span class="nm">' + esc(L.name) + '</span>' +
        '<span class="rt">' + (L.price != null ? Number(L.price).toLocaleString('ko-KR') + '원' : '') + (L.unit ? '<br>' + esc(L.unit) : '') + '<br>' + esc(remainText(it)) + '</span></label>';
    });
    h += '<div class="pk-apply">' +
      '<div class="pk-qty"><button type="button" data-d="-" aria-label="줄이기">−</button><input class="pk-count" type="text" inputmode="numeric" value="1" aria-label="매수"><button type="button" data-d="+" aria-label="늘리기">+</button></div>' +
      '<input class="pk-memo" type="text" maxlength="40" placeholder="메모(선택)" aria-label="메모">' +
      '<button class="pk-btn sm pk-apply-btn" type="button" data-vid="' + esc(vid) + '">할인 적용</button>' +
      '</div>' +
      '<div class="pk-hist" data-hist="' + esc(vid) + '"></div>';
    return h;
  }
  function renderHistory(vid){
    var box = page.querySelector('[data-hist="' + vid + '"]');
    if(!box) return;
    var rows = S.history[vid] || [];
    if(!rows.length){ box.innerHTML = ''; return; }
    var ST = { WAIT:'미사용', FINISH:'사용완료', CANCEL:'적용 취소' };
    var h = '';
    rows.forEach(function(r){
      var st = r.discountUseState || '';
      h += '<div class="pk-hrow"><span class="st ' + esc(st) + '">' + esc(ST[st] || st) + '</span>' +
        '<span>' + esc(r.discountItemName || '할인') + ' ×' + esc(rowCount(r)) + '</span>' +
        '<span style="margin-left:auto">' + fmtTime(r.applyTime) + '</span></div>';
    });
    box.innerHTML = h;
  }
  function loadHistory(v){
    var vid = v._id || v.id;
    var q = '?inId=' + encodeURIComponent(vid) + '&inOrderId=' + encodeURIComponent(v.lastOrderId || '');
    return call('GET', P('useList') + encodeURIComponent(S.siteId) + '/' + encodeURIComponent(S.storeId) + q)
      .then(function(r){
        var list = (r && (r.status === 200 || r.status === 201)) ? pickList(r.data) : [];
        S.history[vid] = list;
        if(r && r.status !== 200 && r.status !== 201){
          showRaw({ step:'useList', status:r.status, inId:vid, raw:r.data });
        }
        renderHistory(vid);
        updateFootVid(vid);   /* v22115 — 적용 내역이 오면 '적용 전/후 총 무료 시간' 확정 */
        pkNotify();      /* v2279 — 슬림바 패널이 적용 내역을 다시 그리게 알립니다 */
      }).catch(function(){});
  }
  /* v2279 — 슬림바 인라인 주차 패널(hud.js)이 다시 그리도록 알리는 신호 */
  function pkNotify(){
    try{ if(typeof CustomEvent === 'function') window.dispatchEvent(new CustomEvent('parkquick:state')); }catch(e){}
  }

  /* ── 조회 ─────────────────────────────────────────────────── */
  /* v2254 — Promise 를 돌려줍니다(슬림바 인라인 주차 패널이 조회 끝난 뒤 다시 그립니다). */
  function search(){
    if(S.busy) return Promise.resolve(false);
    var plate = ($('pkPlate').value || '').replace(/\D/g, '').slice(0, 4);
    $('pkPlate').value = plate;
    if(plate.length !== 4){ say('4자리 차량번호를 입력해 주세요.', 'err', true); $('pkPlate').focus(); return Promise.resolve(false); }
    S.busy = true;
    $('pkSearchBtn').disabled = true;
    say('조회 중입니다…', '', true);
    S.lastQuery = true;
    var from = new Date(); from.setHours(0,0,0,0);
    var q = '?sortBy=inTime-1&searchType=NOT_OUT&plateNumber=' + encodeURIComponent(plate) +
            '&inTimeGTE=' + from.getTime() + '&inTimeLTE=' + (from.getTime() + 86400000 - 1) + '&rows=20';
    return call('GET', P('traffic') + encodeURIComponent(S.siteId) + q, null, { timeout: 20000 })
      .then(function(r){
        var d = r.data || {};
        /* v97 — 실제 응답은 { meta:{count}, data:{ content:[...] } } 로 한 겹 더 감싸 옵니다.
           안쪽 data 를 먼저 풀어야 meta.count 가 있어도 목록이 비지 않습니다. */
        var inner = (d && d.data && typeof d.data === 'object') ? d.data : d;
        var list = inner.content || inner.items || d.content || d.items ||
                   (Array.isArray(inner) ? inner : (Array.isArray(d) ? d : []));
        S.vehicles = list.map(function(v){ return v; });
        S.glow = {};      /* v22115 — 새 조회에서는 '방금 적용' 표시를 비웁니다 */
        showRaw({ step:'traffic', status:r.status, meta:d.meta || null, content:list, raw: list.length ? undefined : d });
        if(r.status !== 200) throw new Error(errText(r));
        renderList();
        if(!list.length) say('입차 중인 차량이 없습니다.', 'err', true);
        else {
          say(list.length + '대를 찾았습니다.', 'ok', true);
          list.forEach(function(v){ loadHistory(v); });
        }
      }).catch(function(e){
        say(e && e.message && e.message.indexOf('HTTP') === 0 ? e.message : bridgeHint(e), 'err', true);
        return false;
      }).then(function(){ S.busy = false; $('pkSearchBtn').disabled = false; return (S.vehicles || []).length; });
  }

  /* ── v138 — 좁은 미니창에서도 잘리지 않는 확인 창 ──
     브라우저 기본 confirm 은 이 창(폭 360)보다 넓게 그려져 [확인]·[취소]가 화면 밖으로 밀렸습니다.
     앱 안에서 직접 그리는 창으로 바꾸고, 폭을 화면 폭에 맞춰(최대 100vw - 24px) 묶습니다.
     · Enter = 확인 · Esc·바깥 클릭 = 취소 · 버튼은 항상 두 개가 한 줄에 보입니다. */
  function askBox(opt){
    opt = opt || {};
    return new Promise(function(resolve){
      var old = document.querySelector('.adlg');
      if(old){ try{ old.parentNode.removeChild(old); }catch(e){} }
      var wrap = document.createElement('div');
      wrap.className = 'adlg';
      wrap.setAttribute('role', 'presentation');
      var items = (opt.items || []).map(function(t){ return '<li>' + esc(String(t)) + '</li>'; }).join('');
      wrap.innerHTML =
        '<div class="adlg-box" role="dialog" aria-modal="true" aria-labelledby="adlgT">' +
          '<h3 class="adlg-t" id="adlgT">' + esc(opt.title || '확인') + '</h3>' +
          '<p class="adlg-msg">' + esc(opt.msg || '') + '</p>' +
          (items ? '<ul class="adlg-list">' + items + '</ul>' : '') +
          '<div class="adlg-btns">' +
            '<button class="adlg-no" type="button">' + esc(opt.cancel || '취소') + '</button>' +
            '<button class="adlg-ok' + (opt.danger ? ' danger' : '') + '" type="button">' + esc(opt.ok || '확인') + '</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);
      var done = false;
      function end(v){
        if(done) return;
        done = true;
        document.removeEventListener('keydown', onKey, true);
        try{ document.body.removeChild(wrap); }catch(e){}
        resolve(!!v);
      }
      function onKey(e){
        if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); end(false); }
        else if(e.key === 'Enter'){ e.preventDefault(); e.stopPropagation(); end(true); }
      }
      wrap.querySelector('.adlg-ok').addEventListener('click', function(){ end(true); });
      wrap.querySelector('.adlg-no').addEventListener('click', function(){ end(false); });
      wrap.addEventListener('click', function(e){ if(e.target === wrap) end(false); });
      document.addEventListener('keydown', onKey, true);
      setTimeout(function(){
        var b = wrap.querySelector('.adlg-ok');
        if(b){ try{ b.focus({ preventScroll: true }); }catch(e){} }
      }, 30);
    });
  }
  window.__askBox = askBox;      /* 다른 화면에서도 같은 창을 쓸 수 있게 열어 둡니다 */

  /* ── 할인 적용 (운영 계정의 할인권을 씁니다 — 한 번 더 확인) ── */
  /* v2254 — 알맹이를 따로 뺐습니다: 06 탭(onApply)과 슬림바 인라인 주차 패널(window.__parkQuick.apply)
     이 같은 길을 씁니다. 확인 창은 부르는 쪽이 띄우고, 여기서는 실제 요청만 보냅니다. */
  function applyCore(vid, itemId, count, memo, btn){
    var v = null;
    S.vehicles.forEach(function(x){ if(String(x._id || x.id) === String(vid)) v = x; });
    if(!v) return Promise.reject(new Error('적용할 차량을 다시 선택해 주세요.'));
    var it = null;
    S.discounts.forEach(function(x){ if(String(x.discountItemId) === String(itemId)) it = x; });
    var L = it ? discountLabel(it) : { name:'할인' };
    count = Math.max(1, Math.min(20, parseInt(count, 10) || 1));
    memo = String(memo || '').slice(0, 40);
    if(S.busy) return Promise.reject(new Error('이미 처리 중입니다 — 잠시 뒤 다시 눌러 주세요.'));
    /* v22115 — 적용 직전 합('적용 전')을 기억해 두었다가, 성공 뒤 loadHistory 합을 '적용 후' 로 확정합니다 */
    var preTotal = 0;
    try{ preTotal = freeInfo(String(vid), null, 1).before; }catch(e){ preTotal = 0; }
    S.busy = true;
    if(btn){ btn.disabled = true; btn.textContent = '적용 중…'; }
    return call('PUT', P('use') + encodeURIComponent(S.siteId) + '/' + encodeURIComponent(itemId),
       { inId: v._id || v.id, inOrderId: v.lastOrderId || '', applyCount: count, memo: memo })
      .then(function(r){
        var raw = r && r.data;
        showRaw({ step:'use', status:r ? r.status : 0, result:pickField(raw, ['resultCd','resultCode','resultMessage','message']), data:raw });
        var cd = String(pickField(raw, ['resultCd','resultCode']) || '');
        var ok = !!r && (r.status === 200 || r.status === 201) && (!cd || cd.toUpperCase() === 'SUCCESS');
        if(!ok) throw new Error(errText(r));
        var msg = L.name + (L.unit ? '(' + L.unit + ')' : '') + ' ' + count + '매를 적용했습니다.';
        say(msg, 'ok', true);
        /* v2279 — 마지막 적용 기록을 남겨 슬림바 패널 차량 카드에 '적용 완료' 로 계속 보여 줍니다 */
        S.lastApply = { vid: String(vid), plate: String(v.plateNumber || v.plate || v.vehicleNumber || ''),
                        name: L.name, unit: L.unit || '', count: count, at: Date.now(), msg: msg };
        S.glow[String(vid)] = { itemId: String(itemId), count: count, pre: preTotal,
                                add: (itemMinutes(it) || 0) * count };
        pkNotify();
        loadHistory(v);
        loadCredit();
        return { ok: true, msg: msg, name: L.name, count: count };
      })
      .catch(function(e){
        var m = (e && e.message && e.message.indexOf('HTTP') === 0) ? e.message : bridgeHint(e);
        say(m, 'err', true);
        var err = new Error(m); err.parkMsg = m;
        throw err;
      })
      .then(function(x){ S.busy = false; if(btn){ btn.disabled = false; btn.textContent = '할인 적용'; } return x; },
            function(e){ S.busy = false; if(btn){ btn.disabled = false; btn.textContent = '할인 적용'; } throw e; });
  }

  function onApply(btn){
    var vid = btn.getAttribute('data-vid');
    var card = btn.closest('.pk-v');
    var v = null;
    S.vehicles.forEach(function(x){ if(String(x._id || x.id) === String(vid)) v = x; });
    if(!v){ say('적용할 차량을 다시 선택해 주세요.', 'err', true); return; }
    var radio = card.querySelector('input[type="radio"]:checked');
    if(!radio){ say('할인 상품을 선택해 주세요.', 'err', true); return; }
    var itemId = radio.value;
    var it = null;
    S.discounts.forEach(function(x){ if(String(x.discountItemId) === String(itemId)) it = x; });
    var count = parseInt(card.querySelector('.pk-count').value, 10) || 1;
    var memo = (card.querySelector('.pk-memo').value || '').slice(0, 40);
    var L = it ? discountLabel(it) : { name:'할인' };
    var plate = v.plateNumber || v.plate || '';
    var q = plate + ' 차량에 ' + L.name + (L.unit ? '(' + L.unit + ')' : '') + ' ' + count + '매를 적용할까요?';
    askBox({
      title: '할인 적용',
      msg: q,
      items: ['실제 매장 할인권이 차감됩니다.', '취소는 아래 적용 내역에서 할 수 있습니다.'],
      ok: '할인 적용'
    }).then(function(yes){
      if(!yes) return;
      applyCore(vid, itemId, count, memo, btn).catch(function(){});
    });
  }

  /* ── 로그인/로그아웃 ──────────────────────────────────────── */
  function showLogin(){
    $('pkLoginCard').hidden = false;
    $('pkMain').hidden = true;
    if(S.id){ $('pkId').value = S.id; $('pkId').readOnly = false; }
    /* v177 — 저장해 둔 비밀번호는 없습니다. 빈 칸으로 두고 필요할 때만 입력합니다. */
  }
  function showMain(){
    $('pkLoginCard').hidden = true;
    $('pkMain').hidden = false;
    renderShell();
  }
  function doLogin(id, pw, save){
    /* 저장은 로그인이 실제로 성공한 뒤에만 합니다(login() 안의 persist) */
    S.id = id; S.pw = pw; S.save = !!save;
    S.raws = {}; S.discountErr = '';
    say('로그인 중입니다…');
    return login(id, pw)
      .then(loadStore)
      .then(function(){ showMain(); return Promise.all([loadDiscounts(), loadCredit()]); })
      .then(function(){
        say('', '');
        setTimeout(function(){ try{ $('pkPlate').focus(); }catch(e){} }, 120);
      });
  }
  function logout(){
    var tk = S.at;
    var done = function(){
      S.at = ''; S.rt = ''; S.exp = 0;
      S.siteId = ''; S.storeId = ''; S.storeName = ''; S.discounts = []; S.vehicles = []; S.history = {}; S.lastApply = null;
      persist();
      if(!S.save) { /* 저장하지 않기로 했으면 지금 지웁니다 */ }
      try{ localStorage.removeItem(SK); }catch(e){}
      S.id = ''; S.pw = '';
      $('pkPw').value = ''; $('pkPlate').value = '';
      $('pkList').innerHTML = '<div class="pk-empty">4자리 차량번호를 입력하면 입차 중인 차량이 나옵니다.</div>';
      showLogin();
      say('로그아웃했습니다.', 'ok');
    };
    if(!tk){ done(); return; }
    api('POST', P('logout'), { token: tk }).then(done).catch(done);
  }

  /* ── 시작 ─────────────────────────────────────────────────── */
  function boot(){
    if(S.booted) return;
    loadBaseFree();
    refreshBaseFreeUI();
    /* v125 — 주차 콘솔 호출 경로는 초대코드 인증 기기만 서버에서 받습니다.
       아직 없으면(받는 중) 화면을 채우지 않고, 받아 오면 그때 이어서 시작합니다. */
    if(!parkCfg()){
      say('주차 설정을 서버에서 받아오는 중입니다…', '');
      try{ if(window.SecureData) window.SecureData.refresh(); }catch(e){}
      if(window.SecureData && window.SecureData.onData && !S.cfgWait){
        S.cfgWait = true;
        window.SecureData.onData(function(){ if(parkCfg()){ S.booted = false; boot(); } });
      }
      return;
    }
    S.booted = true;
    store();
    if(S.id && S.rt){
      /* v177 — 비밀번호 대신 리프레시 토큰으로 다시 붙습니다. 토큰이 만료됐으면 로그인 화면으로. */
      say('로그인 유지 중입니다…');
      refresh().then(function(){ S.save = true; return loadStore(); })
        .then(function(){ showMain(); return Promise.all([loadDiscounts(), loadCredit()]); })
        .then(function(){ say('', ''); })
        .catch(function(e){
          showLogin();
          say('다시 로그인해 주세요.', 'err');
        });
    } else {
      showLogin();
    }
  }

  $('pkGo').addEventListener('click', function(){
    var id = ($('pkId').value || '').trim();
    var pw = $('pkPw').value || '';
    if(!id){ say('아이디를 입력해 주세요.', 'err'); $('pkId').focus(); return; }
    if(!pw){ say('비밀번호를 입력해 주세요.', 'err'); $('pkPw').focus(); return; }
    $('pkGo').disabled = true;
    doLogin(id, pw, $('pkSave').checked).catch(function(e){
      var m = (e && e.message) ? e.message : '';
      if(/invalid_grant|Bad credentials|사용자|비밀번호/i.test(m)) say('아이디 또는 비밀번호가 맞지 않습니다.', 'err');
      else if(m.indexOf('HTTP') === 0) say(m, 'err');
      else say(bridgeHint(e), 'err');
    }).then(function(){ $('pkGo').disabled = false; });
  });
  $('pkPw').addEventListener('keydown', function(e){ if(e.key === 'Enter') $('pkGo').click(); });
  /* 위젯 연결 점검 (v94) — 로그인 없이 이 PC 의 런처 브릿지가 살아 있는지 /ping 만으로 확인 */
  if($('pkPing')) $('pkPing').addEventListener('click', function(){
    var out = $('pkPingOut');
    if(out) out.textContent = '확인 중…';
    pingBridge(1500).then(function(p){
      if(out) out.textContent = p.ok
        ? ('정상 · 위젯 v' + ((p.json && p.json.ver) || '?') + ' · /parcs ' + ((p.json && p.json.parcs) || '?'))
        : (p.why === 'timeout' ? '응답 없음(1.5초)' : '실패 — ' + (p.detail || 'unknown'));
      showRaw({ step:'ping', ok:p.ok, status:p.status || 0, why:p.why || '', detail:p.detail || '', body:p.text || '' });
    });
  });
  $('pkOut').addEventListener('click', function(){
    askBox({
      title: '로그아웃',
      msg: '로그아웃할까요?',
      items: ['저장된 아이디·비밀번호도 이 기기에서 지워집니다.'],
      ok: '로그아웃',
      danger: true
    }).then(function(yes){ if(yes) logout(); });
  });
  $('pkForm').addEventListener('submit', function(e){ e.preventDefault(); search(); });
  $('pkPlate').addEventListener('input', function(){
    var v = ($('pkPlate').value || '').replace(/\D/g, '').slice(0, 4);
    if(v !== $('pkPlate').value) $('pkPlate').value = v;
    if(v.length === 4) search();
  });
  window.__pkBoot = boot;   /* 탭 전환기(show)가 이 화면으로 바꿀 때 부릅니다 */

  /* v22115 — 기본 무료 시간(분) 설정: 이 기기에만 저장 · 기본 0분(운영 기본값을 바꾸지 않음) */
  loadBaseFree();
  refreshBaseFreeUI();
  if($('pkBaseFree')) $('pkBaseFree').addEventListener('change', function(){
    saveBaseFree(this.value);
    refreshBaseFreeUI();
    refreshAllFeet();
    pkNotify();
  });

  /* ══════════ v2254 — 슬림바 인라인 주차 패널용 얇은 창구 ══════════
     승규 님 12-18 `[#63419] 주차나 계산기 등 누르면 아예 창이 새로 열리는 느낌인데 … 다 똑같이 구현해줘`.
     hud.js 가 [🅿 주차] 를 눌렀을 때 #hudDrop 안에서 이 화구를 불러 같은 일을 합니다(창 전환 없음).
     · open() — 아직 부팅 전이면 부팅(토큰 자동 로그인)하고, 로그인돼 있으면 할인 상품을 새로 받아 옵니다
     · search(plate) — 06 탭과 똑같은 4자리 조회
     · apply(vid, itemId, count, memo) — 실제 할인권 차감(부르는 쪽이 한 번 더 확인)
     · 아이디·리프레시 토큰은 이 기기에만 있고 서버로 나가지 않습니다. */
  function pkVehicles(){
    return (S.vehicles || []).map(function(v){
      var id = String(v._id || v.id || '');
      var inMs = toMs(v.inTime);
      var dur = inMs ? durText(inMs) : '';
      var img = String(v.inImageUri || v.imageUri || v.inImageUrl || '');
      /* v2281 — 차종(carType) · 경과 시간(elapsed '1시간 10분 경과') · 입차 시각(inText) · 입차 사진(img)을
         슬림바 주차 패널 카드가 미니창(06 주차할인)과 같은 내용으로 그릴 수 있게 넘깁니다.
         값이 없으면 빈 문자열 · 0 으로 두어 hud.js 가 조용히 생략합니다. */
      return { id: id, plate: String(v.plateNumber || v.plate || v.vehicleNumber || '-'),
               inTime: inMs, inText: inMs ? fmtTime(inMs) : '',
               dur: dur, elapsed: dur ? (dur + ' 경과') : '',
               type: inTypeLabel(v), carType: carTypeOf(v), img: img };
    });
  }
  function pkDiscounts(){
    return (S.discounts || []).map(function(it){
      var L = discountLabel(it);
      return { id: String(it.discountItemId), name: L.name, unit: L.unit || '',
               price: (L.price == null ? null : Number(L.price)), remain: remainText(it) };
    });
  }
  function pkCredit(){
    var el = $('pkCredit');
    var tx = el ? String(el.textContent || '') : '';
    return tx.trim();
  }
  function pkHM(ms){
    var d = new Date(Number(ms));
    if(isNaN(d.getTime())) return '';
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  /* v2279 — 차량별 적용 내역(06 탭의 적용 내역과 같은 S.history)을 슬림바 패널에 넘깁니다 */
  function pkHistory(){
    var out = {};
    Object.keys(S.history || {}).forEach(function(k){
      out[k] = (S.history[k] || []).map(function(r){
        return { state: String(r.discountUseState || ''), name: String(r.discountItemName || '할인'),
                 count: rowCount(r), time: pkHM(r.applyTime) };
      });
    });
    return out;
  }
  function pkLastApply(){
    var a = S.lastApply;
    if(!a) return null;
    return { vid: String(a.vid), plate: String(a.plate || ''), name: String(a.name || '할인'),
             unit: String(a.unit || ''), count: Number(a.count || 1), at: pkHM(a.at), text: String(a.msg || '') };
  }
  window.__parkQuick = {
    state: function(){
      return { config: !!parkCfg(), booted: !!S.booted, login: !!(S.at || S.rt),
               saved: !!S.id, store: S.storeName || '', account: S.account || '',
               bridge: !!S.bridge, busy: !!S.busy, lastQuery: !!S.lastQuery,
               baseFree: Number(S.baseFree) || 0,
               vehicles: pkVehicles(), discounts: pkDiscounts(),
               history: pkHistory(), lastApply: pkLastApply(),
               msg: String(S.msg || ''), kind: String(S.msgKind || ''), credit: pkCredit() };
    },
    /* v22115 — 슬림바 주차 카드의 '적용 전/후 총 무료 시간' 과 계정 할인 한도 */
    freeInfo: function(vid, itemId, count){ return freeInfo(vid, itemId, count); },
    clearGlow: function(vid){ clearGlow(vid); return true; },
    open: function(){
      if(!parkCfg()){
        try{ if(window.SecureData) window.SecureData.refresh(); }catch(e){}
        return Promise.resolve(false);
      }
      if(!S.booted){ boot(); return Promise.resolve(false); }
      if(!S.at && !S.rt) return Promise.resolve(false);
      return loadDiscounts().catch(function(){}).then(function(){ return true; });
    },
    /* v2279 — 슬림바에서 할인 적용을 마치면 검색창(06 탭 #pkPlate 입력칸)만 비웁니다.
       v2277 의 reset() 은 입차 차량(S.vehicles)·적용 내역(S.history)·안내(S.msg)까지 지워
       아래쪽 차량 카드가 사라졌으므로, 이제 검색창만 비우고 아래 등록 결과는 그대로 둡니다.
       슬림바 패널의 검색창(PK.plate)은 hud.js 가 따로 비웁니다. 실패·오류 때는 부르지 않습니다. */
    clearPlate: function(){
      var el = $('pkPlate'); if(el) el.value = '';
      return true;
    },
    search: function(plate){
      var el = $('pkPlate');
      if(el) el.value = String(plate || '').replace(/\D/g, '').slice(0, 4);
      return search();
    },
    apply: function(vid, itemId, count, memo){ return applyCore(vid, itemId, count, memo, null); },
    label: function(itemId){
      var it = null;
      S.discounts.forEach(function(x){ if(String(x.discountItemId) === String(itemId)) it = x; });
      return it ? discountLabel(it) : null;
    }
  };
  var tabBtn = document.querySelector('.tab[data-tab="park"]');
  if(tabBtn) tabBtn.addEventListener('click', function(){ setTimeout(boot, 30); });
  if(page.classList.contains('on')) setTimeout(boot, 60);   /* 해시로 바로 열린 경우 */
})();
