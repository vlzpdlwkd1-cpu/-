
/* ══════════════════ v208 · 80mm 감열지 예상수리비 출력 ══════════════════
   · 02 예상수리비와 ⚡ 현장 퀵 뷰에서 [🖨️ 감열 출력]을 누르면 이 창이 뜹니다.
   · 종이: 삼성전자서비스 80mm 감열지(인쇄 폭 72mm). 표 서식은 동료가 쓰던 감열지 양식 그대로 —
       예상 수리비용 안내 / 모델 / 수리비용(기본·리퍼·단품) / 수리부품 / 리퍼 안내 / 단품 안내
   · 금액은 부르는 쪽이 정해서 넘깁니다(이 파일은 계산하지 않습니다):
       base   기본 — 지금 선택한 부품의 고객 부담액(동시교체 공임 차감·삼케플/임직원 할인 반영)
       refurb 리퍼 — 그 기종에 refurbD(리퍼자재) 값이 있으면 금액, 없으면 X
       octa   단품 — 그 기종에 octa(옥타 단품수리) 값이 있으면 금액, 없으면 X
   · 화면에서는 실제 72mm 폭 그대로 미리보기를 띄우고, [🖨️ 바로 인쇄]로 인쇄 창을 엽니다.
     인쇄할 때는 body 에 rcpt-print 를 붙여 이 종이 말고는 아무것도 찍히지 않게 합니다
     (@page size:80mm auto · margin:2mm 2mm 6mm). 다녀오면 afterprint 에서 스스로 뗍니다.
   · v209: 실제 출력물에서 가는 선·작은 글씨가 흐리게 찍혔고 맨 아래 기준 문구가 절단선에 잘렸습니다.
     라벨의 물음표·콜론을 없애고, 글자 크기·굵기와 표 선을 올렸습니다(css/app.css 의 .rcpt-paper 참고).
   · 서버로 보내는 값은 없습니다. 화면에 보이는 금액만 종이에 옮겨 적습니다. */
(function(){
  'use strict';
  var wrap = document.getElementById('rcptWrap');
  if(!wrap) return;
  var paperEl = document.getElementById('rcptPaper');
  var printEl = document.getElementById('rcptPrint');
  var closeEl = document.getElementById('rcptClose');
  var xEl = document.getElementById('rcptX');
  var scrimEl = document.getElementById('rcptScrim');

  var last = null, prevFocus = null, offTimer = 0;

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function won(n){ return (Number(n) || 0).toLocaleString('ko-KR'); }
  /* 금액 칸 — 값이 없으면 X (감열지 양식과 같음) */
  function money(v){
    var n = Number(v) || 0;
    return n > 0 ? (won(n) + '원') : 'X';
  }

  /* 표 한 장 — 위에서 아래로: 제목 · 모델 · 수리비용 3줄 · 수리부품 · 리퍼 안내 · 단품 안내
     (v209: 라벨의 물음표·콜론을 덜어 내고, 금액은 오른쪽 정렬 · 굵은 글씨로) */
  function build(d){
    d = d || {};
    var parts = (d.parts && d.parts.length) ? d.parts.join(', ') : '—';
    var modelLine = String(d.model || '') + (d.name ? ' · ' + d.name : '');
    var basis = (d.basis || []).filter(function(t){ return !!t; });
    var h = '<table class="rc-tbl" aria-label="예상 수리비용 안내">' +
      '<colgroup><col class="rc-c1"><col class="rc-c2"><col></colgroup>' +
      '<tr><td class="rc-t" colspan="3">예상 수리비용 안내</td></tr>' +
      '<tr><td class="rc-l rc-nw">모델</td><td class="rc-m" colspan="2">' + esc(modelLine) + '</td></tr>' +
      '<tr><td class="rc-l rc-mid" rowspan="3">수리비용</td>' +
        '<td class="rc-l rc-k">기본</td><td class="rc-num">' + money(d.base) + '</td></tr>' +
      '<tr><td class="rc-l rc-k">리퍼</td><td class="rc-num">' + money(d.refurb) + '</td></tr>' +
      '<tr><td class="rc-l rc-k">단품</td><td class="rc-num">' + money(d.octa) + '</td></tr>' +
      '<tr><td class="rc-l rc-nw">수리부품</td><td class="rc-parts" colspan="2">' + esc(parts) + '</td></tr>' +
      '<tr><td class="rc-l rc-nw">리퍼 안내</td><td class="rc-d" colspan="2">' +
        '회수부품을 가공해 신품과 동등한 성능·품질로 개선한 부품</td></tr>' +
      '<tr><td class="rc-l rc-nw">단품 안내</td><td class="rc-d" colspan="2">' +
        '디스플레이 파손 시, 디스플레이 패널 등 필요한 부품만 선별 교체하는 방식 (수리시간 상승)</td></tr>' +
      '</table>';
    if(basis.length){
      h += '<div class="rc-basis">' + basis.map(function(t){ return '<p>※ ' + esc(t) + '</p>'; }).join('') + '</div>';
    }
    return h;
  }

  function open(d){
    last = d || null;
    prevFocus = document.activeElement;
    if(paperEl) paperEl.innerHTML = build(last);
    wrap.hidden = false;
    try{ document.body.classList.add('rcpt-open'); }catch(e){}
    try{ if(printEl) printEl.focus({ preventScroll:true }); }catch(e){}
    if(scrimEl) scrimEl.scrollTop = 0;
  }
  function close(){
    if(wrap.hidden) return;
    wrap.hidden = true;
    try{ document.body.classList.remove('rcpt-open'); }catch(e){}
    if(prevFocus && prevFocus.focus){ try{ prevFocus.focus({ preventScroll:true }); }catch(e){} }
    prevFocus = null;
  }

  /* 인쇄 — 이 종이만 남기고(body.rcpt-print) 인쇄 창을 엽니다.
     · @page(80mm 롤 · 여백 2mm)는 인쇄할 때만 <style> 로 넣습니다 — 앱 화면을 그냥 Ctrl+P 로
       찍을 때까지 80mm 롤로 바꿔 버리지 않게 하려고 파일에 상수로 두지 않았습니다.
     · afterprint 로 돌아오면 class·@page 를 떼고, 오지 않는 브라우저를 위해 60초 뒤에도 뗍니다. */
  function doPrint(){
    if(wrap.hidden) return;
    document.body.classList.add('rcpt-print');
    var pageStyle = document.getElementById('rcptPageStyle');
    if(!pageStyle){
      pageStyle = document.createElement('style');
      pageStyle.id = 'rcptPageStyle';
      pageStyle.textContent = '@page{size:80mm auto;margin:2mm 2mm 6mm}'
        + '@media print{html,body{width:76mm}}';
      document.head.appendChild(pageStyle);
    }
    var off = function(){
      document.body.classList.remove('rcpt-print');
      var st = document.getElementById('rcptPageStyle');
      if(st && st.parentNode) st.parentNode.removeChild(st);
      clearTimeout(offTimer);
      offTimer = 0;
      window.removeEventListener('afterprint', off);
    };
    window.addEventListener('afterprint', off);
    clearTimeout(offTimer);
    offTimer = setTimeout(off, 60000);
    /* 화면이 인쇄용 배치로 한 번 그려진 뒤 인쇄 창을 엽니다 */
    setTimeout(function(){
      try{ window.print(); }catch(e){ off(); }
    }, 60);
  }

  if(printEl) printEl.addEventListener('click', doPrint);
  if(closeEl) closeEl.addEventListener('click', close);
  if(xEl) xEl.addEventListener('click', close);
  if(scrimEl) scrimEl.addEventListener('click', close);
  document.addEventListener('keydown', function(e){
    if(wrap.hidden) return;
    if(e.key === 'Escape' || e.key === 'Esc'){
      /* 아래에 겹쳐 있는 퀵 뷰까지 함께 닫히지 않게 여기서 멈춥니다 */
      e.preventDefault();
      if(e.stopImmediatePropagation) e.stopImmediatePropagation();
      close();
    }
  });

  window.__receipt = {
    open: open,
    close: close,
    print: doPrint,
    isOpen: function(){ return !wrap.hidden; },
    paper: function(){ return paperEl ? (paperEl.innerText || '').trim() : ''; },
    html: function(){ return paperEl ? paperEl.innerHTML : ''; },
    last: function(){ return last; }
  };
})();
