#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""index.html 에 v107 기능 — 09 업무교육자료 > 📋 상황별 로그분석 — 을 넣습니다.

  1) 하위 메뉴 세 번째 버튼 (📱 휴대폰 기초 / 🛠️ 진단툴 / 📋 상황별 로그분석)
  2) 검색창 + 분류 필터 칩
  3) tools/edu-log-analysis.html 카드 19개를 패널 안에 넣습니다
  4) 카드 CSS · 검색/필터 JS · 하위 메뉴 전환에 log 탭 연결
  5) 앱 버전 v107

  python3 tools/inject_v107.py
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CALC = os.path.abspath(os.path.join(HERE, '..'))
INDEX = os.path.join(CALC, 'index.html')
CARDS = os.path.join(HERE, 'edu-log-analysis.html')

CSS_ANCHOR = "  .edu-lb{position:fixed;"

CSS = r"""  /* ══════════ 9페이지 > 상황별 로그분석 (v107) ══════════ */
  .lg-tools{flex:none;display:flex;flex-direction:column;gap:6px}
  .lg-filter{display:flex;gap:5px;flex-wrap:wrap}
  .lg-filter .rschip{height:25px;padding:0 9px;font-size:10px}
  .lg-filter .rschip[data-cat="common"]{background:#EFF4FF;border-color:#C9D8F2;color:#1E4FA8}
  .lg-filter .rschip[data-cat="call"]{background:#EAF8F8;border-color:#C2E3E5;color:#0F6F7C}
  .lg-filter .rschip[data-cat="power"]{background:#FDF0F3;border-color:#F1CBD4;color:#B32A46}
  .lg-filter .rschip[data-cat="sensor"]{background:#FFF8E3;border-color:#EFDDA8;color:#8A6410}
  .lg-filter .rschip[data-cat="etc"]{background:#F4F1FD;border-color:#DCD3F5;color:#5B3FB0}
  .lg-filter .rschip.on{color:#fff;border-color:transparent;box-shadow:0 4px 10px -8px rgba(24,52,110,.85)}
  .lg-filter .rschip[data-cat=""].on{background:linear-gradient(180deg,var(--accent-2),var(--accent))}
  .lg-filter .rschip[data-cat="common"].on{background:#1E56C4}
  .lg-filter .rschip[data-cat="call"].on{background:#0F7A8A}
  .lg-filter .rschip[data-cat="power"].on{background:#C94961}
  .lg-filter .rschip[data-cat="sensor"].on{background:#B58A12}
  .lg-filter .rschip[data-cat="etc"].on{background:#6C4BC4}
  .lg-list{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
  @media (min-width:700px){ .lg-list{grid-template-columns:minmax(0,1fr) minmax(0,1fr)} }
  .lg-card{--lg-c:#1E56C4;--lg-bg:#EFF4FF;--lg-line:#C9D8F2;
    background:var(--card);border:1px solid var(--line);border-left:3px solid var(--lg-c);
    border-radius:12px;padding:9px 11px 10px;box-shadow:var(--shadow);
    display:flex;flex-direction:column;gap:6px;min-width:0}
  .lg-card[data-cat="call"]{--lg-c:#0F7A8A;--lg-bg:#EAF8F8;--lg-line:#C2E3E5}
  .lg-card[data-cat="power"]{--lg-c:#C94961;--lg-bg:#FDF0F3;--lg-line:#F1CBD4}
  .lg-card[data-cat="sensor"]{--lg-c:#B58A12;--lg-bg:#FFF8E3;--lg-line:#EFDDA8}
  .lg-card[data-cat="etc"]{--lg-c:#6C4BC4;--lg-bg:#F4F1FD;--lg-line:#DCD3F5}
  .lg-card[hidden]{display:none!important}
  .lg-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  .lg-no{flex:none;min-width:20px;height:20px;padding:0 6px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;
    background:var(--lg-bg);border:1px solid var(--lg-line);color:var(--lg-c);
    font-size:9.5px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
  .lg-title{flex:1 1 auto;min-width:0;font-size:12.4px;font-weight:900;letter-spacing:-.03em;color:var(--ink)}
  .lg-flag{flex:none;font-size:9px;font-weight:900;border-radius:6px;padding:2px 6px;letter-spacing:-.01em;
    background:var(--lg-bg);color:var(--lg-c)}
  .lg-flag.red{background:#FDE7EC;color:#B32A46;border:1px solid #F3C7D1}
  .lg-flag.amber{background:#FFF4D6;color:#8A6410;border:1px solid #EEDDA6}
  .lg-flag.blue{background:#EAF1FE;color:#1E4FA8;border:1px solid #C9D8F2}
  .lg-lead{margin:0;font-size:11.3px;line-height:1.55;font-weight:700;color:var(--ink-2);word-break:keep-all}
  .lg-lead b{color:var(--ink);font-weight:800}
  .lg-steps{margin:0;padding-left:16px;display:flex;flex-direction:column;gap:3px}
  .lg-steps > li{font-size:11px;line-height:1.55;font-weight:600;color:var(--ink-2);word-break:keep-all}
  .lg-steps > li::marker{color:var(--lg-c);font-weight:900}
  .lg-steps li b{color:var(--ink);font-weight:800}
  .lg-steps ul{margin:3px 0 0;padding-left:13px;display:flex;flex-direction:column;gap:2px}
  .lg-steps ul li{font-size:10.5px;line-height:1.5;color:var(--ink-dim);word-break:keep-all}
  .lg-cmd{display:inline-block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;font-weight:800;
    color:#0C2B6B;background:#EAF1FE;border:1px solid #C9D8F2;border-radius:5px;padding:0 5px;white-space:nowrap}
  .lg-red{color:#C0223F;font-weight:900}
  .lg-box{margin:0;border-radius:9px;padding:6px 8px 7px;font-size:10.8px;line-height:1.5;font-weight:600;
    color:var(--ink-2);word-break:keep-all}
  .lg-box > b{display:block;margin-bottom:3px;font-size:9.5px;font-weight:900;letter-spacing:-.01em}
  .lg-box p{margin:0}
  .lg-box p + p{margin-top:2px}
  .lg-box ul,.lg-box ol{margin:2px 0 0;padding-left:14px;display:flex;flex-direction:column;gap:2px}
  .lg-box li{font-size:10.6px;line-height:1.5}
  .lg-box li b{color:var(--ink);font-weight:800}
  .lg-box.info{background:rgba(30,86,196,.045);border:1px solid rgba(30,86,196,.12)}
  .lg-box.info > b{color:#1E4FA8}
  .lg-box.warn{background:#FDF0F3;border:1px dashed #F1CBD4}
  .lg-box.warn > b{color:#B32A46}
  .lg-box.note{background:#FFFBF0;border:1px dashed #EFDDA8}
  .lg-box.note > b{color:#8A6410}
  .lg-box.ask{background:#F2F7FF;border:1px solid #C9D8F2}
  .lg-box.ask > b{color:#1E56C4}

"""

TOOLS = r"""      <!-- v107 · 상황별 로그분석 검색·분류 필터 -->
      <div class="lg-tools" id="eduSearchLog" hidden>
        <div class="edu-search">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
          <input id="lgQ" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="증상·명령어 검색 예: *#9900#, 터치, 발열, RDX, Watch4" aria-label="상황별 로그분석 검색">
          <button class="inf-clear" type="button" id="lgClear" aria-label="검색어 지우기">✕</button>
        </div>
        <div class="lg-filter rs-filter" role="group" aria-label="분류 필터">
          <button class="rschip on" type="button" data-cat="" aria-pressed="true">전체 <b>19</b></button>
          <button class="rschip" type="button" data-cat="common" aria-pressed="false">공통/추출법 <b>2</b></button>
          <button class="rschip" type="button" data-cat="call" aria-pressed="false">통화/네트워크 <b>5</b></button>
          <button class="rschip" type="button" data-cat="power" aria-pressed="false">전원/발열/터치 <b>4</b></button>
          <button class="rschip" type="button" data-cat="sensor" aria-pressed="false">센서/위치/메시지 <b>5</b></button>
          <button class="rschip" type="button" data-cat="etc" aria-pressed="false">웨어러블/기타 <b>3</b></button>
        </div>
      </div>

"""

JS = r"""  /* ── v107 상황별 로그분석 — 증상·명령어 검색 + 분류 필터 ── */
  var lgQ = document.getElementById('lgQ');
  var lgClear = document.getElementById('lgClear');
  var lgEmpty = document.getElementById('lgEmpty');
  var logTools = document.getElementById('eduSearchLog');
  var logPanel = document.getElementById('eduLog');
  var lgCards = Array.prototype.slice.call(page.querySelectorAll('.lg-card'));
  var lgChips = logTools ? Array.prototype.slice.call(logTools.querySelectorAll('.rschip')) : [];
  var lgCat = '';

  function drawLog(){
    var key = norm(lgQ ? lgQ.value : '');
    var shown = 0;
    lgCards.forEach(function(c){
      var okCat = !lgCat || c.getAttribute('data-cat') === lgCat;
      var okKey = !key || norm(c.getAttribute('data-k') + ' ' + c.textContent).indexOf(key) >= 0;
      var hit = okCat && okKey;
      c.hidden = !hit;
      if(hit) shown++;
    });
    if(lgEmpty) lgEmpty.hidden = shown !== 0;
    if(lgClear) lgClear.classList.toggle('on', !!(lgQ && lgQ.value));
    lgChips.forEach(function(ch){
      var on = (ch.getAttribute('data-cat') || '') === lgCat;
      ch.classList.toggle('on', on);
      ch.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if(tab === 'log'){
      countEl.textContent = (key || lgCat)
        ? (shown + '개 카드 · ' + lgCards.length + '개 중')
        : ('전체 ' + lgCards.length + '개 카드');
    }
  }
  if(lgQ){
    lgQ.addEventListener('input', drawLog);
    lgQ.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ lgQ.value = ''; drawLog(); } });
    lgQ.addEventListener('focus', function(){ setTimeout(function(){ try{ lgQ.select(); }catch(e){} }, 0); }, { once: true });
  }
  if(lgClear) lgClear.addEventListener('click', function(){ lgQ.value = ''; lgQ.focus(); drawLog(); });
  lgChips.forEach(function(ch){
    ch.addEventListener('click', function(){ lgCat = ch.getAttribute('data-cat') || ''; drawLog(); });
  });
  drawLog();

"""

SETTAB_OLD = """  /* 하위 메뉴 전환 — 검색창·목록을 함께 바꿉니다 */
  function setTab(name){
    tab = (name === 'reset') ? 'reset' : 'basic';
    etabs.forEach(function(b){
      var on = b.getAttribute('data-edu') === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if(basicPanel) basicPanel.hidden = tab !== 'basic';
    if(resetPanel) resetPanel.hidden = tab !== 'reset';
    if(basicTools) basicTools.hidden = tab !== 'basic';
    if(resetTools) resetTools.hidden = tab !== 'reset';
    if(titleEl) titleEl.textContent = (tab === 'reset') ? '업무교육자료 · 진단툴 (리셋 코드)' : '업무교육자료 · 휴대폰 기초';
    if(noteEl) noteEl.textContent = (tab === 'reset') ? '14개 코드 · 3분류' : '88항목 · 도해 8종';
    if(scrollEl) scrollEl.scrollTop = 0;
    if(tab === 'reset') drawReset(); else draw();
  }
"""

SETTAB_NEW = """  /* 하위 메뉴 전환 — 검색창·목록을 함께 바꿉니다 (v107 · 상황별 로그분석 추가) */
  function setTab(name){
    tab = (name === 'reset' || name === 'log') ? name : 'basic';
    etabs.forEach(function(b){
      var on = b.getAttribute('data-edu') === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if(basicPanel) basicPanel.hidden = tab !== 'basic';
    if(resetPanel) resetPanel.hidden = tab !== 'reset';
    if(logPanel) logPanel.hidden = tab !== 'log';
    if(basicTools) basicTools.hidden = tab !== 'basic';
    if(resetTools) resetTools.hidden = tab !== 'reset';
    if(logTools) logTools.hidden = tab !== 'log';
    if(titleEl) titleEl.textContent = (tab === 'reset') ? '업무교육자료 · 진단툴 (리셋 코드)'
      : (tab === 'log') ? '업무교육자료 · 상황별 로그분석' : '업무교육자료 · 휴대폰 기초';
    if(noteEl) noteEl.textContent = (tab === 'reset') ? '14개 코드 · 3분류'
      : (tab === 'log') ? '19개 카드 · 5분류' : '88항목 · 도해 8종';
    if(scrollEl) scrollEl.scrollTop = 0;
    if(tab === 'reset') drawReset(); else if(tab === 'log') drawLog(); else draw();
  }
"""

ETAB_OLD = ('        <button class="etab" type="button" role="tab" aria-selected="false" data-edu="reset">'
            '🛠️ 진단툴 (리셋 코드)</button>\n')
ETAB_NEW = ETAB_OLD + ('        <button class="etab" type="button" role="tab" aria-selected="false" data-edu="log">'
                       '📋 상황별 로그분석</button>\n')

PANEL_OLD = """        </div>
      </div>

      <div class="edu-tabs" role="tablist" aria-label="업무교육자료 하위 메뉴">
"""

PANEL_NEW = """        </div>
      </div>

""" + TOOLS + """      <div class="edu-tabs" role="tablist" aria-label="업무교육자료 하위 메뉴">
"""

RESET_END = """          <p class="edu-empty" id="rsEmpty" hidden><b>해당 코드가 없습니다</b><span>다른 코드명·키워드로 찾아보세요 — 예: 유심, 배터리, 모뎀, 케이스</span></p>
        </div>
"""

LOG_PANEL = """
        <!-- ══════════════════ 09 업무교육자료 > 상황별 로그분석 (v107) ══════════════════
             · 로그 추출 표 사진 7장을 한 장으로 병합 — 겹친 촬영본은 한 번만, 동료 이름·메신저 화면은 넣지 않았습니다.
             · 증상명·명령어(data-k)로 검색, 분류 칩(공통·통화/네트워크·전원/발열/터치·센서/위치/메시지·웨어러블/기타)으로 거릅니다. -->
        <div id="eduLog" role="tabpanel" aria-label="상황별 로그분석" hidden>
          <div class="lg-list" id="lgList">
__CARDS__
          </div>
          <p class="edu-empty" id="lgEmpty" hidden><b>해당 증상이 없습니다</b><span>다른 증상·명령어로 찾아보세요 — 예: *#9900#, 터치, 발열, RDX</span></p>
        </div>
"""


def must_replace(src, old, new, label):
    if src.count(old) != 1:
        raise SystemExit('%s: 기준 문자열이 %d개입니다 (1개여야 함)' % (label, src.count(old)))
    return src.replace(old, new, 1)


def main():
    html = open(INDEX, encoding='utf-8').read()
    cards = open(CARDS, encoding='utf-8').read().rstrip('\n')

    if 'id="eduLog"' in html:
        raise SystemExit('이미 v107 패널이 들어 있습니다 — 되돌린 뒤 다시 실행하세요')

    # 1) CSS
    if html.count(CSS_ANCHOR) != 1:
        raise SystemExit('CSS 기준점을 찾지 못했습니다')
    html = html.replace(CSS_ANCHOR, CSS + CSS_ANCHOR, 1)

    # 2) 하위 메뉴 숨김 규칙에 로그분석 추가
    html = must_replace(
        html,
        '#eduSearchBasic[hidden],#eduSearchReset[hidden],#eduBasic[hidden],#eduReset[hidden]{display:none!important}',
        '#eduSearchBasic[hidden],#eduSearchReset[hidden],#eduSearchLog[hidden],#eduBasic[hidden],#eduReset[hidden],#eduLog[hidden]{display:none!important}',
        '하위 메뉴 숨김 규칙')

    # 3) 하위 메뉴 버튼
    html = must_replace(html, ETAB_OLD, ETAB_NEW, '하위 메뉴 버튼')

    # 4) 검색·필터 묶음
    html = must_replace(html, PANEL_OLD, PANEL_NEW, '검색 자리')

    # 5) 카드 패널
    html = must_replace(html, RESET_END, RESET_END + LOG_PANEL.replace('__CARDS__', cards), '진단툴 패널 끝')

    # 6) JS — 검색/필터
    js_anchor = """  chips.forEach(function(ch){
    ch.addEventListener('click', function(){ cat = ch.getAttribute('data-cat') || ''; drawReset(); });
  });
  drawReset();
"""
    if html.count(js_anchor) != 1:
        raise SystemExit('drawReset 기준점을 찾지 못했습니다')
    html = html.replace(js_anchor, js_anchor + '\n' + JS, 1)

    # 7) JS — 하위 메뉴 전환
    html = must_replace(html, SETTAB_OLD, SETTAB_NEW, 'setTab')

    # 8) 버전
    if html.count("var VER = 'v106';") != 2:
        raise SystemExit("VER 두 곳을 찾지 못했습니다")
    html = html.replace("var VER = 'v106';", "var VER = 'v107';")
    html = must_replace(html, '<dd id="amVer">v106</dd>', '<dd id="amVer">v107</dd>', 'amVer')

    open(INDEX, 'w', encoding='utf-8').write(html)

    n = html.count('<article class="lg-card"')
    print('OK  v107 주입 — 상황별 로그분석 카드 %d개' % n)
    if n != 19:
        print('WARN 카드가 19개가 아닙니다:', n)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
