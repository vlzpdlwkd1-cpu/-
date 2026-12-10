/* S급직장인 · 화면 동작
   제작 · 상록센터 백승규 */
(function () {
  'use strict';

  var SC = window.SC;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var state = {
    rules: SC.loadRules(),
    simTimer: 0,
    fs: { dir: null, items: [] }
  };

  var FSLOG = 'sclass.fslog.v1';
  var CMD_LINE = 'powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\\Downloads\\S급직장인_바탕화면정리.ps1"';

  var SVG = function (inner) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  };

  var ICONS = {
    doc: SVG('<path d="M14 3H7.5A1.5 1.5 0 0 0 6 4.5v15A1.5 1.5 0 0 0 7.5 21h9a1.5 1.5 0 0 0 1.5-1.5V7z"/><path d="M14 3v4h4"/><path d="M9.2 12.6h5.6M9.2 16.2h3.6"/>'),
    sheet: SVG('<rect x="3.6" y="4.6" width="16.8" height="14.8" rx="1.6"/><path d="M3.6 9.4h16.8M3.6 14.2h16.8M9.2 9.4v10M14.8 9.4v10"/>'),
    slide: SVG('<rect x="3.2" y="4.4" width="17.6" height="12" rx="1.6"/><path d="M12 16.4v3.4M8.8 19.8h6.4"/><path d="M10.4 8.9l4.2 2.1-4.2 2.1z"/>'),
    media: SVG('<rect x="3.2" y="5" width="17.6" height="14" rx="1.8"/><circle cx="8.4" cy="10.1" r="1.5"/><path d="M4.2 16.6l4.5-4.2 3 2.9 2.6-2.4 5.5 5"/>'),
    pack: SVG('<path d="M12 3.2 20.4 7v10L12 20.8 3.6 17V7z"/><path d="M3.8 7.1 12 11l8.2-3.9M12 11v9.6"/>'),
    link: SVG('<path d="M10.2 13.8a3.7 3.7 0 0 0 5.2 0l2.5-2.5a3.7 3.7 0 0 0-5.2-5.2l-1.1 1.1"/><path d="M13.8 10.2a3.7 3.7 0 0 0-5.2 0l-2.5 2.5a3.7 3.7 0 0 0 5.2 5.2l1.1-1.1"/>')
  };

  var SHORT = {
    doc: '문서',
    sheet: '엑셀',
    slide: '발표·PDF',
    media: '이미지',
    pack: '압축·설치',
    link: '바로가기'
  };

  /* ---------------- 공통 ---------------- */
  var toastTimer = 0;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  var savedTimer = 0;
  function savedFlash() {
    var el = $('#saved');
    if (!el) return;
    el.classList.add('on');
    clearTimeout(savedTimer);
    savedTimer = setTimeout(function () { el.classList.remove('on'); }, 1400);
  }

  function persist() {
    SC.saveRules(state.rules);
    savedFlash();
    renderSummary();
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? okMsg : '복사하지 못했습니다. .ps1 파일로 받아 주세요.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else {
      fallback();
    }
  }

  function download(name, text) {
    try {
      var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 1500);
      toast(name + ' 내려받았습니다');
    } catch (e) {
      toast('파일을 만들지 못했습니다. 정리 실행 복사를 이용해 주세요.');
    }
  }

  /* ---------------- 분류 칩 ---------------- */
  function catChip(key) {
    var c = state.rules.cats[key];
    return '' +
      '<button type="button" class="cc' + (c.on ? ' on' : '') + '" data-key="' + key + '" aria-pressed="' + (c.on ? 'true' : 'false') + '">' +
        '<span class="ci" aria-hidden="true">' + ICONS[key] + '</span>' +
        '<span class="ct"><b>' + esc(SHORT[key]) + '</b><small>' + (c.on ? esc(c.folder) : '꺼짐') + '</small></span>' +
      '</button>';
  }

  function renderCats() {
    $('#cats').innerHTML = SC.ORDER.map(catChip).join('');
  }

  function renderOld() {
    var r = state.rules;
    var chip = $('#oldchip');
    chip.classList.toggle('on', r.oldOn);
    chip.setAttribute('aria-pressed', r.oldOn ? 'true' : 'false');
    chip.querySelector('small').textContent = r.oldOn ? r.oldFolder : '꺼짐';
    var sel = $('#days');
    sel.value = String(r.staleDays);
    sel.disabled = !r.oldOn;
  }

  function renderExclude() {
    var box = $('#exchips');
    if (!state.rules.exclude.length) {
      box.innerHTML = '<span class="exchip empty">없음 · 모든 파일이 규칙대로</span>';
      return;
    }
    box.innerHTML = state.rules.exclude.map(function (kw) {
      return '<span class="exchip">' + esc(kw) +
        '<button type="button" data-kw="' + esc(kw) + '" aria-label="' + esc(kw) + ' 빼기">×</button></span>';
    }).join('');
  }

  function renderFolders() {
    var rows = SC.ORDER.map(function (k) {
      return '<label class="frow"><span>' + esc(SHORT[k]) + '</span>' +
        '<input data-key="' + k + '" value="' + esc(state.rules.cats[k].folder) + '" maxlength="60" aria-label="' + esc(SHORT[k]) + ' 폴더 이름"></label>';
    });
    rows.push('<label class="frow"><span>묵은 파일</span>' +
      '<input data-key="old" value="' + esc(state.rules.oldFolder) + '" maxlength="60" aria-label="묵은 파일 폴더 이름"></label>');
    $('#folders').innerHTML = rows.join('');
  }

  function renderSummary() {
    var r = state.rules;
    var n = SC.ORDER.filter(function (k) { return r.cats[k].on; }).length;
    var txt = n + '개 형식';
    if (r.oldOn) txt += ' · 묵은 파일 ' + r.staleDays + '일';
    if (r.exclude.length) txt += ' · 보호 ' + r.exclude.length;
    $('#rule-summary').textContent = txt;
    var m = $('#st-mode');
    if (m) m.textContent = r.autoConfirm ? '자동 정리' : '확인 후 정리';
    var f = $('#st-format');
    if (f) f.textContent = n + '개 형식';
  }

  var LASTKEY = 'sclass.lastcopy.v1';

  function stampCopy() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    var s = p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    try { localStorage.setItem(LASTKEY, s); } catch (e) {}
    if ($('#st-last')) $('#st-last').textContent = s;
  }

  function renderMain() {
    var on = !!state.rules.autoConfirm;
    $('#autoConfirm').checked = on;
    $('#autohint').textContent = on
      ? '켜짐 · 목록 보여 준 뒤 바로 이동'
      : '꺼짐 · 목록 먼저 보고 Y 입력';
  }

  /* ---------------- 바인딩 ---------------- */
  function bindRules() {
    $('#cats').addEventListener('click', function (ev) {
      var chip = ev.target.closest('.cc[data-key]');
      if (!chip) return;
      var key = chip.dataset.key;
      var c = state.rules.cats[key];
      c.on = !c.on;
      chip.classList.toggle('on', c.on);
      chip.setAttribute('aria-pressed', c.on ? 'true' : 'false');
      chip.querySelector('small').textContent = c.on ? c.folder : '꺼짐';
      persist();
      renderSim();
    });

    $('#oldchip').addEventListener('click', function () {
      state.rules.oldOn = !state.rules.oldOn;
      renderOld();
      persist();
      renderSim();
    });

    $('#days').addEventListener('change', function (ev) {
      state.rules.staleDays = parseInt(ev.target.value, 10);
      persist();
      renderSim();
    });

    $('#exinput').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        addKeyword(true);
      }
    });
    $('#exinput').addEventListener('blur', function () { addKeyword(false); });

    $('#exchips').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-kw]');
      if (!b) return;
      var kw = b.dataset.kw;
      state.rules.exclude = state.rules.exclude.filter(function (x) { return x !== kw; });
      renderExclude();
      persist();
      renderSim();
    });

    $('#folders').addEventListener('change', function (ev) {
      var i = ev.target;
      if (!i.dataset || !i.dataset.key) return;
      var key = i.dataset.key;
      var fb = key === 'old' ? SC.DEFAULT.oldFolder : SC.DEFAULT.cats[key].folder;
      var v = SC.safeFolder(i.value, fb);
      i.value = v;
      if (key === 'old') state.rules.oldFolder = v;
      else state.rules.cats[key].folder = v;
      persist();
      renderCats();
      renderOld();
      renderSim();
    });

    $('#autoConfirm').addEventListener('change', function (ev) {
      state.rules.autoConfirm = ev.target.checked;
      renderMain();
      persist();
      toast(ev.target.checked
        ? '확인 없이 바로 정리 — 되돌리기로 언제든 원위치'
        : '이제 목록을 확인하고 Y 를 눌러야 옮깁니다');
    });

    $('#btn-reset').addEventListener('click', function () {
      if (!window.confirm('폴더 이름과 보호 키워드를 기본값으로 되돌릴까요?')) return;
      state.rules = SC.resetRules();
      renderAll();
      toast('기본값으로 되돌렸습니다');
    });
  }

  function addKeyword(fromKey) {
    var input = $('#exinput');
    var v = input.value.trim();
    if (!v) return;
    if (state.rules.exclude.some(function (k) { return k.toLowerCase() === v.toLowerCase(); })) {
      input.value = '';
      if (fromKey) toast('이미 들어 있는 키워드입니다');
      return;
    }
    if (state.rules.exclude.length >= 30) {
      toast('키워드는 30개까지 넣을 수 있습니다');
      return;
    }
    state.rules.exclude.push(v.slice(0, 40));
    input.value = '';
    renderExclude();
    persist();
    renderSim();
  }

  /* ---------------- 미리보기 ---------------- */
  function renderSim() {
    var box = $('#simout');
    if (!box) return;
    var text = $('#simtext').value;
    var p = SC.plan(text, state.rules);
    var out = [];

    out.push('<div class="sum">' +
      '<div class="kpi blue"><b>' + p.moveCount + '</b><small>옮길 파일</small></div>' +
      '<div class="kpi"><b>' + p.keep.length + '</b><small>그대로 두기</small></div>' +
      '<div class="kpi"><b>' + p.groups.length + '</b><small>폴더</small></div>' +
      '</div>');

    if (!p.total) {
      out.push('<p class="empty">파일명을 넣으면 결과가 나옵니다.</p>');
      box.innerHTML = out.join('');
      return;
    }

    if (!p.groups.length) {
      out.push('<p class="empty">옮길 파일이 없습니다. 지금 규칙으로는 바탕화면 그대로입니다.</p>');
    }

    p.groups.forEach(function (g) {
      var list = g.files.slice(0, 6).map(function (f) {
        return '<li>' + esc(f.name) + (f.old && f.ago !== null ? ' <code>' + f.ago + '일</code>' : '') + '</li>';
      }).join('');
      if (g.files.length > 6) list += '<li><code>... 외 ' + (g.files.length - 6) + '개</code></li>';
      out.push('<div class="group">' +
        '<div class="group-head"><span>' + esc(g.folder) + '</span><em>' + g.files.length + '개</em></div>' +
        '<ul>' + list + '</ul></div>');
    });

    if (p.keep.length) {
      var keepList = p.keep.slice(0, 5).map(function (k) {
        return '<li>' + esc(k.name) + ' <code>' + esc(k.reason) + (k.detail ? ' · ' + esc(k.detail) : '') + '</code></li>';
      }).join('');
      if (p.keep.length > 5) keepList += '<li><code>... 외 ' + (p.keep.length - 5) + '개</code></li>';
      out.push('<div class="group hold">' +
        '<div class="group-head"><span>그대로 두는 파일</span><em>' + p.keep.length + '개</em></div>' +
        '<ul>' + keepList + '</ul></div>');
    }

    out.push('<p class="mini">계산 결과일 뿐입니다. 바탕화면은 아직 아무것도 바뀌지 않았습니다.</p>');
    box.innerHTML = out.join('');
  }

  /* ---------------- 실행 ---------------- */
  function bindRun() {
    $('#btn-copy-org').addEventListener('click', function () {
      var rule = state.rules;
      var msg = rule.autoConfirm
        ? '정리 스크립트 복사 완료 · 붙여넣고 Enter 하면 목록 확인 후 바로 정리합니다'
        : '정리 스크립트 복사 완료 · 붙여넣고 Y 를 눌러야 옮깁니다';
      copyText(SC.buildOrganizeScript(rule), msg);
      stampCopy();
    });

    $('#btn-copy-undo').addEventListener('click', function () {
      copyText(SC.buildRestoreScript(), '되돌리기 복사 완료 · 붙여넣고 Y 를 누르면 원래 자리로 돌아갑니다');
      stampCopy();
    });

    $('#btn-dl-org').addEventListener('click', function () {
      download('S급직장인_바탕화면정리.ps1', SC.psToFileText(SC.buildOrganizeScript(state.rules)));
    });

    $('#btn-dl-undo').addEventListener('click', function () {
      download('S급직장인_되돌리기.ps1', SC.psToFileText(SC.buildRestoreScript()));
    });

    $('#btn-copy-line').addEventListener('click', function () {
      copyText(CMD_LINE, '한 줄 명령 복사 완료 · .ps1 파일을 Downloads 에 받아 두고 실행하세요');
    });
  }

  /* ---------------- 04 폴더 정리 ---------------- */
  function fsSupported() {
    return typeof window.showDirectoryPicker === 'function' && window.isSecureContext;
  }

  function fsMsg(html, kind) {
    var cls = kind === 'ok' ? 'notice green' : kind === 'warn' ? 'notice' : 'notice blue';
    $('#fs-msg').innerHTML = html ? '<div class="' + cls + '">' + html + '</div>' : '';
  }

  function fsLogLoad() {
    try {
      var raw = localStorage.getItem(FSLOG);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function fsLogSave(list) {
    try { localStorage.setItem(FSLOG, JSON.stringify(list)); } catch (e) {}
  }

  async function fsFreeName(dirHandle, name) {
    var dot = name.lastIndexOf('.');
    var base = dot > 0 ? name.slice(0, dot) : name;
    var ext = dot > 0 ? name.slice(dot) : '';
    var cand = name;
    var i = 1;
    while (i < 1000) {
      var exists = true;
      try {
        await dirHandle.getFileHandle(cand);
      } catch (e) {
        exists = false;
      }
      if (!exists) return cand;
      cand = base + ' (' + i + ')' + ext;
      i++;
    }
    return null;
  }

  async function fsPick() {
    if (!fsSupported()) {
      fsMsg('이 브라우저에서는 폴더를 직접 열 수 없습니다. <b>Edge 또는 Chrome 최신 버전</b>에서 열어 주세요.', 'warn');
      return;
    }
    var dir;
    try {
      dir = await window.showDirectoryPicker({ mode: 'readwrite' });
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      fsMsg('폴더를 열지 못했습니다. (' + esc(e && e.message ? e.message : String(e)) + ')', 'warn');
      return;
    }
    state.fs.dir = dir;
    await fsScan();
  }

  async function fsScan() {
    var dir = state.fs.dir;
    if (!dir) return;
    var items = [];
    fsMsg('폴더를 읽는 중입니다…');
    try {
      for await (var entry of dir.values()) {
        if (entry.kind !== 'file') continue;
        if (entry.name.indexOf('_정리함') === 0) continue;
        var size = 0;
        var ageDays = null;
        try {
          var f = await entry.getFile();
          size = f.size;
          ageDays = (Date.now() - f.lastModified) / 86400000;
        } catch (e) {}
        var hit = SC.classify(entry.name, state.rules, ageDays);
        items.push({ name: entry.name, size: size, hit: hit, handle: entry, check: !!hit.key });
      }
    } catch (e) {
      fsMsg('폴더를 읽지 못했습니다. (' + esc(e && e.message ? e.message : String(e)) + ')', 'warn');
      return;
    }
    items.sort(function (a, b) {
      if (!!a.hit.key !== !!b.hit.key) return a.hit.key ? -1 : 1;
      return a.name.localeCompare(b.name, 'ko');
    });
    state.fs.items = items;
    fsMsg('');
    renderFs();
  }

  function renderFs() {
    var items = state.fs.items;
    var list = $('#fs-list');
    if (!state.fs.dir) {
      list.innerHTML = '';
      $('#fs-run').disabled = true;
      if ($('#fs-empty')) $('#fs-empty').style.display = '';
      return;
    }
    if ($('#fs-empty')) $('#fs-empty').style.display = 'none';
    if (!items.length) {
      list.innerHTML = '<p class="empty">이 폴더에는 정리할 파일이 없습니다.</p>';
      $('#fs-run').disabled = true;
      return;
    }
    var move = items.filter(function (i) { return i.check; }).length;
    var head = '<p class="mini"><b>' + esc(state.fs.dir.name) + '</b> · 파일 ' + items.length +
      '개 · 옮길 파일 <b>' + move + '</b>개</p>';
    var rows = items.map(function (it, idx) {
      var keep = !it.hit.key;
      var to = keep ? (SC.REASON_TEXT[it.hit.reason] || '그대로') : '→ ' + it.hit.folder;
      return '<div class="fsrow' + (keep ? ' keep' : '') + '">' +
        '<input type="checkbox" data-idx="' + idx + '"' + (it.check ? ' checked' : '') + (keep ? ' disabled' : '') + ' aria-label="' + esc(it.name) + '">' +
        '<span class="nm">' + esc(it.name) + '</span>' +
        '<span class="to">' + esc(to) + '</span>' +
        '</div>';
    }).join('');
    list.innerHTML = head + '<div class="fslist">' + rows + '</div>';
    $('#fs-run').disabled = move === 0;
  }

  async function fsRun() {
    var picks = state.fs.items.filter(function (i) { return i.check && i.hit.key; });
    if (!picks.length) return;
    if (!window.confirm(picks.length + '개 파일을 _정리함 폴더로 옮깁니다. 계속할까요?')) return;

    var dir = state.fs.dir;
    var box;
    try {
      box = await dir.getDirectoryHandle('_정리함', { create: true });
    } catch (e) {
      fsMsg('_정리함 폴더를 만들지 못했습니다. (' + esc(e && e.message ? e.message : String(e)) + ')', 'warn');
      return;
    }

    var ok = 0;
    var fail = [];
    var log = fsLogLoad();

    for (var i = 0; i < picks.length; i++) {
      var it = picks[i];
      try {
        var dest = await box.getDirectoryHandle(it.hit.folder, { create: true });
        var name = await fsFreeName(dest, it.name);
        if (!name) throw new Error('이름을 만들 수 없음');
        var srcFile = await it.handle.getFile();
        var dstHandle = await dest.getFileHandle(name, { create: true });
        var w = await dstHandle.createWritable();
        await w.write(srcFile);
        await w.close();
        var back = await dstHandle.getFile();
        if (back.size !== srcFile.size) throw new Error('복사 크기 확인 실패');
        await dir.removeEntry(it.name);
        log.push({
          root: dir.name,
          folder: it.hit.folder,
          name: it.name,
          saved: name,
          size: srcFile.size,
          time: Date.now()
        });
        ok++;
      } catch (e) {
        fail.push(it.name + ' — ' + (e && e.message ? e.message : String(e)));
        break;
      }
    }

    fsLogSave(log);
    await fsScan();
    if (fail.length) {
      fsMsg(ok + '개를 옮겼습니다. 멈춘 파일: ' + esc(fail.join(' / ')), 'warn');
    } else {
      fsMsg(ok + '개를 _정리함 폴더로 옮겼습니다. (삭제 없음 · 복사 확인 후 원본 정리)', 'ok');
    }
  }

  async function fsUndo() {
    var log = fsLogLoad();
    if (!log.length) {
      fsMsg('되돌릴 내역이 없습니다.', 'warn');
      return;
    }
    if (!fsSupported()) {
      fsMsg('이 브라우저에서는 폴더를 직접 열 수 없습니다.', 'warn');
      return;
    }
    var dir;
    try {
      dir = await window.showDirectoryPicker({ mode: 'readwrite' });
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      fsMsg('폴더를 열지 못했습니다. (' + esc(e && e.message ? e.message : String(e)) + ')', 'warn');
      return;
    }
    var mine = log.filter(function (r) { return r.root === dir.name; });
    if (!mine.length) {
      fsMsg('이 폴더(<b>' + esc(dir.name) + '</b>)에 대한 되돌릴 기록이 없습니다. 정리했던 폴더를 골라 주세요.', 'warn');
      return;
    }
    var box;
    try {
      box = await dir.getDirectoryHandle('_정리함');
    } catch (e) {
      fsMsg('_정리함 폴더를 찾지 못했습니다.', 'warn');
      return;
    }
    if (!window.confirm(mine.length + '개 파일을 원래 자리로 되돌립니다. 계속할까요?')) return;

    var ok = 0;
    var fail = [];
    var done = [];
    for (var i = mine.length - 1; i >= 0; i--) {
      var r = mine[i];
      try {
        var d = await box.getDirectoryHandle(r.folder);
        var fh = await d.getFileHandle(r.saved);
        var f = await fh.getFile();
        var backName = await fsFreeName(dir, r.name);
        if (!backName) throw new Error('이름을 만들 수 없음');
        var out = await dir.getFileHandle(backName, { create: true });
        var w = await out.createWritable();
        await w.write(f);
        await w.close();
        var chk = await out.getFile();
        if (chk.size !== f.size) throw new Error('복사 크기 확인 실패');
        await d.removeEntry(r.saved);
        done.push(r);
        ok++;
      } catch (e) {
        fail.push(r.name + ' — ' + (e && e.message ? e.message : String(e)));
        break;
      }
    }

    var remain = log.filter(function (r) {
      return mine.indexOf(r) < 0 || done.indexOf(r) < 0;
    });
    fsLogSave(remain);
    await fsScan();
    if (fail.length) {
      fsMsg(ok + '개를 되돌렸습니다. 멈춘 파일: ' + esc(fail.join(' / ')), 'warn');
    } else {
      fsMsg(ok + '개를 원래 자리로 되돌렸습니다.', 'ok');
    }
  }

  /* ---------------- 시작 ---------------- */
  function renderAll() {
    renderCats();
    renderOld();
    renderExclude();
    renderFolders();
    renderMain();
    renderSummary();
    renderSim();
  }

  function init() {
    renderAll();

    var saved = '';
    try { saved = localStorage.getItem('sclass.simtext.v1') || ''; } catch (e) {}
    $('#simtext').value = saved || SC.SAMPLE.join('\n');
    renderSim();

    bindRules();
    bindRun();

    $('#simtext').addEventListener('input', function () {
      clearTimeout(state.simTimer);
      state.simTimer = setTimeout(function () {
        renderSim();
        try { localStorage.setItem('sclass.simtext.v1', $('#simtext').value); } catch (e) {}
      }, 150);
    });

    $('#btn-sample').addEventListener('click', function () {
      $('#simtext').value = SC.SAMPLE.join('\n');
      renderSim();
      toast('샘플 15개를 넣었습니다');
    });

    $('#btn-clear').addEventListener('click', function () {
      $('#simtext').value = '';
      renderSim();
      $('#simtext').focus();
    });

    $('#adv').addEventListener('toggle', function () {
      var open = $('#adv').open;
      document.body.classList.toggle('adv-open', open);
      if (open) renderSim();
    });

    // 하단 '고급 도구 접기' — 펼침이 길어져도 바로 닫을 수 있게
    $('#btn-adv-close').addEventListener('click', function () {
      var adv = $('#adv');
      adv.open = false;
      document.body.classList.remove('adv-open');

      var reduce = false;
      try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

      var target = document.getElementById('main-card') || adv;
      var top = 0;
      try {
        var r = target.getBoundingClientRect();
        top = Math.max(0, r.top + (window.pageYOffset || 0) - 12);
      } catch (e) {}

      try {
        window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
      } catch (e) {
        window.scrollTo(0, top);
      }

      // 키보드로도 바로 다시 펼칠 수 있게 요약줄로 초점을 돌린다
      var sum = adv.querySelector('summary');
      if (sum) {
        try { sum.focus({ preventScroll: true }); } catch (e) { try { sum.focus(); } catch (e2) {} }
      }
    });

    try {
      var last = localStorage.getItem(LASTKEY);
      if (last && $('#st-last')) $('#st-last').textContent = last;
    } catch (e) {}

    $('#btn-refresh').addEventListener('click', function () {
      location.reload();
    });

    $('#fs-pick').addEventListener('click', fsPick);
    $('#fs-run').addEventListener('click', fsRun);
    $('#fs-undo').addEventListener('click', fsUndo);
    $('#fs-list').addEventListener('change', function (ev) {
      var idx = ev.target.dataset && ev.target.dataset.idx;
      if (idx === undefined) return;
      var it = state.fs.items[parseInt(idx, 10)];
      if (!it) return;
      it.check = ev.target.checked;
      renderFs();
    });

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
