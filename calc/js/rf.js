/* ══════════════ 10 송수신 · 송수화 판별기 (v2.6.3 · v26300) ══════════════
   · v2.6.3: 수치별 약전계 막대를 3구간(약함·보통·양호) 범위 + 행별 방향 화살표 + 현재 값 마커로 직관화
     (RSRP/RSRQ/SINR/RSCP/ECIO 는 ← 약함 | 보통 | 양호 →, BLER 은 ← 양호 | 보통 | 약함 →)
     · 도로명 띄어쓰기 자동 붙여쓰기 재검색 — 첫 검색 0건이면 "로/길 + 번길" 사이 공백을 붙여 1회 재검색
       (예: 화정천동로 5안길 6 → 화정천동로5안길 6)
   · v2.6.2: 통신사·장소 칩 기본값 비움(누른 칩만 선택 · 다시 누르면 해제) · RPLMN 힌트 ·
     수치 라벨 한글 뜻 병기 · 기준 충족/밖 → 약전계 해당/양호 범위 · 판정별 동적 고객 안내 멘트
   · 1 수치 판별 : STEP 1 위치 검색 & 메모(Leaflet + Stadia Alidade Smooth → 실패 시 OSM 타일 폴백)
       · 검색은 [검색] 버튼(또는 입력칸 Enter)을 누를 때만 OSM Nominatim 호출(1초에 1번 제한 · 0건이면 붙여쓰기 1회 재검색)
       · [내 위치] 는 브라우저 위치 권한 · 거부/실패 시 안내 문구
       · 디버그 스크린 값(*#0011# (전화 앱) 또는 사내 진단툴 '송수화묵음 진단') → STEP 2 참고 판정(확답 금지)
       · [+ 이 위치·수치 기록] → localStorage 'st_rf_logs_v1' · 동일 PCI·Band 이전 기록 수 · 목록·삭제 · JSON 백업
   · 2 증상 가이드 / 3 주파수 · 주의사항 : 정적 안내 카드 · 표
   · 서버로 보내는 기록 0건(지도 · 주소 검색만 사용자가 누를 때 외부 타일/주소 서버에 요청) · 100% 이 기기 저장 */
(function(){
  'use strict';
  var page = document.getElementById('page-rf');
  if(!page) return;

  var LOG_KEY = 'st_rf_logs_v1';
  var NOMI = 'https://nominatim.openstreetmap.org/';
  var LEAF_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
  var LEAF_JS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';

  function $(id){ return document.getElementById(id); }
  function isDark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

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

  /* ── 서브탭 (1 수치 판별 / 2 증상 가이드 / 3 주파수 · 주의사항) ── */
  var segs = Array.prototype.slice.call(page.querySelectorAll('.rf-seg'));
  var panes = { judge: $('rfPane-judge'), guide: $('rfPane-guide'), freq: $('rfPane-freq') };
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
    if(name === 'judge' && map){ setTimeout(function(){ try{ map.invalidateSize(); }catch(e){} }, 60); }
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
    var head = '입력하신 수치 중 ' + hitTxt + ' 항목이 약전계에 해당' + (rest.length ? '하고, ' + rest.join(', ') : '') + '로 보여요.'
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
    updateRecNote();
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

  /* 함께 확인할 것 체크 */
  Array.prototype.forEach.call(page.querySelectorAll('.rf-ck'), function(b){
    b.addEventListener('click', function(){
      var on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', on ? 'true' : 'false');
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

  /* ══════════ STEP 1 · 위치 검색 & 메모 ══════════ */
  var qInput = $('rfQ'), goBtn = $('rfGo'), hereBtn = $('rfHere'), msgEl = $('rfMsg');
  var addrEl = $('rfAddr'), addr2El = $('rfAddr2'), placeEl = $('rfPlace'), memoEl = $('rfMemo');
  var mapBox = $('rfMapBox'), mapEl = $('locMap'), mapPh = $('rfMapPh');
  var attrFull = $('rfAttrFull'), attrMini = $('rfAttrMini');

  function setMsg(text, ok){
    if(!msgEl) return;
    if(!text){ msgEl.hidden = true; msgEl.textContent = ''; return; }
    msgEl.hidden = false;
    msgEl.textContent = text;
    msgEl.classList.toggle('ok', !!ok);
  }

  function shortProv(s){
    s = String(s || '');
    if(/^경기도$/.test(s)) return '경기';
    if(/^강원도$/.test(s)) return '강원';
    if(/^충청북도$/.test(s)) return '충북';
    if(/^충청남도$/.test(s)) return '충남';
    if(/^전라북도$/.test(s)) return '전북';
    if(/^전라남도$/.test(s)) return '전남';
    if(/^경상북도$/.test(s)) return '경북';
    if(/^경상남도$/.test(s)) return '경남';
    return s;
  }
  var dongOf = function(a){ return a.quarter || a.suburb || a.neighbourhood || a.village || a.hamlet || a.town || ''; };

  function makeGeo(item){
    var a = item.address || {};
    var prov = shortProv(a.province || '');
    var city = a.city || a.municipality || a.town || '';
    var dist = a.borough || a.city_district || a.county || a.district || '';
    var road = a.road || '';
    var num = a.house_number || '';
    var parts = [prov, city, dist, road, num].filter(Boolean);
    var line = parts.join(' ');
    if(!line) line = String(item.display_name || item.name || '').split(',').slice(0, 2).join(' ').trim();
    return {
      addr: line || '주소 없음',
      dong: dongOf(a),
      post: a.postcode || '',
      name: item.name || '',
      lat: Number(item.lat), lng: Number(item.lon)
    };
  }

  function applyGeo(g){
    if(!g || !isFinite(g.lat) || !isFinite(g.lng)) return;
    state.geo = g;
    addrEl.textContent = g.addr;
    addrEl.title = g.addr;
    if(g.name && g.name !== g.addr && g.name.indexOf(g.addr) < 0){
      placeEl.textContent = g.name; placeEl.hidden = false; placeEl.title = g.name;
    } else { placeEl.hidden = true; placeEl.textContent = ''; }
    var bits = [];
    if(g.dong) bits.push(g.dong);
    if(g.post) bits.push(g.post);
    addr2El.textContent = (bits.length ? bits.join(' ') + ' · ' : '') + g.lat.toFixed(4) + ', ' + g.lng.toFixed(4);
    addr2El.title = addr2El.textContent;
    updateRecNote();
    showMap(g.lat, g.lng);
  }

  /* ── Leaflet + 지도 타일 (Stadia Alidade Smooth / Smooth Dark → 실패 시 OSM 폴백) ── */
  var leafP = null;
  function loadLeaflet(){
    if(window.L && window.L.map && leafCssReady) return Promise.resolve(true);
    if(leafP) return leafP;
    leafP = new Promise(function(res){
      var done = false, cssOk = false, jsOk = false;
      function finish(){ if(done || !cssOk || !jsOk) return; done = true; res(!!(window.L && window.L.map)); }
      var link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = LEAF_CSS;
      /* Leaflet 은 만들 때 컨테이너 크기를 재므로 CSS 가 먼저 적용된 뒤에 지도를 만듭니다 */
      link.onload = function(){ leafCssReady = true; cssOk = true; finish(); };
      link.onerror = function(){ cssOk = true; finish(); };
      document.head.appendChild(link);
      var s = document.createElement('script');
      s.src = LEAF_JS; s.async = true;
      s.onload = function(){ jsOk = true; finish(); };
      s.onerror = function(){ if(!done){ done = true; leafP = null; res(false); } };
      document.head.appendChild(s);
    });
    return leafP;
  }
  var leafCssReady = false;

  var map = null, tileLayer = null, pinHalo = null, pinDot = null, tileKind = '';

  function stadiaFirstHost(){
    var h = location.hostname;
    return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
  }
  function tileSpec(kind){
    var dark = isDark();
    if(kind === 'stadia'){
      return {
        kind: 'stadia',
        url: dark ? 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png'
                  : 'https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png',
        sub: 'abcd', full: '© Stadia Maps · © OpenStreetMap', mini: '© Stadia·OSM'
      };
    }
    return { kind: 'osm', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', sub: '', full: '© OpenStreetMap', mini: '© OSM' };
  }
  function setAttr(spec){
    if(attrFull) attrFull.textContent = spec.full;
    if(attrMini) attrMini.textContent = spec.mini;
  }
  function addTiles(kind){
    if(!map || !window.L) return;
    if(tileLayer){ try{ map.removeLayer(tileLayer); }catch(e){} tileLayer = null; }
    var spec = tileSpec(kind);
    tileKind = spec.kind;
    var opt = { maxZoom: 20, attribution: '' };
    if(spec.sub) opt.subdomains = spec.sub;
    tileLayer = L.tileLayer(spec.url, opt);
    var fell = false;
    tileLayer.on('tileerror', function(){
      /* Stadia 무료 타일은 등록 도메인(localhost 등)이 아니면 401 → OSM 으로 자동 폴백 */
      if(fell || spec.kind !== 'stadia') return;
      fell = true;
      addTiles('osm');
    });
    tileLayer.addTo(map);
    setAttr(spec);
  }
  var currentStadiaTheme = '';
  function addTilesThemed(){
    var first = !map._rfTheme;
    if(first){
      var kind = stadiaFirstHost() ? 'stadia' : 'osm';
      map._rfTheme = isDark() ? 'dark' : 'light';
      currentStadiaTheme = map._rfTheme;
      addTiles(kind);
    } else if(currentStadiaTheme !== (isDark() ? 'dark' : 'light')){
      currentStadiaTheme = isDark() ? 'dark' : 'light';
      if(tileKind === 'stadia') addTiles('stadia'); else addTiles('osm');
    }
  }

  function showMap(lat, lng){
    if(mapBox) mapBox.classList.add('hasmap');
    var mini = window.innerWidth <= 479;
    var zoom = mini ? 16.9 : 16.65;
    loadLeaflet().then(function(ok){
      if(!ok){
        if(mapPh) mapPh.textContent = '지도를 불러오지 못했어요 — 주소·좌표만 표시합니다';
        setMsg('지도 도구를 불러오지 못했어요. 주소와 좌표는 위에 그대로 표시됩니다.');
        return;
      }
      if(!map){
        map = L.map(mapEl, {
          zoomControl: false, attributionControl: false,
          dragging: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false,
          keyboard: false, touchZoom: false, fadeAnimation: false, zoomAnimation: false,
          zoomSnap: 0.05, inertia: false
        });
        map.setView([lat, lng], zoom, { animate: false });
        addTilesThemed();
        pinHalo = L.circleMarker([lat, lng], { radius: mini ? 11 : 13, stroke: false, fillColor: '#C9503F', fillOpacity: .17, interactive: false }).addTo(map);
        pinDot = L.circleMarker([lat, lng], { radius: mini ? 5 : 5.6, color: '#FFFFFF', weight: 2.4, fillColor: '#C9503F', fillOpacity: 1, interactive: false }).addTo(map);
        setTimeout(function(){ try{ map.invalidateSize(); }catch(e){} }, 60);
      } else {
        map.setView([lat, lng], zoom, { animate: false });
        if(pinHalo) pinHalo.setLatLng([lat, lng]);
        if(pinDot) pinDot.setLatLng([lat, lng]);
        setTimeout(function(){ try{ map.invalidateSize(); }catch(e){} }, 40);
      }
    });
  }

  /* 테마 변경 감지 → 다크 타일 교체 */
  if(window.MutationObserver){
    try{
      new MutationObserver(function(){
        if(map && tileKind === 'stadia' && currentStadiaTheme !== (isDark() ? 'dark' : 'light')){
          currentStadiaTheme = isDark() ? 'dark' : 'light';
          addTiles('stadia');
        }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }catch(e){}
  }
  window.addEventListener('resize', function(){
    if(map){ try{ map.invalidateSize(); }catch(e){} }
  });

  /* ── 주소 검색 (OSM Nominatim · 버튼/Enter 를 눌렀을 때만 호출) ──
     v2.6.3 — 한국 도로명 주소는 "로/길" 과 "5안길·5번길" 사이에 띄어쓰기가 들어가면 Nominatim 이 0건을 주는 경우가 많다.
     (화정천동로 5안길 6 → 0건 · 화정천동로5안길 6 → 1건)
     첫 검색이 0건이면 그 자리에만 공백을 붙인 검색어로 1회 자동 재검색한다(초당 1회 예절 준수). */
  var lastSearchAt = 0, searching = false, Q_GAP = 1200;
  function setBusy(b){
    searching = b;
    if(goBtn){ goBtn.disabled = b; goBtn.textContent = b ? '찾는 중' : '검색'; }
  }
  function tidyQuery(q){ return String(q || '').replace(/\s+/g, ' ').trim(); }
  function gluedQuery(q){
    var t = tidyQuery(q);
    var n = t.replace(/(로|길)\s+(\d+(?:안|번|가|나|다)?길)/g, '$1$2');
    return n !== t ? n : '';
  }
  function nomiFetch(url){
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var to = null;
    var opt = { headers: { 'Accept': 'application/json' } };
    if(ctl){ opt.signal = ctl.signal; to = setTimeout(function(){ try{ ctl.abort(); }catch(e){} }, 9000); }
    return fetch(url, opt).then(function(r){
      if(to) clearTimeout(to);
      if(!r.ok){
        var err = new Error('http' + r.status); err.status = r.status; throw err;
      }
      return r.json();
    }, function(e){ if(to) clearTimeout(to); throw e; });
  }
  function searchUrl(q){
    return NOMI + 'search?format=jsonv2&limit=1&addressdetails=1&accept-language=ko&q=' + encodeURIComponent(q);
  }
  function doSearch(){
    if(searching) return;
    var q = tidyQuery(qInput.value || '');
    if(!q){ setMsg('주소나 동 이름을 입력해 주세요 — 예: 초지동 00아파트'); try{ qInput.focus(); }catch(e){} return; }
    var now = Date.now();
    if(now - lastSearchAt < Q_GAP){ setMsg('검색은 1초에 한 번만 — 잠시 후 다시 눌러 주세요'); return; }
    lastSearchAt = now;
    setBusy(true);
    setMsg('주소를 찾는 중…', true);
    var EMPTY_MSG = '검색 결과가 없어요 — "도로명 + 번지" 또는 "동 이름"으로 다시 검색해 보세요';

    function attempt(query, isRetry){
      return nomiFetch(searchUrl(query)).then(function(list){
        if(Array.isArray(list) && list.length){
          applyGeo(makeGeo(list[0]));
          if(isRetry){
            try{ qInput.value = query; }catch(e){}
            setMsg('도로명 띄어쓰기를 붙여 다시 찾았습니다 · 주소를 찾았습니다(지도 핀과 좌표는 참고용입니다)', true);
          } else {
            setMsg('주소를 찾았습니다 · 지도 핀과 좌표는 참고용입니다', true);
          }
          return;
        }
        if(isRetry){ setMsg(EMPTY_MSG); return; }
        var g = gluedQuery(query);
        if(!g){ setMsg(EMPTY_MSG); return; }
        /* Nominatim 예절(초당 1회) — 앞 요청에서 1.2초를 채운 뒤 붙여쓰기 검색어로 1회 재검색 */
        var wait = Math.max(0, Q_GAP - (Date.now() - lastSearchAt));
        setMsg('띄어쓰기 차이로 결과가 없어 붙여쓰기로 다시 찾는 중…', true);
        return new Promise(function(res){ setTimeout(res, wait); }).then(function(){
          lastSearchAt = Date.now();
          return attempt(g, true);
        });
      });
    }

    attempt(q, false).catch(function(e){
      if(e && e.name === 'AbortError'){ setMsg('검색 시간이 길어졌어요 — 다시 한 번 눌러 주세요'); return; }
      if(e && e.status === 429){ setMsg('검색 요청이 잦았어요 — 잠시(1초) 후 다시 검색해 주세요'); return; }
      if(e && e.status){ setMsg('검색 서버가 응답하지 않아요 — 잠시 후 다시 시도해 주세요'); return; }
      setMsg('인터넷에 연결되어 있지 않아 검색할 수 없어요 — 연결 후 다시 시도해 주세요');
    }).then(function(){ setBusy(false); });
  }
  if(goBtn) goBtn.addEventListener('click', doSearch);
  if(qInput) qInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); doSearch(); }
  });

  /* ── 내 위치 (브라우저 Geolocation · 거부 시 안내) ── */
  if(hereBtn) hereBtn.addEventListener('click', function(){
    if(!navigator.geolocation){ setMsg('이 브라우저에서는 위치를 사용할 수 없어요 — 주소를 직접 검색해 주세요'); return; }
    hereBtn.disabled = true;
    setMsg('현재 위치를 확인하는 중…', true);
    navigator.geolocation.getCurrentPosition(function(pos){
      var lat = pos.coords.latitude, lng = pos.coords.longitude;
      /* v2.6.1 — PC(사무실 데스크톱)는 GPS 가 없어 Geolocation 이 통신사 IP 위치(오차 수 km · 딴 지역)를
         돌려줄 수 있습니다. 오차가 500m 를 넘으면 지도에 찍은 직후 그 사실을 분명히 경고합니다. */
      var acc = Number(pos && pos.coords ? pos.coords.accuracy : NaN);
      var ipMsg = (isFinite(acc) && acc > 500) ? ('PC는 GPS가 없어 IP 위치(오차 약 ' + (acc / 1000).toFixed(1) + 'km)로 잡힐 수 있어요 — 정확한 위치는 주소 검색을 이용해 주세요') : '';
      var url = NOMI + 'reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=ko&lat=' + lat.toFixed(6) + '&lon=' + lng.toFixed(6);
      setMsg('현재 위치의 주소를 확인하는 중…', true);
      nomiFetch(url).then(function(item){
        var g = makeGeo(item || {});
        g.lat = lat; g.lng = lng;
        applyGeo(g);
        if(ipMsg){ setMsg(ipMsg); } else { setMsg('내 위치를 잡았습니다 · 주소·좌표는 참고용입니다', true); }
      }).catch(function(){
        applyGeo({ addr: '내 위치', dong: '', post: '', name: '', lat: lat, lng: lng });
        if(ipMsg){ setMsg(ipMsg); } else { setMsg('내 위치를 잡았습니다 · 주소는 확인하지 못해 좌표만 표시합니다', true); }
      }).then(function(){ hereBtn.disabled = false; });
    }, function(err){
      hereBtn.disabled = false;
      if(err && err.code === 1){
        setMsg('위치 권한이 꺼져 있어요 — 주소창의 위치 아이콘에서 허용하거나 주소를 직접 검색해 주세요');
      } else if(err && err.code === 2){
        setMsg('현재 위치를 잡지 못했어요 — 잠시 후 다시 누르거나 주소를 직접 검색해 주세요');
      } else {
        setMsg('현재 위치를 확인하지 못했어요 — 잠시 후 다시 눌러 주세요');
      }
    }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 60000 });
  });

  /* ══════════ 기록 (localStorage 'st_rf_logs_v1') ══════════ */
  var logsBtn = $('rfLogsBtn'), logsPanel = $('rfLogs'), logsN = $('rfLogsN'), logsMeta = $('rfLogsMeta');
  var logListEl = $('rfLogList'), logsMsgEl = $('rfLogsMsg'), logsFile = $('rfLogsFile');
  var recBtn = $('rfRecBtn'), recNote = $('rfRecNote'), recN = $('rfRecN');
  var logs = [];
  function loadLogs(){
    try{
      var a = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
      logs = Array.isArray(a) ? a.filter(function(x){ return x && typeof x === 'object'; }) : [];
    }catch(e){ logs = []; }
  }
  function saveLogs(){
    try{ localStorage.setItem(LOG_KEY, JSON.stringify(logs)); }catch(e){}
  }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function stampOf(d){
    d = d ? new Date(d) : new Date();
    if(isNaN(d.getTime())) d = new Date();
    return pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function verdictLabel(key){ return key === 'ok' ? '정상 범위' : (key === 'warn' ? '일부 주의' : (key === 'susp' ? '지역 의심' : '입력 전')); }
  function verdictCls(key){ return key === 'ok' ? 'ok' : (key === 'warn' ? 'warn' : (key === 'susp' ? 'susp' : 'warn')); }

  function updateRecNote(){
    var vals = readAll();
    var pci = vals.pci, band = vals.band;
    var n = 0;
    if(pci && band){
      for(var i = 0; i < logs.length; i++){
        var L = logs[i];
        /* 방금 기록한 바로 그 건은 '이전 기록'에서 뺍니다 */
        if(L && String(L.id || '') === String(state.lastRecId || '')) continue;
        if(L && String(L.pci || '') === pci && String(L.band || '') === band) n++;
      }
      if(recNote){ recNote.hidden = false; }
      if(recN) recN.textContent = String(n);
    } else if(recNote){ recNote.hidden = true; }
    if(logsN) logsN.textContent = String(logs.length);
    if(logsMeta) logsMeta.textContent = logs.length ? ('이 기기에만 저장 · 최신순 ' + logs.length + '건') : '이 기기에만 저장 · 기록 없음';
  }

  function logValuesText(L){
    if(!L || !L.vals) return '';
    var keys = L.mode === '3g' ? [['rscp','RSCP'], ['ecio','ECIO'], ['psc','PSC'], ['dlch','DLCH']]
                               : [['rsrp','RSRP'], ['rsrq','RSRQ'], ['sinr','SINR'], ['bler','BLER']];
    var out = [];
    for(var i = 0; i < keys.length; i++){
      var v = L.vals[keys[i][0]];
      if(v !== undefined && v !== null && v !== '') out.push(keys[i][1] + ' ' + v);
    }
    if(L.pci) out.push('PCI ' + L.pci);
    if(L.band) out.push('Band ' + L.band);
    if(L.psc) out.push('PSC ' + L.psc);
    if(L.dlch) out.push('DLCH ' + L.dlch);
    return out.join(' · ');
  }

  function renderLogs(){
    if(!logListEl) return;
    logListEl.innerHTML = '';
    if(!logs.length){
      var li0 = document.createElement('li');
      li0.className = 'rf-logempty';
      li0.textContent = '아직 기록이 없습니다 — 위치·수치를 넣고 [+ 이 위치·수치 기록]을 눌러 주세요.';
      logListEl.appendChild(li0);
    } else {
      for(var i = 0; i < logs.length; i++){
        var L = logs[i];
        var li = document.createElement('li');
        li.className = 'rf-logitem'; li.setAttribute('data-id', String(L.id || ''));

        var main = document.createElement('div'); main.className = 'rf-logi-main';
        var l1 = document.createElement('div'); l1.className = 'rf-logi-l1';
        var b = document.createElement('b');
        b.textContent = (L.addr || '위치 미입력') + (L.name && L.addr && L.name !== L.addr ? ' · ' + L.name : '');
        b.title = b.textContent;
        var tm = document.createElement('time'); tm.textContent = stampOf(L.ts);
        l1.appendChild(b); l1.appendChild(tm);

        var l2 = document.createElement('div'); l2.className = 'rf-logi-l2';
        var bits = [];
        if(L.memo) bits.push(L.memo);
        bits.push(L.mode === '3g' ? '3G' : 'LTE/5G');
        if(L.carrier) bits.push(L.carrier);
        if(L.place) bits.push(L.place);
        var vt = logValuesText(L);
        if(vt) bits.push(vt);
        l2.textContent = bits.join(' · ');
        l2.title = l2.textContent;
        main.appendChild(l1); main.appendChild(l2);

        var vb = document.createElement('span');
        vb.className = 'rf-logi-v ' + verdictCls(L.verdict);
        vb.textContent = verdictLabel(L.verdict);

        var del = document.createElement('button');
        del.type = 'button'; del.className = 'rf-logdel'; del.setAttribute('data-del', String(L.id || ''));
        del.textContent = '삭제';

        li.appendChild(main); li.appendChild(vb); li.appendChild(del);
        logListEl.appendChild(li);
      }
    }
    updateRecNote();
  }

  function logsMsg(text, isErr){
    if(!logsMsgEl) return;
    if(!text){ logsMsgEl.hidden = true; logsMsgEl.textContent = ''; return; }
    logsMsgEl.hidden = false; logsMsgEl.textContent = text;
    logsMsgEl.classList.toggle('err', !!isErr);
  }

  function toggleLogs(open){
    if(!logsPanel || !logsBtn) return;
    var want = (open === undefined) ? logsPanel.hidden : !!open;
    logsPanel.hidden = !want;
    logsBtn.setAttribute('aria-expanded', want ? 'true' : 'false');
    if(want){ renderLogs(); }
  }
  if(logsBtn) logsBtn.addEventListener('click', function(){ toggleLogs(); });
  if($('rfLogsClose')) $('rfLogsClose').addEventListener('click', function(){ toggleLogs(false); });

  if(recBtn) recBtn.addEventListener('click', function(){
    var vals = readAll();
    var list = METRICS[state.mode], i, hasVal = false;
    var stored = {}, anyVal = false;
    for(i = 0; i < list.length; i++){
      var v = vals[list[i].k];
      if(v !== null && v !== undefined){ hasVal = true; stored[list[i].k] = fmtNum(v); }
    }
    if(state.mode === 'lte'){ if(vals.pci) stored.pci = vals.pci; if(vals.band) stored.band = vals.band; }
    else { if(vals.psc) stored.psc = vals.psc; if(vals.dlch) stored.dlch = vals.dlch; }
    anyVal = hasVal || !!(stored.pci || stored.band || stored.psc || stored.dlch);
    if(!state.geo && !anyVal){
      setMsg('위치를 검색하거나 수치를 입력한 뒤 기록해 주세요');
      return;
    }
    var V = verdictOf(vals);
    var rec = {
      id: 'rf' + Date.now() + Math.floor(Math.random() * 900 + 100),
      ts: new Date().toISOString(),
      addr: state.geo ? state.geo.addr : '',
      name: state.geo ? state.geo.name : '',
      dong: state.geo ? state.geo.dong : '',
      lat: state.geo ? Math.round(state.geo.lat * 1e6) / 1e6 : null,
      lng: state.geo ? Math.round(state.geo.lng * 1e6) / 1e6 : null,
      memo: String(memoEl.value || '').trim(),
      mode: state.mode,
      carrier: state.carrier || '',
      place: state.place || '',
      vals: stored,
      pci: state.mode === 'lte' ? (stored.pci || '') : '',
      band: state.mode === 'lte' ? (stored.band || '') : '',
      hits: V.hits,
      verdict: V.key === 'idle' ? 'warn' : V.key
    };
    logs.unshift(rec);
    state.lastRecId = rec.id;
    if(logs.length > 500) logs = logs.slice(0, 500);
    saveLogs();
    renderLogs();
    setMsg('', false);
    var same = 0;
    if(rec.pci && rec.band){
      for(var j = 1; j < logs.length; j++){ if(String(logs[j].pci || '') === rec.pci && String(logs[j].band || '') === rec.band) same++; }
    }
    toast('기록했습니다 (총 ' + logs.length + '건)' + (rec.pci && rec.band ? ' · 동일 PCI·Band 이전 ' + same + '건' : ''));
    if(logsPanel && !logsPanel.hidden) renderLogs();
  });

  if(logListEl) logListEl.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-del]') : null;
    if(!t) return;
    var id = t.getAttribute('data-del');
    for(var i = 0; i < logs.length; i++){
      if(String(logs[i].id) === id){ logs.splice(i, 1); break; }
    }
    saveLogs(); renderLogs(); logsMsg('기록 1건을 삭제했습니다');
  });

  /* JSON 내보내기 (주간 취합용) */
  if($('rfLogsExp')) $('rfLogsExp').addEventListener('click', function(){
    if(!logs.length){ logsMsg('내보낼 기록이 없습니다 — 먼저 [+ 이 위치·수치 기록]을 눌러 주세요', true); return; }
    var data = { app: 'ddokddok-sucheop-rf', ver: 'v26300', exportedAt: new Date().toISOString(), logs: logs };
    var blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var d = new Date();
    var a = document.createElement('a');
    a.href = url;
    a.download = 'rf-logs-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function(){ try{ URL.revokeObjectURL(url); }catch(e){} }, 1500);
    logsMsg('JSON 파일로 내보냈습니다 (' + logs.length + '건)');
  });

  /* JSON 불러오기 — 같은 id(없으면 ts+주소)는 건너뛰고 더합니다 */
  if($('rfLogsImp') && logsFile){
    $('rfLogsImp').addEventListener('click', function(){ try{ logsFile.click(); }catch(e){} });
    logsFile.addEventListener('change', function(){
      var f = logsFile.files && logsFile.files[0];
      if(!f) return;
      var rd = new FileReader();
      rd.onload = function(){
        var add = 0, skip = 0, err = '';
        try{
          var parsed = JSON.parse(String(rd.result || ''));
          var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.logs) ? parsed.logs : null);
          if(!arr) throw new Error('format');
          var seen = {};
          for(var i = 0; i < logs.length; i++) seen[logKey(logs[i])] = 1;
          for(var j = 0; j < arr.length && j < 2000; j++){
            var L = arr[j];
            if(!L || typeof L !== 'object'){ skip++; continue; }
            var k0 = logKey(L);
            if(seen[k0]){ skip++; continue; }
            seen[k0] = 1;
            if(!L.id) L.id = 'rf' + Date.now() + Math.floor(Math.random() * 900 + 100) + j;
            if(!L.ts) L.ts = new Date().toISOString();
            logs.push(L);
            add++;
          }
          logs.sort(function(a1, b1){ return String(b1.ts || '').localeCompare(String(a1.ts || '')); });
          saveLogs(); renderLogs();
          logsMsg(add ? ('JSON에서 ' + add + '건을 불러왔습니다' + (skip ? ' (중복 ' + skip + '건 건너뜀)' : '') + ' · 총 ' + logs.length + '건')
                      : ('새로 더할 기록이 없습니다' + (skip ? ' (중복 ' + skip + '건)' : '')));
        }catch(e){ err = 'JSON 파일을 읽지 못했어요 — 이 탭에서 내보낸 백업 파일인지 확인해 주세요'; }
        if(err) logsMsg(err, true);
        try{ logsFile.value = ''; }catch(e){}
      };
      rd.onerror = function(){ logsMsg('파일을 읽지 못했어요 — 다시 골라 주세요', true); try{ logsFile.value = ''; }catch(e){} };
      rd.readAsText(f);
    });
  }
  function logKey(L){
    if(L && L.id) return 'id:' + L.id;
    return 't:' + String(L && L.ts || '') + '|' + String(L && L.addr || '') + '|' + String(L && L.memo || '');
  }

  /* ══════════ 첫 진입 · 탭 전환 시 ══════════ */
  window.__rfBoot = function(){
    if(logsPanel && !logsPanel.hidden) renderLogs();
    if(map){ setTimeout(function(){ try{ map.invalidateSize(); }catch(e){} }, 60); }
  };

  loadLogs();
  renderVerdict();
  renderLogs();
  updateRecNote();
})();
