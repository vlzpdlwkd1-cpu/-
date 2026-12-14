/* ══════════════════ [v133] 보호 자료 · 09 업무교육자료 + 상단 📶 Wi-Fi ══════════════════
   · 09 본문(휴대폰 기초 · 진단툴 · 로그분석 · 디버그 · 충전·급방전)과
     상단 📶 Wi-Fi(SSID · 비밀번호 · QR 원문)는 공개 소스(index.html · js · css)에 없습니다.
     초대코드를 통과한 기기(sangrokInviteCode + sangrokDeviceId)만 서버 action=protectedData 에서 받습니다.
   · 한 번 받은 자료는 이 기기 localStorage(sangteolProtected.v1)에 두어 다음부터 바로 열립니다(끊겨도 표시).
   · 코드가 회수되거나 다른 기기에서 쓰이면 초대 잠금과 함께 이 사본도 지웁니다(Protected.clear).
   · 자료가 오거나 잠기면 document 에 'sangteol:protected'(detail: 자료 또는 null) 를 보내 화면이 그립니다. */
window.Protected = (function(){
  'use strict';
  var KEY = 'sangteolProtected.v1';
  var DATA = null, waiters = [], listeners = [], busy = null;
  var STATE = 'idle', ERR = '';

  function ls(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
  function myCode(){ return ls(window.INVITE_CODE_KEY || 'sangrokInviteCode'); }
  function myDevice(){ return ls(window.INVITE_DEVICE_KEY || 'sangrokDeviceId'); }
  function parse(s){
    try{
      var d = JSON.parse(s);
      if(d && (d.edu || d.wifi)) return d;
    }catch(e){}
    return null;
  }

  function emit(){
    var list = waiters; waiters = [];
    for(var i = 0; i < list.length; i++){ try{ list[i](DATA); }catch(e){} }
    for(var j = 0; j < listeners.length; j++){ try{ listeners[j](DATA); }catch(e){} }
    try{
      document.dispatchEvent(new CustomEvent('sangteol:protected', { detail: DATA }));
    }catch(e){}
  }

  function setData(d, source){
    DATA = { edu: d.edu || null, wifi: d.wifi || null, version: d.version || '', savedAt: new Date().toISOString() };
    try{
      localStorage.setItem(KEY, JSON.stringify({
        v: 1, source: source || '', savedAt: DATA.savedAt, version: DATA.version,
        edu: DATA.edu, wifi: DATA.wifi
      }));
    }catch(e){}
    STATE = 'ok'; ERR = '';
    emit();
  }

  function clear(){
    DATA = null; STATE = 'locked'; ERR = '';
    try{ localStorage.removeItem(KEY); }catch(e){}
    emit();
  }

  /* 받아 둔 사본 — 시작할 때 먼저 읽습니다 */
  (function boot(){
    var c = parse(ls(KEY));
    if(c){
      DATA = { edu: c.edu || null, wifi: c.wifi || null, version: c.version || '', savedAt: c.savedAt || '' };
      STATE = 'ok';
    }
  })();

  function refresh(done){
    function back(err, d){ if(typeof done === 'function'){ try{ done(err, d); }catch(e){} } }
    if(!myCode() || !myDevice()){ STATE = 'locked'; emit(); back(new Error('no_code')); return; }
    if(busy){
      busy.then(function(v){ back(null, v); }, function(e){ back(e); });
      return;
    }
    STATE = 'loading'; emit();
    busy = new Promise(function(resolve, reject){
      if(!window.SecureData || typeof window.SecureData.request !== 'function'){
        STATE = DATA ? 'ok' : 'error'; ERR = 'no_client'; emit();
        reject(new Error('no_client')); return;
      }
      window.SecureData.request({ action: 'protectedData', code: myCode(), deviceId: myDevice() },
        function(err, res){
          if(err || !res){
            STATE = DATA ? 'ok' : 'error'; ERR = 'net'; emit();
            reject(err || new Error('no_res')); return;
          }
          if(!res.ok){
            if(res.reason === 'invalid' || res.reason === 'already_used'){ clear(); reject(new Error(res.reason)); return; }
            STATE = DATA ? 'ok' : 'error'; ERR = res.reason || 'error'; emit();
            reject(new Error(res.reason || 'error')); return;
          }
          if(!res.edu && !res.wifi){
            STATE = DATA ? 'ok' : 'error'; ERR = 'nodata'; emit();
            reject(new Error('nodata')); return;
          }
          setData(res, res.version || '');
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

  /* 화면 스크립트가 모두 붙은 뒤 — 사본을 알리고, 인증된 기기면 조용히 새로 받습니다 */
  document.addEventListener('DOMContentLoaded', function(){
    emit();
    if(!DATA && myCode() && myDevice()) refresh();
  });

  return {
    get data(){ return DATA; },
    get state(){ return STATE; },
    get error(){ return ERR; },
    whenReady: whenReady,
    onData: function(cb){ if(typeof cb === 'function'){ listeners.push(cb); } return cb; },
    refresh: refresh,
    clear: clear
  };
})();
