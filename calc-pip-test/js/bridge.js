
/* ══════════════════ 로컬 브릿지 토큰 (v122) ══════════════════
   · PC 위젯(똑똑수첩 런처 v93+)이 앱 창을 열 때 주소에 ?bt=<32자 hex> 를 붙입니다.
   · 여기서 곧바로 읽어 메모리(window.BRIDGE_TOKEN)·sessionStorage 에 보관하고, 주소에서는
     history.replaceState 로 지웁니다 — 주소를 복사해도 토큰이 남지 않습니다.
   · 모든 브릿지 fetch(복사·메모·주차·창)는 헤더 X-Bridge-Token 으로 이 값을 보냅니다.
     → 다른 웹사이트는 이 값을 몰라 메모를 읽거나 파일을 지울 수 없습니다(v122 브릿지 잠금).
   · 파일로 연 화면·폰 브라우저에서는 토큰이 없어 브릿지가 401 을 줍니다 — 그때는 기존처럼
     '이 기기에만 저장'·브라우저 복사로 조용히 물러섭니다. */
/* 다른 스크립트가 먼저 불려도 안전하게 — 토큰이 없으면 빈 헤더를 돌려주는 기본값 */
window.BRIDGE_TOKEN = window.BRIDGE_TOKEN || '';
if(!window.bridgeHeaders){ window.bridgeHeaders = function(h){ return h || {}; }; }
(function(){
  'use strict';
  var KEY = 'sangteol.bridgeToken.v1';
  var t = '';
  try{
    var m = /[?&]bt=([0-9a-fA-F]{8,64})/.exec(String(location.search || ''));
    if(m) t = m[1];
  }catch(e){}
  if(t){
    try{ sessionStorage.setItem(KEY, t); }catch(e){}
    try{ history.replaceState(null, '', location.pathname + (location.hash || '')); }catch(e){}
  } else {
    try{ t = sessionStorage.getItem(KEY) || ''; }catch(e){ t = ''; }
  }
  window.BRIDGE_TOKEN = t;
  /* 브릿지 fetch 헤더 — 기존 헤더에 토큰만 더합니다 */
  window.bridgeHeaders = function(extra){
    var h = {};
    var k;
    if(extra){ for(k in extra){ if(Object.prototype.hasOwnProperty.call(extra, k)) h[k] = extra[k]; } }
    if(t) h['X-Bridge-Token'] = t;
    return h;
  };
})();
