/* ══════════════════ 4페이지 · 유용한 정보 (갤럭시 방수 포인트) ══════════════════ */
(function(){
  const listEl = document.getElementById('infList');
  if(!listEl) return;
  const qEl = document.getElementById('infQ');
  const clearEl = document.getElementById('infClear');
  const countEl = document.getElementById('infCount');

  /* 모델명 | 펫네임 | 실링포인트 | 방수지그 (S 시리즈는 방수 포인트 한 줄)
     v169 — 방수 포인트 자료는 공개 파일(data/waterproof.json)이 아니라
     초대코드를 통과한 기기만 받는 보호 자료(서버 secureData → SecureData)에 있습니다. */
  let DATA = [];

  const SERIES = {flip:'Flip', fold:'Fold', s:'S'};
  const norm = s => String(s || '').toUpperCase().replace(/\s+/g, '');
  function prepare(rows){
    DATA = rows;
    DATA.forEach(d => {
      d.idx = norm([d.models, d.names, d.seal || '', (d.jig || []).join(' '), (d.points || []).join(' ')].join(' '));
    });
    draw();
  }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function card(d){
    const rows = [];
    if(d.series === 's'){
      rows.push('<div class="ip"><span class="ip-k">방수 포인트</span><div class="ip-v">' +
        d.points.map(p => '<span class="pit">' + esc(p) + '</span>').join('') + '</div></div>');
    }else{
      rows.push('<div class="ip"><span class="ip-k">실링포인트</span><div class="ip-v stack">' +
        (d.seal ? '<span class="pit">' + esc(d.seal) + '</span>' : '<span class="pit none">없음</span>') + '</div></div>');
      rows.push('<div class="ip"><span class="ip-k">방수지그</span><div class="ip-v stack">' +
        d.jig.map(j => '<span class="pit jig">' + esc(j) + '</span>').join('') + '</div></div>');
    }
    return '<article class="icard"><div class="icard-h">' +
      '<span class="ic-code">' + esc(d.models) + '</span>' +
      '<span class="ic-name">' + esc(d.names) + '</span>' +
      '<span class="ic-badge ' + d.series + '">' + SERIES[d.series] + '</span>' +
      '</div>' + rows.join('') + '</article>';
  }

  function draw(){
    if(!DATA.length) return;
    const q = norm(qEl.value);
    const rows = DATA.filter(d => !q || d.idx.indexOf(q) >= 0);
    listEl.innerHTML = rows.length
      ? rows.map(card).join('')
      : '<div class="inf-empty"><b>맞는 모델이 없습니다</b>다른 모델명으로 찾아보세요<span>F766 · Fold7 · S26 · Flip7</span></div>';
    countEl.textContent = (q ? rows.length + ' / ' + DATA.length : DATA.length) + '개 모델';
    clearEl.classList.toggle('on', !!qEl.value);
  }

  qEl.addEventListener('input', draw);
  qEl.addEventListener('keydown', e => { if(e.key === 'Escape'){ qEl.value = ''; draw(); } });
  clearEl.addEventListener('click', () => { qEl.value = ''; qEl.focus(); draw(); });

  /* v169 · 방수 포인트는 초대코드를 통과한 기기만 받는 보호 자료에서 옵니다
     (이 기기에 받아 둔 사본이 있으면 바로 그리고, 새로 받으면 그때 다시 그립니다) */
  function locked(msg){
    listEl.innerHTML = '<div class="inf-empty"><b>' + (msg || '초대코드 인증 후 표시됩니다') + '</b>' +
      '<span>' + (msg ? '잠시 후 다시 열어 주세요' : '이 기기에서 한 번 인증하면 다음부터 바로 열립니다') + '</span></div>';
    countEl.textContent = '';
  }
  function fromSecure(d){
    const rows = d && d.waterproof;
    if(Array.isArray(rows) && rows.length){ prepare(rows); return true; }
    return false;
  }
  let infBound = false;
  function bindSecure(tries){
    if(infBound) return;
    if(window.SecureData && window.SecureData.onData){
      infBound = true;
      if(!fromSecure(window.SecureData.data)) locked();
      window.SecureData.onData(function(d){ if(!fromSecure(d)) locked(); });
      return;
    }
    if((tries || 0) < 120) setTimeout(function(){ bindSecure((tries || 0) + 1); }, 50);
  }
  locked('방수 포인트를 불러오는 중…');
  bindSecure(0);
})();

/* ══════════════════ 4페이지 · 달성률 기준표 (1~16등급) + ST 계산기 ══════════════════ */
(function(){
  const tbl = document.getElementById('gtbl');
  if(!tbl) return;
  const confEl = document.getElementById('stConf');
  const stdEl = document.getElementById('stStd');
  const rateEl = document.getElementById('stRate');
  const gradeEl = document.getElementById('stGrade');
  const outEls = tbl.parentNode.querySelectorAll('.gc-o');

  /* 등급별 최소 달성률(%) — 1등급은 75% 이하, 2등급부터 76·81·91·100… 211% 이상 */
  const CUT = [0, 0, 76, 81, 91, 100, 111, 121, 131, 141, 151, 161, 171, 181, 191, 201, 211];

  const rows = [];
  for(let g = 1; g <= 16; g++){
    const label = (g === 1) ? '75% 이하' : CUT[g] + '% 이상';
    rows.push('<div class="grow" role="row" data-g="' + g + '">' +
      '<span class="gk" role="cell"><i>' + g + '</i>등급</span>' +
      '<span class="gv" role="cell">' + label + '</span></div>');
  }
  tbl.innerHTML = rows.join('');
  const cells = tbl.querySelectorAll('.grow');

  /* 정수 % 구간으로 판정: 75.4% → 75 → 1등급, 76% → 2등급, 110% → 5등급 */
  function gradeOf(k){
    if(k <= 75) return 1;
    let g = 2;
    for(let i = 2; i <= 16; i++){ if(k >= CUT[i]) g = i; }
    return g;
  }
  function numOf(el){
    const raw = el.value.replace(/,/g, '').trim();
    if(raw === '' || raw === '.' || !/^\d*\.?\d*$/.test(raw)) return null;
    const v = parseFloat(raw);
    return isFinite(v) ? v : null;
  }
  function reset(){
    rateEl.textContent = '-';
    gradeEl.textContent = '-';
    outEls.forEach(b => b.classList.remove('on'));
    cells.forEach(c => c.classList.remove('hit'));
  }
  function calc(){
    const conf = numOf(confEl), std = numOf(stdEl);
    if(conf === null || std === null || std <= 0){ reset(); return; }
    const r = conf / std * 100;
    const k = Math.floor(r + 1e-9);
    const g = gradeOf(k);
    const shown = Math.floor(r * 10 + 1e-9) / 10;
    rateEl.textContent = ((shown % 1 === 0) ? String(Math.round(shown)) : shown.toFixed(1)) + '%';
    gradeEl.textContent = g + '등급';
    outEls.forEach(b => b.classList.add('on'));
    cells.forEach(c => c.classList.toggle('hit', +c.dataset.g === g));
  }

  [confEl, stdEl].forEach(el => {
    el.addEventListener('input', calc);
    el.addEventListener('keydown', e => {
      if(e.key === 'Enter'){ e.preventDefault(); el.blur(); }
    });
  });
  reset();
})();

/* ══════════════════ 4페이지 · IMEI CLOUD FAIL 상황별 조치방법 ══════════════════ */
(function(){
  const listEl = document.getElementById('imeiList');
  if(!listEl) return;
  const qEl = document.getElementById('imeiQ');
  const clearEl = document.getElementById('imeiClear');
  const emptyEl = document.getElementById('imeiEmpty');
  const countEl = document.getElementById('imeiCount');

  const GROUPS = [
    {
      key:'write', name:'IMEI WRITE', note:'',
      items:[
        {fail:'Read AP Version',
          causes:['접수번호의 제품 정보와 실제 제품 정보가 상이한 경우',
                  '공정 업그레이드 후 IMEI Write 진행 시 발생함 (메인 PBA 재교체)']},
        {fail:'Write Widevine 2.0 Key', act:'SD카드 분리 후 IMEI Write 재실시'},
        {fail:'Google Attestation Key Verify', alias:['Google Attestaiton Key Verify'], act:'단말 재부팅 후 IMEI Write 재실시'},
        {fail:'NFC Barcode Label', act:'단말 NFC 관련 부분 점검'},
        {fail:'OIS Auto Test Data Read*****', act:'단말 카메라 점검 필요'},
        {fail:'Preconfig Fail, device returned : [LANGUAGE]',
          causes:['워치 골프에디션 모델에 워치 일반 모델 바이너리 설치하여 발생'],
          act:'워치 골프에디션 S/W 바이너리 재설치 후 IMEI Write 재실시'}
      ]
    },
    {
      key:'check', name:'IMEI CHECK',
      note:'단말기 화면이 "환영합니다" 화면에서 다음으로 1번 진입하여 진행 권장',
      items:[
        {fail:'MIPI Test on Main PBA', act:'단말 송수신 점검 필요 / SUB PBA 또는 OCTA 점검'},
        {fail:'Google Reactivation Lock', alias:['Google Reactivaion Lock'], act:'구글 계정 등록된 상태로 구글 계정 삭제 후 재시도'},
        {fail:"Your Device's EM token is expired or wrong",
          causes:['EM token이 확인되지 않거나 삭제되어 발생 (IMEI Check 완료 후 IMEI Check를 재시도하는 경우 해당 FAIL 발생함)'],
          notes:['Esim 모델 IMEI Check 첫 진행 시 해당 FAIL 발생 및 일반 모델 IMEI Write Pass 후 IMEI Check Fail 발생 시 모바일 기술그룹 문의']},
        {fail:'Samsung Attestation Key Verify****', alias:['Samsung Attestaiton Key Verify****'], act:'단말 재부팅 후 IMEI Check 재실시'},
        {fail:'Check eSE Restricted Mode****', alias:['Check eSE Restricted Mode', 'eSE Restricted Mode'],
          causes:['NFC 칩셋 내장 보안 영역(eSE·embedded Secure Element) 인식·통신 불량'],
          act:'단말 NFC 안테나·모듈 체결 및 관련 부품 점검 후 재시도'}
      ]
    }
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const norm = s => String(s).toUpperCase().replace(/[^A-Z0-9가-힣]/g, '');
  const TOTAL = GROUPS.reduce((n, g) => n + g.items.length, 0);

  GROUPS.forEach(g => g.items.forEach(it => {
    it._text = [g.name, it.fail, it.act || '', (it.causes || []).join(' '), (it.notes || []).join(' '), (it.alias || []).join(' ')].join(' ');
    it._idx = norm(it._text);
  }));

  /* 철자 한 글자 차이(자리바꿈 포함)까지 잡는 보조 매칭 — Attestation/Attestaiton, Reactivation/Reactivaion */
  function dist(a, b){
    const m = a.length, n = b.length;
    if(Math.abs(m - n) > 1) return 9;
    const d = [];
    for(let i = 0; i <= m; i++) d[i] = [i];
    for(let j = 0; j <= n; j++) d[0][j] = j;
    for(let i = 1; i <= m; i++){
      for(let j = 1; j <= n; j++){
        const cost = a[i-1] === b[j-1] ? 0 : 1;
        d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + cost);
        if(i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1);
      }
    }
    return d[m][n];
  }
  function fuzzy(q, text){
    if(q.length < 5) return false;
    const toks = String(text).toUpperCase().split(/[^A-Z0-9가-힣]+/).filter(t => t.length >= 4);
    return toks.some(t => dist(q, t) <= 1);
  }

  function card(it, no){
    let body = '';
    (it.causes || []).forEach((c, i) => {
      body += '<div class="if-line"><span class="if-k">' + (it.causes.length > 1 ? '원인 ' + (i + 1) : '원인') +
        '</span><span class="if-t">' + esc(c) + '</span></div>';
    });
    (it.notes || []).forEach(n => {
      body += '<div class="if-line warn"><span class="if-k">확인 사항</span><span class="if-t">' + esc(n) + '</span></div>';
    });
    if(it.act){
      body += '<div class="if-line act"><span class="if-k">조치</span><span class="if-t">' + esc(it.act) + '</span></div>';
    }
    return '<article class="ifail"><div class="if-h"><span class="if-no">' + no + '</span>' +
      '<code class="if-code">' + esc(it.fail) + '</code></div>' + body + '</article>';
  }

  function draw(){
    const q = norm(qEl.value);
    const raw = qEl.value.trim().toUpperCase();
    let shown = 0;
    const html = GROUPS.map(g => {
      const hits = g.items.filter(it => !q || it._idx.indexOf(q) >= 0 || fuzzy(raw, it._text));
      if(!hits.length) return '';
      shown += hits.length;
      return '<div class="igrp"><div class="igrp-h"><span class="ig-t">' + esc(g.name) + '</span>' +
        '<span class="ig-n">' + hits.length + '건</span></div>' +
        (g.note ? '<div class="ig-note">' + esc(g.note) + '</div>' : '') +
        '<div class="ifails">' + hits.map((it, i) => card(it, i + 1)).join('') + '</div></div>';
    }).join('');
    listEl.innerHTML = html;
    emptyEl.hidden = shown > 0;
    countEl.textContent = (q ? shown + ' / ' + TOTAL : TOTAL) + '개 항목';
    clearEl.classList.toggle('on', !!qEl.value);
  }

  qEl.addEventListener('input', draw);
  qEl.addEventListener('keydown', e => { if(e.key === 'Escape'){ qEl.value = ''; draw(); } });
  clearEl.addEventListener('click', () => { qEl.value = ''; qEl.focus(); draw(); });
  draw();
})();

