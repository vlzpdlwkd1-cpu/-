/* ══════════════════ v222 · 유용한 정보 > 🔋 워치 충전 ══════════════════
   「Watch 무선 충전 호환성 리스트」를 똑똑수첩 화면으로 옮긴 05 하위 탭입니다.
   · F=◎ 고속 · N=○ 일반 · S=△ 저속 · X=✕ 미지원
     행 순서: Ultra2 / Watch9 / Watch7,8 / Watch5,6 / Watch4
   · 폰·미니창(폭 700 미만): 기종 칩 → 배지별 결과 카드. [전체 표] 는 가로 스크롤 매트릭스
   · PC 위젯·큰 창(폭 700 이상): 충전기 17열 × 워치 5행 매트릭스 한 판
   · v223 — PC에서도 기종 칩을 숨기지 않습니다. PC 기본은 [전체 표](17열 매트릭스)이고,
     칩을 누르면 모바일과 같은 큰 썸네일 카드로 바뀝니다. 매트릭스에서는 충전기 사진·이름을
     누르면 큰 사진 + 기종별 등급 팝업(#wcModal)이 열립니다(바탕·닫기 클릭으로 닫힘).
   · 충전기 사진은 img/wcharge/ 의 200×200 정규화 썸네일입니다(SMAPP·D2W 는 사진 없음).
   · 이 화면은 읽기 전용입니다 — 입력·선택은 이 기기 안에서만 쓰고 어디로도 보내지 않습니다. */
(function(){
  'use strict';
  var root = document.getElementById('isub-wcharge');
  if(!root) return;

  var WATCHES = [
    { id:'ultra2', name:'Ultra2',   full:'갤럭시 워치 울트라2' },
    { id:'w9',     name:'Watch9',   full:'갤럭시 워치9' },
    { id:'w78',    name:'Watch7,8', full:'갤럭시 워치7 · 8' },
    { id:'w56',    name:'Watch5,6', full:'갤럭시 워치5 · 6' },
    { id:'w4',     name:'Watch4',   full:'갤럭시 워치4' }
  ];

  /* 충전기 17종 — r 은 WATCHES 순서대로의 등급입니다. */
  var MODELS = [
    { id:'ol715',  name:'EP-OL715',    kind:'전용',        tag:'inbox', tagTx:'inbox',               note:'★ Ultra2',              img:'./img/wcharge/ol715.png',  r:['F','N','N','S','S'] },
    { id:'ol300',  name:'EP-OL300',    kind:'전용',        tag:'inbox', tagTx:'inbox',               note:'Watch7,8,9',             img:'./img/wcharge/ol300.png',  r:['N','N','N','N','N'] },
    { id:'or900',  name:'EP-OR900',    kind:'전용',        tag:'end',   tagTx:'단종 (2023.05)',      note:'★ Watch5,6',             img:'./img/wcharge/or900.png',  r:['S','S','N','N','N'] },
    { id:'or825',  name:'EP-OR825',    kind:'전용',        tag:'inbox', tagTx:'inbox',               note:'★ Watch4~Active1',       img:'./img/wcharge/or825.png',  r:['X','X','S','N','N'] },
    { id:'magnet', name:'3in1 Magnet', kind:'매입 · SMAPP', tag:'sell', tagTx:'별매',                note:'마그넷 3in1',            img:'./img/wcharge/magnet.png', r:['N','N','N','N','N'] },
    { id:'smapp',  name:'SMAPP',       kind:'매입 · SMAPP', tag:'end',  tagTx:'단종 (2023.09)',      note:'SMAPP 인증',             img:null,         r:['X','X','S','N','N'] },
    { id:'p5400',  name:'EP-P5400',    kind:'범용 · 자석',  tag:'sell', tagTx:'별매',                note:'듀오 15W',               img:'./img/wcharge/p5400.png',  r:['S','S','N','N','N'] },
    { id:'p6300',  name:'EP-P6300',    kind:'범용 · 자석',  tag:'sell', tagTx:'별매',                note:'트리오',                 img:'./img/wcharge/p6300.png',  r:['S','S','N','N','N'] },
    { id:'p4300',  name:'EP-P4300',    kind:'범용 · 자석',  tag:'end',  tagTx:'단종 (2022.02)',      note:'듀오',                   img:'./img/wcharge/p4300.png',  r:['S','S','N','N','N'] },
    { id:'p3105',  name:'EP-P3105',    kind:'범용 · 구형',  tag:'end',  tagTx:'단종 (2021.04)',      note:'패드',                   img:'./img/wcharge/p3105.png',  r:['X','X','S','S','S'] },
    { id:'p5200',  name:'EP-P5200',    kind:'범용 · 구형',  tag:'end',  tagTx:'단종 (2021.10)',      note:'듀오',                   img:'./img/wcharge/p5200.png',  r:['X','X','S','S','S'] },
    { id:'p3100',  name:'EP-P3100',    kind:'범용 · 구형',  tag:'end',  tagTx:'단종 (2019.09)',      note:'패드',                   img:'./img/wcharge/p3100.png',  r:['X','X','S','S','S'] },
    { id:'n6100',  name:'EP-N6100',    kind:'범용 · 구형',  tag:'end',  tagTx:'단종 (2021.09)',      note:'듀오 스탠드',            img:'./img/wcharge/n6100.png',  r:['X','X','S','S','S'] },
    { id:'u2510',  name:'EB-U2510',    kind:'배터리팩',     tag:'sell', tagTx:'별매',                note:'10,000mAh',              img:'./img/wcharge/u2510.png',  r:['S','S','N','N','N'] },
    { id:'u3300',  name:'EB-U3300',    kind:'배터리팩',     tag:'end',  tagTx:'단종 (2023.09)',      note:'무선 7.5W',              img:'./img/wcharge/u3300.png',  r:['X','X','S','N','N'] },
    { id:'u1200',  name:'EB-U1200',    kind:'배터리팩',     tag:'end',  tagTx:'단종 (2021.12)',      note:'무선 7.5W',              img:'./img/wcharge/u1200.png',  r:['X','X','S','S','S'] },
    { id:'d2w',    name:'D2W',         kind:'무선공유',     tag:'none', tagTx:'—',                   note:'휴대폰 배터리 공유',     img:null,         r:['X','X','X','N','N'] }
  ];

  var V = {
    F:{ k:'F', g:'◎', t:'고속 충전', cls:'f', note:'30분에 최대 40%' },
    N:{ k:'N', g:'○', t:'일반 충전', cls:'n', note:'정상 충전' },
    S:{ k:'S', g:'△', t:'저속 충전', cls:'s', note:'재인식·느림·발열 가능' },
    X:{ k:'X', g:'✕', t:'미지원',   cls:'x', note:'안내 팝업 · 충전 차단' }
  };
  var ORDER = ['F','N','S','X'];
  var MARKS = { F:'◎', N:'○', S:'△', X:'✕' };
  var WIDE_MIN = 700;          /* 이 폭부터 PC 위젯(860×760)으로 보고 17열 표를 폅니다 */

  var chipsEl = document.getElementById('wcChips');
  var qEl = document.getElementById('wcQ');
  var clrEl = document.getElementById('wcQClear');
  var sumEl = document.getElementById('wcSum');
  var bodyEl = document.getElementById('wcBody');
  var legendEl = document.getElementById('wcLegend');
  var coverEl = document.getElementById('wcCover');
  var modalEl = document.getElementById('wcModal');
  var modalBody = document.getElementById('wcModalBody');

  /* 기본은 폰에서 가장 많이 보는 Watch7,8 — 칩을 누르면 그 기종만 봅니다.
     PC(폭 700 이상)는 기본이 [전체 표] 이고, 칩을 한 번 누르면 그 선택을 지킵니다(v223). */
  var state = { watch:'w78', q:'' };
  var picked = false;         /* 사용자가 칩을 직접 눌렀는지 */

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function isWide(){
    return (window.innerWidth || document.documentElement.clientWidth || 0) >= WIDE_MIN;
  }
  function norm(s){ return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }

  /* 사진이 없거나(단일 파일 배포본처럼 파일이 빠졌을 때) 못 읽으면 '이미지 없음' 칸으로 */
  window.__wcImgErr = function(img){
    var box = img && img.parentNode;
    if(!box) return;
    var s = document.createElement('span');
    s.className = 'wc-noimg';
    s.innerHTML = '이미지<br>없음';
    if(img.parentNode) img.parentNode.removeChild(img);
    box.appendChild(s);
  };
  function imgHTML(m, cls){
    if(!m.img) return '';
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + m.img + '" alt="' + esc(m.name) +
      '" loading="lazy" decoding="async" onerror="window.__wcImgErr&&window.__wcImgErr(this)">';
  }
  function thumb(m){
    if(m.img) return imgHTML(m);
    return '<span class="wc-noimg">이미지<br>없음</span>';
  }
  function tagHTML(m){
    if(m.tag === 'none') return '<span class="wc-tg end">이미지 없음</span>';
    return '<span class="wc-tg ' + m.tag + '">' + esc(m.tagTx) + '</span>';
  }

  function countFor(watchId){
    var idx = -1, i;
    for(i = 0; i < WATCHES.length; i++) if(WATCHES[i].id === watchId) idx = i;
    var c = { F:0, N:0, S:0, X:0 };
    MODELS.forEach(function(m){ if(idx >= 0) c[m.r[idx]]++; });
    return c;
  }

  function chipsHTML(){
    var chips = [{ id:'all', name:'전체 표' }].concat(WATCHES.map(function(w){ return { id:w.id, name:w.name }; }));
    return chips.map(function(c){
      var on = state.watch === c.id;
      return '<button class="wc-chip' + (c.id === 'all' ? ' matrix' : '') + (on ? ' on' : '') +
        '" type="button" data-w="' + c.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(c.name) + '</button>';
    }).join('');
  }

  function legendHTML(){
    var rows = [
      ['◎ 고속', '전용 충전기 + 5V/2A 이상 PD 어댑터 — 30분에 최대 40%'],
      ['○ 일반', '정상 충전 — 그대로 안내'],
      ['△ 저속', '충전은 지원하나 재인식·느림·발열 등이 발생 가능하여 VOC 인입 시 서비스 가이드 진행'],
      ['✕ 미지원', '호환되지 않는 충전기 안내 팝업 및 충전 차단']
    ];
    return rows.map(function(r){
      return '<div class="wc-lrow"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
    }).join('');
  }

  /* 검색은 모델명 · 종류 · 메모를 함께 봅니다(띄어쓰기는 무시). */
  function hit(m, q){
    if(!q) return true;
    var hay = norm(m.name + ' ' + m.kind + ' ' + m.note + ' ' + m.tagTx);
    return hay.indexOf(q) >= 0;
  }

  /* ── [전체 표] (폰·미니창): 워치 5행 × 충전기 17열 가로 스크롤 매트릭스 ── */
  function renderAll(){
    sumEl.innerHTML = '<span class="wc-sumk">전체 호환성 표</span>' +
      '<span class="wc-sumn">' + MODELS.length + '종 × ' + WATCHES.length + '기종 · 옆으로 넘겨 보세요' +
      ' · 사진을 누르면 크게</span>';
    bodyEl.innerHTML = mobileMatrix(norm(state.q));
  }

  /* ── 기종 하나: 배지별 결과 카드(폰·PC 모두 같은 카드, PC는 폭이 넓어 사진이 큼) ── */
  function renderCards(){
    var idx = -1, i;
    for(i = 0; i < WATCHES.length; i++) if(WATCHES[i].id === state.watch) idx = i;
    var q = norm(state.q);

    var list = MODELS.map(function(m, n){ return { m:m, v:m.r[idx], ord:n }; })
      .filter(function(x){ return hit(x.m, q); });

    var cc = countFor(state.watch);
    sumEl.innerHTML = '<span class="wc-sumk">' + esc(WATCHES[idx].full) + '</span>' +
      '<span class="wc-sumn">고속 ' + cc.F + ' · 일반 ' + cc.N + ' · 저속 ' + cc.S + ' · 미지원 ' + cc.X + '</span>';

    if(!list.length){
      bodyEl.innerHTML = '<div class="wc-empty"><b>검색 결과가 없습니다</b><br>다른 모델명으로 찾아보세요 — 예: EP-P5400, OR825, 배터리</div>';
      return;
    }

    bodyEl.innerHTML = ORDER.map(function(k){
      var items = list.filter(function(x){ return x.v === k; }).sort(function(a, b){ return a.ord - b.ord; });
      if(!items.length) return '';
      var v = V[k];
      return '<section class="wc-group g-' + v.cls + '">' +
        '<header class="wc-gh">' +
          '<span class="wc-b ' + v.cls + '"><i>' + v.g + '</i>' + v.t + '</span>' +
          '<span class="wc-gc">' + items.length + '종</span>' +
          '<span class="wc-gt">' + v.note + '</span>' +
        '</header>' +
        '<div class="wc-grid">' +
          items.map(function(x){
            var m = x.m;
            return '<div class="wc-item">' +
              '<div class="wc-ph">' + thumb(m) + '</div>' +
              '<span class="wc-nm">' + esc(m.name) + '</span>' +
              tagHTML(m) +
            '</div>';
          }).join('') +
        '</div>' +
      '</section>';
    }).join('');
  }

  function mobileMatrix(q){
    var head = MODELS.filter(function(m){ return hit(m, q); });
    if(!head.length) return '<div class="wc-empty"><b>검색 결과가 없습니다</b></div>';
    return '<div class="wc-mwrap"><table class="wc-mtbl">' +
      '<thead><tr><th class="m-rowh">구분</th>' +
        head.map(function(m){
          return '<th class="wc-mh" data-wcm="' + m.id + '" role="button" tabindex="0" title="' +
            esc(m.name) + ' 크게 보기">' +
            (m.img ? imgHTML(m, 'm-thimg') : '<span class="m-thimg"></span>') +
            '<span class="m-mn">' + esc(m.name) + '</span></th>';
        }).join('') +
      '</tr></thead><tbody>' +
      WATCHES.map(function(w, i){
        return '<tr><th class="m-rowh">' + esc(w.name) + '</th>' +
          head.map(function(m){
            return '<td class="v-' + V[m.r[i]].cls + '">' + MARKS[m.r[i]] + '</td>';
          }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  /* ── PC 위젯: 충전기 17열 매트릭스 ── */
  function renderWidget(){
    var q = norm(state.q);
    var head = MODELS.filter(function(m){ return hit(m, q); });
    sumEl.innerHTML = '<span class="wc-sumk">전체 호환성 표</span>' +
      '<span class="wc-sumn">' + MODELS.length + '종 충전기 × ' + WATCHES.length + '기종 · 사진·이름을 누르면 크게</span>';

    if(!head.length){
      bodyEl.innerHTML = '<div class="wc-empty"><b>검색 결과가 없습니다</b><br>다른 모델명으로 찾아보세요 — 예: EP-P5400, OR825, 배터리</div>';
      return;
    }

    bodyEl.innerHTML = '<div class="wc-tblwrap"><table class="wc-tbl">' +
      '<colgroup><col class="c0">' + head.map(function(){ return '<col>'; }).join('') + '</colgroup>' +
      '<thead><tr><th class="c0">구분</th>' +
        head.map(function(m){
          return '<th scope="col" class="wc-mh" data-wcm="' + m.id + '" role="button" tabindex="0" title="' +
            esc(m.name) + ' 크게 보기">' +
            '<span class="th-ph">' + (m.img ? imgHTML(m) : '<span class="wc-noimg">이미지<br>없음</span>') + '</span>' +
            '<span class="th-nm">' + esc(m.name) + '</span>' +
            '<span class="th-kd">' + esc(m.kind) + '</span>' +
            (m.tag === 'none' ? '' : '<span class="th-tg wc-tg ' + m.tag + '">' + esc(m.tagTx) + '</span>') +
          '</th>';
        }).join('') +
      '</tr></thead><tbody>' +
      WATCHES.map(function(w, i){
        return '<tr' + (i === 0 ? ' class="hl"' : '') + '><th scope="row">' + esc(w.name) + '</th>' +
          head.map(function(m){
            return '<td class="v-' + V[m.r[i]].cls + '">' + MARKS[m.r[i]] + '</td>';
          }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  function render(){
    var wide = isWide();
    if(!picked) state.watch = wide ? 'all' : 'w78';     /* PC 기본 = 전체 표, 폰 기본 = Watch7,8 */
    var matrix = (state.watch === 'all');
    root.classList.toggle('wc-wide', wide && matrix);
    root.classList.toggle('wc-cards', !matrix);
    if(chipsEl){
      chipsEl.style.display = '';                       /* v223 — PC에서도 기종 칩은 늘 보입니다 */
      chipsEl.innerHTML = chipsHTML();                  /* 기본 선택(폰 Watch7,8 · PC 전체 표)도 칩에 반영 */
    }
    if(legendEl) legendEl.className = 'wc-legend' + (wide && matrix ? ' wide' : '');
    if(!matrix) renderCards();
    else if(wide) renderWidget();
    else renderAll();
  }

  /* ── 충전기 크게 보기 팝업 ── */
  function modelById(id){
    var hitM = null;
    MODELS.forEach(function(m){ if(m.id === id) hitM = m; });
    return hitM;
  }
  function modalHTML(m){
    var rows = WATCHES.map(function(w, i){
      var v = V[m.r[i]];
      return '<div class="wc-mrow g-' + v.cls + '">' +
        '<b>' + esc(w.name) + '<i>' + esc(w.full) + '</i></b>' +
        '<span class="wc-b ' + v.cls + '"><i>' + v.g + '</i>' + v.t + '</span>' +
        '<em class="wc-mnote">' + esc(v.note) + '</em>' +
      '</div>';
    }).join('');
    return '<figure class="wc-mfig">' +
        (m.img ? '<img src="' + m.img + '" alt="' + esc(m.name) + '" decoding="async" ' +
          'onerror="window.__wcImgErr&&window.__wcImgErr(this)">'
          : '<span class="wc-noimg">이미지 없음</span>') +
      '</figure>' +
      '<div class="wc-mhd"><b id="wcModalName">' + esc(m.name) + '</b>' +
        '<span class="wc-mkd">' + esc(m.kind) + ' · ' + esc(m.note) + '</span>' + tagHTML(m) +
      '</div>' +
      '<div class="wc-mlist">' + rows + '</div>';
  }
  function openModal(id){
    var m = modelById(id);
    if(!m || !modalEl || !modalBody) return;
    modalBody.innerHTML = modalHTML(m);
    modalEl.hidden = false;
    modalEl.setAttribute('data-model', m.id);
    root.classList.add('wc-mopen');
    var x = document.getElementById('wcModalX');
    if(x && x.focus){ try{ x.focus(); }catch(e){} }
  }
  function closeModal(){
    if(!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    modalEl.removeAttribute('data-model');
    if(modalBody) modalBody.innerHTML = '';
    root.classList.remove('wc-mopen');
  }

  function bind(){
    if(chipsEl) chipsEl.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('.wc-chip') : null;
      if(!b) return;
      state.watch = b.getAttribute('data-w');
      picked = true;
      render();
    });
    /* 충전기 머리(사진·이름)를 누르면 크게 보기 / 바탕·닫기 버튼을 누르면 닫기 */
    if(modalEl) modalEl.addEventListener('click', function(e){
      if(e.target && e.target.closest && e.target.closest('[data-wcm-close]')) closeModal();
    });
    document.addEventListener('click', function(e){
      var h = e.target && e.target.closest ? e.target.closest('[data-wcm]') : null;
      if(!h) return;
      openModal(h.getAttribute('data-wcm'));
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){ closeModal(); return; }
      var a = document.activeElement;
      if((e.key === 'Enter' || e.key === ' ') && a && a.getAttribute && a.getAttribute('data-wcm')){
        e.preventDefault();
        openModal(a.getAttribute('data-wcm'));
      }
    });
    if(qEl){
      qEl.value = state.q;
      qEl.addEventListener('input', function(){ state.q = qEl.value; render(); });
      qEl.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ qEl.value = ''; state.q = ''; render(); } });
    }
    if(clrEl) clrEl.addEventListener('click', function(){
      state.q = '';
      if(qEl){ qEl.value = ''; try{ qEl.focus(); }catch(e){} }
      render();
    });
    /* 창 크기가 바뀌면(미니창 ⇄ 위젯) 그 폭에 맞는 모양으로 다시 그립니다 */
    var rt = 0;
    window.addEventListener('resize', function(){
      clearTimeout(rt);
      rt = setTimeout(function(){ if(root.classList.contains('on')) render(); }, 140);
    });
  }

  /* 홈 [이번 주 바뀐 것] → 워치 충전 화면으로 (05 탭이 열린 뒤 하위 탭을 고릅니다) */
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-wc-open]') : null;
    if(!b) return;
    setTimeout(function(){
      if(window.__infoJump){ try{ window.__infoJump('wcharge'); }catch(err){} }
    }, 20);
  });

  if(coverEl) coverEl.textContent = '충전기 ' + MODELS.length + '종 · 워치 ' + WATCHES.length + '기종';
  if(legendEl) legendEl.innerHTML = legendHTML();
  bind();
  render();

  /* 자동 점검용 — 화면을 읽기만 합니다 */
  window.__wcharge = {
    state: function(){ return { watch:state.watch, q:state.q, wide:isWide() }; },
    setWatch: function(w){ state.watch = w; picked = true; render(); },
    openModel: function(id){ openModal(id); },
    closeModal: function(){ closeModal(); },
    modal: function(){
      if(!modalEl) return null;
      return {
        open: !modalEl.hidden,
        model: modalEl.getAttribute('data-model') || '',
        title: (document.getElementById('wcModalName') || {}).innerText || '',
        rows: Array.prototype.map.call(modalBody.querySelectorAll('.wc-mrow'), function(r){
          return (r.innerText || '').replace(/\s+/g, ' ').trim();
        }),
        imgW: (function(){ var i = modalBody.querySelector('img');
          return i ? Math.round(i.getBoundingClientRect().width) : 0; })()
      };
    },
    setQ: function(v){ state.q = String(v == null ? '' : v); if(qEl) qEl.value = state.q; render(); },
    counts: function(w){ return countFor(w || state.watch); },
    total: function(){ return { models:MODELS.length, watches:WATCHES.length }; },
    groups: function(){
      var out = {};
      Array.prototype.forEach.call(bodyEl.querySelectorAll('.wc-group'), function(g){
        var k = /g-([fnsx])/.exec(g.className);
        out[k ? k[1] : '?'] = g.querySelectorAll('.wc-item').length;
      });
      return out;
    },
    chips: function(){
      return Array.prototype.map.call(chipsEl.querySelectorAll('.wc-chip'), function(b){
        return { w:b.getAttribute('data-w'), on:b.classList.contains('on') };
      });
    },
    matrix: function(){
      var t = bodyEl.querySelector('table');
      if(!t) return null;
      var heads = Array.prototype.map.call(t.querySelectorAll('thead th'), function(th){
        return (th.innerText || '').replace(/\s+/g, ' ').trim();
      });
      var rows = Array.prototype.map.call(t.querySelectorAll('tbody tr'), function(tr){
        return {
          watch: (tr.querySelector('th').innerText || '').trim(),
          cells: Array.prototype.map.call(tr.querySelectorAll('td'), function(td){ return td.innerText.trim(); })
        };
      });
      return { cols:heads.length, heads:heads, rows:rows };
    },
    images: function(){
      return Array.prototype.map.call(bodyEl.querySelectorAll('img'), function(i){
        return { src:i.getAttribute('src'), ok:i.complete && i.naturalWidth > 0 };
      });
    },
    legend: function(){ return (legendEl.innerText || '').replace(/\s+/g, ' ').trim(); }
  };
})();
