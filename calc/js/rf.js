/* ══════════════ 10 송수신 · 송수화 판별기 (v2.6.4 시안 · 현장용 초간결 개편 + 키스트링) ══════════════
   · 현장용 개편: 주소 검색 · 지도 · 기록 · JSON 백업을 모두 걷어냈습니다.
       Leaflet / Nominatim / OSM(Stadia) 요청 0건 · 외부 네트워크 0건 · 100% 로컬 동작
   · 1 수치 판별 : STEP 1 수치 입력(디버그 스크린 값 *#0011# · LTE/5G ↔ 3G · 통신사/장소 칩 · RPLMN 힌트)
       → STEP 2 참고 판정(수치별 약전계 3구간 · 약전계 해당/보통 범위/양호 범위 배지 · 동적 고객 안내 멘트)
   · 2 증상 가이드 / 3 주파수 · 주의사항 : 정적 안내 카드 · 표
   · 4 키스트링 : 공개 갤럭시 현장 점검 코드 모음 — 검색 · 분류 칩 · 1탭 복사
       공개 진단용 코드만 수록 · 사내 비공개 코드 0건 · 공장초기화 등 데이터 삭제 위험 코드 0건
   · 서버로 보내는 요청 0건 · 입력값을 어디에도 저장하지 않습니다 */
(function(){
  'use strict';
  var page = document.getElementById('page-rf');
  if(!page) return;

  function $(id){ return document.getElementById(id); }
  function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ── 토스트(앱 공용 #toast) ── */
  var toastEl = document.getElementById('toast');
  function toast(msg){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(window.__rfToastT);
    window.__rfToastT = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200);
  }
  function copyText(text, doneMsg){
    function done(){ toast(doneMsg || '복사했습니다'); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); }catch(e){}
      document.body.removeChild(ta);
      done();
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  /* ── 서브탭 (1 수치 판별 / 2 증상 가이드 / 3 주파수 · 주의사항 / 4 키스트링) ── */
  var segs = Array.prototype.slice.call(page.querySelectorAll('.rf-seg'));
  var panes = { judge: $('rfPane-judge'), guide: $('rfPane-guide'), freq: $('rfPane-freq'), keys: $('rfPane-keys') };
  var sub = 'judge';
  function setSub(name){
    if(!panes[name]) name = 'judge';
    sub = name;
    segs.forEach(function(b){
      var on = b.getAttribute('data-rfsub') === name;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Object.keys(panes).forEach(function(k){
      if(!panes[k]) return;
      panes[k].classList.toggle('on', k === name);
      if(k === name) panes[k].removeAttribute('hidden'); else panes[k].setAttribute('hidden', '');
    });
    page.scrollTop = 0;
  }
  segs.forEach(function(b){ b.addEventListener('click', function(){ setSub(b.getAttribute('data-rfsub')); }); });

  /* ══════════ STEP 1 · 수치 입력 & STEP 2 · 참고 판정 ══════════ */
  /* v2.6.3 — 3구간 기준 (LTE/5G · 3G). zones 는 막대 왼쪽→오른쪽 순서.
     w = 구간 폭(%), lo~hi = 그 구간 안에서 현재 값 마커 위치를 잡는 값 범위(끝단은 잘라 표시).
     · RSRP ≤ -100 약함 · -99~-85 보통 · ≥ -84 양호
     · RSRQ ≤ -19 약함 · -18~-13 보통 · ≥ -12 양호
     · SINR ≤ 0 약함 · 1~12 보통 · ≥ 13 양호
     · BLER ≤ 10% 양호 · 11~49% 보통 · ≥ 50% 약함 (반대 방향!)
     · 3G RSCP ≤ -100 약함 · -99~-85 보통 · ≥ -84 양호
     · 3G ECIO ≤ -15 약함 · -14~-10 보통 · ≥ -9 양호 */
  var METRICS = {
    lte: [
      { k: 'rsrp', label: 'RSRP', ko: '신호 세기', unit: 'dBm', weakMax: -100, goodMin: -84,
        zones: [ { key: 'weak', name: '약함', rng: '\u2264 -100', w: 34, lo: -130, hi: -100 },
                 { key: 'mid',  name: '보통', rng: '-99~-85', w: 26, lo: -100, hi: -84 },
                 { key: 'good', name: '양호', rng: '\u2265 -84',  w: 40, lo: -84, hi: -50 } ] },
      { k: 'rsrq', label: 'RSRQ', ko: '신호 품질', unit: 'dB', weakMax: -19, goodMin: -12,
        zones: [ { key: 'weak', name: '약함', rng: '\u2264 -19', w: 32, lo: -25, hi: -19 },
                 { key: 'mid',  name: '보통', rng: '-18~-13', w: 30, lo: -19, hi: -12 },
                 { key: 'good', name: '양호', rng: '\u2265 -12',  w: 38, lo: -12, hi: 0 } ] },
      { k: 'sinr', label: 'SINR', ko: '잡음 대비 선명도', unit: 'dB', weakMax: 0, goodMin: 13,
        zones: [ { key: 'weak', name: '약함', rng: '\u2264 0',   w: 31, lo: -15, hi: 0 },
                 { key: 'mid',  name: '보통', rng: '1~12',    w: 31, lo: 0, hi: 13 },
                 { key: 'good', name: '양호', rng: '\u2265 13',   w: 38, lo: 13, hi: 30 } ] },
      { k: 'bler', label: 'BLER', ko: '전송 오류율', unit: '%', rev: true, goodMax: 10, weakMin: 50,
        zones: [ { key: 'good', name: '양호', rng: '\u2264 10%',  w: 28, lo: 0, hi: 10 },
                 { key: 'mid',  name: '보통', rng: '11~49%', w: 34, lo: 10, hi: 50 },
                 { key: 'weak', name: '약함', rng: '\u2265 50%',  w: 38, lo: 50, hi: 100 } ] }
    ],
    '3g': [
      { k: 'rscp', label: 'RSCP', ko: '신호 세기', unit: 'dBm', weakMax: -100, goodMin: -84,
        zones: [ { key: 'weak', name: '약함', rng: '\u2264 -100', w: 34, lo: -125, hi: -100 },
                 { key: 'mid',  name: '보통', rng: '-99~-85', w: 26, lo: -100, hi: -84 },
                 { key: 'good', name: '양호', rng: '\u2265 -84',  w: 40, lo: -84, hi: -50 } ] },
      { k: 'ecio', label: 'ECIO', ko: '신호 품질', unit: 'dB', weakMax: -15, goodMin: -9,
        zones: [ { key: 'weak', name: '약함', rng: '\u2264 -15', w: 32, lo: -25, hi: -15 },
                 { key: 'mid',  name: '보통', rng: '-14~-10', w: 30, lo: -15, hi: -9 },
                 { key: 'good', name: '양호', rng: '\u2265 -9',  w: 38, lo: -9, hi: 0 } ] }
    ]
  };
  /* 값 → 구간 키 ('weak' | 'mid' | 'good') · 입력 전은 '' */
  function zoneKey(f, v){
    if(v === null || v === undefined) return '';
    if(f.rev){
      if(v <= f.goodMax) return 'good';
      if(v >= f.weakMin) return 'weak';
      return 'mid';
    }
    if(v <= f.weakMax) return 'weak';
    if(v >= f.goodMin) return 'good';
    return 'mid';
  }
  function isWeak(f, v){ return zoneKey(f, v) === 'weak'; }
  var ZONE_LABEL = { weak: '약전계 해당', mid: '보통 범위', good: '양호 범위' };
  function metricName(f){ return f.label + '(' + f.ko + ')'; }
  /* v2.6.2 — 통신사·장소 기본값 비움(사용자가 누른 것만 선택) */
  var state = { mode: 'lte', carrier: '', place: '', geo: null, lastRecId: '' };
  var fieldsLte = $('rfFieldsLte'), fields3g = $('rfFields3g');
  var barsEl = $('rfBars'), tilesEl = $('rfTiles');
  var vTitle = $('rfVTitle'), vSubL = $('rfVSubL'), vSubS = $('rfVSubS');
  var mentL = $('rfMentL'), mentS = $('rfMentS');
  var copyBtn = $('rfCopy');

  function readVal(k){
    var list = page.querySelectorAll('input[data-rfk="' + k + '"]');
    var raw = list.length ? String(list[0].value || '').trim() : '';
    if(raw === '') return null;
    raw = raw.replace(/,/g, '.').replace(/[^0-9.+\-]/g, '');
    if(raw === '' || raw === '-' || raw === '+' || raw === '.' || raw === '-.') return null;
    var n = Number(raw);
    return isFinite(n) ? n : null;
  }
  function readAll(){
    var out = {}, list = METRICS[state.mode], i;
    for(i = 0; i < list.length; i++) out[list[i].k] = readVal(list[i].k);
    out.pci = normId(readVal('pci'));
    out.band = normId(readVal('band'));
    out.psc = normId(readVal('psc'));
    out.dlch = normId(readVal('dlch'));
    return out;
  }
  function normId(v){ return (v === null || v === undefined) ? '' : String(v); }
  function fmtNum(n){ return (Math.round(n * 10) / 10).toString(); }

  function verdictOf(vals){
    var list = METRICS[state.mode], filled = 0, hits = 0, i, f, v;
    for(i = 0; i < list.length; i++){
      f = list[i]; v = vals[f.k];
      if(v === null || v === undefined) continue;
      filled++;
      if(isWeak(f, v)) hits++;
    }
    var key = filled === 0 ? 'idle' : (hits === 0 ? 'ok' : (hits <= 2 ? 'warn' : 'susp'));
    return { key: key, hits: hits, filled: filled, total: list.length };
  }

  var MENT_IDLE = { l: '수치를 입력하면 고객 안내용 멘트가 여기에 표시됩니다.', s: '수치를 입력하면 멘트가 표시됩니다' };
  /* v2.6.3 — 판정 결과와 실제 구간(약전계·보통·양호) 항목명에 따라 달라지는 현장용 고객 안내 멘트 */
  function namesOf(list, wantKey, vals){
    var out = [], i, f, v;
    for(i = 0; i < list.length; i++){
      f = list[i]; v = vals[f.k];
      if(v === null || v === undefined) continue;
      if(zoneKey(f, v) === wantKey) out.push(metricName(f));
    }
    return out;
  }
  function buildMent(V, vals){
    if(V.key === 'idle') return MENT_IDLE;
    var list = METRICS[state.mode];
    var weak = namesOf(list, 'weak', vals), mid = namesOf(list, 'mid', vals), good = namesOf(list, 'good', vals);
    var hitTxt = weak.join(' · ');
    var tail = ' 같은 자리·시간대에 따라 다를 수 있으니 한 번 더 확인해 보시고, 창가나 야외에서 통화 품질을 비교해 보세요. Wi-Fi·네트워크도 함께 확인하시고, 특정 장소에서만 반복되면 통신사 고객센터에 실내 중계기·기지국 점검을 문의해 보시길 권해드려요. 단말기 이상 확정은 아니니 비교 측정 후 판단해 주세요.';
    if(V.key === 'ok'){
      if(mid.length){
        var allTxt = good.concat(mid).join(' · ');
        var lParts = [];
        if(good.length) lParts.push(good.join(' · ') + ' 항목은 양호 범위');
        lParts.push(mid.join(' · ') + ' 항목은 보통 범위');
        var sParts = [];
        if(good.length) sParts.push(good.join('·') + ' 양호 범위');
        sParts.push(mid.join('·') + ' 보통 범위');
        return {
          l: '입력하신 ' + allTxt + ' 항목 중 ' + lParts.join(', ') + '로 보여요. 약전계에 해당하는 항목은 없어요. 1회 측정 수치로 단정하긴 어렵지만 현재 위치는 신호 상태가 나쁘지 않은 편이에요. 통화 품질 문제가 이어진다면' + tail,
          s: sParts.join(' · ') + ' (약전계 해당 없음). 1회로 단정 말고 한 번 더 확인 · 창가·야외 비교 · Wi-Fi 점검 후, 특정 장소만 반복되면 통신사에 실내 중계기·기지국 점검 문의.'
        };
      }
      return {
        l: '입력하신 ' + good.join(' · ') + ' 항목 모두 양호 범위로 보여요. 1회 측정 수치로 단정하긴 어렵지만 현재 위치는 신호 상태가 양호한 편이에요. 통화 품질 문제가 이어진다면' + tail,
        s: '입력한 수치 모두 양호 범위예요. 1회 수치로 단정은 어렵고, 통화 문제가 이어지면 한 번 더 확인하고 창가·야외 비교, Wi-Fi·설정 확인을 권해요.'
      };
    }
    var rest = [];
    if(mid.length) rest.push(mid.join(' · ') + ' 항목은 보통 범위');
    if(good.length) rest.push(good.join(' · ') + ' 항목은 양호 범위');
    /* v27100 — 약전계 항목만 있을 때(rest 빈 배열) '해당로' 조사 오류 수정 */
    var head = '입력하신 수치 중 ' + hitTxt + ' 항목이 약전계에 '
      + (rest.length ? ('해당하고, ' + rest.join(', ') + '로 보여요.') : '해당하는 것으로 보여요.')
      + (V.key === 'susp' ? ' 여러 항목이 함께 약하게 측정돼 신호 환경이 약한 편으로 보여요.' : '');
    var sBits = [hitTxt + ' 약전계 해당'];
    if(mid.length) sBits.push(mid.join('·') + ' 보통 범위');
    if(good.length) sBits.push(good.join('·') + ' 양호 범위');
    return {
      l: head + ' 1회 측정 수치로 단정하긴 어렵지만' + tail,
      s: sBits.join(' · ') + '. 1회로 단정 말고 한 번 더 확인 · 창가·야외 비교 · Wi-Fi 점검 후, 특정 장소만 반복되면 통신사에 실내 중계기·기지국 점검 문의.'
    };
  }
  var cur = { key: 'idle', hits: 0, filled: 0, mentL: MENT_IDLE.l, mentS: MENT_IDLE.s };

  /* v2.6.3 — 3구간 막대 좌표: 구간 폭 합(100%) 안에서 현재 값의 위치(%) */
  function zonePos(f, v){
    var z = f.zones, key = zoneKey(f, v), acc = 0, i, zc = null;
    for(i = 0; i < z.length; i++){
      if(z[i].key === key){ zc = z[i]; break; }
      acc += z[i].w;
    }
    if(!zc) return 0;
    var p = clamp((v - zc.lo) / (zc.hi - zc.lo), 0, 1);
    return acc + zc.w * p;
  }
  function dirHtml(f){
    var out = '<span class="rf-dir" aria-hidden="true"><i>\u2190</i> ';
    for(var i = 0; i < f.zones.length; i++){
      if(i) out += ' <em>|</em> ';
      out += '<span class="dz ' + f.zones[i].key + '">' + f.zones[i].name + '</span>';
    }
    return out + ' <i>\u2192</i></span>';
  }
  function zoneAria(f){
    var parts = [];
    for(var i = 0; i < f.zones.length; i++) parts.push(f.zones[i].name + ' ' + f.zones[i].rng);
    return f.label + '(' + f.ko + ') 구간: ' + parts.join(' · ');
  }

  function renderBars(vals, V){
    var list = METRICS[state.mode], html = '', i, j, k;
    for(i = 0; i < list.length; i++){
      var f = list[i], v = vals[f.k], has = (v !== null && v !== undefined);
      var key = has ? zoneKey(f, v) : '';
      var pos = has ? zonePos(f, v) : 0;
      var vtxt = has ? (fmtNum(v) + (f.unit ? ' ' + f.unit : '')) : '—';
      var zs = '';
      for(j = 0; j < f.zones.length; j++){
        var z = f.zones[j];
        zs += '<span class="rz ' + z.key + (has && key === z.key ? ' on' : '') + '" style="width:' + z.w + '%">'
            + '<b>' + z.name + '</b> <em>' + z.rng + '</em></span>';
      }
      var aria = zoneAria(f) + ' · ' + (has ? ('현재 값 ' + fmtNum(v) + (f.unit ? ' ' + f.unit : '') + ' (' + ZONE_LABEL[key] + ')') : '입력 전');
      html += '<div class="rf-brow">'
        + '<div class="rf-bl"><b>' + f.label + ' <em class="rf-pl">(' + f.ko + ')</em></b>' + dirHtml(f) + '</div>'
        + '<div class="rf-zbar' + (has ? '' : ' off') + '" role="img" aria-label="' + aria + '" title="' + aria + '"><div class="rf-zs">' + zs + '</div>'
        + (has ? '<i class="rf-zmk ' + key + '" style="left:' + pos.toFixed(1) + '%"></i>' : '') + '</div>'
        + '<div class="rf-br"><span class="v num">' + vtxt + '</span><span class="st ' + (has ? key : 'none') + '">' + (has ? ZONE_LABEL[key] : '입력 전') + '</span></div>'
        + '</div>';
    }
    barsEl.innerHTML = html;

    /* 미니창 타일 (LTE 4칸 / 3G 2칸) — 3구간 미니 막대 + 현재 값 점 */
    var th = '';
    tilesEl.className = 'rf-tiles' + (state.mode === '3g' ? ' two' : '');
    for(i = 0; i < list.length; i++){
      var g = list[i], gv = vals[g.k], gh = (gv !== null && gv !== undefined);
      var gkey = gh ? zoneKey(g, gv) : 'none';
      var gpos = gh ? clamp(zonePos(g, gv), 6, 94) : 0;
      var mzs = '';
      for(k = 0; k < g.zones.length; k++){
        mzs += '<i class="mz ' + g.zones[k].key + (gh && gkey === g.zones[k].key ? ' on' : '') + '" style="width:' + g.zones[k].w + '%"></i>';
      }
      th += '<div class="rf-tile ' + gkey + '">'
        + '<span class="tl">' + g.label + '<em>' + g.ko + '</em></span>'
        + '<span class="tv">' + (gh ? fmtNum(gv) : '—') + (g.unit ? '<em>' + g.unit + '</em>' : '') + '</span>'
        + '<span class="ts">' + (gh ? ZONE_LABEL[gkey] : '입력 전') + '</span>'
        + '<div class="mini-track">' + mzs + (gh ? '<b class="rf-tmk ' + gkey + '" style="left:' + gpos.toFixed(1) + '%"></b>' : '') + '</div>'
        + '</div>';
    }
    tilesEl.innerHTML = th;
  }

  function renderVerdict(){
    var vals = readAll();
    var V = verdictOf(vals);
    var M = buildMent(V, vals);
    cur = V; cur.mentL = M.l; cur.mentS = M.s;
    var list = METRICS[state.mode];
    var names = list.map(function(f){ return f.label; });
    var namesL = names.join(' · '), namesS = names.join('·');
    var h, subL, subS;

    if(V.key === 'idle'){
      h = '수치 입력 대기';
      subL = '디버그 수치를 넣으면 약전계 기준에 해당하는 수를 세어 참고 판정을 보여 드립니다. 단일 수치로 단정하지 마세요.';
      subS = '수치를 넣으면 참고 판정이 나옵니다';
    } else if(V.key === 'ok'){
      h = '망 환경 정상 범위';
      subL = namesL + ' 중 <b>0개</b>가 약전계 기준에 해당합니다 — 설정·요금제·단말 함께 확인. 단일 수치로 단정하지 마세요.';
      subS = '<b>0개</b> 해당 — 설정·요금제·단말 함께 확인';
    } else if(V.key === 'warn'){
      h = '일부 수치 <span class="acc">주의</span>';
      subL = namesL + ' 중 <b>' + V.hits + '개</b>가 약전계 기준에 해당합니다. 단일 수치로 단정하지 마세요.';
      subS = namesS + ' 중 <b>' + V.hits + '개</b> 해당 · 단일 수치로 단정 금지';
    } else {
      h = '지역(약전계) 환경 <span class="acc">의심</span>';
      subL = namesL + ' 중 <b>' + V.hits + '개</b>가 약전계 기준에 해당합니다. 단일 수치로 단정하지 마세요.';
      subS = namesS + ' 중 <b>' + V.hits + '개</b> 해당 · 단일 수치로 단정 금지';
    }
    vTitle.innerHTML = h;
    vSubL.innerHTML = subL;
    vSubS.innerHTML = subS;
    mentL.textContent = M.l;
    mentS.textContent = M.s;
    renderBars(vals, V);
  }

  /* 입력 → 실시간 재계산 */
  page.addEventListener('input', function(e){
    var t = e.target;
    if(t && t.getAttribute && t.getAttribute('data-rfk')){
      renderVerdict();
    }
  });

  /* 망 구분 LTE/5G ↔ 3G */
  var modeBtns = Array.prototype.slice.call(page.querySelectorAll('.rf-seg2 button'));
  function setMode(m){
    if(m !== '3g') m = 'lte';
    state.mode = m;
    modeBtns.forEach(function(b){
      var on = b.getAttribute('data-rfmode') === m;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if(fieldsLte) fieldsLte.hidden = (m !== 'lte');
    if(fields3g) fields3g.hidden = (m !== '3g');
    renderVerdict();
  }
  modeBtns.forEach(function(b){ b.addEventListener('click', function(){ setMode(b.getAttribute('data-rfmode')); }); });

  /* 통신사 · 장소 칩 — 기본 선택 없음 · 누른 칩만 선택 · 다시 누르면 해제 (v2.6.2) */
  Array.prototype.forEach.call(page.querySelectorAll('.rf-chip'), function(b){
    b.addEventListener('click', function(){
      var kind = b.getAttribute('data-rfchip'), val = b.getAttribute('data-val');
      state[kind] = (state[kind] === val) ? '' : val;
      Array.prototype.forEach.call(page.querySelectorAll('.rf-chip[data-rfchip="' + kind + '"]'), function(o){
        var on = o.getAttribute('data-val') === state[kind];
        o.classList.toggle('on', on);
        o.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  });

  /* 고객 안내용 멘트 복사 */
  if(copyBtn){
    copyBtn.addEventListener('click', function(){
      copyText(cur.mentL || MENT_IDLE.l, '고객 안내용 멘트를 복사했습니다');
      copyBtn.classList.add('done');
      setTimeout(function(){ copyBtn.classList.remove('done'); }, 1200);
    });
  }

  /* ══════════ 4 키스트링 (공개 갤럭시 현장 점검 코드 모음) ══════════
     · 공개 진단용 코드만 수록 — 사내 비공개 코드 0건 · 공장초기화 등 데이터 삭제 위험 코드 0건
     · 1탭 복사 · 분류 칩(전체 / 통화·신호 / HW·점검 / 버전·로그) · 검색 */
  var KCAT = { signal: '통화·신호', hw: 'HW·점검', ver: '버전·로그' };
  var KEYS = [
    { code: '*#0011#', cat: 'signal', name: '디버그 스크린', desc: 'RSRP · RSRQ · SINR · BLER · PCI · Band · RPLMN 확인', note: '확인 전용 · 설정 변경 없음' },
    { code: '*#0*#', cat: 'hw', name: 'HW 자가진단 메뉴', desc: '터치 · 스피커 · 수화기 · 마이크 · 센서 · 진동 · 화면 점검', note: '확인 전용 · 설정 변경 없음' },
    { code: '*#06#', cat: 'hw', name: 'IMEI · 일련번호', desc: 'IMEI · 일련번호(S/N) 확인', note: '확인 전용 · 설정 변경 없음' },
    { code: '*#1234#', cat: 'ver', name: '소프트웨어 버전 확인', desc: 'AP / CP / CSC 버전 확인', note: '확인 전용 · 설정 변경 없음' },
    { code: '*#12580*369#', cat: 'ver', name: 'SW / HW · 제조 정보', desc: 'SW / HW 버전 · 제조일 · RF Cal 확인', note: '확인 전용 · 설정 변경 없음' },
    { code: '*#9900#', cat: 'ver', name: 'SysDump', desc: '로그 추출 / 덤프 메뉴', warn: '무분별한 설정 변경 주의' },
    { code: '*#2663#', cat: 'ver', name: 'TSP / 터치 펌웨어', desc: 'TSP · 터치 펌웨어 버전 확인', warn: '임의 업데이트 주의' }
  ];
  var KSVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.8"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>';
  var kGrid = $('rfKGrid'), kEmpty = $('rfKEmpty'), kCount = $('rfKCount');
  var kQ = $('rfKQ'), kClear = $('rfKClear');
  var kChips = Array.prototype.slice.call(page.querySelectorAll('.rf-kchip'));
  var kState = { cat: 'all', q: '' };

  function renderKeys(){
    if(!kGrid) return;
    var q = String(kState.q || '').trim().toLowerCase();
    var html = '', n = 0, i;
    for(i = 0; i < KEYS.length; i++){
      var k = KEYS[i];
      if(kState.cat !== 'all' && k.cat !== kState.cat) continue;
      if(q && (k.code + ' ' + k.name + ' ' + k.desc + ' ' + (k.warn || k.note || '')).toLowerCase().indexOf(q) < 0) continue;
      n++;
      html += '<article class="rf-kcard" data-cat="' + k.cat + '">'
        + '<div class="rf-ktop">'
        + '<code class="rf-kcode">' + esc(k.code) + '</code>'
        + '<span class="rf-kcat">' + esc(KCAT[k.cat]) + '</span>'
        + '<button class="rf-kcopy" type="button" data-kcode="' + esc(k.code) + '" aria-label="' + esc(k.code) + ' 복사">' + KSVG + '복사</button>'
        + '</div>'
        + '<div class="rf-kname">' + esc(k.name) + '</div>'
        + '<p class="rf-kdesc">' + esc(k.desc) + '</p>'
        + (k.warn ? '<p class="rf-kwarn"><em>주의</em>' + esc(k.warn) + '</p>' : '<p class="rf-kok">' + esc(k.note || '확인 전용') + '</p>')
        + '</article>';
    }
    kGrid.innerHTML = html;
    kGrid.classList.toggle('empty', n === 0);
    if(kEmpty) kEmpty.hidden = (n !== 0);
    if(kCount) kCount.innerHTML = (q || kState.cat !== 'all')
      ? ('검색 결과 <b>' + n + '</b>개<em> / ' + KEYS.length + '개</em>')
      : ('전체 <b>' + KEYS.length + '</b>개');
  }

  if(kGrid) kGrid.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.rf-kcopy') : null;
    if(!b) return;
    var code = b.getAttribute('data-kcode') || '';
    copyText(code, code + ' 복사했습니다');
    b.classList.add('done');
    setTimeout(function(){ b.classList.remove('done'); }, 1200);
  });

  kChips.forEach(function(b){
    b.addEventListener('click', function(){
      kState.cat = b.getAttribute('data-rfkcat') || 'all';
      kChips.forEach(function(o){
        var on = o.getAttribute('data-rfkcat') === kState.cat;
        o.classList.toggle('on', on);
        o.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderKeys();
    });
  });

  if(kQ) kQ.addEventListener('input', function(){
    kState.q = kQ.value || '';
    if(kClear) kClear.hidden = (String(kState.q).trim() === '');
    renderKeys();
  });
  if(kClear) kClear.addEventListener('click', function(){
    if(kQ){ kQ.value = ''; try{ kQ.focus(); }catch(e){} }
    kState.q = ''; kClear.hidden = true;
    renderKeys();
  });

  /* ══════════ 첫 진입 · 탭 전환 시 ══════════ */
  window.__rfBoot = function(){
    if(sub === 'keys') renderKeys();
  };

  renderVerdict();
  renderKeys();
})();
