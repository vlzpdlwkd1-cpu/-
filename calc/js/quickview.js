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
   · v204 — 카드 다중 선택 · 자동 합계 바 (승규 님 요청 "두개 누르면 총합이 얼마인지")
     · 카드를 누르면 그 카드가 선택/해제됩니다(선택 표시 ✓). 복사는 합계 바의 [복사]에서만 합니다.
     · 1개만 골라도 하단 버튼 바로 위에 합계 바가 떠서 금액을 확인·복사할 수 있습니다.
     · 기본 부품(전면 액정·메인보드·배터리·후면커버) 2개 이상이면 02 화면과 같은 규칙으로
       동시 교체 공임 차감액을 빼고 '(동시교체 -20,000원 적용)'을 함께 보여 줍니다(__repairCombo).
     · 기종·용량·삼케플(임직원)을 바꾸면 금액이 달라지므로 선택을 깔끔하게 비웁니다.
   · v207 — 동시교체 안내 칩은 부품을 고르는 동안에도 계속 남아 있고, 모든 조합(액정+메인·액정+후면·
     액정+배터리, 폴드는 전면+서브·메인+서브·서브+후면·서브+배터리, 메인+배터리·메인+후면·배터리+후면)을
     보여 줍니다. 지금 고른 카드 조합과 같은 칩은 파란 테두리·바탕과 [적용]으로 표시됩니다.
   · 값은 02 예상수리비와 같은 단가표(window.__repairIndex · __repairQuick)에서만 옵니다.
     서버로 보내는 것은 없고, 고른 기종은 02 화면과 같은 선택으로 맞춥니다. */
(function(){
  /* v2.4.0 — 이모지 대신 공통 선형 SVG 아이콘(js/icons.js) */
  function IC(name, cls){ if(window.__IC) return window.__IC(name, cls); return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }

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
  /* v204 — 다중 선택 합계 바 */
  var sumEl = document.getElementById('qvSum');
  var sumNEl = document.getElementById('qvSumN');
  var sumTotEl = document.getElementById('qvSumTot');
  var sumCutEl = document.getElementById('qvSumCut');
  var sumCopyEl = document.getElementById('qvSumCopy');
  var sumResetEl = document.getElementById('qvSumReset');

  var cur = '';        /* 지금 보고 있는 기종 코드 */
  var cap = '';        /* 메인보드 용량 */
  var hits = [];       /* 검색 결과 */
  var open = false;
  var toastTimer = 0;
  /* v152 — 삼케플(최소 자기부담금 3만 원) · 임직원 25% 할인 · 서로 배타 토글(다시 누르면 해제) */
  var CP_MIN = 30000, EMP_FACTOR = 0.75;
  var cpRate = 0, cpEmp = false;
  /* v2.2.110 — 100원 절사(버림): 02 예상수리비(repair.js floor100)와 같은 규칙 */
  function floor100(n){ return Math.floor(n / 100) * 100; }
  /* v204 — 고른 카드(누른 순서)와 지금 그려 둔 기종 값 */
  var picks = [];
  var pickOn = {};
  var lastD = null;
  var CARD_LABEL = { screen:'전면 액정', bat:'배터리', back:'후면커버', mb:'메인보드', sub:'서브(커버) 액정', octa:'옥타 단품수리', deco:'DECO' };
  /* 동시 교체 공임 통합 규칙이 적용되는 기본 부품 (02 와 같음 — SUB·옥타는 제외) */
  var CARD_BASE = { screen:'main', bat:'bat', back:'back', mb:'mb' };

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
      '<span class="qva-qr-h">' + IC('wifi','sm') + ' Wi-Fi' + (band ? ' ' + band : '') + '</span>' +
      '<span class="qva-qr-b">' + (svg || ('<span class="qv-qr-lock">' + IC('lock','sm') + esc(lockMsg()) + '</span>')) + '</span>' +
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
      '<span class="qva-qr-h">' + IC('wifi','sm') + ' Wi-Fi QR</span>' +
      '<span class="qva-qr-b"><span class="qv-qr-lock">' + IC('lock','sm') + esc(lockMsg()) + '</span></span>' +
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
     · 삼케플 : 자기부담금 = max(3만 원, 100원 절사(금액 x 비율)) · 금액이 3만 원 미만이면 적용 불가(원가)
     · 임직원 : 할인가 = 100원 절사(금액 x 0.75) — 최소 3만 원 제한 없음 (v2.2.110) */
  function applyFor(n){
    n = Number(n) || 0;
    var out = { v:n, tag:'', why:'' };
    if(!(n > 0)) return out;
    if(cpEmp){
      out.v = floor100(n * EMP_FACTOR);
      out.tag = '임직원 25%';
      out.why = '임직원 25% 할인가';
      return out;
    }
    if(cpRate > 0 && n >= CP_MIN){
      out.v = Math.max(CP_MIN, floor100(n * cpRate / 100));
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

  /* ── 핵심 수리비 카드 ──
     v204 — 누르면 '선택'(다중 선택 토글)이고, 복사는 하단 합계 바의 [복사]에서만 합니다. */
  function card(key, label, cls, body, copy){
    var on = !!pickOn[key];
    return '<button class="qv-card' + (cls ? ' ' + cls : '') + (on ? ' on' : '') + '" type="button"' +
      ' data-key="' + esc(key) + '" data-copy="' + esc(copy) + '"' +
      ' aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(label) + ' 선택">' +
      '<span class="qv-sel" aria-hidden="true">' + IC('check','sm') + '</span>' + body + '</button>';
  }
  function priceCard(key, label, val, sub){
    var a = applyFor(val);
    var bits = [sub, a.tag ? ('원가 ' + won(val) + '원') : ''].filter(Boolean).join(' · ');
    var copy = label + ' ' + won(a.v) + '원' + (a.why ? ' (' + a.why + ')' : '');
    return card(key, label, '',
      '<span class="qv-k">' + esc(label) + '</span>' +
      '<b>' + won(a.v) + '<i>원</i></b>' +
      (bits ? '<span class="qv-pv"><i>' + esc(bits) + '</i></span>' : ''), copy);
  }
  function renderCards(d){
    if(!cardsEl) return;
    if(!d){ cardsEl.innerHTML = '<div class="qv-empty">기종을 먼저 골라 주세요</div>'; return; }
    var html = '';
    if(d.screen){
      var s = d.screen;
      if(s.two){
        var ar = applyFor(s.ret), ak = applyFor(s.keep);
        var why = ar.why || ak.why;
        var copy = '전면 액정 반납 ' + won(ar.v) + '원 · 미반납 ' + won(ak.v) + '원' + (why ? ' (' + why + ')' : '');
        html += card('screen', '전면 액정', 'wide',
          '<span class="qv-k">전면 액정</span>' +
          '<span class="qv-pair">' +
            '<span class="qv-pv"><i>반납</i><b>' + won(ar.v) + '<i>원</i></b></span>' +
            '<span class="qv-pv"><i>미반납</i><b>' + won(ak.v) + '<i>원</i></b></span>' +
          '</span>' +
          (tagOn() ? '<span class="qv-pv"><i>원가 반납 ' + won(s.ret) + ' · 미반납 ' + won(s.keep) + '</i></span>' : ''),
          copy);
      } else {
        html += priceCard('screen', '전면 액정', s.ret, '');
      }
    }
    if(d.bat){ html += priceCard('bat', '배터리', d.bat, ''); }
    if(d.back){ html += priceCard('back', '후면커버', d.back, ''); }
    if(d.mb){ html += priceCard('mb', '메인보드' + (d.cap && d.caps.length > 1 ? ' ' + d.cap : ''), d.mb, ''); }
    if(d.sub && d.sub.ret){ html += priceCard('sub', '서브(커버) 액정', d.sub.ret, d.sub.two ? '반납가 기준' : ''); }
    if(d.deco){ html += priceCard('deco', 'DECO', d.deco, ''); }
    if(d.octa){ html += priceCard('octa', '옥타 단품수리', d.octa, ''); }
    if(html === '') html = '<div class="qv-empty">이 기종은 등록된 부품 단가가 없습니다.<br>아래 [제보하기]로 알려 주세요.</div>';
    cardsEl.innerHTML = html;
  }
  function renderCuts(d){
    if(!cutsEl) return;
    var cuts = (d && d.cuts) || [];
    /* ── v207 — 안내 칩은 부품을 고르는 동안에도 계속 남아 있습니다(승규 님 지시 "둘 다 같이").
       v206 에서는 하나라도 고르면 칩을 숨겼지만, 현장에서 '무엇을 함께 하면 얼마가 깎이는지'를
       고르는 중에도 보면서 조합을 맞추는 게 낫다고 판단해 상시 표시로 바꿨습니다.
       · cuts 에는 그 기종의 동시교체 조합이 모두 들어 있습니다(액정+메인·액정+후면·액정+배터리,
         폴드는 전면+서브, 액정 없이 메인+배터리·메인+후면·배터리+후면).
       · 지금 고른 카드 조합과 정확히 같은 칩은 .on(파란 테두리·바탕 + [적용])로 표시해,
         실제로 적용 중인 통합 공임이 어느 조합인지 한눈에 보입니다.
       · 실제 적용 금액은 아래 합계 바(qvSumCut)에도 그대로 나옵니다.
       v2210 — 칩 금액도 '동시교체하면 -36,000원' 대신 '동시교체 공임 +48,000원'으로 통일했습니다.
         (v2.2.9 에서 02 화면·합계 바·안내 복사만 바뀌고 이 칩 줄이 남아 있었습니다. 계산 금액은 그대로) */
    if(!cuts.length){ cutsEl.hidden = true; cutsEl.innerHTML = ''; return; }
    var on = {};
    for(var i = 0; i < picks.length; i++) on[CARD_BASE[picks[i]] || picks[i]] = true;
    cutsEl.hidden = false;
    cutsEl.innerHTML = '<span class="qv-cut-t">동시교체 공임</span>' + cuts.map(function(c){
      var keys = c.keys || [];
      var lab = Number(c.labor) || 0;
      var live = keys.length > 0 && keys.length === picks.length && keys.every(function(k){ return !!on[k]; });
      return '<span class="qv-cut' + (live ? ' on' : '') + '"' + (live ? ' aria-current="true"' : '') +
        ' title="두 부품을 함께 교체하면 통합 공임이 적용됩니다">' +
        esc(c.label) + ' <b>' + (lab > 0 ? '+' + won(lab) + '원' : '-' + won(c.cut) + '원') + '</b>' + (live ? '<em>적용</em>' : '') + '</span>';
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
  /* ── v204 — 다중 선택 · 자동 합계 바 ───────────────────────────────
     · 카드를 누르면 선택/해제(✓ 표시). 자동 복사는 하지 않습니다 — 복사는 [복사] 버튼으로.
     · 1개만 골라도 합계 바가 떠서 금액을 바로 확인·복사할 수 있습니다.
     · 기본 부품 2개 이상이면 동시 교체 공임 차감액을 02 와 같은 규칙(__repairCombo)으로 빼고
       '(동시교체 -XX,XXX원 적용)'을 보여 줍니다. */
  function cardAmount(d, key){
    if(!d) return 0;
    if(key === 'screen') return d.screen ? applyFor(d.screen.ret).v : 0;   /* 반납가 기준 */
    if(key === 'bat') return applyFor(d.bat).v;
    if(key === 'back') return applyFor(d.back).v;
    if(key === 'mb') return applyFor(d.mb).v;
    if(key === 'sub') return applyFor((d.sub && d.sub.ret) || 0).v;
    if(key === 'deco') return applyFor(d.deco).v;
    if(key === 'octa') return applyFor(d.octa).v;
    return 0;
  }
  function lineOf(d, key){
    var v = cardAmount(d, key);
    if(!(v > 0)) return '';
    if(key === 'screen') return '전면 액정(반납) ' + won(v) + '원';
    return (CARD_LABEL[key] || key) + ' ' + won(v) + '원';
  }
  function sumInfo(){
    var d = lastD;
    if(!d || !picks.length) return null;
    var gross = 0, lines = [], bases = [], kept = [], i, k, v, line;
    for(i = 0; i < picks.length; i++){
      k = picks[i];
      v = cardAmount(d, k);
      if(!(v > 0)) continue;        /* 이 기종에 없는 카드(예: 서브 액정)는 합계에서 뺍니다 */
      gross += v;
      kept.push(k);
      line = lineOf(d, k);
      if(line) lines.push(line);
      if(CARD_BASE[k]) bases.push(CARD_BASE[k]);
      /* v205 — 폴드 M+S(전면+서브) 차감은 'sub' 도 __repairCombo 로 넘겨야 계산됩니다 */
      else if(k === 'sub') bases.push('sub');
    }
    if(!lines.length) return null;
    /* 기종을 바꿔 사라진 카드는 선택 목록에서도 정리합니다(개수 표시가 어김이지 않게) */
    if(kept.length !== picks.length){
      picks = kept;
      pickOn = {};
      for(i = 0; i < kept.length; i++) pickOn[kept[i]] = true;
    }
    var cut = 0, labor = 0, kit = 0, kitLabel = '', kitNote = '';
    if(bases.length > 1 && window.__repairComboDetail){
      var det = window.__repairComboDetail(cur, bases, cap) || {};
      cut = Number(det.cut) || 0;
      labor = Number(det.appliedLabor) || 0;
      /* v2222·v2224 — 동시 교체로 필요 없어진 KIT 값도 빼기(02 화면과 같은 규칙) */
      kit = Number(det.kit) || 0;
      kitLabel = det.kitLabel || '';
      kitNote = det.kitNote || '';
    } else if(bases.length > 1 && window.__repairCombo){
      cut = Number(window.__repairCombo(cur, bases, cap)) || 0;
    }
    if(cut > gross) cut = gross;
    if(kit > gross - cut) kit = Math.max(0, gross - cut);
    if(labor > gross - cut - kit) labor = Math.max(0, gross - cut - kit);
    return { n: picks.length, gross: gross, cut: cut, labor: labor, kit: kit, kitLabel: kitLabel, kitNote: kitNote,
             total: Math.max(0, gross - cut - kit), lines: lines };
  }
  function renderSum(reveal){
    if(!sumEl) return;
    var info = sumInfo();
    if(!info){ sumEl.hidden = true; return; }
    var wasHidden = sumEl.hidden;
    sumEl.hidden = false;
    if(sumNEl) sumNEl.textContent = '선택 ' + info.n + '개 ·';
    if(sumTotEl) sumTotEl.innerHTML = won(info.total) + '<i>원</i>';
    if(sumCutEl){
      var kitTx = (info.kit > 0) ? ' · KIT <b>−' + won(info.kit) + '원</b>' : '';
      if(info.cut > 0 && info.labor > 0){
        /* v229 — '동시교체 -36,000원' 대신 '통합 공임 +48,000원 적용'
           v2222 — KIT 제외가 있으면 뒤에 함께 */
        sumCutEl.hidden = false;
        sumCutEl.innerHTML = '통합 공임 <b>+' + won(info.labor) + '원</b> 적용' + kitTx;
      } else if(info.cut > 0){
        sumCutEl.hidden = false;
        sumCutEl.innerHTML = '동시교체 <b>-' + won(info.cut) + '원</b> 적용' + kitTx;
      } else if(info.kit > 0){
        sumCutEl.hidden = false;
        sumCutEl.innerHTML = (info.kitLabel || 'KIT') + ' <b>−' + won(info.kit) + '원</b> 제외';
      } else {
        sumCutEl.hidden = true;
        sumCutEl.innerHTML = '';
      }
    }
    /* 방금 처음 떴으면 화면 안으로 한 번만 끌어옵니다(카드가 길어 아래에 숨는 경우) */
    if(reveal && wasHidden){ try{ sumEl.scrollIntoView({ block:'nearest' }); }catch(e){} }
  }
  function clearPicks(silent){
    picks = [];
    pickOn = {};
    renderCards(lastD);
    renderCuts(lastD);        /* v207 — 칩은 고른 동안에도 남아 있고, 비우면 '적용' 표시만 풀립니다 */
    renderSum();
    if(!silent) toast('선택을 해제했습니다');
  }
  function togglePick(key){
    if(!lastD || !key) return;
    var i;
    if(pickOn[key]){
      delete pickOn[key];
      i = picks.indexOf(key);
      if(i >= 0) picks.splice(i, 1);
    } else {
      /* v221 — 전면 액정(screen)과 옥타 단품수리(octa)는 대체 수리라 함께 고를 수 없습니다.
         하나를 고르면 다른 하나는 선택에서 빠집니다(02 화면과 같은 규칙). */
      var mate = (key === 'screen') ? 'octa' : (key === 'octa' ? 'screen' : '');
      if(mate && pickOn[mate]){
        delete pickOn[mate];
        i = picks.indexOf(mate);
        if(i >= 0) picks.splice(i, 1);
      }
      pickOn[key] = true;
      picks.push(key);
    }
    renderCards(lastD);
    renderCuts(lastD);        /* v207 — 고른 조합과 같은 칩을 '적용'으로 표시합니다 */
    renderSum(true);
    /* 같은 카드에 초점을 돌려 둡니다(키보드로 연달아 고를 때 길을 잃지 않게) */
    try{
      var again = cardsEl ? cardsEl.querySelector('[data-key="' + key + '"]') : null;
      if(again) again.focus({ preventScroll:true });
    }catch(e){}
  }
  function sumText(){
    var info = sumInfo();
    if(!info) return '';
    var d = lastD || {};
    var head = '[똑똑수첩 퀵 뷰] ' + (d.name || '') + (d.model ? ' (' + d.model + ')' : '');
    if(tagOn()) head += ' · ' + (cpEmp ? '임직원 25%' : ('삼케플 ' + cpRate + '%')) + ' 기준';
    var body = info.lines.map(function(t){ return '· ' + t; });
    /* v229 — 차감액(-)이 아니라 적용 통합 공임(+)으로 적어 합계와 이어지게 */
    if(info.cut > 0 && info.labor > 0) body.push('· 동시 교체 통합 공임 +' + won(info.labor) + '원 적용');
    else if(info.cut > 0) body.push('· 동시 교체 공임 차감 -' + won(info.cut) + '원');
    if(info.kit > 0) body.push('· ' + (info.kitLabel || 'KIT') + ' -' + won(info.kit) + '원 제외 (' + (info.kitNote || '동시 교체') + ')');
    body.push('= ' + won(info.total) + '원');
    return head + '\n' + body.join('\n');
  }

  function renderAll(){
    if(!cardsEl) return;
    var d = (cur && window.__repairQuick) ? window.__repairQuick(cur, cap) : null;
    lastD = d;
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
    renderSum();
    if(noteEl){
      noteEl.textContent = !d
        ? '기종을 고르면 핵심 수리비가 바로 나옵니다'
        : (cpEmp ? '임직원 25% 할인가 기준 · 카드를 눌러 선택하면 합계가 나옵니다'
        : (cpRate > 0 ? ('삼케플 ' + cpRate + '% 자기부담금 기준 · 카드를 눌러 선택 · [복사]로 금액 복사')
                      : '카드를 눌러 선택하면 합계가 나옵니다 · [복사]로 금액을 복사합니다'));
    }
    syncCp();
  }

  function select(code){
    if(!code) return;
    var m = byCode(code);
    if(!m) return;
    cur = code;
    cap = '';
    picks = [];
    pickOn = {};            /* v204 — 다른 기종의 금액이 합계에 섞이지 않게 비웁니다 */
    if(window.__repairJump) window.__repairJump(code);   /* 02 화면 선택도 같이 맞춥니다 */
    if(input){ input.value = ''; if(clearBtn) clearBtn.classList.remove('on'); }
    setResults([], '');
    renderAll();
    toast(m.name + ' 열었습니다');
  }

  /* ── 금액 복사 ── */
  function copyText(text, msg){
    function done(){ toast(msg || '복사했습니다'); }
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
    cp: function(){ return { rate: cpRate, emp: cpEmp }; },
    /* v204 — 선택한 카드·합계(자동 점검용) */
    picks: function(){ return picks.slice(); },
    sum: function(){ var i = sumInfo(); return i ? { n: i.n, gross: i.gross, cut: i.cut, labor: i.labor, kit: i.kit, total: i.total, lines: i.lines.slice(), text: sumText() } : null; },
    pick: togglePick, clear: function(){ clearPicks(true); } };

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
    picks = [];
    pickOn = {};          /* v204 — 용량이 바뀌면 메인보드 금액도 바뀌므로 선택을 비웁니다 */
    renderAll();
  });
  /* v204 — 카드를 누르면 선택/해제 (자동 복사 없음 — 복사는 합계 바의 [복사]) */
  if(cardsEl) cardsEl.addEventListener('click', function(e){
    var b = e.target.closest('[data-key]');
    if(b) togglePick(b.getAttribute('data-key'));
  });
  if(sumCopyEl) sumCopyEl.addEventListener('click', function(){
    var t = sumText();
    if(t) copyText(t, '합계를 복사했습니다');
  });
  if(sumResetEl) sumResetEl.addEventListener('click', function(){ clearPicks(); });

  /* ── v208 — 고른 카드로 80mm 감열지 예상수리비 출력 ──────────────────
     · 표는 js/receipt.js 가 그립니다. 여기서는 02 와 같은 금액(카드에 보이는 고객 부담액)만 넘깁니다.
     · v22112 — 바로 옆 [🧾 원불 출력](index.html #qvWb · data-wb-open)은 js/wonbul.js 의 같은 창을
       그대로 엽니다(02 예상수리비 원불 출력과 같은 고리 · 금액·모델·부품 선택과 무관한 확인서 양식).
     · 카드를 하나도 안 골랐으면 빈 종이 대신 [카드를 먼저 선택해 주세요]로 안내합니다.
     · 단품은 이 기종에 값이 있으면 같은 할인(삼케플/임직원) 기준 금액, 없으면 0(표에서 빠짐).
     · v220 — 리퍼 금액은 넘기지 않습니다(표·주석 어디에도 나오지 않음).
     · v210 — 카드 2개 이상은 부품별 내역 · 동시교체 할인 · 총 합계로, 액정을 골랐을 때만
       단품 비교(없는 기종은 반납가/미반납가 비교)를 함께 넘깁니다. */
  var printEl = document.getElementById('qvPrint');
  var RCPT_LABEL = { screen:'전면(메인) 액정', sub:'서브(커버) 액정', deco:'DECO', octa:'옥타 단품수리',
                     back:'후면커버', bat:'배터리', mb:'메인보드' };
  function rcpLabel(d, k){
    if(k === 'mb' && d.caps && d.caps.length > 1 && d.cap) return RCPT_LABEL.mb + ' ' + d.cap;
    if(k === 'screen') return RCPT_LABEL.screen + ((d.screen && d.screen.two) ? '(반납가)' : '');
    if(k === 'sub') return RCPT_LABEL.sub + ((d.sub && d.sub.two) ? '(반납가)' : '');
    return RCPT_LABEL[k] || k;
  }
  if(printEl) printEl.addEventListener('click', function(){
    if(!window.__receipt){ toast('감열 출력을 열 수 없습니다'); return; }
    if(!lastD){ toast('기종을 먼저 골라 주세요'); return; }
    var info = sumInfo();
    if(!info){ toast('카드를 먼저 선택해 주세요'); return; }
    var order = ['screen','sub','deco','octa','back','bat','mb'];
    var pickedKeys = order.filter(function(k){ return picks.indexOf(k) >= 0 && cardAmount(lastD, k) > 0; });
    /* v221 — 전면 액정과 단품이 함께 넘어가면 표에서 빠지도록 여기서도 걸러 냅니다(대체 수리) */
    if(pickedKeys.indexOf('screen') >= 0) pickedKeys = pickedKeys.filter(function(k){ return k !== 'octa'; });
    var items = pickedKeys.map(function(k){ return { label: rcpLabel(lastD, k), amount: cardAmount(lastD, k) }; });
    var parts = pickedKeys.map(function(k){ return rcpLabel(lastD, k); });
    var basis = [];
    if(cpEmp) basis.push('임직원 25% 할인가 기준');
    else if(cpRate > 0) basis.push('삼케플 ' + cpRate + '% 자기부담금 기준');
    if(picks.indexOf('screen') >= 0 && lastD.screen) basis.push('전면(메인) 액정 반납가 기준');
    /* 액정을 골랐을 때만 — 단품이 없으면 반납가/미반납가로 비교합니다 */
    var screen = null;
    if(picks.indexOf('screen') >= 0 && lastD.screen){
      screen = { two: !!lastD.screen.two, ret: applyFor(lastD.screen.ret).v,
                 keep: applyFor(lastD.screen.keep || lastD.screen.ret).v };
    } else if(picks.indexOf('sub') >= 0 && lastD.sub){
      screen = { two: !!lastD.sub.two, ret: applyFor(lastD.sub.ret).v,
                 keep: applyFor(lastD.sub.keep || lastD.sub.ret).v };
    }
    window.__receipt.open({
      model: lastD.model,
      name: lastD.name,
      total: info.total,
      items: items,
      discount: info.cut > 0 ? { label:'동시교체 할인', amount: info.cut } : null,
      deduct: info.kit > 0 ? [{ label:(info.kitLabel || 'KIT') + ' 제외', amount: info.kit }] : null,   /* v2222·v2224 */
      adj: null,            /* 카드 금액이 이미 삼케플·임직원 적용가입니다 */
      screen: screen,
      useRet: true,
      refurb: 0,            /* v220 — 리퍼 비용 제외(감열지에 넘기지 않음) */
      octa: lastD.octa ? applyFor(lastD.octa).v : 0,
      parts: parts,
      basis: basis
    });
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
    picks = [];
    pickOn = {};          /* v204 — 할인율이 바뀌면 카드 금액이 모두 바뀌므로 선택을 비웁니다 */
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
      /* v224 — 단가표가 아직(또는 오류로) 준비되지 않아 제보 창을 열 수 없으면
         패널을 닫지 않고 안내만 띄웁니다(누르면 아무 일도 없던 자리). */
      if(!(window.__priceReport && window.__priceReport.open)){
        toast('단가표를 불러오는 중입니다 · 잠시 뒤 다시 눌러 주세요');
        return;
      }
      closePanel(false);
      /* v219 — 퀵 뷰에서 마지막으로 고른 카드의 부품을 제보 창 기본값으로 넘깁니다
         (02 화면에서 액정을 보다 왔더라도, 배터리를 보다 제보하면 배터리로 접수되게).
         카드 key 'screen' 은 02 화면의 'main'(전면 액정)과 같은 부품입니다.
         v224 — 지금 보고 있는 기종(cur)·용량(cap)도 함께 넘깁니다. 02 화면에서 다른 기종을
         고른 뒤 퀵 뷰를 열어 둔 경우에도 제보 창이 퀵 뷰의 기종으로 열립니다. */
      var qp = picks.length ? picks[picks.length - 1] : '';
      if(qp === 'screen') qp = 'main';
      window.__priceReport.open('price', qp, cur, cap);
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
