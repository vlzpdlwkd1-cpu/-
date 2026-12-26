
/* ══════════════ [v129] 실사용 접속 카운터 ══════════════
   · 초대코드를 통과한 기기가 앱을 열면, 하루에 한 번만 서버(action=visit)에 '왔습니다'를 알립니다.
     서버는 숫자만 셉니다 — 오늘 접속 기기 수 · 최근 7일 활성 기기 수(비서실 대시보드에 표시).
   · 보내는 것: 초대코드 · 이 기기 ID · 앱 버전(v2212) 뿐입니다.
     (v2212 — GET 주소가 아니라 POST 본문으로 보냅니다. 주소에는 아무것도 남지 않습니다.)
     검색어·메모·입력 내용·개인정보는 보내지 않습니다(서버도 받지 않습니다).
   · 보낸 날짜는 이 기기 localStorage(sangteol.visitPing.v1)에 적어 두고, 같은 날에는 다시 부르지 않습니다.
   · 서버가 느리거나 막혀 실패해도 앱 사용에는 아무 영향이 없습니다 — 조용히 넘어갑니다. */
window.VisitPing = (function(){
  'use strict';
  var KEY = 'sangteol.visitPing.v1';
  var PING_VER = 'v22112';
  var busy = false;
  function ls(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function today(){
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function ping(){
    try{
      if(busy) return;
      var apiUrl = window.INVITE_API || '';
      var code = ls(window.INVITE_CODE_KEY || 'sangrokInviteCode');
      var dev  = ls(window.INVITE_DEVICE_KEY || 'sangrokDeviceId');
      var day  = today();
      if(!apiUrl || !code || !dev) return;              /* 아직 인증 전 기기 — 세지 않습니다 */
      if(ls(KEY) === day) return;                       /* 오늘 이미 알렸습니다 */
      if(!(window.fetch && window.Promise)) return;     /* 옛 브라우저 — 조용히 넘어갑니다 */
      busy = true;
      /* v2212 — 초대코드·기기ID 를 주소(쿼리)가 아니라 POST 본문으로 보냅니다. */
      var opts = { method: 'POST', cache: 'no-store', redirect: 'follow',
                   headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                   body: JSON.stringify({ action: 'visit', code: code, deviceId: dev, ver: PING_VER }) };
      var ctrl = null;
      try{ if(window.AbortController){ ctrl = new AbortController(); opts.signal = ctrl.signal; } }catch(e){}
      var timer = setTimeout(function(){ try{ if(ctrl) ctrl.abort(); }catch(e){} busy = false; }, 8000);
      fetch(apiUrl, opts)
        .then(function(r){ return r.text(); })
        .then(function(txt){
          clearTimeout(timer); busy = false;
          var body = String(txt).replace(/^\s*\)\]\}'[^\n]*\n/, '');
          var obj = null;
          try{ obj = JSON.parse(body); }catch(e){}
          if(obj && obj.ok){ lsSet(KEY, day); }     /* 성공한 날만 적습니다 — 실패하면 다음에 다시 */
        })
        .catch(function(){ clearTimeout(timer); busy = false; });
    }catch(e){ busy = false; }
  }
  return { ping: ping, key: KEY, ver: PING_VER };
})();
(function(){ try{ window.VisitPing.ping(); }catch(e){} })();
