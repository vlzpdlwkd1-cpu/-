/* ══════════════════ v135 · 모바일 한 손 퀵 뷰 (현장 응대용) ══════════════════
   · 스마트폰 폭(≤600px)에서만 아래 퀵 바가 보입니다. 누르면 아래에서 패널이 올라옵니다.
     PC(1280) · 위젯(860×760) 화면과 11개 탭은 이 파일이 아무것도 바꾸지 않습니다.
   · v157 — 머리 툴바 [🔍 검색] 바로 왼쪽의 전역 [⚡ 퀵뷰](qvTopBtn)도 같은 패널을 엽니다.
     어느 탭에서든 한 번에 열려서, 02 예상수리비까지 가지 않아도 됩니다.
   · 담긴 것
       ① 기종 검색 (검색창에 치면 바로 아래에 모델이 뜹니다)
       ② v203 — 검색창 아래 A안: 모델명/모델코드 + 용량 + 삼케플 컴팩트 카드 → 그 아래 사내 Wi-Fi QR 2장(5G·2.4G) 좌우
       ③ 핵심 수리비 카드 — 액정(반납/미반납) · 배터리 · 후면 · 메인보드 · 동시 교체 차감
       ④ 엄지 영역 원탭 — 수리모드(05) · 유심 안내(05) · 제보하기
   · 값은 02 예상수리비와 같은 단가표(window.__repairIndex · __repairQuick)에서만 옵니다.
     서버로 보내는 것은 없고, 고른 기종은 02 화면과 같은 선택으로 맞춥니다.
   · 카드를 누르면 그 금액 한 줄이 복사됩니다(현장에서 메신저에 붙여 넣기용). */
(function(){
  'use strict';
  var bar = document.getElementById('qvBar');
  var btn = document.getElementById('qvBtn');
  var panel = document.getElementById('qvPanel');
  /* v138 — 02 예상수리비 화면 위 [⚡ 퀵 뷰] (넓은 창·미니창 모두 보이는 버튼) */
  var rpBtn = document.getElementById('rpQvBtn');
  /* v157 — 머리 툴바의 전역 [⚡ 퀵뷰] (검색 버튼 옆 · 어느 탭에서든) */
  var topBtn = document.getElementById('qvTopBtn');
  if(!btn && !rpBtn && !topBtn) return;
  if(!panel) return;

  var scrim = document.getElementById('qvScrim');
  var closeBtn = document.getElementById('qvClose');
  var input = document.getElementById('qvQ');
  var clearBtn = document.getElementById('qvQClear');
  var resEl = document.getElementById('qvRes');
  var qrsEl = document.getElementById('qvQrs');
  var nameEl = document.getElementById('qvName');
  var codeEl = document.getElementById('qvCode');
  var capsEl = document.getElementById('qvCaps');
  var cardsEl = document.getElementById('qvCards');
  var cutsEl = document.getElementById('qvCuts');
  var toastEl = document.getElementById('qvToast');
  var noteEl = document.getElementById('qvNote');
  var cpEl = document.getElementById('qvCp');   /* v152 — 삼케플·임직원 토글 */

  var cur = '';        /* 지금 보고 있는 기종 코드 */
  var cap = '';        /* 메인보드 용량 */
  var hits = [];       /* 검색 결과 */
  var open = false;
  var toastTimer = 0;
  /* v152 — 삼케플(최소 자기부담금 3만 원) · 임직원 25% 할인 · 서로 배타 토글(다시 누르면 해제) */
  var CP_MIN = 30000, EMP_FACTOR = 0.75;
  var cpRate = 0, cpEmp = false;

  function won(n){ return (Number(n) || 0).toLocaleString('ko-KR'); }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function norm(s){ return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }
  function index(){ return (window.__repairIndex && window.__repairIndex()) || []; }
  function byCode(code){
    var list = index();
    for(var i = 0; i < list.length; i++){ if(list[i].model === code) return list[i]; }
    return null;
  }

  /* ── v203 — 사내 Wi-Fi QR 2장 (자료·인증은 상단 📶 Wi-Fi 와 같은 서버 자료 그대로) ──
     · 서버 자료의 nets 를 전부(최대 2개: 5G · 2.4G) 좌우로 그립니다 — 첫 번째만 그리던 것을 고쳤습니다.
     · 자료가 없으면 잠금 안내 카드 한 장, 있으면 그 자리에서 바로 QR 을 그립니다.
     · 카드를 누르면 기존 Wi-Fi 창(크게 보기)이 열립니다. */
  function wifiNets(){
    var d = (window.Protected && window.Protected.data) || null;
    var nets = (d && d.wifi && d.wifi.nets) || [];
    return nets.length ? nets.slice(0, 2) : [];
  }
  function bandOf(ssid){
    var s = String(ssid || '');
    if(/2\s*[._-]?\s*4/i.test(s)) return '2.4G';
    if(/5\s*g/i.test(s)) return '5G';
    return '';
  }
  function lockMsg(){
    var st = (window.Protected && window.Protected.state) || 'idle';
    return st === 'loading' ? '불러오는 중…'
      : st === 'locked' ? '초대코드 인증 후 표시'
      : st === 'error' ? '지금은 불러올 수 없어요'
      : 'Wi-Fi QR 준비 중';
  }
  function qrCard(net){
    var svg = (window.__wifiQR && window.__wifiQR.svg) ? window.__wifiQR.svg(net.u) : '';
    var band = bandOf(net.ssid);
    return '<button class="qva-qr" type="button" data-wifi="1" aria-haspopup="dialog" aria-controls="wifiModal"' +
      ' aria-label="' + esc(net.ssid || 'Wi-Fi') + ' QR 크게 보기">' +
      '<span class="qva-qr-h"><span aria-hidden="true">📶</span> Wi-Fi' + (band ? ' ' + band : '') + '</span>' +
      '<span class="qva-qr-b">' + (svg || ('<span class="qv-qr-lock"><b aria-hidden="true">🔒</b>' + esc(lockMsg()) + '</span>')) + '</span>' +
      '<span class="qva-qr-m">' + esc(net.ssid || 'Wi-Fi') + ' · 탭하면 크게</span></button>';
  }
  function renderQr(){
    if(!qrsEl) return;
    var nets = wifiNets();
    if(nets.length){
      qrsEl.setAttribute('data-count', String(nets.length));
      qrsEl.innerHTML = nets.map(qrCard).join('');
      return;
    }
    qrsEl.setAttribute('data-count', '0');
    qrsEl.innerHTML = '<button class="qva-qr wide" type="button" data-wifi="1" aria-haspopup="dialog" aria-controls="wifiModal" aria-label="센터 Wi-Fi QR 크게 보기">' +
      '<span class="qva-qr-h"><span aria-hidden="true">📶</span> Wi-Fi QR</span>' +
      '<span class="qva-qr-b"><span class="qv-qr-lock"><b aria-hidden="true">🔒</b>' + esc(lockMsg()) + '</span></span>' +
      '<span class="qva-qr-m">탭하면 크게</span></button>';
  }
  function openWifi(){
    if(window.__wifiQR && window.__wifiQR.open){ window.__wifiQR.open(); return; }
    var wb = document.getElementById('wifiBtn');
    if(wb){ try{ wb.click(); }catch(e){} }
  }

  /* ── 패널 열기/닫기 ── */
  var opener = null;
  function openPanel(from){
    if(open) return;
    open = true;
    opener = from || btn || rpBtn;
    panel.hidden = false;
    try{ document.body.classList.add('qv-open'); }catch(e){}
    if(btn) btn.setAttribute('aria-expanded', 'true');
    if(rpBtn) rpBtn.setAttribute('aria-expanded', 'true');
    if(topBtn) topBtn.setAttribute('aria-expanded', 'true');
    if(!cur){
      var last = (window.__repairSelected && window.__repairSelected()) || '';
      cur = last || ((index()[0] || {}).model || '');
    }
    renderAll();
    if(!wifiNets().length){ try{ if(window.Protected && !window.Protected.data) window.Protected.refresh(); }catch(e){} }
    try{ panel.querySelector('.qv-sheet').scrollTop = 0; }catch(e){}
  }
  function closePanel(focusBack){
    if(!open) return;
    open = false;
    panel.hidden = true;
    try{ document.body.classList.remove('qv-open'); }catch(e){}
    if(btn) btn.setAttribute('aria-expanded', 'false');
    if(rpBtn) rpBtn.setAttribute('aria-expanded', 'false');
    if(topBtn) topBtn.setAttribute('aria-expanded', 'false');
    setResults([], '');
    if(focusBack !== false && opener){ try{ opener.focus(); }catch(e){} }
  }

  function toast(msg){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.hidden = true; }, 1400);
  }

  /* ── 검색 ── */
  function match(q){
    var list = index(), k = norm(q), out = [];
    if(!k) return out;
    for(var i = 0; i < list.length && out.length < 8; i++){
      var m = list[i];
      var hay = norm(m.name + ' ' + m.model);
      var nameOnly = norm(m.name);
      if(hay.indexOf(k) >= 0 || (k.length > 1 && nameOnly.indexOf(k) >= 0)){
        out.push({ code:m.model, name:m.name, model:m.model, rank:(nameOnly.indexOf(k) === 0 ? 0 : 1) });
      }
    }
    out.sort(function(a, b){ return a.rank - b.rank; });
    return out;
  }
  function setResults(list, q){
    hits = list || [];
    if(!resEl) return;
    if(!q){ resEl.hidden = true; resEl.innerHTML = ''; if(input) input.setAttribute('aria-expanded', 'false'); return; }
    resEl.hidden = false;
    if(input) input.setAttribute('aria-expanded', 'true');
    if(!hits.length){
      resEl.innerHTML = '<div class="qv-res-e">"' + esc(q) + '" 로는 기종을 찾지 못했습니다.<br>' +
        '모델 코드(예: G991)나 이름(예: S21)으로 다시 적어 보세요.</div>';
      return;
    }
    resEl.innerHTML = hits.map(function(h, i){
      return '<button class="qv-res-i" type="button" role="option" data-i="' + i + '">' +
        '<b>' + esc(h.name) + '</b><i>' + esc(h.model) + '</i></button>';
    }).join('');
  }

  /* ── v152 — 부품 금액을 고객 부담금으로 바꾸기 ──
     · 삼케플 : 자기부담금 = max(3만 원, 금액 x 비율) · 금액이 3만 원 미만이면 적용 불가(원가)
     · 임직원 : 할인가 = round(금액 x 0.75) — 최소 3만 원 제한 없음 */
  function applyFor(n){
    n = Number(n) || 0;
    var out = { v:n, tag:'', why:'' };
    if(!(n > 0)) return out;
    if(cpEmp){
      out.v = Math.round(n * EMP_FACTOR);
      out.tag = '임직원 25%';
      out.why = '임직원 25% 할인가';
      return out;
    }
    if(cpRate > 0 && n >= CP_MIN){
      out.v = Math.max(CP_MIN, Math.round(n * cpRate / 100));
      out.tag = '삼케플 ' + cpRate + '%';
      out.why = '삼케플 ' + cpRate + '% 자기부담금';
      return out;
    }
    return out;
  }
  function tagOn(){ return !!(cpEmp || cpRate > 0); }
  function syncCp(){
    if(!cpEl) return;
    var bs = cpEl.querySelectorAll('[data-qcp]');
    for(var i = 0; i < bs.length; i++){
      var v = bs[i].getAttribute('data-qcp');
      var on = (v === 'emp') ? cpEmp : (cpRate > 0 && Number(v) === cpRate);
      bs[i].classList.toggle('on', on);
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  /* ── 핵심 수리비 카드 ── */
  function priceCard(key, label, val, sub){
    var a = applyFor(val);
    var bits = [sub, a.tag ? ('원가 ' + won(val) + '원') : ''].filter(Boolean).join(' · ');
    var copy = label + ' ' + won(a.v) + '원' + (a.why ? ' (' + a.why + ')' : '');
    return '<button class="qv-card" type="button" data-copy="' + esc(copy) + '">' +
      '<span class="qv-k">' + esc(label) + '</span>' +
      '<b>' + won(a.v) + '<i>원</i></b>' +
      (bits ? '<span class="qv-pv"><i>' + esc(bits) + '</i></span>' : '') +
    '</button>';
  }
  function renderCards(d){
    if(!cardsEl) return;
    if(!d){ cardsEl.innerHTML = '<div class="qv-empty">기종을 먼저 골라 주세요</div>'; return; }
    var html = '', n = 0;
    if(d.screen){
      var s = d.screen;
      if(s.two){
        var ar = applyFor(s.ret), ak = applyFor(s.keep);
        var why = ar.why || ak.why;
        var copy = '전면 액정 반납 ' + won(ar.v) + '원 · 미반납 ' + won(ak.v) + '원' + (why ? ' (' + why + ')' : '');
        html += '<button class="qv-card wide" type="button" data-copy="' + esc(copy) + '">' +
          '<span class="qv-k">전면 액정</span>' +
          '<span class="qv-pair">' +
            '<span class="qv-pv"><i>반납</i><b>' + won(ar.v) + '<i>원</i></b></span>' +
            '<span class="qv-pv"><i>미반납</i><b>' + won(ak.v) + '<i>원</i></b></span>' +
          '</span>' +
          (tagOn() ? '<span class="qv-pv"><i>원가 반납 ' + won(s.ret) + ' · 미반납 ' + won(s.keep) + '</i></span>' : '') +
        '</button>';
      } else {
        html += priceCard('전면 액정', '전면 액정', s.ret, '');
      }
      n++;
    }
    if(d.bat){ html += priceCard('배터리', '배터리', d.bat, ''); n++; }
    if(d.back){ html += priceCard('후면', '후면커버', d.back, ''); n++; }
    if(d.mb){ html += priceCard('메인보드', '메인보드' + (d.cap && d.caps.length > 1 ? ' ' + d.cap : ''), d.mb, ''); n++; }
    if(d.sub && d.sub.ret){ html += priceCard('서브 액정', '서브(커버) 액정', d.sub.ret, d.sub.two ? '반납가 기준' : ''); n++; }
    if(d.octa){ html += priceCard('옥타', '옥타 단품수리', d.octa, ''); n++; }
    if(!n) html = '<div class="qv-empty">이 기종은 등록된 부품 단가가 없습니다.<br>아래 [제보하기]로 알려 주세요.</div>';
    cardsEl.innerHTML = html;
  }
  function renderCuts(d){
    if(!cutsEl) return;
    var cuts = (d && d.cuts) || [];
    if(!cuts.length){ cutsEl.hidden = true; cutsEl.innerHTML = ''; return; }
    cutsEl.hidden = false;
    cutsEl.innerHTML = cuts.map(function(c){
      return '<span class="qv-cut">' + esc(c.label) + ' <b>-' + won(c.cut) + '원</b></span>';
    }).join('');
  }
  function renderCaps(d){
    if(!capsEl) return;
    var caps = (d && d.caps) || [];
    if(caps.length < 2 || !d.mb){ capsEl.hidden = true; capsEl.innerHTML = ''; return; }
    capsEl.hidden = false;
    capsEl.innerHTML = caps.map(function(c){
      return '<button class="qv-cap' + (c === d.cap ? ' on' : '') + '" type="button" data-cap="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
  }
  function renderAll(){
    if(!cardsEl) return;
    var d = (cur && window.__repairQuick) ? window.__repairQuick(cur, cap) : null;
    if(d){
      cap = d.cap || cap;
      if(nameEl) nameEl.textContent = d.name;
      if(codeEl) codeEl.textContent = d.model;
    } else {
      if(nameEl) nameEl.textContent = '–';
      if(codeEl) codeEl.textContent = '';
    }
    renderCaps(d);
    renderCards(d);
    renderCuts(d);
    renderQr();
    if(noteEl){
      noteEl.textContent = !d
        ? '기종을 고르면 핵심 수리비가 바로 나옵니다'
        : (cpEmp ? '임직원 25% 할인가 기준 · 카드를 누르면 그 금액이 복사됩니다'
        : (cpRate > 0 ? ('삼케플 ' + cpRate + '% 자기부담금 기준 · 최소 3만 원 · 3만 원 미만 부품은 적용 불가')
                      : '삼성전자서비스 공개 단가 · 카드를 누르면 그 금액이 복사됩니다'));
    }
    syncCp();
  }

  function select(code){
    if(!code) return;
    var m = byCode(code);
    if(!m) return;
    cur = code;
    cap = '';
    if(window.__repairJump) window.__repairJump(code);   /* 02 화면 선택도 같이 맞춥니다 */
    if(input){ input.value = ''; if(clearBtn) clearBtn.classList.remove('on'); }
    setResults([], '');
    renderAll();
    toast(m.name + ' 열었습니다');
  }

  /* ── 금액 복사 ── */
  function copyText(text){
    function done(){ toast('복사했습니다'); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, fallback);
      return;
    }
    fallback();
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try{ document.execCommand('copy'); }catch(e){}
      document.body.removeChild(ta);
      done();
    }
  }

  /* ── 이벤트 ── */
  if(btn) btn.addEventListener('click', function(){ openPanel(btn); });
  if(rpBtn) rpBtn.addEventListener('click', function(){ openPanel(rpBtn); });
  if(topBtn) topBtn.addEventListener('click', function(){ openPanel(topBtn); });
  if(closeBtn) closeBtn.addEventListener('click', function(){ closePanel(); });
  if(scrim) scrim.addEventListener('click', function(){ closePanel(); });
  document.addEventListener('keydown', function(e){
    if(open && (e.key === 'Escape' || e.key === 'Esc')){
      /* Wi-Fi QR 크게 보기 창이 위에 떠 있으면 그 창만 닫습니다 */
      var wm = document.getElementById('wifiModal');
      if(wm && !wm.hidden) return;
      e.preventDefault(); closePanel();
    }
  });

  window.__qv = { open: openPanel, close: closePanel, isOpen: function(){ return open; },
    /* v152 — 삼케플·임직원 토글 상태(자동 점검용) */
    cp: function(){ return { rate: cpRate, emp: cpEmp }; } };

  if(input){
    input.addEventListener('input', function(){
      var q = input.value.trim();
      if(clearBtn) clearBtn.classList.toggle('on', !!q);
      setResults(match(q), q);
    });
    input.addEventListener('keydown', function(e){
      if(e.key === 'Enter'){
        e.preventDefault();
        if(hits.length) select(hits[0].code);
      } else if(e.key === 'Escape'){
        input.value = '';
        if(clearBtn) clearBtn.classList.remove('on');
        setResults([], '');
      }
    });
  }
  if(clearBtn) clearBtn.addEventListener('click', function(){
    if(input){ input.value = ''; try{ input.focus(); }catch(e){} }
    clearBtn.classList.remove('on');
    setResults([], '');
  });

  if(resEl) resEl.addEventListener('click', function(e){
    var b = e.target.closest('[data-i]');
    if(!b) return;
    var h = hits[Number(b.getAttribute('data-i'))];
    if(h) select(h.code);
  });
  if(qrsEl) qrsEl.addEventListener('click', function(e){
    var b = e.target.closest('[data-wifi]');
    if(b) openWifi();
  });
  if(capsEl) capsEl.addEventListener('click', function(e){
    var b = e.target.closest('[data-cap]');
    if(!b) return;
    cap = b.getAttribute('data-cap');
    renderAll();
  });
  if(cardsEl) cardsEl.addEventListener('click', function(e){
    var b = e.target.closest('[data-copy]');
    if(b) copyText(b.getAttribute('data-copy'));
  });
  /* v152 — 삼케플·임직원 토글 (같은 버튼을 다시 누르면 원가로 복귀) */
  if(cpEl) cpEl.addEventListener('click', function(e){
    var b = e.target.closest('[data-qcp]');
    if(!b) return;
    var v = b.getAttribute('data-qcp');
    if(v === 'emp'){
      cpEmp = !cpEmp;
      if(cpEmp) cpRate = 0;
    } else {
      var r = parseInt(v, 10) || 0;
      cpRate = (cpRate === r) ? 0 : r;
      if(cpRate) cpEmp = false;
    }
    syncCp();
    renderAll();
  });

  /* ── 엄지 영역 원탭 ── */
  panel.addEventListener('click', function(e){
    var b = e.target.closest('[data-qv]');
    if(!b) return;
    var act = b.getAttribute('data-qv');
    function goInfo(sub){
      var t = document.querySelector('.tab[data-tab="info"]');
      if(t){ try{ t.click(); }catch(err){} }
      if(window.__infoJump){ try{ window.__infoJump(sub); }catch(err){} }
    }
    if(act === 'secunlock'){
      closePanel(false);
      goInfo('secunlock');
      toast('05 유용한 정보 · 수리모드 안내');
      return;
    }
    if(act === 'usim'){
      closePanel(false);
      goInfo('usim');
      toast('05 유용한 정보 · 유심 인식불가 안내');
      return;
    }
    if(act === 'report'){
      closePanel(false);
      if(window.__priceReport && window.__priceReport.open){ window.__priceReport.open('price'); }
      return;
    }
  });

  /* 시작 — 마지막에 보던 기종을 그대로 보여 줍니다(퀵 뷰를 열면 바로 금액이 보이게) */
  cur = (window.__repairSelected && window.__repairSelected()) || ((index()[0] || {}).model || '');

  /* 단가표가 늦게 준비되는 경우(앱을 막 켰거나 오프라인 복원) — 준비되면 패널을 다시 그립니다 */
  document.addEventListener('repair:ready', function(){
    if(!cur) cur = (window.__repairSelected && window.__repairSelected()) || ((index()[0] || {}).model || '');
    if(open) renderAll();
  });
  /* 서버 보호 자료(Wi-Fi)가 도착·잠금되면 QR 카드 2장을 다시 그립니다 */
  document.addEventListener('sangteol:protected', renderQr);
  renderQr();
})();
