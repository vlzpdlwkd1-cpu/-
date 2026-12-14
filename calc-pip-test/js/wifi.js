/* ══════════════════ v103 · 상단 📶 Wi-Fi — 센터 Wi-Fi QR (v133: 자료는 서버에서) ══════════════════
   · Wi-Fi 이름(SSID)·비밀번호·QR 원문은 공개 소스에 없습니다.
     초대코드를 통과한 기기만 서버(action=protectedData)에서 받아 그 자리에서 QR(SVG)로 그립니다.
   · 앱을 켜자마자 어느 탭에서든 상단 '📶 Wi-Fi' 한 번 → QR 두 장이 큼지막하게 뜨고, 누르면 더 크게 보입니다.
   · QR은 내장 인코더(qrcode-generator)로 그 자리에서 SVG로 그립니다 — 외부 요청·이미지 파일 없음. */
(function(){
  const btn = document.getElementById('wifiBtn');
  const modal = document.getElementById('wifiModal');
  if(!btn || !modal) return;
  const grid = document.getElementById('wfGrid');
  const noteEl = document.getElementById('wfNote');
  const closeBtn = document.getElementById('wfClose');
  const hasLib = (typeof qrcode === 'function');
  try { if(hasLib) qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; } catch(e){}

  /* 서버에서 받은 자료 — { note, nets:[{ssid,k,u}] } */
  let NET = [], NOTE = '';
  const QZ = 4; /* quiet zone(모듈 수) */
  const ESC = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* v2212 — 서버가 준 안내문(NOTE)을 붙이기 전에 위험한 것만 걸러 냅니다.
     (자료는 관리자 키로만 바뀌니 실위험은 낮지만, 키가 샜을 때 저장형 XSS → 키 탈취로 이어지지 않게.
      강조 같은 화면 모양(<b>)은 그대로 두고 스크립트·프레임·이벤트 속성·javascript: 주소만 지웁니다.) */
  function safeHtml(html){
    let s = String(html == null ? '' : html);
    s = s.replace(/<\s*(script|iframe|object|embed|frame|frameset|link|meta|base|form|math|foreignobject|animate|animatemotion|animatetransform|set|discard)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
    s = s.replace(/<\s*(script|iframe|object|embed|frame|frameset|link|meta|base|input|form|math|foreignobject|animate|animatemotion|animatetransform|set|discard)\b[^>]*>/gi, '');
    s = s.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    s = s.replace(/(href|src|action|formaction|xlink:href)\s*=\s*("|')?\s*(javascript|vbscript|data)\s*:[^"'>\s]*/gi, '$1="#"');
    return s;
  }

  /* 흑백 고대비 벡터 QR — 화면 배율과 상관없이 모서리가 살아 있습니다 */
  function qrSvg(text){
    if(!hasLib) return '';
    let qr;
    try { qr = qrcode(0, 'M'); qr.addData(String(text)); qr.make(); } catch(e){ return ''; }
    const n = qr.getModuleCount(), T = n + QZ * 2;
    let d = '';
    for(let r = 0; r < n; r++){
      let c = 0;
      while(c < n){
        if(!qr.isDark(r, c)){ c++; continue; }
        let len = 1;
        while(c + len < n && qr.isDark(r, c + len)) len++;
        d += 'M' + (c + QZ) + ' ' + (r + QZ) + 'h' + len + 'v1h-' + len + 'z';
        c += len;
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + T + ' ' + T + '" shape-rendering="crispEdges" role="img" aria-label="' + ESC(text) + '">' +
      '<rect width="' + T + '" height="' + T + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }

  function render(){
    grid.innerHTML = NET.map((it, i) =>
      '<button class="wm-card" type="button" data-i="' + i + '" aria-label="' + ESC(it.ssid) + ' QR 크게 보기">' +
        '<span class="wm-s">' + ESC(it.ssid) + '</span>' +
        '<span class="wm-q">' + qrSvg(it.u) + '</span>' +
        '<span class="wm-k">' + ESC(it.k || 'WPA') + ' · 탭하면 크게</span>' +
      '</button>').join('');
  }
  function notice(text){
    grid.innerHTML = '<div class="wm-lock">' + ESC(text) + '</div>';
  }
  /* 서버 자료를 화면에 — 이미 열려 있으면 바로 다시 그립니다 */
  function apply(d){
    if(d && d.nets && d.nets.length){
      NET = d.nets;
      NOTE = d.note || '';
      if(noteEl) noteEl.innerHTML = safeHtml(NOTE);   /* v2212 — 붙이기 전 위험한 태그만 걸러 냅니다 */
      if(!modal.hidden) render();
      return true;
    }
    NET = []; NOTE = '';
    if(noteEl) noteEl.textContent = '';
    if(!modal.hidden) notice(protectedHint());
    return false;
  }
  function protectedHint(){
    const st = (window.Protected && window.Protected.state) || 'idle';
    const err = (window.Protected && window.Protected.error) || '';
    if(st === 'loading') return '사내 자료를 불러오는 중입니다… 잠시만 기다려 주세요';
    if(st === 'locked') return '센터 Wi-Fi는 초대코드를 통과한 기기에서만 볼 수 있습니다';
    if(st === 'error') return err === 'nodata' ? '서버에 아직 Wi-Fi 자료가 올라가지 않았습니다'
      : '지금은 Wi-Fi 자료를 불러오지 못했습니다 · 잠시 뒤 [📶 Wi-Fi]를 다시 눌러 주세요';
    return '초대코드 인증 후 표시됩니다';
  }
  function unbig(){
    grid.classList.remove('big');
    Array.prototype.forEach.call(grid.querySelectorAll('.wm-card'), c => c.classList.remove('on'));
  }
  function open(){
    unbig();
    if(NET.length) render();
    else if(window.Protected && window.Protected.data && apply(window.Protected.data.wifi)){}
    else {
      notice(protectedHint());
      try { if(window.Protected && !window.Protected.data) window.Protected.refresh(); } catch(e){}
    }
    modal.hidden = false;
    try { if(navigator.vibrate) navigator.vibrate(6); } catch(e){}
  }
  function close(){ modal.hidden = true; }

  btn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', e => { if(e.target === modal) close(); });
  grid.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('.wm-card');
    if(!c) return;
    const on = c.classList.contains('on');
    unbig();
    if(!on){ c.classList.add('on'); grid.classList.add('big'); }
  });
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape' || modal.hidden) return;
    if(grid.classList.contains('big')){ unbig(); return; }
    close();
  });
  /* 인증 기기에 자료가 오면 (열려 있으면) 바로 그립니다 */
  document.addEventListener('sangteol:protected', e => { apply(e.detail && e.detail.wifi); });
  if(window.Protected && window.Protected.data) apply(window.Protected.data.wifi);

  /* v203 — 현장 퀵 뷰 왼쪽 카드가 같은 QR 원문으로 바로 그립니다(자료는 초대코드 서버 인증 그대로) */
  window.__wifiQR = { svg: qrSvg, open: open };
})();
