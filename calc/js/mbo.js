/* ══════════════ 8페이지 · 개인 MBO (v100 — MBO 관리 시트.xlsx 수식) ══════════════
   · SNPS       : 점수 = (9~10점 - 0~6점) / 총건 x 100, 총점 = 엔지니어25 + 서비스25 + 재구매50
   · 재서비스   : 목표 이하(재서비스 0건 추가 가정) — 필요 건수는 총건에 더할 건수
   · 신속수리율 : 목표 이상(성공 건수를 더해 올림) · 총건은 일반 + 단품 합계
   · 입력값과 목표치는 이 브라우저(localStorage.sangrokMbo.v1)에만 저장됩니다. */
(function(){
  'use strict';
  /* MBO-CALC:START */
  /* v169 — SNPS 가중치(25·25·50)는 공개 파일에 두지 않고 서버 보호 자료(SecureData.snps)에서 받아
     이 객체를 채웁니다. 값이 오기 전에는 0 이라 SNPS 칸이 「초대코드 인증 후 표시됩니다」로 남습니다. */
  var MBO_W = { eng: 0, svc: 0, rep: 0 };
  function mbNum(v){ var n = parseFloat(v); return isFinite(n) ? n : 0; }
  /* 엑셀 예상 점수 칸처럼 소수 둘째 자리로 맞춘 값으로 계산합니다(필요 건수가 204로 나오는 기준) */
  function mbR2(v){ return Math.round((v + 1e-9) * 100) / 100; }
  function mbScore(n910, n78, n06){
    var a = mbNum(n910), b = mbNum(n78), c = mbNum(n06);
    var t = a + b + c;
    if(t === 0) return 0;
    return ((a - c) * 100) / t;
  }
  function mbScore2(n910, n78, n06){ return mbR2(mbScore(n910, n78, n06)); }
  function mbSnpsTotal(o){
    return mbScore2(o.eng.n910, o.eng.n78, o.eng.n06) * MBO_W.eng
         + mbScore2(o.svc.n910, o.svc.n78, o.svc.n06) * MBO_W.svc
         + mbScore2(o.rep.n910, o.rep.n78, o.rep.n06) * MBO_W.rep;
  }
  function mbItemAt(it, k){ return mbScore2(mbNum(it.n910) + k, it.n78, it.n06); }
  function mbSnpsAt(o, k){
    return mbItemAt(o.eng, k) * MBO_W.eng + mbItemAt(o.svc, k) * MBO_W.svc + mbItemAt(o.rep, k) * MBO_W.rep;
  }
  /* 목표 점수 이상이 되는 '세 항목 공통 9~10점 추가 건수' 최소 k (도달 불가면 null)
     10만 건을 넘어가면 실제로 쓸 수 없는 값이라 '도달 불가'로 봅니다(목표 100% 방어). */
  function mbSnpsNeed(o, target){
    var EPS = 1e-9, MAXK = 100000;
    target = mbNum(target);
    if(target > 100) target = 100;
    if(mbSnpsAt(o, 0) >= target - EPS) return 0;
    var hi = 1, guard = 0;
    while(mbSnpsAt(o, hi) < target - EPS){
      hi *= 2;
      if(hi > MAXK || ++guard > 42) return null;
    }
    var lo = 0;
    while(lo + 1 < hi){
      var mid = Math.floor((lo + hi) / 2);
      if(mbSnpsAt(o, mid) >= target - EPS) hi = mid; else lo = mid;
    }
    return hi;
  }
  /* 재서비스 — 목표 이하 */
  function mbRejPct(total, re){
    var t = mbNum(total), r = mbNum(re);
    return t === 0 ? 0 : (r / t) * 100;
  }
  function mbRejNeed(target, total, re){
    var tg = mbNum(target), t = mbNum(total), r = mbNum(re);
    if(tg <= 0) return r > 0 ? null : 0;
    var k = Math.ceil(r / (tg / 100) - t - 1e-9);
    return k > 0 ? k : 0;
  }
  function mbRejExp(target, total, re){
    var k = mbRejNeed(target, total, re);
    return k === null ? null : mbRejPct(mbNum(total) + k, re);
  }
  /* 신속수리율 — 목표 이상 (목표 100% 방어 포함) */
  function mbQuickPct(total, ok){
    var t = mbNum(total), o = mbNum(ok);
    return t === 0 ? 0 : (o / t) * 100;
  }
  function mbQuickNeed(target, total, ok){
    var tg = mbNum(target), t = mbNum(total), o = mbNum(ok);
    if(tg >= 100) return o >= t ? 0 : null;
    if(tg <= 0) return 0;
    var k = Math.ceil(((tg / 100) * t - o) / (1 - tg / 100) - 1e-9);
    return k > 0 ? k : 0;
  }
  function mbQuickExp(target, total, ok){
    var k = mbQuickNeed(target, total, ok);
    return k === null ? null : mbQuickPct(mbNum(total) + k, mbNum(ok) + k);
  }
  /* MBO-CALC:END */

  var KEY = 'sangrokMbo.v1';
  /* v177 — 목표치 기본값(SNPS·재서비스·신속수리·단품·전체)도 공개 파일에 두지 않습니다.
     서버 보호 자료(SecureData.snps.mbo.targets)에서 받아 이 객체를 채웁니다.
     값이 오기 전에는 0 이고, 화면은 「초대코드 인증 후 표시됩니다」로 남습니다. */
  var DEF = { tSnps: 0, tRej: 0, tGen: 0, tSgl: 0, tAll: 0 };
  var TGT_READY = false;
  var COUNT_KEYS = ['eng.n910','eng.n78','eng.n06','svc.n910','svc.n78','svc.n06',
                    'rep.n910','rep.n78','rep.n06','rej.total','rej.re','gen.total','gen.ok','sgl.total','sgl.ok'];
  var TGT_KEYS = ['tSnps','tRej','tGen','tSgl','tAll'];

  var page = document.getElementById('page-mbo');
  if(!page) return;
  var elSaved = document.getElementById('mboSaved');
  var saveTimer = null;
  var st = {};

  function blank(){
    var o = {};
    COUNT_KEYS.forEach(function(k){ o[k] = 0; });
    TGT_KEYS.forEach(function(k){ o[k] = DEF[k]; });
    return o;
  }
  function readStore(){
    var o = blank();
    try{
      var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if(raw && typeof raw === 'object'){
        Object.keys(o).forEach(function(k){
          var v = parseFloat(raw[k]);
          if(raw[k] !== undefined && raw[k] !== null && isFinite(v)) o[k] = v;
        });
      }
    }catch(e){}
    return o;
  }
  function writeStore(){
    try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){}
    if(!elSaved) return;
    elSaved.textContent = '저장됨 · 이 브라우저에만';
    if(saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function(){ elSaved.textContent = '이 브라우저에 자동 저장'; }, 1400);
  }
  function fillInputs(){
    [].forEach.call(page.querySelectorAll('[data-mb]'), function(inp){
      inp.value = String(st[inp.getAttribute('data-mb')] || 0);
    });
    [].forEach.call(page.querySelectorAll('[data-tgt]'), function(inp){
      var k = inp.getAttribute('data-tgt');
      /* v177 — 목표치 기본값을 서버에서 받기 전에는 빈 칸으로 둡니다(0 이 아니라) */
      inp.value = TGT_READY ? String(st[k]) : '';
      inp.placeholder = TGT_READY ? '' : '인증 후';
      inp.disabled = !TGT_READY;
    });
  }

  function n2(v){ return (v === null || !isFinite(v)) ? '-' : v.toFixed(2); }
  function nInt(v){ return (v === null || !isFinite(v)) ? '-' : Math.round(v).toLocaleString('ko-KR'); }
  function put(id, txt){ var el = document.getElementById(id); if(el) el.textContent = txt; }
  function paint(id, ok, has){ var el = document.getElementById(id); if(!el) return; el.classList.toggle('ok', !!ok); el.classList.toggle('warn', !!has && !ok); }
  function warnBox(id, on){ var el = document.getElementById(id); if(el) el.classList.toggle('warn', !!on); }
  function needTxt(k){ return k === null ? '-' : (k > 0 ? '+'+nInt(k)+'건' : '0건'); }

  /* v177 — 목표치(서버 보호 자료)가 오기 전 화면: 숫자는 비우고 안내만 남깁니다 */
  function holdNumbers(){
    var ids = ['mbScEng','mbScSvc','mbScRep','mbSnpsTotal','mbNeedEng','mbNeedSvc','mbNeedRep',
               'mbExpEng','mbExpSvc','mbExpRep','mbExpTotal','mbRejNow','mbRejNeed','mbRejExp',
               'mbGenNow','mbGenNeed','mbGenExp','mbSglNow','mbSglNeed','mbSglExp',
               'mbAllNow','mbAllNeed','mbAllExp'];
    for(var i = 0; i < ids.length; i++) put(ids[i], '-');
    put('mbSnpsGoal', '초대코드 인증 후 표시됩니다.');
    var goal = document.getElementById('mbSnpsGoal');
    if(goal) goal.classList.remove('ok');
    ['mbSnpsLine','mbRejNowBox','mbGenNowBox','mbSglNowBox','mbAllNowBox'].forEach(function(id){
      var el = document.getElementById(id);
      if(el){ el.classList.remove('ok'); el.classList.remove('warn'); }
    });
  }

  function render(){
    if(!TGT_READY){ holdNumbers(); return; }
    var o = {
      eng: { n910: st['eng.n910'], n78: st['eng.n78'], n06: st['eng.n06'] },
      svc: { n910: st['svc.n910'], n78: st['svc.n78'], n06: st['svc.n06'] },
      rep: { n910: st['rep.n910'], n78: st['rep.n78'], n06: st['rep.n06'] }
    };
    var hasSnps = (mbNum(o.eng.n910)+mbNum(o.eng.n78)+mbNum(o.eng.n06)) > 0;
    var wReady = (mbNum(MBO_W.eng) + mbNum(MBO_W.svc) + mbNum(MBO_W.rep)) > 0;   /* v169 */
    var se = mbScore(o.eng.n910, o.eng.n78, o.eng.n06);
    var ss = mbScore(o.svc.n910, o.svc.n78, o.svc.n06);
    var sr = mbScore(o.rep.n910, o.rep.n78, o.rep.n06);
    put('mbScEng', n2(se)); put('mbScSvc', n2(ss)); put('mbScRep', n2(sr));
    var tot = wReady ? mbSnpsTotal(o) : null;
    put('mbSnpsTotal', wReady ? n2(tot) : '-');
    paint('mbSnpsLine', wReady && tot >= mbNum(st.tSnps) - 1e-9, hasSnps && wReady);
    var k = wReady ? mbSnpsNeed(o, st.tSnps) : null;
    if(!wReady){
      put('mbNeedEng','-'); put('mbNeedSvc','-'); put('mbNeedRep','-');
      put('mbExpEng','-'); put('mbExpSvc','-'); put('mbExpRep','-'); put('mbExpTotal','-');
      put('mbSnpsGoal', '초대코드 인증 후 표시됩니다.');
    } else if(!hasSnps){
      put('mbNeedEng','-'); put('mbNeedSvc','-'); put('mbNeedRep','-');
      put('mbExpEng','-'); put('mbExpSvc','-'); put('mbExpRep','-'); put('mbExpTotal','-');
      put('mbSnpsGoal', '응답 건수를 넣으면 필요한 9~10점 건수를 계산합니다.');
    } else if(k === null){
      put('mbNeedEng','-'); put('mbNeedSvc','-'); put('mbNeedRep','-');
      put('mbExpEng','-'); put('mbExpSvc','-'); put('mbExpRep','-'); put('mbExpTotal','-');
      put('mbSnpsGoal', '이 조건에서는 목표에 도달할 수 없습니다.');
    } else {
      put('mbNeedEng', needTxt(k)); put('mbNeedSvc', needTxt(k)); put('mbNeedRep', needTxt(k));
      put('mbExpEng', n2(mbItemAt(o.eng, k)));
      put('mbExpSvc', n2(mbItemAt(o.svc, k)));
      put('mbExpRep', n2(mbItemAt(o.rep, k)));
      var expTot = mbSnpsAt(o, k);
      put('mbExpTotal', n2(expTot) + '점');
      put('mbSnpsGoal', k === 0
        ? '이미 목표 ' + n2(mbNum(st.tSnps)) + '점 달성 — 세 항목에 더 넣지 않아도 됩니다.'
        : '세 항목 9~10점을 각 +' + nInt(k) + '건 더 넣으면 목표 ' + n2(mbNum(st.tSnps)) + '점에 닿습니다.');
    }

    var rNow = mbRejPct(st['rej.total'], st['rej.re']);
    var rNeed = mbRejNeed(st.tRej, st['rej.total'], st['rej.re']);
    put('mbRejNow', n2(rNow)+'%');
    put('mbRejNeed', needTxt(rNeed));
    put('mbRejExp', rNeed === null ? '-' : n2(mbRejExp(st.tRej, st['rej.total'], st['rej.re']))+'%');
    warnBox('mbRejNowBox', mbNum(st['rej.total']) > 0 && rNow > mbNum(st.tRej) + 1e-9);

    var gNow = mbQuickPct(st['gen.total'], st['gen.ok']);
    var gNeed = mbQuickNeed(st.tGen, st['gen.total'], st['gen.ok']);
    put('mbGenNow', n2(gNow)+'%');
    put('mbGenNeed', needTxt(gNeed));
    put('mbGenExp', gNeed === null ? '-' : n2(mbQuickExp(st.tGen, st['gen.total'], st['gen.ok']))+'%');
    warnBox('mbGenNowBox', mbNum(st['gen.total']) > 0 && gNow < mbNum(st.tGen) - 1e-9);

    var sNow = mbQuickPct(st['sgl.total'], st['sgl.ok']);
    var sNeed = mbQuickNeed(st.tSgl, st['sgl.total'], st['sgl.ok']);
    put('mbSglNow', n2(sNow)+'%');
    put('mbSglNeed', needTxt(sNeed));
    put('mbSglExp', sNeed === null ? '-' : n2(mbQuickExp(st.tSgl, st['sgl.total'], st['sgl.ok']))+'%');
    warnBox('mbSglNowBox', mbNum(st['sgl.total']) > 0 && sNow < mbNum(st.tSgl) - 1e-9);

    var aTot = mbNum(st['gen.total']) + mbNum(st['sgl.total']);
    var aOk  = mbNum(st['gen.ok']) + mbNum(st['sgl.ok']);
    var aNow = mbQuickPct(aTot, aOk);
    var aNeed = (gNeed === null || sNeed === null) ? null : (gNeed + sNeed);
    var aExp = aNeed === null ? null : mbQuickPct(aTot + aNeed, aOk + aNeed);
    var allT = document.getElementById('mbAllTotal');
    var allO = document.getElementById('mbAllOk');
    if(allT) allT.value = String(aTot);
    if(allO) allO.value = String(aOk);
    put('mbAllNow', n2(aNow)+'%');
    put('mbAllNeed', needTxt(aNeed));
    put('mbAllExp', aExp === null ? '-' : n2(aExp)+'%');
    warnBox('mbAllNowBox', aTot > 0 && aNow < mbNum(st.tAll) - 1e-9);
  }

  /* 입력 */
  page.addEventListener('input', function(e){
    var el = e.target;
    if(!el || !el.getAttribute) return;
    var mk = el.getAttribute('data-mb');
    if(mk){
      var raw = String(el.value).replace(/[^\d]/g, '');
      if(raw.length > 6) raw = raw.slice(0, 6);
      if(raw !== el.value) el.value = raw;
      st[mk] = raw === '' ? 0 : parseInt(raw, 10);
      render(); writeStore();
      return;
    }
    var tk = el.getAttribute('data-tgt');
    if(tk){
      var v = parseFloat(String(el.value).replace(',', '.'));
      if(!isFinite(v)) v = DEF[tk];
      if(v < 0) v = 0;
      if(v > 100) v = 100;
      st[tk] = v;
      render(); writeStore();
    }
  });
  page.addEventListener('blur', function(e){
    var el = e.target;
    if(!el || !el.getAttribute) return;
    var mk = el.getAttribute('data-mb');
    if(mk){ if(String(el.value) === ''){ el.value = '0'; st[mk] = 0; render(); writeStore(); } return; }
    var tk = el.getAttribute('data-tgt');
    if(tk){
      var v = parseFloat(String(el.value).replace(',', '.'));
      st[tk] = isFinite(v) ? v : DEF[tk];
      el.value = String(st[tk]);
      render(); writeStore();
    }
  }, true);

  var btnC = document.getElementById('mbResetCounts');
  if(btnC) btnC.addEventListener('click', function(){
    if(!window.confirm('입력한 건수를 모두 0으로 초기화할까요?\n목표치는 그대로 둡니다.')) return;
    COUNT_KEYS.forEach(function(k){ st[k] = 0; });
    fillInputs(); render(); writeStore();
  });
  var btnT = document.getElementById('mbResetTargets');
  if(btnT) btnT.addEventListener('click', function(){
    if(!window.confirm('목표치를 기본값(SNPS ' + n2(DEF.tSnps) + ' · 재서비스 ' + n2(DEF.tRej) + '% · 신속수리율 ' + n2(DEF.tGen) + '%)으로 돌릴까요?')) return;
    TGT_KEYS.forEach(function(k){ st[k] = DEF[k]; });
    fillInputs(); render(); writeStore();
  });

  /* v169 — SNPS 가중치는 서버 보호 자료(SecureData.snps)에서 받아 채웁니다.
     이 화면 스크립트가 로더보다 먼저 실행되므로, 로더가 준비될 때까지 잠깐 기다렸다가 붙습니다. */
  function applyWeights(d){
    var s = d && d.snps;
    if(!s) return false;
    var m = (s.mbo && s.mbo.w) ? s.mbo.w : null;
    var eng = m ? m.eng : (s.w ? s.w.eng : null);
    var svc = m ? m.svc : (s.w ? s.w.rec : null);
    var rep = m ? m.rep : (s.w ? s.w.rep : null);
    eng = Number(eng); svc = Number(svc); rep = Number(rep);
    if(!isFinite(eng) || !isFinite(svc) || !isFinite(rep)) return false;
    if(!(eng > 0) || !(svc > 0) || !(rep > 0)) return false;
    MBO_W.eng = eng; MBO_W.svc = svc; MBO_W.rep = rep;
    applyTargets(s);
    render();
    return true;
  }

  /* v177 — MBO 목표치 기본값도 서버 보호 자료에서 받습니다.
     이 기기에 이미 저장된 목표치가 있으면 그것을 존중하고, 비어 있는 칸만 서버 기본값으로 채웁니다. */
  function applyTargets(s){
    var t = (s && s.mbo && s.mbo.targets) ? s.mbo.targets : null;
    if(!t) return false;
    var map = { tSnps: t.snps, tRej: t.rej, tGen: t.gen, tSgl: t.sgl, tAll: t.all };
    var any = false;
    for(var k in map){
      if(!Object.prototype.hasOwnProperty.call(map, k)) continue;
      var v = parseFloat(map[k]);
      if(!isFinite(v)) continue;
      DEF[k] = v;
      if(!(mbNum(st[k]) > 0)){ st[k] = v; any = true; }
    }
    TGT_READY = true;
    fillInputs();
    return any || true;
  }
  function applyWeightsSilent(d){
    var s0 = d && d.snps;
    if(!s0) return false;
    var m = (s0.mbo && s0.mbo.w) ? s0.mbo.w : null;
    var eng = Number(m ? m.eng : (s0.w ? s0.w.eng : NaN));
    var svc = Number(m ? m.svc : (s0.w ? s0.w.rec : NaN));
    var rep = Number(m ? m.rep : (s0.w ? s0.w.rep : NaN));
    if(eng > 0 && svc > 0 && rep > 0){ MBO_W.eng = eng; MBO_W.svc = svc; MBO_W.rep = rep; }
    var t = (s0.mbo && s0.mbo.targets) ? s0.mbo.targets : null;
    if(t){
      var map = { tSnps: t.snps, tRej: t.rej, tGen: t.gen, tSgl: t.sgl, tAll: t.all };
      for(var k in map){
        if(!Object.prototype.hasOwnProperty.call(map, k)) continue;
        var v = parseFloat(map[k]);
        if(isFinite(v)) DEF[k] = v;
      }
      TGT_READY = true;
    }
    return true;
  }

  var mbBound = false;
  function bindSecure(tries){
    if(mbBound) return;
    if(window.SecureData && window.SecureData.onData){
      mbBound = true;
      applyWeights(window.SecureData.data);
      window.SecureData.onData(function(d){ if(!applyWeights(d)) render(); });
      return;
    }
    if((tries || 0) < 120) setTimeout(function(){ bindSecure((tries || 0) + 1); }, 50);
  }

  /* v169 · v177 — 이 기기에 받아 둔 보호 자료가 있으면 목표치·가중치를 먼저 채운 뒤 첫 화면을 그립니다 */
  try{ if(window.SecureData && window.SecureData.data){ applyWeightsSilent(window.SecureData.data); } }catch(e){}
  st = readStore();
  fillInputs();
  render();
  bindSecure(0);
})();

