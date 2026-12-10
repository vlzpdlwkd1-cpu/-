/* ══════════════════ v211 · 유용한 정보 > 유심 각인 모델 확인 ══════════════════
   05 유용한 정보의 '유심 각인' 서브 탭입니다(동료 제보).
   · 유심트레이에 찍힌 4글자는 모델코드입니다 — 첫 글자는 접두어(F·S·A·M…) 그대로,
     뒤 글자는 A=1 · B=2 … I=9 · J=0 으로 바꾸면 숫자 3자리가 나옵니다.
       FGCA → F + G(7) + C(3) + A(1) = F731 → SM-F731N (갤럭시 Z 플립5)
       SIJH → S + I(9) + J(0) + H(8) = S908 → SM-S908N (갤럭시 S22 Ultra)
     v224 — 동료 제보로 J=0 매핑을 넣었습니다(J가 들어간 각인이 숫자로 안 바뀌어
     '일치하는 기종이 없습니다'로 끝나던 자리).
   · 숫자가 섞여 들어와도 그대로 통과합니다(F731 → F731).
   · 바꾼 코드로 단가표(data/repair-prices.json · window.__repairIndex)에서 기종을 찾아
     이름을 보여 주고, [02 예상수리비 바로 가기]로 그 기종을 02 화면에 올립니다.
   · 화면 밖으로 보내는 값은 없습니다(입력은 이 기기 안에서만 쓰입니다). */
(function(){
  'use strict';
  var q = document.getElementById('ucQ');
  if(!q) return;
  var codeEl = document.getElementById('ucCode');
  var modelEl = document.getElementById('ucModel');
  var hitsEl = document.getElementById('ucHits');
  var goEl = document.getElementById('ucGo');
  var clrEl = document.getElementById('ucClear');

  /* v224 — J=0 (동료 제보): 예전에는 J 가 MAP 에 없어 그대로 남아 'SIJH' → 'S9JH' 처럼
     숫자가 되지 않았습니다. 각인은 A~J 열 글자로 숫자 0~9 를 나타냅니다. */
  var MAP = { A:'1', B:'2', C:'3', D:'4', E:'5', F:'6', G:'7', H:'8', I:'9', J:'0' };
  var picked = '';      /* [바로 가기]가 가리키는 모델코드 */

  function norm(raw){ return String(raw == null ? '' : raw).toUpperCase().replace(/[^A-Z0-9]/g, ''); }

  /* 첫 글자는 그대로, 뒤 글자는 A~I → 1~9 · J → 0 (숫자는 그대로, 그 밖 글자는 그대로 둡니다) */
  function conv(raw){
    var s = norm(raw);
    if(!s) return '';
    var out = s.charAt(0);
    for(var i = 1; i < s.length; i++){
      var c = s.charAt(i);
      out += (/[0-9]/.test(c) ? c : (MAP[c] || c));
    }
    return out;
  }

  function models(){ return (window.__repairIndex && window.__repairIndex()) || []; }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }

  /* 바꾼 코드로 기종 찾기 — 모델코드의 'SM-' 뒤가 코드로 시작하면 그 기종입니다.
     네 글자보다 길게 넣었는데 없으면 네 글자(접두어 + 숫자 3자리)로 한 번 더 찾습니다. */
  function find(code){
    if(!code) return [];
    var list = models(), out = [], i, c;
    for(i = 0; i < list.length; i++){
      c = String(list[i].model || '').replace(/^SM-/, '');
      if(c.indexOf(code) === 0) out.push(list[i]);
    }
    if(!out.length && code.length > 4){
      var k = code.slice(0, 4);
      for(i = 0; i < list.length; i++){
        c = String(list[i].model || '').replace(/^SM-/, '');
        if(c.indexOf(k) === 0) out.push(list[i]);
      }
    }
    return out;
  }

  function setGo(code){
    picked = code || '';
    if(goEl) goEl.hidden = !picked;
  }

  function render(){
    var raw = q.value;
    var code = conv(raw);
    if(codeEl) codeEl.textContent = code || '—';
    if(hitsEl){ hitsEl.hidden = true; hitsEl.innerHTML = ''; }
    setGo('');
    if(modelEl) modelEl.classList.remove('bad');

    if(!code){
      if(modelEl) modelEl.textContent = '각인 4글자를 넣으면 모델을 찾아 드립니다';
      return;
    }
    if(!models().length){
      if(modelEl) modelEl.textContent = '단가표를 불러오는 중… 잠시 뒤 다시 확인해 주세요';
      return;
    }
    var hits = find(code);
    if(hits.length === 1){
      if(modelEl) modelEl.innerHTML = '<b>' + esc(hits[0].model) + '</b> · ' + esc(hits[0].name);
      setGo(hits[0].model);
      return;
    }
    if(hits.length > 1){
      if(modelEl) modelEl.innerHTML = '<b>' + hits.length + '종</b>이 맞습니다 — 아래에서 고르세요';
      if(hitsEl){
        hitsEl.hidden = false;
        hitsEl.innerHTML = hits.slice(0, 6).map(function(m){
          return '<button class="uc-hit" type="button" data-code="' + esc(m.model) + '">' +
            '<b>' + esc(m.model) + '</b> ' + esc(m.name) + '</button>';
        }).join('');
      }
      setGo(hits[0].model);
      return;
    }
    if(modelEl){
      modelEl.textContent = '일치하는 기종이 없습니다 — 각인을 다시 확인해 주세요';
      modelEl.classList.add('bad');
    }
  }

  q.addEventListener('input', render);
  q.addEventListener('keydown', function(e){
    if(e.key !== 'Enter') return;
    e.preventDefault();
    if(picked) goTo();
  });
  if(clrEl) clrEl.addEventListener('click', function(){
    q.value = '';
    render();
    try{ q.focus(); }catch(e){}
  });
  if(hitsEl) hitsEl.addEventListener('click', function(e){
    var b = e.target.closest('[data-code]'); if(!b) return;
    setGo(b.getAttribute('data-code'));
    if(modelEl) modelEl.innerHTML = '<b>' + esc(picked) + '</b> 선택됨 — [02 예상수리비 바로 가기]를 누르세요';
  });

  function goTo(){
    if(!picked) return;
    var code = picked;
    if(window.__repairPins && window.__repairPins.pick){ try{ window.__repairPins.pick(code); }catch(e){} }
    var t = document.querySelector('.tab[data-tab="repair"]');
    if(t){ try{ t.click(); }catch(e){} }
    setGo(code);
  }
  if(goEl) goEl.addEventListener('click', goTo);

  /* 단가표가 늦게 준비되면(앱을 막 켰거나 오프라인 복원) 그때 다시 찾습니다 */
  document.addEventListener('repair:ready', function(){ if(q.value) render(); });

  /* 자동 점검용 */
  window.__usimCode = {
    conv: conv,
    set: function(v){ q.value = v; render(); },
    find: function(v){ return find(conv(v)).map(function(m){ return m.model; }); },
    state: function(){
      return { input: q.value, code: conv(q.value), picked: picked,
               model: modelEl ? modelEl.textContent.trim() : '',
               goHidden: !!goEl && goEl.hidden,
               hits: hitsEl && !hitsEl.hidden ? hitsEl.querySelectorAll('[data-code]').length : 0 };
    }
  };

  render();
})();
