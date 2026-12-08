/* ══════════════════ 2페이지 · SNPS 계산기 ══════════════════
   v169 — SNPS 가중치와 기본 목표(사내 기준값)는 공개 파일에 두지 않습니다.
   초대코드를 통과한 기기만 서버(secureData → SecureData)의 보호 자료(snps)에서
   가중치·기본 목표를 받아 계산합니다. 화면 틀(항목 이름·입력칸·결과판)은 여기 그대로 있습니다. */
(function(){
  'use strict';
  const tbl = document.getElementById('tbl');
  if(!tbl) return;

  /* 항목 — 이름은 화면 글자, 가중치는 서버에서 받습니다 */
  const ITEMS = [
    {key:'eng', name:'엔지니어 평가', w:0, wLabel:''},
    {key:'rec', name:'서비스 추천',   w:0, wLabel:''},
    {key:'rep', name:'제품 재구매',   w:0, wLabel:''}
  ];
  const SCORES = [10,8,6];
  const state = ITEMS.map(() => ({n10:0, n8:0, n6:0}));
  let P = null;          /* { w:{eng,rec,rep}, target } — 서버 보호 자료 */
  let built = false;

  const resTotal = document.getElementById('resTotal');
  const resRows = document.getElementById('resRows');
  const resGoal = document.getElementById('resGoal');
  const goalLine = document.getElementById('goalLine');
  const targetInput = document.getElementById('target');
  const tgtChip = document.getElementById('tgtChip');
  const toastEl = document.getElementById('toast');

  function totalOf(s){ return s.n10 + s.n8 + s.n6; }
  function itemScore(i){
    const s = state[i], t = totalOf(s);
    if(t === 0) return null;
    return (s.n10 - s.n6) / t * 100;
  }
  function totalScore(){
    let sum = 0, any = false;
    ITEMS.forEach((it, i) => {
      const sc = itemScore(i);
      if(sc !== null){ any = true; sum += sc * it.w; }
    });
    return any ? sum : null;
  }
  function scoreAt(i, k){
    const s = state[i];
    const t = totalOf(s) + k;
    if(t === 0) return 0;
    return ((s.n10 + k) - s.n6) / t * 100;
  }
  function totalAt(k){ return ITEMS.reduce((acc, it, i) => acc + it.w * scoreAt(i, k), 0); }
  function solveK(target){
    const EPS = 1e-9;
    if(!isFinite(target)) return null;
    if(totalAt(0) >= target - EPS) return 0;
    let hi = 1, guard = 0;
    while(totalAt(hi) < target - EPS){
      hi *= 2;
      if(++guard > 42) return null;
    }
    let lo = 0;
    while(lo + 1 < hi){
      const mid = Math.floor((lo + hi) / 2);
      if(totalAt(mid) >= target - EPS) hi = mid; else lo = mid;
    }
    return hi;
  }
  function fmt(v){ return (v === null || !isFinite(v)) ? '-' : v.toFixed(2); }
  function colorFor(v){
    if(v === null) return 'var(--ink-faint)';
    if(v >= 90) return '#1A4AAE';
    if(v >= 70) return '#1E56C4';
    if(v >= 50) return '#C4841D';
    return '#C0503F';
  }

  function targetValue(){
    const raw = String(targetInput.value).trim();
    if(raw === '') return P ? P.target : null;
    const n = parseFloat(raw);
    return isFinite(n) ? n : (P ? P.target : null);
  }

  function render(){
    if(!P) return;
    ITEMS.forEach((it, i) => {
      const el = tbl.querySelector('[data-tot="' + i + '"]');
      if(el) el.textContent = totalOf(state[i]);
    });

    const t = totalScore();
    resTotal.innerHTML = (t === null ? '-' : fmt(t)) + '<small>점</small>';
    resTotal.classList.toggle('empty', t === null);
    resTotal.style.color = t === null ? '' : colorFor(t);

    const emptyCount = ITEMS.filter((it, i) => totalOf(state[i]) === 0).length;
    resRows.innerHTML = ITEMS.map((it, i) => {
      const v = itemScore(i);
      return '<div class="res-row">' +
        '<span class="nm">' + it.name + '<s>' + it.wLabel + '</s></span>' +
        '<b style="color:' + (v === null ? 'var(--ink-faint)' : 'var(--ink)') + '">' + (v === null ? '-' : fmt(v)) + '</b>' +
      '</div>';
    }).join('') + (emptyCount > 0 && emptyCount < ITEMS.length
      ? '<div class="res-note">응답이 없는 항목은 0점으로 계산됩니다.</div>'
      : '');

    tgtChip.textContent = '목표 ' + fmt(targetValue());
    renderGoal(t);
  }

  function renderGoal(cur){
    const target = targetValue();
    const empty = ITEMS.every((it, i) => totalOf(state[i]) === 0);
    if(empty){
      goalLine.innerHTML = '응답 건수를 입력하면<br>예상 점수를 계산합니다.';
      resGoal.innerHTML = '응답 건수를 입력해 주세요.';
      return;
    }
    if(target === null || target > 100){
      goalLine.textContent = '목표는 100점 이하로 입력해 주세요.';
      resGoal.innerHTML = '목표는 <b>100</b>점 이하로 입력해 주세요.';
      return;
    }
    const k = solveK(target);
    if(k === null){
      goalLine.textContent = '이 조건에서는 목표에 도달할 수 없습니다.';
      resGoal.innerHTML = '이 조건에서는 목표에 도달할 수 없습니다.';
      return;
    }
    const afterTotal = totalAt(k);

    if(k === 0){
      goalLine.innerHTML = '이미 목표 <b>' + fmt(target) + '</b>점 달성<br>현재 <b>' + fmt(cur === null ? afterTotal : cur) + '</b>점';
      resGoal.innerHTML = '목표 <b>' + fmt(target) + '</b>점 · 추가 응답 없이 달성';
    } else {
      goalLine.innerHTML = '세 항목 10점 <b>+' + k + '건</b> 추가 시<br>예상 <b>' + fmt(afterTotal) + '</b>점';
      resGoal.innerHTML = '목표 <b>' + fmt(target) + '</b>점 · 각 10점 <b>+' + k + '건</b> → <b>' + fmt(afterTotal) + '</b>점';
    }
  }

  /* 인증 전 — 표·결과판 자리에 안내만 둡니다 */
  function locked(){
    tbl.innerHTML = '<div class="trow head"><span class="cname"></span><span class="sc s10">10점</span>' +
      '<span class="sc s8">8점</span><span class="sc s6">6점</span></div>' +
      '<div class="trow"><span class="cname"><b>초대코드 인증 후 표시됩니다</b>' +
      '<i>이 기기에서 한 번 인증하면 다음부터 바로 열립니다</i></span></div>';
    resTotal.innerHTML = '-<small>점</small>';
    resTotal.classList.add('empty');
    resRows.innerHTML = '';
    tgtChip.textContent = '목표 -';
    goalLine.textContent = '초대코드 인증 후 계산할 수 있습니다.';
    resGoal.innerHTML = '초대코드 인증 후 표시됩니다.';
    if(targetInput){ targetInput.value = ''; targetInput.placeholder = '목표'; }
  }

  /* 서버 기준으로 표를 만듭니다(처음 한 번) */
  function build(){
    const head = '<div class="trow head"><span class="cname"></span><span class="sc s10">10점</span>' +
      '<span class="sc s8">8점</span><span class="sc s6">6점</span></div>';
    tbl.innerHTML = head;
    ITEMS.forEach((it, i) => {
      const row = document.createElement('div');
      row.className = 'trow';
      row.innerHTML =
        '<span class="cname"><b>' + it.name + '</b><i>' + it.wLabel + ' · <em data-tot="' + i + '">0</em>건</i></span>' +
        SCORES.map(sc =>
          '<input class="cnt" type="number" inputmode="numeric" min="0" max="9999" step="1" value="0"' +
          ' data-i="' + i + '" data-k="n' + sc + '" aria-label="' + it.name + ' ' + sc + '점 건수">'
        ).join('');
      tbl.appendChild(row);
    });
    tbl.querySelectorAll('.cnt').forEach(inp => {
      const i = Number(inp.dataset.i), key = inp.dataset.k;
      inp.addEventListener('input', () => {
        let raw = inp.value.replace(/[^\d]/g, '');
        if(raw.length > 4) raw = raw.slice(0, 4);
        if(raw !== inp.value) inp.value = raw;
        state[i][key] = raw === '' ? 0 : Math.min(9999, parseInt(raw, 10));
        render();
      });
      inp.addEventListener('focus', () => inp.select());
      inp.addEventListener('blur', () => { if(inp.value === '') inp.value = '0'; });
    });
    if(targetInput){
      targetInput.addEventListener('input', () => {
        const n = parseFloat(targetInput.value);
        if(isFinite(n) && n > 100) targetInput.value = '100';
        render();
      });
      targetInput.addEventListener('blur', () => { render(); });
    }
  }

  /* ── 서버 보호 자료 연결 (v169) ──────────────────────────────────
     이 화면 스크립트는 사내 자료 로더(SecureData)보다 앞에서 실행되므로,
     로더가 준비될 때까지 잠깐 기다렸다가 붙습니다(info.js 와 같은 방식). */
  function useParams(snps){
    if(!snps || !snps.w || !isFinite(Number(snps.target))) return false;
    P = { w: snps.w, target: Number(snps.target) };
    ITEMS.forEach(it => {
      const w = Number(P.w[it.key]);
      it.w = isFinite(w) ? w : 0;
      it.wLabel = Math.round(it.w * 100) + '%';
    });
    if(!built){ built = true; build(); }
    if(targetInput){ targetInput.value = String(P.target); targetInput.placeholder = String(P.target); }
    const wLine = document.getElementById('snpsWLine');
    if(wLine){
      wLine.innerHTML = '종합 SNPS = <code>' +
        ITEMS.map(it => it.name.replace('엔지니어 평가', '엔지니어').replace('서비스 추천', '서비스').replace('제품 재구매', '재구매') +
          ' ' + it.wLabel).join(' + ') + '</code>';
    }
    render();
    return true;
  }

  let bound = false;
  function bindSecure(tries){
    if(bound) return;
    if(window.SecureData && window.SecureData.onData){
      bound = true;
      if(!useParams(window.SecureData.data && window.SecureData.data.snps)) locked();
      window.SecureData.onData(function(d){ if(!useParams(d && d.snps)) locked(); });
      return;
    }
    if((tries || 0) < 120) setTimeout(function(){ bindSecure((tries || 0) + 1); }, 50);
  }

  locked();
  bindSecure(0);

  /* 복사 · 초기화 */
  function summaryText(){
    const t = totalScore();
    const target = targetValue();
    const k = solveK(target);
    const lines = [];
    lines.push('[SNPS] 종합 ' + (t === null ? '-' : fmt(t)) + '점');
    ITEMS.forEach((it, i) => {
      const s = state[i], v = itemScore(i);
      lines.push('· ' + it.name + ' ' + (v === null ? '-' : fmt(v)) + '점 (10점 ' + s.n10 + ' / 8점 ' + s.n8 + ' / 6점 ' + s.n6 + ', 총 ' + totalOf(s) + '건)');
    });
    if(k !== null && target !== null && target <= 100 && !ITEMS.every((it, i) => totalOf(state[i]) === 0)){
      if(k === 0) lines.push('목표 ' + fmt(target) + '점 — 이미 달성');
      else lines.push('목표 ' + fmt(target) + '점 → 각 항목 10점 ' + k + '건 추가 시 예상 ' + fmt(totalAt(k)) + '점');
    }
    return lines.join('\n');  }
  function showToast(msg){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 1600);
  }
  const copyBtn = document.getElementById('copyBtn');
  if(copyBtn) copyBtn.addEventListener('click', async () => {
    if(!P){ showToast('초대코드 인증 후 사용할 수 있어요'); return; }
    const text = summaryText();
    let ok = false;
    try {
      if(navigator.clipboard && navigator.clipboard.writeText){ await navigator.clipboard.writeText(text); ok = true; }
    } catch(e){ ok = false; }
    if(!ok){
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch(e){ ok = false; }
    }
    showToast(ok ? '결과를 복사했어요' : '복사할 수 없어요 · 길게 눌러 복사해 주세요');
    try { if(navigator.vibrate) navigator.vibrate(12); } catch(e){}
  });

  const resetBtn = document.getElementById('resetBtn');
  if(resetBtn) resetBtn.addEventListener('click', () => {
    state.forEach(s => { s.n10 = 0; s.n8 = 0; s.n6 = 0; });
    tbl.querySelectorAll('.cnt').forEach(inp => { inp.value = '0'; });
    if(P && targetInput) targetInput.value = String(P.target);
    render();
    showToast('전체 초기화했어요');
  });

  if(P) render();
})();
