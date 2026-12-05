#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""index.html 에 v102 기능을 넣습니다.

  1) 상단 탭 10개 CSS (860×760 한 줄 · 좁은 화면 5×2) + 09/10 탭 버튼
  2) 09 업무교육자료 화면 — tools/edu-phone-basic.html 내용을 마커 사이에 넣습니다
  3) 10 메모장 화면
  4) 두 화면의 CSS·JS, 확대(라이트박스)
  5) 06 QR 안내에 '보안솔루션해제(수리모드)' QR 카드 추가
  6) 앱 버전 v102

  python3 tools/inject_v102.py
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CALC = os.path.abspath(os.path.join(HERE, '..'))
INDEX = os.path.join(CALC, 'index.html')
EDU = os.path.join(HERE, 'edu-phone-basic.html')

CSS_ANCHOR = "  /* ══════════ 5페이지 · 유용한정보(QR) ══════════ */"

CSS = r"""  /* ══════════ v102 · 상단 탭 10개 — 넓은 창(860×760)은 한 줄, 좁은 화면은 5×2 ══════════ */
  @media (min-width:640px){
    body.wide .tabs{width:min(100%,860px)}
    .tab{font-size:10.5px;padding:9px 1px}
    .tab .tnum{font-size:8.5px;margin-right:1px}
  }
  @media (max-width:639px){
    .tabs{flex-wrap:wrap;gap:2px;padding:3px}
    .tab{flex:0 0 calc(20% - 2px);font-size:10px;padding:7px 1px}
    .tab .tnum{font-size:8px}
  }

  /* ══════════ 9페이지 · 업무교육자료 (v102) ══════════ */
  #page-edu.on{display:flex;flex-direction:column;min-height:0}
  .edu-wrap{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:8px;padding:0 12px calc(10px + env(safe-area-inset-bottom))}
  .edu-wrap > .snps-head{flex:none;padding:3px 2px 0}
  .edu-search{flex:none;position:relative;display:flex;align-items:center}
  .edu-search > svg{position:absolute;left:10px;width:14px;height:14px;flex:none;pointer-events:none;
    stroke:var(--ink-faint);fill:none;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
  #eduQ{width:100%;height:38px;border-radius:11px;padding:0 32px 0 30px;
    border:1px solid rgba(30,86,196,.22);background:rgba(255,255,255,.94);color:var(--ink);
    font:inherit;font-size:12.5px;font-weight:700;letter-spacing:-.01em;
    -webkit-appearance:none;appearance:none;box-shadow:inset 0 1px 2px rgba(24,52,110,.05)}
  #eduQ::placeholder{color:var(--ink-faint);font-weight:600;font-size:11px;letter-spacing:-.02em}
  #eduQ:focus{outline:none;border-color:rgba(30,86,196,.65);background:#fff;box-shadow:0 0 0 3px rgba(30,86,196,.12)}
  .edu-tabs{flex:none;display:flex;align-items:center;gap:6px}
  .etab{flex:none;height:30px;padding:0 13px;border-radius:9px;border:1px solid var(--accent-line);
    background:rgba(255,255,255,.7);color:var(--ink-dim);font:inherit;font-size:11.5px;font-weight:800;letter-spacing:-.02em}
  .etab.on{background:linear-gradient(180deg,var(--accent-2),var(--accent));border-color:rgba(30,86,196,.55);
    color:#fff;box-shadow:0 4px 12px -9px rgba(30,86,196,.9)}
  .edu-tabs-note{margin-left:auto;font-size:9.5px;font-weight:700;color:var(--ink-faint);white-space:nowrap}
  .edu-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;
    display:flex;flex-direction:column;gap:8px;padding:1px 1px 4px}
  .edu-scroll::-webkit-scrollbar{display:none}
  .edu-sec{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 11px 11px;
    box-shadow:var(--shadow);display:flex;flex-direction:column;gap:4px;
    -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
  .edu-sec[hidden]{display:none}
  .edu-h{margin:0 0 4px;display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:900;
    letter-spacing:-.03em;color:var(--ink);padding-bottom:6px;border-bottom:1px dashed rgba(30,86,196,.18)}
  .edu-no{flex:none;width:20px;height:20px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;
    background:var(--accent-soft);border:1px solid var(--accent-line);color:var(--accent);
    font-size:9.5px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
  .edu-sub{margin:4px 0 1px;font-size:11px;font-weight:800;color:#1A4AAE;letter-spacing:-.02em;display:flex;gap:5px;align-items:baseline}
  .edu-sub em{font-style:normal;font-size:9.5px;font-weight:700;color:var(--ink-faint)}
  .edu-sub[hidden],.edu-row[hidden],.edu-fig[hidden]{display:none!important}
  .edu-row{display:flex;gap:8px;align-items:baseline;padding:3px 0;border-top:1px solid rgba(30,86,196,.07);min-width:0}
  .edu-row b{flex:0 0 118px;font-size:11px;font-weight:800;color:var(--ink);letter-spacing:-.02em;word-break:keep-all}
  .edu-row span{flex:1 1 auto;min-width:0;font-size:11px;line-height:1.5;font-weight:600;color:var(--ink-2);word-break:keep-all}
  .edu-row.edu-ind{padding-left:12px;border-top-style:dotted}
  .edu-row.edu-ind b{flex-basis:110px;color:var(--ink-dim);font-weight:700}
  .edu-fig{margin:6px 0 2px;display:flex;flex-direction:column;align-items:center;gap:5px}
  .edu-fig svg{display:block;width:100%;max-width:420px;height:auto;cursor:zoom-in;border-radius:10px;
    border:1px solid rgba(30,86,196,.12);background:#fff}
  .edu-fig svg *{pointer-events:none}
  .edu-fig figcaption{font-size:9.5px;font-weight:700;line-height:1.45;color:var(--ink-faint);text-align:center;word-break:keep-all}
  .edu-empty{margin:10px 0 0;padding:18px 10px;text-align:center;font-size:11.5px;font-weight:700;color:var(--ink-faint);
    background:rgba(255,255,255,.6);border:1px dashed var(--accent-line);border-radius:12px}
  .edu-empty[hidden]{display:none}
  .edu-empty b{display:block;font-size:12.5px;color:var(--ink-dim);margin-bottom:3px}
  .edu-lb{position:fixed;inset:0;z-index:72;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;
    padding:14px;background:rgba(10,24,48,.84);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
  .edu-lb[hidden]{display:none!important}
  .edu-lb-stage{width:100%;max-width:720px;display:flex;align-items:center;justify-content:center;overflow:auto}
  .edu-lb-stage svg{display:block;width:auto;max-width:100%;max-height:76dvh;height:auto;background:#fff;border-radius:12px}
  .edu-lb-foot{display:flex;align-items:center;gap:10px;max-width:720px;width:100%;justify-content:center}
  .edu-lb-cap{flex:1 1 auto;min-width:0;font-size:10.5px;font-weight:700;line-height:1.45;color:#D6E2F5;text-align:center}
  .edu-lb-x{flex:none;height:34px;padding:0 16px;border-radius:10px;border:1px solid rgba(255,255,255,.35);
    background:rgba(255,255,255,.16);color:#fff;font:inherit;font-size:11.5px;font-weight:800}
  @media (min-width:760px){
    .edu-row b{flex-basis:150px;font-size:11.5px}
    .edu-row span{font-size:11.5px}
    .edu-h{font-size:13px}
    .edu-fig svg{max-width:520px}
  }

  /* ══════════ 10페이지 · 메모장 (v102) ══════════ */
  #page-memo.on{display:flex;flex-direction:column;min-height:0}
  .memo-wrap{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:7px;padding:0 12px calc(10px + env(safe-area-inset-bottom))}
  .memo-wrap > .snps-head{flex:none;padding:3px 2px 0}
  .memo-bar{flex:none;display:flex;gap:6px;align-items:center}
  .memo-bar .msearch{flex:1 1 auto;position:relative;display:flex;align-items:center;min-width:0}
  .memo-bar .msearch svg{position:absolute;left:10px;width:14px;height:14px;pointer-events:none;
    stroke:var(--ink-faint);fill:none;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
  #memoQ{width:100%;height:36px;border-radius:11px;padding:0 30px 0 30px;border:1px solid rgba(30,86,196,.22);
    background:rgba(255,255,255,.94);color:var(--ink);font:inherit;font-size:12px;font-weight:700;
    -webkit-appearance:none;appearance:none;box-shadow:inset 0 1px 2px rgba(24,52,110,.05)}
  #memoQ::placeholder{color:var(--ink-faint);font-weight:600;font-size:11px}
  #memoQ:focus{outline:none;border-color:rgba(30,86,196,.65);background:#fff;box-shadow:0 0 0 3px rgba(30,86,196,.12)}
  .memo-btn{flex:none;height:36px;padding:0 11px;border-radius:10px;border:1px solid var(--accent-line);
    background:rgba(255,255,255,.8);color:var(--accent);font:inherit;font-size:11px;font-weight:800;white-space:nowrap}
  .memo-btn.pri{background:linear-gradient(180deg,var(--accent-2),var(--accent));border-color:rgba(30,86,196,.55);color:#fff}
  .memo-btn:active{transform:scale(.98)}
  .memo-btn[disabled]{opacity:.45}
  .memo-main{flex:1 1 auto;min-height:0;display:flex;gap:8px}
  .memo-list{flex:0 0 232px;min-height:0;overflow-y:auto;scrollbar-width:none;display:flex;flex-direction:column;gap:5px;
    background:rgba(255,255,255,.55);border:1px solid var(--line);border-radius:13px;padding:6px}
  .memo-list::-webkit-scrollbar{display:none}
  .memo-item{width:100%;text-align:left;border:1px solid transparent;background:transparent;border-radius:10px;
    padding:7px 8px;display:flex;flex-direction:column;gap:2px;font:inherit;color:var(--ink)}
  .memo-item b{font-size:11.5px;font-weight:800;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .memo-item span{font-size:10px;font-weight:600;color:var(--ink-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .memo-item em{font-style:normal;font-size:9px;font-weight:700;color:var(--ink-faint);opacity:.85}
  .memo-item.on{background:#fff;border-color:var(--accent-line);box-shadow:0 4px 12px -10px rgba(24,52,110,.9)}
  .memo-item.on b{color:var(--accent)}
  .memo-item:active{background:var(--mint-key)}
  .memo-empty{padding:14px 8px;text-align:center;font-size:10.5px;font-weight:700;color:var(--ink-faint)}
  .memo-edit{flex:1 1 auto;min-width:0;min-height:0;display:flex;flex-direction:column;gap:6px;
    background:var(--card);border:1px solid var(--line);border-radius:13px;padding:9px 10px 8px;box-shadow:var(--shadow)}
  #memoTitle{width:100%;height:34px;border:0;border-bottom:1px solid rgba(30,86,196,.16);background:transparent;
    color:var(--ink);font:inherit;font-size:14px;font-weight:800;letter-spacing:-.03em;padding:0 2px}
  #memoTitle::placeholder{color:var(--ink-faint);font-weight:700;font-size:12.5px}
  #memoTitle:focus{outline:none;border-bottom-color:rgba(30,86,196,.5)}
  #memoBody{flex:1 1 auto;min-height:80px;width:100%;border:0;background:transparent;color:var(--ink-2);
    font:inherit;font-size:12.5px;line-height:1.6;font-weight:600;padding:2px;resize:none}
  #memoBody::placeholder{color:var(--ink-faint);font-weight:600}
  #memoBody:focus{outline:none}
  .memo-foot{flex:none;display:flex;align-items:center;gap:8px;padding-top:4px;border-top:1px solid rgba(30,86,196,.1)}
  .memo-del{flex:none;height:28px;padding:0 10px;border-radius:8px;border:1px solid rgba(217,107,67,.35);
    background:#FFF6F4;color:#B4452A;font:inherit;font-size:10.5px;font-weight:800}
  .memo-meta{flex:1 1 auto;min-width:0;text-align:right;font-size:9.5px;font-weight:700;color:var(--ink-faint);
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .memo-folder{flex:none;display:flex;flex-direction:column;gap:5px;background:rgba(255,255,255,.62);
    border:1px dashed var(--accent-line);border-radius:12px;padding:7px 9px 8px}
  .mf-row{display:flex;align-items:baseline;gap:7px;min-width:0}
  .mf-lbl{flex:none;font-size:10px;font-weight:800;color:var(--ink-dim)}
  .mf-path{flex:1 1 auto;min-width:0;font-size:10px;font-weight:700;color:var(--accent);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:ltr;text-align:left}
  .mf-btns{display:flex;gap:5px;flex-wrap:wrap}
  .mf-btns .memo-btn{height:28px;padding:0 9px;font-size:10px}
  .mf-note{margin:0;font-size:9.5px;line-height:1.45;font-weight:600;color:var(--ink-faint);word-break:keep-all}
  @media (max-width:639px){
    .memo-main{flex-direction:column}
    .memo-list{flex:0 0 118px}
    .memo-folder{gap:4px}
  }

"""

TABS_OLD = """    <button class="tab" type="button" data-tab="mbo" role="tab" aria-selected="false"><span class="tnum">08</span>개인 MBO</button>
  </nav>"""
TABS_NEW = """    <button class="tab" type="button" data-tab="mbo" role="tab" aria-selected="false"><span class="tnum">08</span>개인 MBO</button>
    <button class="tab" type="button" data-tab="edu" role="tab" aria-selected="false"><span class="tnum">09</span>업무교육자료</button>
    <button class="tab" type="button" data-tab="memo" role="tab" aria-selected="false"><span class="tnum">10</span>메모장</button>
  </nav>"""

PAGES = """  <!-- ══════════ 9페이지 · 업무교육자료 (v102) ══════════ -->
  <section class="page" id="page-edu" role="tabpanel">
    <div class="edu-wrap">
      <header class="snps-head">
        <div class="t"><span class="dot"></span>업무교육자료 · 휴대폰기초</div>
        <span class="side" id="eduCount">전체 항목</span>
      </header>

      <div class="edu-search">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
        <input id="eduQ" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="키워드 실시간 검색 예: 플리커, onStart, MIMO, 비네팅" aria-label="업무교육자료 검색">
        <button class="inf-clear" type="button" id="eduClear" aria-label="검색어 지우기">✕</button>
      </div>

      <div class="edu-tabs" role="tablist">
        <button class="etab on" type="button" role="tab" aria-selected="true" data-edu="basic">휴대폰기초</button>
        <span class="edu-tabs-note">교육자료는 이 탭에 이어서 추가됩니다</span>
      </div>

      <div class="edu-scroll" id="eduScroll">
        <div id="eduBasic" role="tabpanel" aria-label="휴대폰기초">
<!-- EDU-PHONE-BASIC:START -->
<!-- EDU-PHONE-BASIC:END -->
        </div>
        <p class="edu-empty" id="eduEmpty" hidden><b>검색 결과가 없습니다</b><span>다른 키워드로 찾아보세요 — 예: 플리커, onStart, MIMO</span></p>
      </div>
    </div>
  </section>

  <!-- ══════════ 10페이지 · 메모장 (v102) ══════════ -->
  <section class="page" id="page-memo" role="tabpanel">
    <div class="memo-wrap">
      <header class="snps-head">
        <div class="t"><span class="dot"></span>메모장 · 이 기기 + PC 폴더(.txt)</div>
        <span class="side" id="memoState">이 기기에 자동 저장</span>
      </header>

      <div class="memo-bar">
        <div class="msearch">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
          <input id="memoQ" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="제목·본문 검색" aria-label="메모 검색">
        </div>
        <button class="memo-btn pri" type="button" id="memoNew">+ 새 메모</button>
      </div>

      <div class="memo-main">
        <aside class="memo-list" id="memoList" aria-label="메모 목록"></aside>
        <div class="memo-edit">
          <input id="memoTitle" type="text" autocomplete="off" spellcheck="false" placeholder="제목" aria-label="메모 제목">
          <textarea id="memoBody" placeholder="내용을 입력하면 자동으로 저장됩니다.&#10;PC 위젯이 켜져 있으면 문서\똑똑수첩_메모 폴더에 .txt 파일로도 저장됩니다." aria-label="메모 본문"></textarea>
          <div class="memo-foot">
            <button class="memo-del" type="button" id="memoDel">삭제</button>
            <span class="memo-meta" id="memoMeta">-</span>
          </div>
        </div>
      </div>

      <div class="memo-folder">
        <div class="mf-row"><span class="mf-lbl">저장 폴더</span><span class="mf-path" id="memoDir">PC 위젯 확인 중…</span></div>
        <div class="mf-btns">
          <button class="memo-btn" type="button" id="memoPickDir">폴더 변경</button>
          <button class="memo-btn" type="button" id="memoOpenDir">폴더 열기</button>
          <button class="memo-btn" type="button" id="memoReload">폴더에서 불러오기</button>
          <button class="memo-btn" type="button" id="memoExport">.txt 내보내기</button>
        </div>
        <p class="mf-note" id="memoNote">PC 위젯(똑똑수첩.bat)이 켜져 있으면 「문서\\똑똑수첩_메모」 폴더에 .txt로 자동 저장되고, 꺼져 있으면 이 브라우저에만 저장됩니다.</p>
      </div>
    </div>
  </section>

"""

LIGHTBOX = """<!-- 9페이지 · 교육자료 그림 크게 보기 (v102) -->
<div class="edu-lb" id="eduLb" hidden>
  <div class="edu-lb-stage" id="eduLbStage"></div>
  <div class="edu-lb-foot">
    <span class="edu-lb-cap" id="eduLbCap"></span>
    <button class="edu-lb-x" type="button" id="eduLbX">닫기</button>
  </div>
</div>

"""

JS = r"""
<script id="edu-memo">
/* ══════════════════ 9페이지 · 업무교육자료 (v102) ══════════════════ */
(function(){
  'use strict';
  var page = document.getElementById('page-edu');
  if(!page) return;
  var qEl = document.getElementById('eduQ');
  var clearEl = document.getElementById('eduClear');
  var emptyEl = document.getElementById('eduEmpty');
  var countEl = document.getElementById('eduCount');
  var secs = Array.prototype.slice.call(page.querySelectorAll('.edu-sec'));
  var TOTAL = page.querySelectorAll('[data-row]').length;

  function norm(s){ return String(s || '').toLowerCase().replace(/\s+/g, ''); }

  /* 키워드 실시간 검색 — 줄 단위로 거르고, 묶음 제목이 맞으면 그 묶음은 통째로 보여 줍니다 */
  function draw(){
    var key = norm(qEl.value);
    var shown = 0;
    secs.forEach(function(sec){
      var h = sec.querySelector('.edu-h');
      var titleHit = !!key && h && norm(h.textContent).indexOf(key) >= 0;
      var rows = Array.prototype.slice.call(sec.querySelectorAll('[data-row]'));
      var any = false;
      rows.forEach(function(r){
        var hit = !key || titleHit || norm(r.textContent).indexOf(key) >= 0;
        r.hidden = !hit;
        if(hit) any = true;
      });
      if(!rows.length){ any = (!key || titleHit); }
      sec.hidden = !any;
      if(any) shown++;
    });
    emptyEl.hidden = shown !== 0;
    clearEl.classList.toggle('on', !!qEl.value);
    countEl.textContent = key ? (shown + '개 묶음 · ' + TOTAL + '개 항목 중') : ('전체 ' + TOTAL + '개 항목');
  }
  qEl.addEventListener('input', draw);
  qEl.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ qEl.value = ''; draw(); } });
  clearEl.addEventListener('click', function(){ qEl.value = ''; qEl.focus(); draw(); });
  draw();

  /* 그림 크게 보기 — 벡터(도해)를 그대로 복제해 확대합니다 */
  var lb = document.getElementById('eduLb');
  var stage = document.getElementById('eduLbStage');
  var cap = document.getElementById('eduLbCap');
  function closeLb(){ lb.hidden = true; stage.innerHTML = ''; cap.textContent = ''; }
  page.addEventListener('click', function(e){
    var fig = e.target.closest && e.target.closest('.edu-fig');
    if(!fig) return;
    var svg = fig.querySelector('svg');
    if(!svg) return;
    stage.innerHTML = '';
    stage.appendChild(svg.cloneNode(true));
    var c = fig.querySelector('figcaption');
    cap.textContent = c ? c.textContent : (fig.getAttribute('data-zoom') || '');
    lb.hidden = false;
    try { if(navigator.vibrate) navigator.vibrate(6); } catch(err){}
  });
  document.getElementById('eduLbX').addEventListener('click', closeLb);
  lb.addEventListener('click', function(e){ if(e.target === lb) closeLb(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !lb.hidden) closeLb(); });
})();

/* ══════════════════ 10페이지 · 메모장 (v102) ══════════════════
   · 여러 개 메모 — 제목·본문은 이 브라우저(localStorage)에 즉시 저장
   · PC 위젯(런처 v87)이 켜져 있으면 127.0.0.1:47391 의 /memo/* 로 지정 폴더에 .txt 로도 저장 */
(function(){
  'use strict';
  var page = document.getElementById('page-memo');
  if(!page) return;
  var KEY = 'sangteol.memo.v1';
  var BASE = 'http://127.0.0.1:47391';

  var qEl = document.getElementById('memoQ');
  var listEl = document.getElementById('memoList');
  var titleEl = document.getElementById('memoTitle');
  var bodyEl = document.getElementById('memoBody');
  var stateEl = document.getElementById('memoState');
  var metaEl = document.getElementById('memoMeta');
  var dirEl = document.getElementById('memoDir');
  var noteEl = document.getElementById('memoNote');

  var notes = [];
  var cur = '';
  var bridge = { ok: false, dir: '' };
  var lsTimer = null, txtTimer = null, editing = false;

  function uid(){ return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function norm2(s){ return String(s || '').trim().toLowerCase().replace(/\s+/g, ''); }
  function find(id){ for(var i = 0; i < notes.length; i++){ if(notes[i].id === id) return notes[i]; } return null; }
  function stamp(t){
    var d = new Date(t || Date.now());
    function p(n){ return (n < 10 ? '0' : '') + n; }
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function say(msg){ stateEl.textContent = msg; }

  /* ── 이 기기에 저장 ── */
  function persist(){
    try { localStorage.setItem(KEY, JSON.stringify({ notes: notes, cur: cur })); } catch(e){}
  }
  function load(){
    try {
      var raw = localStorage.getItem(KEY);
      if(raw){
        var d = JSON.parse(raw);
        if(d && d.notes && d.notes.length){
          notes = d.notes.map(function(n){
            return { id: n.id || uid(), title: String(n.title || ''), body: String(n.body || ''),
                     updated: +n.updated || Date.now(), savedTitle: String(n.savedTitle || '') };
          });
          cur = d.cur || notes[0].id;
        }
      }
    } catch(e){}
    if(!notes.length){ notes = [{ id: uid(), title: '', body: '', updated: Date.now(), savedTitle: '' }]; cur = notes[0].id; }
    if(!find(cur)) cur = notes[0].id;
  }

  /* ── 목록 ── */
  function renderList(){
    var key = norm2(qEl.value);
    var list = notes.slice().sort(function(a, b){ return (b.updated || 0) - (a.updated || 0); });
    if(key) list = list.filter(function(n){ return norm2(n.title + ' ' + n.body).indexOf(key) >= 0; });
    if(!list.length){
      listEl.innerHTML = '<div class="memo-empty">' + (key ? '검색 결과가 없습니다' : '메모가 없습니다. + 새 메모를 눌러 보세요.') + '</div>';
      return;
    }
    listEl.innerHTML = list.map(function(n){
      var t = (n.title || '').trim() || '제목 없음';
      var first = String(n.body || '').split('\n')[0].trim() || '내용 없음';
      return '<button class="memo-item' + (n.id === cur ? ' on' : '') + '" type="button" data-id="' + n.id + '" aria-pressed="' + (n.id === cur) + '">' +
        '<b>' + esc(t) + '</b><span>' + esc(first) + '</span><em>' + stamp(n.updated) + '</em></button>';
    }).join('');
  }
  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; });
  }

  function fill(){
    var n = find(cur);
    editing = true;
    titleEl.value = n ? n.title : '';
    bodyEl.value = n ? n.body : '';
    editing = false;
    var len = n ? String(n.body || '').length : 0;
    metaEl.textContent = n ? (stamp(n.updated) + ' · ' + len + '자' + (n.savedTitle ? ' · ' + n.savedTitle + '.txt' : '')) : '-';
    renderList();
  }

  function pick(id){
    if(!find(id)) return;
    cur = id;
    persist();
    fill();
    say('이 기기에 자동 저장');
  }

  /* ── 편집 → 자동 저장 ── */
  function touched(){
    if(editing) return;
    var n = find(cur);
    if(!n) return;
    n.title = titleEl.value;
    n.body = bodyEl.value;
    n.updated = Date.now();
    say('저장 중…');
    clearTimeout(lsTimer);
    lsTimer = setTimeout(function(){ persist(); say(bridge.ok ? '이 기기 저장됨' : '이 기기에 저장됨'); }, 260);
    renderList();
    metaEl.textContent = stamp(n.updated) + ' · ' + String(n.body || '').length + '자' + (n.savedTitle ? ' · ' + n.savedTitle + '.txt' : '');
    if(bridge.ok){
      clearTimeout(txtTimer);
      txtTimer = setTimeout(function(){ pushTxt(n); }, 900);
    }
  }
  titleEl.addEventListener('input', touched);
  bodyEl.addEventListener('input', touched);
  qEl.addEventListener('input', renderList);
  qEl.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ qEl.value = ''; renderList(); } });

  listEl.addEventListener('click', function(e){
    var it = e.target.closest && e.target.closest('.memo-item');
    if(it) pick(it.getAttribute('data-id'));
  });

  document.getElementById('memoNew').addEventListener('click', function(){
    var n = { id: uid(), title: '', body: '', updated: Date.now(), savedTitle: '' };
    notes.push(n);
    cur = n.id;
    persist();
    qEl.value = '';
    fill();
    titleEl.focus();
    say('새 메모');
  });

  document.getElementById('memoDel').addEventListener('click', function(){
    var n = find(cur);
    if(!n) return;
    var label = (n.title || '').trim() || '제목 없음';
    var msg = '「' + label + '」 메모를 삭제할까요?\n' + (bridge.ok
      ? '이 기기에서 지우고, PC 폴더의 .txt 파일도 함께 지웁니다.'
      : '이 기기에서만 지웁니다.');
    if(!window.confirm(msg)) return;
    var title = n.savedTitle || n.title;
    notes = notes.filter(function(x){ return x.id !== n.id; });
    if(!notes.length) notes.push({ id: uid(), title: '', body: '', updated: Date.now(), savedTitle: '' });
    notes.sort(function(a, b){ return (b.updated || 0) - (a.updated || 0); });
    cur = notes[0].id;
    persist();
    fill();
    say('삭제됨');
    if(bridge.ok && (title || '').trim()){ post('/memo/delete', { title: title }).catch(function(){}); }
  });

  /* ── .txt 내보내기 (런처가 없을 때도 다운로드로) ── */
  document.getElementById('memoExport').addEventListener('click', function(){
    var n = find(cur);
    if(!n) return;
    var name = ((n.title || '').trim() || '제목없음').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 40) || '제목없음';
    var blob = new Blob([String(n.body || '')], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name + '.txt';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ URL.revokeObjectURL(url); }catch(e){} a.remove(); }, 1500);
    say(bridge.ok ? ('내보냄 · ' + name + '.txt') : ('내려받음 · ' + name + '.txt'));
  });

  /* ── PC 위젯(런처 v87) 연결 ── */
  function memoFetch(path, opt, ms){
    var ctl = null;
    try { ctl = new AbortController(); } catch(e){ ctl = null; }
    var timer = setTimeout(function(){ try{ if(ctl) ctl.abort(); }catch(e){} }, ms || 1500);
    var o = opt || {};
    o.cache = 'no-store';
    if(ctl) o.signal = ctl.signal;
    return fetch(BASE + path, o).then(function(r){
      clearTimeout(timer);
      if(!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).catch(function(e){ clearTimeout(timer); throw e; });
  }
  function post(path, body){
    return memoFetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }, 8000);
  }

  function pushTxt(n){
    if(!bridge.ok || !n) return;
    var payload = { title: n.title, body: n.body, prev: n.savedTitle || '' };
    return post('/memo/save', payload).then(function(d){
      if(d && d.ok){
        var f = String(d.name || '').replace(/\.txt$/i, '');
        n.savedTitle = f || n.savedTitle;
        if(bridge.dir && d.dir) bridge.dir = d.dir;
        say('이 기기 + PC 폴더 저장됨');
        metaEl.textContent = stamp(n.updated) + ' · ' + String(n.body || '').length + '자' + (n.savedTitle ? ' · ' + n.savedTitle + '.txt' : '');
        renderList();
      } else { say('이 기기에만 저장됨'); }
      return d;
    }).catch(function(){
      bridge.ok = false;
      dirEl.textContent = 'PC 위젯 연결 끊김 · 이 브라우저에만 저장';
      noteEl.textContent = 'PC 위젯이 꺼져 있어 .txt 저장을 잠시 멈췄습니다. 위젯을 켜면 「폴더에서 불러오기」로 다시 연결됩니다.';
      say('이 기기에만 저장됨');
      throw new Error('bridge');
    });
  }

  /* 폴더에 있는 .txt 를 목록으로 가져옵니다 — 같은 제목은 한 번만 */
  function pull(quiet){
    if(!bridge.ok) return;
    memoFetch('/memo/list', {}, 8000).then(function(d){
      if(!d || !d.ok) throw new Error('list');
      if(d.dir){ bridge.dir = d.dir; dirEl.textContent = d.dir; }
      var added = 0, filled = 0;
      (d.notes || []).forEach(function(f){
        var t = String(f.title || '').trim();
        if(!t) return;
        var hit = null;
        for(var i = 0; i < notes.length; i++){
          if(norm2(notes[i].title) === norm2(t) || (notes[i].savedTitle && norm2(notes[i].savedTitle) === norm2(t))){ hit = notes[i]; break; }
        }
        if(hit){
          if(!hit.savedTitle) hit.savedTitle = t;
          if(!String(hit.body || '').trim() && f.body){ hit.body = String(f.body); filled++; }
        } else {
          notes.push({ id: uid(), title: t, body: String(f.body || ''), updated: Date.now(), savedTitle: t });
          added++;
        }
      });
      if(added || filled){
        persist();
        if(!find(cur)) cur = notes[0].id;
        fill();
        say(added ? (added + '개 메모를 폴더에서 가져옴') : (filled + '개 메모 내용을 채움'));
      } else if(!quiet){
        say('폴더에 새 메모가 없습니다');
      }
    }).catch(function(){
      bridge.ok = false;
      dirEl.textContent = 'PC 위젯 연결 끊김 · 이 브라우저에만 저장';
      if(!quiet) say('폴더를 읽지 못했습니다');
    });
  }

  function connect(){
    memoFetch('/memo/dir', {}, 1500).then(function(d){
      if(!d || !d.ok) throw new Error('dir');
      bridge.ok = true;
      bridge.dir = d.dir || '';
      dirEl.textContent = bridge.dir || '(폴더 경로 없음)';
      noteEl.textContent = 'PC 위젯에 연결됨 — 제목·본문을 고치면 이 폴더에 .txt로 자동 저장됩니다.';
      say('PC 폴더 연결됨');
      pull(true);
    }).catch(function(){
      bridge.ok = false;
      dirEl.textContent = 'PC 위젯이 꺼져 있음 · 이 브라우저에만 저장';
      noteEl.textContent = 'PC 위젯(똑똑수첩.bat)을 켜면 「문서\\똑똑수첩_메모」 폴더에 .txt로 자동 저장됩니다.';
      say('이 기기에 자동 저장');
    });
  }

  document.getElementById('memoReload').addEventListener('click', function(){
    if(!bridge.ok){ connect(); return; }
    pull(false);
  });

  document.getElementById('memoPickDir').addEventListener('click', function(){
    if(!bridge.ok){ say('PC 위젯이 켜져 있어야 폴더를 바꿀 수 있습니다'); return; }
    say('폴더 선택 창에서 폴더를 골라 주세요…');
    memoFetch('/memo/pick-dir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }, 120000)
      .then(function(d){
        if(d && d.ok && d.dir){
          bridge.dir = d.dir;
          dirEl.textContent = d.dir;
          say('저장 폴더를 바꿨습니다');
          pull(true);
        } else { say('폴더 변경을 취소했습니다'); }
      })
      .catch(function(){ say('폴더 변경 실패 — PC 위젯 연결을 확인하세요'); });
  });

  document.getElementById('memoOpenDir').addEventListener('click', function(){
    if(!bridge.ok){ say('PC 위젯이 켜져 있어야 폴더를 열 수 있습니다'); return; }
    post('/memo/open-dir', {}).then(function(d){
      say(d && d.ok ? '탐색기에서 폴더를 열었습니다' : '폴더를 열지 못했습니다');
    }).catch(function(){ say('폴더를 열지 못했습니다'); });
  });

  /* 탭을 열 때 연결 상태를 한 번 확인합니다 */
  var tabBtn = document.querySelector('.tab[data-tab="memo"]');
  if(tabBtn) tabBtn.addEventListener('click', function(){ if(!bridge.ok) setTimeout(connect, 60); });

  load();
  fill();
  if(page.classList.contains('on')) setTimeout(connect, 80);
})();
</script>

"""


def main():
    html = open(INDEX, encoding='utf-8').read()
    orig_len = len(html)

    # 1) CSS
    if '.edu-scroll{' not in html:
        assert CSS_ANCHOR in html, 'CSS 앵커 없음'
        html = html.replace(CSS_ANCHOR, CSS + CSS_ANCHOR, 1)

    # 2) 탭 버튼
    if 'data-tab="edu"' not in html:
        assert TABS_OLD in html, '탭 바 앵커 없음'
        html = html.replace(TABS_OLD, TABS_NEW, 1)

    # 3) 화면 (개인 MBO 화면 뒤, 셸 닫는 </div> 앞)
    if 'id="page-edu"' not in html:
        anchor = '\n</div>\n\n<!-- 6페이지 · QR 크게 보기 모달 -->'
        assert anchor in html, '셸 닫는 앵커 없음'
        html = html.replace(anchor, '\n' + PAGES + '</div>\n\n<!-- 6페이지 · QR 크게 보기 모달 -->', 1)

    # 4) 라이트박스 (QR 모달 뒤)
    if 'id="eduLb"' not in html:
        anchor = '<!-- 6페이지 · QR 크게 보기 모달 -->'
        assert anchor in html
        html = html.replace(anchor, LIGHTBOX + anchor, 1)

    # 5) 교육자료 본문 (마커 사이 교체)
    body = open(EDU, encoding='utf-8').read().rstrip() + '\n'
    start = '<!-- EDU-PHONE-BASIC:START -->'
    end = '<!-- EDU-PHONE-BASIC:END -->'
    assert start in html and end in html, '교육자료 마커 없음'
    html = re.sub(re.escape(start) + r'.*?' + re.escape(end),
                  lambda m: start + '\n' + body + '        ' + end, html, flags=re.S)

    # 6) JS (마지막 스크립트 뒤)
    if '<script id="edu-memo">' not in html:
        assert '\n</body>' in html
        html = html.replace('\n</body>', '\n' + JS + '</body>', 1)

    # 7) 버전
    html = html.replace("var VER = 'v101';", "var VER = 'v102';")
    html = html.replace('<dd id="amVer">v101</dd>', '<dd id="amVer">v102</dd>')

    open(INDEX, 'w', encoding='utf-8').write(html)
    print('index.html:', orig_len, '→', len(html))


if __name__ == '__main__':
    main()
