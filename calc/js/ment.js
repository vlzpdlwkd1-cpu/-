/* ══════════════════ v149 · 상황별 고객 응대 멘트 자판기 (05 유용한 정보) ══════════════════
   · v169 — 문구는 공개 파일(data/ment.json)이 아니라 초대코드를 통과한 기기만 받는 보호 자료
     (서버 secureData → SecureData)에 있습니다. 화면 틀(footnote · 칩 · 카드)은 여기 그대로 있습니다.
   · 카드마다 [말투 복사]=말로 설명(구어체) · [문자 복사]=문자·카톡 안내(공식) — 클립보드 복사 후 토스트.
   · 분류 칩(전체 / 대기·지연 / 요금·비용 / 재콜·재수리 / 데이터·초기화 / 제품·재고) + 키워드 검색.
   · [+ 내 멘트] 는 이 기기(localStorage 'sangteol.ment.v1')에만 저장합니다. 삭제는 앱 안 확인창(.adlg).
   · 브라우저 기본 confirm/alert 은 쓰지 않습니다(360 미니창에서 버튼이 잘리는 문제). */
(function(){
  'use strict';
  var root = document.getElementById('isub-ment');
  if(!root) return;

  var qEl = document.getElementById('mnQ');
  var clrEl = document.getElementById('mnClear');
  var chipEl = document.getElementById('mnChips');
  var listEl = document.getElementById('mnList');
  var emptyEl = document.getElementById('mnEmpty');
  var addBtn = document.getElementById('mnAdd');
  var KEY = 'sangteol.ment.v1';

  var DATA = null;            /* data/ment.json */
  var STATE = 'idle';         /* idle · ok · error */
  var MINE = [];              /* 내가 추가한 멘트 */
  var cat = 'all';
  var q = '';
  var TINTS = { blue: 1, amber: 1, green: 1, sky: 1, violet: 1 };

  /* ── 아이콘 (인라인 SVG · 외부 이미지 없음) ─────────────────────── */
  var ICON = {
    hourglass: '<path d="M8 3.2h8M8 20.8h8M9.3 3.2v3c0 1.9 2.7 2.5 2.7 5.8s-2.7 3.9-2.7 5.8v3M14.7 3.2v3c0 1.9-2.7 2.5-2.7 5.8s2.7 3.9 2.7 5.8v3"/>',
    calendar: '<rect x="3.6" y="5.2" width="16.8" height="15.2" rx="3"/><path d="M3.6 9.6h16.8M8.2 3.2v4M15.8 3.2v4"/><path d="M8.4 14.2l2.3 2.3 4.2-4.6"/>',
    receipt: '<path d="M6.2 3.6h11.6v16.8l-1.9-1.4-2 1.4-1.9-1.4-2 1.4-1.9-1.4-1.9 1.4z"/><path d="M9.4 8.2h5.2M9.4 11.8h5.2M9.4 15.4h3"/>',
    'sparkle-phone': '<rect x="5.4" y="3.6" width="10.4" height="17" rx="2.6"/><path d="M9.2 18.2h3"/><path d="M18.8 3.4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor" stroke="none"/>',
    crack: '<rect x="6" y="3.2" width="11.2" height="17.6" rx="2.6"/><path d="M11.9 3.8 10 9.4l3 2.4-2.5 3.4 1.9 3.2"/><path d="M9.4 18.4h1.4"/>',
    wrench: '<path d="M15.4 3.6a4.5 4.5 0 0 0-3.1 7.6L4.5 19a2 2 0 1 0 2.8 2.8l7.7-7.8a4.5 4.5 0 0 0 5.6-6.7l-2.6 2.5-2.3-.5-.5-2.3z"/>',
    combo: '<rect x="3.4" y="5.6" width="7.4" height="13" rx="2.2"/><rect x="13.2" y="5.6" width="7.4" height="13" rx="2.2"/><path d="M10.8 12h1.6"/>',
    recall: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20.4 4.2v4.4H16"/><path d="M12 8.6v3.8l2.8 1.7"/>',
    shield: '<path d="M12 3.2l7.2 2.6v5.4c0 4.5-3.1 7.6-7.2 9.1-4.1-1.5-7.2-4.6-7.2-9.1V5.8z"/><path d="M9.2 12.2l2.1 2.1 3.7-3.9"/>',
    signal: '<rect x="7" y="9.2" width="10" height="11.8" rx="2.6"/><path d="M10.4 6.8c.9-1 2.3-1 3.2 0"/><path d="M8.2 4c2.2-2.2 5.4-2.2 7.6 0"/><path d="M10.8 15.6h2.4"/>',
    cloud: '<path d="M7.6 18.4h9.2a3.5 3.5 0 0 0 .5-7 5.3 5.3 0 0 0-10.2-1.3 3.7 3.7 0 0 0 .5 8.3z"/><path d="M12 12.6v3.6M10.4 14.2 12 12.6l1.6 1.6"/>',
    account: '<circle cx="12" cy="8.9" r="3.3"/><path d="M5.4 19.6c.9-3.1 3.5-4.8 6.6-4.8 1.6 0 3 .4 4.2 1.3"/><path d="M17.8 15.2h3.4v3.4"/><path d="M21.2 15.2a5.6 5.6 0 0 0-1.6-1.4"/>',
    fold: '<path d="M11 4.2H7a2.6 2.6 0 0 0-2.6 2.6v10.4A2.6 2.6 0 0 0 7 19.8h4z"/><path d="M13 4.2h4a2.6 2.6 0 0 1 2.6 2.6v10.4a2.6 2.6 0 0 1-2.6 2.6h-4z"/><path d="M12 4.4v15.2" stroke-dasharray="1.5 2"/>',
    box: '<path d="M4.2 7.8 12 4l7.8 3.8v8.4L12 20 4.2 16.2z"/><path d="M4.2 7.8 12 11.6l7.8-3.8M12 11.6V20"/>',
    drop: '<path d="M12 3.6c3.4 4 5.6 6.7 5.6 9.7a5.6 5.6 0 0 1-11.2 0c0-3 2.2-5.7 5.6-9.7z"/><path d="M9.6 13.6a2.7 2.7 0 0 0 2.3 2.4"/>',
    /* v2287 — 발열(온도계) · 급방전(배터리) 아이콘 */
    thermo: '<path d="M9.8 14.2V5.4a2.2 2.2 0 0 1 4.4 0v8.8a4 4 0 1 1-4.4 0z"/><path d="M12 8.4v7.2"/><path d="M16.6 6.4h3.2M16.6 9.6h2.2"/>',
    battery: '<rect x="3.4" y="7.6" width="15.2" height="8.8" rx="2.2"/><path d="M21 10.4v3.2"/><path d="M6.4 10.4v3.2M9.6 10.4v3.2"/>',
    note: '<path d="M6 3.6h8.6L19 8v12.4H6z"/><path d="M14.2 3.8V8H19"/><path d="M9 12.4h7M9 15.6h5"/>'
  };
  function svg(name){
    var p = ICON[name] || ICON.note;
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  }

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s){ return String(s || '').toLowerCase().replace(/\s+/g, ''); }

  function toast(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._mnT);
    t._mnT = setTimeout(function(){ t.classList.remove('show'); }, 1700);
  }

  function copyText(v, done){
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(v).then(done, function(){ fallback(); });
      return;
    }
    fallback();
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = v;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try{ ok = document.execCommand('copy'); }catch(e){ ok = false; }
      document.body.removeChild(ta);
      if(ok) done();
      else toast('복사가 막혔어요 — 길게 눌러 복사해 주세요');
    }
  }

  /* ── 내 멘트 저장/읽기 ─────────────────────────────────────────── */
  function loadMine(){
    try{
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      var arr = (d && d.items) ? d.items : [];
      MINE = arr.filter(function(x){
        return x && typeof x === 'object' && String(x.title || '').trim();
      }).map(function(x){
        return {
          id: String(x.id || ('my-' + Math.random().toString(36).slice(2, 8))),
          title: String(x.title || '').slice(0, 60),
          sit: String(x.sit || '').slice(0, 80),
          talk: String(x.talk || '').slice(0, 1200),
          sms: String(x.sms || '').slice(0, 1200),
          at: +x.at || 0,
          mine: true
        };
      });
    }catch(e){ MINE = []; }
  }
  function saveMine(){
    try{ localStorage.setItem(KEY, JSON.stringify({ v: 1, items: MINE })); }catch(e){}
  }

  /* ── 목록 만들기 ───────────────────────────────────────────────── */
  function cats(){
    var out = [{ id: 'all', name: '전체' }];
    var base = (DATA && DATA.cats) || [];
    for(var i = 0; i < base.length; i++) out.push({ id: base[i].id, name: base[i].name });
    if(MINE.length) out.push({ id: 'mine', name: '내 멘트', mine: true });
    return out;
  }
  function catOf(id){
    var base = (DATA && DATA.cats) || [];
    for(var i = 0; i < base.length; i++) if(base[i].id === id) return base[i];
    return { id: id, name: id, tint: 'blue' };
  }
  function items(){
    var base = (DATA && DATA.items) || [];
    var out = base.slice();
    if(MINE.length) out = out.concat(MINE);
    return out;
  }
  function hit(it){
    if(cat !== 'all'){
      if(cat === 'mine'){ if(!it.mine) return false; }
      else if(it.cat !== cat) return false;
    }
    if(!q) return true;
    var hay = norm([it.title, it.sit, it.talk, it.sms, it.tip, it.kw].join(' '));
    return hay.indexOf(q) >= 0;
  }

  function paintChips(){
    if(!chipEl) return;
    var list = cats(), html = '', i;
    for(i = 0; i < list.length; i++){
      var c = list[i], on = (c.id === cat);
      html += '<button class="mn-chip' + (on ? ' on' : '') + (c.mine ? ' mine' : '') + '" type="button" ' +
        'data-cat="' + esc(c.id) + '" role="button" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        esc(c.name) + '</button>';
    }
    chipEl.innerHTML = html;
  }

  function cardHtml(it){
    var c = it.mine ? { name: '내 멘트', tint: 'violet' } : catOf(it.cat);
    var tint = TINTS[c.tint] ? c.tint : 'blue';
    var html = '<article class="mn-card" data-id="' + esc(it.id) + '">';
    html += '<div class="mn-top">' +
      '<span class="mn-ic tint-' + tint + '">' + svg(it.mine ? 'note' : it.icon) + '</span>' +
      '<div class="mn-hd">' +
        '<span class="mn-cat">' + esc(c.name) + '</span>' +
        '<h3 class="mn-title">' + esc(it.title) + '</h3>' +
        (it.sit ? '<p class="mn-sit">' + esc(it.sit) + '</p>' : '') +
      '</div>' +
      (it.mine ? '<button class="mn-del" type="button" data-del="' + esc(it.id) + '" ' +
        'aria-label="이 내 멘트 삭제" title="삭제">✕</button>' : '') +
    '</div>';
    if(it.talk){
      html += '<section class="mn-blk mn-talk">' +
        '<div class="mn-h"><b><span class="mn-em" aria-hidden="true">🗣️</span>말로 설명</b>' +
        '<button class="mn-cp" type="button" data-cp="talk" data-id="' + esc(it.id) + '">말투 복사</button></div>' +
        '<p class="mn-tx">' + esc(it.talk) + '</p></section>';
    }
    if(it.sms){
      html += '<section class="mn-blk mn-sms">' +
        '<div class="mn-h"><b><span class="mn-em" aria-hidden="true">📩</span>문자·카톡 안내</b>' +
        '<button class="mn-cp gold" type="button" data-cp="sms" data-id="' + esc(it.id) + '">문자 복사</button></div>' +
        '<p class="mn-tx">' + esc(it.sms) + '</p></section>';
    }
    if(it.tip) html += '<p class="mn-tip"><span aria-hidden="true">⚠️</span> ' + esc(it.tip) + '</p>';
    html += '</article>';
    return html;
  }

  function paint(){
    if(!listEl) return;
    var all = items(), shown = [], i;
    for(i = 0; i < all.length; i++) if(hit(all[i])) shown.push(all[i]);
    var html = '', j;
    for(j = 0; j < shown.length; j++) html += cardHtml(shown[j]);
    listEl.innerHTML = html;
    if(emptyEl){
      emptyEl.hidden = shown.length !== 0;
      if(shown.length === 0){
        emptyEl.innerHTML = STATE === 'idle'
          ? '<b>멘트를 불러오는 중…</b><span>잠시만 기다려 주세요</span>'
          : (STATE === 'locked'
              ? '<b>초대코드 인증 후 표시됩니다</b><span>이 기기에서 한 번 인증하면 다음부터 바로 열립니다</span>'
              : (STATE === 'error'
                  ? '<b>멘트를 불러오지 못했습니다</b><span>화면을 한 번 새로고침해 주세요</span>'
                  : (q || cat !== 'all'
                      ? '<b>찾는 멘트가 없습니다</b><span>다른 키워드로 검색해 보세요' + (q ? ' · ' + esc(q) : '') + '</span>'
                      : '<b>아직 멘트가 없습니다</b><span>+ 내 멘트로 추가해 보세요</span>')));
      }
    }
    var cnt = root.querySelector('.mn-count');
    if(cnt) cnt.textContent = shown.length + ' / ' + all.length + '개';
  }

  /* ── 데이터 불러오기 ─────────────────────────────────────────────
     v169 — 멘트는 공개 파일(data/ment.json)이 아니라 초대코드를 통과한 기기만 받는
     보호 자료(서버 secureData → SecureData)에 있습니다. 이 화면 스크립트가 로더보다
     먼저 실행되므로, 로더가 준비될 때까지 잠깐 기다렸다가 붙습니다(info.js 와 같은 방식). */
  var mentBound = false;
  function applySecure(d){
    var m = d && d.ment;
    if(m && m.items && m.items.length){
      DATA = m;
      STATE = 'ok';
      paintChips(); paint();
      return true;
    }
    return false;
  }
  function bindSecure(tries){
    if(mentBound) return;
    if(window.SecureData && window.SecureData.onData){
      mentBound = true;
      if(!applySecure(window.SecureData.data)){ STATE = 'locked'; paintChips(); paint(); }
      window.SecureData.onData(function(d){ if(!applySecure(d)){ STATE = 'locked'; paintChips(); paint(); } });
      return;
    }
    if((tries || 0) < 120) setTimeout(function(){ bindSecure((tries || 0) + 1); }, 50);
  }
  function boot(){
    loadMine();
    paintChips(); paint();
    bindSecure(0);
  }
  function render(){ paintChips(); paint(); }

  /* ── v2268 — 전역 통합검색(search.js)에서 고정 멘트 카드를 바로 찾고 열기 위한 연결 ──
     · __mentIndex() 는 보호 자료로 받은 카드(제목·상황·검색어·본문)를 그대로 돌려줍니다(화면 밖으로 나가지 않음).
     · __mentJump(q, id) 는 [조립기 ↔ 고정 멘트 목록] 을 목록으로 바꾸고 검색어를 넣은 뒤 그 카드로 내려갑니다. */
  window.__mentIndex = function(){
    var base = (DATA && DATA.items) || [];
    return base.map(function(it){
      return { id: it.id, cat: it.cat, title: it.title, sit: it.sit || '', kw: it.kw || '',
               talk: it.talk || '', sms: it.sms || '', tip: it.tip || '' };
    });
  };
  window.__mentJump = function(query, id){
    try{ if(typeof window.__csSetMode === 'function') window.__csSetMode('list'); }catch(e){}
    function findCard(){
      if(!id || !listEl) return null;
      var escId = String(id).replace(/(["\\])/g, '\\$1');
      return listEl.querySelector('.mn-card[data-id="' + escId + '"]');
    }
    if(qEl && query != null){
      qEl.value = query;
      try{ qEl.dispatchEvent(new Event('input')); }catch(e){ q = norm(query); paint(); }
    }
    cat = 'all'; paintChips(); paint();
    var el = findCard();
    if(id && !el && qEl && qEl.value){          /* 검색어로 걸러져 안 보이면 전체 목록에서 그 카드로 */
      qEl.value = '';
      try{ qEl.dispatchEvent(new Event('input')); }catch(e){ q = ''; paint(); }
      paintChips(); paint();
      el = findCard();
    }
    if(el){
      try{ el.scrollIntoView({ block: 'start' }); }catch(e){}
      el.classList.add('hit');
      setTimeout(function(){ el.classList.remove('hit'); }, 1800);
    }
  };

  /* ── 입력 ──────────────────────────────────────────────────────── */
  if(qEl){
    qEl.addEventListener('input', function(){ q = norm(qEl.value); paint(); });
    qEl.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){ qEl.value = ''; q = ''; paint(); }
    });
  }
  if(clrEl) clrEl.addEventListener('click', function(){
    if(qEl){ qEl.value = ''; qEl.focus(); }
    q = ''; paint();
  });
  root.addEventListener('input', function(e){
    if(e.target === qEl && clrEl) clrEl.classList.toggle('on', !!qEl.value);
  });

  if(chipEl) chipEl.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.mn-chip') : null;
    if(!b) return;
    cat = b.getAttribute('data-cat') || 'all';
    paintChips(); paint();
    if(listEl) listEl.scrollTop = 0;
  });

  /* 복사 · 삭제 */
  if(listEl) listEl.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-cp],[data-del]') : null;
    if(!b) return;
    if(b.hasAttribute('data-del')){ askDelete(b.getAttribute('data-del')); return; }
    var id = b.getAttribute('data-id') || '';
    var which = b.getAttribute('data-cp');
    var all = items(), it = null, i;
    for(i = 0; i < all.length; i++) if(String(all[i].id) === String(id)){ it = all[i]; break; }
    if(!it) return;
    var v = which === 'sms' ? it.sms : it.talk;
    if(!v){ toast(which === 'sms' ? '문자 안내가 없는 멘트입니다' : '말로 설명이 없는 멘트입니다'); return; }
    copyText(v, function(){
      toast('복사됐어요! 바로 붙여넣으세요');
      b.classList.add('ok');
      setTimeout(function(){ b.classList.remove('ok'); }, 1200);
    });
  });

  /* ── 내 멘트 추가 창 ───────────────────────────────────────────── */
  var modal = null;
  function buildModal(){
    if(modal && modal.parentNode) return modal;
    modal = document.createElement('div');
    modal.className = 'mn-modal';
    modal.id = 'mnModal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="mn-box" role="dialog" aria-modal="true" aria-labelledby="mnModalT">' +
        '<h3 class="mn-box-t" id="mnModalT">내 멘트 추가</h3>' +
        '<p class="mn-box-s">이 기기에만 저장됩니다. 제목은 필수, 말투·문자는 하나 이상 적어 주세요.</p>' +
        '<label class="mn-f"><span>제목</span>' +
          '<input id="mnFTitle" type="text" maxlength="50" placeholder="예: 유심 인식불가 안내" ' +
          'autocomplete="off" spellcheck="false"></label>' +
        '<label class="mn-f"><span>언제 쓰는 멘트인가요</span>' +
          '<input id="mnFSit" type="text" maxlength="80" placeholder="예: 유심이 인식되지 않을 때" ' +
          'autocomplete="off" spellcheck="false"></label>' +
        '<label class="mn-f"><span>말로 설명 (구어체)</span>' +
          '<textarea id="mnFTalk" rows="3" placeholder="고객님, …"></textarea></label>' +
        '<label class="mn-f"><span>문자·카톡 안내 (공식)</span>' +
          '<textarea id="mnFSms" rows="3" placeholder="고객님, …"></textarea></label>' +
        '<div class="mn-box-btns">' +
          '<button class="mn-no" type="button">취소</button>' +
          '<button class="mn-ok" type="button">저장</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function(e){ if(e.target === modal) closeModal(); });
    modal.querySelector('.mn-no').addEventListener('click', closeModal);
    modal.querySelector('.mn-ok').addEventListener('click', saveNew);
    document.addEventListener('keydown', function(e){
      if(!modal || modal.hidden) return;
      if(e.key === 'Escape'){ e.preventDefault(); closeModal(); }
    });
    return modal;
  }
  function openModal(){
    buildModal();
    modal.hidden = false;
    var t = document.getElementById('mnFTitle');
    if(t){ t.value = ''; try{ t.focus({ preventScroll: true }); }catch(e){} }
    ['mnFSit', 'mnFTalk', 'mnFSms'].forEach(function(id){
      var el = document.getElementById(id);
      if(el) el.value = '';
    });
  }
  function closeModal(){ if(modal) modal.hidden = true; }
  function saveNew(){
    var title = (document.getElementById('mnFTitle') || {}).value || '';
    var sit = (document.getElementById('mnFSit') || {}).value || '';
    var talk = (document.getElementById('mnFTalk') || {}).value || '';
    var sms = (document.getElementById('mnFSms') || {}).value || '';
    title = title.trim();
    if(!title){ toast('제목을 적어 주세요'); focus('mnFTitle'); return; }
    if(!talk.trim() && !sms.trim()){ toast('말투나 문자 중 하나는 적어 주세요'); focus('mnFTalk'); return; }
    MINE.unshift({
      id: 'my-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      title: title.slice(0, 60),
      sit: sit.trim().slice(0, 80),
      talk: talk.trim().slice(0, 1200),
      sms: sms.trim().slice(0, 1200),
      at: Date.now(),
      mine: true
    });
    saveMine();
    closeModal();
    cat = 'mine';
    paintChips(); paint();
    toast('내 멘트에 저장했어요');
    if(listEl) listEl.scrollTop = 0;
  }
  function focus(id){
    var el = document.getElementById(id);
    if(el){ try{ el.focus({ preventScroll: true }); }catch(e){} }
  }

  /* 삭제 — 앱 안 확인창(03 주차할인의 .adlg)을 그대로 씁니다 */
  function askBox(opt){
    if(typeof window.__askBox === 'function') return window.__askBox(opt);
    return new Promise(function(resolve){
      var wrap = document.createElement('div');
      wrap.className = 'adlg';
      wrap.innerHTML = '<div class="adlg-box" role="dialog" aria-modal="true">' +
        '<h3 class="adlg-t">' + esc(opt.title || '확인') + '</h3>' +
        '<p class="adlg-msg">' + esc(opt.msg || '') + '</p>' +
        '<div class="adlg-btns"><button class="adlg-no" type="button">' + esc(opt.cancel || '취소') + '</button>' +
        '<button class="adlg-ok' + (opt.danger ? ' danger' : '') + '" type="button">' + esc(opt.ok || '확인') + '</button></div></div>';
      document.body.appendChild(wrap);
      function end(v){ try{ document.body.removeChild(wrap); }catch(e){} resolve(!!v); }
      wrap.querySelector('.adlg-ok').addEventListener('click', function(){ end(true); });
      wrap.querySelector('.adlg-no').addEventListener('click', function(){ end(false); });
      wrap.addEventListener('click', function(e){ if(e.target === wrap) end(false); });
    });
  }
  function askDelete(id){
    var it = null, i;
    for(i = 0; i < MINE.length; i++) if(String(MINE[i].id) === String(id)){ it = MINE[i]; break; }
    if(!it) return;
    askBox({
      title: '내 멘트 삭제',
      msg: '“' + it.title + '” 을(를) 지울까요? 이 기기에서만 지워집니다.',
      ok: '삭제', cancel: '취소', danger: true
    }).then(function(yes){
      if(!yes) return;
      MINE = MINE.filter(function(x){ return String(x.id) !== String(id); });
      saveMine();
      if(!MINE.length && cat === 'mine') cat = 'all';
      paintChips(); paint();
      toast('삭제했어요');
    });
  }

  if(addBtn) addBtn.addEventListener('click', openModal);

  /* 홈 [빠른 실행] → 05 탭의 멘트 화면으로 */
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-ment-open]') : null;
    if(!b) return;
    setTimeout(function(){
      if(window.__infoJump){ try{ window.__infoJump('ment'); }catch(err){} }
    }, 20);
  });

  boot();
})();
