/* ══════════════════ 10페이지 · 메모장 (v102 · v110 검색 하이라이트·순서 · v112 목록 가시성 · v113 다중 폴더 · v115 자유 폴더 · v119 이미지자료 · v120 폴더 탭 드래그 · v124 백업 저장·복원 · v206 폴더 지정 유지) ══════════════════
   · v206 — 폴더 지정 유지 보강(동료 제보: "메모가 없는 카테고리는 폴더 지정하고 업데이트하면 폴더 지정이 초기화된다").
            폴더별 PC 경로(dirs)를 이 기기(localStorage sangteol.memo.dirs.v1)에도 사본으로 남겨,
            업데이트로 위젯이 다시 뜨는 동안에도 마지막으로 고른 폴더가 '(미지정)'으로 돌아가지 않습니다.
            런처가 빈 값·모르는 값으로 답해도 사본을 지우지 않고(지우는 것은 폴더 삭제·추가 취소 때뿐),
            메모가 0개인 카테고리의 경로도 그대로 둡니다. 위젯이 늦게 떠도 30초마다 조용하게 다시 붙어 봅니다.
   · v124 — 메모 유실 방지(백업·복원). 툴바에 [백업 저장] [백업 복원] 버튼.
            [백업 저장]은 본문·표·그림·폴더·순서를 .json 한 파일로 내려받고,
            [백업 복원]은 그 파일을 검사한 뒤 확인 모달에서 병합(없는 메모만) / 전체 복원 중 골라 되살립니다.
            PC 위젯(런처 v94+)과 연결되면 7일에 한 번, 문서\똑똑수첩_백업\memo-backup-YYYY-MM-DD.json 으로
            조용히 자동 백업을 보내고, 위젯이 최근 5개만 남깁니다.
   · v120 — 폴더 탭을 마우스로 끌어 순서를 바꿉니다. [전체]만 맨 앞 고정이고
            똑똑수첩·이미지자료·개인자료·공유자료·내 폴더는 모두 자유롭게 옮길 수 있습니다(× 삭제 버튼은 제외).
            바꾼 순서는 folders 배열(localStorage sangteol.memo.folders.v1)에 즉시 저장되어 새로고침해도 유지됩니다.
   · v119 — 🖼️ 이미지자료 고정 탭(slot imgdata). 똑똑수첩 다음, 사용자 폴더 앞에 늘 있고 × 삭제가 없습니다.
            이 탭에서만 표(HTML <table>)와 그림(image/*)을 붙여넣습니다 — Ctrl+V · [+ 이미지 첨부] · 끌어다 놓기.
            표는 허용 태그만 남기는 정제(화이트리스트) 후 n.rich 에, 그림은 캔버스로 줄인 Data URL 을 n.imgs 에 보관하고
            썸네일 갤러리로 보여 주며 누르면 크게 봅니다(라이트박스). 목록·검색·.txt 저장은 n.body(표 글자까지 뽑은 평문)를 씁니다.
            PC 위젯(런처 v91 이상)이 켜져 있으면 「제목.txt」 + 「제목.rich.json」 두 파일로 폴더에 함께 보관합니다.
   · v115 — 폴더(탭)를 원하는 만큼 만들고 이름·색을 바꾸거나 삭제합니다.
            [전체] + 기본 [똑똑수첩] + 사용자가 추가한 폴더들. 기본 똑똑수첩은 삭제 불가,
            나머지(개인자료 초록→분홍 · 공유자료 · 새로 만든 폴더)는 탭의 × 로 삭제합니다.
            삭제는 '탭과 PC 폴더 연결'만 끊고 PC 폴더의 .txt 파일은 지우지 않습니다.
            [+ 폴더 추가] 로 이름 · 색(초록·분홍·연두·보라·주황·하늘 6가지) · PC 폴더(선택)를 정합니다.
            폴더 목록은 이 기기(localStorage sangteol.memo.folders.v1)에 기억하고,
            기존 v113 사용자의 default·personal·shared 메모와 폴더 경로는 그대로 이어집니다.
   · v113 — 폴더별 보기 · 전체 탭 카드의 폴더 색 배지 · 어느 탭에서든 모든 폴더 통합 검색.
   · v112 — 목록 위에 '📋 메모 목록 (N)' 머리를 두고, 좁은 창에서는 목록을 편집창 위에 컴팩트하게(내부 스크롤)
            놓아 스크롤 없이 목록과 편집창을 함께 보고, [▾ 접기/▸ 펼치기] 로 편집창을 넓힐 수 있습니다.
   · 여러 개 메모 — 제목·본문은 이 브라우저(localStorage)에 즉시 저장
   · v110 — 검색어를 넣으면 본문이 '하이라이트 보기'로 바뀌어 일치한 단어가 형광펜처럼 칠해지고
            첫 일치로 스크롤됩니다. ▴/▾ 로 이전·다음 일치를 오가고, 하이라이트를 클릭하거나
            [편집]을 누르면 그 자리에 커서가 놓여 바로 고칠 수 있습니다.
   · v110 — 목록은 ⋮⋮ 를 잡아 끌어(마우스·펜) 순서를 바꾸고 ↑↓ 로도 옮깁니다. 바꾼 순서는
            이 기기(localStorage)와, PC 위젯이 켜져 있으면 폴더의 `_똑똑수첩_순서.txt` 에도 남깁니다.
   · PC 위젯(런처 v87+, v89 슬롯 3개, v90 자유 슬롯)이 켜져 있으면 127.0.0.1:47391 의 /memo/* 로
     지정 폴더에 .txt 로도 저장 */
(function(){
  'use strict';
  var page = document.getElementById('page-memo');
  if(!page) return;
  var KEY = 'sangteol.memo.v1';
  var FOLD_KEY = 'sangteol.memo.listFold.v1';   /* v112 — 좁은 창에서 목록 접기/펼치기 기억 */
  var TAB_KEY = 'sangteol.memo.folderTab.v1';   /* v113 — 마지막으로 보던 폴더 탭 */
  var FOLDERS_KEY = 'sangteol.memo.folders.v1'; /* v115 — 폴더 목록(이름·색)을 이 기기에 기억 */
  var DIRS_KEY = 'sangteol.memo.dirs.v1';       /* v206 — 폴더별 PC 경로 사본(위젯이 잠깐 꺼져 있어도 '지정한 폴더'가 보이게) */
  var BASE = 'http://127.0.0.1:47391';
  var ORDER_FILE = '_똑똑수첩_순서';     /* 폴더 모드 — 목록 순서를 적어 두는 파일(목록에는 안 보입니다) */

  /* v115 — 탭 색 6가지 (시안 확정) */
  var PALETTE = [
    { hex: '#16a34a', name: '초록' },
    { hex: '#db2777', name: '분홍' },
    { hex: '#65a30d', name: '연두' },
    { hex: '#7c3aed', name: '보라' },
    { hex: '#ea580c', name: '주황' },
    { hex: '#0284c7', name: '하늘' }
  ];
  /* v115 — 처음 상태. key 는 런처(/memo/*)의 slot 이름과 같습니다
     v119 — 이미지자료(imgdata)는 표·이미지 붙여넣기 전용 '고정 탭'으로, 똑똑수첩과 함께 삭제할 수 없습니다
     v120 — 탭 순서는 마우스 드래그로 자유롭게 (BASE_FOLDERS 순서는 처음 한 번만 쓰는 기본값) */
  var BASE_FOLDERS = [
    { key: 'default',  name: '똑똑수첩', color: '#16a34a', fixed: true },
    { key: 'imgdata',  name: '이미지자료', color: '#4f46e5', fixed: true },
    { key: 'personal', name: '개인자료', color: '#db2777' },
    { key: 'shared',   name: '공유자료', color: '#65a30d' }
  ];
  var IMG_SLOT = 'imgdata';            /* v119 — 이미지자료 고정 탭의 슬롯 ID */
  var IMG_FOLDER = { key: 'imgdata', name: '이미지자료', color: '#4f46e5', fixed: true };
  var MAX_FOLDERS = 12;

  var folders = [];                     /* [{key, name, color, fixed}] — 순서는 사용자가 탭을 끌어 바꿀 수 있음([전체]는 늘 맨 앞) */

  var qEl = document.getElementById('memoQ');
  var listEl = document.getElementById('memoList');
  var sideEl = document.getElementById('memoSide');
  var countEl = document.getElementById('memoCount');
  var foldBtn = document.getElementById('memoFold');
  var titleEl = document.getElementById('memoTitle');
  var bodyEl = document.getElementById('memoBody');
  var hlEl = document.getElementById('memoHL');
  var hlBar = document.getElementById('memoHLBar');
  var cntEl = document.getElementById('memoCnt');
  var hlEditBtn = document.getElementById('memoHlEdit');
  var stateEl = document.getElementById('memoState');
  var metaEl = document.getElementById('memoMeta');
  var dirEl = document.getElementById('memoDir');
  var noteEl = document.getElementById('memoNote');
  var tabsEl = document.getElementById('memoTabs');
  var shintEl = document.getElementById('memoShint');
  var mfLbl = document.getElementById('mfLbl');
  var mfDot = document.getElementById('mfDot');
  var pickBtn = document.getElementById('memoPickDir');
  var openBtn = document.getElementById('memoOpenDir');
  var editBtn = document.getElementById('memoEditFolder');
  var slotEl = document.getElementById('memoSlot');
  var slotNameEl = document.getElementById('memoSlotName');
  var pinBtn = document.getElementById('memoPin');   /* v128 — 📌 고정/고정 해제 */
  /* v2.4.0 — 이모지 대신 공통 선형 SVG 아이콘(js/icons.js) */
  function IC(name, cls){
    if(window.__IC) return window.__IC(name, cls);
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }
  /* v119 — 🖼️ 이미지자료 (표·이미지 붙여넣기) */
  var richEl = document.getElementById('memoRich');
  var imgsEl = document.getElementById('memoImgs');
  var imgBar = document.getElementById('memoImgBar');
  var imgUse = document.getElementById('memoImgUse');
  var imgFile = document.getElementById('memoImgFile');
  var imgAddBtn = document.getElementById('memoImgAdd');
  var lbEl = document.getElementById('memoImgLb');
  var lbPic = document.getElementById('memoImgLbPic');
  var lbCap = document.getElementById('memoImgLbCap');
  var lbX = document.getElementById('memoImgLbX');
  var editBox = document.querySelector('#page-memo .memo-edit');

  var notes = [];
  var cur = '';
  var tab = 'all';                      /* all | 폴더 key */
  var dirs = dirsCacheRead();           /* slot → PC 폴더 경로 (런처 /memo/dir + v206 이 기기 사본) */
  var bridge = { ok: false };
  var lsTimer = null, txtTimer = null, editing = false, orderTimer = null;

  /* 검색 하이라이트 상태 */
  var hlOn = false;        /* 지금 본문 대신 하이라이트 보기가 떠 있는지 */
  var hlEdit = false;      /* 검색 중에 [편집]을 눌러 본문을 고치는 중인지 */
  var hlHits = [];         /* [{s,e}] 본문 안 일치 위치 */
  var hlCur = 0;
  /* v124 — 메모 백업 저장·복원 요소 (다른 요소 참조와 함께 맨 위에서 잡아 둡니다 —
     클릭 처리 코드보다 먼저 값이 들어가야 리스너가 붙습니다) */
  var bkSaveBtn = document.getElementById('memoBkSave');
  var bkLoadBtn = document.getElementById('memoBkLoad');
  var bkFileEl = document.getElementById('memoBkFile');
  var bkModal = document.getElementById('memoBkModal');
  var mbkSum = document.getElementById('mbkSum');
  var mbkNote = document.getElementById('mbkNote');
  /* v115 — 빈 폴더 탭을 처음 열었을 때: 글자를 치면 그 폴더에 새 메모를 만듭니다 */
  var pendingSlot = '';

  /* 폴더 추가·편집 모달 상태 */
  var mfModal = document.getElementById('memoFoldModal');
  var mfTitle = document.getElementById('mfTitle');
  var mfName = document.getElementById('mfName');
  var mfPal = document.getElementById('mfPalette');
  var mfPath = document.getElementById('mfPath');
  var mfPick = document.getElementById('mfPick');
  var mfNote = document.getElementById('mfNote');
  var mfSave = document.getElementById('mfSave');
  var mfDel = document.getElementById('mfDelete');
  var mfEditKey = null;     /* null = 새 폴더 추가, 문자열 = 편집 중인 폴더 key */
  var mfSlot = '';          /* 새 폴더에 쓸 슬롯 ID */
  var mfColor = '#7c3aed';
  var mfDir = '';
  var mfPickedNow = false;  /* 추가를 취소할 때 방금 잡은 PC 연결을 되돌리기 위해 */

  function uid(){ return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  /* v2246 — 메모 id 는 이 앱이 만든 짧은 글자(영문·숫자·-·_)만 씁니다.
     예전 저장본·손으로 고친 JSON 에 `"` · `<` 같은 글자가 섞여 있으면 목록을 그릴 때
     data-id 속성을 깨뜨려 화면에 다른 태그가 들어갈 수 있었습니다 — 읽을 때 걸러 새 id 로 바꿉니다. */
  function idOk(v){ return typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v); }
  function norm2(s){ return String(s || '').trim().toLowerCase().replace(/\s+/g, ''); }
  function find(id){ for(var i = 0; i < notes.length; i++){ if(notes[i].id === id) return notes[i]; } return null; }
  function isSearching(){ return !!norm2(qEl.value); }
  function stamp(t){
    var d = new Date(t || Date.now());
    function p(n){ return (n < 10 ? '0' : '') + n; }
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function say(msg){ if(stateEl) stateEl.textContent = msg; }
  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; });
  }

  /* ══════════ v146 — 앱 안 확인 창 ══════════
     03 주차할인의 확인 창(.adlg · window.__askBox)과 같은 모양을 씁니다.
     360px 미니창에서 브라우저 window.confirm 이 화면 밖으로 밀리던 문제를 없앱니다.
     주차할인 화면이 없을 때에도 같은 확인 창을 그리도록 작은 대체 구현을 둡니다. */
  function ask(opt){
    opt = opt || {};
    if(typeof window.__askBox === 'function') return window.__askBox(opt);
    return new Promise(function(resolve){
      var old = document.querySelector('.adlg');
      if(old){ try{ old.parentNode.removeChild(old); }catch(e){} }
      var wrap = document.createElement('div');
      wrap.className = 'adlg';
      var items = (opt.items || []).map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('');
      wrap.innerHTML =
        '<div class="adlg-box" role="dialog" aria-modal="true" aria-labelledby="adlgT">' +
          '<h3 class="adlg-t" id="adlgT">' + esc(opt.title || '확인') + '</h3>' +
          '<p class="adlg-msg">' + esc(opt.msg || '') + '</p>' +
          (items ? '<ul class="adlg-list">' + items + '</ul>' : '') +
          '<div class="adlg-btns">' +
            '<button class="adlg-no" type="button">' + esc(opt.cancel || '취소') + '</button>' +
            '<button class="adlg-ok' + (opt.danger ? ' danger' : '') + '" type="button">' + esc(opt.ok || '확인') + '</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);
      var done = false;
      function end(v){
        if(done) return;
        done = true;
        document.removeEventListener('keydown', onKey, true);
        try{ document.body.removeChild(wrap); }catch(e){}
        resolve(!!v);
      }
      function onKey(e){
        if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); end(false); }
        else if(e.key === 'Enter'){ e.preventDefault(); e.stopPropagation(); end(true); }
      }
      wrap.querySelector('.adlg-ok').addEventListener('click', function(){ end(true); });
      wrap.querySelector('.adlg-no').addEventListener('click', function(){ end(false); });
      wrap.addEventListener('click', function(e){ if(e.target === wrap) end(false); });
      document.addEventListener('keydown', onKey, true);
      setTimeout(function(){ var b = wrap.querySelector('.adlg-ok'); if(b){ try{ b.focus({ preventScroll:true }); }catch(e){} } }, 30);
    });
  }

  /* ══════════ v119 — 🖼️ 이미지자료 (표 · 이미지 붙여넣기 전용 고정 탭) ══════════
     · 이 탭의 메모만 서식·그림을 씁니다. 다른 폴더는 지금처럼 .txt 평문 그대로입니다.
     · 표: Ctrl+V 로 들어온 HTML 을 화이트리스트로 정제해 <table> 그대로 보관합니다(n.rich).
     · 그림: 붙여넣기·[+ 이미지 첨부]·끌어다 놓기 → 캔버스로 줄여 Data URL 로 보관합니다(n.imgs).
     · 목록·검색·.txt 저장은 n.body(표 글자까지 뽑은 평문)를 쓰므로 검색·형광펜이 그대로 동작합니다. */
  var IMG_MAX_W = 1400, IMG_MAX_H = 1800;
  var IMG_QUOTA_WARN = 3600000;      /* 이미지가 약 3.6MB 를 넘으면 알립니다(localStorage 한도 ~5MB) */
  var richTimer = null;

  function isImgSlot(k){ return String(k || '') === IMG_SLOT; }
  function isImgNote(n){ return !!n && isImgSlot(rawSlot(n)) && !!folderOf(IMG_SLOT); }
  function noteImgs(n){ return (n && n.imgs && n.imgs.length) ? n.imgs : []; }
  /* PC 폴더(.rich.json)에 실어 보낼 때 쓰는 그림 사본 */
  function nodeImgsPayload(n){
    var list = noteImgs(n), out = [], i;
    for(i = 0; i < list.length; i++){
      out.push({ id: list[i].id, src: list[i].src, w: list[i].w, h: list[i].h, name: list[i].name, at: list[i].at });
    }
    return out;
  }
  /* 저장된 그림 목록을 검사합니다 — data:image/ 만 받고, 이상한 값은 버립니다 */
  function cleanImgs(list){
    var out = [], i;
    if(!list || !list.length) return out;
    for(i = 0; i < list.length; i++){
      var x = list[i] || {};
      var src = String(x.src || '');
      if(src.indexOf('data:image/') !== 0) continue;
      out.push({ id: String(x.id || ('i' + Date.now().toString(36) + i)), src: src,
                 w: +x.w || 0, h: +x.h || 0, name: String(x.name || '이미지').slice(0, 60), at: +x.at || Date.now() });
      if(out.length >= 60) break;
    }
    return out;
  }
  /* 허용 태그만 남기는 정제 — 모든 on* 속성·스크립트·외부 그림·링크 색은 버립니다 */
  var RICH_OK = { TABLE:1, THEAD:1, TBODY:1, TFOOT:1, CAPTION:1, COLGROUP:1, COL:1, TR:1, TD:1, TH:1,
                  B:1, STRONG:1, I:1, EM:1, U:1, S:1, BR:1, P:1, DIV:1, SPAN:1,
                  UL:1, OL:1, LI:1, H1:1, H2:1, H3:1, BLOCKQUOTE:1, PRE:1, CODE:1, HR:1, A:1 };
  function richClean(html){
    var box = document.createElement('div');
    box.innerHTML = String(html == null ? '' : html);
    var bad = box.querySelectorAll('script,style,link,meta,iframe,frame,object,embed,applet,form,input,button,' +
      'select,textarea,svg,img,video,audio,canvas,math,base,noscript,template');
    for(var b = 0; b < bad.length; b++){ if(bad[b].parentNode) bad[b].parentNode.removeChild(bad[b]); }
    richWalk(box);
    return box.innerHTML;
  }
  function richWalk(node){
    var kids = [], c, i;
    for(c = node.firstChild; c; c = c.nextSibling) kids.push(c);
    for(i = 0; i < kids.length; i++){
      var el = kids[i];
      if(el.nodeType === 8){ if(el.parentNode) el.parentNode.removeChild(el); continue; }
      if(el.nodeType !== 1) continue;
      var tag = String(el.tagName || '').toUpperCase();
      if(!RICH_OK[tag]){
        richWalk(el);
        var parent = el.parentNode;
        if(!parent) continue;
        while(el.firstChild) parent.insertBefore(el.firstChild, el);
        parent.removeChild(el);
        continue;
      }
      var keep = {}, at = el.attributes, k;
      for(k = 0; k < at.length; k++){
        var nm = String(at[k].name || '').toLowerCase(), vl = String(at[k].value || '');
        if(nm === 'colspan' || nm === 'rowspan'){ if(/^\d{1,2}$/.test(vl)) keep[nm] = vl; }
        else if(nm === 'scope' && /^(row|col|rowgroup|colgroup)$/i.test(vl)){ keep[nm] = vl; }
        else if(nm === 'href' && tag === 'A' && /^(https?:|mailto:)/i.test(vl.trim())){ keep.href = vl.trim(); }
      }
      while(el.attributes.length) el.removeAttribute(el.attributes[0].name);
      for(k in keep){ if(Object.prototype.hasOwnProperty.call(keep, k)) el.setAttribute(k, keep[k]); }
      if(tag === 'A'){ el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); }
      richWalk(el);
    }
  }
  /* 서식 HTML → 평문 (목록 미리보기·검색·.txt 저장). 셀은 탭, 줄은 줄바꿈으로 뽑습니다 */
  function richText(el){
    var out = '';
    (function walk(node){
      for(var c = node.firstChild; c; c = c.nextSibling){
        if(c.nodeType === 3){ out += c.nodeValue; continue; }
        if(c.nodeType !== 1) continue;
        var tag = String(c.tagName || '').toUpperCase();
        if(tag === 'BR'){ out += '\n'; continue; }
        var block = /^(P|DIV|LI|TR|H1|H2|H3|BLOCKQUOTE|PRE|TABLE|THEAD|TBODY|TFOOT)$/.test(tag);
        if(block && out && out.charAt(out.length - 1) !== '\n') out += '\n';
        walk(c);
        if(tag === 'TD' || tag === 'TH') out += '\t';
        if(block && out && out.charAt(out.length - 1) !== '\n') out += '\n';
      }
    })(el || document.createElement('div'));
    return String(out).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/\n+$/g, '').replace(/^\n+/, '');
  }
  function richHtmlOf(n){
    var h = String((n && n.rich) || '');
    if(h) return richClean(h);
    var t = String((n && n.body) || '');
    return t ? ('<div>' + esc(t).replace(/\n/g, '<br>') + '</div>') : '';
  }
  function imgBytes(n){
    var list = noteImgs(n), t = 0;
    for(var i = 0; i < list.length; i++){ t += Math.round(String(list[i].src || '').length * 0.75); }
    return t;
  }
  function paintImgUse(n){
    if(!imgUse) return;
    var b = imgBytes(n);
    if(!b){ imgUse.textContent = ''; imgUse.title = ''; return; }
    imgUse.textContent = '이미지 ' + noteImgs(n).length + '장 · ' +
      (b >= 1048576 ? (b / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(b / 1024)) + 'KB');
    var over = b > IMG_QUOTA_WARN;
    imgUse.style.color = over ? '#c2410c' : '#5b53b8';
    imgUse.title = over ? '이 브라우저 저장 공간(약 5MB)이 거의 찼습니다 — 오래된 그림을 지우거나 PC 폴더(.rich.json)로 보관하세요' : '';
  }
  function renderRich(n){
    if(!richEl) return;
    var h = n ? richHtmlOf(n) : '';
    if(richEl.innerHTML !== h) richEl.innerHTML = h;
  }
  function renderImgs(n){
    if(!imgsEl) return;
    var list = noteImgs(n);
    imgsEl.innerHTML = '<div class="memo-imgcap">🖼️ 첨부한 그림 <b>' + list.length + '장</b> · 누르면 크게 보기</div>' +
      '<div class="memo-imgs-row">' + list.map(function(x, i){
      return '<figure class="mimg" data-i="' + i + '">' +
        '<img src="' + esc(x.src) + '" alt="' + esc(x.name) + '" title="눌러서 크게 보기">' +
        '<button class="mimg-x" type="button" data-i="' + i + '" aria-label="' + esc(x.name) + ' 삭제" title="이 그림 지우기">×</button>' +
        '<figcaption>' + esc(x.name) + '</figcaption></figure>';
    }).join('') + '</div>';
    paintImgUse(n);
  }
  /* 빈 폴더를 열어 둔 상태(pendingSlot)에서 글·표·그림이 들어오면 그 폴더에 새 메모를 만듭니다 */
  function ensureNote(){
    var n = find(cur);
    if(n) return n;
    if(!pendingSlot || !folderOf(pendingSlot)) return null;
    n = newNote(pendingSlot);
    notes.unshift(n);
    cur = n.id;
    pendingSlot = '';
    return n;
  }
  /* 지금 메모에 맞춰 본문 상자를 고릅니다 — 이미지자료만 서식 상자, 나머지는 예전 textarea */
  function paintEditor(){
    var n = find(cur);
    var on = isImgNote(n) || (!n && isImgSlot(pendingSlot) && !!folderOf(IMG_SLOT));
    if(imgBar) imgBar.hidden = !on;
    if(!on){
      if(richEl) richEl.hidden = true;
      if(imgsEl) imgsEl.hidden = true;
      if(!hlOn && bodyEl) bodyEl.hidden = false;
      return;
    }
    if(hlOn){
      if(richEl) richEl.hidden = true;
      if(imgsEl) imgsEl.hidden = true;
      return;
    }
    if(bodyEl) bodyEl.hidden = true;
    if(richEl) richEl.hidden = false;
    renderRich(n);
    renderImgs(n);
    if(imgsEl) imgsEl.hidden = !noteImgs(n).length;
    paintImgUse(n);
  }
  /* 서식 상자 글자가 바뀌면 → 평문(n.body)과 서식(n.rich)을 함께 저장합니다 */
  function richChanged(){
    var n = ensureNote();
    if(!n || !isImgNote(n)) return;
    n.rich = String(richEl.innerHTML || '');
    n.body = richText(richEl);
    n.updated = Date.now();
    say('저장 중…');
    renderList(); updateMeta(n); paintImgUse(n);
    clearTimeout(richTimer);
    richTimer = setTimeout(function(){
      var ok = persist();
      if(ok) say(bridge.ok && dirs[IMG_SLOT] ? ('이 기기 + ' + IMG_FOLDER.name + ' 폴더 저장됨') : '이 기기에 저장됨');
      if(bridge.ok && dirs[rawSlot(n)]) pushTxt(n);
    }, 420);
  }
  /* 캐럿 자리에 HTML 넣기 (표 붙여넣기) */
  function caretInsertHtml(html){
    try { richEl.focus(); } catch(e){}
    var done = false;
    try { done = document.execCommand('insertHTML', false, html); } catch(e0){ done = false; }
    if(done) return;
    var sel = window.getSelection ? window.getSelection() : null;
    if(sel && sel.rangeCount){
      var r = sel.getRangeAt(0);
      r.deleteContents();
      var tmp = document.createElement('div');
      tmp.innerHTML = html;
      var frag = document.createDocumentFragment();
      while(tmp.firstChild) frag.appendChild(tmp.firstChild);
      r.insertNode(frag);
      sel.removeAllRanges();
      var r2 = document.createRange();
      r2.selectNodeContents(richEl); r2.collapse(false);
      sel.addRange(r2);
    } else {
      richEl.innerHTML = String(richEl.innerHTML || '') + html;
    }
  }
  /* 그림 줄이기 — 가로 1400·세로 1800 이내로 줄여 Data URL (PNG 가 작으면 PNG) */
  function shrinkImage(file){
    return new Promise(function(resolve){
      try {
        var fr = new FileReader();
        fr.onload = function(){
          var im = new Image();
          im.onload = function(){
            try {
              var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
              if(!w || !h){ resolve(null); return; }
              var s = Math.min(1, IMG_MAX_W / w, IMG_MAX_H / h);
              var tw = Math.max(1, Math.round(w * s)), th = Math.max(1, Math.round(h * s));
              var cv = document.createElement('canvas');
              cv.width = tw; cv.height = th;
              var ctx = cv.getContext('2d');
              ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, tw, th);
              ctx.drawImage(im, 0, 0, tw, th);
              var png = '', jpg = '';
              try { png = cv.toDataURL('image/png'); } catch(e1){ png = ''; }
              try { jpg = cv.toDataURL('image/jpeg', 0.82); } catch(e2){ jpg = ''; }
              var src = '';
              if(png && jpg) src = (png.length <= jpg.length) ? png : jpg;
              else src = png || jpg;
              resolve(src ? { src: src, w: tw, h: th, name: String(file.name || '복사한 그림').slice(0, 60) } : null);
            } catch(e3){ resolve(null); }
          };
          im.onerror = function(){ resolve(null); };
          im.src = String(fr.result || '');
        };
        fr.onerror = function(){ resolve(null); };
        fr.readAsDataURL(file);
      } catch(e){ resolve(null); }
    });
  }
  /* 그림 여러 장을 지금 메모에 붙입니다 */
  function addImages(files){
    var n = ensureNote();
    if(!n || !isImgNote(n)){ say('이미지자료 탭의 메모에서만 그림을 넣을 수 있습니다'); return Promise.resolve(0); }
    var list = [], i;
    for(i = 0; i < files.length; i++){
      if(files[i] && /^image\//.test(String(files[i].type || ''))) list.push(files[i]);
    }
    if(!list.length){ say('그림 파일이 아닙니다'); return Promise.resolve(0); }
    if(list.length > 20) list = list.slice(0, 20);
    say('그림을 줄이는 중…');
    var chain = Promise.resolve(), got = 0;
    list.forEach(function(f){
      chain = chain.then(function(){
        return shrinkImage(f).then(function(x){
          if(!x) return;
          if(!n.imgs) n.imgs = [];
          n.imgs.push({ id: 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
                        src: x.src, w: x.w, h: x.h, name: x.name, at: Date.now() });
          got++;
        });
      });
    });
    return chain.then(function(){
      if(!got){ say('그림을 넣지 못했습니다'); return 0; }
      n.updated = Date.now();
      var ok = persist();
      renderList(); updateMeta(n); renderImgs(n); paintEditor();
      if(bridge.ok && dirs[IMG_SLOT]) pushTxt(n);
      if(!ok) return got;
      say('이미지 ' + got + '장 첨부됨' + (bridge.ok && dirs[IMG_SLOT] ? (' · ' + IMG_FOLDER.name + ' 폴더에도 저장') : ''));
      if(imgBytes(n) > IMG_QUOTA_WARN) say('그림 ' + got + '장 첨부됨 — 저장 공간이 거의 찼습니다(오래된 그림 정리 필요)');
      return got;
    });
  }
  function deleteImg(n, i){
    var list = noteImgs(n);
    if(!list[i]) return;
    /* v146 — 브라우저 confirm 대신 앱 안 확인 창 */
    ask({
      title: '그림 삭제',
      msg: '이 그림을 지울까요?',
      items: ['메모의 글·표는 그대로 둡니다.'],
      ok: '지우기', danger: true
    }).then(function(yes){
      if(!yes) return;
      if(!list[i]) return;
      list.splice(i, 1);
      n.updated = Date.now();
      persist(); updateMeta(n); renderImgs(n); paintEditor(); renderList();
      if(bridge.ok && dirs[rawSlot(n)]) pushTxt(n);
      say('그림 1장 삭제');
    });
  }
  var lbList = [], lbAt = 0;
  function openLb(n, idx){
    lbList = noteImgs(n || find(cur));
    if(!lbList.length || !lbList[idx]) return;
    lbAt = idx;
    lbPic.src = lbList[idx].src;
    lbPic.alt = lbList[idx].name || '이미지';
    lbCap.textContent = (lbList[idx].name || '이미지') + ' · ' + (idx + 1) + '/' + lbList.length + ' · 그림을 누르면 닫힙니다';
    lbEl.hidden = false;
  }
  function closeLbImg(){
    if(!lbEl) return;
    lbEl.hidden = true;
    if(lbPic) lbPic.removeAttribute('src');
  }

  /* ══════════ v206 — 폴더별 PC 경로를 이 기기에도 기억 ══════════
     동료 제보: "메모가 없는 카테고리는 폴더 지정하고 업데이트하면 폴더 지정이 초기화된다".
     dirs 는 런처(/memo/dir) 응답으로만 채워지는 메모리 값이라, 업데이트로 위젯이 다시 뜨는 동안
     (또는 첫 연결이 늦는 동안) 비어 있어 폴더가 모두 '(미지정)'으로 보였습니다.
     · 지정에 성공하면 이 기기(localStorage sangteol.memo.dirs.v1)에도 바로 사본을 남기고,
       화면을 그릴 때 그 사본을 먼저 씁니다 — 위젯 연결 전에도 마지막으로 고른 폴더가 그대로 보입니다.
     · 런처가 보낸 값 중 '비어 있지 않은 경로'만 반영합니다. 런처가 아직 모르거나 빈 값으로 답해도
       사본을 지우지 않고, 지우는 것은 사용자가 폴더를 삭제하거나 연결을 취소했을 때뿐입니다.
     · 메모 개수와는 무관합니다 — 메모가 0개인 카테고리의 경로도 그대로 남습니다. */
  function dirsCacheRead(){
    var out = {}, d = null;
    try { var raw = localStorage.getItem(DIRS_KEY); d = raw ? JSON.parse(raw) : null; } catch(e){ d = null; }
    if(d && typeof d === 'object'){
      for(var k in d){
        if(!Object.prototype.hasOwnProperty.call(d, k)) continue;
        if(typeof d[k] !== 'string') continue;
        var p = String(d[k]).trim();
        if(p) out[String(k)] = p;
      }
    }
    return out;
  }
  function dirsCacheWrite(){
    try { localStorage.setItem(DIRS_KEY, JSON.stringify(dirs)); } catch(e){}
  }
  /* 폴더 경로를 기억합니다(바뀐 것이 없으면 아무 일도 하지 않음) */
  function setDir(key, path){
    var p = String(path || '').trim();
    if(!key || !p) return false;
    if(dirs[key] === p) return false;
    dirs[key] = p;
    dirsCacheWrite();
    return true;
  }
  /* 사용자가 폴더를 지웠거나 지정을 취소했을 때만 기억을 지웁니다(서버 연결 해제는 부르는 쪽이 함께) */
  function forgetDir(key){
    if(!key) return;
    var had = Object.prototype.hasOwnProperty.call(dirs, key);
    if(had) delete dirs[key];
    if(had) dirsCacheWrite();
  }

  /* ── 폴더(탭) 헬퍼 (v115) ── */
  function isHex(s){ return /^#[0-9a-fA-F]{6}$/.test(String(s || '')); }
  function isFoldKey(k){ return k === 'default' || k === 'imgdata' || k === 'personal' || k === 'shared' || /^f_[A-Za-z0-9_-]{1,40}$/.test(String(k || '')); }
  function folderOf(k){
    for(var i = 0; i < folders.length; i++){ if(folders[i].key === k) return folders[i]; }
    return null;
  }
  function rawSlot(n){ return (n && n.slot) ? String(n.slot) : 'default'; }
  function slotOf(n){ var k = rawSlot(n); return folderOf(k) ? k : 'default'; }
  function slotOk(n){ return !!folderOf(rawSlot(n)); }
  function slotMeta(k){
    var f = folderOf(k);
    if(f) return f;
    if(folderOf('default')) return folderOf('default');
    return { key: 'default', name: '똑똑수첩', color: '#16a34a', fixed: true };
  }
  function rgbOf(hex){
    var h = String(hex || '').replace('#', '');
    if(h.length === 3){ h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2); }
    var n = parseInt(h, 16);
    if(isNaN(n)){ return [71, 85, 105]; }
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(hex, a){
    var c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function shade(hex, f){
    var c = rgbOf(hex), out = '';
    for(var i = 0; i < 3; i++){
      var v = Math.round(c[i] * (1 - f));
      out += (v < 16 ? '0' : '') + v.toString(16);
    }
    return '#' + out;
  }
  /* 탭·배지에 쓸 CSS 변수 (--fc 색 · --fcbg 배경 · --fcbd 테두리 · --fct 글자) */
  function colorVars(hex){
    return '--fc:' + hex + ';--fcbg:' + rgba(hex, .10) + ';--fcbd:' + rgba(hex, .42) + ';--fct:' + shade(hex, .18) + ';';
  }
  function nextFreeColor(){
    for(var i = 0; i < PALETTE.length; i++){
      var used = false;
      for(var j = 0; j < folders.length; j++){ if(norm2(folders[j].color) === norm2(PALETTE[i].hex)) used = true; }
      if(!used) return PALETTE[i].hex;
    }
    return PALETTE[3].hex;
  }
  /* 지금 보이는(살아 있는 폴더에 속한) 메모만 — 삭제한 폴더의 메모는 목록에 넣지 않습니다 */
  function liveNotes(){ return notes.filter(slotOk); }
  function liveCounts(){
    var c = { all: 0 }, i;
    for(i = 0; i < folders.length; i++){ c[folders[i].key] = 0; }
    for(i = 0; i < notes.length; i++){
      var k = rawSlot(notes[i]);
      if(!folderOf(k)) continue;
      c[k]++; c.all++;
    }
    return c;
  }
  function tabName(k){ return k === 'all' ? '전체' : slotMeta(k).name; }

  /* ── 폴더 목록 읽기·저장 ── */
  function loadFolders(){
    var saved = null;
    try { var raw = localStorage.getItem(FOLDERS_KEY); if(raw) saved = JSON.parse(raw); } catch(e){ saved = null; }
    var out = [], seen = {}, i;
    function put(f){
      if(!f || !f.key) return;
      var key = String(f.key);
      if(!isFoldKey(key) || seen[key]) return;
      var name = String(f.name || '').trim().slice(0, 14);
      if(!name) return;
      seen[key] = 1;
      out.push({ key: key, name: name, color: isHex(f.color) ? f.color : '#16a34a', fixed: key === 'default' || key === 'imgdata' });
    }
    if(saved && saved.length){ for(i = 0; i < saved.length; i++) put(saved[i]); }
    if(!out.length){ for(i = 0; i < BASE_FOLDERS.length; i++) put(BASE_FOLDERS[i]); }
    /* v120 — [전체] 탭만 맨 앞 고정입니다. 똑똑수첩·이미지자료·개인자료·공유자료·내 폴더는
       사용자가 마우스로 끌어 바꾼 순서를 그대로 살립니다(저장된 순서 유지). */
    var df = null, img = null;
    for(i = 0; i < out.length; i++){
      if(out[i].key === 'default') df = out[i];
      if(out[i].key === 'imgdata') img = out[i];
    }
    if(!df){ df = { key: 'default', name: '똑똑수첩', color: '#16a34a', fixed: true }; out.unshift(df); }
    df.fixed = true;
    df.name = String(df.name || '똑똑수첩').trim() || '똑똑수첩';
    /* v119 — 이미지자료 탭은 이름·색을 '이미지자료 · 인디고'로 고정합니다(기능이 슬롯에 묶여 있음) */
    if(!img){
      img = { key: 'imgdata', name: IMG_FOLDER.name, color: IMG_FOLDER.color, fixed: true };
      out.splice(out.indexOf(df) + 1, 0, img);     /* 예전 저장본에는 똑똑수첩 다음 자리에 */
    }
    img.name = IMG_FOLDER.name;
    img.color = IMG_FOLDER.color;
    img.fixed = true;
    folders = out;
    /* 예전(v118 이전) 저장본에 없던 이미지자료 탭을 새로 넣었으면 바로 기억합니다 */
    if(!saved || !saved.length || !seen.imgdata){ saveFolders(); }
  }
  function saveFolders(){
    var list = folders.map(function(f){ return { key: f.key, name: f.name, color: f.color, fixed: !!f.fixed }; });
    try { localStorage.setItem(FOLDERS_KEY, JSON.stringify(list)); } catch(e){}
  }

  /* ── 이 기기에 저장 ── */
  function persist(){
    try {
      localStorage.setItem(KEY, JSON.stringify({ notes: notes, cur: cur, order: orderKeys(), tab: tab }));
      return true;
    } catch(e){
      /* v119 — 이미지(Data URL)로 5MB 한도를 넘기면 저장이 실패합니다 — 사용자에게 바로 알립니다 */
      say('저장 공간이 가득 찼습니다 — 오래된 이미지자료를 지우거나 그림 수를 줄여 주세요');
      return false;
    }
  }
  /* 순서를 기억할 때 쓰는 이름 — 폴더 모드에서도 기기끼리 같은 규칙 */
  function okey(n){ return norm2(n.savedTitle || n.title) || ('#' + n.id); }
  function orderKeys(){ return notes.map(okey); }

  /* 저장된 순서(이름 목록)대로 notes 를 다시 늘어놓습니다. 모르는 메모는 뒤에 그대로 */
  function applyOrder(keys){
    if(!keys || !keys.length) return false;
    var q = {}, i;
    for(i = 0; i < keys.length; i++){ var k = String(keys[i] || ''); if(!q[k]) q[k] = []; q[k].push(i); }
    var placed = [], rest = [];
    for(i = 0; i < notes.length; i++){
      var kk = okey(notes[i]);
      if(q[kk] && q[kk].length) placed.push({ n: notes[i], i: q[kk].shift() });
      else rest.push(notes[i]);
    }
    placed.sort(function(a, b){ return a.i - b.i; });
    var next = placed.map(function(x){ return x.n; }).concat(rest);
    var same = next.length === notes.length;
    for(i = 0; same && i < next.length; i++){ if(next[i] !== notes[i]) same = false; }
    notes = next;
    return !same;
  }
  /* v113 — 한 폴더(slot) 안의 순서만 폴더의 순서 파일대로 다시 늘어놓습니다 */
  function applyOrderForSlot(keys, sk){
    if(!keys || !keys.length) return false;
    var q = {}, i;
    for(i = 0; i < keys.length; i++){ var k = String(keys[i] || ''); if(!q[k]) q[k] = []; q[k].push(i); }
    var vis = [];
    for(i = 0; i < notes.length; i++){ if(rawSlot(notes[i]) === sk) vis.push(notes[i]); }
    if(!vis.length) return false;
    var placed = [], rest = [];
    for(i = 0; i < vis.length; i++){
      var kk = okey(vis[i]);
      if(q[kk] && q[kk].length) placed.push({ n: vis[i], i: q[kk].shift() });
      else rest.push(vis[i]);
    }
    placed.sort(function(a, b){ return a.i - b.i; });
    var next = placed.map(function(x){ return x.n; }).concat(rest);
    var pos = 0, changed = false;
    for(i = 0; i < notes.length; i++){
      if(rawSlot(notes[i]) !== sk) continue;
      if(notes[i] !== next[pos]) changed = true;
      notes[i] = next[pos];
      pos++;
    }
    return changed;
  }
  function newNote(sk){
    return { id: uid(), title: '', body: '', updated: Date.now(), savedTitle: '', slot: sk || 'default', pin: false };
  }
  function load(){
    var savedOrder = null;
    try {
      var raw = localStorage.getItem(KEY);
      if(raw){
        var d = JSON.parse(raw);
        if(d && d.notes && d.notes.length){
          var idSeen = {}, idMap = {};
          notes = d.notes.map(function(n){
            var nid = idOk(n.id) ? n.id : uid();
            if(idSeen[nid]) nid = uid();
            idSeen[nid] = 1;
            if(n.id != null && String(n.id) !== nid) idMap[String(n.id)] = nid;
            return { id: nid, title: String(n.title || ''), body: String(n.body || ''),
                     updated: +n.updated || Date.now(), savedTitle: String(n.savedTitle || ''),
                     slot: String(n.slot || 'default'),
                     rich: String(n.rich || ''), imgs: cleanImgs(n.imgs),
                     pin: !!n.pin };   /* v128 — 예전 JSON(고정 없음)도 그대로 읽힙니다 */
          });
          cur = idMap[String(d.cur)] || d.cur || notes[0].id;
          savedOrder = d.order || null;
          if(d.tab) tab = String(d.tab);
        }
      }
    } catch(e){}
    try {
      var t2 = localStorage.getItem(TAB_KEY);
      if(t2) tab = t2;
    } catch(e){}
    if(savedOrder) applyOrder(savedOrder);
    if(tab !== 'all' && !folderOf(tab)) tab = 'all';
    if(!notes.length){ notes = [newNote('default')]; cur = notes[0].id; }
    var live = liveNotes();
    if(!live.length){ var blank = newNote('default'); notes.unshift(blank); live = [blank]; }
    if(!find(cur) || !slotOk(find(cur))) cur = live[0].id;
  }

  /* ── 지금 보이는 메모 (탭 · 검색) ── */
  /* 검색에 쓰는 글 — 제목 + 본문(표 글자까지 뽑은 평문) + 첨부 그림 이름 */
  function noteText(n){
    var t = String(n.title || '') + ' ' + String(n.body || '');
    var list = (n && n.imgs) ? n.imgs : [];
    for(var i = 0; i < list.length; i++){ t += ' ' + String(list[i].name || ''); }
    return t;
  }
  function visibleNotes(){
    var key = norm2(qEl.value);
    var list = notes.filter(slotOk);
    if(key) return list.filter(function(n){ return norm2(noteText(n)).indexOf(key) >= 0; });
    if(tab === 'all') return list;
    return list.filter(function(n){ return rawSlot(n) === tab; });
  }
  /* v128 — 📌 고정한 메모를 앞으로 모으고, 같은 무리 안에서는 저장된 순서를 그대로 지킵니다(안정 정렬). */
  function pinFirst(list){
    var on = [], off = [], i;
    for(i = 0; i < list.length; i++){ if(list[i].pin) on.push(list[i]); else off.push(list[i]); }
    return on.concat(off);
  }
  /* 목록에 그리는 순서 — 끌기·↑↓ 도 이 순서를 씁니다(보이는 순서와 저장 순서가 엇갈리지 않게) */
  function displayNotes(){ return pinFirst(visibleNotes()); }

  /* v112 — 좁은 창에서 목록 접기/펼치기 (이 기기에 기억) */
  function setFold(on, keep){
    if(!sideEl) return;
    sideEl.classList.toggle('collapsed', !!on);
    if(foldBtn){
      foldBtn.setAttribute('aria-expanded', on ? 'false' : 'true');
      foldBtn.textContent = on ? '▸ 펼치기' : '▾ 접기';
      foldBtn.title = on ? '메모 목록 펼치기' : '메모 목록 접기';
    }
    if(keep){ try{ localStorage.setItem(FOLD_KEY, on ? '1' : '0'); }catch(e){} }
  }

  /* v112 — '📋 메모 목록 (N)' 머리의 개수. 검색 중에는 (보이는 수/전체), 폴더 탭에서는 그 폴더 수 */
  function paintCount(shown){
    if(!countEl) return;
    var all = liveCounts().all;
    countEl.textContent = isSearching() ? ('(' + shown + '/' + all + ')') : ('(' + shown + ')');
    renderTabs();
  }

  /* ── 폴더 탭 줄 (v115 — 전체 + 폴더들 + [+ 폴더 추가]) ── */
  function renderTabs(){
    if(!tabsEl) return;
    var c = liveCounts(), i;
    var h = '<button class="mtab all' + (tab === 'all' ? ' on' : '') + '" type="button" role="tab" aria-selected="' +
      (tab === 'all' ? 'true' : 'false') + '" data-slot="all" id="mtabAll" title="모든 폴더의 메모를 한꺼번에 봅니다">전체<b class="mtn">' + c.all + '</b></button>';
    for(i = 0; i < folders.length; i++){
      var f = folders[i], on = (tab === f.key);
      var tip = esc(f.name) + (dirs[f.key] ? ' · ' + esc(dirs[f.key]) : ' · PC 폴더 미지정') +
        (f.fixed ? (isImgSlot(f.key) ? ' · 고정 탭 — 표·이미지 붙여넣기 전용(삭제 불가)' : ' · 기본 폴더(삭제 불가)') : '') +
        ' · 마우스로 끌어 순서를 바꿀 수 있습니다';
      h += '<button class="mtab' + (on ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') +
        '" data-slot="' + esc(f.key) + '" style="' + colorVars(f.color) + '" title="' + tip + '">' +
        '<i class="mdot"></i>' + esc(f.name) + '<b class="mtn">' + (c[f.key] || 0) + '</b>' +
        (f.fixed ? '' : '<span class="mtx" role="button" tabindex="-1" aria-label="' + esc(f.name) + ' 폴더 삭제" title="폴더 삭제 — PC의 .txt 파일은 지우지 않습니다">×</span>') +
        '</button>';
    }
    h += '<button class="mtab add" type="button" id="mtabAdd" title="새 폴더를 추가합니다 (이름 · 색 · PC 폴더)">+ 폴더 추가</button>';
    tabsEl.innerHTML = h;
    tabsEl.classList.toggle('searching', isSearching());
  }
  function tabEls(){ return tabsEl ? tabsEl.querySelectorAll('.mtab') : []; }

  /* ── 목록 (늘어놓은 순서 그대로 · 검색은 거르기만) ── */
  function renderList(){
    var key = norm2(qEl.value);
    var list = displayNotes();   /* v128 — 고정 메모 먼저 */
    paintCount(list.length);
    if(!list.length){
      var empty = key ? '검색 결과가 없습니다'
        : (tab === 'all' ? '메모가 없습니다. + 새 메모를 눌러 보세요.' : (slotMeta(tab).name + ' 폴더에 메모가 없습니다. + 새 메모로 시작하세요.')) ;
      listEl.innerHTML = '<div class="memo-empty">' + empty + '</div>';
      return;
    }
    var visIdx = {}, i;
    for(i = 0; i < list.length; i++) visIdx[list[i].id] = i;
    listEl.innerHTML = list.map(function(n){
      var t = (n.title || '').trim() || '제목 없음';
      var first = String(n.body || '').split('\n')[0].trim();
      if(!first && n.imgs && n.imgs.length) first = '🖼️ 이미지 ' + n.imgs.length + '장';
      if(!first) first = '내용 없음';
      var at = visIdx[n.id];
      var on = n.id === cur;
      var upOff = key || at <= 0;
      var dnOff = key || at >= list.length - 1;
      var sm = slotMeta(slotOf(n));
      var pin = !!n.pin;
      /* v113 — 전체 탭이거나 검색 중이면 어느 폴더 메모인지 색 배지로 보여 줍니다 */
      var badge = (tab === 'all' || key) ? ('<span class="memo-badge" style="' + colorVars(sm.color) + '"><i class="mdot"></i>' + esc(sm.name) + '</span>') : '';
      var pinBadge = pin ? '<span class="memo-pinb" title="목록 맨 위·홈 카드에 계속 보입니다">' + IC('pin','xs') + ' 고정</span>' : '';
      return '<div class="memo-item' + (on ? ' on' : '') + (pin ? ' pinned' : '') + '" role="button" tabindex="0" data-id="' + esc(n.id) + '"' +
        ' aria-pressed="' + on + '" aria-label="' + esc(t) + ' · ' + (at + 1) + '번째 · ' + esc(sm.name) + '">' +
        '<button class="memo-grip" type="button" tabindex="-1" aria-label="' + esc(t) + ' 끌어서 옮기기"' +
        ' title="' + (key ? '검색 중에는 순서를 바꿀 수 없습니다' : '잡아서 위아래로 끌면 순서가 바뀝니다') + '">⋮⋮</button>' +
        '<button class="memo-pin' + (pin ? ' on' : '') + '" type="button" tabindex="-1" data-pin="1"' +
        ' aria-pressed="' + (pin ? 'true' : 'false') + '" aria-label="' + esc(t) + (pin ? ' 고정 해제' : ' 고정') + '"' +
        ' title="' + (pin ? '고정 해제 — 이제 새 메모와 함께 최근 순서로 돌아갑니다' : '고정 — 목록 맨 위와 홈 메모 카드 맨 위에 계속 보입니다') + '">' + IC('pin','xs') + '</button>' +
        '<div class="memo-txt"><div class="memo-tr"><b>' + esc(t) + '</b><em>' + stamp(n.updated) + '</em></div>' +
        '<div class="memo-line2">' + pinBadge + badge + '<span class="memo-pv">' + esc(first) + '</span></div></div>' +
        '<div class="memo-mvcol">' +
          '<button class="memo-mv" type="button" tabindex="-1" data-dir="-1" aria-label="' + esc(t) + ' 위로"' + (upOff ? ' disabled' : '') + '>↑</button>' +
          '<button class="memo-mv" type="button" tabindex="-1" data-dir="1" aria-label="' + esc(t) + ' 아래로"' + (dnOff ? ' disabled' : '') + '>↓</button>' +
        '</div></div>';
    }).join('');
  }

  function updateMeta(n){
    var len = n ? String(n.body || '').length : 0;
    metaEl.textContent = n ? (stamp(n.updated) + ' · ' + len + '자 · ' + slotMeta(slotOf(n)).name +
      ((n.imgs && n.imgs.length) ? ' · 🖼️ ' + n.imgs.length + '장' : '') +
      (n.pin ? ' · 고정' : '') +
      (n.savedTitle ? ' · ' + n.savedTitle + '.txt' : '')) : '-';
    paintPin();
  }

  /* ══════════ v128 — 📌 고정 ══════════
     · 고정한 메모는 이 기기(sangteol.memo.v1)에 pin:true 로 저장되고, 목록 맨 위와 홈의
       '내 메모 바로가기' 카드 맨 위에 계속 머뭅니다(새 메모를 쌓아도 밀리지 않음).
     · 고정은 '어디에 보일지'만 바꾸고 updated(최근 수정 시각)는 건드리지 않습니다.
     · 백업 저장·복원에도 pin 이 함께 담겨 그대로 되살아나고, 예전 JSON(고정 없음)은 모두 풀린 상태로 읽힙니다. */
  function paintPin(){
    if(!pinBtn) return;
    var n = find(cur);
    var on = !!(n && n.pin);
    pinBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    var ptx = pinBtn.querySelector('.memo-pin-tx');
    var ptxTxt = on ? '고정 해제' : '고정';
    if(ptx) ptx.textContent = ptxTxt; else pinBtn.textContent = ptxTxt;
    pinBtn.disabled = !n;
    pinBtn.title = !n ? '메모를 먼저 고르세요'
      : (on ? '고정 해제 — 이제 새 메모와 함께 최근 순서로 돌아갑니다'
            : '이 메모를 메모 목록 맨 위와 홈 메모 카드 맨 위에 고정합니다');
  }
  function togglePin(id){
    var n = find(id || cur);
    if(!n){ say('메모를 먼저 골라 주세요'); return; }
    n.pin = !n.pin;
    persist();
    renderList();
    updateMeta(find(cur));      /* 아래 정보 줄은 지금 열어 둔 메모 기준(고정한 메모가 아닐 수 있음) */
    var label = (String(n.title || '').trim() || '제목 없음');
    say(n.pin ? ('📌 「' + label + '」 고정 — 목록 맨 위와 홈에 계속 보입니다')
              : ('📌 「' + label + '」 고정을 풀었습니다'));
    /* 홈 카드가 이 화면 안에 있으면 바로 다시 그립니다(다른 탭은 storage 이벤트로) */
    try { if(window.__homeRender) window.__homeRender(); } catch(e){}
  }

  /* ── 폴더 경로 · 저장 폴더 표시 (v115) ── */
  /* v206 — 런처가 보낸 경로는 '비어 있지 않은 값'만 반영합니다.
     · d.dirs 가 없거나 빈 객체·빈 문자열로 와도(업데이트 직후 새 런처가 아직 읽기 전 등)
       이 기기에 기억해 둔 경로를 지우지 않습니다.
     · 지우는 것은 deleteFolder · 폴더 추가 취소처럼 사용자가 직접 끊은 경우뿐입니다(forgetDir). */
  function applyDirs(d){
    if(!d) return;
    var before = JSON.stringify(dirs);
    var list = null;
    if(d.dirs && typeof d.dirs === 'object') list = d.dirs;
    else if(typeof d.dir === 'string') list = { default: d.dir };
    if(list){
      for(var k in list){
        if(!Object.prototype.hasOwnProperty.call(list, k)) continue;
        if(typeof list[k] !== 'string') continue;
        var p = String(list[k]).trim();
        if(!p) continue;
        dirs[String(k)] = p;
      }
    }
    if(d.slots && d.slots.length){
      d.slots.forEach(function(x){
        if(!x || !x.slot || typeof x.dir !== 'string') return;
        var p2 = String(x.dir).trim();
        if(!p2) return;
        dirs[String(x.slot)] = p2;
      });
    }
    if(JSON.stringify(dirs) !== before) dirsCacheWrite();
  }
  function showHint(msg){
    if(!shintEl) return;
    if(!msg){ shintEl.hidden = true; shintEl.textContent = ''; return; }
    shintEl.hidden = false;
    shintEl.textContent = msg;
  }
  function paintFolder(){
    /* 탭 모양 — 검색 중에는 '전체 폴더에서 찾는 중'이라 탭을 흐리게 */
    if(tabsEl) tabsEl.classList.toggle('searching', isSearching());

    /* 지금 탭의 폴더 경로 */
    var allTab = (tab === 'all');
    var f = allTab ? null : folderOf(tab);
    if(mfLbl) mfLbl.textContent = allTab ? '저장 폴더' : (slotMeta(tab).name + ' 폴더');
    if(mfDot){
      mfDot.className = 'mdot';
      mfDot.style.background = f ? f.color : '#94a3b8';
    }
    if(dirEl){
      if(allTab){
        dirEl.textContent = folders.map(function(x){ return x.name + (dirs[x.key] ? ' ✓' : '(미지정)'); }).join(' · ');
      } else {
        /* v206 — 위젯이 아직 붙기 전에도 마지막으로 고른 폴더를 그대로 보여 줍니다 */
        dirEl.textContent = dirs[tab] ? (dirs[tab] + (bridge.ok ? '' : ' · 연결 대기'))
                                      : '미지정 — [폴더 변경]으로 골라 주세요';
      }
    }
    if(pickBtn){
      pickBtn.textContent = allTab ? '폴더 지정' : (dirs[tab] ? '폴더 변경' : '폴더 지정');
      pickBtn.disabled = allTab;
      pickBtn.title = allTab ? '아래 폴더 탭을 고른 뒤 지정할 수 있습니다' : (slotMeta(tab).name + ' 폴더를 고릅니다');
    }
    if(openBtn){
      openBtn.disabled = allTab || !dirs[tab];
      openBtn.title = allTab ? '아래 폴더 탭을 고른 뒤 열 수 있습니다' : '탐색기로 폴더를 엽니다';
    }
    if(editBtn){
      editBtn.disabled = allTab;
      editBtn.title = allTab ? '아래 폴더 탭을 고른 뒤 이름·색을 바꿀 수 있습니다' : (slotMeta(tab).name + ' 폴더의 이름·색을 바꿉니다');
    }
    /* 지금 메모가 어느 폴더인지 (편집창 아래) */
    var n = find(cur);
    if(slotEl){
      if(n && slotOk(n)){
        var sm = slotMeta(slotOf(n));
        slotEl.hidden = false;
        slotEl.className = 'memo-slot';
        slotEl.setAttribute('style', colorVars(sm.color));
        if(slotNameEl) slotNameEl.textContent = sm.name;
        slotEl.title = '이 메모는 ' + sm.name + ' 폴더에 저장됩니다';
      } else {
        slotEl.hidden = true;
      }
    }
  }
  /* 그 폴더에 없는 메모를 편집창에 띄운 채로 두지 않습니다 — 폴더의 첫 메모로 */
  function ensureCurInTab(){
    pendingSlot = '';
    if(tab === 'all') return;
    var n = find(cur);
    if(n && rawSlot(n) === tab && folderOf(tab)) return;
    var vis = notes.filter(function(x){ return rawSlot(x) === tab; });
    if(vis.length){ cur = vis[0].id; return; }
    /* 그 폴더가 비어 있으면 다른 폴더 메모를 편집창에 남기지 않습니다 —
       빈 편집창을 보여 주고, 글자를 치면 그 폴더에 새 메모가 생깁니다 */
    cur = '';
    pendingSlot = tab;
  }
  function setTab(k, keep){
    if(k !== 'all' && !folderOf(k)) k = 'all';
    tab = k;
    ensureCurInTab();
    if(keep){ try{ localStorage.setItem(TAB_KEY, k); }catch(e){} persist(); }
    fill();
  }

  /* ── 본문 검색 · 형광펜 하이라이트 ─────────────────────────────── */
  /* 대소문자·띄어쓰기를 무시하고 찾되, 화면에는 원래 글자의 위치를 칠합니다 */
  function findHits(body, q){
    var qn = norm2(q);
    if(!qn) return [];
    var norm = '', map = [], i;
    for(i = 0; i < body.length; i++){
      var c = body.charAt(i);
      if(/\s/.test(c)) continue;
      var lc = c.toLowerCase();
      if(lc.length !== 1) lc = c;
      norm += lc;
      map.push(i);
    }
    var hits = [], at = 0, guard = 0;
    for(;;){
      var p = norm.indexOf(qn, at);
      if(p < 0) break;
      hits.push({ s: map[p], e: map[p + qn.length - 1] + 1 });
      at = p + qn.length;
      if(++guard >= 400) break;
    }
    return hits;
  }
  function hlBody(body, hits){
    if(!hits.length) return '<span>' + esc(body) + '</span>';
    var out = '', p = 0, i;
    for(i = 0; i < hits.length; i++){
      out += esc(body.slice(p, hits[i].s)) + '<mark class="mhit" data-i="' + i + '">' + esc(body.slice(hits[i].s, hits[i].e)) + '</mark>';
      p = hits[i].e;
    }
    return out + esc(body.slice(p));
  }
  function scrollMark(m){
    var top = m.offsetTop - hlEl.clientHeight * 0.3;
    hlEl.scrollTop = Math.max(0, Math.min(top, hlEl.scrollHeight - hlEl.clientHeight));
  }
  function setCur(i, scroll){
    var marks = hlEl.querySelectorAll('mark.mhit');
    hlCur = Math.max(0, Math.min(i, Math.max(0, marks.length - 1)));
    for(var k = 0; k < marks.length; k++){
      if(k === hlCur) marks[k].classList.add('cur');
      else marks[k].classList.remove('cur');
    }
    if(cntEl) cntEl.innerHTML = marks.length ? ('<b>' + (hlCur + 1) + '</b>/' + marks.length) : '0/0';
    var prev = document.getElementById('memoPrev'), next = document.getElementById('memoNext');
    if(prev) prev.disabled = marks.length < 2;
    if(next) next.disabled = marks.length < 2;
    if(scroll && marks[hlCur]) scrollMark(marks[hlCur]);
  }
  function setHlBtn(inEdit){
    if(!hlEditBtn) return;
    hlEditBtn.textContent = inEdit ? '강조' : '편집';
    if(inEdit) hlEditBtn.classList.add('ghost');
    else hlEditBtn.classList.remove('ghost');
  }
  function closeHl(){
    hlOn = false; hlEdit = false;
    hlHits = [];
    if(hlEl){ hlEl.hidden = true; hlEl.innerHTML = ''; }
    if(bodyEl) bodyEl.hidden = false;
    if(hlBar) hlBar.hidden = true;
    setHlBtn(false);
    paintEditor();
  }
  /* 하이라이트 보기 — at 번째 일치를 골라 그 자리로 스크롤 */
  function drawHL(at){
    var n = find(cur);
    var body = n ? String(n.body || '') : '';
    hlHits = findHits(body, qEl.value);
    hlOn = true; hlEdit = false;
    bodyEl.hidden = true;
    hlEl.hidden = false;
    hlBar.hidden = false;
    setHlBtn(false);
    var note = '';
    if(!n) note = '<span class="memo-hlnone">메모를 골라 주세요.</span>';
    else if(!String(body).trim()) note = '<span class="memo-hlnone">이 메모는 본문이 비어 있습니다.</span>';
    else if(!hlHits.length){
      var tHit = norm2(n.title).indexOf(norm2(qEl.value)) >= 0;
      note = '<span class="memo-hlnone">본문에 「' + esc(qEl.value.trim()) + '」이(가) 없습니다' + (tHit ? ' · 제목에서 찾았습니다' : '') + '</span>';
    }
    hlEl.innerHTML = note + hlBody(body, hlHits);
    setCur(typeof at === 'number' ? at : 0, hlHits.length > 0);
    paintEditor();
  }
  /* 일치 사이를 오갑니다 (하이라이트 보기로 돌아와서) */
  function goHl(dir){
    if(isSearching() && (hlEdit || !hlOn)) drawHL(hlCur);
    if(!hlHits.length){ say('본문에 일치하는 곳이 없습니다'); return; }
    setCur((hlCur + dir + hlHits.length) % hlHits.length, true);
  }
  /* 하이라이트 → 그 자리 커서로 편집 */
  function openEditor(pos){
    var n = find(cur);
    if(!n) return;
    /* v119 — 이미지자료 메모는 글자 편집기가 아닌 서식(표·그림) 상자에서 고칩니다.
       검색 중이었다면 검색을 닫고 서식 상자로 돌아갑니다(표가 깨지지 않게). */
    if(isImgNote(n)){
      if(isSearching()){ qEl.value = ''; showHint(''); applyQ(); }
      hlEdit = false; hlOn = false;
      if(hlEl){ hlEl.hidden = true; hlEl.innerHTML = ''; }
      if(hlBar) hlBar.hidden = true;
      paintEditor();
      try { richEl.focus(); } catch(e){}
      say('서식 편집 — 표·그림은 그대로 둡니다');
      return;
    }
    bodyEl.hidden = false;
    hlEl.hidden = true;
    hlBar.hidden = false;
    hlEdit = true;
    hlOn = false;
    editing = true;
    bodyEl.value = n.body;
    editing = false;
    var at = typeof pos === 'number' ? Math.max(0, Math.min(pos, bodyEl.value.length)) : 0;
    try {
      bodyEl.focus();
      bodyEl.setSelectionRange(at, at);
      var ratio = bodyEl.value.length ? (at / bodyEl.value.length) : 0;
      bodyEl.scrollTop = Math.max(0, (bodyEl.scrollHeight - bodyEl.clientHeight) * ratio - bodyEl.clientHeight * 0.25);
    } catch(e){}
    setHlBtn(true);
  }
  /* 글자 하나라도 클릭한 곳의 본문 위치 — 클릭한 자리에 커서 */
  function posInNode(node, off){
    var total = 0, w = document.createTreeWalker(hlEl, NodeFilter.SHOW_TEXT, null, false), t;
    while((t = w.nextNode())){
      if(t === node) return total + off;
      total += t.nodeValue.length;
    }
    return 0;
  }
  function offsetFromPoint(x, y){
    try {
      if(document.caretRangeFromPoint){
        var r = document.caretRangeFromPoint(x, y);
        if(r) return posInNode(r.startContainer, r.startOffset);
      } else if(document.caretPositionFromPoint){
        var p = document.caretPositionFromPoint(x, y);
        if(p) return posInNode(p.offsetNode, p.offset);
      }
    } catch(e){}
    return 0;
  }

  function fill(){
    var n = find(cur);
    editing = true;
    titleEl.value = n ? n.title : '';
    bodyEl.value = n ? n.body : '';
    editing = false;
    updateMeta(n);
    renderTabs();
    paintFolder();
    renderList();
    if(isSearching()) drawHL(0);
    else closeHl();
    paintEditor();
  }

  function pick(id){
    if(!find(id)) return;
    pendingSlot = '';
    cur = id;
    persist();
    fill();
    say(isSearching() ? '검색 결과' : (tab === 'all' ? '전체 폴더' : slotMeta(tab).name + ' 폴더'));
  }

  /* ── 편집 → 자동 저장 ── */
  function touched(){
    if(editing) return;
    var n = find(cur);
    if(!n){
      if(!pendingSlot || !folderOf(pendingSlot)) return;
      n = newNote(pendingSlot);
      notes.unshift(n);
      cur = n.id;
      pendingSlot = '';
    }
    n.title = titleEl.value;
    /* v119 — 이미지자료 메모의 본문은 서식 상자가 관리합니다(빈 textarea 로 덮어쓰지 않게) */
    if(!isImgNote(n)) n.body = bodyEl.value;
    n.updated = Date.now();
    say('저장 중…');
    clearTimeout(lsTimer);
    lsTimer = setTimeout(function(){ persist(); say(bridge.ok ? '이 기기 저장됨' : '이 기기에 저장됨'); }, 260);
    renderList();
    updateMeta(n);
    if(bridge.ok && dirs[rawSlot(n)] && folderOf(rawSlot(n))){
      clearTimeout(txtTimer);
      txtTimer = setTimeout(function(){ pushTxt(n); }, 900);
    }
  }
  titleEl.addEventListener('input', touched);
  bodyEl.addEventListener('input', touched);

  /* ── v119 — 🖼️ 이미지자료 이벤트 (붙여넣기 · 끌어다 놓기 · 그림 크게 보기) ── */
  if(richEl){
    richEl.addEventListener('input', richChanged);
    /* Ctrl+V — 표(HTML)·그림(파일) 둘 다 받습니다 */
    richEl.addEventListener('paste', function(e){
      var n = ensureNote();
      if(!isImgNote(n)) return;
      var dt = e.clipboardData || window.clipboardData;
      if(!dt) return;
      var files = [], i;
      if(dt.items && dt.items.length){
        for(i = 0; i < dt.items.length; i++){
          var it = dt.items[i];
          if(it && it.kind === 'file' && /^image\//.test(String(it.type || ''))){
            var f = null;
            try { f = it.getAsFile(); } catch(e0){ f = null; }
            if(f) files.push(f);
          }
        }
      }
      if(files.length){
        e.preventDefault();
        addImages(files);
        return;
      }
      var html = '', text = '';
      try { html = dt.getData('text/html') || ''; } catch(e1){ html = ''; }
      try { text = dt.getData('text/plain') || ''; } catch(e2){ text = ''; }
      if(html){
        e.preventDefault();
        var clean = richClean(html);
        if(/<table[\s>]/i.test(clean)){
          caretInsertHtml('<br>' + clean + '<br>');
          richChanged();
          say('표를 그대로 넣었습니다');
          return;
        }
        var plain = String(clean.replace(/<[^>]*>/g, '')).replace(/&nbsp;/g, ' ').trim();
        if(!plain && !/<br/i.test(clean)) return;
        caretInsertHtml(clean);
        richChanged();
        say('붙여넣음');
        return;
      }
      /* 순수 글자 붙여넣기는 브라우저 기본 동작에 맡깁니다 */
    });
  }
  /* 파일 끌어다 놓기 — 표·그림 위로 끌면 안내 테두리를 보여 줍니다 */
  (function(){
    var host = editBox || null;
    if(!host) return;
    function over(e){
      var n = find(cur);
      /* 파일을 페이지 위에 덜어놓으면 브라우저가 그 파일로 이동해 버립니다 — 메모장 위에서는 항상 막습니다 */
      e.preventDefault();
      if(!isImgNote(n) && !(!n && isImgSlot(pendingSlot))) return;
      if(e.dataTransfer && e.dataTransfer.types){
        var hasFile = false;
        for(var i = 0; i < e.dataTransfer.types.length; i++){
          if(String(e.dataTransfer.types[i]) === 'Files') hasFile = true;
        }
        if(!hasFile) return;
      }
      try { e.dataTransfer.dropEffect = 'copy'; } catch(e0){}
      if(richEl) richEl.classList.add('drag-on');
    }
    function out(e){
      if(richEl) richEl.classList.remove('drag-on');
    }
    function drop(e){
      var n = find(cur);
      if(richEl) richEl.classList.remove('drag-on');
      if(!e.dataTransfer) return;
      var files = e.dataTransfer.files;
      if(!files || !files.length) return;
      e.preventDefault();
      if(!isImgNote(n) && !(!n && isImgSlot(pendingSlot))){ say('그림은 「이미지자료」 탭에서만 넣을 수 있습니다'); return; }
      addImages(files);
    }
    host.addEventListener('dragover', over);
    host.addEventListener('dragleave', out);
    host.addEventListener('drop', drop);
  })();
  if(imgAddBtn) imgAddBtn.addEventListener('click', function(){
    var n = ensureNote();
    if(!n || !isImgNote(n)){ say('이미지자료 탭의 새 메모에서 그림을 넣을 수 있습니다'); return; }
    try { imgFile.click(); } catch(e){}
  });
  if(imgFile) imgFile.addEventListener('change', function(){
    var files = imgFile.files ? Array.prototype.slice.call(imgFile.files) : [];
    try { imgFile.value = ''; } catch(e){}
    if(files.length) addImages(files);
  });
  if(imgsEl) imgsEl.addEventListener('click', function(e){
    var n = find(cur);
    var x = e.target && e.target.closest ? e.target.closest('.mimg-x') : null;
    if(x){ deleteImg(n, +x.getAttribute('data-i')); return; }
    var fig = e.target && e.target.closest ? e.target.closest('.mimg') : null;
    if(fig) openLb(n, +fig.getAttribute('data-i'));
  });
  if(lbEl) lbEl.addEventListener('click', function(e){ if(e.target === lbEl || e.target === lbPic) closeLbImg(); });
  if(lbX) lbX.addEventListener('click', closeLbImg);
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && lbEl && !lbEl.hidden) closeLbImg();
  });

  /* 검색창 — 글자를 넣으면 곧바로 지정된 모든 폴더에서 찾아 하이라이트 보기로 */
  function applyQ(){
    /* 검색을 시작하면 결과 안에 없는 메모를 편집창에 두지 않습니다 — 첫 결과로(형광펜 보기) */
    if(isSearching()){
      var res = visibleNotes();
      var cn = find(cur);
      if(res.length && (!cn || res.indexOf(cn) < 0)){
        cur = res[0].id;
        editing = true; titleEl.value = res[0].title; bodyEl.value = res[0].body; editing = false;
        persist(); updateMeta(res[0]);
      }
    }
    renderList();
    paintFolder();
    if(isSearching() && sideEl && sideEl.classList.contains('collapsed')) setFold(false, false);
    if(!isSearching()){ closeHl(); showHint(''); say('이 기기에 자동 저장'); return; }
    var kk = norm2(qEl.value);
    var per = {};
    folders.forEach(function(f){ per[f.key] = 0; });
    for(var i = 0; i < notes.length; i++){
      var n = notes[i], sk = rawSlot(n);
      if(!folderOf(sk)) continue;
      if(norm2(noteText(n)).indexOf(kk) >= 0) per[sk]++;
    }
    showHint('🔎 전체 폴더 검색 중 — ' + folders.map(function(f){ return f.name + ' ' + (per[f.key] || 0); }).join(' · '));
    drawHL(0);
    say(hlHits.length ? ('본문 ' + hlHits.length + '곳에서 「' + qEl.value.trim() + '」') : ('「' + qEl.value.trim() + '」 검색'));
  }
  qEl.addEventListener('input', applyQ);
  /* v112 — 목록 접기/펼치기 (좁은 창) */
  if(foldBtn) foldBtn.addEventListener('click', function(){
    setFold(!(sideEl && sideEl.classList.contains('collapsed')), true);
  });
  qEl.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ qEl.value = ''; applyQ(); return; }
    if(e.key === 'Enter'){ e.preventDefault(); if(isSearching()) goHl(e.shiftKey ? -1 : 1); return; }
    if(e.key === 'ArrowDown'){ if(isSearching()){ e.preventDefault(); goHl(1); } return; }
    if(e.key === 'ArrowUp'){ if(isSearching()){ e.preventDefault(); goHl(-1); } }
  });
  document.getElementById('memoPrev').addEventListener('click', function(){ goHl(-1); });
  document.getElementById('memoNext').addEventListener('click', function(){ goHl(1); });
  if(hlEditBtn) hlEditBtn.addEventListener('click', function(){
    if(hlEdit){ drawHL(hlCur); return; }      /* 강조 ⇒ 보기로 되돌아가기 */
    openEditor(hlHits.length ? hlHits[hlCur].s : 0);
  });
  /* 하이라이트를 누르면 그 단어 위치에서 편집 · 빈 곳을 누르면 누른 자리에서 편집 */
  hlEl.addEventListener('click', function(e){
    var m = e.target && e.target.closest ? e.target.closest('mark.mhit') : null;
    if(m){
      var i = +m.getAttribute('data-i');
      if(hlHits[i]){ setCur(i, false); openEditor(hlHits[i].s); }
      return;
    }
    if(!hlHits.length){ openEditor(0); return; }
    openEditor(offsetFromPoint(e.clientX, e.clientY));
  });

  /* ── 목록 순서 바꾸기 (v110 · v113 폴더별) ────────────────────────
     · ⋮⋮ 를 잡아 6px 넘게 끌면 드래그, 그 전엔 그냥 메모 고르기.
     · 마우스·펜만 끌립니다(손가락은 목록 스크롤과 엉키므로 ↑↓ 버튼).
     · 바꾼 순서는 이 기기(localStorage)에 바로, 폴더 모드면 그 폴더의
       _똑똑수첩_순서.txt 에도 저장합니다. */
  var DRAG_MIN = 6, DRAG_SLACK = 28;
  var drag = null, suppressClickUntil = 0;

  function mouseLike(e){ return !e.pointerType || e.pointerType === 'mouse' || e.pointerType === 'pen'; }
  function itemEls(){ return Array.prototype.slice.call(listEl.querySelectorAll('.memo-item')); }

  function dropSlot(py, dragId){
    var els = itemEls(), items = [], fromIdx = -1, i, r, id;
    for(i = 0; i < els.length; i++){
      id = els[i].getAttribute('data-id');
      if(id === dragId){ fromIdx = i; continue; }
      r = els[i].getBoundingClientRect();
      if(!r.width && !r.height) continue;
      items.push({ el: els[i], idx: i, cy: r.top + r.height / 2 });
    }
    if(!items.length || fromIdx < 0) return null;
    var box = listEl.getBoundingClientRect();
    if(py < box.top - DRAG_SLACK || py > box.bottom + DRAG_SLACK) return null;
    var best = items[0], bestD = Infinity;
    for(i = 0; i < items.length; i++){
      var d = Math.abs(py - items[i].cy);
      if(d < bestD){ bestD = d; best = items[i]; }
    }
    var at = items.indexOf(best) + (fromIdx < best.idx ? 1 : 0);
    return { els: items.map(function(x){ return x.el; }), at: at, hi: best.el };
  }
  function clearMarks(){
    var els = itemEls();
    for(var i = 0; i < els.length; i++) els[i].classList.remove('drop-on');
  }
  function markSlot(slot){
    if(slot && slot.hi) slot.hi.classList.add('drop-on');
  }
  /* 보이는 메모들의 새 순서를, 전역 배열에서 그 메모들이 차지하던 자리에 그대로 앉힙니다.
     (폴더 탭에서 끌어도 다른 폴더 메모의 자리는 건드리지 않습니다) */
  function reorderVisible(ids){
    var vis = displayNotes(), visSet = {}, byId = {}, i;
    for(i = 0; i < vis.length; i++) visSet[vis[i].id] = true;
    for(i = 0; i < notes.length; i++) byId[notes[i].id] = notes[i];
    var ptr = 0, changed = false, next = notes.slice();
    for(i = 0; i < next.length; i++){
      if(!visSet[next[i].id]) continue;
      var want = byId[ids[ptr++]];
      if(!want) continue;
      if(next[i].id !== want.id) changed = true;
      next[i] = want;
    }
    if(!changed) return false;
    notes = next;
    return true;
  }
  function moved(){
    persist();
    renderList();
    saveOrderFile();
    say('목록 순서를 저장했습니다');
  }
  function moveBy(id, dir){
    if(isSearching()){ say('검색 중에는 순서를 바꿀 수 없습니다'); return; }
    var vis = displayNotes();
    var i = -1;
    for(var k = 0; k < vis.length; k++){ if(vis[k].id === id){ i = k; break; } }
    if(i < 0) return;
    var j = i + dir;
    if(j < 0 || j >= vis.length) return;
    var a = notes.indexOf(vis[i]), b = notes.indexOf(vis[j]);
    if(a < 0 || b < 0) return;
    var t = notes[a]; notes[a] = notes[b]; notes[b] = t;
    moved();
    /* v2246 — id 를 CSS 선택자에 그대로 넣지 않고 속성값으로 비교합니다(특수문자 안전) */
    var again = null, items = listEl ? listEl.querySelectorAll('.memo-item') : [];
    for(var q = 0; q < items.length; q++){ if(items[q].getAttribute('data-id') === id){ again = items[q]; break; } }
    try{ if(again) again.focus({ preventScroll: true }); }catch(e){}
  }
  function startDrag(e){
    if(drag) return;
    if(e.button !== undefined && e.button !== 0) return;
    if(!mouseLike(e)) return;
    if(isSearching()) return;
    var tgt = e.target;
    var it = tgt && tgt.closest ? tgt.closest('.memo-item') : null;
    if(!it || !listEl.contains(it)) return;
    if(tgt.closest('.memo-mv') || tgt.closest('.memo-pin')) return;   /* ↑↓ · 📌 는 그대로 누르게 */
    drag = { host: it, id: it.getAttribute('data-id'), x: e.clientX, y: e.clientY, active: false, slot: null };
  }
  function onMove(e){
    if(!drag) return;
    if(!drag.active){
      if(Math.abs(e.clientX - drag.x) < DRAG_MIN && Math.abs(e.clientY - drag.y) < DRAG_MIN) return;
      drag.active = true;
      drag.host.classList.add('dragging');
    }
    drag.slot = dropSlot(e.clientY, drag.id);
    clearMarks();
    markSlot(drag.slot);
    if(e.cancelable) e.preventDefault();
  }
  function endDrag(applyIt, ev){
    if(!drag) return;
    var d = drag;
    drag = null;
    d.host.classList.remove('dragging');
    clearMarks();
    if(!d.active) return;                            /* 움직임이 없으면 그냥 클릭 */
    if(applyIt && ev && typeof ev.clientY === 'number'){
      var s2 = dropSlot(ev.clientY, d.id);
      if(s2) d.slot = s2;
    }
    suppressClickUntil = Date.now() + 320;           /* 드래그 뒤 따라오는 클릭으로 메모가 바뀌지 않게 */
    if(!applyIt || !d.slot) return;
    var ids = d.slot.els.map(function(el0){ return el0.getAttribute('data-id'); });
    ids.splice(d.slot.at, 0, d.id);
    if(reorderVisible(ids)) moved();
  }
  listEl.addEventListener('pointerdown', startDrag);
  document.addEventListener('pointermove', onMove, { passive: false });
  document.addEventListener('pointerup', function(e){ endDrag(true, e); });
  document.addEventListener('pointercancel', function(){ endDrag(false); });

  /* ── 폴더 탭 순서 바꾸기 (v120) ────────────────────────────────
     · [전체] 탭은 맨 앞 고정 — 나머지(똑똑수첩·이미지자료·개인자료·공유자료·내가 만든 폴더)는
       마우스·펜으로 끌어 자유롭게 자리를 바꿉니다(탭 바 드래그와 같은 규칙: 6px 넘으면 드래그,
       커서가 닿는 칸에 진한 파란 하이라이트, 조금만 걸려도 그 자리로 바로).
     · × 삭제 버튼은 드래그에 걸리지 않게 먼저 걸러냅니다.
     · 바뀐 순서는 folders 배열 → localStorage(sangteol.memo.folders.v1)에 즉시 저장됩니다. */
  var ftDrag = null;
  var FT_SLACK = 34;
  function ftEls(){
    if(!tabsEl) return [];
    return Array.prototype.filter.call(tabsEl.querySelectorAll('.mtab'), function(b){
      return !b.classList.contains('all') && !b.classList.contains('add') && b.id !== 'mtabAll' && b.id !== 'mtabAdd';
    });
  }
  function ftKey(el){ return el ? el.getAttribute('data-slot') : ''; }
  function ftClearMarks(){
    var els = ftEls();
    for(var i = 0; i < els.length; i++) els[i].classList.remove('drop-on');
  }
  function ftDropSlot(px, py, key){
    var els = ftEls(), items = [], fromIdx = -1, i, r, k;
    for(i = 0; i < els.length; i++){
      k = ftKey(els[i]);
      if(k === key){ fromIdx = i; continue; }
      r = els[i].getBoundingClientRect();
      if(!r.width && !r.height) continue;
      items.push({ el: els[i], idx: i, cx: r.left + r.width / 2, cy: r.top + r.height / 2 });
    }
    if(!items.length || fromIdx < 0) return null;
    var box = tabsEl.getBoundingClientRect();
    if(px < box.left - FT_SLACK || px > box.right + FT_SLACK || py < box.top - FT_SLACK || py > box.bottom + FT_SLACK) return null;
    /* 탭 줄이 두 줄로 접혀도 엉뚱한 줄로 새지 않게 커서가 있는 줄을 먼저 고릅니다 */
    var near = Infinity;
    for(i = 0; i < items.length; i++){
      var d = Math.abs(py - items[i].cy);
      if(d < near) near = d;
    }
    var line = items.filter(function(it){ return Math.abs(py - it.cy) <= near + 1; });
    var best = line[0], bestD = Infinity;
    for(i = 0; i < line.length; i++){
      var dd = Math.abs(px - line[i].cx);
      if(dd < bestD){ bestD = dd; best = line[i]; }
    }
    /* 뒤에서 앞으로 왔으면 그 칸 앞, 앞에서 뒤로 왔으면 그 칸 뒤 */
    var at = items.indexOf(best) + (fromIdx < best.idx ? 1 : 0);
    return { els: items.map(function(x){ return x.el; }), at: at, hi: best.el };
  }
  function ftStart(e){
    if(ftDrag) return;
    if(e.button !== undefined && e.button !== 0) return;
    if(!mouseLike(e)) return;                      /* 손가락은 탭 누르기(스크롤) 그대로 */
    var t = e.target;
    if(t && t.closest && t.closest('.mtx')) return; /* × 삭제 버튼은 드래그 금지 */
    var b = t && t.closest ? t.closest('.mtab') : null;
    if(!b || !tabsEl || !tabsEl.contains(b)) return;
    if(b.classList.contains('all') || b.classList.contains('add')) return;
    var k = ftKey(b);
    if(!k || k === 'all' || !folderOf(k)) return;
    ftDrag = { host: b, key: k, x: e.clientX, y: e.clientY, active: false, slot: null };
  }
  function ftMove(e){
    if(!ftDrag) return;
    if(!ftDrag.active){
      if(Math.abs(e.clientX - ftDrag.x) < DRAG_MIN && Math.abs(e.clientY - ftDrag.y) < DRAG_MIN) return;
      ftDrag.active = true;
      ftDrag.host.classList.add('dragging');
      if(tabsEl) tabsEl.classList.add('dragging');
    }
    ftDrag.slot = ftDropSlot(e.clientX, e.clientY, ftDrag.key);
    ftClearMarks();
    if(ftDrag.slot && ftDrag.slot.hi) ftDrag.slot.hi.classList.add('drop-on');
    if(e.cancelable) e.preventDefault();
  }
  function ftEnd(applyIt, ev){
    if(!ftDrag) return;
    var d = ftDrag;
    ftDrag = null;
    d.host.classList.remove('dragging');
    if(tabsEl) tabsEl.classList.remove('dragging');
    ftClearMarks();
    if(!d.active) return;                          /* 움직임이 없으면 그냥 탭 누르기 */
    suppressClickUntil = Date.now() + 320;         /* 드래그 뒤 클릭으로 탭이 바뀌지 않게 */
    if(applyIt && ev && typeof ev.clientX === 'number'){
      var s2 = ftDropSlot(ev.clientX, ev.clientY, d.key);
      if(s2) d.slot = s2;
    }
    if(!applyIt || !d.slot) return;
    var keys = d.slot.els.map(ftKey);
    keys.splice(d.slot.at, 0, d.key);
    var byKey = {};
    folders.forEach(function(f){ byKey[f.key] = f; });
    var next = [];
    keys.forEach(function(k){ if(byKey[k] && next.indexOf(byKey[k]) < 0) next.push(byKey[k]); });
    folders.forEach(function(f){ if(next.indexOf(f) < 0) next.push(f); });
    if(next.length !== folders.length) return;
    var same = next.every(function(f, i){ return f === folders[i]; });
    if(same) return;
    folders = next;
    saveFolders();
    renderTabs();
    say('폴더 탭 순서를 저장했습니다');
  }
  if(tabsEl){
    tabsEl.addEventListener('pointerdown', ftStart);
    document.addEventListener('pointermove', ftMove, { passive: false });
    document.addEventListener('pointerup', function(e){ ftEnd(true, e); });
    document.addEventListener('pointercancel', function(){ ftEnd(false); });
  }

  listEl.addEventListener('click', function(e){
    if(Date.now() < suppressClickUntil){ e.preventDefault(); e.stopPropagation(); return; }
    /* v128 — 📌 를 누르면 고정/고정 해제 (메모가 바뀌지 않게 먼저 가로쟙니다) */
    var pb = e.target && e.target.closest ? e.target.closest('.memo-pin') : null;
    if(pb){
      e.preventDefault(); e.stopPropagation();
      var itp = pb.closest('.memo-item');
      if(itp) togglePin(itp.getAttribute('data-id'));
      return;
    }
    var mv = e.target && e.target.closest ? e.target.closest('.memo-mv') : null;
    if(mv){
      var it0 = mv.closest('.memo-item');
      if(it0) moveBy(it0.getAttribute('data-id'), +mv.getAttribute('data-dir'));
      return;
    }
    if(e.target.closest('.memo-grip')) return;
    var it = e.target && e.target.closest ? e.target.closest('.memo-item') : null;
    if(it) pick(it.getAttribute('data-id'));
  });
  listEl.addEventListener('keydown', function(e){
    var it = e.target && e.target.closest ? e.target.closest('.memo-item') : null;
    if(!it) return;
    var id = it.getAttribute('data-id');
    if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(id); return; }
    if(e.key === 'ArrowUp' || e.key === 'ArrowDown'){
      e.preventDefault();
      moveBy(id, e.key === 'ArrowUp' ? -1 : 1);
    }
  });

  /* ── 폴더 탭 (v115) — 탭을 누르면 그 폴더 메모만, × 는 삭제, [+ 폴더 추가] 는 모달 ── */
  if(tabsEl) tabsEl.addEventListener('click', function(e){
    if(Date.now() < suppressClickUntil){ e.preventDefault(); e.stopPropagation(); return; }
    var t = e.target;
    var x = t && t.closest ? t.closest('.mtx') : null;
    var b = t && t.closest ? t.closest('.mtab') : null;
    if(x && b){
      e.preventDefault(); e.stopPropagation();
      deleteFolder(b.getAttribute('data-slot'));
      return;
    }
    if(!b) return;
    if(b.id === 'mtabAdd'){ openFolderModal(null); return; }
    var k = b.getAttribute('data-slot') || 'all';
    if(isSearching()){ qEl.value = ''; closeHl(); showHint(''); }
    setTab(k, true);
    say(k === 'all' ? '전체 폴더 — 모든 폴더의 메모' : (slotMeta(k).name + ' 폴더'));
    if(!bridge.ok) setTimeout(function(){ if(!bridge.ok) connect(); }, 40);
  });
  /* 탭 우클릭·더블클릭 — 그 폴더의 이름·색을 고칩니다 */
  if(tabsEl) tabsEl.addEventListener('contextmenu', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.mtab') : null;
    if(!b || b.id === 'mtabAdd') return;
    var k = b.getAttribute('data-slot');
    if(!k || k === 'all' || !folderOf(k)) return;
    e.preventDefault();
    openFolderModal(k);
  });
  if(tabsEl) tabsEl.addEventListener('dblclick', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.mtab') : null;
    if(!b || b.id === 'mtabAdd') return;
    var k = b.getAttribute('data-slot');
    if(!k || k === 'all' || !folderOf(k)) return;
    e.preventDefault();
    openFolderModal(k);
  });

  document.getElementById('memoNew').addEventListener('click', function(){
    var key = (tab === 'all') ? 'default' : tab;      /* 전체 탭에서는 기본 똑똑수첩 폴더로 */
    var n = newNote(key);
    notes.unshift(n);                                /* 새 메모는 맨 위 */
    pendingSlot = '';
    cur = n.id;
    qEl.value = '';
    showHint('');
    persist();
    fill();
    titleEl.focus();
    var sm = slotMeta(key);
    if(bridge.ok && !dirs[key]) say('새 메모 · ' + sm.name + ' (폴더 미지정 — [폴더 지정] 후 PC에 저장됩니다)');
    else say('새 메모 · ' + sm.name);
  });

  /* v128 — 편집창 아래 [📌 고정] 버튼 */
  if(pinBtn) pinBtn.addEventListener('click', function(){ togglePin(cur); });

  /* ══════════ v165 — 빠른 삽입 칩 (📞 해피콜 · ☑️ 체크 · 📅 오늘날짜 · 💡 메모템플릿) ══════════
     · 커서가 본문에 있으면 그 자리에, 없으면 본문 끝에 넣습니다.
     · 넣은 뒤에는 기존 자동 저장(touched) 그대로 — 이 기기 저장 · 목록 미리보기 · 글자수가
       곧바로 바뀝니다(별도의 저장 버튼이 없습니다).
     · 이미지자료 메모(서식 상자)에서는 커서 자리에 글자로만 넣습니다(표·그림은 그대로). */
  var chipsEl = document.getElementById('memoChips');
  /* 칩을 누르면 본문에서 잠시 포커스가 떠납니다 — 누르기 직전 커서 자리를 기억해 두었다가
     그 자리에 넣습니다(기억이 없으면 본문 끝). */
  var caretAt = null, caretFor = '';
  function rememberCaret(){
    if(!bodyEl) return;
    try {
      if(typeof bodyEl.selectionStart === 'number'){
        caretAt = { s: bodyEl.selectionStart, e: bodyEl.selectionEnd };
        caretFor = cur;
      }
    } catch(e){}
  }
  if(bodyEl){
    bodyEl.addEventListener('focus', rememberCaret);
    bodyEl.addEventListener('keyup', rememberCaret);
    bodyEl.addEventListener('mouseup', rememberCaret);
    bodyEl.addEventListener('select', rememberCaret);
  }
  function chipText(kind){
    var d = new Date();
    function tp(v){ return (v < 10 ? '0' : '') + v; }
    var md = tp(d.getMonth() + 1) + '/' + tp(d.getDate());
    if(kind === 'call')  return '해피콜 ' + md + ' ';              /* 00 홈 해피콜 카드가 읽는 형식 */
    if(kind === 'check') return '□ ';
    if(kind === 'date')  return d.getFullYear() + '-' + tp(d.getMonth() + 1) + '-' + tp(d.getDate()) + ' ';
    if(kind === 'tpl')   return '[증상]\n\n[안내]\n\n[후속]\n';
    return '';
  }
  function chipLabel(kind){
    return kind === 'call' ? '해피콜' : kind === 'check' ? '체크' : kind === 'date' ? '오늘날짜' :
           kind === 'tpl' ? '메모템플릿' : '';
  }
  function insertChip(kind){
    var txt = chipText(kind);
    if(!txt) return;
    /* 검색 중(하이라이트 보기)이면 검색을 닫고 본문으로 돌아옵니다 */
    if(isSearching()){ qEl.value = ''; closeHl(); showHint(''); applyQ(); }
    var n = ensureNote();
    if(!n){ say('메모를 먼저 고르거나 + 새 메모를 눌러 주세요'); return; }
    /* 🖼️ 이미지자료 메모 — 서식 상자의 커서 자리에 글자로 */
    if(isImgNote(n) && richEl){
      paintEditor();
      try { richEl.focus(); } catch(e){}
      var done = false;
      try { done = document.execCommand('insertText', false, txt); } catch(e1){ done = false; }
      if(!done) richEl.innerHTML = String(richEl.innerHTML || '') + esc(txt).replace(/\n/g, '<br>');
      richChanged();
      say('빠른 삽입 · ' + chipLabel(kind) + ' · 자동 저장');
      return;
    }
    var ta = bodyEl;
    if(!ta) return;
    var v = String(ta.value || '');
    var s = v.length, e = v.length;   /* 기본: 본문 끝 */
    if(document.activeElement === ta && typeof ta.selectionStart === 'number'){
      s = Math.max(0, Math.min(ta.selectionStart, v.length));
      e = Math.max(s, Math.min(ta.selectionEnd, v.length));
    } else if(caretAt && caretFor === cur){
      s = Math.max(0, Math.min(caretAt.s, v.length));
      e = Math.max(s, Math.min(caretAt.e, v.length));
    }
    /* 끝에 붙일 때 앞 글자와 달라붙지 않게 한 칸 띄웁니다(서식은 그대로) */
    var add = txt;
    if(kind !== 'tpl' && s === v.length && v && !/\s$/.test(v)) add = ' ' + txt;
    ta.value = v.slice(0, s) + add + v.slice(e);
    touched();                                  /* 저장 → 목록 · 글자수 · 이 기기 저장 */
    try {
      ta.focus();
      var at = s + add.length;
      ta.setSelectionRange(at, at);
      caretAt = { s: at, e: at }; caretFor = cur;
    } catch(e2){}
    say('빠른 삽입 · ' + chipLabel(kind) + ' · 자동 저장');
  }
  if(chipsEl) chipsEl.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.mchip') : null;
    if(!b) return;
    insertChip(b.getAttribute('data-ins'));
  });

  document.getElementById('memoDel').addEventListener('click', function(){
    var n = find(cur);
    if(!n) return;
    var label = (n.title || '').trim() || '제목 없음';
    var sm = slotMeta(slotOf(n));
    var where = (bridge.ok && dirs[slotOf(n)]) ? (sm.name + ' 폴더의 .txt 파일도 함께 지웁니다.') : '이 기기에서만 지웁니다.';
    /* v146 — 브라우저 confirm 대신 앱 안 확인 창(360px 미니창에서도 버튼이 다 보입니다) */
    ask({
      title: '메모 삭제',
      msg: '「' + label + '」 메모를 삭제할까요?',
      items: [where],
      ok: '삭제', danger: true
    }).then(function(yes){
      if(!yes) return;
      if(!find(cur) || find(cur) !== n) return;
      var title = n.savedTitle || n.title;
      var sk = slotOf(n);
      var at = notes.indexOf(n);
      notes = notes.filter(function(x){ return x.id !== n.id; });
      if(!liveNotes().length) notes.push(newNote(sk));
      cur = notes[Math.min(at, notes.length - 1)].id;
      if(!slotOk(find(cur))) cur = '';
      ensureCurInTab();
      persist();
      fill();
      saveOrderFile();
      say('삭제됨');
      if(bridge.ok && (title || '').trim()){ post('/memo/delete', { title: title, slot: sk }).catch(function(){}); }
    });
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

  /* ── v124 — 메모 백업 저장 · 복원 (메모 유실 방지) ── */
  if(bkSaveBtn) bkSaveBtn.addEventListener('click', saveBackupFile);
  if(bkLoadBtn) bkLoadBtn.addEventListener('click', function(){
    if(!bkFileEl) return;
    try { bkFileEl.value = ''; } catch(e){}
    bkFileEl.click();
  });
  if(bkFileEl) bkFileEl.addEventListener('change', function(){
    var f = bkFileEl.files && bkFileEl.files[0];
    try { bkFileEl.value = ''; } catch(e){}
    if(!f) return;
    if(f.size > 60 * 1024 * 1024){ say('백업 파일이 너무 큽니다(60MB 초과)'); return; }
    var fr = new FileReader();
    fr.onload = function(){
      var bk = readBackupText(fr.result);
      if(!bk){ say('백업 파일이 아닙니다 — 똑똑수첩으로 [백업 저장]한 .json 을 골라 주세요'); return; }
      openBkModal(bk);
      say('백업 파일 확인 — 병합 또는 전체 복원을 골라 주세요');
    };
    fr.onerror = function(){ say('백업 파일을 읽지 못했습니다'); };
    try { fr.readAsText(f, 'utf-8'); } catch(e){ say('백업 파일을 읽지 못했습니다'); }
  });
  var mbkMergeBtn = document.getElementById('mbkMerge');
  var mbkFullBtn = document.getElementById('mbkFull');
  var mbkCancelBtn = document.getElementById('mbkCancel');
  var mbkCloseBtn = document.getElementById('mbkClose');
  if(mbkMergeBtn) mbkMergeBtn.addEventListener('click', function(){
    if(!bkPending) return;
    var r = bkMerge(bkPending);
    closeBkModal();
    bkAfterRestore(r.added, '병합 복원 — 메모 ' + r.added.length + '개 추가' +
      (r.skipped ? (' · 같은 제목 ' + r.skipped + '개는 그대로 두었습니다') : ''));
  });
  if(mbkFullBtn) mbkFullBtn.addEventListener('click', function(){
    if(!bkPending) return;
    var list = bkFull(bkPending);
    closeBkModal();
    bkAfterRestore(list, '전체 복원 — 메모 ' + list.length + '개');
  });
  if(mbkCancelBtn) mbkCancelBtn.addEventListener('click', closeBkModal);
  if(mbkCloseBtn) mbkCloseBtn.addEventListener('click', closeBkModal);
  if(bkModal) bkModal.addEventListener('click', function(e){ if(e.target === bkModal) closeBkModal(); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && bkModal && !bkModal.hidden) closeBkModal();
  });

  /* ── PC 위젯(런처 v87+, v90 자유 슬롯) 연결 ── */
  function memoFetch(path, opt, ms){
    var ctl = null;
    try { ctl = new AbortController(); } catch(e){ ctl = null; }
    var timer = setTimeout(function(){ try{ if(ctl) ctl.abort(); }catch(e){} }, ms || 1500);
    var o = opt || {};
    o.cache = 'no-store';
    /* v122 — 브릿지 잠금 토큰을 헤더에 싣습니다(런처가 ?bt= 로 넘긴 값) */
    o.headers = window.bridgeHeaders(o.headers || {});
    if(ctl) o.signal = ctl.signal;
    return fetch(BASE + path, o).then(function(r){
      clearTimeout(timer);
      if(!r.ok){
        var he = new Error('http ' + r.status);
        he.status = r.status;
        throw he;
      }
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

  /* 목록 순서를 각 폴더의 _똑똑수첩_순서.txt 에 남깁니다 (다른 .txt 는 건드리지 않음) */
  function saveOrderFile(){
    if(!bridge.ok) return;
    clearTimeout(orderTimer);
    orderTimer = setTimeout(function(){
      if(!bridge.ok) return;
      folders.forEach(function(f){
        if(!dirs[f.key]) return;
        var keys = notes.filter(function(n){ return rawSlot(n) === f.key; }).map(okey);
        var data = JSON.stringify({ v: 1, at: new Date().toISOString(), slot: f.key, order: keys });
        post('/memo/save', { slot: f.key, title: ORDER_FILE, body: data, prev: '' }).catch(function(){});
      });
    }, 700);
  }
  function parseOrder(text){
    try {
      var d = JSON.parse(String(text || ''));
      if(d && d.order && d.order.length) return d.order.map(String);
    } catch(e){}
    return null;
  }
  /* v119 — PC 폴더의 .rich.json(표·그림) 읽기 */
  function parseRich(text){
    try {
      var d = JSON.parse(String(text || ''));
      if(!d) return null;
      var html = String(d.html || '');
      var imgs = d.imgs && d.imgs.length ? d.imgs : [];
      if(!html && !imgs.length) return null;
      return { html: html, imgs: imgs };
    } catch(e){ return null; }
  }

  function pushTxt(n){
    if(!bridge.ok || !n) return;
    var sk = rawSlot(n);
    if(!folderOf(sk)){ say('이 기기에만 저장됨'); return; }
    if(!dirs[sk]){ say(slotMeta(sk).name + ' 폴더 미지정 — 이 기기에만 저장됨'); return; }
    var title = (n.title || '').trim();
    if(!title) title = '제목없음 ' + String(n.id).slice(-4);   /* 빈 제목끼리 파일이 겹치지 않게 */
    var payload = { slot: sk, title: title, body: n.body, prev: n.savedTitle || '' };
    /* v119 — 이미지자료 메모는 서식(표)·그림도 함께 보냅니다.
       PC 폴더에는 「제목.txt」(글자) + 「제목.rich.json」(표·그림) 두 파일로 보관합니다.
       보낼 서식·그림이 없으면 빈 값을 보내 런처가 남아 있던 .rich.json 을 지우게 합니다. */
    if(isImgSlot(sk)){
      var rd = { v: 1, html: String(n.rich || ''), imgs: nodeImgsPayload(n) };
      payload.rich = (rd.html || rd.imgs.length) ? JSON.stringify(rd) : '';
    }
    return post('/memo/save', payload).then(function(d){
      if(d && d.ok){
        var f = String(d.name || '').replace(/\.txt$/i, '');
        n.savedTitle = f || n.savedTitle;
        if(d.dir) setDir(sk, d.dir);
        say('이 기기 + ' + slotMeta(sk).name + ' 폴더 저장됨');
        updateMeta(n);
        renderList();
        saveOrderFile();                            /* 제목이 바뀌면 순서 이름표도 새 이름으로 */
      } else { say('이 기기에만 저장됨'); }
      return d;
    }).catch(function(){
      bridge.ok = false;
      if(dirEl) dirEl.textContent = 'PC 위젯 연결 끊김 · 이 브라우저에만 저장';
      noteEl.textContent = 'PC 위젯이 꺼져 있어 .txt 저장을 잠시 멈췄습니다. 위젯을 켜면 「폴더에서 불러오기」로 다시 연결됩니다.';
      paintFolder();
      say('이 기기에만 저장됨');
      throw new Error('bridge');
    });
  }

  /* 폴더에 있는 .txt 를 목록으로 가져옵니다 — 폴더(slot)별로 같은 제목은 한 번만 ·
     순서 파일은 목록에 넣지 않음. 이 웹에 없는(삭제한) 폴더의 파일은 건너뜁니다. */
  function pull(quiet){
    if(!bridge.ok) return;
    memoFetch('/memo/list', {}, 8000).then(function(d){
      if(!d || !d.ok) throw new Error('list');
      applyDirs(d);
      /* 처음 연결했을 때 남아 있던 빈 메모(작성칸)는 폴더에서 가져온 메모로 대체합니다 */
      var incoming = (d.notes || []).filter(function(f){ return String(f.title || '').trim() && norm2(f.title) !== norm2(ORDER_FILE); });
      if(incoming.length && notes.length === 1){
        var only = notes[0];
        if(!String(only.title || '').trim() && !String(only.body || '').trim() && !only.savedTitle){ notes = []; cur = ''; }
      }
      var added = 0, filled = 0, orders = {};
      (d.notes || []).forEach(function(f){
        var t = String(f.title || '').trim();
        if(!t) return;
        var sk = String(f.slot || 'default');
        if(!folderOf(sk)) return;                     /* 삭제한 폴더의 PC 파일은 목록에 넣지 않음 */
        if(norm2(t) === norm2(ORDER_FILE)){ orders[sk] = parseOrder(f.body); return; }
        var hit = null;
        for(var i = 0; i < notes.length; i++){
          if(rawSlot(notes[i]) !== sk) continue;
          if(norm2(notes[i].title) === norm2(t) || (notes[i].savedTitle && norm2(notes[i].savedTitle) === norm2(t))){ hit = notes[i]; break; }
        }
        if(hit){
          if(!hit.savedTitle) hit.savedTitle = t;
          if(!String(hit.body || '').trim() && f.body){ hit.body = String(f.body); filled++; }
          /* v119 — PC 폴더의 .rich.json(표·그림)을 함께 가져옵니다 — 기기에 없을 때만 */
          if(f.rich && !String(hit.rich || '').trim() && !noteImgs(hit).length){
            var rd = parseRich(f.rich);
            if(rd){
              hit.rich = rd.html;
              hit.imgs = cleanImgs(rd.imgs);
              if(!String(hit.body || '').trim() && rd.html){
                var tmp = document.createElement('div');
                tmp.innerHTML = richClean(rd.html);
                hit.body = richText(tmp);
              }
              filled++;
            }
          }
        } else {
          var rn = { id: uid(), title: t, body: String(f.body || ''), updated: Date.now(), savedTitle: t, slot: sk };
          if(f.rich){
            var rd2 = parseRich(f.rich);
            if(rd2){
              rn.rich = rd2.html;
              rn.imgs = cleanImgs(rd2.imgs);
              if(!String(rn.body || '').trim() && rd2.html){
                var tmp2 = document.createElement('div');
                tmp2.innerHTML = richClean(rd2.html);
                rn.body = richText(tmp2);
              }
            }
          }
          notes.push(rn);
          added++;
        }
      });
      /* 이 기기에 기억한 순서가 없을 때만(새 브라우저·새 PC) 폴더의 순서를 따릅니다 */
      var hasLocal = false;
      try { var dd = JSON.parse(localStorage.getItem(KEY) || 'null'); hasLocal = !!(dd && dd.order && dd.order.length); } catch(e){}
      var ordered = false;
      if(!hasLocal){
        for(var sk2 in orders){
          if(orders[sk2] && applyOrderForSlot(orders[sk2], sk2)) ordered = true;
        }
      }
      renderTabs();
      paintFolder();
      if(added || filled || ordered){
        persist();
        if(!find(cur) || !slotOk(find(cur))) cur = (liveNotes()[0] || notes[0]).id;
        fill();
        if(added || filled) say(added ? (added + '개 메모를 폴더에서 가져옴') : (filled + '개 메모 내용을 채움'));
      } else if(!hasLocal && !ordered){
        persist();
      } else if(!quiet){
        say('폴더에 새 메모가 없습니다');
      }
    }).catch(function(){
      bridge.ok = false;
      if(dirEl) dirEl.textContent = 'PC 위젯 연결 끊김 · 이 브라우저에만 저장';
      paintFolder();
      if(!quiet) say('폴더를 읽지 못했습니다');
    });
  }

  /* ══════════ v124 — 메모 백업 저장 · 복원 (메모 유실 방지) ══════════
     · [백업 저장] : 이 기기의 메모 본문·표·그림·폴더·순서·설정을 .json 파일 하나로 내려받습니다.
       (브라우저만 쓰다 PC를 바꾸거나 저장 공간이 지워져도 이 파일 하나로 되살립니다)
     · [백업 복원] : 고른 .json 을 검사한 뒤 확인 모달에서
         ① 병합 복원 — 제목이 같은 메모는 그대로 두고 없는 메모만 더함
         ② 전체 복원 — 이 기기의 메모 목록을 백업 파일 것으로 바꿈(직전 메모는 안전 사본으로 보관)
       중 하나를 골라 복원하고, 즉시 목록·편집창을 다시 그립니다.
     · PC 위젯(런처 v94+)과 연결되어 있으면 7일에 한 번, 연결될 때 조용히 자동 백업을 보내
       문서\똑똑수첩_백업\memo-backup-YYYY-MM-DD.json 에 남깁니다(위젯이 최근 5개만 유지).
     · 읽는 것은 우리가 저장한 형식(kind + notes[])뿐이고, 받은 HTML 은 richClean,
       그림은 cleanImgs 로 한 번 더 걸러 넣습니다(스크립트·이상한 값은 버림). */
  var BK_KIND = 'ttoktok-memo-backup';
  var BK_FORMAT = 1;
  var BK_LAST_KEY = 'sangteol.memo.lastAutoBackup.v1';   /* 마지막 자동 백업 시각(ms) */
  var BK_SAFE_KEY = 'sangteol.memo.beforeRestore.v1';    /* 전체 복원 직전 메모 안전 사본 */
  var BK_AUTO_MS = 7 * 24 * 60 * 60 * 1000;             /* 자동 백업 주기 — 7일 */
  var bkPending = null;                                   /* 읽어 둔 백업 파일 내용 */

  function p2(n){ return (n < 10 ? '0' : '') + n; }
  function bkWhen(iso){
    var d = new Date(iso || '');
    if(isNaN(d.getTime())) return '';
    return d.getFullYear() + '.' + p2(d.getMonth() + 1) + '.' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }
  function bkFileStamp(){
    var d = new Date();
    return '' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes());
  }
  function bkSize(b){
    b = +b || 0;
    if(b >= 1048576) return (b / 1048576).toFixed(1) + 'MB';
    return Math.max(1, Math.round(b / 1024)) + 'KB';
  }
  /* 백업에 쓰는 화면 버전 — 앱 정보 카드(#amVer)의 값을 그대로 썱니다(따로 고칠 곳을 만들지 않음) */
  function bkAppVer(){
    try { var e = document.getElementById('amVer'); if(e && e.textContent) return String(e.textContent).trim(); } catch(e2){}
    return '';
  }
  /* 지금 메모를 백업 형식으로 담습니다 — 삭제한 폴더의 메모는 담지 않음 */
  function buildBackup(auto){
    var list = [], imgs = 0, bytes = 0, i, pinned = 0;
    for(i = 0; i < notes.length; i++){
      var n = notes[i];
      if(!folderOf(rawSlot(n))) continue;
      var one = { title: String(n.title || ''), body: String(n.body || ''), updated: +n.updated || Date.now(),
                  savedTitle: String(n.savedTitle || ''), slot: rawSlot(n), pin: !!n.pin };
      var rch = String(n.rich || '');
      if(rch) one.rich = rch;
      var im = noteImgs(n);
      if(im.length){ one.imgs = im; imgs += im.length; bytes += imgBytes(n); }
      if(n.pin) pinned++;
      list.push(one);
    }
    return {
      app: '똑똑수첩', kind: BK_KIND, format: BK_FORMAT,
      web: bkAppVer(),
      created: new Date().toISOString(),
      source: auto ? 'auto' : 'manual',
      counts: { notes: list.length, folders: folders.length, images: imgs, bytes: bytes, pinned: pinned },
      storage: { memo: KEY, folders: FOLDERS_KEY, tab: TAB_KEY },   /* 이 기기에서 쓰는 저장 키(참고용) */
      folders: folders.map(function(f){ return { key: f.key, name: f.name, color: f.color, fixed: !!f.fixed }; }),
      memo: { notes: list, order: orderKeys(), tab: tab }
    };
  }
  /* [백업 저장] — .json 한 파일로 내려받습니다 */
  function saveBackupFile(){
    var pack = buildBackup(false);
    var name = '똑똑수첩_메모백업_' + bkFileStamp() + '.json';
    var text = JSON.stringify(pack);
    try {
      var blob = new Blob([text], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name; a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      setTimeout(function(){ try{ URL.revokeObjectURL(url); }catch(e){} a.remove(); }, 1500);
      say('백업 저장됨 · 메모 ' + pack.counts.notes + '개 · ' + bkSize(text.length));
    } catch(e){
      say('백업 파일을 만들지 못했습니다');
    }
  }
  /* 백업 파일 글자 → 검사한 백업 내용 (우리 형식이 아니면 null) */
  function readBackupText(text){
    var d = null;
    try { d = JSON.parse(String(text || '')); } catch(e){ d = null; }
    if(!d || typeof d !== 'object') return null;
    var meta = (d.memo && typeof d.memo === 'object') ? d.memo : d;
    var raw = meta.notes;
    if(Object.prototype.toString.call(raw) !== '[object Array]') return null;
    var out = [], imgs = 0, bytes = 0, i;
    for(i = 0; i < raw.length && out.length < 3000; i++){
      var n = raw[i];
      if(!n || typeof n !== 'object') continue;
      var slot = String(n.slot || 'default');
      if(slot !== 'default' && !isFoldKey(slot)) slot = 'default';
      var one = { title: String(n.title == null ? '' : n.title).slice(0, 200),
                  body: String(n.body == null ? '' : n.body).slice(0, 800000),
                  updated: +n.updated || Date.now(),
                  savedTitle: String(n.savedTitle == null ? '' : n.savedTitle).slice(0, 200), slot: slot,
                  pin: !!n.pin };   /* v128 — 백업에 담긴 📌 고정 상태 */
      if(n.rich) one.rich = richClean(String(n.rich).slice(0, 4000000));
      var list = cleanImgs(n.imgs);
      if(list.length){ one.imgs = list; imgs += list.length; bytes += imgBytes(one); }
      if(!one.title && !one.body && !one.rich && !list.length) continue;   /* 빈 메모는 버림 */
      out.push(one);
    }
    if(!out.length) return null;
    var fout = [], fr = d.folders;
    if(Object.prototype.toString.call(fr) === '[object Array]'){
      for(i = 0; i < fr.length && fout.length < 20; i++){
        var f = fr[i] || {};
        var key = String(f.key || '');
        if(!isFoldKey(key) || key === 'default' || key === 'imgdata') continue;  /* 늘 있는 고정 탭은 건너뜀 */
        var nm = String(f.name || '').trim().slice(0, 14);
        if(!nm) continue;
        fout.push({ key: key, name: nm, color: isHex(f.color) ? f.color : '#7c3aed' });
      }
    }
    return { created: String(d.created || ''), web: String(d.web || ''), source: String(d.source || ''),
             notes: out, folders: fout, images: imgs, bytes: bytes,
             pinned: out.filter(function(x){ return x.pin; }).length };
  }
  /* 백업에 있던 폴더를 지금 폴더 목록에 맞춥니다 — 이름이 같으면 그 폴더로, 없으면 더함 */
  function bkPlanFolders(bk){
    var map = {}, i;
    for(i = 0; i < bk.folders.length; i++){
      var f = bk.folders[i];
      var hit = folderOf(f.key);
      if(!hit){
        var t = norm2(f.name);
        for(var j = 0; j < folders.length; j++){ if(norm2(folders[j].name) === t){ hit = folders[j]; break; } }
      }
      if(hit){ map[f.key] = hit.key; continue; }
      if(folders.length >= MAX_FOLDERS + 2){ map[f.key] = 'default'; continue; }
      var key = f.key;
      if(folderOf(key) || !isFoldKey(key)) key = 'f_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      folders.push({ key: key, name: f.name, color: f.color, fixed: false });
      map[f.key] = key;
    }
    map['default'] = 'default';
    map['imgdata'] = 'imgdata';
    return map;
  }
  function bkNoteFrom(b, sk){
    var n = { id: uid(), title: b.title, body: b.body, updated: b.updated, savedTitle: '', slot: sk, pin: !!b.pin };
    if(b.rich) n.rich = b.rich;
    if(noteImgs(b).length) n.imgs = cleanImgs(b.imgs);
    return n;
  }
  function closeBkModal(){
    if(bkModal) bkModal.hidden = true;
    bkPending = null;
    if(mbkNote) mbkNote.hidden = false;
  }
  function openBkModal(bk){
    if(!bkModal) return;
    bkPending = bk;
    var when = bk.created ? bkWhen(bk.created) : '날짜 없음';
    var fnames = bk.folders.map(function(f){ return f.name; }).join(' · ') || '기본 폴더만';
    var rows = [
      ['백업 시각', esc(when + (bk.web ? ' · ' + bk.web : '') + (bk.source === 'auto' ? ' · 자동' : ''))],
      ['메모', esc(bk.notes.length + '개' + (bk.pinned ? ' · 📌 고정 ' + bk.pinned + '개' : '') +
        (bk.images ? ' · 그림 ' + bk.images + '장 ' + bkSize(bk.bytes) : ''))],
      ['폴더', esc(fnames)],
      ['지금 이 기기', esc(liveNotes().length + '개 메모 · 폴더 ' + folders.length + '개')]
    ];
    mbkSum.innerHTML = rows.map(function(r){ return '<div class="mbk-row"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('');
    bkModal.hidden = false;
  }
  /* 복원을 마친 뒤 화면·저장·PC 폴더를 한 번에 맞춥니다 */
  function bkAfterRestore(added, msg){
    saveFolders();
    var ok = persist();
    if(tab !== 'all' && !folderOf(tab)) tab = 'all';
    if(!find(cur) || !slotOk(find(cur))){ var live = liveNotes(); cur = live.length ? live[0].id : ''; }
    ensureCurInTab();
    if(!find(cur)){ var lv = liveNotes(); cur = lv.length ? lv[0].id : ''; }
    renderTabs();
    fill();
    saveOrderFile();
    /* PC 폴더가 연결된 폴더라면, 되살린 메모를 그 폴더에도 .txt 로 올려 둡니다(최대 80개) */
    if(bridge.ok){
      var q = [], i;
      for(i = 0; i < added.length && q.length < 80; i++){
        var n = added[i];
        if(!String(n.title || '').trim()) continue;
        if(!dirs[rawSlot(n)]) continue;
        q.push(n);
      }
      q.forEach(function(n){
        try { var p = pushTxt(n); if(p && p.catch) p.catch(function(){}); } catch(e){}
      });
    }
    say(msg + (ok ? '' : ' · 이 기기 저장 공간이 부족합니다(그림을 줄여 주세요)'));
  }
  /* ① 병합 — 제목이 같은 메모는 그대로 두고 없는 메모만 더합니다 */
  function bkMerge(bk){
    var map = bkPlanFolders(bk);
    var added = [], skipped = 0, i, j;
    for(i = 0; i < bk.notes.length; i++){
      var b = bk.notes[i];
      var sk = map[b.slot] || (folderOf(b.slot) ? b.slot : 'default');
      var t = norm2(b.title || b.savedTitle);
      var dup = false;
      for(j = 0; j < notes.length; j++){
        if(rawSlot(notes[j]) !== sk) continue;
        var nt = norm2(notes[j].title || notes[j].savedTitle);
        if(t && nt === t){ dup = true; break; }
      }
      if(dup){ skipped++; continue; }
      var n = bkNoteFrom(b, sk);
      notes.push(n);
      added.push(n);
    }
    return { added: added, skipped: skipped };
  }
  /* ② 전체 복원 — 이 기기의 메모 목록을 백업 파일 것으로 바꿉니다(폴더 설정·PC 연결은 유지) */
  function bkFull(bk){
    /* 되돌릴 수 있게, 복원 직전 메모를 이 기기에 안전 사본으로 남깁니다 */
    try {
      localStorage.setItem(BK_SAFE_KEY, JSON.stringify({ at: new Date().toISOString(),
        folders: folders.map(function(f){ return { key: f.key, name: f.name, color: f.color, fixed: !!f.fixed }; }),
        notes: notes, tab: tab }));
    } catch(e){}
    var map = bkPlanFolders(bk);
    var list = [], i;
    for(i = 0; i < bk.notes.length; i++){
      var b = bk.notes[i];
      var sk = map[b.slot] || (folderOf(b.slot) ? b.slot : 'default');
      list.push(bkNoteFrom(b, sk));
    }
    notes = list.length ? list : [newNote('default')];
    cur = notes[0].id;
    return list;
  }
  /* PC 위젯(런처 v94+) 자동 백업 — 7일이 지났으면 연결될 때 조용히 한 번 보냅니다 */
  function maybeAutoBackup(){
    if(!bridge.ok || !dirs.default) return;
    var last = 0;
    try { last = +localStorage.getItem(BK_LAST_KEY) || 0; } catch(e){ last = 0; }
    if(last && (Date.now() - last) < BK_AUTO_MS) return;
    var text = '';
    try { text = JSON.stringify(buildBackup(true)); } catch(e){ return; }
    post('/memo/auto-backup', { json: text, at: new Date().toISOString() }, 20000)
      .then(function(d){
        if(d && d.ok){ try { localStorage.setItem(BK_LAST_KEY, String(Date.now())); } catch(e){} }
      })
      .catch(function(){});
  }

  /* 폴더를 새로 지정한 뒤, 그 폴더에 아직 .txt 로 저장되지 않은 메모를 올려 둡니다 */
  function pushSlotPending(key){
    notes.forEach(function(n){
      if(rawSlot(n) !== key || n.savedTitle) return;
      if(!String(n.title || '').trim()) return;      /* 빈 제목은 건드리지 않음 */
      var p = pushTxt(n);
      if(p && p.catch) p.catch(function(){});
    });
  }

  /* v204 — 위젯이 업데이트로 다시 뜨는 동안(백그라운드 교체·재실행) 첫 연결이 실패하면
     화면이 'PC 위젯 꺼져 있음 · 폴더 미지정'으로 남아, 지정해 둔 폴더가 초기화된 것처럼 보였습니다.
     연결이 안 될 때만 몇 초 간격으로 저절로 다시 붙어 보고(최대 4번), 창이 다시 보이거나
     다시 활성화될 때도 한 번 더 시도합니다. 잠김(401·403)은 다시 시도하지 않습니다. */
  var connTimer = 0, connTries = 0, connSlow = 0;
  var CONN_WAIT = [1500, 3500, 7000, 12000];
  var CONN_SLOW = 30000;     /* v206 — 빠른 재시도를 다 쓴 뒤에도 30초마다 한 번씩(최대 20번) */
  var CONN_SLOW_MAX = 20;
  function connectRetry(later){
    clearTimeout(connTimer);
    if(later === false) return;
    if(connTries < CONN_WAIT.length){
      var ms = CONN_WAIT[connTries++];
      connTimer = setTimeout(function(){ connect(); }, ms);
      return;
    }
    /* v206 — 위젯이 업데이트로 늦게 뜨는 경우, 그 뒤로도 메모 화면을 보고 있는 동안에는
       조용하게 다시 붙어 봅니다(예전엔 4번 뒤에 포기해 '폴더 미지정'으로 남았습니다) */
    if(connSlow >= CONN_SLOW_MAX) return;
    if(!page.classList.contains('on')) return;
    connSlow++;
    connTimer = setTimeout(function(){ connect(); }, CONN_SLOW);
  }

  function connect(){
    memoFetch('/memo/dir', {}, 1500).then(function(d){
      if(!d || !d.ok) throw new Error('dir');
      bridge.ok = true;
      connTries = 0;
      connSlow = 0;
      clearTimeout(connTimer);
      applyDirs(d);
      renderTabs();
      paintFolder();
      noteEl.textContent = 'PC 위젯에 연결됨 — 폴더마다 고른 PC 폴더에 .txt로 자동 저장됩니다. 폴더는 원하는 만큼 추가·이름/색 변경·삭제할 수 있고, 목록 순서는 각 폴더의 「_똑똑수첩_순서.txt」에 기억합니다.';
      say('PC 폴더 연결됨');
      pull(true);
      /* v124 — 위젯과 연결되면 7일 지난 자동 백업을 조용히 한 번 보냅니다 */
      setTimeout(maybeAutoBackup, 1600);
    }).catch(function(e){
      bridge.ok = false;
      var locked = !!(e && (e.status === 401 || e.status === 403));
      if(dirEl) dirEl.textContent = locked ? 'PC 위젯 창이 아님 · 이 브라우저에만 저장'
                                            : 'PC 위젯이 꺼져 있음 · 이 브라우저에만 저장';
      noteEl.textContent = locked
        ? 'PC 기능(폴더 저장·표 복사)은 똑똑수첩 위젯으로 연 창에서만 됩니다(v122 브릿지 잠금). 위젯을 완전히 종료했다가 다시 켜면 새 버전으로 자동 업데이트되고, 바탕화면 아이콘으로 열면 바로 됩니다. 지금까지 쓴 메모는 이 기기에 그대로 있습니다.'
        : 'PC 위젯(똑똑수첩.bat)을 켜면 폴더마다 고른 PC 폴더에 .txt로 자동 저장됩니다. 폴더는 원하는 만큼 추가·이름/색 변경·삭제할 수 있습니다.';
      renderTabs();
      paintFolder();
      say('이 기기에 자동 저장');
      connectRetry(!locked);
    });
  }

  /* 창이 다시 보이거나 활성화될 때 — 위젯이 방금 다시 뜬 경우 폴더 연결을 스스로 되찾습니다 */
  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState === 'visible' && !bridge.ok){ connTries = 0; connSlow = 0; connect(); }
  });
  window.addEventListener('focus', function(){
    if(!bridge.ok && document.visibilityState !== 'hidden'){ connTries = 0; connSlow = 0; connect(); }
  });

  document.getElementById('memoReload').addEventListener('click', function(){
    if(!bridge.ok){ connect(); return; }
    pull(false);
  });

  document.getElementById('memoPickDir').addEventListener('click', function(){
    if(tab === 'all'){ say('아래 폴더 탭을 고른 뒤 지정해 주세요'); return; }
    if(!bridge.ok){ say('PC 위젯이 켜져 있어야 폴더를 바꿀 수 있습니다'); return; }
    var key = tab;
    say(slotMeta(key).name + ' 폴더 선택 창에서 폴더를 골라 주세요…');
    memoFetch('/memo/pick-dir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slot: key }) }, 120000)
      .then(function(d){
        if(d && d.ok && d.dir){
          setDir(key, d.dir);
          applyDirs(d);
          renderTabs();
          paintFolder();
          say(slotMeta(key).name + ' 폴더를 지정했습니다');
          pull(true);
          pushSlotPending(key);
        } else { say('폴더 지정을 취소했습니다'); }
      })
      .catch(function(){ say('폴더 지정 실패 — PC 위젯 연결을 확인하세요'); });
  });

  document.getElementById('memoOpenDir').addEventListener('click', function(){
    if(tab === 'all'){ say('아래 폴더 탭을 고른 뒤 열어 주세요'); return; }
    if(!bridge.ok){ say('PC 위젯이 켜져 있어야 폴더를 열 수 있습니다'); return; }
    if(!dirs[tab]){ say(slotMeta(tab).name + ' 폴더가 아직 지정되지 않았습니다'); return; }
    post('/memo/open-dir', { slot: tab }).then(function(d){
      say(d && d.ok ? '탐색기에서 폴더를 열었습니다' : '폴더를 열지 못했습니다');
    }).catch(function(){ say('폴더를 열지 못했습니다'); });
  });

  /* ══════════ 폴더 추가 · 편집 모달 (v115) ══════════ */
  function setMfNote(msg){
    if(!mfNote) return;
    mfNote.textContent = msg || '';
    mfNote.hidden = !msg;
  }
  function paintPalette(){
    if(!mfPal) return;
    mfPal.innerHTML = PALETTE.map(function(p){
      var on = norm2(p.hex) === norm2(mfColor);
      return '<button class="mf-col' + (on ? ' on' : '') + '" type="button" role="radio" aria-checked="' + (on ? 'true' : 'false') +
        '" data-color="' + p.hex + '" style="--fc:' + p.hex + ';--fcbg:' + rgba(p.hex, .12) + ';--fcbd:' + rgba(p.hex, .5) + ';--fct:' + shade(p.hex, .18) + '">' +
        '<i class="mdot"></i>' + p.name + '</button>';
    }).join('');
  }
  function openFolderModal(key){
    if(!mfModal) return;
    /* v119 — 이미지자료 탭은 기능이 슬롯에 묶여 있어 이름·색을 바꾸지 않습니다 */
    if(key && isImgSlot(key)){ say('「이미지자료」는 표·그림 전용 고정 탭입니다 — 이름·색을 바꾸거나 삭제할 수 없습니다'); return; }
    mfEditKey = key || null;
    var f = key ? folderOf(key) : null;
    mfPickedNow = false;
    if(f){
      mfSlot = f.key;
      mfName.value = f.name;
      mfColor = f.color;
      mfDir = dirs[f.key] || '';
      mfTitle.textContent = '폴더 편집';
      mfSave.textContent = '저장';
      if(mfDel){
        mfDel.hidden = !!f.fixed;
        mfDel.textContent = '폴더 삭제';
        mfDel.title = f.fixed ? '기본 똑똑수첩 폴더는 삭제할 수 없습니다' : '탭과 PC 연결만 끊습니다 (PC의 .txt 파일은 지우지 않음)';
      }
      setMfNote(f.fixed ? '기본 똑똑수첩 폴더는 이름·색은 바꿀 수 있지만 삭제할 수 없습니다.' : '');
    } else {
      mfSlot = 'f_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      mfName.value = '';
      mfColor = nextFreeColor();
      mfDir = '';
      mfTitle.textContent = '새 메모 폴더 추가';
      mfSave.textContent = '추가';
      if(mfDel) mfDel.hidden = true;
      setMfNote('');
    }
    mfPath.value = mfDir || '';
    paintPalette();
    mfModal.hidden = false;
    setTimeout(function(){ try{ mfName.focus(); mfName.select(); }catch(e){} }, 30);
  }
  function closeFolderModal(){
    if(mfModal) mfModal.hidden = true;
    /* 추가를 취소했는데 [폴더 고르기]로 PC에 슬롯이 잡혔다면 그 연결만 되돌립니다 */
    if(!mfEditKey && mfPickedNow && mfSlot){
      if(bridge.ok) post('/memo/dir', { slot: mfSlot, dir: '' }).catch(function(){});
      forgetDir(mfSlot);
    }
    mfEditKey = null; mfPickedNow = false;
  }
  function saveFolderModal(){
    var name = String(mfName.value || '').trim().slice(0, 14);
    if(!name){ setMfNote('1. 탭 이름을 먼저 적어 주세요.'); try{ mfName.focus(); }catch(e){} return; }
    for(var i = 0; i < folders.length; i++){
      if(folders[i].key !== mfSlot && norm2(folders[i].name) === norm2(name)){
        setMfNote('같은 이름의 폴더가 이미 있습니다 — 다른 이름을 써 주세요.');
        try{ mfName.focus(); }catch(e){}
        return;
      }
    }
    if(mfEditKey){
      var f = folderOf(mfEditKey);
      if(!f){ closeFolderModal(); return; }
      f.name = name;
      f.color = mfColor;
      if(mfDir) setDir(f.key, mfDir);
      saveFolders(); persist();
      mfModal.hidden = true; mfEditKey = null;
      renderTabs(); paintFolder(); renderList(); updateMeta(find(cur));
      say('폴더 이름·색을 바꿨습니다 · ' + name);
      return;
    }
    if(folders.length >= MAX_FOLDERS + 2){ setMfNote('폴더는 최대 ' + MAX_FOLDERS + '개까지 만들 수 있습니다.'); return; }
    folders.push({ key: mfSlot, name: name, color: mfColor, fixed: false });
    if(mfDir) setDir(mfSlot, mfDir);
    saveFolders();
    tab = mfSlot;
    try{ localStorage.setItem(TAB_KEY, tab); }catch(e){}
    persist();
    mfModal.hidden = true; mfEditKey = null; mfPickedNow = false;
    qEl.value = ''; showHint(''); closeHl();
    ensureCurInTab();
    fill();
    say('폴더 추가됨 · ' + name + (dirs[mfSlot] ? ' (PC 폴더 연결됨)' : ' (PC 폴더는 나중에 연결할 수 있습니다)'));
    if(bridge.ok && dirs[mfSlot]) pull(true);
  }
  function pickFolderForModal(){
    if(!mfSlot) return;
    if(!bridge.ok){ setMfNote('PC 위젯(똑똑수첩.bat)이 켜져 있어야 폴더를 연결할 수 있습니다. 지금은 이 브라우저에만 저장됩니다.'); return; }
    if(mfPick) mfPick.disabled = true;
    memoFetch('/memo/pick-dir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slot: mfSlot }) }, 120000)
      .then(function(d){
        if(mfPick) mfPick.disabled = false;
        if(d && d.ok && d.dir){
          mfDir = d.dir; mfPickedNow = true;
          setDir(mfSlot, mfDir);
          if(mfPath) mfPath.value = mfDir;
          if(d.dirs) applyDirs(d);
          setMfNote('이 PC 폴더에 .txt로 저장됩니다 — ' + mfDir);
        } else {
          setMfNote('폴더 고르기를 취소했습니다. 나중에 폴더 바의 [폴더 지정]으로 연결할 수 있습니다.');
        }
      })
      .catch(function(){
        if(mfPick) mfPick.disabled = false;
        setMfNote('폴더를 고르지 못했습니다 — PC 위젯 연결을 확인해 주세요.');
      });
  }
  /* 폴더 삭제 — 탭과 PC 폴더 연결만 끊고, PC 폴더의 .txt 파일은 지우지 않습니다 */
  function deleteFolder(key){
    var f = folderOf(key);
    if(!f){ return; }
    if(f.fixed){ say('기본 똑똑수첩 폴더는 삭제할 수 없습니다 (이름·색은 바꿀 수 있습니다)'); return; }
    var cnt = 0;
    for(var i = 0; i < notes.length; i++){ if(rawSlot(notes[i]) === key) cnt++; }
    var items = ['탭과 PC 폴더 연결만 끊고, PC 폴더의 실제 .txt 파일은 지우지 않습니다.'];
    if(cnt) items.push('이 폴더의 메모 ' + cnt + '개는 목록에서 사라집니다(이 기기에는 남겨 둡니다).');
    /* v146 — 브라우저 confirm 대신 앱 안 확인 창 */
    ask({
      title: '폴더 삭제',
      msg: '「' + f.name + '」 폴더를 삭제할까요?',
      items: items,
      ok: '삭제', danger: true
    }).then(function(yes){
      if(!yes) return;
      folders = folders.filter(function(x){ return x.key !== key; });
      forgetDir(key);
      if(tab === key) tab = 'all';
      if(!folderOf(tab) && tab !== 'all') tab = 'all';
      if(!find(cur) || !slotOk(find(cur))){ var live = liveNotes(); cur = live.length ? live[0].id : ''; }
      saveFolders();
      try{ localStorage.setItem(TAB_KEY, tab); }catch(e){}
      persist();
      if(bridge.ok) post('/memo/dir', { slot: key, dir: '' }).catch(function(){});
      if(mfEditKey === key){ mfModal.hidden = true; mfEditKey = null; }
      qEl.value = ''; showHint('');
      if(tab === 'all'){ pendingSlot = ''; }
      else { ensureCurInTab(); }
      fill();
      say('폴더 삭제됨 · PC의 .txt 파일은 그대로입니다');
    });
  }

  if(mfPal) mfPal.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.mf-col') : null;
    if(!b) return;
    mfColor = b.getAttribute('data-color') || mfColor;
    paintPalette();
  });
  if(mfPick) mfPick.addEventListener('click', pickFolderForModal);
  if(mfSave) mfSave.addEventListener('click', saveFolderModal);
  if(mfDel) mfDel.addEventListener('click', function(){ if(mfEditKey) deleteFolder(mfEditKey); });
  var mfCancelBtn = document.getElementById('mfCancel');
  if(mfCancelBtn) mfCancelBtn.addEventListener('click', closeFolderModal);
  var mfCloseBtn = document.getElementById('mfClose');
  if(mfCloseBtn) mfCloseBtn.addEventListener('click', closeFolderModal);
  if(mfModal) mfModal.addEventListener('click', function(e){ if(e.target === mfModal) closeFolderModal(); });
  if(mfName) mfName.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); saveFolderModal(); }
  });
  if(editBtn) editBtn.addEventListener('click', function(){
    if(tab === 'all'){ say('아래 폴더 탭을 고른 뒤 이름·색을 바꿀 수 있습니다'); return; }
    openFolderModal(tab);
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && mfModal && !mfModal.hidden) closeFolderModal();
  });

  /* 탭을 열 때 연결 상태를 한 번 확인합니다 */
  var tabBtn = document.querySelector('.tab[data-tab="memo"]');
  if(tabBtn) tabBtn.addEventListener('click', function(){
    if(!bridge.ok){ connTries = 0; connSlow = 0; setTimeout(connect, 60); }
  });

  /* v126 — 홈 카드에서 이 메모를 바로 엽니다(전체 폴더에서) */
  window.__memoJump = function(id, fresh){
    setTab('all', true);
    if(fresh){
      if(qEl && qEl.value){ qEl.value = ''; showHint(''); }
      document.getElementById('memoNew').click();
      return;
    }
    if(id && find(id)) pick(id);
  };

  /* v2241 — 슬림바(한 줄 바)의 [📝 메모] 인라인 패널이 부르는 문.
     · list(n)  : 최근 메모 n개(고정·최신순) — 빠른 목록
     · add(text): 똑똑수첩 폴더(default)에 바로 저장 — 첫 줄은 제목, 나머지는 본문
     · 저장값·폴더 규칙·목록·PC 파일 저장은 이 화면 그대로입니다(같은 persist). */
  window.__memoQuick = {
    list: function(n){
      n = n || 6;
      var list = notes.filter(function(x){
        return slotOk(x) && (String(x.title || '').trim() || String(x.body || '').trim() || noteImgs(x).length);
      });
      list.sort(function(a, b){ return (+b.updated || 0) - (+a.updated || 0); });
      return list.slice(0, n).map(function(x){
        return { id:x.id, title:String(x.title || ''), body:String(x.body || ''),
                 updated:+x.updated || 0, pin:!!x.pin, slot:rawSlot(x) };
      });
    },
    add: function(text){
      var t = String(text == null ? '' : text).replace(/\r/g, '').trim();
      if(!t) return null;
      var lines = t.split('\n');
      var title = String(lines[0] || '').trim().slice(0, 80);
      var body = lines.slice(1).join('\n').trim();
      var nn = newNote('default');
      nn.title = title;
      nn.body = body;
      nn.savedTitle = title;
      nn.updated = Date.now();
      notes.unshift(nn);
      persist();
      try{ renderList(); }catch(e){}
      return { id: nn.id, title: title };
    }
  };

  try{ if(localStorage.getItem(FOLD_KEY) === '1') setFold(true, false); }catch(e){}

  loadFolders();
  load();
  ensureCurInTab();
  fill();
  if(page.classList.contains('on')) setTimeout(connect, 80);
})();
