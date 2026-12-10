
/* ══════════════════ 데이터 로더 (v74 · v82) ══════════════════
   큰 정적 데이터(예상수리비 · 방수 포인트)는 data/*.json 에서 불러옵니다. (용어집은 v123부터 서버 인증 내려받기)
   글자·가격 하나를 고쳐도 앱 전체(index.html)를 다시 받지 않아도 됩니다.
   · 단일 파일 배포본(상록센터_만능계산기.html)은 build_standalone.py 가 같은 내용을
     window.__SB_DATA__ 에 미리 넣어 두므로, 서버 없이 파일로 열어도 그대로 동작합니다.
   · 네트워크가 느리거나 끊기면 각 화면이 로딩·오류 표시와 '다시 불러오기'를 제공합니다. */
(function(){
  'use strict';
  var VER = 'v2210';

  /* ── v151 · 화면에 보이는 버전 ──
     안·캐시·주소는 v151 그대로 두고, 사람이 읽는 자리(홈 카드·앱 정보 카드)에만
     v1.5.1 처럼 마침표를 넣어 보여 줍니다. 세 자리 숫자가 아니면(예: v1.5.1) 그대로 돌려줍니다. */
  function fmtVer(v){
    var m = /^v(\d)(\d)(\d)$/.exec(String(v == null ? '' : v).trim());
    return m ? 'v' + m[1] + '.' + m[2] + '.' + m[3] : String(v == null ? '' : v).trim();
  }
  window.fmtVer = fmtVer;
  var EMB = window.__SB_DATA__ || {};
  var cache = {};
  function get(name){
    if(Object.prototype.hasOwnProperty.call(EMB, name)) return Promise.resolve(EMB[name]);
    if(cache[name]) return cache[name];
    var p = new Promise(function(resolve, reject){
      if(!window.fetch){ reject(new Error('no_fetch')); return; }
      var ctrl = null, opts = { cache: 'no-store', credentials: 'same-origin' };
      try{ if(window.AbortController){ ctrl = new AbortController(); opts.signal = ctrl.signal; } }catch(e){}
      var timer = setTimeout(function(){ try{ if(ctrl) ctrl.abort(); }catch(e){} reject(new Error('timeout')); }, 9000);
      fetch('data/' + name + '.json?v=' + VER, opts).then(function(res){
        if(!res || !res.ok) throw new Error('http');
        return res.json();
      }).then(function(json){
        clearTimeout(timer); resolve(json);
      }).catch(function(err){
        clearTimeout(timer); reject(err);
      });
    });
    cache[name] = p;
    /* 실패한 요청은 캐시에서 지워 '다시 불러오기'가 실제로 다시 시도하게 합니다 */
    p.catch(function(){ try{ delete cache[name]; }catch(e){} });
    return p;
  }
  function clear(name){
    if(name){ try{ delete cache[name]; }catch(e){} }
    else cache = {};
  }
  window.SB = { get: get, clear: clear, ver: VER };
})();
