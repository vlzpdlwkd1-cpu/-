/* ══════════════ 10 실전 꿀팁 (v2.2.102 · 서버 버전 17) ══════════════
   · v2.2.102 — 삭제 확인([삭제 확인])을 누르는 순간 로컬 목록에서 먼저 지우고(optimistic delete) 바로 다시 그립니다.
     서버 tipsDelete 는 그 뒤에 보내고, 실패(!ok · 네트워크 오류)하면 지우기 전 위치 그대로 되살려 짧게 알려 줍니다.
   · v2.2.97 — 우측 상단 '내 이름 … 자동 표기' 배지(#ftWho) 제거 · 서버 기본 표기('상록센터 동료')는 화면에 '동료' 로 표시.
   · 현장에서 겪은 노하우를 실명(초대코드 기준 서버 자동 표기)으로 나누는 단일 피드.
   · 실명은 서버 비공개 Script Properties(CODE_NAMES)에만 있습니다 — 이 파일·공개 소스에 이름 0건.
     서버가 요청자의 초대코드를 검증해 tipsWho(내 이름)·tipsList(작성자 이름)로 돌려줍니다.
   · 서버 API(모두 POST 본문 · window.INVITE_API · 초대코드/기기ID는 주소가 아니라 본문):
       tipsWho    { code, deviceId }                    → { ok, name }
       tipsList   { code, deviceId }                    → { ok, server, tips:[…] }
       tipsAdd    { code, deviceId, model, body, ver }  → { ok, id }
       tipsLike   { code, deviceId, tid [, cid [, rid]] } → { ok, liked, likes }
       tipsReply  { code, deviceId, tid, cid?, body }   → { ok, id }
       tipsDelete { code, deviceId, tid [, cid [, rid]] } → { ok, removed }
   · 서버 버전이 17 미만(bad_action)이면 친절한 준비 안내 배너를 띄우고 입력을 잠가 둡니다.
   · 이 탭이 활성일 때 Ctrl+K 는 통합 커맨드 창 대신 이 화면의 검색창(#ftSearch)으로 —
     js/search.js 가 toggle() 전에 window.__ftCtrlK() 를 먼저 봅니다.
   · 카테고리 칩 없음 — 정렬 칩(도움돼요 순 · 최신순) · 검색 · [+ 팁 등록] 만.
   · 본문은 여러 줄(최대 1,000자, textarea · 줄바꿈 유지) · 모델명은 선택(자동완성/자유 입력).
   · 👍 따봉은 글·댓글·답글 각각 1기기(초대코드) 1표 토글 · 댓글/답글은 └ 들여쓰기 · 본인만 삭제. */
(function(){
  'use strict';
  var page = document.getElementById('page-tips');
  if(!page) return;

  var elSearch = document.getElementById('ftSearch');
  var elSearchBox = document.getElementById('ftSearchBox');
  var elClear = document.getElementById('ftClear');
  var elAdd = document.getElementById('ftAdd');
  var elCount = document.getElementById('ftCount');
  var elBanner = document.getElementById('ftBanner');
  var elFeed = document.getElementById('ftFeed');
  var elEmpty = document.getElementById('ftEmpty');
  var sortBtns = Array.prototype.slice.call(page.querySelectorAll('.ft-sortb'));
  var elModal = document.getElementById('ftModal');
  var elClose = document.getElementById('ftClose');
  var elCancel = document.getElementById('ftCancel');
  var elSend = document.getElementById('ftSend');
  var elBody = document.getElementById('ftBody');
  var elModel = document.getElementById('ftModel');
  var elModelList = document.getElementById('ftModelList');
  var elMsg = document.getElementById('ftMsg');
  var elCountC = document.getElementById('ftCountC');
  var elModalWho = document.getElementById('ftModalWho');
  var toastEl = document.getElementById('toast');

  var VER = 'v22102';
  var BODY_MAX = 1000;
  var CMT_MAX = 300;
  var NAME_FALLBACK = '동료';
  var NAME_SERVER_DEFAULT = '상록센터 동료';   /* 서버 v17 CODE_NAMES 미등록 코드의 기본 표기 → 화면에는 '동료' 로 */

  var S = {
    loaded: false, loading: false, ready: false,
    serverBad: false, netErr: false, authErr: '',
    tips: [], sort: 'help', q: '',
    who: '',
    expanded: {},    /* tid -> true (댓글 펼침) */
    replyTo: {},     /* tid -> { cid, name } (답글 대상) */
    draft: {},       /* tid -> 댓글 입력 중 글 */
    delArm: {},      /* key -> 삭제 확인 만료 시각(ms) */
    busy: {},        /* key -> true (중복 클릭 방지) */
    sendingTip: false
  };

  function ls(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }

  /* HTML 에 넣는 모든 글자 — 태그·따옴표를 그대로 글자로만 보이게 */
  function safeHtml(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function toast(msg, ms){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(window.__ftToastTimer);
    window.__ftToastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, ms || 2200);
  }

  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function timeOf(o){ if(o && o.ts) return Number(o.ts); var t = Date.parse((o && o.at) || ''); return isFinite(t) ? t : 0; }
  function fmtTime(o){
    var t = timeOf(o);
    if(!t) return '';
    var d = new Date(t), now = new Date();
    var day0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if(t >= day0) return '오늘 ' + hm;
    if(t >= day0 - 86400000) return '어제 ' + hm;
    var days = Math.floor((day0 - t) / 86400000);
    if(days >= 2 && days <= 6) return days + '일 전';
    if(d.getFullYear() === now.getFullYear()) return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
  }
  function initial(name){
    var s = String(name == null ? '' : name).replace(/^\s+/, '');
    return s ? s.charAt(0) : '?';
  }
  /* 화면에 보이는 이름 — 비어 있거나 서버 기본 표기('상록센터 동료')면 중립 '동료' 로 */
  function dispName(name){
    var s = String(name == null ? '' : name).trim();
    return (!s || s === NAME_SERVER_DEFAULT) ? NAME_FALLBACK : s;
  }

  /* ── 서버 호출 — invite-gate.js 와 같은 POST(JSON 본문 · text/plain · 8초 타임아웃) ── */
  function api(action, params, cb){
    var apiUrl = window.INVITE_API || '';
    var code = ls(window.INVITE_CODE_KEY || 'sangrokInviteCode');
    var dev = ls(window.INVITE_DEVICE_KEY || 'sangrokDeviceId');
    if(!apiUrl || !code || !dev){ cb(new Error('no_code')); return; }
    if(!(window.fetch && window.Promise)){ cb(new Error('no_fetch')); return; }
    var body = { action: action, code: code, deviceId: dev }, k;
    if(params){
      for(k in params){
        if(Object.prototype.hasOwnProperty.call(params, k) && params[k] !== undefined && params[k] !== null) body[k] = params[k];
      }
    }
    var settled = false;
    function done(err, obj){ if(settled) return; settled = true; cb(err, obj); }
    var opts = { method: 'POST', cache: 'no-store', redirect: 'follow',
                 headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                 body: JSON.stringify(body) };
    var ctrl = null;
    try{ if(window.AbortController){ ctrl = new AbortController(); opts.signal = ctrl.signal; } }catch(e){}
    var timer = setTimeout(function(){ try{ if(ctrl) ctrl.abort(); }catch(e){} }, 8000);
    fetch(apiUrl, opts)
      .then(function(r){ return r.text(); })
      .then(function(txt){
        clearTimeout(timer);
        var b = String(txt).replace(/^\s*\)\]\}'[^\n]*\n/, ''), obj = null;
        try{ obj = JSON.parse(b); }catch(e){}
        if(obj && typeof obj === 'object'){ done(null, obj); return; }
        done(new Error('bad_response'));
      })
      .catch(function(err){ clearTimeout(timer); done(err || new Error('net')); });
  }

  /* ── 목록에서 찾기 ── */
  function findTip(tid){
    for(var i = 0; i < S.tips.length; i++) if(S.tips[i].id === tid) return S.tips[i];
    return null;
  }
  function findComment(tip, cid){
    if(!tip || !tip.comments) return null;
    for(var i = 0; i < tip.comments.length; i++) if(tip.comments[i].id === cid) return tip.comments[i];
    return null;
  }
  function findReply(comment, rid){
    if(!comment || !comment.replies) return null;
    for(var i = 0; i < comment.replies.length; i++) if(comment.replies[i].id === rid) return comment.replies[i];
    return null;
  }

  function normQ(s){ return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }
  function hay(t){
    var parts = [t.model || '', t.body || '', t.author || ''];
    var cs = t.comments || [], i, j, rs;
    for(i = 0; i < cs.length; i++){
      parts.push(cs[i].author || '', cs[i].body || '');
      rs = cs[i].replies || [];
      for(j = 0; j < rs.length; j++) parts.push(rs[j].author || '', rs[j].body || '');
    }
    return normQ(parts.join(' '));
  }
  function viewList(){
    var q = normQ(S.q), out = [], i;
    for(i = 0; i < S.tips.length; i++){
      if(q && hay(S.tips[i]).indexOf(q) < 0) continue;
      out.push(S.tips[i]);
    }
    out.sort(function(a, b){
      if(S.sort === 'help'){
        var d = (b.likes || 0) - (a.likes || 0);
        if(d) return d;
      }
      return timeOf(b) - timeOf(a);
    });
    return out;
  }
  function commentCount(t){
    var cs = t.comments || [], n = cs.length, i;
    for(i = 0; i < cs.length; i++) n += (cs[i].replies || []).length;
    return n;
  }

  /* ── 그리기 ── */
  function likeBtn(kind, t, c, r, likes, liked, disabled){
    var attrs = 'data-ftlike="' + kind + '" data-tid="' + safeHtml(t.id) + '"';
    if(c) attrs += ' data-cid="' + safeHtml(c.id) + '"';
    if(r) attrs += ' data-rid="' + safeHtml(r.id) + '"';
    return '<button class="ft-like' + (liked ? ' on' : '') + (kind === 'tip' ? '' : ' sm') + '" type="button" ' + attrs +
      ' aria-pressed="' + (liked ? 'true' : 'false') + '"' + (disabled ? ' disabled' : '') +
      ' title="따봉 — 1기기(초대코드) 1표"><span class="ft-like-em" aria-hidden="true">👍</span> <b>' + (likes || 0) + '</b></button>';
  }
  function delKey(kind, tid, cid, rid){ return 'd:' + kind + ':' + tid + (cid ? ':' + cid : '') + (rid ? ':' + rid : ''); }
  function delBtn(kind, t, c, r, disabled){
    var key = delKey(kind, t.id, c ? c.id : '', r ? r.id : '');
    var armed = (S.delArm[key] || 0) > Date.now();
    var attrs = 'data-ftdel="' + kind + '" data-tid="' + safeHtml(t.id) + '" data-dkey="' + safeHtml(key) + '"';
    if(c) attrs += ' data-cid="' + safeHtml(c.id) + '"';
    if(r) attrs += ' data-rid="' + safeHtml(r.id) + '"';
    return '<button class="ft-del' + (armed ? ' on' : '') + '" type="button" ' + attrs + (disabled ? ' disabled' : '') + '>' +
      (armed ? '삭제 확인' : '삭제') + '</button>';
  }
  function avHtml(name, small){
    return '<span class="ft-av' + (small ? ' sm' : '') + '" aria-hidden="true">' + safeHtml(initial(dispName(name))) + '</span>';
  }

  function renderThread(t){
    var tid = safeHtml(t.id);
    var h = '<div class="ft-thread">';
    var cs = t.comments || [], i, j, c, r, rs;
    for(i = 0; i < cs.length; i++){
      c = cs[i];
      h += '<div class="ft-comment" data-cid="' + safeHtml(c.id) + '">';
      h += '<div class="ft-c-head">' + avHtml(c.author, true) + '<b class="ft-name">' + safeHtml(dispName(c.author)) + '</b><span class="ft-time">' + safeHtml(fmtTime(c)) + '</span></div>';
      h += '<div class="ft-c-body">' + safeHtml(c.body) + '</div>';
      h += '<div class="ft-c-acts">';
      h += likeBtn('comment', t, c, null, c.likes, c.liked, !S.ready || !!S.busy['like:' + t.id + ':' + c.id]);
      if(S.ready) h += '<button class="ft-reply-to" type="button" data-ftreplyto="' + tid + '" data-cid="' + safeHtml(c.id) + '">답글 달기</button>';
      if(c.mine) h += delBtn('comment', t, c, null, !S.ready);
      h += '</div>';
      rs = c.replies || [];
      for(j = 0; j < rs.length; j++){
        r = rs[j];
        h += '<div class="ft-reply" data-rid="' + safeHtml(r.id) + '">';
        h += '<div class="ft-c-head">' + avHtml(r.author, true) + '<b class="ft-name">' + safeHtml(dispName(r.author)) + '</b><span class="ft-time">' + safeHtml(fmtTime(r)) + '</span></div>';
        h += '<div class="ft-c-body">' + safeHtml(r.body) + '</div>';
        h += '<div class="ft-c-acts">';
        h += likeBtn('reply', t, c, r, r.likes, r.liked, !S.ready || !!S.busy['like:' + t.id + ':' + c.id + ':' + r.id]);
        if(r.mine) h += delBtn('reply', t, c, r, !S.ready);
        h += '</div></div>';
      }
      h += '</div>';
    }
    /* 댓글 입력칸 — 내 이름은 서버(tipsWho)가 초대코드로 자동 조회 */
    var rt = S.replyTo[t.id] || null;
    h += '<div class="ft-cform">';
    h += '<div class="ft-cwho"><span aria-hidden="true">👤</span> <b>' + safeHtml(dispName(S.who)) + '</b> 이름으로 자동 입력됨</div>';
    if(rt) h += '<div class="ft-repto"><span>↳ <b>' + safeHtml(rt.name) + '</b> 님에게 답글</span><button class="ft-repto-x" type="button" data-ftrepto-cancel="' + tid + '" aria-label="답글 대상 취소">✕</button></div>';
    h += '<div class="ft-crow">';
    h += '<input class="ft-cin" data-ftcin="' + tid + '" type="text" maxlength="' + CMT_MAX + '" autocomplete="off" placeholder="' +
      (rt ? safeHtml(rt.name) + ' 님에게 답글…' : '댓글을 입력하세요…') + '" value="' + safeHtml(S.draft[t.id] || '') + '"' +
      (S.ready ? '' : ' disabled') + ' aria-label="댓글 입력">';
    h += '<button class="ft-csend" type="button" data-ftcsend="' + tid + '"' + (S.ready && !S.busy['reply:' + t.id] ? '' : ' disabled') + '>등록</button>';
    h += '</div></div>';
    h += '</div>';
    return h;
  }

  function renderCard(t){
    var tid = safeHtml(t.id);
    var open = !!S.expanded[t.id];
    var h = '<article class="ft-card" role="listitem" data-tid="' + tid + '">';
    h += '<div class="ft-card-h">';
    if(t.model) h += '<span class="ft-model">' + safeHtml(t.model) + '</span>';
    h += '<span class="ft-auth">' + avHtml(t.author) + '<b class="ft-name">' + safeHtml(dispName(t.author)) + '</b></span>';
    h += '<span class="ft-time">' + safeHtml(fmtTime(t)) + '</span>';
    h += '</div>';
    h += '<div class="ft-body">' + safeHtml(t.body) + '</div>';
    h += '<div class="ft-acts">';
    h += likeBtn('tip', t, null, null, t.likes, t.liked, !S.ready || !!S.busy['like:' + t.id]);
    h += '<button class="ft-cbtn' + (open ? ' on' : '') + '" type="button" data-ftthread="' + tid + '" aria-expanded="' + (open ? 'true' : 'false') + '"><span aria-hidden="true">💬</span> 댓글 ' + commentCount(t) + '</button>';
    if(t.mine) h += '<span class="ft-sp"></span>' + delBtn('tip', t, null, null, !S.ready);
    h += '</div>';
    if(open) h += renderThread(t);
    h += '</article>';
    return h;
  }

  function render(){
    if(elModalWho) elModalWho.textContent = dispName(S.who);

    /* 서버 상태 배너 */
    if(S.serverBad){
      elBanner.hidden = false;
      elBanner.className = 'ft-banner';
      elBanner.innerHTML = '<span class="ft-banner-em" aria-hidden="true">⏳</span><span><b>서버 v17 준비 중</b> — 10 실전 꿀팁은 서버를 <b>v17</b>로 배포하면 열립니다. 배포 뒤 <b>[다시 확인]</b>을 눌러 주세요.</span><button class="ft-retry" type="button" data-ftretry="1">다시 확인</button>';
    } else if(S.netErr){
      elBanner.hidden = false;
      elBanner.className = 'ft-banner err';
      elBanner.innerHTML = '<span class="ft-banner-em" aria-hidden="true">📡</span><span>서버에 연결하지 못했어요. 잠시 뒤 <b>[다시 확인]</b>을 눌러 주세요.</span><button class="ft-retry" type="button" data-ftretry="1">다시 확인</button>';
    } else if(S.authErr){
      elBanner.hidden = false;
      elBanner.className = 'ft-banner err';
      elBanner.innerHTML = '<span class="ft-banner-em" aria-hidden="true">🔒</span><span>초대코드 확인이 필요해요 — 잠시 뒤 다시 열어 주세요.</span>';
    } else {
      elBanner.hidden = true; elBanner.innerHTML = '';
    }
    elAdd.disabled = !S.ready;

    /* 목록 */
    var list = viewList();
    if(!S.loaded && S.loading) elCount.textContent = '불러오는 중…';
    else if(!S.ready && S.serverBad) elCount.textContent = '준비 중';
    else if(!S.ready) elCount.textContent = '—';
    else if(S.q) elCount.textContent = '검색 결과 ' + list.length + '개 · 전체 ' + S.tips.length + '개';
    else elCount.textContent = '팁 ' + list.length + '개';

    if((!S.loaded && S.loading) || !S.ready){
      elFeed.innerHTML = '';
      elEmpty.hidden = true;
    } else if(!list.length){
      elFeed.innerHTML = '';
      elEmpty.hidden = false;
      elEmpty.innerHTML = S.q
        ? '<b>해당하는 꿀팁이 없어요</b>다른 말로 검색해 보세요.'
        : '<b>아직 등록된 꿀팁이 없어요</b>첫 번째 꿀팁을 [+ 팁 등록]으로 남겨 주세요.';
    } else {
      elEmpty.hidden = true;
      var html = '', i;
      for(i = 0; i < list.length; i++) html += renderCard(list[i]);
      elFeed.innerHTML = html;
    }

    for(var s = 0; s < sortBtns.length; s++){
      var on = sortBtns[s].getAttribute('data-ftsort') === S.sort;
      sortBtns[s].classList.toggle('on', on);
      sortBtns[s].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if(elClear) elClear.hidden = !S.q;
  }

  /* ── 서버에서 불러오기 ── */
  function refresh(){
    if(S.loading) return;
    S.loading = true;
    S.netErr = false; S.authErr = '';
    if(!S.loaded) render();
    var pending = 2;
    function one(){ pending--; if(pending <= 0){ S.loading = false; S.loaded = true; render(); } }
    api('tipsWho', null, function(err, res){
      if(!err && res && res.ok){ S.who = String(res.name || ''); }
      else if(res && res.reason === 'bad_action'){ S.serverBad = true; S.ready = false; }
      one();
    });
    api('tipsList', null, function(err, res){
      if(!err && res && res.ok){
        S.serverBad = false; S.ready = true; S.netErr = false; S.authErr = '';
        S.tips = res.tips || [];
      } else if(res && res.reason === 'bad_action'){
        S.serverBad = true; S.ready = false;
      } else if(res && (res.reason === 'invalid' || res.reason === 'locked' || res.reason === 'throttle')){
        S.ready = false; S.authErr = res.reason;
      } else {
        S.ready = false; S.netErr = true;
      }
      one();
    });
  }
  function reload(cb){
    api('tipsList', null, function(err, res){
      if(err || !res || !res.ok){
        if(res && res.reason === 'bad_action'){ S.serverBad = true; S.ready = false; render(); }
        else if(cb) cb(false);
        return;
      }
      S.tips = res.tips || [];
      S.ready = true; S.serverBad = false; S.netErr = false; S.authErr = '';
      render();
      if(cb) cb(true);
    });
  }

  /* ── 검색 ── */
  function focusSearch(){
    try{ elSearch.focus({ preventScroll: true }); elSearch.select(); }
    catch(e){ try{ elSearch.focus(); }catch(e2){} }
    try{ if(elSearch.scrollIntoView) elSearch.scrollIntoView({ block: 'nearest' }); }catch(e){}
    if(elSearchBox){
      elSearchBox.classList.add('hit');
      setTimeout(function(){ elSearchBox.classList.remove('hit'); }, 800);
    }
  }

  elSearch.addEventListener('input', function(){
    S.q = elSearch.value || '';
    render();
  });
  elSearch.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      e.preventDefault(); e.stopPropagation();
      if(elSearch.value){ elSearch.value = ''; S.q = ''; render(); }
      else { try{ elSearch.blur(); }catch(err){} }
    }
  });
  if(elClear) elClear.addEventListener('click', function(){
    elSearch.value = ''; S.q = ''; render();
    try{ elSearch.focus(); }catch(e){}
  });
  for(var si = 0; si < sortBtns.length; si++){
    sortBtns[si].addEventListener('click', function(){
      S.sort = this.getAttribute('data-ftsort') || 'help';
      render();
    });
  }

  /* Ctrl+K — 이 탭이 활성일 때만 가로챕니다(search.js 가 먼저 부름). */
  window.__ftCtrlK = function(){
    if(!page.classList.contains('on')) return false;
    focusSearch();
    return true;
  };
  window.__ftFocusSearch = focusSearch;
  window.__ftOnShow = function(){
    if(!S.loaded && !S.loading){ refresh(); return; }
    if((S.serverBad || S.netErr) && !S.loading) refresh();   /* 배포 뒤 탭을 다시 열면 자동 재확인 */
  };

  /* ── [+ 팁 등록] · 배너 [다시 확인] ── */
  page.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;
    if(t.closest('#ftAdd')){ openModal(); return; }
    if(t.closest('[data-ftretry]')){ S.loaded = false; S.loading = false; refresh(); return; }
  });

  /* ── 피드 — 클릭·입력 위임 ── */
  elFeed.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;
    var lb = t.closest('[data-ftlike]');
    if(lb){ doLike(lb); return; }
    var th = t.closest('[data-ftthread]');
    if(th){
      var id = th.getAttribute('data-ftthread');
      S.expanded[id] = !S.expanded[id];
      render();
      return;
    }
    var rp = t.closest('[data-ftreplyto]');
    if(rp){
      var tid = rp.getAttribute('data-ftreplyto'), cid = rp.getAttribute('data-cid');
      var tip = findTip(tid), c = findComment(tip, cid);
      S.replyTo[tid] = { cid: cid, name: dispName(c && c.author) };
      render();
      var inp = elFeed.querySelector('.ft-cin[data-ftcin="' + tid + '"]');
      if(inp){ try{ inp.focus(); }catch(err){} }
      return;
    }
    var rc = t.closest('[data-ftrepto-cancel]');
    if(rc){
      var tid2 = rc.getAttribute('data-ftrepto-cancel');
      delete S.replyTo[tid2];
      render();
      return;
    }
    var sb = t.closest('[data-ftcsend]');
    if(sb){ doReply(sb.getAttribute('data-ftcsend')); return; }
    var db = t.closest('[data-ftdel]');
    if(db){ doDelete(db); return; }
  });
  elFeed.addEventListener('input', function(e){
    var t = e.target;
    if(t && t.classList && t.classList.contains('ft-cin')) S.draft[t.getAttribute('data-ftcin')] = t.value;
  });
  elFeed.addEventListener('keydown', function(e){
    var t = e.target;
    if(t && t.classList && t.classList.contains('ft-cin') && e.key === 'Enter' && !e.isComposing){
      e.preventDefault();
      doReply(t.getAttribute('data-ftcin'));
    }
  });

  function doLike(btn){
    if(!S.ready) return;
    var kind = btn.getAttribute('data-ftlike');
    var tid = btn.getAttribute('data-tid');
    var cid = btn.getAttribute('data-cid') || '';
    var rid = btn.getAttribute('data-rid') || '';
    var key = 'like:' + tid + (cid ? ':' + cid : '') + (rid ? ':' + rid : '');
    if(S.busy[key]) return;
    S.busy[key] = true;
    btn.disabled = true;
    var params = { tid: tid };
    if(cid) params.cid = cid;
    if(rid) params.rid = rid;
    api('tipsLike', params, function(err, res){
      delete S.busy[key];
      btn.disabled = false;
      if(err || !res || !res.ok){
        if(res && res.reason === 'bad_action'){ S.serverBad = true; S.ready = false; render(); return; }
        toast('따봉을 저장하지 못했어요' + (res && res.reason === 'forbidden' ? ' (권한 없음)' : ''));
        return;
      }
      var on = !!res.liked;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var b = btn.querySelector('b');
      if(b) b.textContent = String(res.likes || 0);
      var tip = findTip(tid);
      if(tip){
        if(kind === 'tip'){ tip.likes = res.likes; tip.liked = on; }
        else {
          var c = findComment(tip, cid);
          if(c){
            if(kind === 'comment'){ c.likes = res.likes; c.liked = on; }
            else { var r = findReply(c, rid); if(r){ r.likes = res.likes; r.liked = on; } }
          }
        }
      }
    });
  }

  function doReply(tid){
    if(!S.ready) return;
    if(S.busy['reply:' + tid]) return;
    var inp = elFeed.querySelector('.ft-cin[data-ftcin="' + tid + '"]');
    var text = inp ? String(inp.value || '').trim() : '';
    if(!text){
      if(inp){
        inp.classList.add('bad');
        try{ inp.focus(); }catch(e){}
        setTimeout(function(){ try{ inp.classList.remove('bad'); }catch(e2){} }, 900);
      }
      return;
    }
    if(text.length > CMT_MAX) text = text.slice(0, CMT_MAX);
    var rt = S.replyTo[tid] || null;
    var params = { tid: tid, body: text };
    if(rt && rt.cid) params.cid = rt.cid;
    S.busy['reply:' + tid] = true;
    var sendBtn = elFeed.querySelector('.ft-csend[data-ftcsend="' + tid + '"]');
    if(sendBtn) sendBtn.disabled = true;
    api('tipsReply', params, function(err, res){
      delete S.busy['reply:' + tid];
      if(err || !res || !res.ok){
        if(sendBtn) sendBtn.disabled = false;
        if(res && res.reason === 'bad_action'){ S.serverBad = true; S.ready = false; render(); return; }
        var msg = res && res.reason === 'no_body' ? '내용을 적어 주세요'
                : res && res.reason === 'full' ? '댓글이 가득 찼어요'
                : '댓글을 보내지 못했어요';
        toast(msg);
        return;
      }
      S.draft[tid] = '';
      if(S.replyTo[tid]) delete S.replyTo[tid];
      S.expanded[tid] = true;
      reload();
    });
  }

  function doDelete(btn){
    if(!S.ready) return;
    var kind = btn.getAttribute('data-ftdel');
    var tid = btn.getAttribute('data-tid');
    var cid = btn.getAttribute('data-cid') || '';
    var rid = btn.getAttribute('data-rid') || '';
    var key = btn.getAttribute('data-dkey') || delKey(kind, tid, cid, rid);
    /* 두 번 눌러 삭제 — 처음 누르면 [삭제 확인], 4초 안에 다시 누르면 삭제 */
    if((S.delArm[key] || 0) <= Date.now()){
      S.delArm[key] = Date.now() + 4000;
      btn.classList.add('on');
      btn.textContent = '삭제 확인';
      setTimeout(function(){
        if((S.delArm[key] || 0) <= Date.now()){
          var cur = elFeed.querySelector('[data-dkey="' + key + '"]');
          if(cur){ cur.classList.remove('on'); cur.textContent = '삭제'; }
        }
      }, 4100);
      return;
    }
    S.delArm[key] = 0;
    if(S.busy['del:' + key]) return;
    S.busy['del:' + key] = true;

    /* v2.2.102 — 삭제 확인을 누른 순간 화면에서 먼저 지웁니다(optimistic delete).
       서버 왕복을 기다리느라 항목이 잠깐 남아 있던 현상을 없앱니다.
       실패(네트워크 · 권한 · 서버 오류)하면 지우기 전 위치 그대로 되살립니다. */
    var backup = null, i;
    if(kind === 'tip'){
      var at = -1;
      for(i = 0; i < S.tips.length; i++){ if(S.tips[i].id === tid){ at = i; break; } }
      if(at >= 0){
        backup = { kind: 'tip', at: at, item: S.tips[at], expanded: !!S.expanded[tid],
                   replyTo: S.replyTo[tid] || null, draft: S.draft[tid] };
        S.tips.splice(at, 1);
      }
    } else {
      var tip = findTip(tid);
      var c = findComment(tip, cid);
      if(c){
        if(kind === 'reply'){
          var r = findReply(c, rid);
          if(r){
            var rat = (c.replies || []).indexOf(r);
            backup = { kind: 'reply', tip: tip, comment: c, at: rat, item: r };
            c.replies.splice(rat, 1);
          }
        } else {
          var cat = (tip.comments || []).indexOf(c);
          backup = { kind: 'comment', tip: tip, at: cat, item: c,
                     replyTo: (S.replyTo[tid] && S.replyTo[tid].cid === cid) ? S.replyTo[tid] : null,
                     draft: S.draft[tid] };
          tip.comments.splice(cat, 1);
        }
      }
    }
    if(backup){
      if(kind === 'tip'){
        delete S.expanded[tid]; delete S.replyTo[tid]; delete S.draft[tid];
      } else if(kind === 'comment' && backup.replyTo){
        delete S.replyTo[tid];
      }
      render();     /* 서버 응답을 기다리지 않고 화면에서 즉시 사라짐 */
    }

    function restore(){
      if(!backup) return;
      if(backup.kind === 'tip'){
        var at2 = Math.max(0, Math.min(backup.at, S.tips.length));
        S.tips.splice(at2, 0, backup.item);
        if(backup.expanded) S.expanded[tid] = true;
        if(backup.replyTo) S.replyTo[tid] = backup.replyTo;
        if(backup.draft != null) S.draft[tid] = backup.draft;
      } else if(backup.kind === 'comment'){
        var cs = backup.tip.comments || (backup.tip.comments = []);
        var ca = Math.max(0, Math.min(backup.at, cs.length));
        cs.splice(ca, 0, backup.item);
        if(backup.replyTo) S.replyTo[tid] = backup.replyTo;
        if(backup.draft != null) S.draft[tid] = backup.draft;
      } else if(backup.kind === 'reply'){
        var rs = backup.comment.replies || (backup.comment.replies = []);
        var ra = Math.max(0, Math.min(backup.at, rs.length));
        rs.splice(ra, 0, backup.item);
      }
      render();
    }

    var params = { tid: tid };
    if(cid) params.cid = cid;
    if(rid) params.rid = rid;
    api('tipsDelete', params, function(err, res){
      delete S.busy['del:' + key];
      if(err || !res || !res.ok){
        if(res && res.reason === 'bad_action'){ S.serverBad = true; S.ready = false; }
        restore();
        if(res && res.reason === 'bad_action'){ toast('서버를 확인할 수 없어 삭제를 되돌렸어요'); return; }
        toast(res && res.reason === 'forbidden' ? '본인이 쓴 것만 삭제할 수 있어요 · 되돌렸어요' : '삭제하지 못했어요 · 되돌렸어요');
        return;
      }
      toast('삭제했어요');
    });
  }

  /* ── 팁 등록 창 ── */
  function setMsg(text){ if(elMsg) elMsg.textContent = text || ''; }
  function updateCountC(){ if(elCountC && elBody) elCountC.textContent = String((elBody.value || '').length); }
  function fillModels(){
    if(!elModelList) return;
    var arr = [];
    try{ if(typeof window.__repairIndex === 'function') arr = window.__repairIndex() || []; }catch(e){ arr = []; }
    var h = '';
    for(var i = 0; i < arr.length && i < 400; i++){
      var m = arr[i]; if(!m || !m.model) continue;
      h += '<option value="' + safeHtml(m.model) + '">' + safeHtml(m.name || '') + '</option>';
    }
    elModelList.innerHTML = h;
  }
  function openModal(){
    if(!S.ready){
      toast(S.serverBad ? '서버 v17 배포 후 등록할 수 있어요' : '서버에 연결된 뒤 등록할 수 있어요');
      return;
    }
    if(!elModal) return;
    if(elModelList && !elModelList.childNodes.length) fillModels();
    elBody.value = ''; elModel.value = ''; setMsg(''); updateCountC();
    elModalWho.textContent = dispName(S.who);
    elModal.hidden = false;
    try{ elBody.focus(); }catch(e){}
  }
  function closeModal(){ if(elModal) elModal.hidden = true; }

  function sendTip(){
    if(S.sendingTip || !S.ready) return;
    var body = String(elBody.value || '').trim();
    if(!body){ setMsg('경험을 한 줄 이상 적어 주세요'); try{ elBody.focus(); }catch(e){} return; }
    if(body.length > BODY_MAX) body = body.slice(0, BODY_MAX);
    var model = String(elModel.value || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    S.sendingTip = true; elSend.disabled = true; elSend.textContent = '등록 중…'; setMsg('');
    api('tipsAdd', { model: model, body: body, ver: VER }, function(err, res){
      S.sendingTip = false; elSend.disabled = false; elSend.textContent = '등록';
      if(err || !res || !res.ok){
        if(res && res.reason === 'bad_action'){ S.serverBad = true; S.ready = false; render(); setMsg('서버 v17 배포 후 등록할 수 있어요'); return; }
        var m = res && res.reason === 'no_body' ? '경험을 한 줄 이상 적어 주세요'
              : res && res.reason === 'full' ? '꿀팁이 가득 찼어요 — 오래된 글을 정리한 뒤 다시 시도해 주세요'
              : res && res.reason === 'quota' ? '서버 저장 공간이 가득 찼어요'
              : '등록하지 못했어요 · 잠시 뒤 다시 시도해 주세요';
        setMsg(m);
        return;
      }
      closeModal();
      toast('팁을 등록했어요');
      S.sort = 'new';
      reload();
    });
  }

  if(elAdd) elAdd.addEventListener('click', openModal);
  if(elClose) elClose.addEventListener('click', closeModal);
  if(elCancel) elCancel.addEventListener('click', closeModal);
  if(elModal){
    elModal.addEventListener('click', function(e){ if(e.target === elModal) closeModal(); });
  }
  if(elBody) elBody.addEventListener('input', updateCountC);
  if(elSend) elSend.addEventListener('click', sendTip);
  if(elModel) elModel.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); try{ elBody.focus(); }catch(err){} }
  });
  document.addEventListener('keydown', function(e){
    if(elModal && !elModal.hidden && e.key === 'Escape'){
      e.preventDefault(); e.stopPropagation();
      closeModal();
    }
  }, true);

  render();
  /* 해시로 바로 들어와 이미 이 탭이 켜져 있으면 바로 불러옵니다 */
  if(page.classList.contains('on')) refresh();
})();
