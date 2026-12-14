
/* ══════════════════ v208 · 80mm 감열지 예상수리비 출력 ══════════════════
   · 02 예상수리비와 ⚡ 현장 퀵 뷰에서 [🖨️ 감열 출력]을 누르면 이 창이 뜹니다.
   · 종이: 삼성전자서비스 80mm 감열지(인쇄 폭 72mm). 표 서식은 동료가 쓰던 감열지 양식 그대로 —
       예상 수리비용 안내 / 모델 / 수리비용 / 수리부품, 그리고 표 아래 ※ 단품 주석
   · 금액은 부르는 쪽이 정해서 넘깁니다(이 파일은 계산하지 않습니다).
     넘기는 값(v210):
       model·name      기종 코드·이름
       total           지금 화면의 고객 부담액(할인·동시교체 차감 반영)
       items           [{label, amount}] 선택한 부품별 금액 — 2개 이상이면 표에 내역으로 폅니다
       discount        {label, amount} 동시교체 공임 통합 차감(없으면 null)
       deduct          [{label, amount}] 부품값에서 빠지는 항목 — 후면커버 KIT · 메인+서브 KIT 제외 등(v2222·v2224, 없으면 null)
       adj             {label, amount} 삼케플 자기부담금·임직원 할인 차감(02 화면용, 없으면 null)
       screen          액정을 골랐을 때만 {two, ret, keep} — two 면 반납가/미반납가 비교
       useRet          액정 반납 조건을 쓰고 있는지(반납가/미반납가 줄에 '적용' 표시)
       refurb           리퍼 금액 — v220부터 늘 0(리퍼는 표시하지 않음)
       octa            옥타 단품수리 금액(이 기종에 없으면 0)
       parts           수리부품 이름 목록
       basis           표 아래 조건 줄(※ …)
   · v209: 실제 출력물에서 가는 선·작은 글씨가 흐리게 찍혔고 맨 아래 기준 문구가 절단선에 잘렸습니다.
     라벨의 물음표·콜론을 없애고, 글자 크기·굵기와 표 선을 올렸습니다(css/app.css 의 .rcpt-paper 참고).
   · v210: 박성현 님 제안대로 표를 '그 상황에 맞게' 동적으로 —
       ① 액정 + 단품이 있는 기종 → 표에는 기본 금액만, 단품 금액은 표 아래 ※ 주석
       ② 액정인데 리퍼·단품이 없는 기종 → 대신 반납가 · 미반납가 비교
       ③ 여러 부품(또는 액정이 아닌 부품) → 부품별 내역 · 동시교체 할인 · 총 합계
       값이 없는 행은 안내 줄까지 함께 빠지고, '수리비용' 칸 rowspan 도 실제 줄 수에 맞춥니다.
     표 아래에는 공식 견적서의 '※ 제품 수리 시 유의사항' 세 줄을 늘 넣습니다.
   · v211: 리퍼·단품 설명은 표 안의 행에서 빼서 표 아래 ※ 주석으로 내렸습니다(박성현 님 제안).
     표에는 모델 · 수리비용(내역 + 리퍼/단품 가격) · 수리부품만 남아 80mm 종이에서 훨씬 짧고,
     '※ 리퍼: …' '※ 단품: …' 주석이 '※ 제품 수리 시 유의사항' 바로 위에 이어집니다.
   · v212: 리퍼·단품 '가격 행'까지 표에서 완전히 뺐습니다(승규 님 지시). 리퍼·단품이 있는 기종에서
     액정을 골라도 표의 수리비용 칸에는 고른 부품 금액(내역·할인·총 합계)만 남고,
     비교 머리줄과 '리퍼' '단품' 가격 줄은 표에 없습니다. 대신 표 아래 ※ 주석에
       ※ 리퍼: <strong>203,000원</strong> (회수부품을 가공해 신품과 동등한 성능·품질로 개선한 부품)
       ※ 단품: <strong>261,000원</strong> (디스플레이 파손 시 필요한 부품만 선별 교체, 수리시간 상승)
     처럼 금액을 굵게 앞세워 한눈에 들어오게 적습니다. 액정 단독 + 리퍼·단품이 없는 기종의
     반납가(적용)/미반납가 비교는 예전 그대로 표 안에 둡니다(비교할 값이 그것뿐이라서).
   · v220: 승규 님 지시("리퍼비용 아예빼자. 적용되는모델도 몇개없으니까. 단품은 적용되는 모델만 지금처럼 나오게해줘")로
     리퍼 금액을 완전히 빼었습니다. 표 아래 '※ 리퍼: …' 주석은 사라지고,
     '※ 단품: <strong>261,000원</strong>' 줄은 octa 값이 있는 기종에서만 지금처럼 남습니다.
     액정 단독 + 단품이 없는 기종의 반납가/미반납가 비교도 예전 그대로입니다.
   · v221: 전면(메인) 액정과 옥타 단품수리는 대체 수리라 한 표에 같이 들어가지 않습니다.
     (표 안에 둘 다 들어가던 것을 승규 님이 지적 — "밑에 주석에되어있잖아") 액정을 골랐으면
     액정 금액만 표에, 단품 금액은 표 아래 ※ 주석으로만 나가고, 넘어온 항목에서도 한 번 더 거릅니다.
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
  /* 금액 칸 — 0 이면 X (감열지 양식과 같음) */
  function money(v){
    var n = Number(v) || 0;
    return n > 0 ? (won(n) + '원') : 'X';
  }
  /* 내역 줄 금액 — 차감은 -7,500원 처럼 앞에 마이너스 */
  function signed(v){
    var n = Number(v) || 0;
    if(n < 0) return '-' + won(-n) + '원';
    return money(n);
  }

  /* 표 아래 유의사항 — 공식 견적서의 '※ 제품 수리 시 유의사항' 그대로 */
  var NOTICE = [
    '상기 비용은 예상 금액으로 실제 수리 시 비용과 다를 수 있습니다.',
    '사전 부품예약: 고객센터 1588-3366',
    '전국 서비스센터 수리비(부품비)는 동일하며 정찰제 운영됩니다.'
  ];

  /* 수리비용 칸의 한 줄 — 라벨 · 금액 (sec 는 두 칸을 합친 작은 안내 머리) */
  function rowHtml(r){
    if(r.sec) return '<td class="rc-sec" colspan="2">' + esc(r.lb) + '</td>';
    var lc = 'rc-l ' + (r.cls || 'rc-k') + (r.total ? ' rc-total' : '');
    var ac = 'rc-num' + (r.v < 0 ? ' rc-neg' : '') + (r.total ? ' rc-sum' : '');
    return '<td class="' + lc + '">' + esc(r.lb) + '</td><td class="' + ac + '">' + signed(r.v) + '</td>';
  }

  /* 표 한 장 — 위에서 아래로:
       제목 · 모델 · 수리비용(상황에 따라 1~3줄) · 수리부품
     단품 금액은 표가 아니라 아래 ※ 주석(basis)에서 그립니다(v212). 리퍼는 없습니다(v220). */
  function build(d){
    d = d || {};
    var items = (d.items || []).filter(function(it){ return it && Number(it.amount) > 0; });
    var screenSel = !!d.screen;
    var hasOcta = Number(d.octa) > 0;       /* 이 기종에 옥타 단품수리(octa) 값이 있을 때만 */
    /* ── v221 — 전면(메인) 액정과 옥타 단품수리는 대체 수리입니다(둘을 합쳐 수리하는 일이 없음).
       액정을 골랐는데 단품 항목이 함께 넘어오면 표(테두리 안)에서는 빼고, 표 아래
       ※ 단품 주석으로만 적습니다. 반대로 단품만 골랐으면 표에 그 금액이 그대로 나오고
       액정 비교가 아니라서 ※ 단품 주석은 겹치지 않습니다. */
    if(screenSel && hasOcta){
      items = items.filter(function(it){ return String(it.label || '').indexOf('옥타') < 0; });
    }
    /* v220 — 리퍼 금액은 받지 않습니다. 액정을 골랐으면 단품값이 있는 기종에서만 단품 안내 */
    var cmpRepair = screenSel && hasOcta;      /* 단품 비교 */
    var cmpReturn = screenSel && !cmpRepair && d.screen && d.screen.two
      && Number(d.screen.ret) > 0 && Number(d.screen.keep) > 0;   /* 반납가·미반납가 비교 */
    var total = Number(d.total) || 0;
    var adj = (d.adj && Number(d.adj.amount) > 0) ? d.adj : null;
    var itemized = items.length > 1;        /* 부품이 둘 이상이면 내역을 폅니다 */
    var useRet = d.useRet !== false;

    /* ── 수리비용 칸의 줄 ────────────────────────────────────────── */
    var rows = [];
    if(itemized){
      items.forEach(function(it){ rows.push({ lb: it.label, v: Number(it.amount), cls:'rc-nm' }); });
      if(d.discount && Number(d.discount.amount) > 0)
        rows.push({ lb: d.discount.label || '동시교체 할인', v: -Math.abs(Number(d.discount.amount)), cls:'rc-nm' });
      /* v2222 — 부품값에서 빠지는 항목(백글라스 테이프 KIT 제외 등)을 한 줄씩 */
      (d.deduct || []).forEach(function(x){
        if(x && Number(x.amount) > 0)
          rows.push({ lb: x.label || '부품 제외', v: -Math.abs(Number(x.amount)), cls:'rc-nm' });
      });
      if(adj)
        rows.push({ lb: adj.label, v: -Math.abs(Number(adj.amount)), cls:'rc-nm' });
      rows.push({ lb: adj ? '고객 부담가' : '총 합계', v: total, cls:'rc-nm', total:true });
    } else if(cmpReturn){
      rows.push({ lb: '반납가' + (useRet ? '(적용)' : ''), v: d.screen.ret, cls:'rc-k' });
      rows.push({ lb: '미반납가' + (useRet ? '' : '(적용)'), v: d.screen.keep, cls:'rc-k' });
    } else {
      /* 액정이 아닌 부품 하나만 골랐으면 라벨을 그 부품 이름으로 — 무엇을 고친 견적인지 바로 보이게 */
      rows.push({ lb: (items.length === 1 && !screenSel) ? (items[0].label || '기본') : '기본',
                  v: total, cls: (items.length === 1 && !screenSel) ? 'rc-nm' : 'rc-k' });
    }
    /* v212 — 단품 가격 행은 표에 넣지 않습니다(표 아래 ※ 주석으로).
       표의 수리비용 칸에는 지금 고른 부품 금액만 남습니다. 리퍼 행은 v220에서 없어졌습니다. */
    if(cmpReturn && itemized){
      rows.push({ lb:'액정 반납 조건 비교', sec:true });
      rows.push({ lb: '반납가' + (useRet ? '(적용)' : ''), v: d.screen.ret, cls:'rc-k' });
      rows.push({ lb: '미반납가' + (useRet ? '' : '(적용)'), v: d.screen.keep, cls:'rc-k' });
    }

    var parts = (d.parts && d.parts.length) ? d.parts.join(', ') : '—';
    var modelLine = String(d.model || '') + (d.name ? ' · ' + d.name : '');
    var h = '<table class="rc-tbl" aria-label="예상 수리비용 안내">' +
      '<colgroup><col class="rc-c1"><col class="rc-c2"><col class="rc-c3"></colgroup>' +
      '<tr><td class="rc-t" colspan="3">예상 수리비용 안내</td></tr>' +
      '<tr><td class="rc-l rc-nw">모델</td><td class="rc-m" colspan="2">' + esc(modelLine) + '</td></tr>' +
      '<tr><td class="rc-l rc-mid" rowspan="' + rows.length + '">수리비용</td>' + rowHtml(rows[0]) + '</tr>';
    for(var i = 1; i < rows.length; i++) h += '<tr>' + rowHtml(rows[i]) + '</tr>';
    h += '<tr><td class="rc-l rc-nw">수리부품</td><td class="rc-parts" colspan="2">' + esc(parts) + '</td></tr>';
    h += '</table>';

    /* 표 아래 조건 줄 — 반납가/미반납가를 비교하면 그 뜻을 여기서 설명합니다 */
    var basis = (d.basis || []).filter(function(t){ return !!t; });
    if(cmpReturn){
      basis = basis.filter(function(t){ return !/액정\s*(반납가|미반납가) 기준/.test(String(t)); });
      basis.push('반납가 기준: 파손 액정 반납 시 적용');
      basis.push('미반납가: 액정을 반납하지 않을 때 적용');
    }
    /* v220 — 리퍼 주석은 표 밖에서도 없앴습니다(리퍼 비용 제외).
       단품은 금액을 굵게(<strong>) 앞세우고 설명을 괄호로 붙입니다. */
    if(cmpRepair && hasOcta)
      basis.push({ html: '단품: <strong class="rc-fig">' + esc(money(d.octa)) + '</strong>'
        + ' (디스플레이 파손 시 필요한 부품만 선별 교체, 수리시간 상승)' });
    if(basis.length){
      h += '<div class="rc-basis">' + basis.map(function(t){
        /* 문자열은 그대로, {html} 로 넘어온 줄(단품 금액)은 굵은 금액을 살려 씁니다 */
        if(t && typeof t === 'object' && t.html) return '<p class="rc-fig-line">※ ' + t.html + '</p>';
        return '<p>※ ' + esc(t) + '</p>';
      }).join('') + '</div>';
    }
    h += '<div class="rc-notice"><p class="rc-notice-h">※ 제품 수리 시 유의사항</p>' +
      NOTICE.map(function(t){ return '<p class="rc-notice-i">· ' + esc(t) + '</p>'; }).join('') + '</div>';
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
