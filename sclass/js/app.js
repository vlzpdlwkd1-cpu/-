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

  /* ---------------- 공통 ---------------- */
  var toastTimer = 0;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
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
    renderRun();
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
      toast(ok ? okMsg : '복사하지 못했습니다. 파일로 받아 주세요.');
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
      toast('파일을 만들지 못했습니다. 스크립트 복사를 이용해 주세요.');
    }
  }

  /* ---------------- 01 규칙 ---------------- */
  function catRow(key) {
    var c = state.rules.cats[key];
    var note = key === 'link' ? ' · 기본은 꺼 둠' : '';
    return '' +
      '<div class="cat' + (c.on ? ' on' : '') + '" data-key="' + key + '">' +
        '<div class="cat-top">' +
          '<input type="checkbox" class="switch" data-act="toggle" ' + (c.on ? 'checked' : '') + ' aria-label="' + esc(c.label) + ' 분류 사용">' +
          '<div class="cat-title">' +
            '<div class="cat-name"><b>' + esc(c.label) + '</b><small>' + esc(c.hint) + note + '</small></div>' +
            '<div class="chips">' + c.exts.map(function (e) { return '<span class="chip">' + esc(e) + '</span>'; }).join('') + '</div>' +
          '</div>' +
          '<input class="folder-in" data-act="folder" value="' + esc(c.folder) + '" aria-label="' + esc(c.label) + ' 폴더 이름" maxlength="60">' +
        '</div>' +
      '</div>';
  }

  function renderCats() {
    $('#cats').innerHTML = SC.ORDER.map(catRow).join('');
  }

  function renderOld() {
    $('#oldOn').checked = state.rules.oldOn;
    $('#oldFolder').value = state.rules.oldFolder;
    $$('#days button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(parseInt(b.dataset.d, 10) === state.rules.staleDays));
    });
    $('#oldFolder').disabled = !state.rules.oldOn;
    $$('#days button').forEach(function (b) { b.disabled = !state.rules.oldOn; });
    var card = $('#oldOn').closest('.card');
    card.style.opacity = state.rules.oldOn ? '1' : '0.72';
  }

  function renderExclude() {
    var box = $('#exchips');
    if (!state.rules.exclude.length) {
      box.innerHTML = '<span class="chip ex" style="color:#94a3b8;">없음 · 모든 파일이 규칙을 따릅니다</span>';
      return;
    }
    box.innerHTML = state.rules.exclude.map(function (kw) {
      return '<span class="chip ex">' + esc(kw) + '<button type="button" data-kw="' + esc(kw) + '" aria-label="' + esc(kw) + ' 제거">×</button></span>';
    }).join('');
  }

  function bindRules() {
    $('#cats').addEventListener('change', function (ev) {
      var row = ev.target.closest('.cat');
      if (!row) return;
      var key = row.dataset.key;
      if (ev.target.dataset.act === 'toggle') {
        state.rules.cats[key].on = ev.target.checked;
        row.classList.toggle('on', ev.target.checked);
        persist();
      } else if (ev.target.dataset.act === 'folder') {
        var v = SC.safeFolder(ev.target.value, SC.DEFAULT.cats[key].folder);
        state.rules.cats[key].folder = v;
        ev.target.value = v;
        persist();
      }
    });

    $('#cats').addEventListener('input', function (ev) {
      if (ev.target.dataset.act !== 'folder') return;
      var row = ev.target.closest('.cat');
      if (!row) return;
      state.rules.cats[row.dataset.key].folder = ev.target.value;
    });

    $('#cats').addEventListener('blur', function (ev) {
      if (ev.target.dataset && ev.target.dataset.act === 'folder') {
        var row = ev.target.closest('.cat');
        var v = SC.safeFolder(ev.target.value, SC.DEFAULT.cats[row.dataset.key].folder);
        state.rules.cats[row.dataset.key].folder = v;
        ev.target.value = v;
        persist();
      }
    }, true);

    $('#oldOn').addEventListener('change', function (ev) {
      state.rules.oldOn = ev.target.checked;
      renderOld();
      persist();
    });

    $('#oldFolder').addEventListener('change', function (ev) {
      var v = SC.safeFolder(ev.target.value, SC.DEFAULT.oldFolder);
      state.rules.oldFolder = v;
      ev.target.value = v;
      persist();
    });

    $('#days').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-d]');
      if (!b || !state.rules.oldOn) return;
      state.rules.staleDays = parseInt(b.dataset.d, 10);
      renderOld();
      persist();
      renderSim();
    });

    $('#exadd').addEventListener('click', addKeyword);
    $('#exinput').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        addKeyword();
      }
    });

    $('#exchips').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-kw]');
      if (!b) return;
      var kw = b.dataset.kw;
      state.rules.exclude = state.rules.exclude.filter(function (x) { return x !== kw; });
      renderExclude();
      persist();
    });

    $('#btn-reset').addEventListener('click', function () {
      if (!window.confirm('폴더 이름과 제외 키워드를 기본값으로 되돌릴까요?')) return;
      state.rules = SC.resetRules();
      renderAll();
      toast('기본값으로 되돌렸습니다');
    });
  }

  function addKeyword() {
    var input = $('#exinput');
    var v = input.value.trim();
    if (!v) return;
    if (state.rules.exclude.some(function (k) { return k.toLowerCase() === v.toLowerCase(); })) {
      toast('이미 들어 있는 키워드입니다');
      input.value = '';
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
  }

  /* ---------------- 02 미리보기 ---------------- */
  function renderSim() {
    var text = $('#simtext').value;
    var p = SC.plan(text, state.rules);
    var out = [];

    out.push('<div class="sum">' +
      '<div class="kpi blue"><b>' + p.moveCount + '</b><small>옮길 파일</small></div>' +
      '<div class="kpi gray"><b>' + p.keep.length + '</b><small>그대로 두기</small></div>' +
      '<div class="kpi"><b>' + p.groups.length + '</b><small>폴더</small></div>' +
      '</div>');

    if (!p.total) {
      out.push('<p class="empty">위 칸에 파일명을 넣으면 결과가 나옵니다.</p>');
      $('#simout').innerHTML = out.join('');
      $('#simrules').textContent = ruleChipText();
      return;
    }

    if (!p.groups.length) {
      out.push('<p class="empty">옮길 파일이 없습니다. 지금 규칙으로는 바탕화면 그대로입니다.</p>');
    }

    p.groups.forEach(function (g) {
      var list = g.files.slice(0, 8).map(function (f) {
        return '<li>' + esc(f.name) + (f.old && f.ago !== null ? ' <code>' + f.ago + '일</code>' : '') + '</li>';
      }).join('');
      if (g.files.length > 8) list += '<li><code>... 외 ' + (g.files.length - 8) + '개</code></li>';
      out.push('<div class="group">' +
        '<div class="group-head"><span>' + esc(g.folder) + '</span><em>' + g.files.length + '개</em></div>' +
        '<ul>' + list + '</ul></div>');
    });

    if (p.keep.length) {
      var keepList = p.keep.slice(0, 6).map(function (k) {
        return '<li>' + esc(k.name) + ' <code>' + esc(k.reason) + (k.detail ? ' · ' + esc(k.detail) : '') + '</code></li>';
      }).join('');
      if (p.keep.length > 6) keepList += '<li><code>... 외 ' + (p.keep.length - 6) + '개</code></li>';
      out.push('<div class="group hold">' +
        '<div class="group-head"><span>그대로 두는 파일</span><em>' + p.keep.length + '개</em></div>' +
        '<ul>' + keepList + '</ul></div>');
    }

    out.push('<p class="desc" style="margin-top:12px;">이 결과는 계산일 뿐입니다. 바탕화면은 아직 아무것도 바뀌지 않았습니다.</p>');

    $('#simout').innerHTML = out.join('');
    $('#simrules').textContent = ruleChipText();
  }

  function ruleChipText() {
    var n = SC.ORDER.filter(function (k) { return state.rules.cats[k].on; }).length;
    return n + '개 형식 · 보관함 ' + (state.rules.oldOn ? state.rules.staleDays + '일' : '꺼짐');
  }

  /* ---------------- 03 실행 센터 ---------------- */
  function renderRun() {
    var tags = SC.ORDER.map(function (k) {
      var c = state.rules.cats[k];
      return '<span class="tag' + (c.on ? '' : ' off') + '">' + esc(c.label) + (c.on ? ' → ' + esc(c.folder) : ' 꺼짐') + '</span>';
    });
    tags.push('<span class="tag' + (state.rules.oldOn ? '' : ' off') + '">' + esc(state.rules.oldFolder) +
      (state.rules.oldOn ? ' · ' + state.rules.staleDays + '일' : ' 꺼짐') + '</span>');
    if (state.rules.exclude.length) {
      tags.push('<span class="tag">제외: ' + esc(state.rules.exclude.join(', ')) + '</span>');
    }
    $('#runrules').innerHTML = tags.join('');
  }

  function bindRun() {
    $('#btn-copy-org').addEventListener('click', function () {
      copyText(SC.buildOrganizeScript(state.rules), '정리 스크립트를 복사했습니다. PowerShell 창에 붙여넣으세요.');
    });
    $('#btn-dl-org').addEventListener('click', function () {
      download('S급직장인_바탕화면정리.ps1', SC.psToFileText(SC.buildOrganizeScript(state.rules)));
    });
    $('#btn-copy-undo').addEventListener('click', function () {
      copyText(SC.buildRestoreScript(), '되돌리기 스크립트를 복사했습니다.');
    });
    $('#btn-dl-undo').addEventListener('click', function () {
      download('S급직장인_되돌리기.ps1', SC.psToFileText(SC.buildRestoreScript()));
    });
    $('#btn-copy-line').addEventListener('click', function () {
      copyText(CMD_LINE, '한 줄 명령을 복사했습니다. 파일을 Downloads 에 받아 두고 실행하세요.');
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
    var head = '<p class="desc" style="margin-top:14px;"><b>' + esc(state.fs.dir.name) + '</b> · 파일 ' + items.length +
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
    renderRun();
    renderSim();
  }

  function showTab(name) {
    $$('.tab').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === name)); });
    $$('.panel').forEach(function (p) { p.classList.toggle('on', p.id === 'panel-' + name); });
    if (name === 'sim') renderSim();
    if (name === 'run') renderRun();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function init() {
    renderAll();

    var saved = '';
    try { saved = localStorage.getItem('sclass.simtext.v1') || ''; } catch (e) {}
    $('#simtext').value = saved || SC.SAMPLE.join('\n');
    renderSim();

    bindRules();
    bindRun();

    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () { showTab(b.dataset.tab); });
    });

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

    if (!fsSupported()) {
      $('#fs-pick').disabled = false;
    }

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
