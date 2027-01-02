
/* ══════════════════ 2페이지 · 예상수리비 조회 ══════════════════ */
(function(){
  var root = document.getElementById('page-repair');
  if(!root) return;

  var loadEl = document.getElementById('rpLoad');
  var errEl  = document.getElementById('rpError');
  var retryEl = document.getElementById('rpRetry');
  var REPAIR_PRICES = [];      /* data/repair-prices.json (v74) */
  var MODEL_SPECS = {};        /* data/model-specs.json (v2213) */

  function boot(list){
    REPAIR_PRICES = list;

  var SERIES = [['S','S 시리즈'],['FOLD','Z 폴드'],['FLIP','Z 플립'],['A','A 시리즈'],['TAB','갤럭시Tab']];
  var selSeries = 'S', model = null, capKey = null, doReturn = true;
  var cpRate = 0;   /* v100 — 삼케플 자기부담 비율(0 = 적용 안 함) */
  var cpEmp = false;       /* v152 — 임직원 25% 할인(삼케플 비율과 서로 배타) */
  var CP_MIN = 30000;      /* v152 — 삼케플 최소 자기부담금 3만 원 */
  var EMP_FACTOR = 0.75;   /* v152 — 임직원 25% 할인 */
  /* v2.2.110 — 100원 절사(버림): 삼케플 자기부담금 · 임직원 할인가의 100원 미만 끝자리를 버립니다.
     예) 삼케플 25% 118,125원 → 118,100원 · 임직원 118,125원 → 118,100원 */
  function floor100(n){ return Math.floor(n / 100) * 100; }
  /* v220 — 리퍼(리퍼 단품·리퍼 액정)는 화면·합계·감열지 어디에서도 다루지 않습니다.
     단가 데이터(refurbD·refurbDMain)는 주간·월간 대조 호환을 위해 그대로 두고 표시만 하지 않습니다. */
  var picked = { main:false, sub:false, deco:false, octa:false, back:false, bat:false, mb:false };
  /* ── v221 — 전면(메인) 액정(main)과 옥타 단품수리(octa)는 **대체 수리**입니다.
     단품은 액정을 통째로 바꾸지 않고 파손된 부품만 선별 교체하는 방식이라,
     둘을 함께 수리하는 일은 없습니다(승규 님 지시 "두개가 애초에 합쳐서 수리가안돼").
     · 한쪽을 켜면 다른 쪽은 자동으로 꺼집니다(끌 때는 그대로).
     · 그래도 새는 곳이 없게 합계·복사·감열지·부품 목록에서는 main 이 켜져 있으면
       octa 를 한 번 더 걸러 냅니다(skipPart). */
  function skipPart(k){ return k === 'octa' && !!picked.main; }
  /* v171 — 마지막으로 누른 부품 행. 제보 창의 부품 칸은 '지금 보고 있던 부품'을 기본으로 엽니다.
     (v170까지는 늘 전면 액정이 기본이라 배터리를 보다가 제보하면 전면 액정으로 잘못 접수됐습니다) */
  var lastPartKey = null;
  /* 마지막으로 고른 계열·모델·용량 기억 */
  var SEL_KEY = 'sangrokRepairSel';
  function saveSel(){
    try{ localStorage.setItem(SEL_KEY, JSON.stringify({ s:selSeries, m:(model && model.model) || '', c:capKey || '' })); }catch(e){}
  }
  function readSel(){
    try{ return JSON.parse(localStorage.getItem(SEL_KEY) || 'null'); }catch(e){ return null; }
  }

  /* ── v146 — 자주 보는 기종 고정 (최대 6개 · 이 기기에만 저장) ──
     · [📌 고정] 은 지금 고른 기종을 맨 앞에 넣습니다. 6개를 넘으면 가장 오래된 것을 뺍니다.
     · 고정한 기종은 계열 탭 · 모델 선택 위에 칩으로 늘 떠 있어 한 번에 전환할 수 있습니다.
     · 360px 미니창에서도 깨지지 않게 칩은 줄바꿈되고, 이름이 길면 … 로 줄입니다. */
  var PINS_KEY = 'sangrokRepairPins', MAX_PINS = 6;
  var pins = readPins();
  function readPins(){
    try{
      var a = JSON.parse(localStorage.getItem(PINS_KEY) || '[]');
      if(!Array.isArray(a)) return [];
      var out = [], i;
      for(i = 0; i < a.length; i++){
        if(typeof a[i] === 'string' && out.indexOf(a[i]) < 0) out.push(a[i]);
      }
      return out.slice(0, MAX_PINS);
    }catch(e){ return []; }
  }
  function savePins(){
    try{ localStorage.setItem(PINS_KEY, JSON.stringify(pins)); }catch(e){}
  }
  function modelByCode(code){
    for(var i = 0; i < REPAIR_PRICES.length; i++){ if(REPAIR_PRICES[i].model === code) return REPAIR_PRICES[i]; }
    return null;
  }
  function pinName(m){
    return String((m && m.name) || '').replace(/^갤럭시\s*/, '').replace(/\s*5G$/, '');
  }
  function renderPins(){
    if(!elPins) return;
    /* 단가표에서 빠진 기종은 조용히 정리 */
    var before = pins.length;
    pins = pins.filter(function(code){ return !!modelByCode(code); });
    if(pins.length !== before) savePins();
    if(!pins.length){ elPins.hidden = true; elPins.innerHTML = ''; syncPinBtn(); return; }
    elPins.hidden = false;
    elPins.innerHTML = '<span class="rp-pins-l" title="자주 보는 기종">' + IC('pin', 'xs') + ' 자주 보는 기종</span>' + pins.map(function(code){
      var m = modelByCode(code);
      if(!m) return '';
      var on = !!(model && model.model === code);
      return '<span class="rp-pch' + (on ? ' on' : '') + '">' +
        '<button class="rp-pgo" type="button" data-pin="' + chgEsc(code) + '" title="' + chgEsc(m.name + ' (' + code + ')') + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + chgEsc(pinName(m)) + '</button>' +
        '<button class="rp-px" type="button" data-unpin="' + chgEsc(code) + '" title="고정 해제" aria-label="' + chgEsc(m.name) + ' 고정 해제">' + IC('x', 'xs') + '</button>' +
      '</span>';
    }).join('');
    syncPinBtn();
  }
  function syncPinBtn(){
    if(!elPin) return;
    var on = !!(model && pins.indexOf(model.model) >= 0);
    elPin.classList.toggle('on', on);
    elPin.setAttribute('aria-pressed', on ? 'true' : 'false');
    var pinTx = elPin.querySelector('.rp-pin-tx');
    var pinNameTx = on ? '고정됨' : '고정';
    if(pinTx) pinTx.textContent = pinNameTx; else elPin.textContent = pinNameTx;
    elPin.title = on ? '누르면 이 기종의 고정을 풉니다' : '지금 고른 기종을 자주 보는 기종에 고정합니다';
  }
  function togglePin(){
    if(!model){ rpToastMsg('기종을 먼저 고르세요'); return; }
    var code = model.model, i = pins.indexOf(code);
    if(i >= 0){
      pins.splice(i, 1);
      savePins(); renderPins();
      rpToastMsg(pinName(model) + ' 고정을 풀었습니다');
      return;
    }
    pins.unshift(code);
    var dropped = '';
    if(pins.length > MAX_PINS){
      var d = pins.pop();
      var dm = modelByCode(d);
      dropped = dm ? pinName(dm) : d;
    }
    savePins(); renderPins();
    rpToastMsg(dropped ? ('고정 ' + MAX_PINS + '개를 넘어 ‘' + dropped + '’을 뺐습니다') : (pinName(model) + ' 고정했습니다'));
  }

  var elSer = document.getElementById('rpSeries');
  var elSel = document.getElementById('rpModel');
  var elPins = document.getElementById('rpPins');
  var elPin = document.getElementById('rpPin');
  var elCaps = document.getElementById('rpCaps');
  var elParts = document.getElementById('rpParts');
  var elSum = document.getElementById('rpSum');
  var elAmt = document.getElementById('rpAmt');
  var elAmtTag = document.getElementById('rpAmtTag');
  var elCpBtns = document.getElementById('rpCpBtns');
  var elDuo = document.getElementById('rpDuo');
  var elOwn = document.getElementById('rpOwn');
  var elOwnLab = document.getElementById('rpOwnLab');
  var elNet = document.getElementById('rpNet');
  var elCpNote = document.getElementById('rpCpNote');
  var elTotal = document.getElementById('rpTotal');
  var elSpec = document.getElementById('rpSpec');
  var elCombo = document.getElementById('rpCombo');
  var elPipe = document.getElementById('rpPipe');   /* v2.3.0 — 연계성 파이프라인 한 줄 */
  var elQMeta = document.getElementById('rpQMeta'); /* v2.7.0 — 견적 카드 머리 '부품 금액' (표시용) */
  var elToast = document.getElementById('rpToast');
  /* v2.4.0 — 이모지 대신 공통 선형 SVG 아이콘(js/icons.js 의 window.__IC) */
  function IC(name, cls){
    if(window.__IC) return window.__IC(name, cls);
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }

  /* ══════════ v2213 · 모델 핵심 스펙 띠 (data/model-specs.json) ══════════
     · 모델을 고르면 모델 줄 바로 아래에 한 줄로 붙습니다(시안 2).
     · 표에 없는 기종은 띠를 아예 그리지 않습니다 — 모르는 값을 지어내지 않습니다.
     · 스펙 한 줄 만드는 함수는 Ctrl+K 통합검색(js/search.js)과 함께 씁니다(window.__modelSpecLine). */
  function specOf(code){ return (code && MODEL_SPECS[code]) || null; }
  function specWatt(w){
    w = Number(w) || 0;
    if(w >= 45) return '초고속 <b>' + w + 'W</b>';
    if(w >= 25) return '고속 ' + w + 'W';
    return w ? (w + 'W') : '';
  }
  function specLineHtml(s){
    if(!s) return '';
    var parts = [];
    if(s.year) parts.push('<b>' + s.year + '년</b> 출시');
    parts.push('eSIM ' + (s.esim ? '<span class="ok">○</span>' : '<span class="no">✕</span>'));
    parts.push((!s.water || s.water === '미지원') ? '방수 <span class="no">✕</span>'
                                                  : '<b>' + tx(s.water) + '</b> 방수');
    parts.push('무선충전 ' + (s.wireless ? '<span class="ok">○</span>' : '<span class="no">✕</span>'));
    var watt = specWatt(s.watt);
    if(watt) parts.push(watt);
    (s.feat || []).forEach(function(f){ parts.push('<b>' + tx(f) + '</b>'); });
    return parts.join('<span class="d">·</span>');
  }
  function renderSpec(){
    if(!elSpec) return;
    var s = specOf(model && model.model);
    if(!s){ elSpec.hidden = true; elSpec.innerHTML = ''; return; }
    elSpec.hidden = false;
    elSpec.innerHTML = '<div class="spc" role="group" aria-label="모델 핵심 스펙"' +
      ' title="삼성전자 공식 제원 기준 · eSIM 은 국내 모델 기준">' +
      '<span class="spc-tag">스펙</span>' +
      '<span class="spc-line">' + specLineHtml(s) + '</span></div>';
  }

  function won(n){ return (n||0).toLocaleString('ko-KR'); }
  function mbKeys(m){ return Object.keys(m.mb || {}); }
  function capsOf(m){ return mbKeys(m).sort(function(a,b){ return capGB(a)-capGB(b); }); }
  function capGB(s){
    var m = String(s).match(/([0-9]+)\s*(TB|GB)?/i);
    if(!m) return 0;
    var n = parseInt(m[1],10) || 0;
    return /TB/i.test(m[2]||'') ? n*1024 : n;
  }
  /* 반납가·미반납가가 서로 다른 금액으로 있는지 */
  function hasPair(p){ return !!(p && p[0] && p[1] && p[0]!==p[1]); }

  /* 계열 칩 */
  elSer.innerHTML = SERIES.map(function(s){
    return '<button class="rp-ser" type="button" role="tab" data-ser="'+s[0]+'">'+s[1]+'</button>';
  }).join('');

  /* 계열별 정렬 — A·갤럭시Tab 은 수집 원본 순서가 뒤섞여 있어 직접 지정 (v75 → v111 → v114 재정렬)
     · A: 모델 코드 접두사 묶음(SM-A → SM-M → SM-G) 안에서 숫자 내림차순
       SM-A826S(퀀텀2) → SM-A716S(A 퀀텀) → 퀀텀6 → 퀀텀5 → 퀀텀4 → A53 5G → … → A10e →
       SM-M(퀀텀3 · 점프3·점프4·점프2 · 버디2 · M20 · 와이드9·와이드8·와이드7 · M12) → SM-G(A9 Pro · A8 Star · 엑스커버5)
     · TAB: 탭 S 최신 내림차순(S11 Ultra → S4, 같은 세대는 5G → Wi-Fi) 다음 탭 A(A8 → A6 With S Pen) → data/repair-prices.json 과 같은 순서 */
  var ORDER = {
    A: ['SM-A826S','SM-A716S','SM-A576S','SM-A566S','SM-A556S','SM-A546S','SM-A536N','SM-A528N','SM-A516N','SM-A426N','SM-A376N','SM-A366N','SM-A356N','SM-A346N','SM-A336N','SM-A325N','SM-A315N','SM-A276K','SM-A256N','SM-A245N','SM-A235N','SM-A217N','SM-A176L','SM-A175N','SM-A166L','SM-A165N','SM-A156L','SM-A155N','SM-A125N','SM-A102N','SM-M536S','SM-M446K','SM-M366K','SM-M336K','SM-M236L','SM-M205N','SM-M176S','SM-M166S','SM-M156S','SM-M127N','SM-G887N','SM-G885S','SM-G525N'],
    TAB: ['SM-X936N','SM-X930','SM-X736N','SM-X730','SM-X926N','SM-X920N','SM-X826N','SM-X820N','SM-X626N','SM-X620N','SM-X526N','SM-X520N','SM-X406N','SM-X400','SM-X910N','SM-X810N','SM-X710N','SM-X900N','SM-X800N','SM-X806N','SM-X808N','SM-X700N','SM-T976N','SM-T970N','SM-T870N','SM-T733N','SM-T736N','SM-T865N','SM-T860N','SM-P615N','SM-P610','SM-T725N','SM-T720N','SM-T835N','SM-X210','SM-X200N','SM-X205N','SM-T595N','SM-T515N','SM-T385','SM-P580N']
  };
  function seriesList(ser){
    var list = REPAIR_PRICES.filter(function(m){ return m.series===ser; });
    var rank = ORDER[ser];
    if(rank){
      var at = function(m){ var i = rank.indexOf(m.model); return i<0 ? 99 : i; };
      list.sort(function(a,b){ return at(a)-at(b); });
    }
    return list;
  }

  /* 모델 드롭다운 — 네이티브 select: 마우스 휠·스크롤바 드래그·클릭으로 바로 선택 */
  function fillSel(ser){
    var list = seriesList(ser);
    var sig = list.map(function(m){ return m.model; }).join(',');
    if(elSel.dataset.sig !== sig){
      elSel.innerHTML = list.map(function(m){
        return '<option value="'+m.model+'">'+m.model+' · '+m.name+'</option>';
      }).join('');
      elSel.dataset.sig = sig;
    }
    elSel.disabled = !list.length;
    return list;
  }

  function pickModel(m){
    model = m; capKey = capsOf(m)[0] || null;
    /* v82 — 기본 체크는 전면(메인) 액정만. 서브(커버) 액정·옥타 단품은 사용자가 눌러 추가 */
    picked = { main:true, sub:false, deco:false, octa:false, back:false, bat:false, mb:false };
    lastPartKey = null;   /* v171 — 기종을 바꾸면 부품도 새로 고르게 합니다 */
    doReturn = true;
    if(m.series !== selSeries) selSeries = m.series;
    fillSel(selSeries);
    elSel.value = m.model;
    render();
    saveSel();
  }

  function render(){
    /* 계열 */
    [].forEach.call(elSer.children, function(b){ b.classList.toggle('on', b.dataset.ser===selSeries); });
    renderPins();
    renderSpec();
    curBadges = badgeMap(model);   /* v22114 — 최근 7일(오늘 KST 기준) 변경만 부품 가격 옆 배지로 */

    /* 용량 칩 */
    var caps = model ? capsOf(model) : [];
    if(model && caps.length>1){
      elCaps.hidden = false;
      elCaps.innerHTML = caps.map(function(c){
        return '<button class="rp-cap'+(c===capKey?' on':'')+'" type="button" data-cap="'+c+'">'+c+'</button>';
      }).join('');
    } else { elCaps.hidden = true; elCaps.innerHTML = ''; }

    /* 부품 */
    if(!model){ elParts.innerHTML=''; updateTotal(); return; }
    var m = model, html = '';
    /* 메인 액정 (반납가 / 미반납가 함께 표기) */
    if(m.d && (m.d[0] || m.d[1])){
      html += part('main','전면(메인) 액정', doReturn ? (m.d[0]||m.d[1]) : (m.d[1]||m.d[0]), retLines(m.d, 'main'));
    }
    /* 액정 반납 체크 항목 — 메인·서브 액정 금액을 함께 반납가/미반납가로 전환 */
    /* v152 — 액정을 하나도 안 골랐으면 '액정 반납'도 함께 빠집니다(전면 액정을 끄면 자동 해제) */
    if((hasPair(m.d) || hasPair(m.sub)) && (picked.main || picked.sub)) html += retCard();
    /* 서브 액정 */
    if(m.sub && (m.sub[0] || m.sub[1])) html += part('sub','서브(커버) 액정', doReturn ? (m.sub[0]||m.sub[1]) : (m.sub[1]||m.sub[0]), retLines(m.sub, 'sub'));
    else if(m.subSingle) html += part('sub','서브(커버) 액정', m.subSingle, '');
    /* DECO — 폴드·플립 6종에만 값이 있어 그 기종에만 한 칸 나옵니다 (v205) */
    if(m.deco) html += part('deco','DECO', m.deco, '');
    /* v220 — 단품(octa)은 값이 있는 기종에만 지금처럼 한 칸 나옵니다.
       리퍼 단품·리퍼 액정(MAIN) 카드는 그리지 않습니다(승규 님 지시 "리퍼비용 아예빼자"). */
    if(m.octa) html += part('octa','옥타 단품수리', m.octa, '');
    if(m.back) html += part('back','후면커버', m.back, '');
    if(m.bat) html += part('bat','배터리', m.bat, '');
    if(m.mb && capKey && m.mb[capKey]!=null) html += part('mb','메인보드 '+(caps.length>1?capKey:''), m.mb[capKey], '');
    /* 모델 전용 추가 부품 (extras) — 해당 모델 항목에만 정의된 것만 나옵니다 (v77) */
    (m.extras||[]).forEach(function(ex){
      html += part('x:'+ex.key, ex.label, ex.price, extraNote(ex));
    });
    elParts.innerHTML = html;

    updateTotal();
  }

  /* 추가 부품의 공임·부품 내역 (서브텍스트) */
  function extraNote(ex){
    if(!ex || (!ex.labor && !ex.part)) return '';
    return '<u class="wrap">공임 '+won(ex.labor||0)+' + 부품 '+won(ex.part)+'</u>';
  }
  function extraOf(key){
    if(!model || key.indexOf('x:')!==0) return null;
    var list = model.extras || [];
    for(var i=0;i<list.length;i++){ if('x:'+list[i].key===key) return list[i]; }
    return null;
  }

  /* v2294 — 🚩 단가 제보 깃발. 부품 카드 오른쪽 끝에 작은 알약 단추를 붙입니다.
     · button 안에 button 을 넣으면 HTML 이 바깥 button 을 먼저 닫아 버려서, 카드 자체는
       role="button" 인 div(.rp-part) 로 바꾸고 그 안에 체크 표시·글·가격(.rp-pc)과
       별도 <button class="rp-flag"> 를 둡니다(모양·체크 동작·기존 선택자 [data-part] 그대로).
     · 금액이 있는 부품 카드에만 붙습니다 — '액정 반납' 토글(retCard)에는 붙이지 않습니다.
     · 깃발을 누르면 elParts 클릭 처리에서 [data-flag] 를 먼저 보고 stopPropagation() 하므로
       카드 체크(상위 .rp-part)는 같이 눌리지 않습니다. */
  /* v22114 — 부품 카드 가격 옆 '최근 7일 단가 변경' 알약 배지 (render() 가 만든 curBadges 사용)
     · 인상 ▲+3,000(#FEF2F2 · #DC2626) / 인하 ▼-7,000(#EFF6FF · #2563EB)
     · 7일이 지나면 chgFresh() 에서 빠져 저절로 사라집니다. title 로 변경 전→후를 1줄 안내.
     · 반납가/미반납가 두 줄이 있는 액정은 그 줄 옆(retLines)에, 단일가일 때만 가격 옆에 붙입니다. */
  function part(key,label,price,note){
    var on = !!picked[key];
    var badge = '';
    if(key === 'main' || key === 'sub'){
      var pr = key === 'main' ? (model && model.d) : ((model && model.sub && (model.sub[0] || model.sub[1])) ? model.sub : null);
      if(!hasPair(pr)){
        var one = curBadges[key + '|'] || curBadges[key + '|ret'] || curBadges[key + '|nore'];
        if(one) badge = chgPill(one);
      }
    } else if(key === 'mb'){
      badge = badgePill('mb|' + (capKey || ''));
    } else {
      badge = badgePill(key + '|');
    }
    return '<div class="rp-part'+(on?' on':'')+'" role="button" tabindex="0" aria-pressed="'+(on?'true':'false')+'" data-part="'+key+'">'+
      '<span class="rp-pc"><em></em><b>'+label+'</b>'+
      /* v2.4.0 — 제보 깃발은 가격 왼쪽(같은 줄)에 선형 SVG 로 */
      '<button class="rp-flag" type="button" data-flag="'+key+'" aria-label="'+label+' 단가 제보" title="단가가 다르면 알려 주세요">'+IC('flag','xs')+'제보</button>'+
      '<span class="rp-pr"><i>'+won(price)+'<span class="rp-won">원</span></i>'+badge+'</span>'+
      /* v2.4.0 — 반납/미납 · 공임 내역(u)은 이름 아래 둘째 줄에 한 묶음으로 */
      (note ? '<span class="rp-us">' + note + '</span>' : '')+'</span>'+
    '</div>';
  }
  function badgePill(id){ var c = curBadges[id]; return c ? chgPill(c) : ''; }

  /* 전면/서브 액정 카드 아래 반납가 · 미반납가 두 줄 (현재 적용되는 쪽을 진하게 · v22114 줄마다 변경 배지) */
  function retLines(p, key){
    if(!hasPair(p)) return '';
    key = key || 'main';
    return retLine('반납', won(p[0]), doReturn, curBadges[key + '|ret']) +
           retLine('미반납', won(p[1]), !doReturn, curBadges[key + '|nore']);
  }
  function retLine(tag, amt, hl, c){
    if(c) return '<u class="rp-ul'+(hl?' hl':'')+'"><span class="rp-ut">'+tag+' '+amt+'</span>'+chgPill(c)+'</u>';
    return '<u class="'+(hl?'hl':'')+'">'+tag+' '+amt+'</u>';
  }

  function retCard(){
    return '<button class="rp-part rp-ret'+(doReturn?' on':'')+'" type="button" data-ret="1">'+
      '<em></em><b>액정 반납</b><i>'+(doReturn?'반납가 적용':'미반납가 적용')+'</i>'+
      '<u>'+(doReturn?'해제하면 미반납가':'누르면 반납가')+'</u></button>';
  }

  function priceOf(key){
    var m = model; if(!m) return 0;
    if(key==='main') return m.d ? (doReturn ? (m.d[0]||m.d[1]) : (m.d[1]||m.d[0])) : 0;
    /* v82 — sub 가 [null,null] 이고 단일가(subSingle)만 있는 모델(폴드 스페셜에디션)은 subSingle 을 쓴다 */
    if(key==='sub'){
      if(m.sub && (m.sub[0] || m.sub[1])) return doReturn ? (m.sub[0]||m.sub[1]) : (m.sub[1]||m.sub[0]);
      return m.subSingle || 0;
    }
    if(key==='octa') return m.octa||0;
    /* v205 — DECO (폴드·플립 낱개 부품 단가표의 DECO 칸) */
    if(key==='deco') return m.deco||0;
    if(key==='back') return m.back||0;
    if(key==='bat') return m.bat||0;
    if(key==='mb') return (m.mb && capKey) ? (m.mb[capKey]||0) : 0;
    if(key.indexOf('x:')===0){ var ex = extraOf(key); return ex ? (ex.price||0) : 0; }
    return 0;
  }
  function retTag(p){ return hasPair(p) ? (doReturn?'(반납가)':'(미반납가)') : ''; }
  function labelOf(key){
    var m = model||{};
    if(key==='main') return '전면(메인) 액정'+retTag(m.d);
    if(key==='sub') return '서브(커버) 액정'+retTag(m.sub);
    if(key==='octa') return '옥타 단품수리';
    if(key==='deco') return 'DECO';
    if(key==='back') return '후면커버';
    if(key==='bat') return '배터리';
    if(key==='mb') return '메인보드 '+(capKey||'');
    if(key.indexOf('x:')===0){ var ex = extraOf(key); return ex ? ex.label : key; }
    return key;
  }

  /* ── 기본 부품 2개 이상 동시 교체: 공임 통합 차감 (v79) ──
     공개 단가는 (부품비 + 단품 공임비)가 이미 합산된 금액이라, 기본 부품을 함께
     교체하면 공임이 한 번만 들어갑니다. 단품 공임 합계와 통합 공임의 차액을 빼 줍니다.
     · 기본 부품: 전면(메인) 액정 · 메인보드 · 배터리 · 후면커버
     · 전면 액정 + 메인보드를 함께 하면 통합 공임(S·A 48,000 / Tab 51,000),
       그 외 조합은 선택된 부품 중 가장 큰 단품 공임 하나만 적용
     · SUB+FPCB 등 추가 부품은 계산에서 제외(폴더블의 서브 액정은 v207부터 포함)
     · v205 — Z 폴드(series FOLD)는 전면(메인) 액정 + 서브 액정을 함께 교체하면
       공임이 한 번만 들어가 22,000원을 뺍니다(전면메인액정 + 서브액정 공임 포함 금액 기준).
       예) 폴드6 전면 739,000 + 서브 123,000 = 862,000 − 22,000 = 840,000
           v2224 — 여기에 그 기종 `mainSubKit`(폴드6 2,000원)까지 빼서 838,000원
     · v207 — Z 폴드·Z 플립도 같은 규칙 대상입니다(공임 기준표의 폴더블 칸).
       단품 공임: 전면(메인) 액정 40,000 · 서브 액정 22,000 · 메인보드 40,000 ·
       배터리 37,000 · 후면커버(메인부 백글라스) 14,500 (폴드·플립 같음)
       동시 교체 통합 공임(선택된 부품에 해당하는 것 중 가장 큰 값, 단품 최대 공임보다 작지 않게):
        · 메인보드 + 메인/서브 부품 동시 교체 → 폴드 55,000 / 플립 44,000
        · 메인(OCTA) + 배터리 → 폴드·플립 62,000
        · 배터리 + 전장물 → 폴드 44,000 / 플립 37,000
        · 후면(백글라스) + 서브 액정 → 폴드 29,500 / 플립 25,500
        · 후면(기구물) + 메인 부품 → 폴드 40,000 / 플립 33,000
        · 전면 + 서브 액정 → 전면 공임 한 번(40,000) = 22,000원 차감
       예) 폴드6 액정 739,000 + 메인보드 891,000 → 공임 80,000 중 55,000만 적용 = 1,605,000
       예) 폴드6 액정 739,000 + 배터리 135,000 → 공임 77,000 중 62,000 = 859,000 */
  var LABOR = {
    S:    { main:40000, mb:44000, bat:20000, back:14500 },
    A:    { main:40000, mb:44000, bat:20000, back:14500 },
    TAB:  { main:41000, mb:48000, bat:20000, back:14500 },
    FOLD: { main:40000, sub:22000, mb:40000, bat:37000, back:14500 },
    FLIP: { main:40000, sub:22000, mb:40000, bat:37000, back:14500 }
  };
  var LABOR_MAIN_MB = { S:48000, A:48000, TAB:51000 };   /* 전면 액정 + 메인보드 통합 공임 (S·A·Tab) */
  /* v207 — 폴더블 동시 교체 통합 공임 (앞의 두 값은 폴드 / 플립 순서) */
  var FOLD_COMBO = {
    DM: [55000, 44000],   /* 메인보드 및 메인/서브 부품 동시 교체 */
    DO: [29500, 25500],   /* 후면(백글라스) + 서브 액정 */
    DC: [44000, 37000],   /* 배터리 + 전장물 */
    DL: [62000, 62000],   /* 메인(OCTA) + 전장물 동시 교체 */
    DK: [40000, 33000]    /* 기구물(후면) + 메인/서브 부품 */
  };
  var BASE_PARTS = ['main','mb','bat','back'];
  /* · 단일가(subSingle)만 있는 폴드 스페셜에디션은 표에 M+S 칸이 없으므로 차감하지 않습니다 */
  function hasSubPair(m){ return !!(m && m.sub && (m.sub[0] || m.sub[1])); }
  /* 폴더블 통합 공임을 쓰는지 (S·A·Tab 은 기존 규칙 그대로) */
  function isFold(m){ return !!(m && (m.series === 'FOLD' || m.series === 'FLIP')); }
  function foldIdx(m){ return m && m.series === 'FLIP' ? 1 : 0; }
  /* 선택된 부품들에 해당하는 통합 공임 중 가장 큰 값 (없으면 0) */
  function foldComboLabor(m, sel){
    if(!isFold(m)) return 0;
    var i = foldIdx(m), best = 0;
    function has(k){ return sel.indexOf(k) >= 0; }
    function take(code){
      var v = FOLD_COMBO[code][i] || 0;
      if(v > best) best = v;
    }
    if(has('mb')) take('DM');                                   /* 메인보드가 들어가면 메인/서브 부품 동시 교체 */
    if(has('main') && has('bat')) take('DL');                   /* 메인(OCTA) + 배터리 */
    if(has('bat') && (has('sub') || has('back'))) take('DC');   /* 배터리 + 전장물 */
    if(has('sub') && has('back')) take('DO');                   /* 후면(백글라스) + 서브 액정 */
    if(has('back') && has('main')) take('DK');                 /* 후면(기구물) + 메인 부품 */
    /* 전면 + 서브만 고른 경우는 따로 통합 공임이 없어, 아래에서 단품 최대 공임(전면)이 적용됩니다 */
    return best;
  }
  /* 동시 교체 대상 부품 (폴더블은 서브 액정까지) */
  function comboNames(m){
    var parts = BASE_PARTS.slice();
    if(isFold(m) && hasSubPair(m)) parts.push('sub');
    return parts;
  }
  /* ── v2222 — 후면커버 + 서브 액정을 함께 갈면 백글라스 테이프(KIT) 값은 빼 줍니다 ──
     · 서브(커버) 액정 교체에는 백글라스 테이프 KIT 가 붙습니다. 그런데 후면커버(백글라스)까지
       새 부품으로 갈면 테이프가 이미 붙어 나오므로 KIT 를 다시 사지 않습니다 — 부품값에서 뺍니다.
     · KIT 값은 기종마다 달라서 data/repair-prices.json 의 그 기종 `backKit` 에 값이 있을 때만
       적용합니다. 값이 없는 기종은 예전 그대로라 다른 모델 금액은 1원도 바뀌지 않습니다.
       (지금은 SM-F711N 4,000원 하나 — 현장에서 확인된 조합·금액만 넣습니다.)
     · 예) SM-F711N 전면 457,000 + 서브 111,000 + 후면커버 40,500 = 608,500
          공임 통합 36,500 차감 · KIT 4,000 제외 → 합계 568,000원 */
  /* ── v2224 — 메인(전면) 액정 + 서브(커버) 액정을 함께 갈 때도 같은 방식으로 KIT 를 뺍니다 ──
     · 현장 확인(동료 제보, 2026-12-14): SM-F956N(갤럭시 Z 폴드6) 메인+서브를 함께
       반납 수리하면 전산은 838,000원인데 앱은 840,000원이었습니다. 2,000원 차이는 공임이
       아니라 부품값 — 그 기종 `mainSubKit` 값이 있을 때만 메인+서브 조합에서 뺍니다.
       값이 있는 기종은 지금 SM-F956N 2,000원 하나이고, 다른 124종은 1원도 바뀌지 않습니다.
     · 예) 폴드6 전면 739,000 + 서브 123,000 = 862,000 − 공임 통합 22,000 − KIT 2,000 = 838,000원 */
  /* ── v22106 — 후면커버 + 배터리를 함께 갈면 배터리 KIT 값을 뺍니다 ──
     · 후면커버(백글라스)를 새 부품으로 갈면 방수·접착 테이프가 이미 붙어 나와 배터리 교체용
       배터리 KIT 를 다시 사지 않습니다 — 사용자 확정(2026-12-24, SM-S928N 갤럭시 S24 Ultra 2,000원).
     · 그 기종 `batBackKit` 값이 있을 때만 후면+배터리 조합에서 뺍니다(지금은 SM-S928N 하나).
       다른 기종은 값이 없어 예전 그대로라 금액이 1원도 바뀌지 않습니다.
     · 예) SM-S928N 후면커버 77,500 + 배터리 69,000 = 146,500 − 공임 통합 14,500 − KIT 2,000 = 130,000원
     · 앞의 백글라스 KIT(후면+서브)·메인+서브 KIT 규칙을 그대로 먼저 적용하고, 한 조합에서
       KIT 차감은 한 번만 합니다(전면+후면+배터리 등 3개 이상이어도 2,000원 한 번). */
  function kitCut(m, sel){
    var none = { amt: 0, label: '', note: '' };
    if(!m) return none;
    var hasBack = sel.indexOf('back') >= 0;
    var hasSub  = sel.indexOf('sub') >= 0;
    var hasMain = sel.indexOf('main') >= 0;
    var hasBat  = sel.indexOf('bat') >= 0;
    if(hasBack && hasSub && m.backKit > 0){
      return { amt: m.backKit, label: '후면커버 KIT', note: '백글라스 동시 교체' };
    }
    if(hasMain && hasSub && m.mainSubKit > 0){
      return { amt: m.mainSubKit, label: '메인+서브 KIT', note: '메인·서브 동시 교체' };
    }
    if(hasBack && hasBat && m.batBackKit > 0){
      return { amt: m.batBackKit, label: '배터리 KIT', note: '후면 동시 교체' };
    }
    return none;
  }
  /* ── v229 — 동시 교체 공임을 '차감액'이 아니라 '적용 공임'으로도 돌려줍니다 ──
     계산은 v228 과 100% 같습니다: cut = (부품별 공임 합) - (적용 통합 공임).
     화면·복사·퀵 뷰는 cut 대신 appliedLabor 를 +금액으로 보여 줍니다
     (예: 액정+메인보드 → 부품 합계 1,401,000원 + 통합 공임 +48,000원 = 1,449,000원).
     반환: { cut: 실제 차감액, appliedLabor: 적용된 통합 공임, laborSum: 부품별 공임 합,
             kit: KIT 제외액 · kitLabel/kitNote: 그 KIT 를 화면·감열지에 쓸 이름(v2222·v2224) } */
  function comboDetail(m){
    var none = { cut: 0, appliedLabor: 0, laborSum: 0, kit: 0, kitLabel: '', kitNote: '' };
    if(!m) return none;
    var t = LABOR[m.series];
    if(!t) return none;
    var sel = comboNames(m).filter(function(k){ return picked[k] && priceOf(k) > 0; });
    if(sel.length < 2) return none;
    var laborSum = 0, maxLabor = 0;
    sel.forEach(function(k){
      var l = t[k] || 0;
      laborSum += l;
      if(l > maxLabor) maxLabor = l;
    });
    var appliedLabor;
    if(isFold(m)){
      appliedLabor = Math.max(maxLabor, foldComboLabor(m, sel));
    } else {
      appliedLabor = (picked.main && picked.mb && priceOf('main') && priceOf('mb'))
        ? (LABOR_MAIN_MB[m.series] || maxLabor)
        : maxLabor;
    }
    var cut = laborSum - appliedLabor;
    var kk = kitCut(m, sel);
    return { cut: cut > 0 ? cut : 0, appliedLabor: appliedLabor, laborSum: laborSum,
             kit: kk.amt, kitLabel: kk.label, kitNote: kk.note };
  }
  function comboCut(m){ return comboDetail(m).cut; }

  /* ── v152 — 삼케플 자기부담금(최소 3만 원) · 임직원 25% 할인 ──
     · 삼케플 : 자기부담금 = max(3만 원, 100원 절사(합계 x 비율)) / 할인 적용가 = 합계 - 자기부담금
       합계가 3만 원 미만이면 사내 전산 규정상 혜택 적용 불가(원가 그대로 + 안내).
     · 임직원 : 할인액 = 합계 - 할인 적용가, 할인 적용가 = 100원 절사(합계 x 0.75) — 최소 3만 원 제한 없음
     · v2.2.110 — 고객이 내는 금액(삼케플 자기부담금 · 임직원 할인가)을 100원 절사(버림)하고
       나머지 한쪽은 합계에서 빼서 둘의 합이 합계와 딱 맞아떨어지게 합니다. */
  /* v2292 — Ctrl+K 통합 커맨드 창(js/search.js)의 즉시 답 카드도 같은 계산을 쓰도록
     비율·임직원 여부를 인자로 받는 순수 함수로 꺼내 둡니다(계산식·문구 100% 그대로). */
  function cpCalcWith(base, rate, emp){
    var out = { applied:false, emp:false, left:0, net:base, note:'' };
    if(!(base > 0)) return out;
    if(emp){
      out.applied = true; out.emp = true;
      out.net = floor100(base * EMP_FACTOR);
      out.left = base - out.net;
      out.note = '임직원 25% 할인 적용';
      return out;
    }
    if(rate > 0){
      if(base < CP_MIN){
        out.net = base;
        out.note = '3만 원 미만은 삼케플 적용 불가';
        return out;
      }
      var own = floor100(base * rate / 100);
      out.applied = true;
      out.left = Math.max(CP_MIN, own);
      out.net = base - out.left;
      out.note = own < CP_MIN ? '최소 자기부담금 30,000원 적용' : '';
      return out;
    }
    return out;
  }
  function cpCalc(base){ return cpCalcWith(base, cpRate, cpEmp); }
  window.__cpCalc = cpCalcWith;

  function updateTotal(){
    var total = 0, names = [];
    Object.keys(picked).forEach(function(k){
      if(!picked[k]) return;
      if(skipPart(k)) return;   /* v221 — 전면 액정과 단품은 함께 합산하지 않습니다 */
      var p = priceOf(k); if(!p){ return; }
      total += p; names.push(labelOf(k));
    });
    /* 동시 교체 공임 통합 — 금액은 v228 과 같고, 표시만 '적용 통합 공임 +' 로 (v229)
       v2222 — 후면커버+서브 액정일 때 백글라스 테이프 KIT 값(cd.kit)도 부품값에서 뺍니다 */
    var cd = comboDetail(model);
    var cut = cd.cut;
    var kit = cd.kit || 0;
    var base = Math.max(0, total - cut - kit);
    /* v152 — 삼케플(최소 3만 원) · 임직원 25% */
    var cp = cpCalc(base);
    elAmt.textContent = won(base);
    if(elAmtTag) elAmtTag.hidden = !cp.applied;
    if(elTotal) elTotal.classList.toggle('cp', cp.applied);
    if(elDuo) elDuo.hidden = !cp.applied;
    if(elOwnLab) elOwnLab.textContent = cp.emp ? '임직원 할인' : '자기부담금';
    if(elOwn) elOwn.textContent = won(cp.left);
    if(elNet) elNet.textContent = won(cp.net);
    if(elCpNote){ elCpNote.hidden = !cp.note; elCpNote.textContent = cp.note || ''; }
    if(elCombo){
      if(cut > 0 && cd.appliedLabor > 0){
        elCombo.hidden = false;
        elCombo.innerHTML = '<span>부품 합계 '+won(base - cd.appliedLabor + kit)+'원 + 통합 공임 <b>+'+won(cd.appliedLabor)+'원</b></span>' +
          /* v2.4.0 — 부품 합계 = KIT 차감 전(파이프라인의 '부품'과 같은 값) · 옆에 KIT 차감을 그대로 적어
             부품 합계 + 통합 공임 − KIT = 합계 가 한 눈에 맞아떨어집니다. */
          (kit > 0 ? '<span class="rp-kit"> · '+(cd.kitLabel||'KIT')+' <b>−'+won(kit)+'원</b> 제외</span>' : '');
      } else if(cut > 0){
        elCombo.hidden = false;
        elCombo.innerHTML = '동시 교체 공임 통합 <b>-'+won(cut)+'원</b>';
      } else if(kit > 0){
        elCombo.hidden = false;
        elCombo.innerHTML = '<span class="rp-kit">'+(cd.kitLabel||'KIT')+' <b>−'+won(kit)+'원</b> 제외</span>';
      } else {
        elCombo.hidden = true;
        elCombo.innerHTML = '';
      }
    }
    elSum.textContent = model ? (names.length ? model.name+' · '+names.join(' + ') : '부품을 체크하면 합계가 바로 나옵니다') : '계열을 고르고 모델을 선택하세요';
    /* v2.3.0 — 연계성 파이프라인 한 줄: ● N건 선택 ─ 부품 ─ 공임 ─ KIT ─ 합계.
       표시용으로만 계산합니다(위 합계·cut·kit·base 금액은 1원도 바꾸지 않음).
       부품 + 공임 − KIT = 합계 가 그대로 맞아떨어지게 앞의 부품 값을 역산합니다. */
    if(elPipe){
      var pCnt = names.length;
      var pLab = (cut > 0 && cd.appliedLabor > 0) ? cd.appliedLabor : 0;
      var pCutOnly = (cut > 0 && !pLab) ? cut : 0;
      var pPart = pLab ? (base - pLab + kit) : total;   /* pLab: (부품=base−공임+KIT) + 공임 − KIT = base · 그밖: total − 공임(−cut) − KIT = base */
      var ph = '<span class="pn first' + (pCnt ? '' : ' dim') + '"><i class="pdot"></i>' + pCnt + '건 선택</span>';
      ph += '<span class="plink' + (pCnt ? ' on' : '') + '"></span><span class="pn' + (pCnt ? '' : ' dim') + '">부품 <b>' + won(pPart) + '</b></span>';
      if(pLab) ph += '<span class="plink on"></span><span class="pn">공임 <b>+' + won(pLab) + '</b></span>';
      else if(pCutOnly) ph += '<span class="plink on"></span><span class="pn">공임 <b>−' + won(pCutOnly) + '</b></span>';
      /* v2.4.0 — 좁은 폰(≤430px)에서 두 줄로 나뉘는 지점(넓을 때는 display:none) */
      ph += '<span class="pbrk" aria-hidden="true"></span>';
      if(kit > 0) ph += '<span class="plink on"></span><span class="pn">KIT <b>−' + won(kit) + '</b></span>';
      ph += '<span class="plink' + (pCnt ? ' on' : '') + '"></span><span class="pn last">합계 <b>' + won(base) + '</b></span>';
      elPipe.innerHTML = ph;
      elPipe.hidden = false;
    }
    /* v2.7.0 — 견적 카드 머리 오른쪽 '부품 N원' (표시 전용 · 위 금액 계산에는 관여하지 않음) */
    if(elQMeta){
      var qPart = (cut > 0 && cd.appliedLabor > 0) ? (base - cd.appliedLabor + kit) : total;
      elQMeta.textContent = names.length ? ('부품 ' + won(qPart)) : '';
    }
  }

  /* 이벤트 */
  elSer.addEventListener('click', function(e){
    var b = e.target.closest('.rp-ser'); if(!b) return;
    selSeries = b.dataset.ser;
    var list = seriesList(selSeries);
    if(list.length) pickModel(list[0]);
    else { model = null; fillSel(selSeries); render(); }
  });

  elSel.addEventListener('change', function(){
    var m = REPAIR_PRICES.filter(function(x){ return x.model===elSel.value; })[0];
    if(m) pickModel(m);
  });

  /* v146 — 자주 보는 기종 고정 */
  if(elPin) elPin.addEventListener('click', togglePin);
  if(elPins) elPins.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;
    var x = t.closest('[data-unpin]');
    if(x){
      var code = x.getAttribute('data-unpin');
      var i = pins.indexOf(code);
      if(i >= 0){
        pins.splice(i, 1);
        savePins(); renderPins();
        rpToastMsg('고정을 풀었습니다');
      }
      return;
    }
    var b = t.closest('[data-pin]');
    if(!b) return;
    var m = modelByCode(b.getAttribute('data-pin') || '');
    if(!m){ rpToastMsg('이 기종은 지금 단가표에 없습니다'); return; }
    pickModel(m);
    rpToastMsg(pinName(m) + ' 열었습니다');
  });

  elParts.addEventListener('click', function(e){
    /* v2294 — 🚩 제보 깃발: 카드 체크 토글보다 먼저 보고 여기서 끝냅니다(상위 체크박스가 같이 눌리지 않게) */
    var fl = e.target.closest('[data-flag]');
    if(fl){
      e.stopPropagation();
      e.preventDefault();
      var fk = fl.getAttribute('data-flag') || '';
      if(fk) repFlagOpen(fk);
      return;
    }
    var r = e.target.closest('[data-ret]');
    if(r){ doReturn = !doReturn; render(); return; }
    var p = e.target.closest('.rp-part'); if(!p) return;
    var k = p.dataset.part;
    /* v171 — 동료가 마지막으로 누른 부품을 기억해 두었다가 제보 창의 기본 부품으로 씁니다 */
    if(k) lastPartKey = k;
    picked[k] = !picked[k];
    /* v221 — 전면(메인) 액정 ↔ 옥타 단품수리는 대체 수리: 하나를 켜면 다른 하나는 자동으로 꺼집니다 */
    if(k === 'main' && picked.main) picked.octa = false;
    if(k === 'octa' && picked.octa) picked.main = false;
    /* v152 — 전면(메인) 액정을 끄면 액정 반납도 함께 해제(미반납가)되고,
       다시 켜면 기본값인 반납가 적용으로 돌아옵니다. */
    if(k === 'main' || k === 'octa'){ doReturn = !!picked.main; render(); return; }
    /* v27100 — 서브(커버) 액정도 render() 로 다시 그립니다. '액정 반납' 카드(retCard)는 render() 안에서만
       (picked.main || picked.sub) 조건으로 그려지므로, 전면을 끈 뒤 서브를 켜면 카드가 다시 생기고
       서브를 끄면 카드가 사라집니다. doReturn 규칙(전면을 끄면 미반납가)은 그대로입니다. */
    if(k === 'sub'){ render(); return; }
    p.classList.toggle('on', picked[k]);
    if(p.getAttribute('role') === 'button') p.setAttribute('aria-pressed', picked[k] ? 'true' : 'false');
    updateTotal();
  });

  /* v2294 — 카드(.rp-part)가 role="button" 인 div 라서 키보드 Enter·스페이스로도 체크를 토글합니다.
     깃발 버튼(.rp-flag)은 진짜 <button> 이라 자기 Enter·스페이스 클릭을 그대로 씁니다. */
  elParts.addEventListener('keydown', function(e){
    if(e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    var t = e.target;
    if(!t || !t.closest) return;
    if(t.closest('[data-flag]')) return;
    var p = t.closest('.rp-part[data-part]'); if(!p) return;
    e.preventDefault();
    p.click();
  });

  elCaps.addEventListener('click', function(e){
    var b = e.target.closest('[data-cap]'); if(!b) return;
    capKey = b.dataset.cap;
    [].forEach.call(elCaps.children, function(x){ x.classList.toggle('on', x.dataset.cap===capKey); });
    render();
    saveSel();
  });

  /* v152 — 삼케플·임직원 버튼 상태(아무것도 안 누른 상태가 원가, 같은 버튼을 다시 누르면 해제) */
  function syncCpBtns(){
    if(!elCpBtns) return;
    [].forEach.call(elCpBtns.children, function(x){
      var v = x.getAttribute('data-cp');
      var on = (v === 'emp') ? cpEmp : (cpRate > 0 && Number(v) === cpRate);
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  if(elCpBtns) elCpBtns.addEventListener('click', function(e){
    var b = e.target.closest('[data-cp]'); if(!b) return;
    var v = b.getAttribute('data-cp');
    if(v === 'emp'){
      cpEmp = !cpEmp;
      if(cpEmp) cpRate = 0;
    } else {
      var r = parseInt(v, 10) || 0;
      cpRate = (cpRate === r) ? 0 : r;
      if(cpRate) cpEmp = false;
    }
    syncCpBtns();
    updateTotal();
  });
  syncCpBtns();

  /* 복사 — 모델명 + 선택 부품 + 예상 합계 (삼케플 선택 시 자기부담금·할인 적용가) */
  document.getElementById('rpCopy').addEventListener('click', function(){
    if(!model) return;
    var lines = ['[똑똑수첩 예상수리비]', model.name+' ('+model.model+')'];
    var total = 0;
    Object.keys(picked).forEach(function(k){
      if(!picked[k]) return;
      if(skipPart(k)) return;   /* v221 — 복사 문구에도 전면 액정과 단품이 같이 들어가지 않게 */
      var p = priceOf(k); if(!p) return;
      total += p;
      var ex = extraOf(k);
      lines.push('· '+labelOf(k)+' '+won(p)+'원'+
        (ex && (ex.labor||ex.part) ? ' (공임비 '+won(ex.labor||0)+'원 + 부품 '+won(ex.part)+'원)' : ''));
    });
    var cd = comboDetail(model);
    var cut = cd.cut;
    var kit = cd.kit || 0;
    var base = Math.max(0, total - cut - kit);
    /* v229 — 차감액(-)이 아니라 적용 통합 공임(+)으로 적습니다. 뒤의 합계(원가)와 이어져 읽힙니다. */
    if(cut > 0 && cd.appliedLabor > 0){
      lines.push('· 동시 교체 통합 공임 +'+won(cd.appliedLabor)+'원 적용 (부품 '+won(base - cd.appliedLabor + kit)+'원 + 공임 '+won(cd.appliedLabor)+'원)');
    } else if(cut > 0) lines.push('· 동시 교체 공임 할인: -'+won(cut)+'원');
    /* v2222·v2224 — 동시 교체로 필요 없어진 KIT 값은 부품값에서 뺀 김입니다 */
    if(kit > 0) lines.push('· '+(cd.kitLabel||'KIT')+' -'+won(kit)+'원 제외 ('+(cd.kitNote||'동시 교체')+')');
    var cp = cpCalc(base);
    if(!total){ lines.push('· 선택된 부품 없음'); }
    else if(cp.emp){
      lines.push('임직원 25% 할인 · 할인 적용가 '+won(cp.net)+'원 (할인 '+won(cp.left)+'원)');
      lines.push('합계(원가) '+won(base)+'원');
    }
    else if(cp.applied){
      lines.push('삼케플 '+cpRate+'% · 자기부담금 '+won(cp.left)+'원 / 할인 적용가 '+won(cp.net)+'원');
      if(cp.note) lines.push('※ '+cp.note);
      lines.push('합계(원가) '+won(base)+'원');
    }
    else if(cp.note){
      lines.push('※ '+cp.note+' · 삼케플 혜택을 쓸 수 없어 원가로 안내합니다');
      lines.push('합계 '+won(base)+'원');
    }
    else lines.push('합계 '+won(base)+'원');
    lines.push('※ 삼성전자서비스 AI CS Bot 공개 단가 · 실제 수리 시 변동 가능');
    var text = lines.join('\n');
    function done(){ elToast.hidden = false; setTimeout(function(){ elToast.hidden = true; }, 1400); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, function(){ fallback(); });
    } else fallback();
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); }catch(e){}
      document.body.removeChild(ta); done();
    }
  });

  /* ── v208 — 80mm 감열지 예상수리비 출력 ──────────────────────────────
     현장 감열지 표 양식(예상 수리비용 안내 / 모델 / 수리비용 / 수리부품 /
     단품 안내) 그대로 종이에 찍습니다. 표를 그리는 일은 js/receipt.js 가 하고,
     여기서는 지금 화면의 금액만 넘깁니다.
     · 기본 = 선택한 부품의 고객 부담액(동시 교체 공임 차감 뒤 삼케플/임직원 할인 적용가)
     · 단품 = 이 기종에 octa(옥타 단품수리) 값이 있으면 같은 할인 기준 금액, 없으면 0(표에서 빠짐)
     · v220 — 리퍼 비용은 빼었습니다. 화면·합계·감열지 어디에도 리퍼 금액을 넘기지 않습니다(refurb: 0).
     · 부품을 하나도 안 골랐으면 빈 종이를 찍지 않고 [부품을 먼저 선택하세요]로 안내합니다.
     · v210 — 표를 상황에 맞게 넘깁니다: items(부품별 금액 → 2개 이상이면 내역 줄),
       discount(동시교체 할인) · adj(삼케플/임직원) · screen(액정을 골랐을 때 반납가/미반납가 비교) ·
       octa(단품 비교)
     · v221 — 액정과 옥타 단품수리는 대체 수리라 표에 함께 들어가지 않습니다. 전면 액정을 골랐으면
       표에는 그 금액만 나오고, 단품 금액은 표 아래 ※ 주석에서만 보여 줍니다. */
  function receiptParts(){
    var lab = {
      main:'전면(메인) 액정', sub:'서브(커버) 액정', deco:'DECO', octa:'옥타 단품수리',
      back:'후면커버', bat:'배터리',
      mb:'메인보드' + (capKey ? ' ' + capKey : '')
    };
    var out = [];
    ['main','sub','deco','octa','back','bat','mb'].forEach(function(k){
      if(skipPart(k)) return;   /* v221 — 감열지 수리부품 칸에도 액정과 단품을 같이 적지 않습니다 */
      if(picked[k] && priceOf(k) > 0) out.push(lab[k]);
    });
    /* 모델 전용 추가 부품(extras)은 고른 순서대로 뒤에 붙입니다 */
    Object.keys(picked).forEach(function(k){
      if(k.indexOf('x:') !== 0 || !picked[k]) return;
      var ex = extraOf(k);
      if(ex) out.push(ex.label);
    });
    return out;
  }
  var elPrint = document.getElementById('rpPrint');
  if(elPrint) elPrint.addEventListener('click', function(){
    if(!window.__receipt){ rpToastMsg('감열 출력을 열 수 없습니다'); return; }
    if(!model){ rpToastMsg('기종을 먼저 고르세요'); return; }
    /* 고른 부품을 화면과 같은 순서로 — 내역 줄·합계가 화면 금액과 같게 */
    var keys = ['main','sub','deco','octa','back','bat','mb'];
    Object.keys(picked).forEach(function(k){ if(k.indexOf('x:') === 0) keys.push(k); });
    var total = 0, items = [];
    keys.forEach(function(k){
      if(!picked[k]) return;
      if(skipPart(k)) return;   /* v221 — 감열지 표(테두리 안)에 액정과 단품이 함께 들어가지 않게 */
      var p = priceOf(k);
      if(!(p > 0)) return;
      total += p;
      items.push({ label: labelOf(k), amount: p });
    });
    if(!(total > 0)){ rpToastMsg('부품을 먼저 선택하세요'); return; }
    var cd = comboDetail(model);
    var cut = cd.cut;
    /* v2222·v2224 — 동시 교체로 빠지는 KIT 값도 빼야 표의 합계가 화면과 같습니다 */
    var kit = cd.kit || 0;
    var baseRaw = Math.max(0, total - cut - kit);
    var cp = cpCalc(baseRaw);
    /* 단품도 같은 할인(삼케플 자기부담 / 임직원 25%) 기준으로 적습니다 */
    function cust(v){ var n = Number(v) || 0; return n > 0 ? cpCalc(n).net : 0; }
    var basis = [];
    if(cp.emp) basis.push('임직원 25% 할인가 기준');
    else if(cp.applied) basis.push('삼케플 ' + cpRate + '% 자기부담금 기준');
    if(cp.note && !cp.emp) basis.push(cp.note);   /* 임직원은 위 줄과 같은 말이라 한 번만 */
    if(picked.main && hasPair(model.d)) basis.push(doReturn ? '전면(메인) 액정 반납가 기준' : '전면(메인) 액정 미반납가 기준');
    if(picked.sub && hasPair(model.sub)) basis.push(doReturn ? '서브(커버) 액정 반납가 기준' : '서브(커버) 액정 미반납가 기준');
    /* 액정을 골랐으면 — 단품이 없는 기종은 반납가/미반납가를 나란히 보여 줍니다 */
    var screen = null;
    if(picked.main && model.d && (model.d[0] || model.d[1])){
      screen = { two: hasPair(model.d), ret: cust(model.d[0] || model.d[1]), keep: cust(model.d[1] || model.d[0]) };
    } else if(picked.sub && model.sub && (model.sub[0] || model.sub[1])){
      screen = { two: hasPair(model.sub), ret: cust(model.sub[0] || model.sub[1]), keep: cust(model.sub[1] || model.sub[0]) };
    } else if(picked.main || picked.sub){
      screen = { two:false };
    }
    window.__receipt.open({
      model: model.model,
      name: model.name,
      total: cp.net,
      items: items,
      discount: cut > 0 ? { label:'동시교체 할인', amount: cut } : null,
      /* v2222·v2224 — KIT 제외도 표에 한 줄로 (금액 줄과 총 합계가 맞아떨어지게) */
      deduct: kit > 0 ? [{ label:(cd.kitLabel||'KIT') + ' 제외', amount: kit }] : null,
      adj: cp.applied ? { label: (cp.emp ? '임직원 25% 할인' : '삼케플 ' + cpRate + '% 자기부담금'), amount: cp.left } : null,
      screen: screen,
      useRet: doReturn,
      refurb: 0,            /* v220 — 리퍼 비용은 감열지에 넘기지 않습니다 */
      octa: cust(model.octa),
      parts: receiptParts(),
      basis: basis
    });
  });

  /* ── v130 — 동료 제보(C3) · v135 유형(단가 오류 / 모델 누락 / 정보·기능 제안)
        · v136 — 기종·부품을 고르지 않아도 메모 한 줄이면 바로 보냅니다
        · v156 — 제보자 매칭을 위해 초대코드를 함께 보냅니다(이름은 이 기기 밖으로 나가지 않음)
        · v171 — 부품 칸 기본값을 '마지막으로 누른 부품'으로 바꿉니다(늘 전면 액정으로
          접수되던 오접수 방지). 아무 부품도 누르지 않았으면 '부품 선택 안 함 (직접 선택)'.
        · v219 — 보내는 부품은 **부품 칸에서 고른 key 하나**로만 정합니다(옵션 순서·기본값을
          다시 훑지 않음). 고른 부품이 없으면 part=부품 미선택 · partKey=빈 값으로 보내
          액정 같은 다른 부품으로 채워 접수되지 않게 하고, 창 위에 '기종 · 부품 제보'를
          한 줄로 보여 줍니다. 서버 스키마·단가표는 그대로입니다(서버는 partKey를 무시). ──
     · 02 [제보하기]를 누르면 지금 고른 모델·부품·화면 단가가 그대로 채워집니다(단가 오류).
     · 고른 기종이 없어도 됩니다 — 메모 한 줄만 적으면 model=자유제보·part=부품 미선택으로 보냅니다.
     · 모델 누락·정보·기능 제안은 기종명(또는 주제)과 메모 중 하나만 있으면 됩니다.
     · 보내는 곳은 예전 그대로 action=reportPrice 하나이고, 유형은 category 로 함께 보냅니다.
       서버는 모르는 값을 무시하므로 화면에는 영향이 없습니다.
     · v156 — 본인이 인증할 때 넣은 초대코드(code)와 기기ID(deviceId)를 함께 보냅니다.
       서버(v10)는 제보에 그 **초대코드**만 함께 남기고(기기ID는 8자 해시), 누가 보냈는지 이름은
       백승규 님 기기의 초대코드 메모(notes/invite-memos-backup.json)와
       알림 check.sh 에서만 맞춥니다 — 앱·공개 저장소에는 이름이 없습니다.
     · 보내는 것: 초대코드·기기ID·모델 코드·부품 이름·지금 단가·제보 금액·메모·앱 버전·유형뿐입니다.
     · 보낸 제보는 서버 Script Properties(SR_PRICE_REPORTS)에 최근 100건까지만 남습니다. */
  var REP_LABEL = { price: '단가 오류 제보', model: '모델 누락', idea: '정보·기능 제안' };
  var REP_PART  = { price: '', model: '모델 누락', idea: '정보·기능 제안' };
  var REP_SUBJ  = {
    model: { lab: '기종 이름', ph: '예: 갤럭시 S26 기본형 (SM-S942N)', msg: '목록에 없는 기종 이름을 적어 주세요' },
    idea:  { lab: '주제',      ph: '예: 02 예상수리비 · 05 유심 안내', msg: '제안할 곳을 주제에 적어 주세요' }
  };
  var repType = 'price';
  var repOpenPart = '';   /* v219 — 제보 창을 열 때 넘겨받은 부품 key(퀵 뷰 등) */
  var repBtnEl = document.getElementById('rpReport');
  var repModal = document.getElementById('rpRepModal');
  var repTitleEl = document.getElementById('rpRepTitle');
  var repSubEl = document.getElementById('rpRepSub');
  var repTypesEl = document.getElementById('rpRepTypes');
  var repModelEl = document.getElementById('rpRepModel');
  var repPartEl = document.getElementById('rpRepPart');
  var repShownEl = document.getElementById('rpRepShown');
  var repPickEl = document.getElementById('rpRepPick');
  var repAmountEl = document.getElementById('rpRepAmount');
  var repAmountLab = document.getElementById('rpRepAmountLab');
  var repAmountRow = document.getElementById('rpRepAmountRow');
  var repSubjectRow = document.getElementById('rpRepSubjectRow');
  var repSubjectLab = document.getElementById('rpRepSubjectLab');
  var repSubjectEl = document.getElementById('rpRepSubject');
  var repMemoEl = document.getElementById('rpRepMemo');
  var repMsgEl = document.getElementById('rpRepMsg');
  var repSendEl = document.getElementById('rpRepSend');

  function repVer(){
    /* 제보에 실리는 값은 안 버전(v151) — 화면 표기(v1.5.1)와 구분합니다 */
    try{ if(window.SB && SB.ver) return String(SB.ver); }catch(e){}
    var a = document.getElementById('amVer');
    return a ? String(a.textContent || '').trim() : '';
  }
  function repSetMsg(text, bad){
    if(!repMsgEl) return;
    repMsgEl.textContent = text || '';
    repMsgEl.classList.toggle('err', !!bad);
  }
  function repCurrent(){
    if(!repPartEl) return null;
    var k = String(repPartEl.value || '');
    if(!k) return null;
    /* v219 — 지금 목록에 있는 그 key 일 때만 인정합니다(남아 있던 값이 엉뚱한 부품으로 바뀌지 않게) */
    var found = false, i;
    for(i = 0; i < repPartEl.options.length; i++){
      if(String(repPartEl.options[i].value) === k){ found = true; break; }
    }
    if(!found) return null;
    return { key: k, label: labelOf(k), price: priceOf(k) || 0 };
  }
  /* v219 — 이 창이 어느 부품을 제보하는지 한 줄로 보여 줍니다('OO · 배터리 제보') */
  function repSyncPick(){
    if(!repPickEl) return;
    var c = repCurrent();
    var mn = (repType === 'price' && model) ? String(model.model || '') : '';
    var pn = c ? (c.label + ' 제보') : '부품 미선택';
    repPickEl.textContent = (mn ? mn + ' · ' : '') + pn;
    repPickEl.classList.toggle('none', !c);
  }
  /* v171 — 부품 칸을 비워 둔 채 보낼 때의 안내(같은 안내만 지우고, 다른 오류는 그대로 둡니다) */
  var REP_HINT = '부품을 고르지 않으면 ‘부품 미선택’으로 접수됩니다 · 어느 부품인지 메모에 적어 주세요';
  var REP_HINT2 = '부품을 고르거나, 어느 부품인지 메모에 적어 주세요';
  function repSyncShown(){
    var c = repCurrent();
    var has = !!(c && c.price);
    repSyncPick();
    if(repShownEl) repShownEl.textContent = has ? won(c.price) + '원' : '–';
    if(!repMsgEl) return;
    if(has){
      /* 부품을 고르면 부품 안내는 바로 지웁니다(보내기 전에 오류가 남아 있지 않게) */
      if(repMsgEl.textContent === REP_HINT || repMsgEl.textContent === REP_HINT2) repSetMsg('');
      return;
    }
    repSetMsg(REP_HINT);
  }
  /* 유형 바꾸기 — 단가 오류일 때만 모델·부품·금액 칸을 보여 줍니다 */
  function repSetType(t){
    repType = REP_LABEL[t] ? t : 'price';
    if(repTypesEl){
      [].forEach.call(repTypesEl.children, function(b){
        var on = b.getAttribute('data-rt') === repType;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    var priceCells = document.querySelectorAll('#rpRepModal [data-rp="price"]');
    for(var i = 0; i < priceCells.length; i++) priceCells[i].hidden = (repType !== 'price');
    if(repSubjectRow) repSubjectRow.hidden = (repType === 'price');
    if(repType !== 'price'){
      var s = REP_SUBJ[repType];
      if(repSubjectLab) repSubjectLab.textContent = s.lab;
      if(repSubjectEl){
        repSubjectEl.setAttribute('placeholder', s.ph);
        repSubjectEl.setAttribute('aria-label', s.lab);
      }
    }
    if(repAmountLab) repAmountLab.textContent = '올바른 금액';
    if(repAmountRow) repAmountRow.hidden = (repType !== 'price');
    if(repMemoEl){
      repMemoEl.setAttribute('placeholder', repType === 'price'
        ? '예: S26 울트라 배터리값 틀림 69000이 아니라 71000임'
        : (repType === 'model'
            ? '예: 02 예상수리비 목록에 없습니다 · 어느 화면에 필요했는지'
            : '예: 유심 안내에 eSIM 절차도 넣어 주세요'));
    }
    if(repTitleEl) repTitleEl.textContent = REP_LABEL[repType];
    if(repSubEl){
      repSubEl.textContent = repType === 'price'
        ? '부품 칸에는 02 화면에서 마지막으로 누른 부품이 채워집니다. 기종·부품을 고르지 않아도 메모 한 줄이면 보낼 수 있습니다.'
        : (repType === 'model'
            ? '단가표에 없는 기종을 알려 주세요. 기종 이름을 적고, 어느 화면에 없었는지 메모에 남겨 주시면 다음 업데이트에 넣습니다.'
            : '있으면 좋겠는 정보·기능을 알려 주세요. 동료들이 같이 쓰는 앱이라 작은 불편도 반영합니다.');
    }
    repSetMsg('');
  }
  function repOpen(type, fromPart, fromModel, fromCap){
    if(!repModal) return;
    /* v224 — 퀵 뷰에서 보고 있던 기종·용량을 그대로 넘겨받아 그 기준으로 엽니다.
       02 화면에서 고른 기종과 다른 기종을 퀵 뷰에서 보다가 [✍️ 제보하기]를 누르면
       엉뚱한 기종(또는 자유 제보)으로 열리던 것을 맞춥니다.
       · 단가표에 없는 코드가 넘어오면 지금 02 화면 기종 그대로 — 창은 언제나 열립니다.
       · 퀵 뷰의 기종 선택은 원래 02 선택과 같은 규칙(__repairJump)으로 맞춰 두므로,
         여기서도 pickModel 로 맞춥니다(02 화면과 어긋나지 않게).
       · 메인보드 금액은 용량별로 달라서, 넘어온 용량도 '지금 단가'에 함께 씁니다. */
    var fc = String(fromModel || '');
    if(fc && (!model || model.model !== fc)){
      var fm = modelByCode(fc);
      if(fm) pickModel(fm);
    }
    var fcap = String(fromCap || '');
    if(fcap && model && fcap !== capKey && capsOf(model).indexOf(fcap) >= 0){
      capKey = fcap;
      render();
    }
    /* v219 — 다른 화면(퀵 뷰)에서 고른 부품을 넘겨받으면 그 부품으로 창을 엽니다 */
    repOpenPart = String(fromPart || '');
    repSetType(type || 'price');
    if(model){
      repModelEl.textContent = model.name + ' (' + model.model + ')';
      var keys = [], k;
      for(k in picked){ if(picked[k] && priceOf(k)) keys.push(k); }
      if(!keys.length){ for(k in picked){ if(priceOf(k)) keys.push(k); } }
      /* v171 — 체크하지 않은 부품도 화면에 있으면 골라서 제보할 수 있게 뒤에 붙입니다 */
      if(elParts){
        [].forEach.call(elParts.querySelectorAll('[data-part]'), function(b){
          var v = b.getAttribute('data-part');
          if(v && keys.indexOf(v) < 0 && priceOf(v)) keys.push(v);
        });
      }
      /* v171 — 기본값은 '마지막으로 누른 부품'. 아무 부품도 누르지 않았으면 직접 고르게 합니다
         v219 — 퀵 뷰에서 그 부품을 보고 [제보하기]를 누른 경우는 그 부품이 먼저입니다 */
      var want = (repOpenPart && keys.indexOf(repOpenPart) >= 0) ? repOpenPart : lastPartKey;
      var defKey = (want && keys.indexOf(want) >= 0) ? want : '';
      repOpenPart = '';
      repPartEl.innerHTML = '<option value="">부품 선택 안 함 (직접 선택)</option>' + keys.map(function(k2){
        return '<option value="' + k2 + '">' + labelOf(k2) + ' · ' + won(priceOf(k2)) + '원</option>';
      }).join('');
      repPartEl.value = defKey;
      if(!repPartEl.value && repPartEl.options.length) repPartEl.selectedIndex = 0;
    } else {
      /* v136 — 기종을 고르지 않아도 메모 한 줄로 제보할 수 있습니다 */
      if(repModelEl) repModelEl.textContent = '자유 제보 (기종 없이)';
      repPartEl.innerHTML = '<option value="">부품 선택 안 함 (직접 선택)</option>';
    }
    repAmountEl.value = '';
    repMemoEl.value = '';
    if(repSubjectEl) repSubjectEl.value = '';
    repSyncShown();
    repModal.hidden = false;
    try{
      /* v136 — 열면 바로 한 줄을 칠 수 있게 메모 칸으로 이어 줍니다(모델 누락만 기종 이름 칸) */
      if(repType === 'model' && repSubjectEl) repSubjectEl.focus();
      else repMemoEl.focus();
    }catch(e){}
  }
  function repClose(){ if(repModal) repModal.hidden = true; }
  /* v2294 — 제보 보내기 공통부. 일반 제보창(repSend)과 🚩 깃발 초간단 창(repFlagSend)이
     같은 서버 경로(action=reportprice · text/plain POST 본문 · 12초 타임아웃 · 잠금/폐기/구버전 응답 처리)를
     그대로 같이 씁니다. 성공하면 closeFn 으로 창을 닫습니다. */
  function repPost(payload, btn, msgFn, closeFn){
    function done(ok, msg){
      if(btn) btn.disabled = false;
      if(ok){ msgFn(msg || '보냈습니다 · 반영해 주셔서 고맙습니다'); setTimeout(closeFn, 1200); }
      else msgFn(msg || '보내지 못했습니다 · 잠시 뒤 다시 시도해 주세요', true);
    }
    if(btn) btn.disabled = true;
    msgFn('보내는 중…');
    if(!(window.fetch && window.Promise)){ done(false, '이 브라우저에서는 제보를 보낼 수 없습니다'); return; }
    var ctrl = null;
    var opts = { method: 'POST', cache: 'no-store', redirect: 'follow',
                 headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                 body: JSON.stringify(payload) };
    try{ if(window.AbortController){ ctrl = new AbortController(); opts.signal = ctrl.signal; } }catch(e){}
    var timer = setTimeout(function(){ try{ if(ctrl) ctrl.abort(); }catch(e){} done(false, '서버 응답이 없습니다 · 잠시 뒤 다시 시도해 주세요'); }, 12000);
    fetch(window.INVITE_API || '', opts)
      .then(function(r){ return r.text(); })
      .then(function(txt){
        clearTimeout(timer);
        var body = String(txt).replace(/^\s*\)\]\}'[^\n]*\n/, '');
        var obj = null;
        try{ obj = JSON.parse(body); }catch(e){}
        if(obj && obj.ok){ done(true); return; }
        if(obj && obj.reason === 'locked'){ done(false, obj.message || '잠시 뒤 다시 시도해 주세요'); return; }
        if(obj && (obj.reason === 'invalid' || obj.reason === 'already_used')){
          done(false, '초대코드 인증이 풀렸습니다 · 앱을 새로고침한 뒤 다시 시도해 주세요'); return;
        }
        /* 서버가 아직 예전 버전(doPost 에 reportprice 없음)이면 새로고침을 안내합니다. */
        if(obj && obj.reason === 'bad_action'){
          done(false, '서버가 예전 버전입니다 · 잠시 뒤 앱을 새로고침한 뒤 다시 시도해 주세요'); return;
        }
        done(false);
      })
      .catch(function(){ clearTimeout(timer); done(false); });
  }
  function repSend(){
    var c = repCurrent();
    var amount = String(repAmountEl.value || '').replace(/[^0-9]/g, '');
    var memo = String(repMemoEl.value || '').trim().slice(0, 1000);
    var subject = String((repSubjectEl && repSubjectEl.value) || '').trim().slice(0, 40);
    /* v136 — 기종·부품 선택을 강제하지 않습니다. 단가 오류는 금액이나 메모 하나면 충분합니다.
       v171 — 부품을 고르지 않으면 어느 부품인지 메모에 적게 해서 엉뚱한 부품으로 접수되지 않게 합니다. */
    if(repType === 'price'){
      if(!amount && !memo){ repSetMsg('올바른 금액이나 메모 중 하나는 적어 주세요', true); return; }
      if(!c && !memo){ repSetMsg(REP_HINT2, true); return; }
    } else {
      if(!memo && !subject){
        repSetMsg(repType === 'model' ? '기종 이름이나 메모 중 하나는 적어 주세요'
                                      : '메모에 한 줄만 적어 주세요', true);
        return;
      }
    }
    var api = window.INVITE_API || '';
    var code = '', dev = '';
    try{
      code = localStorage.getItem(window.INVITE_CODE_KEY || 'sangrokInviteCode') || '';
      dev = localStorage.getItem(window.INVITE_DEVICE_KEY || 'sangrokDeviceId') || '';
    }catch(e){}
    if(!api || !code || !dev){ repSetMsg('초대코드 인증 후 보낼 수 있습니다', true); return; }
    /* 서버(예전 그대로)가 요구하는 값 — 모델은 항상, 금액·메모 중 하나는 반드시 비어 있지 않게 */
    var sendModel = repType === 'price'
      ? ((model && model.model) || subject || '자유제보')
      : (subject || (repType === 'model' ? '기종 누락' : '기능 제안'));
    /* v219 — 부품은 부품 칸에서 고른 key 로만 정합니다(고른 게 없으면 '부품 미선택').
       key 는 partKey 로도 함께 보내 두어, 나중에 서버가 key 로 맞출 수 있게 합니다
       (지금 서버 v14 는 모르는 값을 무시하고 part 글자만 저장합니다). */
    var sendPart = repType === 'price' ? (c ? c.label : '부품 미선택') : REP_PART[repType];
    var sendPartKey = (repType === 'price' && c) ? c.key : '';
    var sendShown = repType === 'price' ? (c ? (c.price || 0) : 0) : 0;
    var sendAmount = repType === 'price' ? (amount || 0) : 0;
    var sendMemo = memo;
    if(!sendMemo && repType === 'model') sendMemo = '누락 기종: ' + subject;
    /* v2212 — 단가 제보도 POST 본문으로만 보냅니다. 초대코드·기기ID·메모가 주소(쿼리)에 남지 않고,
       Apps Script 실행 로그에도 남지 않습니다. 서버(v15)는 reportprice 를 POST 본문으로 받습니다. */
    var payload = { action: 'reportprice', code: code, deviceId: dev, model: sendModel,
                    part: sendPart, partKey: sendPartKey, shown: sendShown, amount: sendAmount,
                    memo: sendMemo, category: repType, ver: repVer() };
    repPost(payload, repSendEl, repSetMsg, repClose);
  }
  /* ── v2294 — 🚩 단가 제보 깃발: 초간단 자동 채움 제보 창 ─────────────────────
     · 02 예상수리비 부품 카드의 [🚩 제보]를 누르면 지금 화면의 모델·부품·지금 단가를 그대로
       자동으로 채워 이 창을 엽니다('단가 오류 제보' 유형 고정 · 유형 탭 없음).
     · 입력은 [바뀐 금액 (선택)] · [한 줄 메모] 두 칸뿐입니다 — 금액이나 메모 중 하나만 있으면
       기존 제보와 같은 action=reportprice 로 보냅니다(서버도 amount·memo 중 하나는 필수).
     · 보내는 일은 일반 제보창과 같은 repPost() 를 그대로 씁니다(같은 주소·헤더·본문·응답 처리).
     · 일반 [✍️ 제보하기] 창(#rpRepModal)은 그대로 보존합니다. */
  var flagModal = document.getElementById('rpFlagModal');
  var flagModelEl = document.getElementById('rpFlagModel');
  var flagPartEl = document.getElementById('rpFlagPart');
  var flagShownEl = document.getElementById('rpFlagShown');
  var flagAmountEl = document.getElementById('rpFlagAmount');
  var flagMemoEl = document.getElementById('rpFlagMemo');
  var flagMsgEl = document.getElementById('rpFlagMsg');
  var flagSendEl = document.getElementById('rpFlagSend');
  var flagKey = '';
  /* v22101 — 슬림바(HUD)에서 연 제보는 02 화면 상태(model·capKey·doReturn) 대신 이 값을 씁니다.
     null 이면 02 예상수리비 [🚩 제보] 그대로(model·priceOf(key) 사용). */
  var flagCtx = null;
  /* v2.2.102 — 모델명 없이도 자유 제보(오타·기능 제안·새 모델 요청·일반 메모).
     · flagFree=true 이면 모델·부품·지금 단가 없이 메모(내용)만으로 보냅니다.
     · flagAuto 는 [모델명 빼기] ↔ [모델명 넣기] 로 되돌릴 자동 채움 값(모델 문맥이 있을 때만). */
  var flagFree = false;
  var flagAuto = null;
  var flagTitleTx = document.getElementById('rpFlagTitleTx');
  var flagSubEl = document.getElementById('rpFlagSub');
  var flagAutoEl = document.getElementById('rpFlagAuto');
  var flagAutoH = document.getElementById('rpFlagAutoH');
  var flagAutoEm = document.getElementById('rpFlagAutoEm');
  var flagRowModel = document.getElementById('rpFlagRowModel');
  var flagRowPart = document.getElementById('rpFlagRowPart');
  var flagRowShown = document.getElementById('rpFlagRowShown');
  var flagFreeToggle = document.getElementById('rpFlagFreeToggle');
  var flagAmtLab = document.getElementById('rpFlagAmtLab');
  var flagAmtRow = document.getElementById('rpFlagAmtRow');
  var flagMemoLab = document.getElementById('rpFlagMemoLab');
  var flagNote = document.getElementById('rpFlagNote');
  var FLAG_SUB_N = '깃발을 누르면 지금 화면 그대로 채워져요. 바뀐 금액(선택)과 한 줄 메모만 적으면 끝!';
  var FLAG_SUB_F = '모델명 없이도 보낼 수 있어요. 오타·기능 제안·새 모델 요청·일반 메모를 자유롭게 적어 주세요.';
  var FLAG_PH_N = '예: 오늘 반납가 35만 원으로 바뀌었어요';
  var FLAG_PH_F = '예: 04 유용한 정보에 eSIM 절차가 빠져 있어요 · 유심 각인 오타 등';
  var FLAG_NOTE_N = '※ 모델·부품·지금 단가는 자동으로 함께 전달됩니다.';
  var FLAG_NOTE_F = '※ 모델명 없이 일반 제보로 접수됩니다 — 오타·기능 제안·새 모델 요청 모두 좋아요.';
  function flagSetMsg(text, bad){
    if(!flagMsgEl) return;
    flagMsgEl.textContent = text || '';
    flagMsgEl.classList.toggle('err', !!bad);
  }
  /* 부품 이름 — '전면(메인) 액정' 처럼 반납/미반납 꼬리표 없이(지금 단가 칸에 반납가를 따로 적음) */
  function flagNameOf(key){
    if(key === 'main') return '전면(메인) 액정';
    if(key === 'sub') return '서브(커버) 액정';
    if(key === 'octa') return '옥타 단품수리';
    if(key === 'deco') return 'DECO';
    if(key === 'back') return '후면커버';
    if(key === 'bat') return '배터리';
    if(key === 'mb') return '메인보드' + (capKey ? ' ' + capKey : '');
    if(key.indexOf('x:') === 0){ var ex = extraOf(key); return ex ? ex.label : key; }
    return key;
  }
  /* 지금 단가 — 화면에 지금 보이는 기준 그대로 (반납가/미반납가 꼬리표 포함) */
  function flagShownText(key){
    var p = priceOf(key) || 0;
    if(key === 'main' && model && hasPair(model.d)) return (doReturn ? '반납가 ' : '미반납가 ') + won(p) + '원';
    if(key === 'sub' && model && hasPair(model.sub)) return (doReturn ? '반납가 ' : '미반납가 ') + won(p) + '원';
    return won(p) + '원';
  }
  /* v22101 — 모델을 인자로 받는 같은 규칙(슬림바용 · 02 화면 상태를 건드리지 않음) */
  function flagExtraOf(m, key){
    if(!m || key.indexOf('x:') !== 0) return null;
    var list = m.extras || [];
    for(var i = 0; i < list.length; i++){ if('x:' + list[i].key === key) return list[i]; }
    return null;
  }
  function flagNameFor(m, key, cap){
    if(key === 'main') return '전면(메인) 액정';
    if(key === 'sub') return '서브(커버) 액정';
    if(key === 'octa') return '옥타 단품수리';
    if(key === 'deco') return 'DECO';
    if(key === 'back') return '후면커버';
    if(key === 'bat') return '배터리';
    if(key === 'mb') return '메인보드' + (cap ? ' ' + cap : '');
    if(key.indexOf('x:') === 0){ var ex = flagExtraOf(m, key); return ex ? ex.label : key; }
    return key;
  }
  function flagLabelFor(m, key, cap, doRet){
    if(key === 'main') return '전면(메인) 액정' + (hasPair(m.d) ? (doRet ? '(반납가)' : '(미반납가)') : '');
    if(key === 'sub') return '서브(커버) 액정' + (hasPair(m.sub) ? (doRet ? '(반납가)' : '(미반납가)') : '');
    if(key === 'octa') return '옥타 단품수리';
    if(key === 'deco') return 'DECO';
    if(key === 'back') return '후면커버';
    if(key === 'bat') return '배터리';
    if(key === 'mb') return '메인보드 ' + (cap || '');
    if(key.indexOf('x:') === 0){ var ex = flagExtraOf(m, key); return ex ? ex.label : key; }
    return key;
  }
  function flagPriceFor(m, key, cap, doRet){
    if(key === 'main') return m.d ? (doRet ? (m.d[0] || m.d[1]) : (m.d[1] || m.d[0])) : 0;
    if(key === 'sub'){
      if(m.sub && (m.sub[0] || m.sub[1])) return doRet ? (m.sub[0] || m.sub[1]) : (m.sub[1] || m.sub[0]);
      return m.subSingle || 0;
    }
    if(key === 'octa') return m.octa || 0;
    if(key === 'deco') return m.deco || 0;
    if(key === 'back') return m.back || 0;
    if(key === 'bat') return m.bat || 0;
    if(key === 'mb') return (m.mb && cap) ? (m.mb[cap] || 0) : 0;
    if(key.indexOf('x:') === 0){ var ex = flagExtraOf(m, key); return ex ? (ex.price || 0) : 0; }
    return 0;
  }
  function flagShownFor(m, key, doRet, p){
    if(key === 'main' && hasPair(m.d)) return (doRet ? '반납가 ' : '미반납가 ') + won(p) + '원';
    if(key === 'sub' && hasPair(m.sub)) return (doRet ? '반납가 ' : '미반납가 ') + won(p) + '원';
    return won(p) + '원';
  }
  /* v2.2.102 — 자유 제보(모델명 없음) ↔ 단가 제보(자동 채움) 화면 전환 */
  function flagSyncFree(){
    if(!flagModal) return;
    flagModal.classList.toggle('free', flagFree);
    if(flagTitleTx) flagTitleTx.textContent = flagFree ? '일반 제보' : '단가 제보';
    if(flagSubEl) flagSubEl.textContent = flagFree ? FLAG_SUB_F : FLAG_SUB_N;
    if(flagAutoEl){
      flagAutoEl.classList.toggle('free', flagFree);
      flagAutoEl.setAttribute('aria-label', flagFree ? '모델명 없이 자유 제보' : '자동으로 채워진 값');
    }
    if(flagAutoH) flagAutoH.textContent = flagFree ? '모델명 없이 자유 제보' : '자동 입력됨';
    if(flagAutoEm) flagAutoEm.textContent = flagFree ? '· 메모 한 줄이면 접수' : '· 지금 화면 그대로';
    if(flagRowModel) flagRowModel.hidden = flagFree;
    if(flagRowPart) flagRowPart.hidden = flagFree;
    if(flagRowShown) flagRowShown.hidden = flagFree;
    if(flagFreeToggle){
      flagFreeToggle.hidden = !flagAuto;
      flagFreeToggle.textContent = flagFree ? '모델명 넣기' : '모델명 빼기';
      flagFreeToggle.setAttribute('aria-pressed', flagFree ? 'true' : 'false');
      flagFreeToggle.title = flagFree ? '보던 기종·부품 단가 제보로 돌아가기' : '모델명을 빼고 일반 제보로 보내기';
    }
    if(flagAmtLab) flagAmtLab.hidden = flagFree;
    if(flagAmtRow) flagAmtRow.hidden = flagFree;
    if(flagMemoLab) flagMemoLab.textContent = flagFree ? '제보 내용' : '한 줄 메모';
    if(flagMemoEl) flagMemoEl.setAttribute('placeholder', flagFree ? FLAG_PH_F : FLAG_PH_N);
    if(flagNote) flagNote.textContent = flagFree ? FLAG_NOTE_F : FLAG_NOTE_N;
    if(!flagFree && flagAuto){
      if(flagModelEl) flagModelEl.textContent = flagAuto.model;
      if(flagPartEl) flagPartEl.textContent = flagAuto.part;
      if(flagShownEl) flagShownEl.textContent = flagAuto.shown;
    }
  }
  function flagFill(auto, freeMode){
    flagAuto = auto || null;
    flagFree = !!freeMode || !flagAuto;
    if(flagAuto && !flagFree){
      if(flagModelEl) flagModelEl.textContent = flagAuto.model;
      if(flagPartEl) flagPartEl.textContent = flagAuto.part;
      if(flagShownEl) flagShownEl.textContent = flagAuto.shown;
    }
    if(flagAmountEl) flagAmountEl.value = '';
    if(flagMemoEl) flagMemoEl.value = '';
    flagSyncFree();
    flagSetMsg('');
    if(flagSendEl) flagSendEl.disabled = false;
    flagModal.hidden = false;
    try{ if(flagMemoEl) flagMemoEl.focus(); }catch(e){}
  }
  function repFlagOpen(key){
    flagCtx = null;
    if(!flagModal || !model || !key) return;
    var p = priceOf(key) || 0;
    if(!(p > 0)) return;
    flagKey = key;
    flagFill({ model: model.model + ' · ' + model.name, part: flagNameOf(key), shown: flagShownText(key) }, false);
  }
  /* v22101 — 슬림바(HUD) 예상수리비 패널의 [🚩 제보]가 부르는 창: 그 패널에서 보고 있는 기종·부품·
     금액을 그대로 채워 엽니다(02 화면의 model·picked·capKey·doReturn 은 건드리지 않습니다).
     opts = { ret: 반납가인지(true/false — 행 id 'main:keep'·'sub:keep' 은 미반납가), cap: 메인보드 용량 } */
  function repFlagOpenFor(code, key, opts){
    if(!flagModal || !code || !key) return false;
    var m = modelByCode(code);
    if(!m) return false;
    var o = opts || {};
    var caps = capsOf(m);
    var cap = (o.cap && caps.indexOf(o.cap) >= 0) ? o.cap : (caps[0] || '');
    var doRet = (o.ret !== false);
    var p = flagPriceFor(m, key, cap, doRet) || 0;
    if(!(p > 0)) return false;
    flagCtx = { model: m.model, partKey: key, part: flagLabelFor(m, key, cap, doRet), shown: p, cap: cap, ret: doRet };
    flagKey = key;
    flagFill({ model: m.model + ' · ' + m.name, part: flagNameFor(m, key, cap), shown: flagShownFor(m, key, doRet, p) }, false);
    return true;
  }
  /* v2.2.102 — 모델명 없이 여는 자유 제보 창(슬림바 일반 검색·메모·계산기 등 모든 패널의 머리줄 [🚩 제보]) */
  function repFlagOpenFree(){
    if(!flagModal) return false;
    flagCtx = null;
    flagKey = '';
    flagFill(null, true);
    return true;
  }
  function repFlagClose(){
    if(flagModal) flagModal.hidden = true;
    try{ if(typeof window.__hudFlagClosed === 'function') window.__hudFlagClosed(); }catch(e){}
  }
  function repFlagSend(){
    var ext = flagCtx;
    var amount = String((flagAmountEl && flagAmountEl.value) || '').replace(/[^0-9]/g, '');
    var memo = String((flagMemoEl && flagMemoEl.value) || '').trim().slice(0, 1000);
    var api = window.INVITE_API || '';
    var code = '', dev = '';
    try{
      code = localStorage.getItem(window.INVITE_CODE_KEY || 'sangrokInviteCode') || '';
      dev = localStorage.getItem(window.INVITE_DEVICE_KEY || 'sangrokDeviceId') || '';
    }catch(e){}
    /* v2.2.102 — 모델명 없이 자유 제보: 메모(내용)만 있으면 보냅니다.
       서버 v17 reportprice 는 model 이 비면 no_model 로 거절하므로, 일반 제보창(repSend)과 같은
       '자유제보' · '부품 미선택' 형식으로 보냅니다(서버는 category 를 무시 — 'free' 로 표시해 둡니다). */
    if(flagFree){
      if(!memo){ flagSetMsg('제보할 내용을 한 줄 이상 적어 주세요', true); return; }
      if(!api || !code || !dev){ flagSetMsg('초대코드 인증 후 보낼 수 있습니다', true); return; }
      var freePayload = { action: 'reportprice', code: code, deviceId: dev, model: '자유제보',
                          part: '부품 미선택', partKey: '', shown: 0, amount: 0,
                          memo: memo, category: 'free', ver: repVer() };
      repPost(freePayload, flagSendEl, flagSetMsg, repFlagClose);
      return;
    }
    var key = ext ? ext.partKey : flagKey;
    var price = ext ? ext.shown : ((model && key) ? (priceOf(key) || 0) : 0);
    if((!ext && !model) || !key || !(price > 0)){ flagSetMsg('부품을 찾지 못했습니다 · 창을 닫고 다시 시도해 주세요', true); return; }
    if(!amount && !memo){ flagSetMsg('바뀐 금액이나 한 줄 메모 중 하나는 적어 주세요', true); return; }
    if(!api || !code || !dev){ flagSetMsg('초대코드 인증 후 보낼 수 있습니다', true); return; }
    if(ext){
      /* v22101 — 슬림바에서 연 제보도 같은 본문 모양(action=reportprice · 유형 '단가 오류 제보' 고정) */
      var extPayload = { action: 'reportprice', code: code, deviceId: dev, model: ext.model,
                         part: ext.part, partKey: ext.partKey, shown: ext.shown, amount: amount || 0,
                         memo: memo, category: 'price', ver: repVer() };
      repPost(extPayload, flagSendEl, flagSetMsg, repFlagClose);
      return;
    }
    /* 일반 제보와 같은 본문 모양 — 유형(category)은 '단가 오류 제보'(price) 고정 */
    var payload = { action: 'reportprice', code: code, deviceId: dev, model: model.model,
                    part: labelOf(key), partKey: key, shown: price, amount: amount || 0,
                    memo: memo, category: 'price', ver: repVer() };
    repPost(payload, flagSendEl, flagSetMsg, repFlagClose);
  }
  if(flagModal && !flagModal.dataset.bound){
    flagModal.dataset.bound = '1';
    var flagCloseEl = document.getElementById('rpFlagClose');
    var flagCancelEl = document.getElementById('rpFlagCancel');
    if(flagCloseEl) flagCloseEl.addEventListener('click', repFlagClose);
    if(flagCancelEl) flagCancelEl.addEventListener('click', repFlagClose);
    if(flagSendEl) flagSendEl.addEventListener('click', repFlagSend);
    /* v2.2.102 — [모델명 빼기] ↔ [모델명 넣기]: 모델명 없이 일반 제보로 전환 */
    if(flagFreeToggle) flagFreeToggle.addEventListener('click', function(){
      if(!flagAuto) return;
      flagFree = !flagFree;
      flagSyncFree();
      flagSetMsg('');
      if(flagFree && flagMemoEl){ try{ flagMemoEl.focus(); }catch(e){} }
    });
    flagModal.addEventListener('click', function(e){ if(e.target === flagModal) repFlagClose(); });
    document.addEventListener('keydown', function(e){
      if(!flagModal.hidden && (e.key === 'Escape' || e.key === 'Esc')){ e.preventDefault(); repFlagClose(); }
    });
  }
  if(repBtnEl && repPartEl && !repBtnEl.dataset.bound){
    repBtnEl.dataset.bound = '1';
    repBtnEl.addEventListener('click', function(){ repOpen('price'); });
    if(repTypesEl){
      repTypesEl.addEventListener('click', function(e){
        var b = e.target.closest('[data-rt]');
        if(b) repSetType(b.getAttribute('data-rt'));
      });
    }
    document.getElementById('rpRepClose').addEventListener('click', repClose);
    document.getElementById('rpRepCancel').addEventListener('click', repClose);
    repSendEl.addEventListener('click', repSend);
    repPartEl.addEventListener('change', repSyncShown);
    repModal.addEventListener('click', function(e){ if(e.target === repModal) repClose(); });
    document.addEventListener('keydown', function(e){
      if(!repModal.hidden && (e.key === 'Escape' || e.key === 'Esc')){ e.preventDefault(); repClose(); }
    });
  }
  window.__priceReport = {
    open: repOpen, close: repClose, send: repSend,
    /* v22101 — 슬림바(HUD) [🚩 제보]: 기종 코드·부품 key·{ret, cap} 로 같은 🚩 제보 창을 엽니다 */
    flag: repFlagOpenFor,
    /* v2.2.102 — 모델명 없이 여는 자유 제보 창(슬림바 모든 패널 머리줄 [🚩 제보]) */
    free: repFlagOpenFree,
    flagState: function(){
      var open = !!(flagModal && !flagModal.hidden);
      if(flagCtx) return { model: flagCtx.model, key: flagCtx.partKey, part: flagCtx.part, shown: flagCtx.shown, cap: flagCtx.cap, ret: flagCtx.ret, open: open, free: flagFree };
      if(flagKey) return { model: model && model.model, key: flagKey, open: open, screen: true, free: flagFree };
      return { model: '', key: '', part: '', shown: 0, open: open, free: flagFree };
    },
    type: function(t){ repSetType(t); },
    state: function(){ return { type: repType, model: model && model.model, part: repCurrent(), last: lastPartKey }; }
  };

  /* ── v134 — 최근 단가 변동 내역 (data/price-changes.json) ──────────────────
     · 주간(월)·월간 단가 대조 액션이 달라진 항목을 이 파일에 덧붙입니다.
     · 파일이 비어 있으면 빈 상태 안내만 보여 줍니다 — 예시 값을 코드에 넣지 않습니다.
     · 목록 항목을 누르면 그 기종을 02 화면에서 바로 골라 보여 줍니다. */
  var chgBtn = document.getElementById('rpChanges');
  var chgModal = document.getElementById('rpChgModal');
  var chgSubEl = document.getElementById('rpChgSub');
  var chgChipsEl = document.getElementById('rpChgChips');
  var chgListEl = document.getElementById('rpChgList');
  var chgNoteEl = document.getElementById('rpChgNote');
  var chgMeta = {}, chgAll = [], chgFilter = 'all', chgState = 'idle', chgToastTimer = 0;
  var CHG_NAME = { all:'전체', up:'인상', down:'인하', 'new':'신규' };

  function chgEsc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function chgDate(s){
    var p = String(s || '').split('-');
    return p.length === 3 ? (p[0] + '.' + p[1] + '.' + p[2]) : String(s || '');
  }
  function chgKind(c){
    var t = String((c && c.type) || '').toLowerCase();
    return (t === 'down' || t === 'new') ? t : 'up';
  }
  function chgGap(c){
    var d = (c && c.diff != null) ? Number(c.diff) : NaN;
    if(!isFinite(d)) d = (Number(c && c.after) || 0) - (Number(c && c.before) || 0);
    return d || 0;
  }

  /* ── v22114 — 최근 7일 단가 변경 알약 배지 ─────────────────────────────
     · data/price-changes.json 각 항목의 date(YYYY-MM-DD · 한국 날짜)를 기준으로
       0 <= 오늘(KST) − date < 7 인 변경만 부품 카드 가격 옆에 붙입니다.
     · 인상 ▲+3,000 / 인하 ▼-7,000 — 7일이 지나면 age 가 7 이상이 되어 자동으로 사라집니다.
     · 같은 모델·부품에 여러 건이면 가장 최근(date) 1건만. type 'new'(신규 편입)는 배지 없음. */
  var curBadges = {};
  var KST_SHIFT = 9 * 60 * 60 * 1000;
  function kstToday(){
    try{ return new Date(Date.now() + KST_SHIFT).toISOString().slice(0, 10); }catch(e){ return ''; }
  }
  function ymdNum(s){
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if(!m) return NaN;
    return Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000);
  }
  function chgAge(dateStr){
    var d = ymdNum(dateStr);
    return isFinite(d) ? (ymdNum(kstToday()) - d) : NaN;
  }
  function chgFresh(c){
    if(!c) return false;
    var t = String(c.type || '').toLowerCase();
    if(t !== 'up' && t !== 'down') return false;
    var age = chgAge(c.date);
    return isFinite(age) && age >= 0 && age < 7;
  }
  function chgTarget(c){
    var p = String((c && c.part) || '').trim();
    if(!p) return null;
    if(p === '배터리') return { key:'bat', slot:'' };
    if(p === '후면커버') return { key:'back', slot:'' };
    if(p === 'DECO') return { key:'deco', slot:'' };
    if(p === '옥타 단품수리') return { key:'octa', slot:'' };
    if(p === '전면 액정 반납가' || p === '전면(메인) 액정 반납가') return { key:'main', slot:'ret' };
    if(p === '전면 액정 미반납가' || p === '전면(메인) 액정 미반납가') return { key:'main', slot:'nore' };
    if(p === '전면 액정' || p === '전면(메인) 액정') return { key:'main', slot:'' };
    if(p === '서브 액정 반납가' || p === '서브(커버) 액정 반납가') return { key:'sub', slot:'ret' };
    if(p === '서브 액정 미반납가' || p === '서브(커버) 액정 미반납가') return { key:'sub', slot:'nore' };
    if(p === '서브 액정' || p === '서브(커버) 액정') return { key:'sub', slot:'' };
    var mm = /^메인보드\s*(.*)$/.exec(p);
    if(mm) return { key:'mb', slot:'', cap:(mm[1] || '').trim() };
    return null;
  }
  /* 지금 고른 모델의 '부품 → 가장 최근 변경 1건' 표. 7일 지난 건 여기서 탈락합니다. */
  function badgeMap(m){
    var out = {}, i, c, tg, id, prev;
    if(!m || !chgAll.length) return out;
    for(i = 0; i < chgAll.length; i++){
      c = chgAll[i];
      if(!c || c.model !== m.model) continue;
      tg = chgTarget(c);
      if(!tg) continue;
      if(tg.key === 'mb'){
        var cap = tg.cap || capKey || '';
        if(capKey && cap && cap !== capKey) continue;
        tg.cap = cap;
      }
      id = tg.key + '|' + (tg.cap || tg.slot || '');
      prev = out[id];
      if(prev && !(ymdNum(c.date) >= ymdNum(prev.date))) continue;   /* 더 새로운 기록이면 바꿔 끼움(같은 날이면 뒤 항목) */
      out[id] = c;
    }
    Object.keys(out).forEach(function(k){ if(!chgFresh(out[k])) delete out[k]; });
    return out;
  }
  function chgPill(c){
    var d = chgGap(c);
    if(!d) return '';
    var up = d > 0;
    var title = mdDate(c.date) + ' 변경: ' + won(Number(c.before)) + '원 → ' + won(Number(c.after)) + '원 (7일간 표시)';
    return '<span class="rp-chg ' + (up ? 'up' : 'down') + '" title="' + tx(title) + '">' +
      (up ? '▲+' : '▼-') + won(Math.abs(d)) + '</span>';
  }
  function chgCounts(){
    var n = { all: chgAll.length, up: 0, down: 0, 'new': 0 };
    chgAll.forEach(function(c){ n[chgKind(c)] += 1; });
    return n;
  }
  function chgSubText(){
    var checked = String(chgMeta.checked || chgMeta.basis || '');
    var head = checked
      ? chgDate(checked) + ' AI CS Bot ' + (chgAll.length ? '대조 기준' : '기준')
      : 'AI CS Bot 공개 단가 기준';
    if(!chgAll.length) return head + ' · 기록된 변동 없음';
    var c = chgCounts();
    return head + ' · 변동 ' + c.all + '건' + (c['new'] ? ' · 신규 ' + c['new'] + '종' : '');
  }
  function chgBadge(c){
    if(chgKind(c) === 'new') return '<span class="rpc-bd new">NEW</span>';
    var d = chgGap(c);
    return '<span class="rpc-bd ' + (d >= 0 ? 'up' : 'down') + '">' +
      (d >= 0 ? '+' : '-') + won(Math.abs(d)) + '원</span>';
  }
  function chgRow(c){
    var kind = chgKind(c);
    var nm = String(c.name || c.model || '') + (c.name && c.model ? ' (' + c.model + ')' : '');
    var line;
    if(kind === 'new'){
      line = c.note || '공식 단가 전체 반영';
    } else {
      var b = Number(c.before), a = Number(c.after);
      line = (isFinite(b) && b ? won(b) + '원' : '—') + ' → ' + (isFinite(a) && a ? won(a) + '원' : '—');
    }
    return '<button class="rpc-item" type="button" data-model="' + chgEsc(c.model || '') + '">' +
      '<span class="rpc-it">' +
        '<span class="rpc-nm">' + chgEsc(nm) + '</span>' +
        (c.part ? '<span class="rpc-pt">' + chgEsc(c.part) + '</span>' : '') +
        '<span class="rpc-pg">' + chgEsc(line) + '</span>' +
      '</span>' + chgBadge(c) + '</button>';
  }
  function chgRender(){
    var counts = chgCounts();
    if(chgChipsEl){
      chgChipsEl.innerHTML = ['all','up','down','new'].map(function(k){
        return '<button class="rpc-chip' + (chgFilter === k ? ' on' : '') + (counts[k] ? '' : ' zero') +
          '" type="button" data-f="' + k + '" aria-pressed="' + (chgFilter === k ? 'true' : 'false') + '">' +
          CHG_NAME[k] + ' <b>' + counts[k] + '</b></button>';
      }).join('');
      chgChipsEl.hidden = !chgAll.length;
    }
    if(chgSubEl){
      chgSubEl.textContent = chgState === 'ok' ? chgSubText()
        : (chgState === 'error' ? '변동 내역을 불러오지 못했습니다' : '불러오는 중…');
    }
    if(chgListEl){
      if(chgState === 'ok' && !chgAll.length){
        chgListEl.innerHTML = '<div class="rpc-empty"><span class="ic">📋</span>' +
          '<b>아직 기록된 변동이 없습니다</b><p>' +
          chgEsc(chgMeta.summary || '다음 단가 대조에서 달라진 항목이 생기면 여기에 자동으로 기록됩니다.') +
          '</p></div>';
      } else if(chgState === 'error'){
        chgListEl.innerHTML = '<div class="rpc-empty"><b>변동 내역을 불러오지 못했습니다</b>' +
          '<p>네트워크를 확인하고 [📋 변동 내역]을 다시 눌러 주세요.</p></div>';
      } else if(chgState !== 'ok'){
        chgListEl.innerHTML = '<div class="rpc-empty"><b>변동 내역을 불러오는 중…</b></div>';
      } else {
        var list = chgAll.filter(function(c){ return chgFilter === 'all' || chgKind(c) === chgFilter; }).reverse();
        chgListEl.innerHTML = list.length
          ? list.map(chgRow).join('')
          : '<div class="rpc-empty"><b>' + CHG_NAME[chgFilter] + ' 항목이 없습니다</b>' +
            '<p>다른 분류를 눌러 보세요.</p></div>';
      }
    }
    if(chgNoteEl){
      chgNoteEl.textContent = (chgState === 'ok' && chgAll.length)
        ? '항목을 누르면 02 예상수리비에서 해당 기종이 바로 열립니다.'
        : '단가 대조는 매주 월요일 08:30에 돌아갑니다.';
    }
  }
  function chgLoad(){
    if(!(window.SB && SB.get)){ chgState = 'error'; chgRender(); return; }
    if(chgState === 'loading' || chgState === 'ok') return;
    chgState = 'loading'; chgRender();
    SB.get('price-changes').then(function(d){
      chgMeta = (d && typeof d === 'object') ? d : {};
      var raw = Array.isArray(chgMeta.changes) ? chgMeta.changes : [];
      chgAll = raw.filter(function(c){ return c && (c.model || c.name); });
      chgState = 'ok';
      chgRender();
      if(model) render();   /* v22114 — 최근 7일 변경 배지를 부품 카드에 다시 그립니다 */
    }).catch(function(){ chgState = 'error'; chgRender(); });
  }
  function rpToastMsg(msg){
    if(!elToast) return;
    elToast.textContent = msg;
    elToast.hidden = false;
    clearTimeout(chgToastTimer);
    chgToastTimer = setTimeout(function(){ elToast.hidden = true; elToast.textContent = '복사됨'; }, 1700);
  }
  function chgOpen(){
    if(!chgModal) return;
    chgFilter = 'all';
    chgModal.hidden = false;
    chgRender();
    var x = document.getElementById('rpChgClose');
    if(x){ try{ x.focus(); }catch(e){} }
    if(chgState !== 'ok' && chgState !== 'loading') chgLoad();
  }
  function chgClose(focusBack){
    if(!chgModal) return;
    chgModal.hidden = true;
    if(focusBack !== false && chgBtn){ try{ chgBtn.focus(); }catch(e){} }
  }
  function chgPick(btn){
    var code = btn.getAttribute('data-model') || '';
    var m = REPAIR_PRICES.filter(function(x){ return x.model === code; })[0];
    chgClose(false);
    if(!m){ rpToastMsg('이 기종은 지금 단가표에 없습니다'); return; }
    pickModel(m);
    rpToastMsg(m.name + ' 열었습니다');
  }
  if(chgBtn && chgModal && !chgBtn.dataset.bound){
    chgBtn.dataset.bound = '1';
    chgBtn.disabled = false;
    chgBtn.title = '최근 단가 변동 내역';
    chgBtn.addEventListener('click', chgOpen);
    document.getElementById('rpChgClose').addEventListener('click', function(){ chgClose(); });
    chgModal.addEventListener('click', function(e){ if(e.target === chgModal) chgClose(); });
    chgChipsEl.addEventListener('click', function(e){
      var b = e.target.closest('[data-f]');
      if(!b) return;
      chgFilter = b.getAttribute('data-f') || 'all';
      chgRender();
    });
    chgListEl.addEventListener('click', function(e){
      var b = e.target.closest('.rpc-item');
      if(b) chgPick(b);
    });
    document.addEventListener('keydown', function(e){
      if(!chgModal.hidden && (e.key === 'Escape' || e.key === 'Esc')){ e.preventDefault(); chgClose(); }
    });
  }

  /* 첫 진입: 마지막에 보던 계열·모델·용량이 있으면 그걸로, 없으면 S 시리즈 최신 모델 */
  var savedSel = readSel();
  var savedModel = (savedSel && savedSel.m) ? REPAIR_PRICES.filter(function(x){ return x.model === savedSel.m; })[0] : null;
  if(savedModel){
    if(savedSel.s) selSeries = savedSel.s;
    pickModel(savedModel);
    if(savedSel.c && capsOf(savedModel).indexOf(savedSel.c) >= 0){ capKey = savedSel.c; render(); }
    saveSel();   /* pickModel 이 첫 용량으로 되돌려 저장한 값에 다시 복원된 용량을 덮어씁니다 */
  } else {
    var first = seriesList('S')[0];
    if(first) pickModel(first); else { fillSel(selSeries); render(); }
  }

  /* ── v127 — 전역 통합검색(Ctrl+K) 연결 ──────────────────────────────
     단가표는 이 안(REPAIR_PRICES)에만 있으므로, 검색은 읽기용 목록과
     '이 모델·부품을 열어 달라'는 함수 두 개만 바깥에 내어 줍니다.
     검색이 단가표를 따로 저장하거나 서버로 보내는 일은 없습니다. */
  window.__repairIndex = function(){
    return REPAIR_PRICES.map(function(m){
      return { model: m.model, name: m.name, series: m.series, d: m.d, bat: m.bat, back: m.back,
               mb: m.mb, sub: m.sub, subSingle: m.subSingle, octa: m.octa, deco: m.deco, caps: capsOf(m) };
    });
  };
  window.__repairJump = function(code, parts){
    var m = REPAIR_PRICES.filter(function(x){ return x.model === code; })[0];
    if(!m) return false;
    pickModel(m);
    if(parts && parts.length){
      /* 검색에서 '배터리'를 골랐으면 배터리만 — 기본으로 켜지는 전면 액정은 꺼서
         합계가 '그 부품' 금액으로 나오게 합니다. */
      Object.keys(picked).forEach(function(k){ picked[k] = false; });
      parts.forEach(function(k){ if(k in picked) picked[k] = true; });
      if(picked.main && picked.octa) picked.octa = false;   /* v221 — 대체 수리라 함께 고를 수 없습니다 */
      /* v171 — 검색에서 고른 부품을 제보 창도 기본으로 골라 둡니다 */
      lastPartKey = parts[0] || null;
      render(); updateTotal();
    }
    return true;
  };
  window.__repairSelected = function(){ return (model && model.model) || ''; };
  /* v2292 — Ctrl+K 통합 커맨드 창의 「예상수리비 즉시 카드」가 쓰는 읽기 전용 견적.
     화면의 model·picked·doReturn 상태는 건드리지 않고, 단가표에서 금액만 계산합니다.
     main·sub 는 [반납가, 미반납가] 쌍을 그대로 돌려줍니다(반납가 = 화면 기본값). */
  window.__repairQuote = function(code, partKey){
    var m = modelByCode(code);
    if(!m || !partKey) return null;
    var pair = null, base = 0, cap = '';
    if(partKey === 'main'){
      pair = (m.d && (m.d[0] || m.d[1])) ? [m.d[0] || m.d[1], m.d[1] || m.d[0]] : null;
      base = pair ? pair[0] : 0;
    } else if(partKey === 'sub'){
      if(m.sub && (m.sub[0] || m.sub[1])){
        pair = [m.sub[0] || m.sub[1], m.sub[1] || m.sub[0]];
        base = pair[0];
      } else base = m.subSingle || 0;
    } else if(partKey === 'octa') base = m.octa || 0;
    else if(partKey === 'deco') base = m.deco || 0;
    else if(partKey === 'back') base = m.back || 0;
    else if(partKey === 'bat')  base = m.bat || 0;
    else if(partKey === 'mb'){
      var ks = capsOf(m); cap = ks[0] || '';
      base = (m.mb && cap) ? (m.mb[cap] || 0) : 0;
    }
    var alt = (pair && pair[1] && pair[0] !== pair[1]) ? pair[1] : 0;
    return { model:m.model, name:m.name, series:m.series, part:partKey, base:base, alt:alt,
             pair:pair, cap:cap };
  };
  /* v152 — 삼케플·임직원 토글 상태(자동 점검용) */
  window.__repairCp = {
    state: function(){
      var base = 0, names = [];
      Object.keys(picked).forEach(function(k){ if(picked[k] && priceOf(k)){ base += priceOf(k); names.push(k); } });
      base = Math.max(0, base - comboCut(model));
      var cp = cpCalc(base);
      return { rate: cpRate, emp: cpEmp, base: base, own: cp.left, net: cp.net,
               applied: cp.applied, note: cp.note, doReturn: doReturn, picked: names };
    }
  };
  /* v146 — 자주 보는 기종 고정 (자동 점검용) */
  window.__repairPins = {
    list: function(){ return pins.slice(); },
    toggle: togglePin,
    pick: function(code){
      var m = modelByCode(code);
      if(!m) return false;
      pickModel(m);
      return true;
    },
    state: function(){
      return {
        pins: pins.slice(),
        cur: (model && model.model) || '',
        shown: !!elPins && !elPins.hidden,
        chips: elPins ? elPins.querySelectorAll('[data-pin]').length : 0
      };
    }
  };

  /* ── v135 — 모바일 퀵 뷰(js/quickview.js)에 넘기는 값 ─────────────────
     화면은 퀵 뷰가 그리고, 여기서는 그 모델의 핵심 금액과 동시 교체 차감액만 계산합니다.
     퀵 뷰는 이 값을 그대로 보여 주기만 하고 단가표를 따로 저장하지 않습니다. */
  function quickPrice(m, k, cap){
    if(!m) return 0;
    if(k === 'main') return (m.d && (m.d[0] || m.d[1])) || 0;
    if(k === 'mb') return (m.mb && cap != null && m.mb[cap] != null) ? (m.mb[cap] || 0) : 0;
    if(k === 'bat') return m.bat || 0;
    if(k === 'back') return m.back || 0;
    /* v205 — 폴드 M+S(전면+서브) 차감과 퀵 뷰 DECO 칸에서도 쓸 수 있게 */
    if(k === 'sub') return (m.sub && (m.sub[0] || m.sub[1])) || m.subSingle || 0;
    if(k === 'deco') return m.deco || 0;
    return 0;
  }
  function quickDetail(m, keys, cap){
    var none = { cut: 0, appliedLabor: 0, laborSum: 0, kit: 0, kitLabel: '', kitNote: '' };
    var t = LABOR[m.series];
    if(!t) return none;
    var sel = keys.filter(function(k){ return quickPrice(m, k, cap) > 0 && (t[k] || 0) > 0; });
    if(sel.length < 2) return none;
    var laborSum = 0, maxLabor = 0;
    sel.forEach(function(k){ var l = t[k] || 0; laborSum += l; if(l > maxLabor) maxLabor = l; });
    var applied;
    if(isFold(m)){
      /* v207 — 폴드·플립은 선택된 부품에 해당하는 통합 공임(표의 폴더블 칸) 중 가장 큰 값 */
      applied = Math.max(maxLabor, foldComboLabor(m, sel));
    } else {
      applied = (sel.indexOf('main') >= 0 && sel.indexOf('mb') >= 0)
        ? (LABOR_MAIN_MB[m.series] || maxLabor) : maxLabor;
    }
    var cut = laborSum - applied;
    /* v2222·v2224 — 퀵 뷰도 02 화면과 같은 규칙(동시 교체로 필요 없어진 KIT 제외) */
    var kk = kitCut(m, sel);
    return { cut: cut > 0 ? cut : 0, appliedLabor: applied, laborSum: laborSum,
             kit: kk.amt, kitLabel: kk.label, kitNote: kk.note };
  }
  function quickCut(m, keys, cap){ return quickDetail(m, keys, cap).cut; }
  /* ── v204 — 퀵 뷰 다중 선택 합계의 동시 교체 차감 ──────────────────
     퀵 뷰(js/quickview.js)는 카드 2~4개를 함께 고를 수 있습니다. 그 조합의 공임 통합 차감액을
     02 화면과 같은 규칙(quickCut · LABOR)으로 계산해 돌려줍니다 — 단가표를 따로 두지 않습니다.
     기본 부품(main·mb·bat·back)만 대상이고, 옥타 등 추가 부품은 02 와 같이 제외합니다.
     v207 — 폴더블은 서브(커버) 액정까지 조합에 들어가고, 통합 공임도 폴더블 칸을 씁니다. */
  /* v229 — 같은 계산을 '적용 통합 공임'까지 함께 돌려주는 판(퀵 뷰가 +금액 표시에 씁니다) */
  window.__repairComboDetail = function(code, keys, capWanted){
    var m = REPAIR_PRICES.filter(function(x){ return x.model === code; })[0];
    if(!m) return { cut: 0, appliedLabor: 0, laborSum: 0, kit: 0, kitLabel: '', kitNote: '' };
    var caps = capsOf(m);
    var cap = (capWanted && caps.indexOf(capWanted) >= 0) ? capWanted : (caps[0] || null);
    var all = keys || [];
    var base = all.filter(function(k){ return BASE_PARTS.indexOf(k) >= 0; });
    if(isFold(m) && hasSubPair(m) && all.indexOf('sub') >= 0) base.push('sub');
    return quickDetail(m, base, cap);
  };
  window.__repairCombo = function(code, keys, capWanted){
    return window.__repairComboDetail(code, keys, capWanted).cut;
  };
  window.__repairQuick = function(code, capWanted){    var m = REPAIR_PRICES.filter(function(x){ return x.model === code; })[0];
    if(!m) return null;
    var caps = capsOf(m);
    var cap = (capWanted && caps.indexOf(capWanted) >= 0) ? capWanted
      : (m.model === (model && model.model) && capKey ? capKey : (caps[0] || null));
    var pair = function(p){
      if(!p || (!p[0] && !p[1])) return null;
      return { ret: p[0] || p[1], keep: p[1] || p[0], two: hasPair(p) };
    };
    /* v207 — 이 기종에서 동시 교체할 수 있는 조합을 모두 안내 칩으로 넘깁니다(퀵 뷰가 상시 표시).
       keys 는 02 화면과 같은 부품 이름이고, 퀵 뷰가 고른 카드와 대조해 '적용' 칩을 표시합니다. */
    var combos = [
      ['액정+메인', ['main','mb']],
      ['액정+후면', ['main','back']],
      ['액정+배터리', ['main','bat']]
    ];
    if(hasSubPair(m)){
      combos.push(['전면+서브', ['main','sub']]);
      combos.push(['메인+서브', ['mb','sub']]);
      combos.push(['서브+후면', ['sub','back']]);
      combos.push(['서브+배터리', ['sub','bat']]);
    }
    combos.push(['메인+배터리', ['mb','bat']]);
    combos.push(['메인+후면', ['mb','back']]);
    combos.push(['배터리+후면', ['bat','back']]);
    /* v2210 — 칩 금액도 '차감액(-)'이 아니라 '적용되는 통합 공임(+)'으로 넘깁니다(합계 바·02 화면과 같은 기준).
       계산은 그대로: cut = 부품별 공임 합(laborSum) - 적용 통합 공임(labor). */
    var cuts = combos.map(function(c){
      var det = quickDetail(m, c[1], cap);
      return { label: c[0], keys: c[1].slice(), cut: det.cut, labor: det.appliedLabor, laborSum: det.laborSum };
    }).filter(function(c){ return c.cut > 0 && c.labor > 0; });
    return {
      model: m.model, name: m.name, series: m.series,
      caps: caps, cap: cap,
      screen: pair(m.d),
      sub: pair(m.sub) || (m.subSingle ? { single: m.subSingle, two: false } : null),
      octa: m.octa || 0,
      deco: m.deco || 0,
      /* v220 — 리퍼 금액은 퀵 뷰에 넘기지 않습니다(리퍼 카드·감열지 모두 없음) */
      bat: m.bat || 0, back: m.back || 0, mb: quickPrice(m, 'mb', cap),
      cuts: cuts
    };
  };

  /* v2213 — 모델 스펙 표는 단가표와 따로 받아 옵니다(느려도 수리비 화면을 막지 않음).
     Ctrl+K 검색(js/search.js)은 이 고리로 스펙 한 줄을 함께 보여 줍니다. */
  window.__modelSpecLine = function(code){ return specLineHtml(specOf(code)); };
  window.__modelSpec = function(code){ return specOf(code); };
  if(window.SB && SB.get){
    SB.get('model-specs').then(function(d){
      MODEL_SPECS = (d && d.models) || (d && !d.meta ? d : {}) || {};
      renderSpec();
    }).catch(function(){ /* 스펙 표가 없으면 띠만 빠집니다 */ });
  }

  /* 단가표가 준비됐다고 알립니다 — 모바일 퀵 뷰(js/quickview.js)가 이때 처음 금액을 그립니다. */
  try{ document.dispatchEvent(new Event('repair:ready')); }catch(e){}

  /* v22114 — 02 화면 첫 진입부터 최근 7일 변경 배지가 보이게 변동 내역을 미리 한 번 받아 둡니다 */
  if(chgState === 'idle') chgLoad();
  }

  /* ── v131 — 단가 기준일 · 최근 대조일 (data/price-meta.json) ──
     값은 데이터 파일에만 두고, 주간·월간 대조 액션이 이 파일의 checked/basis 를 고칩니다. */
  function tx(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function mdDate(s){
    var p = String(s || '').split('-');
    return p.length === 3 ? (Number(p[1]) + '.' + p[2]) : String(s || '');
  }
  function paintBasis(meta){
    if(!meta || typeof meta !== 'object') return;
    var basis = String(meta.basis || ''), checked = String(meta.checked || '') || basis;
    var side = document.getElementById('rpBasis');
    if(side){
      side.textContent = basis ? ('단가 ' + mdDate(basis) + ' · 대조 ' + mdDate(checked)) : '공식 단가';
      side.title = '단가 기준일 ' + (basis || '-') + ' · 최근 대조일 ' + (checked || '-') +
        (meta.source ? '\n' + meta.source : '');
    }
    var full = document.getElementById('rpBasisFull');
    if(full){
      var n = Number(meta.models) || REPAIR_PRICES.length;
      full.innerHTML = '<span class="rb-when">단가 기준일 <b>' + tx(basis || '-') + '</b></span>' +
        '<span class="rb-dot">·</span><span class="rb-when">최근 대조일 <b>' + tx(checked || '-') + '</b></span>' +
        '<span class="rb-dot">·</span><b>' + n + '</b>종' +
        (meta.schedule ? '<span class="rb-dot">·</span>' + tx(meta.schedule) : '');
    }
  }

  /* ── 단가표 불러오기 (v74) ── */
  function start(){
    if(errEl) errEl.hidden = true;
    if(loadEl) loadEl.hidden = false;
    var t = document.getElementById('rpLoadTxt');
    if(t) t.textContent = '단가표를 불러오는 중…';
    if(!(window.SB && SB.get)){ if(loadEl) loadEl.hidden = true; if(errEl) errEl.hidden = false; return; }
    SB.get('repair-prices').then(function(d){
      var list = Array.isArray(d) ? d : (d && d.models);
      if(!list || !list.length) throw new Error('empty');
      if(loadEl) loadEl.hidden = true;
      boot(list);
    }).catch(function(){
      if(loadEl) loadEl.hidden = true;
      if(errEl) errEl.hidden = false;
      var sum = document.getElementById('rpSum');
      if(sum) sum.textContent = '단가표를 불러오지 못했습니다';
    });
  }
  if(retryEl) retryEl.addEventListener('click', function(){ if(window.SB) SB.clear('repair-prices'); start(); });
  start();
  /* v131 — 기준일·대조일은 따로 받아 옵니다(느려도 단가표 화면을 막지 않음) */
  if(window.SB && SB.get){
    SB.get('price-meta').then(paintBasis).catch(function(){ /* 없으면 '공식 단가' 그대로 */ });
  }
})();
