
/* ══════════════════ 05 유용한 정보 · 현장 즉답 도구 2종 (v2214) ══════════════════
   ⚡ 초고속 충전(25W·45W) 판별기 · 🌐 모델코드 · 해외판 · 통신사 1초 판별
   · 05 탭 위쪽 [⚡ 충전 판별] [🌐 모델코드] 로 엽니다(다른 창과 같이 Esc · 바깥 누르기로 닫힘).
   · 판별은 화면 안에서만 계산합니다 — 서버로 보내는 값이 없습니다.
   · 기종·충전 규격은 data/model-specs.json(124종) 과 data/repair-prices.json 을 그대로 씁니다.
     표에 없는 기종·코드는 추측해서 채우지 않고 비워 둡니다.
   · 충전기·케이블 값은 현장에서 쓰는 대표 4~5종만 코드 안 표로 둡니다(자료 파일을 늘리지 않음). */
(function(){
  'use strict';

  var elOpenC = document.getElementById('kqCharge');
  var elOpenM = document.getElementById('kqModel');
  var elOpenW = document.getElementById('kqWater');
  var boxC = document.getElementById('kqCM');
  var boxM = document.getElementById('kqMM');
  var boxW = document.getElementById('kqWM');
  if(!elOpenC || !elOpenM || !elOpenW || !boxC || !boxM || !boxW) return;

  /* ══════════ 공통 ══════════ */
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function toast(msg){
    var el = document.getElementById('toast');
    if(!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__kqToast);
    window.__kqToast = setTimeout(function(){ el.classList.remove('show'); }, 2000);
  }
  function copyText(text, btn){
    var done = function(){
      toast('복사됨');
      if(!btn) return;
      /* 창(.mk)이 토스트보다 위에 있어 버튼 글씨로도 알려 줍니다 */
      if(!btn.dataset.label) btn.dataset.label = btn.textContent;
      btn.classList.add('on');
      btn.textContent = '✓ 복사됨';
      clearTimeout(btn.__t);
      btn.__t = setTimeout(function(){
        btn.classList.remove('on');
        btn.textContent = btn.dataset.label;
      }, 1200);
    };
    var fallback = function(){
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;top:-999px;left:0;opacity:0';
      document.body.appendChild(t); t.select();
      try{ document.execCommand('copy'); }catch(e){}
      document.body.removeChild(t);
      done();
    };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  var opened = null;   /* 지금 열린 창 */
  function openBox(box, opener){
    if(opened && opened !== box) closeBox(opened);
    opened = box;
    box.hidden = false;
    if(opener) opener.setAttribute('aria-expanded', 'true');
    /* v2291 — 지금 보이는 탭 안의 칩부터 포커스를 줍니다(숨긴 탭의 칸으로 가지 않게) */
    var first = box.querySelector('.mk-box .vk-pane:not([hidden]) [data-kq-chg], .mk-box .vk-pane:not([hidden]) [data-vf-preset], .mc-in input, .mk-x');
    if(first && first.focus){ try{ first.focus(); }catch(e){} }
  }
  function closeBox(box){
    box.hidden = true;
    if(opened === box) opened = null;
    [elOpenC, elOpenM, elOpenW].forEach(function(b){ if(b) b.setAttribute('aria-expanded', 'false'); });
    var back = (box === boxC) ? elOpenC : (box === boxM ? elOpenM : elOpenW);
    if(back && back.focus){ try{ back.focus(); }catch(e){} }
  }
  elOpenC.addEventListener('click', function(){ openBox(boxC, elOpenC); });
  elOpenM.addEventListener('click', function(){ openBox(boxM, elOpenM); });
  elOpenW.addEventListener('click', function(){ openBox(boxW, elOpenW); });
  [boxC, boxM, boxW].forEach(function(box){
    box.addEventListener('click', function(e){
      if(e.target === box) closeBox(box);
      var x = e.target.closest ? e.target.closest('[data-kq-close]') : null;
      if(x) closeBox(box);
      var cp = e.target.closest ? e.target.closest('[data-kq-copy]') : null;
      if(cp && !cp.disabled){
        var t = document.getElementById(cp.getAttribute('data-kq-copy'));
        if(t) copyText(t.textContent || '', cp);
      }
    });
  });
  /* 창 안에서 Esc — 다른 화면 코드가 keydown 을 capture 로 막는 경우가 있어
     window capture 로 먼저 받습니다(초대코드 화면이 떠 있을 때도 같은 방식). */
  window.addEventListener('keydown', function(e){
    if(!opened) return;
    if(e.key === 'Escape' || e.key === 'Esc'){ e.preventDefault(); closeBox(opened); }
  }, true);

  /* ══════════════════════════════════════════════════════════════
     기종 자료 — data/repair-prices.json(이름) + data/model-specs.json(충전 W·무선)
     ══════════════════════════════════════════════════════════════ */
  var DEV = [];        /* [{code,name,series,watt,wireless,year,esim}] — 단가표 순서 그대로 */
  var DEV_BY = {};     /* code → 기종 */
  var DEV_K = {};      /* 하이픈을 뺀 코드(SMS928N) → 기종 — 대조는 늘 이 키로 합니다 */
  var devState = 0;    /* 0 = 불러오는 중 · 1 = 준비됨 · -1 = 실패 */

  var QUICK = ['SM-S948N', 'SM-S938N', 'SM-S931N', 'SM-F766N', 'SM-A356N', 'SM-X736N'];
  var SER_NAME = { S:'S 시리즈', FOLD:'Z 폴드', FLIP:'Z 플립', A:'A 시리즈', TAB:'갤럭시 탭' };
  var SER_ORDER = ['S', 'FOLD', 'FLIP', 'A', 'TAB'];

  function shortName(n){
    return String(n || '').replace(/^갤럭시\s*/, '').replace(/\s*Wi-?Fi$/i, ' Wi-Fi').replace(/\s*5G$/, '').trim();
  }

  function loadDevices(){
    if(!window.SB || !SB.get){ devState = -1; renderDevChips(); return; }
    Promise.all([SB.get('repair-prices'), SB.get('model-specs')]).then(function(res){
      var list = Array.isArray(res[0]) ? res[0] : [];
      var specs = (res[1] && res[1].models) || {};
      DEV = []; DEV_BY = {}; DEV_K = {};
      list.forEach(function(m){
        var s = specs[m.model];
        if(!s || !s.watt) return;                    /* 스펙이 없으면 기종 목록에 넣지 않습니다(추측 금지) */
        var d = {
          code: m.model, name: m.name || m.model, series: m.series || '',
          watt: Number(s.watt) || 0, wireless: s.wireless !== false,
          year: s.year || 0, esim: s.esim === true
        };
        DEV.push(d); DEV_BY[d.code] = d; DEV_K[keyOf(d.code)] = d;
      });
      devState = 1;
      renderDevChips(); fillDevSel();
      fillVfDevSel();
      renderC();
      renderV();
    }).catch(function(){
      devState = -1;
      renderDevChips(); renderC();
      renderV();
    });
  }

  function renderDevChips(){
    var el = document.getElementById('kqCDev');
    if(!el) return;
    if(devState === 0){ el.innerHTML = '<span class="cg-void"><span aria-hidden="true">⏳</span><div>기종 목록을 불러오는 중…</div></span>'; return; }
    if(devState === -1){
      el.innerHTML = '<span class="cg-void"><span aria-hidden="true">ℹ️</span><div><b>기종 목록을 불러오지 못했습니다</b> — 충전기·케이블만으로 판별합니다(기기 최대 W 는 모름)</div></span>';
      return;
    }
    var list = QUICK.filter(function(c){ return DEV_BY[c]; });
    if(!list.length){ el.innerHTML = ''; return; }
    el.innerHTML = list.map(function(c){
      var d = DEV_BY[c];
      return '<button class="mk-chip" type="button" data-kq-dev="' + esc(c) + '">' +
        esc(shortName(d.name)) + ' <span class="w">' + d.watt + 'W</span></button>';
    }).join('');
  }

  function fillDevSel(){
    var sel = document.getElementById('kqCSel');
    if(!sel) return;
    var html = '<option value="">다른 기종 고르기…</option>';
    SER_ORDER.forEach(function(ser){
      var rows = DEV.filter(function(d){ return d.series === ser; });
      if(!rows.length) return;
      html += '<optgroup label="' + esc(SER_NAME[ser] || ser) + '">';
      rows.forEach(function(d){
        html += '<option value="' + esc(d.code) + '">' + esc(shortName(d.name)) + ' · ' + d.watt + 'W</option>';
      });
      html += '</optgroup>';
    });
    sel.innerHTML = html;
  }

  /* ══════════════════════════════════════════════════════════════
     ⚡ 초고속 충전 판별기
     ══════════════════════════════════════════════════════════════ */
  var CHG = {
    p45:  { key:'p45',  label:'45W PPS',    note:'EP-T4510', out:45, pps:true  },
    p25:  { key:'p25',  label:'25W PPS',    note:'EP-TA800', out:25, pps:true  },
    afc:  { key:'afc',  label:'15W AFC',    note:'구형',     out:15, pps:false },
    pd65: { key:'pd65', label:'노트북 65W', note:'PPS ✕',    out:65, pps:false },
    wl15: { key:'wl15', label:'무선 15W',   note:'',         out:15, pps:false, wireless:true }
  };
  var CAB = {
    c5: { key:'c5', label:'5A E-Marker', note:'100W', max:100 },
    cb: { key:'cb', label:'정품 번들 3A', note:'',     max:25  },
    c3: { key:'c3', label:'일반 3A',      note:'',     max:25  },
    ac: { key:'ac', label:'A → C',        note:'',     max:15  }
  };
  var stC = { dev:'', chg:'', cab:'', sym:'none' };

  function tierOf(w){
    if(w >= 45) return { head:'초고속', mid:'2.0', name:'초고속 충전 2.0' };
    if(w >= 25) return { head:'초고속', mid:'1.0', name:'초고속 충전 1.0' };
    if(w >= 15) return { head:'고속',   mid:'충전', name:'고속 충전' };
    return { head:'일반', mid:'충전', name:'일반 충전' };
  }

  function judgeC(){
    var chg = stC.chg ? CHG[stC.chg] : null;
    if(!chg || devState === 0) return { blank:true };
    if(!chg.wireless && !CAB[stC.cab]) return { blank:true };

    var d = stC.dev ? DEV_BY[stC.dev] : null;
    var devW = d ? d.watt : 0;
    var cab = chg.wireless ? null : (CAB[stC.cab] || null);
    var cbW = cab ? cab.max : 0;

    var eff = Math.min.apply(null, [chg.out].concat(devW ? [devW] : [], cbW ? [cbW] : []));
    var noPps = !chg.pps && !chg.wireless;
    var ppsCap = (devW >= 45 || !devW) ? 23 : 15;
    if(noPps) eff = Math.min(eff, ppsCap);

    var sym = stC.sym || 'none';
    if(sym === 'off') eff = Math.min(eff, 15);

    var bind = 'chg';
    if(chg.wireless && d && !d.wireless) bind = 'nowireless';
    else if(devW && eff >= devW) bind = 'dev';
    else if(sym === 'off') bind = 'off';
    else if(noPps && eff >= ppsCap) bind = 'pps';
    /* 케이블이 원인인 경우는 '케이블을 바꾸면 실제로 올라갈 때'만 — 25W 충전기에 3A 케이블이면
       충전기가 이미 25W라 케이블을 바꿔도 그대로입니다(원인은 충전기). */
    else if(cbW && cbW <= eff && chg.out > cbW && (!devW || devW > cbW)) bind = 'cab';
    else bind = 'chg';

    return {
      blank:false, d:d, devW:devW, chg:chg, cab:cab,
      eff:eff, bind:bind, sym:sym, water:(sym === 'water')
    };
  }

  function devTxt(d){ return d ? esc(shortName(d.name)) : '이 기기'; }
  function targetW(r){ return Math.min(r.devW || 45, r.chg.out || 45, 45); }
  /* 기기 최대에 맞는 PPS 충전기 이름 — 45W 미만은 25W(EP-TA800), 45W는 45W(EP-T4510), 그 위는 W 수만 */
  function ppsName(w){
    if(w >= 60) return w + 'W PPS 충전기';
    if(w >= 45) return '45W PPS 충전기(EP-T4510)';
    return '25W PPS 충전기(EP-TA800)';
  }

  function causeC(r){
    var chg = r.chg, cab = r.cab, devW = r.devW;
    if(r.water){
      return { cls:'bad', b:'원인', t:'충전 포트에 물기가 감지되면 충전이 자동으로 멈춥니다' };
    }
    if(r.bind === 'nowireless'){
      return { cls:'bad', b:'원인', t:'이 기종은 <strong>무선 충전을 지원하지 않습니다</strong>(' + devTxt(r.d) + ')' };
    }
    if(r.bind === 'dev'){
      return { cls:'ok', b:'한계', t:'이 기기의 최대 충전이 <strong>' + devW + 'W</strong> — 지금 등급이 기기 한계입니다(더 높은 충전기를 써도 그대로)' };
    }
    if(r.bind === 'off'){
      return { cls:'bad', b:'원인', t:'설정에서 <strong>고속 충전이 꺼져</strong> 있어 일반 충전으로 들어갑니다' };
    }
    if(r.bind === 'pps'){
      return { cls:'bad', b:'원인', t:'충전기에 <strong>PPS 가 없어</strong>(노트북 65W 등) 삼성 초고속 규격으로 들어가지 못합니다 — 약 <strong>' + r.eff + 'W</strong>' };
    }
    if(r.bind === 'cab'){
      if(cab && cab.key === 'ac'){
        return { cls:'bad', b:'원인', t:'<strong>A → C</strong> 케이블은 <strong>15W</strong> 까지 — C → C 5A(E-Marker) 케이블이 필요합니다' };
      }
      return { cls:'bad', b:'원인', t: (chg.out > 25 ? chg.out + 'W 충전기인데 ' : '') + '케이블이 <strong>' + esc(cab ? cab.label : '3A') + '</strong> — 45W는 <strong>5A(E-Marker)</strong> 케이블이어야 나옵니다' };
    }
    if(chg.wireless){
      return { cls:'', b:'원인', t:'무선 충전은 <strong>15W</strong> 까지 — 유선보다 느립니다' };
    }
    return { cls:'', b:'원인', t:'충전기 출력이 <strong>' + chg.out + 'W</strong> — ' + (devW ? '기기(' + devW + 'W)보다 낮습니다' : '기기 최대보다 낮습니다') };
  }

  function nextC(r){
    var chg = r.chg, cab = r.cab, devW = r.devW, tw = targetW(r);
    if(r.water) return { cls:'bad', b:'다음', t:'포트를 말린 뒤(30분 이상) 다시 연결 · 그래도 같으면 센터에서 포트 점검' };
    if(r.bind === 'nowireless') return { cls:'bad', b:'다음', t:'유선 충전기로 확인 → 그래도 안 되면 충전 포트 점검' };
    if(r.bind === 'dev') return { cls:'ok', b:'확인', t:'지금 값이 기기 최대치입니다 — 충전기·케이블을 더 높여도 표시는 그대로입니다' };
    if(r.bind === 'off') return { cls:'', b:'다음', t:'설정 → 배터리 → 충전 설정 → [고속 충전] · [초고속 충전] 켜기' };
    if(r.bind === 'pps') return { cls:'', b:'다음', t:'삼성 <strong>' + esc(ppsName(r.devW || 45)) + '</strong>로 바꾸면 ' + (tw >= 45 ? '45W 초고속 충전 2.0' : '25W 초고속 충전 1.0') + '까지 나옵니다' };
    if(r.bind === 'cab'){
      if(cab && cab.key === 'ac') return { cls:'', b:'다음', t:'C → C 5A 케이블로 바꿔 다시 연결 → 표시가 <em>‘초고속 충전’</em>으로 바뀌는지 확인' };
      return { cls:'', b:'다음', t:'5A 케이블로 바꿔 다시 연결 → 표시가 <em>‘초고속 충전 2.0’</em>으로 바뀌는지 확인' };
    }
    if(chg.wireless) return { cls:'', b:'다음', t:'빠르게 충전할 때는 유선 <strong>' + esc(ppsName(devW || 45)) + '</strong> + 5A 케이블' };
    return { cls:'', b:'다음', t:'<strong>' + esc(ppsName(devW || 45)) + '</strong>로 바꾸면 ' + (devW && devW > chg.out ? devW : tw) + 'W까지 나옵니다' };
  }

  function mentC(r){
    var tw = targetW(r);
    if(r.water) return '고객님, 충전 포트에 물기가 감지되면 충전이 자동으로 멈춥니다. 물기를 완전히 말린 뒤(30분 이상) 다시 연결해 주세요. 같은 안내가 계속 뜨면 센터에서 포트 점검이 필요합니다.';
    if(r.bind === 'nowireless') return '고객님, ' + (r.d ? shortName(r.d.name) : '이 기종') + '는 무선 충전을 지원하지 않는 기종입니다. 유선 충전기로 확인해 주세요.';
    if(r.bind === 'off') return '고객님, 설정에서 고속 충전이 꺼져 있어서 지금은 일반 충전으로 들어갑니다. 설정 → 배터리 → 충전 설정에서 고속·초고속 충전을 켜 주시면 ' + tw + 'W까지 나옵니다.';
    if(r.bind === 'dev') return '고객님, ' + (r.d ? shortName(r.d.name) : '이 기기') + '의 최대 충전은 ' + r.devW + 'W입니다. 지금 ' + r.eff + 'W로 뜨는 게 정상이고, 더 높은 충전기를 쓰셔도 기기 한계라 올라가지 않습니다.';
    if(r.bind === 'pps') return '고객님, 노트북용 65W 충전기는 삼성 초고속 규격(PPS)이 없어서 약 ' + r.eff + 'W 고속 충전으로 들어갑니다. 삼성 ' + ppsName(r.devW || 45) + '로 바꾸시면 ' + (tw >= 45 ? '45W' : '25W') + '까지 나옵니다.';
    if(r.bind === 'cab'){
      if(r.cab && r.cab.key === 'ac') return '고객님, A → C 케이블은 15W까지만 들어갑니다. C → C 5A(E-Marker) 케이블로 바꿔 주세요.';
      return '고객님, 충전기는 ' + r.chg.out + 'W가 맞는데 케이블이 3A라서 지금은 ' + r.eff + 'W로 들어가고 있습니다. 5A(E-Marker) 케이블로 바꾸시면 ' + tw + 'W 초고속 충전 2.0까지 나옵니다.';
    }
    if(r.chg.wireless) return '고객님, 무선 충전은 15W까지라 유선보다 느립니다. 급하실 때는 ' + ppsName(r.devW || 45) + '와 5A 케이블로 유선 충전을 쓰시는 게 좋습니다.';
    return '고객님, 충전기가 ' + r.chg.out + 'W라서 지금은 ' + r.eff + 'W로 들어갑니다. ' + ppsName(r.devW || 45) + '와 5A(E-Marker) 케이블을 쓰시면 ' + (r.devW && r.devW > r.chg.out ? r.devW : (r.devW || 45)) + 'W까지 나옵니다.';
  }

  function renderC(){
    if(!boxC) return;
    var I = function(id){ return document.getElementById(id); };
    [].forEach.call(boxC.querySelectorAll('[data-kq-chg]'), function(b){
      b.classList.toggle('on', b.getAttribute('data-kq-chg') === stC.chg);
    });
    [].forEach.call(boxC.querySelectorAll('[data-kq-cab]'), function(b){
      b.classList.toggle('on', b.getAttribute('data-kq-cab') === stC.cab);
    });
    [].forEach.call(boxC.querySelectorAll('[data-kq-sym]'), function(b){
      b.classList.toggle('on', b.getAttribute('data-kq-sym') === stC.sym);
    });
    [].forEach.call(boxC.querySelectorAll('[data-kq-dev]'), function(b){
      b.classList.toggle('on', b.getAttribute('data-kq-dev') === stC.dev);
    });
    var sel = I('kqCSel'); if(sel) sel.value = stC.dev || '';
    var lab = I('kqCDevLab');
    if(lab) lab.innerHTML = stC.dev && DEV_BY[stC.dev] ? '최대 <b>' + DEV_BY[stC.dev].watt + 'W</b>' : '최대 충전 —';

    var res = I('kqCRes'), ment = I('kqCMent');
    var cp = boxC.querySelector('#kqPaneDx [data-kq-copy]');
    var r = judgeC();

    if(r.blank){
      if(res){
        res.classList.add('blank');
        var msg = devState === 0 ? '기종 목록을 불러오는 중입니다…' : '기종 · 충전기 · 케이블을 고르면 지금 뜨는 등급과 원인이 나옵니다';
        res.innerHTML = '<div class="cg-void"><span aria-hidden="true">👆</span><div><b>고르면 바로 나옵니다</b> — ' + msg + '</div></div>';
      }
      if(ment) ment.textContent = '기종 · 충전기 · 케이블을 고르면 안내 멘트가 나옵니다.';
      if(cp) cp.disabled = true;
      return;
    }

    if(res){
      res.classList.remove('blank');
      var t = r.water ? { head:'충전', mid:'중단', name:'충전 중단' } : tierOf(r.eff);
      var lim = '';
      if(r.water) lim = '<span class="cg-lim hot">물기 감지</span>';
      else if(r.bind === 'nowireless') lim = '<span class="cg-lim hot">무선 미지원</span>';
      else if(r.devW) lim = '<span class="cg-lim ' + (r.eff >= r.devW ? 'good' : 'hot') + '">기기 최대 ' + r.devW + 'W · 지금 ' + r.eff + 'W</span>';
      else lim = '<span class="cg-lim">기기 최대 모름 · 지금 ' + r.eff + 'W</span>';

      var c1 = causeC(r), c2 = nextC(r);
      var extra = '';
      if(r.sym === 'p80') extra = '<div class="cg-row"><b>참고</b><div>배터리가 <strong>80%를 넘으면</strong> 충전 속도가 줄어드는 게 정상입니다</div></div>';
      if(r.sym === 'heat') extra = '<div class="cg-row"><b>참고</b><div><strong>발열</strong> 때 속도를 낮추는 건 정상입니다 — 케이스를 벗기고 서늘한 곳에서 충전</div></div>';

      res.innerHTML =
        '<div class="cg-k">지금 뜨는 등급' + lim + '</div>' +
        '<div class="cg-v">' + t.head + ' <b>' + t.mid + '</b><u>' + (r.water ? '—' : r.eff + 'W') + '</u>' +
          '<span class="tier">' + (r.water ? '포트 건조 필요' : t.name) + '</span></div>' +
        '<div class="cg-row ' + c1.cls + '"><b>' + c1.b + '</b><div>' + c1.t + '</div></div>' +
        '<div class="cg-row ' + c2.cls + '"><b>' + c2.b + '</b><div>' + c2.t + '</div></div>' +
        extra;
    }
    if(ment) ment.textContent = mentC(r);
    if(cp) cp.disabled = false;
  }

  boxC.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-kq-dev],[data-kq-chg],[data-kq-cab],[data-kq-sym]') : null;
    if(!b) return;
    var dev = b.getAttribute('data-kq-dev');
    if(dev != null){ stC.dev = (stC.dev === dev) ? '' : dev; renderC(); return; }
    var chg = b.getAttribute('data-kq-chg');
    if(chg != null){ stC.chg = (stC.chg === chg) ? '' : chg; renderC(); return; }
    var cab = b.getAttribute('data-kq-cab');
    if(cab != null){ stC.cab = (stC.cab === cab) ? '' : cab; renderC(); return; }
    var sym = b.getAttribute('data-kq-sym');
    if(sym != null){ stC.sym = sym; renderC(); return; }
  });
  var selC = document.getElementById('kqCSel');
  if(selC) selC.addEventListener('change', function(){ stC.dev = selC.value || ''; renderC(); });

  /* ══════════════════════════════════════════════════════════════
     v2291 · 상단 2탭 — ⚡ 증상 진단(위 기존 코드 그대로) / 🔌 V·A 출력 판정
     · 어댑터에 적힌 V × A = W(소수 첫째 자리에서 반올림) 를 자동 계산해
       어댑터 · 케이블 · 기기 세 칸 중 병목 한 곳을 짚고 등급을 배지 한 줄로 냅니다.
     · 프리셋 5종 + 직접 입력(V · A · PPS 토글) + 케이블 3종 + 기기(빠른 칩 3 + 단가표 전체) .
     · 판정은 화면 안에서만 계산합니다 — 서버로 보내는 값이 없습니다.
     ══════════════════════════════════════════════════════════════ */
  var tabsBox = document.getElementById('kqTabs');
  var paneDx = document.getElementById('kqPaneDx');
  var paneVa = document.getElementById('kqPaneVa');
  var kqTab = 'dx';
  function setKqTab(name){
    kqTab = (name === 'va') ? 'va' : 'dx';
    if(tabsBox){
      [].forEach.call(tabsBox.querySelectorAll('[data-kq-tab]'), function(b){
        var on = b.getAttribute('data-kq-tab') === kqTab;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
    }
    if(paneDx) paneDx.hidden = (kqTab !== 'dx');
    if(paneVa) paneVa.hidden = (kqTab !== 'va');
    var box = boxC.querySelector('.mk-box');
    if(box) box.scrollTop = 0;
  }
  if(tabsBox){
    tabsBox.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('[data-kq-tab]') : null;
      if(b) setKqTab(b.getAttribute('data-kq-tab'));
    });
    tabsBox.addEventListener('keydown', function(e){
      if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      setKqTab(kqTab === 'dx' ? 'va' : 'dx');
      var cur = tabsBox.querySelector('[data-kq-tab="' + kqTab + '"]');
      if(cur && cur.focus){ try{ cur.focus(); }catch(err){} }
    });
  }

  /* 프리셋 — V · A · PPS 를 채웁니다(누르면 바로 판정) */
  var VF_PRESETS = {
    p10:  { v:5,  a:2,    pps:false },   /* 5V·2A 10W 구형 */
    p15:  { v:9,  a:1.67, pps:false },   /* 9V·1.67A 15W AFC */
    p25:  { v:9,  a:2.77, pps:true  },   /* 9V·2.77A 25W PPS (EP-TA800) */
    p45:  { v:15, a:3,    pps:false },   /* 15V·3A 45W 일반 PD(PPS 없음) */
    pps45:{ v:15, a:3,    pps:true  }    /* 15V·3A 45W PPS (EP-T4510) */
  };
  var VF_CAB = {
    c3:  { key:'c3',  short:'3A', cap:25,  label:'일반 3A' },
    c5:  { key:'c5',  short:'5A', cap:100, label:'5A(E-Marker)' },
    unk: { key:'unk', short:'3A', cap:25,  label:'모름(3A 보수)' }
  };
  var VF_QDEV = {
    s24u: { key:'s24u', label:'S24 울트라', short:'S24U', watt:45 },
    s24:  { key:'s24',  label:'S24', short:'S24', watt:25 },
    zfold:{ key:'zfold', label:'Z 플립·폴드', short:'Z 플립·폴드', watt:25 }
  };
  /* 첫 화면 = 시안 왼쪽 예시 그대로 (9V·2.77A 25W PPS · 일반 3A · S24 울트라 45W) */
  var stV = { v:'9', a:'2.77', pps:true, cab:'c3', dev:'s24u' };

  function vfClean(s){
    var t = String(s == null ? '' : s).replace(',', '.').replace(/[^0-9.]/g, '');
    var i = t.indexOf('.');
    if(i >= 0) t = t.slice(0, i + 1) + t.slice(i + 1).replace(/\./g, '');
    if(t.length > 5) t = t.slice(0, 5);
    return t;
  }
  function vfNum(s){
    var t = String(s == null ? '' : s).replace(',', '.').trim();
    if(!/^\d{0,3}(\.\d{0,3})?$/.test(t)) return 0;
    var n = parseFloat(t);
    return (isFinite(n) && n > 0) ? n : 0;
  }
  function vfFmt(n){ return String(Math.round(n * 1000) / 1000); }

  function vfDev(key){
    if(VF_QDEV[key]) return VF_QDEV[key];
    if(DEV_BY[key]){
      var nm = shortName(DEV_BY[key].name);
      return { key:key, label:nm, short:nm, watt:DEV_BY[key].watt };
    }
    return VF_QDEV.s24u;
  }
  function fillVfDevSel(){
    var sel = document.getElementById('vfDevSel');
    if(!sel) return;
    var html = '<option value="">다른 기종 고르기…</option>';
    SER_ORDER.forEach(function(ser){
      var rows = DEV.filter(function(d){ return d.series === ser; });
      if(!rows.length) return;
      html += '<optgroup label="' + esc(SER_NAME[ser] || ser) + '">';
      rows.forEach(function(d){
        html += '<option value="' + esc(d.code) + '">' + esc(shortName(d.name)) + ' · ' + d.watt + 'W</option>';
      });
      html += '</optgroup>';
    });
    sel.innerHTML = html;
    sel.value = DEV_BY[stV.dev] ? stV.dev : '';
  }
  function vfPresetOf(){
    var v = vfNum(stV.v), a = vfNum(stV.a);
    if(!(v > 0) || !(a > 0)) return '';
    for(var k in VF_PRESETS){
      var p = VF_PRESETS[k];
      if(Math.abs(p.v - v) < 0.001 && Math.abs(p.a - a) < 0.001 && p.pps === !!stV.pps) return k;
    }
    return '';
  }

  /* v2292 — Ctrl+K 통합 커맨드 창(js/search.js)도 같은 판정 규칙을 쓰도록
     V·A·PPS·케이블·기기를 인자로 받는 형태로 꺼내 둡니다(기존 judgeV 는 이 함수를 부릅니다). */
  function judgeVFor(S){
    S = S || stV;
    var v = vfNum(S.v), a = vfNum(S.a);
    if(!(v > 0) || !(a > 0)) return { blank:true };
    var adapterW = Math.round(v * a);            /* W = V × A (소수 첫째 자리에서 반올림) */
    if(!(adapterW > 0)) return { blank:true };
    var cab = VF_CAB[S.cab] || VF_CAB.c3;
    var dev = vfDev(S.dev);
    var devW = dev.watt || 0;
    var cableW = cab.cap;
    var pps = !!S.pps;

    var raw = Math.min(adapterW, cableW, devW);  /* 어댑터 · 케이블 · 기기 만의 한계 */
    var eff = pps ? raw : Math.min(raw, 15);     /* PPS 표기가 없으면 일반 고속(15W) 상한 */
    var vaTxt = vfFmt(v) + 'V·' + vfFmt(a) + 'A';
    var r = {
      blank:false, v:v, a:a, adapterW:adapterW, dev:dev, devW:devW,
      cab:cab, cableW:cableW, pps:pps, raw:raw, eff:eff,
      bneck:'adapter', cls:'ok', warn:false, tier:'',
      headPre:'', headW:eff, headPost:'가능', ic:'⚡',
      badge:'', reason:'', tip:'', ment:''
    };

    /* ① 저속(10W 등) — 어댑터 자체가 15W 미만 */
    if(eff < 15){
      r.tier = 'low'; r.cls = 'slow'; r.ic = '🐢';
      r.headPre = '저속 충전'; r.headW = eff; r.headPost = '';
      r.badge = '저속 · 어댑터 ' + adapterW + 'W';
      r.bneck = 'adapter';
      r.reason = '어댑터가 ' + vaTxt + '(' + adapterW + 'W)' + (adapterW < 15 ? ' 구형 어댑터라' : '라') +
        ' 초고속 충전(25W 이상) 기준에 못 미쳐요';
      if(devW <= 15){
        r.tip = '기기 최대가 ' + devW + 'W라 어댑터를 바꿔도 일반 고속(' + devW + 'W)까지만이에요';
        r.ment = '고객님, 지금 ' + vaTxt + '(' + adapterW + 'W) 어댑터는 저속 충전입니다. 이 기기의 최대 충전이 ' + devW + 'W라 지금 조건이 최선이에요.';
      } else if(devW >= 45){
        r.tip = 'PPS 45W 어댑터와 5A(E-Marker) 케이블로 바꾸면 45W 초고속충전 2.0까지 올라가요';
        r.ment = '고객님, 지금 ' + vaTxt + '(' + adapterW + 'W) 어댑터는 저속 충전입니다. 초고속 충전을 원하시면 45W PPS 어댑터와 5A(E-Marker) 케이블로 바꿔 주세요.';
      } else {
        r.tip = '25W PPS 어댑터(EP-TA800)와 3A 케이블로 바꾸면 25W 초고속충전 1.0까지 올라가요';
        r.ment = '고객님, 지금 ' + vaTxt + '(' + adapterW + 'W) 어댑터는 저속 충전입니다. 초고속 충전을 원하시면 25W PPS 어댑터로 바꿔 주세요.';
      }
      return r;
    }

    /* ② PPS 는 있는데 3A 케이블이 병목 — 45W 어댑터 + 45W 기기인데 케이블이 3A */
    if(pps && cableW < adapterW && cableW < devW){
      r.warn = true; r.cls = 'warn'; r.ic = '⚠️'; r.tier = 't1';
      r.headPre = '초고속충전 1.0'; r.headW = cableW; r.headPost = '까지만 가능';
      r.badge = '주의 · 케이블 ' + (cab.key === 'unk' ? '모름(3A)' : cab.short) + ' 병목';
      r.bneck = 'cable';
      r.reason = '어댑터는 ' + adapterW + 'W지만 케이블이 ' + (cab.key === 'unk' ? '모름이라 3A로 보수 계산해 ' : '3A라 ') +
        cableW + 'W로 제한됩니다';
      var after5a = Math.min(adapterW, devW);
      var afterTxt = after5a >= 45 ? '45W 초고속충전 2.0' : (after5a + 'W');
      r.tip = '5A(E-Marker) 케이블로 바꾸면 ' + afterTxt + '까지 올라가요';
      r.ment = '고객님, 어댑터는 ' + adapterW + 'W인데 ' +
        (cab.key === 'unk' ? '케이블에 5A·E-Marker 표기가 없어 3A로 계산하면 ' : '케이블이 3A라 ') +
        cableW + 'W 초고속충전 1.0까지만 나옵니다. 5A(E-Marker) 케이블로 바꾸시면 ' + afterTxt + '까지 가능해요.';
      return r;
    }

    /* ③ PPS 표기 없음 — 어댑터·케이블·기기는 25W 이상인데 일반 고속(15W)으로 떨어짐 */
    if(!pps && raw > 15){
      r.warn = true; r.cls = 'warn'; r.ic = '⚠️'; r.tier = 'fast';
      r.headPre = '일반 고속'; r.headW = eff; r.headPost = '까지만 가능';
      r.badge = '주의 · PPS 없음';
      r.bneck = 'adapter';
      r.reason = '어댑터(' + adapterW + 'W)에 PPS 표기가 없으면 삼성 초고속 규격(PPS)으로 들어가지 못해 일반 고속(15W)으로 떨어져요';
      if(devW >= 45 && cableW >= 100){
        r.tip = 'PPS 45W 어댑터로 바꾸면 45W 초고속충전 2.0까지 나옵니다';
        r.ment = '고객님, 어댑터에 PPS 표기가 없어서 지금은 일반 고속(15W)으로 들어갑니다. 45W PPS 어댑터로 바꾸시면 45W 초고속충전 2.0까지 나옵니다.';
      } else if(devW >= 45){
        r.tip = 'PPS 45W 어댑터와 5A(E-Marker) 케이블로 함께 바꾸면 45W 초고속충전 2.0까지 나옵니다 (3A 케이블이면 25W까지)';
        r.ment = '고객님, 어댑터에 PPS 표기가 없어서 지금은 일반 고속(15W)으로 들어갑니다. 45W PPS 어댑터와 5A(E-Marker) 케이블로 바꾸시면 45W 초고속충전 2.0까지 나옵니다.';
      } else if(devW >= 25){
        r.tip = 'PPS 25W 어댑터(EP-TA800)로 바꾸면 25W 초고속충전 1.0까지 나옵니다';
        r.ment = '고객님, 어댑터에 PPS 표기가 없어서 지금은 일반 고속(15W)으로 들어갑니다. 25W PPS 어댑터로 바꾸시면 25W 초고속충전 1.0까지 나옵니다.';
      } else {
        r.tip = '기기 최대가 ' + devW + 'W라 어댑터를 바꿔도 ' + devW + 'W까지예요';
        r.ment = '고객님, 어댑터에 PPS 표기가 없어서 지금은 일반 고속(15W)으로 들어갑니다. 이 기기의 최대 충전이 ' + devW + 'W예요.';
      }
      return r;
    }

    /* ④ 정상 — 어댑터 · 케이블 · 기기 중 가장 낮은 칸이 지금 조건의 최선 */
    r.warn = false; r.cls = 'ok'; r.ic = '⚡';
    r.tier = eff >= 45 ? 't2' : (eff >= 25 ? 't1' : 'fast');
    r.headPre = r.tier === 't2' ? '초고속충전 2.0' : (r.tier === 't1' ? '초고속충전 1.0' : '일반 고속');
    r.headW = eff; r.headPost = '가능';
    if(devW === raw) r.bneck = 'dev';
    else if(adapterW === raw) r.bneck = 'adapter';
    else r.bneck = 'cable';
    if(r.tier === 't2' && eff === 45 && adapterW >= 45 && cableW >= 100 && devW >= 45){
      r.badge = '정상 · 조건 모두 충족';
    } else if(r.bneck === 'dev'){
      r.badge = '정상 · 기기 ' + devW + 'W 한계';
    } else if(r.bneck === 'adapter'){
      r.badge = '정상 · 어댑터 ' + adapterW + 'W 한계';
    } else {
      r.badge = '정상 · 케이블 ' + cab.short + ' 한계';
    }
    var ppsTxt = pps ? '(PPS)' : '';
    if(r.bneck === 'adapter'){
      r.reason = '어댑터 ' + adapterW + 'W' + ppsTxt + ' · 케이블 ' + cab.short + '(' + cableW + 'W까지)' +
        (devW > eff ? ' 모두 ' + eff + 'W를 커버 — 기기(' + devW + 'W)가 더 받을 수 있어도 지금 조건의 최선은 ' + eff + 'W예요'
                    : ' — 어댑터 출력이 지금 조건의 최선이에요');
      r.ment = '고객님, 지금 어댑터·케이블 조합이면 ' + eff + 'W ' + r.headPre + '으로 정상 충전됩니다.' +
        (devW > eff ? ' 더 빠르게 원하시면 ' + (devW >= 45 ? '45W PPS 어댑터와 5A(E-Marker) 케이블이 함께' : '25W PPS 어댑터(EP-TA800)가') + ' 필요해요.' : '');
    } else if(r.bneck === 'dev'){
      r.reason = '어댑터 ' + adapterW + 'W' + ppsTxt + ' · 케이블 ' + cab.short + '(' + cableW + 'W까지) 모두 충분 — 기기의 최대 충전이 ' + devW + 'W라 지금 조건의 최선은 ' + devW + 'W예요';
      if(r.tier === 't2' && eff === 45 && adapterW >= 45 && cableW >= 100 && devW >= 45){
        r.ment = '고객님, 지금 조건이면 ' + eff + 'W 초고속충전 2.0으로 정상 충전됩니다. 어댑터·케이블·기기가 모두 초고속충전 2.0 조건을 충족해요.';
      } else if(r.tier === 'fast'){
        r.ment = '고객님, 지금 조건이면 ' + eff + 'W 일반 고속으로 충전됩니다. 이 기기의 최대 충전이 ' + devW + 'W예요.';
      } else {
        r.ment = '고객님, 어댑터·케이블 조건은 충분하고 이 기기의 최대 충전이 ' + devW + 'W라 지금 ' + eff + 'W ' + r.headPre + '이 최선입니다. 더 높은 충전기를 쓰셔도 기기 한계라 올라가지 않습니다.';
      }
    } else {
      r.reason = '어댑터 ' + adapterW + 'W' + ppsTxt + ' · 기기 ' + devW + 'W — 케이블 ' + cab.short + '(' + cableW + 'W까지)까지가 한계예요';
      r.ment = '고객님, 지금 조건이면 ' + eff + 'W ' + r.headPre + '으로 충전됩니다.';
    }
    return r;
  }

  function judgeV(){ return judgeVFor(stV); }

  function renderV(){
    if(!boxC || !paneVa) return;
    var preset = vfPresetOf();
    [].forEach.call(paneVa.querySelectorAll('[data-vf-preset]'), function(b){
      b.classList.toggle('on', b.getAttribute('data-vf-preset') === preset);
    });
    [].forEach.call(paneVa.querySelectorAll('[data-vf-cab]'), function(b){
      b.classList.toggle('on', b.getAttribute('data-vf-cab') === stV.cab);
    });
    [].forEach.call(paneVa.querySelectorAll('[data-vf-dev]'), function(b){
      b.classList.toggle('on', b.getAttribute('data-vf-dev') === stV.dev);
    });
    var sel = document.getElementById('vfDevSel');
    if(sel) sel.value = DEV_BY[stV.dev] ? stV.dev : '';
    var ppsBtn = document.getElementById('vfPps');
    if(ppsBtn){
      ppsBtn.classList.toggle('on', !!stV.pps);
      ppsBtn.setAttribute('aria-pressed', stV.pps ? 'true' : 'false');
      ppsBtn.textContent = stV.pps ? '✓ PPS 있음' : 'PPS 없음';
    }
    var vEl = document.getElementById('vfV'), aEl = document.getElementById('vfA');
    if(vEl && vEl.value !== stV.v) vEl.value = stV.v;
    if(aEl && aEl.value !== stV.a) aEl.value = stV.a;
    var v = vfNum(stV.v), a = vfNum(stV.a);
    var wEl = document.getElementById('vfW');
    if(wEl) wEl.textContent = (v > 0 && a > 0) ? String(Math.round(v * a)) : '—';

    var res = document.getElementById('vfRes'), ment = document.getElementById('vfMent');
    var cp = paneVa.querySelector('[data-kq-copy]');
    var r = judgeV();

    if(r.blank){
      if(res){
        res.className = 'vr-card blank';
        res.innerHTML = '<div class="cg-void"><span aria-hidden="true">🔌</span><div><b>V와 A를 넣으면 바로 판정합니다</b> — 위 프리셋을 눌러도 되고, 충전기에 적힌 숫자를 그대로 넣어도 됩니다</div></div>';
      }
      if(ment) ment.textContent = 'V·A와 케이블·기기를 고르면 안내 멘트가 나옵니다.';
      if(cp) cp.disabled = true;
      return;
    }

    res.className = 'vr-card ' + r.cls;
    var bTitles = {
      adapter: '어댑터' + (r.warn && r.badge.indexOf('PPS') >= 0 ? ' · PPS 없음' : ''),
      cable: '케이블 ' + (r.cab.key === 'unk' ? '모름→3A' : r.cab.short),
      dev: '기기 ' + r.dev.short
    };
    var bVals = { adapter: r.adapterW + 'W', cable: r.cableW + 'W까지', dev: r.devW + 'W' };
    var order = ['adapter', 'cable', 'dev'];
    var flow = order.map(function(k, i){
      var on = (k === r.bneck);
      var cls = on ? (r.warn ? ' hit' : ' on') : '';
      return (i ? '<span class="vr-ar" aria-hidden="true">→</span>' : '') +
        '<div class="vr-box' + cls + '" data-vr-box="' + k + '"><i>' + esc(bTitles[k]) + '</i><b>' + esc(bVals[k]) + '</b></div>';
    }).join('');
    var headCls = r.warn ? ' warn' : (r.tier === 'low' ? ' low' : '');
    res.innerHTML =
      '<div class="vr-top"><span class="vr-ttl">판정</span><span class="vr-badge' + headCls + '">' + esc(r.badge) + '</span></div>' +
      '<div class="vr-head' + headCls + '"><span class="vr-ic" aria-hidden="true">' + r.ic + '</span>' + esc(r.headPre) +
        ' (<u>' + r.headW + 'W</u>)' + (r.headPost ? (r.headPost.indexOf('까지만') === 0 ? '' : ' ') + esc(r.headPost) : '') + '</div>' +
      '<div class="vr-flow">' + flow + '</div>' +
      '<div class="vr-why"><b>이유</b><div>' + esc(r.reason) +
        (r.tip ? '<span class="vr-tip">→ ' + esc(r.tip) + '</span>' : '') + '</div></div>';
    if(ment) ment.textContent = r.ment;
    if(cp) cp.disabled = false;
  }

  if(paneVa){
    paneVa.addEventListener('click', function(e){
      var p = e.target.closest ? e.target.closest('[data-vf-preset]') : null;
      if(p){
        var pre = VF_PRESETS[p.getAttribute('data-vf-preset')];
        if(pre){ stV.v = String(pre.v); stV.a = String(pre.a); stV.pps = !!pre.pps; renderV(); }
        return;
      }
      var c = e.target.closest ? e.target.closest('[data-vf-cab]') : null;
      if(c){ stV.cab = c.getAttribute('data-vf-cab'); renderV(); return; }
      var d = e.target.closest ? e.target.closest('[data-vf-dev]') : null;
      if(d){ stV.dev = d.getAttribute('data-vf-dev'); renderV(); return; }
    });
    function bindVA(el, key){
      if(!el) return;
      el.addEventListener('input', function(){
        var clean = vfClean(el.value);
        if(clean !== el.value) el.value = clean;
        stV[key] = clean;
        renderV();
      });
    }
    bindVA(document.getElementById('vfV'), 'v');
    bindVA(document.getElementById('vfA'), 'a');
    var ppsB = document.getElementById('vfPps');
    if(ppsB) ppsB.addEventListener('click', function(){ stV.pps = !stV.pps; renderV(); });
    var selV = document.getElementById('vfDevSel');
    if(selV) selV.addEventListener('change', function(){ if(selV.value) stV.dev = selV.value; renderV(); });
  }

  /* ══════════════════════════════════════════════════════════════
     🌐 모델코드 · 해외판 · 통신사 1초 판별
     ══════════════════════════════════════════════════════════════ */
  var SUF = {
    'N':  { flag:'🇰🇷 국내 · N',  cls:'',   region:'🇰🇷 국내 정식', reg:'국내 정식', kr:true,
            retail:'자급제·통신사 (CSC)', repair:'○ 국내 부품', repairCls:'ok' },
    'S':  { flag:'🇰🇷 SKT · S',   cls:'',   region:'🇰🇷 국내 · SKT', reg:'국내 SKT', kr:true,
            retail:'SKT 전용', repair:'○ 국내 부품', repairCls:'ok' },
    'K':  { flag:'🇰🇷 KT · K',    cls:'',   region:'🇰🇷 국내 · KT', reg:'국내 KT', kr:true,
            retail:'KT 전용', repair:'○ 국내 부품', repairCls:'ok' },
    'L':  { flag:'🇰🇷 LG U+ · L', cls:'',   region:'🇰🇷 국내 · LG U+', reg:'국내 LG U+', kr:true,
            retail:'LG U+ 전용', repair:'○ 국내 부품', repairCls:'ok' },
    'U':  { flag:'🇺🇸 미국 · U',  cls:'us', region:'🇺🇸 미국 (통신사)', reg:'미국 통신사', kr:false,
            retail:'통신사락 확인', repair:'△ 유상 · 부품 수급 확인', repairCls:'mid' },
    'U1': { flag:'🇺🇸 미국 언락 · U1', cls:'us', region:'🇺🇸 미국 (언락)', reg:'미국 언락', kr:false,
            retail:'언락 · 자급제', repair:'△ 유상 · 부품 수급 확인', repairCls:'mid' },
    'B':  { flag:'🌍 글로벌 · B',  cls:'gl', region:'🌍 글로벌(유럽)', reg:'글로벌(유럽)', kr:false,
            retail:'글로벌 자급제', repair:'△ 유상 · 부품 수급 확인', repairCls:'mid' },
    '0':  { flag:'🇨🇳 중국·홍콩 · 0', cls:'gl', region:'🇨🇳 중국·홍콩', reg:'중국·홍콩', kr:false,
            retail:'중국·홍콩 유통', repair:'△ 유상 · 부품 수급 확인', repairCls:'mid' },
    'W':  { flag:'🇨🇦 캐나다 · W', cls:'gl', region:'🇨🇦 캐나다', reg:'캐나다', kr:false,
            retail:'캐나다 통신사', repair:'△ 유상 · 부품 수급 확인', repairCls:'mid' },
    'SC': { flag:'🇯🇵 일본 · SC-', cls:'gl', region:'🇯🇵 일본 (NTT도코모)', reg:'일본(NTT도코모)', kr:false,
            retail:'일본 통신사', repair:'△ 유상 · 부품 수급 확인', repairCls:'mid' },
    'SCG':{ flag:'🇯🇵 일본 · SCG', cls:'gl', region:'🇯🇵 일본 (au)', reg:'일본(au)', kr:false,
            retail:'일본 통신사', repair:'△ 유상 · 부품 수급 확인', repairCls:'mid' }
  };
  var CSC_NAME = { KOO:'자급제', SKC:'SKT', KTC:'KT', LUC:'LG U+' };
  /* 코드만으로 확인되는 예외 — 시안에서 사실 확인한 값만 적습니다 (추측 금지) */
  var ALIAS = {
    'SMX218U': { name:'갤럭시 탭 A9+ 5G', year:2023, watt:15, nfc:false }
  };
  /* 탭 A9 · A9+ · A8 계열(SM-X1xx · SM-X2xx)은 NFC 가 없어 삼성페이가 안 됩니다 */
  var NO_NFC = /^SMX(1|2)\d{2}$/;

  function normCode(v){
    return String(v || '').toUpperCase().replace(/[^A-Z0-9\/]/g, '').replace(/\/DS$/, '');
  }
  function keyOf(v){ return normCode(v).replace(/[^A-Z0-9]/g, ''); }

  function endingOf(k){
    if(/^SCG/.test(k)) return 'SCG';
    if(/^SC/.test(k)) return 'SC';
    var body = k.replace(/^SM/, '');
    var ends = ['U1', 'N', 'U', 'B', 'W', 'S', 'K', 'L'];
    for(var i = 0; i < ends.length; i++){
      if(body.length > ends[i].length && body.slice(-ends[i].length) === ends[i]) return ends[i];
    }
    if(/\d0$/.test(body)) return '0';
    return '';
  }

  function baseCode(k){
    if(DEV_K[k]) return k;
    for(var cut = 1; cut <= 7 && cut < k.length; cut++){
      var cand = k.slice(0, k.length - cut);
      if(DEV_K[cand]) return cand;
    }
    return '';
  }

  function judgeM(raw){
    var key = keyOf(raw);
    if(!key) return { blank:true };
    if(key.length < 5) return { blank:true, msg:'코드가 너무 짧습니다 — 예: SM-S928N' };

    var base = baseCode(key);
    var suf = '';
    if(/^SC/.test(key)) suf = endingOf(key);
    else if(base){
      /* 국내 단가표에 있는 코드는 국내 기종입니다 — Wi-Fi 전용처럼 0 으로 끝나도 중국판으로 보지 않습니다 */
      var e0 = endingOf(base);
      suf = (e0 === 'S' || e0 === 'K' || e0 === 'L') ? e0 : 'N';
    }
    else suf = endingOf(key);

    var rec = SUF[suf] || null;
    var alias = ALIAS[key] || ALIAS[base] || null;
    var d = (base && DEV_K[base]) || null;
    var name = alias ? alias.name : (d ? d.name : '');
    var year = alias ? alias.year : (d ? d.year : 0);
    var watt = alias ? alias.watt : (d ? d.watt : 0);

    /* 기종 이름이 없으면 지역 코드만으로 같은 코어의 국내 모델을 찾아 봅니다 (예: SM-S928U → SM-S928N) */
    if(!name && suf !== 'SC' && suf !== 'SCG'){
      var core = key.slice(0, key.length - suf.length);
      var alt = DEV_K[core + 'N'];
      if(alt){ name = alt.name; year = alt.year; watt = alt.watt; }
    }

    var csc = '';
    var last3 = key.slice(-3);
    if(CSC_NAME[last3]) csc = last3;

    var kr = !!(rec && rec.kr);
    var nfcNo = alias ? alias.nfc === false : NO_NFC.test(base || key);

    var cells = [];
    if(!rec){
      cells = [
        { k:'지역 · 유통', v:'—', c:'x' }, { k:'자급제 / 통신사', v:'—', c:'x' },
        { k:'센터 수리', v:'—', c:'x' },    { k:'eSIM', v:'—', c:'x' },
        { k:'듀얼심', v:'—', c:'x' },       { k:'삼성페이', v:'—', c:'x' }
      ];
    } else {
      cells = [
        { k:'지역 · 유통', v: rec.region, c: kr ? 'ok' : 'mid' },
        { k:'자급제 / 통신사', v: csc ? (CSC_NAME[csc] + ' (' + csc + ')') : rec.retail, c: csc ? 'ok' : 'mid' },
        { k:'센터 수리', v: rec.repair, c: rec.repairCls },
        { k:'eSIM', v: (d ? (d.esim ? '○ 지원' : '✕ 미지원') : (kr ? '△ 확인' : '△ 통신사·펌웨어')), c: d ? (d.esim ? 'ok' : 'no') : 'mid' },
        { k:'듀얼심', v: (d ? (d.esim ? '유심 + eSIM' : '유심 1') : (kr ? '△ 확인' : '△')), c: d ? 'ok' : 'mid' },
        { k:'삼성페이', v: (nfcNo ? '✕ NFC 없음' : (kr ? (d && d.series === 'TAB' ? '△ 확인' : '○') : '△ 지역 제한')),
          c: (nfcNo ? 'no' : (kr && !(d && d.series === 'TAB') ? 'ok' : 'mid')) }
      ];
    }

    var warn = '', okline = '';
    if(!rec){
      warn = '<b>끝자리로 지역을 알 수 없습니다</b> — 모델코드를 다시 확인해 주세요(예: SM-S928N · SM-S921U1)';
    } else if(kr){
      okline = '국내 정식 — 센터 수리 · 삼성페이 정상' +
        (d ? (d.esim ? ' · eSIM 지원' : ' · eSIM 미지원') : '');
      if(csc) okline += ' · CSC <b>' + csc + '</b>(' + CSC_NAME[csc] + ')';
    } else {
      var parts = [];
      parts.push('국내 전파인증(KC) 없음 → 국내 유심을 넣어도 <b>VoLTE·5G가 안 될 수 있음</b>');
      if(nfcNo) parts.push('<b>NFC 없음</b> → 삼성페이 불가');
      if(!d) parts.push('eSIM 은 통신사·펌웨어에 따라 다름');
      warn = parts.join('<span class="sep">|</span>');
    }

    var cscLine = 'CSC — 설정 → 휴대전화 정보 → 소프트웨어 정보 → 맨 끝 세 글자' +
      (csc ? ' · 코드에 적힌 CSC <b>' + csc + '</b>(' + CSC_NAME[csc] + ')' : ' <em>KOO 자급제 · SKC SKT · KTC KT · LUC LG U+</em>');

    return {
      blank:false, key:key, base:base, suf:suf, rec:rec, head:name || raw.trim().toUpperCase(), year:year, watt:watt,
      flag: rec ? rec.flag : '확인 필요', flagCls: rec ? rec.cls : '',
      cells:cells, csc:csc, cscLine:cscLine, warn:warn, ok:okline,
      ment: mentM(rec, kr, name, d, alias, nfcNo, csc, raw, suf)
    };
  }

  function mentM(rec, kr, name, d, alias, nfcNo, csc, raw, suf){
    var nm = name ? name : String(raw || '').trim().toUpperCase();
    if(!rec) return '모델코드 끝자리로 지역을 알 수 없습니다. 코드를 다시 확인해 주세요. (예: SM-S928N 국내 · SM-S921U1 미국 언락)';
    if(kr){
      var t = '국내 정식 모델(' + (suf === 'N' ? 'N' : suf) + ')입니다. 센터 수리와 삼성페이 모두 정상입니다.';
      if(d && !d.esim) t += ' eSIM은 지원하지 않습니다.';
      t += ' 자급제·통신사 구분은 설정 → 휴대전화 정보 → 소프트웨어 정보의 CSC(KOO 자급제 · SKC/KTC/LUC 통신사)로 확인하시면 됩니다.';
      return t;
    }
    var s = nm + '는 ' + (rec.reg || '해외') + ' 모델입니다. 국내 센터 수리는 유상으로 가능하지만 부품 수급 확인이 필요합니다.';
    if(nfcNo) s += ' NFC가 없어 삼성페이는 사용할 수 없습니다.';
    s += ' 국내 전파인증이 없어 국내 유심을 넣어도 통화·5G가 안 될 수 있으니 개통 전에 꼭 확인해 주세요.';
    return s;
  }

  function renderM(){
    var q = document.getElementById('kqMQ');
    var res = document.getElementById('kqMRes');
    var ment = document.getElementById('kqMMent');
    var cp = boxM.querySelector('[data-kq-copy]');
    if(!q || !res) return;
    var raw = q.value || '';
    var r = judgeM(raw);

    [].forEach.call(boxM.querySelectorAll('[data-kq-sam]'), function(b){
      b.classList.toggle('on', r.key && b.getAttribute('data-kq-sam') === raw.trim().toUpperCase());
    });

    if(r.blank){
      res.classList.add('blank');
      res.innerHTML = '<div class="cg-void"><span aria-hidden="true">🔎</span><div><b>코드를 넣으면 바로 판별합니다</b> — ' +
        (r.msg || '예: SM-S928N(국내) · SM-S921U1(미국 언락) · SC-51E(일본)') + '</div></div>';
      if(ment) ment.textContent = '모델코드를 넣으면 안내 멘트가 나옵니다.';
      if(cp) cp.disabled = true;
      return;
    }

    res.classList.remove('blank');
    var cells = r.cells.map(function(c){
      return '<div class="mc-cell"><span class="mc-k">' + esc(c.k) + '</span>' +
        '<span class="mc-v"><span class="' + esc(c.c) + '">' + esc(c.v) + '</span></span></div>';
    }).join('');

    res.innerHTML =
      '<div class="mc-name"><b>' + esc(r.head) + '</b>' +
        (r.year ? '<span class="yr">' + r.year + '년</span>' : '') +
        (r.watt ? '<span class="yr">' + r.watt + 'W</span>' : '') +
        '<span class="mc-flag ' + esc(r.flagCls) + '">' + esc(r.flag) + '</span></div>' +
      '<div class="mc-grid cols3">' + cells + '</div>' +
      '<div class="mc-csc">' + r.cscLine + '</div>' +
      (r.warn ? '<div class="mc-warn">' + r.warn + '</div>' : '') +
      (r.ok ? '<div class="mc-okline">' + r.ok + '</div>' : '');

    if(ment) ment.textContent = r.ment;
    if(cp) cp.disabled = false;
  }

  var qM = document.getElementById('kqMQ');
  if(qM){
    var tM = 0;
    qM.addEventListener('input', function(){
      clearTimeout(tM);
      tM = setTimeout(renderM, 120);
    });
    qM.addEventListener('keydown', function(e){
      if(e.key === 'Enter'){ e.preventDefault(); clearTimeout(tM); renderM(); }
    });
  }
  var clrM = document.getElementById('kqMQClr');
  if(clrM) clrM.addEventListener('click', function(){
    if(qM){ qM.value = ''; renderM(); qM.focus(); }
  });
  var goM = document.getElementById('kqMGo');
  if(goM) goM.addEventListener('click', function(){ renderM(); });
  boxM.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-kq-sam]') : null;
    if(!b || !qM) return;
    qM.value = b.getAttribute('data-kq-sam');
    renderM();
  });


  /* ══════════════════════════════════════════════════════════════
     💧 침수 · 방수(IP68) 응대
     상황을 고르면 배지 · 기준 띠 · 지금 할 일 · 안내 멘트가 바뀝니다.
     가능/제외/노후 3줄과 접수 1-2-3, 절대 금지 3가지는 늘 보이는 기준입니다.
     ══════════════════════════════════════════════════════════════ */
  var SIT = {
    sensor: {
      label:'수분감지 · 충전 불가',
      badge:['건조 후 점검', 'cool'],
      strip:['물기 감지 중에는 충전이 막히는 게 정상 동작입니다', ''],
      todo:['충전기 · 케이블 빼기', '전원 끄기', '통풍이 잘 되는 곳에서 물기 말리기 (드라이기 금지)'],
      ment:'충전 단자에 물기나 습기가 감지되면 안전을 위해 충전을 잠시 막는 <b>정상 동작</b>입니다. 충전기를 뽑고 통풍이 잘 되는 곳에서 물기를 말린 뒤(드라이기 금지) 다시 꽂아 보세요. 같은 안내가 계속 뜨면 충전 단자 점검이 필요합니다.'
    },
    fresh: {
      label:'민물 침수',
      badge:['담수 · 점검 가능', ''],
      strip:['담수라도 수압이 센 곳 · 장시간 침수 · 오래 쓴 기기는 보증 제외입니다', 'blue'],
      todo:['전원 끄기', '충전기 꽂지 않기', '물기 말린 뒤 가져오기 (드라이기 금지)'],
      ment:'민물에 빠진 경우라면 IP68 기준(담수 1.5m · 30분) 안에서는 세척·건조 후 상태를 확인해 드립니다. 지금은 전원을 끄고 충전기를 꽂지 마세요. 물기만 잘 말려도 대부분 정상으로 돌아오지만, 침수 라벨이 변색되면 유상 수리로 안내됩니다.'
    },
    salt: {
      label:'바닷물 · 음료 · 수영장',
      badge:['보증 제외 · 유상', 'warn'],
      strip:['염분 · 당분은 마르면 부식이 빨라집니다 · 접수 즉시 세척', 'bad'],
      todo:['충전기 · 케이블 빼기', '전원 끄기', '마른 천으로 겉면만 닦아 바로 가져오기 (쌀·소금에 넣지 않기)'],
      ment:'바닷물 · 음료 · 수영장 물은 IP68 보증 대상이 아닙니다. 염분과 당분이 마르면 충전 단자와 메인보드를 부식시키니 <b>충전기를 꽂지 말고</b> 전원을 끈 채로 가져와 주세요. 세척·건조 후 상태를 확인해 드리고, 침수 라벨이 변색됐으면 유상 수리로 안내됩니다.'
    },
    sauna: {
      label:'온천 · 사우나 · 김서림',
      badge:['보증 제외 · 유상', 'warn'],
      strip:['수증기는 방수 등급과 상관없이 내부로 스며듭니다', ''],
      todo:['전원 끄기', '충전구 · 렌즈의 물방울 닦기', '물기 말린 뒤 점검받기 (드라이기 금지)'],
      ment:'온천 · 사우나의 수증기와 김서림은 방수 등급과 상관없이 내부에 습기가 스며듭니다. 충전구와 카메라 렌즈에 물방울이 맺혔으면 전원을 끄고 물기를 말린 뒤 가져와 주세요. 증기로 인한 부식은 보증 대상이 아니어서 점검 후 유상 여부를 안내해 드립니다.'
    }
  };
  var GRADE = {
    ip68: { ok:'IP68 <b>담수 1.5m · 30분</b> (실험실 조건 기준 — 실제 사용 보증 아님)' },
    ip48: { ok:'IP48 <b>담수 1.5m · 30분</b> (폴드·플립 — 힌지와 먼지 쪽이 약합니다)' },
    low:  { ok:'IP67 이하 <b>생활방수</b> — 물에 담그면 안 됩니다 (빗물 · 손 씻음 정도)' }
  };
  var stW = { sit:'', grade:'ip68' };

  function renderW(){
    if(!boxW) return;
    var I = function(id){ return document.getElementById(id); };
    [].forEach.call(boxW.querySelectorAll('[data-kq-sit]'), function(b){
      b.classList.toggle('on', b.getAttribute('data-kq-sit') === stW.sit);
    });
    [].forEach.call(boxW.querySelectorAll('[data-kq-grade]'), function(b){
      b.classList.toggle('on', b.getAttribute('data-kq-grade') === stW.grade);
    });
    var g = GRADE[stW.grade] || GRADE.ip68;
    var s = stW.sit ? SIT[stW.sit] : null;
    var res = I('kqWRes'), ment = I('kqWMent'), todo = I('kqWTodo'), todoList = I('kqWTodoList');
    var cp = boxW.querySelector('[data-kq-copy]');

    if(res){
      res.classList.toggle('blank', !s);
      var badge = s
        ? '<span class="wt-b ' + s.badge[1] + '">' + s.badge[0] + '</span>'
        : '<span class="wt-b none">상황 선택</span>';
      res.innerHTML =
        '<div class="wt-top"><span class="wt-ttl">지금 판정</span>' + badge + '</div>' +
        (s ? '<div class="wt-strip ' + s.strip[1] + '">' + s.strip[0] + '</div>' : '') +
        '<div class="cg-row ok"><b>가능</b><div>' + g.ok + '</div></div>' +
        '<div class="cg-row bad"><b>제외</b><div>바닷물 · 수영장 염소 · 비눗물 · 음료 · 온천 증기 → <b>보증 제외</b></div></div>' +
        '<div class="cg-row care"><b>노후</b><div>오래 쓴 기기는 방수 테이프 · 실링이 약해져 담수도 위험합니다</div></div>' +
        '<div class="wt-steps">' +
          '<div class="wt-st"><b>1</b><span>전원을 끄고 마른 천으로 물기 제거 (충전구 · 스피커)</span></div>' +
          '<div class="wt-st"><b>2</b><span>세척 · 건조 후 충전 · 카메라 · 스피커 점검</span></div>' +
          '<div class="wt-st"><b>3</b><span>유심 트레이의 <em>침수 라벨 색 변화</em> 확인</span></div>' +
        '</div>';
    }
    if(todo && todoList){
      if(s){
        todo.hidden = false;
        todoList.innerHTML = s.todo.map(function(t, i){
          return '<div class="wt-tr"><i>' + (i + 1) + '</i>' + esc(t) + '</div>';
        }).join('');
      } else {
        todo.hidden = true;
        todoList.innerHTML = '';
      }
    }
    if(ment){
      if(s) ment.innerHTML = s.ment;
      else ment.textContent = '상황을 고르면 안내 멘트가 나옵니다.';
    }
    if(cp) cp.disabled = !s;
  }

  boxW.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-kq-sit],[data-kq-grade]') : null;
    if(!b) return;
    var sit = b.getAttribute('data-kq-sit');
    if(sit != null){ stW.sit = (stW.sit === sit) ? '' : sit; renderW(); return; }
    var gr = b.getAttribute('data-kq-grade');
    if(gr != null){ stW.grade = gr; renderW(); return; }
  });

  /* ══════════ v2292 — Ctrl+K 통합 커맨드 창(js/search.js)이 부르는 문 ══════════
     · __kqJudgeV(cfg) : 화면을 열지 않고 judgeVFor 로 판정 결과만 돌려줍니다.
       cfg = { v, a, pps, cab, dev } — kq.js 안의 프리셋·케이블·기기 표를 그대로 씁니다.
     · __kqOpenVA(cfg): 충전 판별기 창을 「🔌 V·A 출력 판정」 탭으로 열고 값을 채워 판정합니다. */
  window.__kqJudgeV = function(cfg){
    cfg = cfg || {};
    var S = { v: cfg.v != null ? String(cfg.v) : '',
              a: cfg.a != null ? String(cfg.a) : '',
              pps: !!cfg.pps, cab: cfg.cab || 'c3', dev: cfg.dev || 's24u' };
    try{ return judgeVFor(S); }catch(e){ return { blank:true }; }
  };
  window.__kqOpenVA = function(cfg){
    if(!boxC || !paneVa) return false;
    if(cfg){
      if(cfg.v != null) stV.v = String(cfg.v);
      if(cfg.a != null) stV.a = String(cfg.a);
      if(cfg.pps != null) stV.pps = !!cfg.pps;
      if(cfg.cab) stV.cab = cfg.cab;
      if(cfg.dev) stV.dev = cfg.dev;
    }
    setKqTab('va');
    openBox(boxC, elOpenC);
    renderV();
    return true;
  };

  /* ══════════ 시작 ══════════ */
  loadDevices();
  setKqTab('dx');
  renderC();
  renderV();
  renderM();
  renderW();
})();
