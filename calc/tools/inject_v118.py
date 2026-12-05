#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""index.html 에 v118 — ⚡ 충전·급방전 — 을 넣습니다.

  1) 01 계산기 + 타이머 : 창 폭 660px(DPI 배율 적용 기본 큰 창)부터 좌우 나란히
  2) 09 업무교육자료 > 다섯 번째 하위 메뉴 ⚡ 충전·급방전 (카드 10개 · 4분류)
  3) 앱 버전 v118 · sw.js 캐시 v118

  python3 tools/inject_v118.py
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CALC = os.path.abspath(os.path.join(HERE, '..'))
INDEX = os.path.join(CALC, 'index.html')
SW = os.path.join(CALC, 'sw.js')
VERJSON = os.path.join(CALC, 'launcher-version.json')
CARDS = os.path.join(HERE, 'edu-charge.html')

# ── 1. 계산기 + 타이머 : 660px 부터 나란히 ──────────────────────────────
LAYOUT_OLD = """  /* 창 폭 860px 부터는 계산기 오른쪽 빈 자리에 나란히 (계산기 560px 는 그대로) */
  @media (min-width:860px){"""

LAYOUT_NEW = """  /* v118 — Windows DPI 배율이 걸린 기본 큰 창은 창 폭이 680~840px 로 보입니다.
     그래서 660px 부터는 무조건 계산기(왼쪽) + 타이머(오른쪽) 나란히 놓습니다.
     660~859px 는 계산기가 100% 높이를 그대로 쓰고, 타이머가 남는 폭(최소 260px)을 차지합니다. */
  @media (min-width:660px) and (max-width:859.98px){
    .calc{padding:0 10px calc(12px + env(safe-area-inset-bottom))}
    .calc-body{flex-direction:row;align-items:stretch;justify-content:center;gap:10px;overflow-y:auto}
    .calc-main{flex:1 1 56%;width:auto;max-width:560px;min-width:0;height:100%;align-self:stretch}
    .tmr{flex:0 0 clamp(260px,34vw,320px);width:auto;max-width:none;margin-top:0;min-height:0;
      overflow-y:auto;padding:1px 1px 2px;scrollbar-width:none;overscroll-behavior:contain}
    .tmr::-webkit-scrollbar{display:none}
    .tmr-sub{display:none}
  }
  /* 창 폭 860px 부터는 계산기 오른쪽 빈 자리에 나란히 (계산기 560px 는 그대로) */
  @media (min-width:860px){"""

TM860_OLD = "    .tmr{flex:1 1 auto;width:auto;max-width:none;margin-top:0;min-height:0;overflow-y:auto;padding:1px 1px 2px;\n"
TM860_NEW = "    .tmr{flex:1 1 auto;width:auto;max-width:none;min-width:260px;margin-top:0;min-height:0;overflow-y:auto;padding:1px 1px 2px;\n"

SHELL_OLD = """  @media (min-width:760px){
    .shell{max-width:860px}
    body.wide .shell{max-width:1040px}
  }
"""

SHELL_NEW = """  /* v118 — 660~759px(DPI 배율 창)에서도 860px 짜리 큰 창 틀을 씁니다 */
  @media (min-width:660px){
    .shell{max-width:860px}
    body.wide .shell{max-width:1040px}
  }
  @media (min-width:760px){
    .shell{max-width:860px}
    body.wide .shell{max-width:1040px}
  }
"""

# ── 2. 충전·급방전 CSS ──────────────────────────────────────────────────
CSS = r"""  /* ══════════ 9페이지 > 충전·급방전 (v118) ══════════ */
  #eduSearchCharge[hidden],#eduCharge[hidden]{display:none!important}
  .chg-tools{flex:none;display:flex;flex-direction:column;gap:6px}
  #chgQ{width:100%;height:38px;border-radius:11px;padding:0 32px 0 30px;
    border:1px solid rgba(30,86,196,.22);background:rgba(255,255,255,.94);color:var(--ink);
    font:inherit;font-size:12.5px;font-weight:700;letter-spacing:-.01em;
    -webkit-appearance:none;appearance:none;box-shadow:inset 0 1px 2px rgba(24,52,110,.05)}
  #chgQ::placeholder{color:var(--ink-faint);font-weight:600;font-size:11px;letter-spacing:-.02em}
  #chgQ:focus{outline:none;border-color:rgba(30,86,196,.65);background:#fff;box-shadow:0 0 0 3px rgba(30,86,196,.12)}
  .chg-filter{display:flex;gap:5px;flex-wrap:wrap}
  .chg-filter .rschip{height:25px;padding:0 9px;font-size:10px}
  .chg-filter .rschip[data-cat="ctype"]{background:#EEF6FF;border-color:#C6DDF6;color:#15559B}
  .chg-filter .rschip[data-cat="diag"]{background:#FDF0F3;border-color:#F1CBD4;color:#B32A46}
  .chg-filter .rschip[data-cat="life"]{background:#EFF9F3;border-color:#C9E6D5;color:#1E7A45}
  .chg-filter .rschip[data-cat="table"]{background:#FFF8E3;border-color:#EFDDA8;color:#8A6410}
  .chg-filter .rschip.on{color:#fff;border-color:transparent;box-shadow:0 4px 10px -8px rgba(24,52,110,.85)}
  .chg-filter .rschip[data-cat=""].on{background:linear-gradient(180deg,var(--accent-2),var(--accent))}
  .chg-filter .rschip[data-cat="ctype"].on{background:#1F6FB2}
  .chg-filter .rschip[data-cat="diag"].on{background:#C94961}
  .chg-filter .rschip[data-cat="life"].on{background:#2E9A63}
  .chg-filter .rschip[data-cat="table"].on{background:#B58A12}
  .chg-list{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
  @media (min-width:700px){ .chg-list{grid-template-columns:minmax(0,1fr) minmax(0,1fr)} }
  .chg-card{--chg-c:#1F6FB2;--chg-bg:#EEF6FF;--chg-line:#C6DDF6;
    background:var(--card);border:1px solid var(--line);border-left:3px solid var(--chg-c);
    border-radius:12px;padding:9px 11px 10px;box-shadow:var(--shadow);
    display:flex;flex-direction:column;gap:6px;min-width:0}
  .chg-card[data-cat="diag"]{--chg-c:#C94961;--chg-bg:#FDF0F3;--chg-line:#F1CBD4}
  .chg-card[data-cat="life"]{--chg-c:#2E9A63;--chg-bg:#EFF9F3;--chg-line:#C9E6D5}
  .chg-card[data-cat="table"]{--chg-c:#B58A12;--chg-bg:#FFF8E3;--chg-line:#EFDDA8}
  .chg-card[hidden]{display:none!important}
  .chg-card.wide{grid-column:1/-1}
  .chg-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  .chg-no{flex:none;min-width:20px;height:20px;padding:0 6px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;
    background:var(--chg-bg);border:1px solid var(--chg-line);color:var(--chg-c);
    font-size:9.5px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
  .chg-title{flex:1 1 auto;min-width:0;font-size:12.4px;font-weight:900;letter-spacing:-.03em;color:var(--ink)}
  .chg-flag{flex:none;font-size:9px;font-weight:900;border-radius:6px;padding:2px 6px;letter-spacing:-.01em;
    background:var(--chg-bg);color:var(--chg-c)}
  .chg-lead{margin:0;font-size:11.3px;line-height:1.55;font-weight:700;color:var(--ink-2);word-break:keep-all}
  .chg-lead b{color:var(--ink);font-weight:800}
  .chg-sub{margin:2px 0 0;font-size:10.4px;font-weight:900;color:#1A4AAE;letter-spacing:-.02em}
  .chg-sub em{font-style:normal;font-size:9.3px;font-weight:700;color:var(--ink-faint);margin-left:4px}
  .chg-rows{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:0}
  .chg-rows li{display:flex;gap:8px;align-items:baseline;padding:3px 0;border-top:1px solid rgba(30,86,196,.08);
    font-size:11px;line-height:1.5;font-weight:600;color:var(--ink-2);word-break:keep-all;min-width:0}
  .chg-rows li b{flex:0 0 96px;font-size:10.6px;font-weight:800;color:var(--ink);letter-spacing:-.02em}
  .chg-rows li span{flex:1 1 auto;min-width:0}
  .chg-rows li span b{font-weight:800;color:var(--ink)}
  .chg-dot{display:inline-block;width:8px;height:8px;border-radius:3px;margin-right:5px;vertical-align:1px}
  .chg-box{margin:0;border-radius:9px;padding:6px 8px 7px;font-size:10.8px;line-height:1.5;font-weight:600;
    color:var(--ink-2);word-break:keep-all}
  .chg-box > b{display:block;margin-bottom:3px;font-size:9.5px;font-weight:900;letter-spacing:-.01em}
  .chg-box p{margin:0}
  .chg-box p + p{margin-top:2px}
  .chg-box p b{color:var(--ink);font-weight:800}
  .chg-box.info{background:rgba(30,86,196,.045);border:1px solid rgba(30,86,196,.12)}
  .chg-box.info > b{color:#1E4FA8}
  .chg-box.warn{background:#FDF0F3;border:1px dashed #F1CBD4}
  .chg-box.warn > b{color:#B32A46}
  .chg-box.note{background:#FFFBF0;border:1px dashed #EFDDA8}
  .chg-box.note > b{color:#8A6410}
  .chg-card .edu-fig{margin:2px 0 0}
  .chg-card .edu-fig svg{max-width:100%}
  .chg-tbl{width:100%;border-collapse:collapse;font-size:10.6px;table-layout:fixed}
  .chg-tbl th{background:var(--chg-bg);color:var(--chg-c);font-size:9.6px;font-weight:900;letter-spacing:-.02em;
    padding:4px 6px;border:1px solid var(--chg-line);text-align:left;word-break:keep-all}
  .chg-tbl td{padding:4px 6px;border:1px solid rgba(30,86,196,.12);font-weight:600;color:var(--ink-2);
    line-height:1.45;word-break:keep-all;vertical-align:top}
  .chg-tbl td:first-child{font-weight:800;color:var(--ink);white-space:nowrap}
  .chg-tbl .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  .chg-tbl .pass{color:#1E7A45;font-weight:900}
  .chg-tbl .ready{color:#8A6410;font-weight:900}
  .chg-tbl.w2 th:first-child{width:23%}
  .chg-tbl.w3 th:nth-child(1){width:52%}
  .chg-tbl.w3 th:nth-child(2){width:26%}
  .chg-tbl.w3 th:nth-child(3){width:22%}

"""

CSS_ANCHOR = "  .edu-lb{position:fixed;"

HIDDEN_OLD = '#eduSearchDebug[hidden],#eduDebug[hidden]{display:none!important}\n'
HIDDEN_NEW = (HIDDEN_OLD +
              '  #eduSearchCharge[hidden],#eduCharge[hidden]{display:none!important}\n')

# ── 3. 하위 메뉴 · 검색 · 패널 ──────────────────────────────────────────
ETAB_OLD = ('        <button class="etab" type="button" role="tab" aria-selected="false" data-edu="debug">'
            '📡 디버그(송수신)</button>\n')
ETAB_NEW = ETAB_OLD + ('        <button class="etab" type="button" role="tab" aria-selected="false" data-edu="charge">'
                       '⚡ 충전·급방전</button>\n')

TOOLS = r"""      <!-- v118 · 충전·급방전 검색·분류 필터 -->
      <div class="chg-tools" id="eduSearchCharge" hidden>
        <div class="edu-search">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
          <input id="chgQ" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="키워드 검색 예: VBUS, 물기, ASOC, AICL, 급방전" aria-label="충전·급방전 검색">
          <button class="inf-clear" type="button" id="chgClear" aria-label="검색어 지우기">✕</button>
        </div>
        <div class="chg-filter rs-filter" role="group" aria-label="분류 필터">
          <button class="rschip on" type="button" data-cat="" aria-pressed="true">전체 <b>10</b></button>
          <button class="rschip" type="button" data-cat="ctype" aria-pressed="false">C타입·물기감지 <b>2</b></button>
          <button class="rschip" type="button" data-cat="diag" aria-pressed="false">그래프·충전진단 <b>4</b></button>
          <button class="rschip" type="button" data-cat="life" aria-pressed="false">수명(ASOC)·유발앱 <b>2</b></button>
          <button class="rschip" type="button" data-cat="table" aria-pressed="false">Component·발열표 <b>2</b></button>
        </div>
      </div>

"""

TOOLS_OLD = """      <div class="edu-tabs" role="tablist" aria-label="업무교육자료 하위 메뉴">
"""

TOOLS_NEW = TOOLS + TOOLS_OLD

DB_END = """          <p class="edu-empty" id="dbEmpty" hidden><b>해당 항목이 없습니다</b><span>다른 지표·코드·증상으로 찾아보세요 — 예: RSRP, ESM CAUSE, 1350, 송화 묵음</span></p>
        </div>
"""

PANEL = """
        <!-- ══════════════════ 09 업무교육자료 > ⚡ 충전·급방전 (v118) ══════════════════ -->
        <div id="eduCharge" role="tabpanel" aria-label="충전·급방전" hidden>
          <div class="chg-list" id="chgList">
__CARDS__
          </div>
          <p class="edu-empty" id="chgEmpty" hidden><b>해당 항목이 없습니다</b><span>다른 키워드로 찾아보세요 — 예: VBUS, 물기, ASOC, AICL, 급방전</span></p>
        </div>
"""

# ── 4. JS ──────────────────────────────────────────────────────────────
JS_ANCHOR = """  drawDebug();
"""

JS = """
  /* ── v118 충전·급방전 — 키워드 검색 + 4분류 필터 ── */
  var chgQ = document.getElementById('chgQ');
  var chgClear = document.getElementById('chgClear');
  var chgEmpty = document.getElementById('chgEmpty');
  var chgTools = document.getElementById('eduSearchCharge');
  var chgPanel = document.getElementById('eduCharge');
  var chgCards = Array.prototype.slice.call(page.querySelectorAll('.chg-card'));
  var chgChips = chgTools ? Array.prototype.slice.call(chgTools.querySelectorAll('.rschip')) : [];
  var chgCat = '';

  function drawCharge(){
    var key = norm(chgQ ? chgQ.value : '');
    var shown = 0;
    chgCards.forEach(function(c){
      var okCat = !chgCat || c.getAttribute('data-cat') === chgCat;
      var okKey = !key || norm(c.getAttribute('data-k') + ' ' + c.textContent).indexOf(key) >= 0;
      var hit = okCat && okKey;
      c.hidden = !hit;
      if(hit) shown++;
    });
    if(chgEmpty) chgEmpty.hidden = shown !== 0;
    if(chgClear) chgClear.classList.toggle('on', !!(chgQ && chgQ.value));
    chgChips.forEach(function(ch){
      var on = (ch.getAttribute('data-cat') || '') === chgCat;
      ch.classList.toggle('on', on);
      ch.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if(tab === 'charge'){
      countEl.textContent = (key || chgCat)
        ? (shown + '개 카드 · ' + chgCards.length + '개 중')
        : ('전체 ' + chgCards.length + '개 카드');
    }
  }
  if(chgQ){
    chgQ.addEventListener('input', drawCharge);
    chgQ.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ chgQ.value = ''; drawCharge(); } });
    chgQ.addEventListener('focus', function(){ setTimeout(function(){ try{ chgQ.select(); }catch(e){} }, 0); }, { once: true });
  }
  if(chgClear) chgClear.addEventListener('click', function(){ chgQ.value = ''; chgQ.focus(); drawCharge(); });
  chgChips.forEach(function(ch){
    ch.addEventListener('click', function(){ chgCat = ch.getAttribute('data-cat') || ''; drawCharge(); });
  });
  drawCharge();
"""

SETTAB_OLD = """  function setTab(name){
    tab = (name === 'reset' || name === 'log' || name === 'debug') ? name : 'basic';
    etabs.forEach(function(b){
      var on = b.getAttribute('data-edu') === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if(basicPanel) basicPanel.hidden = tab !== 'basic';
    if(resetPanel) resetPanel.hidden = tab !== 'reset';
    if(logPanel) logPanel.hidden = tab !== 'log';
    if(dbPanel) dbPanel.hidden = tab !== 'debug';
    if(basicTools) basicTools.hidden = tab !== 'basic';
    if(resetTools) resetTools.hidden = tab !== 'reset';
    if(logTools) logTools.hidden = tab !== 'log';
    if(dbTools) dbTools.hidden = tab !== 'debug';
    if(titleEl) titleEl.textContent = (tab === 'reset') ? '업무교육자료 · 진단툴 (리셋 코드)'
      : (tab === 'log') ? '업무교육자료 · 상황별 로그분석'
      : (tab === 'debug') ? '업무교육자료 · 디버그(송수신)' : '업무교육자료 · 휴대폰 기초';
    if(noteEl) noteEl.textContent = (tab === 'reset') ? '14개 코드 · 3분류'
      : (tab === 'log') ? '19개 카드 · 5분류'
      : (tab === 'debug') ? '17개 카드 · 5분류' : '88항목 · 도해 8종';
    if(scrollEl) scrollEl.scrollTop = 0;
    if(tab === 'reset') drawReset(); else if(tab === 'log') drawLog();
    else if(tab === 'debug') drawDebug(); else draw();
  }
"""

SETTAB_NEW = """  function setTab(name){
    tab = (name === 'reset' || name === 'log' || name === 'debug' || name === 'charge') ? name : 'basic';
    etabs.forEach(function(b){
      var on = b.getAttribute('data-edu') === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if(basicPanel) basicPanel.hidden = tab !== 'basic';
    if(resetPanel) resetPanel.hidden = tab !== 'reset';
    if(logPanel) logPanel.hidden = tab !== 'log';
    if(dbPanel) dbPanel.hidden = tab !== 'debug';
    if(chgPanel) chgPanel.hidden = tab !== 'charge';
    if(basicTools) basicTools.hidden = tab !== 'basic';
    if(resetTools) resetTools.hidden = tab !== 'reset';
    if(logTools) logTools.hidden = tab !== 'log';
    if(dbTools) dbTools.hidden = tab !== 'debug';
    if(chgTools) chgTools.hidden = tab !== 'charge';
    if(titleEl) titleEl.textContent = (tab === 'reset') ? '업무교육자료 · 진단툴 (리셋 코드)'
      : (tab === 'log') ? '업무교육자료 · 상황별 로그분석'
      : (tab === 'debug') ? '업무교육자료 · 디버그(송수신)'
      : (tab === 'charge') ? '업무교육자료 · 충전·급방전' : '업무교육자료 · 휴대폰 기초';
    if(noteEl) noteEl.textContent = (tab === 'reset') ? '14개 코드 · 3분류'
      : (tab === 'log') ? '19개 카드 · 5분류'
      : (tab === 'debug') ? '17개 카드 · 5분류'
      : (tab === 'charge') ? '10개 카드 · 4분류' : '88항목 · 도해 8종';
    if(scrollEl) scrollEl.scrollTop = 0;
    if(tab === 'reset') drawReset(); else if(tab === 'log') drawLog();
    else if(tab === 'debug') drawDebug(); else if(tab === 'charge') drawCharge(); else draw();
  }
"""

NOTE = ("런처 v90 · 웹 v118 — 09 업무교육자료에 다섯 번째 하위 메뉴 「⚡ 충전·급방전」을 넣었습니다. "
        "C Type 단자 핀맵(A1~A12 · B1~B12)과 물기 감지 알고리즘(DET·CC·SBU 수분 저항·전압/전류 차단)을 도해 2종으로 그리고, "
        "진단툴 충전 전류 테스트(일반형·고속형·초고속형·무선형·WPS)와 배터리 소모 그래프 읽는 법(발열 빨강 · 급방전 초록 · 드래그 확대 · 동기화 경로), "
        "새벽 백그라운드 앱(예: 카카오페이지 -32.00 mA)과 최근 1주 사용현황·급방전 유발 앱, "
        "배터리 수명 ASOC·충방전 횟수와 교체 안내 기준(85% 이하 또는 500회 이상), AICL 충전기·케이블 노후 진단(IF CON 확인), "
        "Component 14항목 표와 발열 4항목 표를 카드 10개로 정리했습니다. 검색창과 분류 칩(전체 · C타입·물기감지 · 그래프·충전진단 · 수명(ASOC)·유발앱 · Component·발열표)으로 바로 찾습니다. "
        "01 계산기·타이머는 Windows DPI 배율이 걸린 기본 큰 창(내부 폭 680~840px)에서도 계산기 왼쪽·타이머 오른쪽으로 나란히 놓이도록 고쳤습니다(660px 이상). 계산기 크기는 그대로입니다.")


def must(src, old, new, label):
    n = src.count(old)
    if n != 1:
        raise SystemExit('%s: 기준 문자열이 %d개입니다 (1개여야 함)' % (label, n))
    return src.replace(old, new, 1)


def main():
    html = open(INDEX, encoding='utf-8').read()
    if 'id="eduCharge"' in html:
        raise SystemExit('이미 v118 패널이 들어 있습니다 — 되돌린 뒤 다시 실행하세요')

    cards = open(CARDS, encoding='utf-8').read().rstrip('\n')

    # 1) 계산기 + 타이머 레이아웃
    html = must(html, LAYOUT_OLD, LAYOUT_NEW, '타이머 860 미디어쿼리')
    html = must(html, SHELL_OLD, SHELL_NEW, 'shell 760 미디어쿼리')
    html = must(html, TM860_OLD, TM860_NEW, '860 타이머 최소 폭')

    # 2) CSS
    html = must(html, CSS_ANCHOR, CSS + CSS_ANCHOR, 'CSS 기준점')
    html = must(html, HIDDEN_OLD, HIDDEN_NEW, '숨김 규칙')

    # 3) 하위 메뉴 · 검색 · 패널
    html = must(html, ETAB_OLD, ETAB_NEW, '하위 메뉴 버튼')
    html = must(html, TOOLS_OLD, TOOLS_NEW, '검색 자리')
    html = must(html, DB_END, DB_END + PANEL.replace('__CARDS__', cards), '디버그 패널 끝')

    # 4) JS
    html = must(html, JS_ANCHOR, JS_ANCHOR + JS, 'drawDebug 끝')
    html = must(html, SETTAB_OLD, SETTAB_NEW, 'setTab')

    # 5) 버전
    if html.count("var VER = 'v117';") != 2:
        raise SystemExit("VER 두 곳을 찾지 못했습니다 (실제 %d)" % html.count("var VER = 'v117';"))
    html = html.replace("var VER = 'v117';", "var VER = 'v118';")
    html = must(html, '<dd id="amVer">v117</dd>', '<dd id="amVer">v118</dd>', 'amVer')
    open(INDEX, 'w', encoding='utf-8').write(html)

    sw = open(SW, encoding='utf-8').read()
    sw = must(sw, "const CACHE = 'sangrok-calc-v117';", "const CACHE = 'sangrok-calc-v118';", 'sw CACHE')
    open(SW, 'w', encoding='utf-8').write(sw)

    ver = json.load(open(VERJSON, encoding='utf-8'))
    old = ver.get('note', '')
    m = re.match(r'^런처 v90 · 웹 v117 — (.*)$', old, re.S)
    body = m.group(1) if m else old
    ver['note'] = NOTE + ' 이전 v117 설명 — ' + body
    json.dump(ver, open(VERJSON, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    print('OK  v118 주입 — 충전·급방전 카드 %d개' % html.count('<article class="chg-card'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
