
/* ══════════════════ v139 · 내 PC 폴더 검색 ══════════════════
   통합검색(Ctrl+K) 카드 안의 [📁 내 PC 폴더 검색] 탭입니다.

   · [📁 폴더 고르기] — window.showDirectoryPicker() 로 폴더를 고르고 하위 폴더까지 재귀 스캔합니다.
     지원하지 않거나 막힌 곳(구형 Edge·일부 사내 정책·file:)에서는 <input type="file" webkitdirectory multiple>
     로 자동 대체합니다.
   · 본문 추출은 이 브라우저 안에서만 합니다(서버로 보내지 않음).
       .txt .md .csv .log .json .xml → UTF-8, 안 되면 EUC-KR(TextDecoder)
       .xlsx  → xl/sharedStrings.xml + xl/worksheets/sheet*.xml
       .hwpx  → Contents/section*.xml
       .docx  → word/document.xml
     ZIP 은 브라우저 내장 DecompressionStream('deflate-raw') 로 풉니다(외부 라이브러리 없음).
     구형 .hwp(.xls·.doc)는 파일명·경로 검색만 합니다.
   · 검색: 띄어쓰기를 모두 지운 문자열로도 비교해 "삼성전자"와 "삼성 전자"가 같이 걸리고,
     공백으로 나눈 키워드는 개수 제한 없이 모두 들어 있어야(AND) 결과에 나옵니다.
   · 결과 카드 — [📋 복사] 매칭된 본문 복사 · [📂 열기] 파일 열기
     카드를 누르면 전체 본문 보기 창이 열리고, 그 안에서 전체 복사·매칭 구간 복사·파일 열기/저장을 합니다.
   · 파일 열기: 브라우저가 여는 형식(txt·pdf·html·그림)은 새 창으로, 엑셀·워드·한글은 내려받기로 엽니다.
   · 읽은 폴더 손잡이는 이 브라우저(IndexedDB)에만 남겨, 새로고침 뒤 [다시 읽기] 한 번으로 이어 씁니다.
*/
(function(){
  'use strict';

  var modal = document.getElementById('gsModal');
  var panel = document.getElementById('gsPc');
  if(!modal || !panel) return;

  function $(id){ return document.getElementById(id); }
  var modesEl = $('gsModes'), modeAll = $('gsModeAll'), modePc = $('gsModePc'), modeN = $('gsModeN');
  var pickBtn = $('pcPick'), qEl = $('pcQ'), clearEl = $('pcClear');
  var lineEl = $('pcLine'), resEl = $('pcRes'), introEl = $('pcIntro'), bodyEl = $('pcBody');
  var restoreEl = $('pcRestore'), restoreTx = $('pcRestoreTx'), restoreBtn = $('pcRestoreBtn');
  var gsTop = modal.querySelector('.gs-top'), gsBody = $('gsBody'), gsFoot = modal.querySelector('.gs-foot');
  var pv = $('pcView'), pvTitle = $('pcvTitle'), pvMeta = $('pcvMeta'), pvBody = $('pcvBody');
  var pvCopyAll = $('pcvCopyAll'), pvCopyHit = $('pcvCopyHit'), pvOpen = $('pcvOpen'), pvClose = $('pcvClose');
  var toastEl = document.getElementById('toast');
  if(!qEl || !resEl || !introEl) return;

  /* ── 한도 ──
     폴더가 아주 클 때 브라우저가 멈추지 않도록 넉넉하되 안전한 선에서 자릅니다. */
  var MAX_FILES  = 4000;            /* 이름을 읽어 둘 파일 수 */
  var MAX_BYTES  = 8 * 1024 * 1024; /* 이보다 큰 파일은 본문을 읽지 않음 */
  var MAX_CHARS  = 120000;          /* 파일 한 개에서 보관하는 본문 길이 */
  var TEXT_BUDGET = 6000000;        /* 전체 본문 보관 길이 합 */

  var TEXT_EXT = { txt:1, md:1, csv:1, log:1, json:1, xml:1 };
  var ZIP_EXT  = { xlsx:1, hwpx:1, docx:1 };
  var OPEN_EXT = {
    txt:1, md:1, csv:1, log:1, json:1, xml:1, html:1, htm:1, pdf:1,
    png:1, jpg:1, jpeg:1, gif:1, webp:1, svg:1, bmp:1, ico:1, tif:1, tiff:1,
    mp3:1, mp4:1, wav:1, m4a:1, webm:1
  };

  var files = [];        /* [{name,path,size,file,ext,nName,nPath,text,nText,state}] */
  var results = [];      /* [{e, sc}] */
  var curToks = [];      /* 지금 검색어의 정규화 토큰 */
  var sel = -1;
  var folderName = '';
  var textChars = 0;
  var scanSeq = 0;
  var pcOn = false;
  var lastQuery = '';
  var savedHandle = null;
  var viewEntry = null;

  /* ── 잔글자 도구 ── */
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
    });
  }
  function escReg(s){ return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function norm(s){
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\s\u00a0\u200b\u200c\u200d\ufeff]+/g, '');
  }
  function tokensOf(q){
    return String(q || '').split(/[\s\u00a0]+/).filter(function(t){ return !!t; });
  }
  function extOf(name){
    var m = /\.([a-z0-9]+)$/i.exec(String(name || ''));
    return m ? m[1].toLowerCase() : '';
  }
  function fmtSize(n){
    n = Number(n) || 0;
    if(n < 1024) return n + 'B';
    if(n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + 'KB';
    return (n / 1024 / 1024).toFixed(1) + 'MB';
  }
  function commafy(n){
    try{ return Number(n || 0).toLocaleString('ko-KR'); }catch(e){ return String(n || 0); }
  }
  function toast(msg, ms){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(window.__pcToastTimer);
    window.__pcToastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, ms || 2000);
  }
  function tick(){
    return new Promise(function(r){ setTimeout(r, 0); });
  }
  function mapLimit(items, limit, fn){
    var i = 0;
    function next(){
      if(i >= items.length) return Promise.resolve();
      var k = i++;
      return Promise.resolve(fn(items[k], k)).then(next, next);
    }
    var arr = [], n = Math.min(limit, items.length || 0), j;
    for(j = 0; j < n; j++) arr.push(next());
    return Promise.all(arr);
  }

  /* ── 상태 줄 ── */
  function setLine(text){ if(lineEl) lineEl.textContent = text || ''; updateCount(); }
  function updateCount(){
    if(!modeN) return;
    if(files.length){ modeN.hidden = false; modeN.textContent = String(files.length); }
    else modeN.hidden = true;
  }

  /* ══════════ ① 폴더 고르기 · 스캔 ══════════ */
  function pick(){
    if(window.showDirectoryPicker){
      window.showDirectoryPicker({ id:'sangteol-pcfolder', mode:'read' }).then(function(h){
        if(!h) return;
        saveHandle(h);
        scanHandle(h);
      }).catch(function(err){
        if(err && (err.name === 'AbortError')) return;
        setLine('이 브라우저에서는 폴더 고르기가 막혀 있어 파일 선택으로 엽니다.');
        pickFiles();
      });
      return;
    }
    setLine('이 브라우저는 폴더 고르기를 지원하지 않아 파일 선택으로 엽니다.');
    pickFiles();
  }

  function pickFiles(){
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.multiple = true;
    inp.setAttribute('webkitdirectory', '');
    inp.style.position = 'fixed';
    inp.style.left = '-9999px';
    inp.style.top = '0';
    document.body.appendChild(inp);
    inp.addEventListener('change', function(){
      var fl = inp.files ? Array.prototype.slice.call(inp.files) : [];
      try{ document.body.removeChild(inp); }catch(e){}
      if(!fl.length) return;
      indexFileList(fl);
    });
    inp.click();
  }

  function readAll(dir){
    /* Chrome: dir.values() / 구형: dir.createReader().readEntries() */
    if(dir.values){
      var out = [], it = dir.values(), step = null;
      step = function(){
        return it.next().then(function(r){
          if(r.done) return out;
          out.push(r.value);
          return step();
        });
      };
      return step();
    }
    if(dir.createReader){
      return new Promise(function(res, rej){
        var reader = dir.createReader(), all = [];
        function more(){
          reader.readEntries(function(ents){
            if(!ents || !ents.length){ res(all); return; }
            all = all.concat(Array.prototype.slice.call(ents));
            more();
          }, rej);
        }
        more();
      });
    }
    return Promise.resolve([]);
  }

  function scanHandle(handle){
    var seq = ++scanSeq;
    files = []; results = []; sel = -1; textChars = 0;
    folderName = handle.name || '선택한 폴더';
    setLine('“' + folderName + '” 하위 폴더까지 확인 중…');
    introEl.hidden = false;
    resEl.hidden = true;
    var list = [];

    function walk(dir, prefix){
      return readAll(dir).then(function(ents){
        return mapLimit(ents, 6, function(ent){
          if(seq !== scanSeq) return null;
          if(ent.kind === 'directory'){
            if(String(ent.name || '').charAt(0) === '.') return null;
            return walk(ent.handle, prefix + ent.name + '/');
          }
          if(list.length >= MAX_FILES) return null;
          list.push({ name: ent.name, path: prefix + ent.name, handle: ent.handle });
          return null;
        });
      });
    }

    return walk(handle, '').then(function(){
      if(seq !== scanSeq) return null;
      setLine('“' + folderName + '” 파일 ' + list.length + '개 확인 중…');
      return mapLimit(list, 8, function(it){
        if(seq !== scanSeq) return null;
        return it.handle.getFile().then(function(f){
          files.push(makeEntry(it.name, it.path, f));
        }).catch(function(){ return null; });
      });
    }).then(function(){
      if(seq !== scanSeq) return null;
      files.sort(function(a, b){ return a.path.localeCompare(b.path); });
      updateCount();
      if(list.length >= MAX_FILES) toast('파일이 많아 ' + commafy(MAX_FILES) + '개까지만 읽었습니다', 3200);
      startExtract(seq);
    }).catch(function(err){
      if(seq !== scanSeq) return;
      setLine('폴더를 읽지 못했습니다 · ' + ((err && err.message) || '권한을 다시 확인해 주세요'));
    });
  }

  function indexFileList(fl){
    var seq = ++scanSeq;
    files = []; results = []; sel = -1; textChars = 0;
    var first = fl[0].webkitRelativePath || fl[0].name || '';
    var root = first.indexOf('/') >= 0 ? first.split('/')[0] : '';
    folderName = root || '선택한 폴더';
    var list = fl.slice(0, MAX_FILES), i;
    for(i = 0; i < list.length; i++){
      var f = list[i];
      var rel = f.webkitRelativePath || f.name;
      var path = rel;
      if(root && rel.indexOf(root + '/') === 0) path = rel.slice(root.length + 1);
      files.push(makeEntry(f.name, path, f));
    }
    files.sort(function(a, b){ return a.path.localeCompare(b.path); });
    updateCount();
    startExtract(seq);
  }

  function makeEntry(name, path, file){
    return {
      name:name, path:path, size:(file && file.size) || 0, file:file, ext:extOf(name),
      nName:norm(name), nPath:norm(path), text:'', nText:'', state:'name'
    };
  }

  function startExtract(seq){
    var targets = files.filter(function(e){ return TEXT_EXT[e.ext] || ZIP_EXT[e.ext]; });
    var total = targets.length, done = 0, skim = 0, idx = 0;
    if(!total){
      setLine('“' + folderName + '” 파일 ' + files.length + '개 · 본문을 읽을 문서가 없습니다');
      if(lastQuery) runSearch();
      else showIntro();
      return;
    }
    setLine('“' + folderName + '” 파일 ' + files.length + '개 · 본문 ' + total + '개 읽는 중… 0/' + total);
    if(bodyEl) bodyEl.scrollTop = 0;

    function statusText(){
      return '“' + folderName + '” 파일 ' + files.length + '개 · 본문 ' + done + '/' + total + ' 읽음' +
             (skim ? ' · 이름만 ' + skim + '개' : '');
    }
    /* 한 파일씩(브라우저가 멈추지 않도록 사이사이 양보) — 큰 파일·한도 초과는 이름만 남깁니다. */
    function step(){
      if(seq !== scanSeq) return Promise.resolve();
      var e = null;
      while(idx < targets.length){
        var t = targets[idx++];
        if(t.size > MAX_BYTES){ t.state = 'big'; skim++; continue; }
        if(textChars >= TEXT_BUDGET){ t.state = 'budget'; skim++; continue; }
        e = t;
        break;
      }
      if(!e) return Promise.resolve();
      return extractEntry(e).then(function(){
        done++;
      }, function(){
        e.state = 'err'; done++;
      }).then(function(){
        if(done % 3 === 0 || idx >= targets.length){
          /* 본문을 읽는 동안에는 상태 줄만 바꿉니다(결과 목록은 다 읽은 뒤 한 번에).
             중간에 결과를 갈아 끼우면 화면의 카드 번호와 내부 목록이 어긋납니다. */
          setLine(statusText());
        }
        return tick().then(step);
      });
    }
    step().then(function(){
      if(seq !== scanSeq) return;
      setLine(statusText());
      if(lastQuery) runSearch();
      else showIntro();
    });
  }

  /* ══════════ ② 본문 추출 ══════════ */
  function readBuf(file){
    if(file.arrayBuffer) return file.arrayBuffer();
    return new Promise(function(res, rej){
      var r = new FileReader();
      r.onload = function(){ res(r.result); };
      r.onerror = function(){ rej(r.error || new Error('read')); };
      r.readAsArrayBuffer(file);
    });
  }

  function decodeText(buf){
    var u8 = new Uint8Array(buf);
    if(u8.length >= 2 && u8[0] === 0xFF && u8[1] === 0xFE) return new TextDecoder('utf-16le').decode(u8.subarray(2));
    if(u8.length >= 2 && u8[0] === 0xFE && u8[1] === 0xFF) return new TextDecoder('utf-16be').decode(u8.subarray(2));
    if(u8.length >= 3 && u8[0] === 0xEF && u8[1] === 0xBB && u8[2] === 0xBF) u8 = u8.subarray(3);
    try{ return new TextDecoder('utf-8', { fatal:true }).decode(u8); }catch(e){}
    try{ return new TextDecoder('euc-kr').decode(u8); }catch(e2){}
    return new TextDecoder('utf-8').decode(u8);
  }

  /* ── ZIP 읽기 (중앙 디렉터리 → 로컬 헤더 → deflate-raw) ── */
  function u16(d, o){ return d[o] | (d[o + 1] << 8); }
  function u32(d, o){ return (d[o] | (d[o + 1] << 8) | (d[o + 2] << 16) | (d[o + 3] << 24)) >>> 0; }
  function inflateRaw(bytes){
    if(!window.DecompressionStream) return Promise.reject(new Error('no-inflate'));
    try{
      var ds = new DecompressionStream('deflate-raw');
      var stream = new Blob([bytes]).stream().pipeThrough(ds);
      return new Response(stream).arrayBuffer().then(function(b){ return new Uint8Array(b); });
    }catch(e){ return Promise.reject(e); }
  }
  function zipMap(buf){
    var d = new Uint8Array(buf), n = d.length, i;
    var eocd = -1, lim = Math.max(0, n - 66000);
    for(i = n - 22; i >= lim; i--){
      if(d[i] === 0x50 && d[i + 1] === 0x4b && d[i + 2] === 0x05 && d[i + 3] === 0x06){ eocd = i; break; }
    }
    if(eocd < 0) throw new Error('zip');
    var count = u16(d, eocd + 10), off = u32(d, eocd + 16);
    var map = {}, p = off, k;
    for(k = 0; k < count && p + 46 <= n; k++){
      if(!(d[p] === 0x50 && d[p + 1] === 0x4b && d[p + 2] === 0x01 && d[p + 3] === 0x02)) break;
      var method = u16(d, p + 10);
      var csize = u32(d, p + 20);
      var nlen = u16(d, p + 28), elen = u16(d, p + 30), clen = u16(d, p + 32);
      var lho = u32(d, p + 42);
      var raw = d.subarray(p + 46, p + 46 + nlen);
      var name = '';
      try{ name = new TextDecoder('utf-8', { fatal:true }).decode(raw); }
      catch(e){ name = new TextDecoder('iso-8859-1').decode(raw); }
      map[name.toLowerCase()] = { name:name, method:method, csize:csize, off:lho };
      p += 46 + nlen + elen + clen;
    }
    return map;
  }
  function zipData(buf, ent){
    if(!ent) throw new Error('zip-part');
    var d = new Uint8Array(buf), p = ent.off;
    if(!(d[p] === 0x50 && d[p + 1] === 0x4b && d[p + 2] === 0x03 && d[p + 3] === 0x04)) throw new Error('zip');
    var nlen = u16(d, p + 26), elen = u16(d, p + 28);
    var start = p + 30 + nlen + elen;
    var bytes = d.subarray(start, start + ent.csize);
    if(ent.method === 0) return Promise.resolve(bytes);
    if(ent.method === 8) return inflateRaw(bytes);
    return Promise.reject(new Error('zip-method'));
  }
  function zipText(buf, map, name){
    var ent = map[String(name).toLowerCase()];
    if(!ent) return Promise.resolve('');
    return zipData(buf, ent).then(decodeText);
  }
  function unxml(s){
    return String(s == null ? '' : s)
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/&#x([0-9a-f]+);/gi, function(m, h){ try{ return String.fromCharCode(parseInt(h, 16)); }catch(e){ return m; } })
      .replace(/&#(\d+);/g, function(m, d){ try{ return String.fromCharCode(parseInt(d, 10)); }catch(e){ return m; } })
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  }
  function tidy(s){
    return String(s || '')
      .replace(/\r\n?/g, '\n')
      .replace(/[ \t\u00a0]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/\u0000/g, '')
      .trim();
  }

  /* ── 엑셀 ── */
  function sharedStrings(xml){
    var s = String(xml || '').replace(/<(\w+:)?rPh\b[\s\S]*?<\/(\w+:)?rPh>/g, '');
    var out = [], re = /<(\w+:)?si\b[^>]*>([\s\S]*?)<\/(\w+:)?si>/g, m;
    while((m = re.exec(s))){
      var inner = m[2], t = '', tr = /<(\w+:)?t\b[^>]*>([\s\S]*?)<\/(\w+:)?t>/g, mm;
      while((mm = tr.exec(inner))) t += unxml(mm[2]);
      out.push(t);
    }
    return out;
  }
  function sheetText(xml, shared){
    var doc = null;
    try{ doc = new DOMParser().parseFromString(xml, 'application/xml'); }catch(e){}
    if(!doc || !doc.documentElement || doc.getElementsByTagName('parsererror').length){
      /* 파싱이 안 되면 글자만이라도 */
      return tidy(unxml(String(xml || '').replace(/<[^>]*>/g, ' ')));
    }
    var rows = doc.getElementsByTagName('row'), out = [], len = 0, r;
    for(r = 0; r < rows.length && r < 4000; r++){
      var cells = rows[r].getElementsByTagName('c'), line = [], c;
      for(c = 0; c < cells.length; c++){
        var cell = cells[c], t = cell.getAttribute('t') || '', v = '';
        if(t === 's'){
          var ve = cell.getElementsByTagName('v')[0];
          var si = ve ? parseInt(ve.textContent, 10) : -1;
          v = (si >= 0 && shared[si] != null) ? shared[si] : '';
        } else if(t === 'inlineStr'){
          var ts = cell.getElementsByTagName('t'), q;
          for(q = 0; q < ts.length; q++) v += ts[q].textContent || '';
        } else {
          var v2 = cell.getElementsByTagName('v')[0];
          v = v2 ? (v2.textContent || '') : '';
        }
        v = String(v).replace(/\s+/g, ' ').trim();
        if(v) line.push(v);
      }
      if(line.length){
        var row = line.join(' | ');
        out.push(row); len += row.length + 1;
        if(len > MAX_CHARS) break;
      }
    }
    return tidy(out.join('\n'));
  }
  function sheetNames(buf, map){
    /* workbook.xml 의 탭 순서 + rels 의 파일 이름을 이어 붙입니다. 안 되면 파일 이름 순서. */
    return zipText(buf, map, 'xl/workbook.xml').then(function(wb){
      return zipText(buf, map, 'xl/_rels/workbook.xml.rels').then(function(rels){
        var order = [], m, re = /<(\w+:)?sheet\b[^>]*>/g;
        while((m = re.exec(wb))){
          var tag = m[0];
          var nm = /name="([^"]*)"/.exec(tag);
          var rid = /r:id="([^"]*)"/.exec(tag) || /relationshipId="([^"]*)"/.exec(tag);
          if(nm) order.push({ name:unxml(nm[1]), rid: rid ? rid[1] : '' });
        }
        var rel = {}, re2 = /<(\w+:)?Relationship\b[^>]*>/g, m2;
        while((m2 = re2.exec(rels))){
          var tg = m2[0];
          var id = /Id="([^"]*)"/.exec(tg);
          var target = /Target="([^"]*)"/.exec(tg);
          if(id && target){
            var t = target[1];
            if(t.indexOf('/xl/') === 0) t = t.slice(1);
            else if(t.indexOf('worksheets/') === 0) t = 'xl/' + t;
            rel[id[1]] = t.toLowerCase();
          }
        }
        var out = [];
        for(var i = 0; i < order.length; i++){
          var f = rel[order[i].rid];
          if(f) out.push({ name:order[i].name || ('시트 ' + (i + 1)), file:f });
        }
        return out;
      });
    }).catch(function(){ return []; });
  }
  function xlsxText(buf){
    var map = zipMap(buf);
    return Promise.all([
      zipText(buf, map, 'xl/sharedStrings.xml'),
      sheetNames(buf, map)
    ]).then(function(parts){
      var shared = sharedStrings(parts[0]);
      var sheets = parts[1] || [];
      if(!sheets.length){
        sheets = Object.keys(map).filter(function(n){ return /^xl\/worksheets\/sheet\d+\.xml$/.test(n); })
          .sort(function(a, b){ return (parseInt(a.replace(/\D/g, ''), 10) || 0) - (parseInt(b.replace(/\D/g, ''), 10) || 0); })
          .map(function(n, i){ return { name:'시트 ' + (i + 1), file:n }; });
      }
      var out = [], idx = 0;
      function step(){
        if(idx >= sheets.length || out.join('\n').length > MAX_CHARS) return Promise.resolve(out);
        var sh = sheets[idx++];
        return zipText(buf, map, sh.file).then(function(xml){
          if(xml){
            var t = sheetText(xml, shared);
            if(t) out.push('[' + sh.name + ']\n' + t);
          }
          return step();
        }, function(){ return step(); });
      }
      return step().then(function(){ return out.join('\n\n'); });
    });
  }

  /* ── 한글 HWPX · 워드 DOCX (XML 안의 글자만) ── */
  function xmlText(xml, brk){
    var doc = null;
    try{ doc = new DOMParser().parseFromString(xml, 'application/xml'); }catch(e){}
    if(!doc || !doc.documentElement || doc.getElementsByTagName('parsererror').length){
      return tidy(unxml(String(xml || '').replace(/<[^>]*>/g, ' ')));
    }
    var out = [];
    function nl(){ if(out.length && /\n$/.test(out[out.length - 1])) return; out.push('\n'); }
    (function walk(node, depth){
      if(depth > 60) return;
      var kids = node.childNodes, i;
      for(i = 0; i < kids.length; i++){
        var n = kids[i];
        if(n.nodeType === 3){ out.push(n.nodeValue || ''); continue; }
        if(n.nodeType !== 1) continue;
        var ln = String(n.localName || n.nodeName || '').toLowerCase();
        if(ln === 'rph' || ln === 'ln' || ln === 'annotation') continue;
        var br = !!brk[ln];
        if(br) nl();
        walk(n, depth + 1);
        if(br) nl();
      }
    })(doc.documentElement, 0);
    return tidy(out.join(''));
  }
  function zipPartsText(buf, re, brk){
    var map = zipMap(buf);
    var names = Object.keys(map).filter(function(n){ return re.test(n); })
      .sort(function(a, b){ return (parseInt(a.replace(/\D/g, ''), 10) || 0) - (parseInt(b.replace(/\D/g, ''), 10) || 0); });
    var out = [], i = 0;
    function step(){
      if(i >= names.length || out.join('\n').length > MAX_CHARS) return Promise.resolve(out.join('\n\n'));
      var n = names[i++];
      return zipText(buf, map, n).then(function(xml){
        var t = xmlText(xml, brk);
        if(t) out.push(t);
        return step();
      }, function(){ return step(); });
    }
    return step();
  }
  function hwpxText(buf){ return zipPartsText(buf, /^contents\/section\d*\.xml$/, { p:1, br:1, tr:1, linebreak:1 }); }
  function docxText(buf){ return zipPartsText(buf, /^word\/document\d*\.xml$/, { p:1, br:1, tr:1, tab:0 }); }

  function extractEntry(e){
    return readBuf(e.file).then(function(buf){
      if(TEXT_EXT[e.ext]) return decodeText(buf);
      if(e.ext === 'xlsx') return xlsxText(buf);
      if(e.ext === 'hwpx') return hwpxText(buf);
      if(e.ext === 'docx') return docxText(buf);
      return '';
    }).then(function(text){
      text = String(text || '');
      if(text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS);
      if(!text){ e.state = 'empty'; return; }
      if(textChars + text.length > TEXT_BUDGET){ e.state = 'budget'; return; }
      textChars += text.length;
      e.text = text;
      e.nText = norm(text);
      e.state = 'text';
    });
  }

  /* ══════════ ③ 검색 — 띄어쓰기 무시 · 다중 키워드 AND ══════════ */
  function patOf(tok){
    var chars = String(tok || '').split(''), out = [], i;
    for(i = 0; i < chars.length; i++){
      if(!chars[i]) continue;
      out.push(escReg(chars[i]));
    }
    return out.join('\\s*');
  }
  function countOf(text, nts){
    var best = 0, i;
    for(i = 0; i < nts.length; i++){
      var re, n = 0, m;
      try{ re = new RegExp(patOf(nts[i]), 'gi'); }catch(e){ continue; }
      while((m = re.exec(text)) && n < 500){
        n++;
        if(!m[0].length) re.lastIndex++;
      }
      if(n > best) best = n;
    }
    return best;
  }
  function matchScore(e, nts){
    var nameAll = true, pathAll = true, inName = 0, i;
    for(i = 0; i < nts.length; i++){
      var t = nts[i];
      var a = e.nName.indexOf(t) >= 0;
      var b = e.nPath.indexOf(t) >= 0;
      var c = !!e.nText && e.nText.indexOf(t) >= 0;
      if(!a && !b && !c) return -1;
      if(!a) nameAll = false;
      if(!b) pathAll = false;
      if(a) inName++;
    }
    /* 기본 20점에서 좋은 신호만큼 깎습니다.
       0 에서 깎으면 점수가 음수가 되어 '맞는 파일'이 걸러지므로 넉넉한 바닥을 둡니다. */
    var sc = 20;
    sc += nameAll ? 0 : (pathAll ? 6 : 10);
    sc += Math.max(0, nts.length - inName);
    if(e.state === 'text' && e.nText.length){
      var c2 = countOf(e.text, nts);
      sc -= Math.min(3, c2 / 2);
      if(c2 > 9) sc -= 0.5;
    }
    return sc;
  }

  function hitSpans(text, nts, max){
    var out = [], i, j;
    for(i = 0; i < nts.length && out.length < max; i++){
      var re, guard = 0, m;
      try{ re = new RegExp(patOf(nts[i]), 'gi'); }catch(e){ continue; }
      while((m = re.exec(text)) && guard++ < 40){
        if(!m[0].length){ re.lastIndex++; continue; }
        var s = Math.max(0, m.index - 45);
        var en = Math.min(text.length, m.index + m[0].length + 100);
        var dup = false;
        for(j = 0; j < out.length; j++){ if(Math.abs(out[j][0] - s) < 24){ dup = true; break; } }
        if(!dup) out.push([s, en]);
        if(out.length >= max) break;
      }
    }
    out.sort(function(a, b){ return a[0] - b[0]; });
    return out;
  }
  function highlight(text, nts){
    var raw = String(text || '');
    if(!nts.length) return esc(raw);
    var parts = [], i;
    for(i = 0; i < nts.length && i < 12; i++) parts.push(patOf(nts[i]));
    var re;
    try{ re = new RegExp('(' + parts.join('|') + ')', 'gi'); }catch(e){ return esc(raw); }
    var out = '', last = 0, guard = 0, m;
    while((m = re.exec(raw)) && guard++ < 400){
      if(!m[0].length){ re.lastIndex++; continue; }
      out += esc(raw.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
    }
    out += esc(raw.slice(last));
    return out;
  }

  function runSearch(quiet){
    lastQuery = qEl.value;
    var toks = tokensOf(lastQuery), nts = [], i;
    for(i = 0; i < toks.length; i++){ var n = norm(toks[i]); if(n) nts.push(n); }
    curToks = nts;
    if(!nts.length){ results = []; sel = -1; showIntro(); return; }
    var out = [], j;
    for(j = 0; j < files.length; j++){
      var sc = matchScore(files[j], nts);
      if(sc >= 0) out.push({ e:files[j], sc:sc });
    }
    out.sort(function(a, b){
      if(a.sc !== b.sc) return a.sc - b.sc;
      if(a.e.nName.length !== b.e.nName.length) return a.e.nName.length - b.e.nName.length;
      return a.e.path.localeCompare(b.e.path);
    });
    results = out;
    sel = out.length ? 0 : -1;
    if(!quiet) render();
  }

  /* ══════════ ④ 그리기 ══════════ */
  function stateLabel(e){
    if(e.state === 'text') return '본문 ' + commafy(e.text.length) + '자';
    if(e.state === 'big') return '큰 파일 · 이름만';
    if(e.state === 'budget') return '본문 한도 초과 · 이름만';
    if(e.state === 'empty') return '본문 없음';
    if(e.state === 'err') return '본문 읽기 실패';
    if(TEXT_EXT[e.ext] || ZIP_EXT[e.ext]) return '본문 읽는 중';
    return '파일명 검색';
  }
  function snipHtml(e){
    if(!e.text) return '<span class="pc-note">' + esc(e.ext ? ('.' + e.ext + ' · ') : '') + esc(stateLabel(e)) + '</span>';
    var spans = hitSpans(e.text, curToks, 2);
    if(!spans.length) return esc(tidy(e.text).slice(0, 140));
    var out = [], i;
    for(i = 0; i < spans.length; i++){
      var s = spans[i][0], en = spans[i][1];
      var piece = e.text.slice(s, en).replace(/\s+/g, ' ');
      out.push((s > 0 ? '…' : '') + highlight(piece, curToks) + (en < e.text.length ? '…' : ''));
    }
    return out.join('<br>');
  }
  function cardHtml(r, i){
    var e = r.e;
    var tag = e.ext ? e.ext.toUpperCase() : 'FILE';
    var hasText = e.state === 'text';
    return '<div class="pc-row' + (i === sel ? ' sel' : '') + '" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(e.name) + ' 본문 보기">' +
      '<div class="pc-r1"><span class="pc-fn">' + highlight(e.name, curToks) + '</span>' +
      '<span class="pc-tag">' + esc(tag) + '</span></div>' +
      '<div class="pc-path">' + (e.path.indexOf('/') >= 0 ? highlight(e.path, curToks) + ' · ' : '') + esc(fmtSize(e.size)) + ' · ' + esc(stateLabel(e)) + '</div>' +
      '<div class="pc-snip">' + snipHtml(e) + '</div>' +
      '<div class="pc-acts">' +
        '<button class="pc-act" type="button" data-act="copy" data-i="' + i + '"' + (hasText ? '' : ' disabled') +
          ' aria-label="매칭된 본문 복사" title="매칭된 본문을 바로 복사">📋 본문 복사</button>' +
        '<button class="pc-act" type="button" data-act="open" data-i="' + i + '" aria-label="파일 열기" title="브라우저가 여는 파일은 새 창, 엑셀·한글은 내려받기">📂 파일 열기</button>' +
        '<button class="pc-act ghost" type="button" data-act="view" data-i="' + i + '">전체 보기</button>' +
      '</div>' +
    '</div>';
  }
  function render(){
    var n = results.length, takes = Math.min(n, 60), html = '', i;
    for(i = 0; i < takes; i++) html += cardHtml(results[i], i);
    if(!n){
      html = '<div class="pc-empty"><b>‘' + esc(tidy(lastQuery).slice(0, 40)) + '’에 맞는 파일이 없습니다</b>' +
             '<span>띄어쓰기와 상관없이 찾고, 키워드를 여러 개 넣으면 모두 들어간 파일만 보여 줍니다.</span></div>';
    } else if(n > takes){
      html += '<div class="pc-more">' + commafy(n) + '건 중 ' + takes + '건 표시 · 검색어를 더 넣어 좁혀 보세요</div>';
    }
    resEl.innerHTML = html;
    introEl.hidden = true;
    resEl.hidden = false;
    if(lineEl) lineEl.textContent = commafy(n) + '건 찾음 · 파일 ' + commafy(files.length) + '개' +
      (n ? ' · ↑↓ 이동, Enter 전체 보기' : '');
    syncSel();
  }
  function syncSel(){
    var rows = resEl.querySelectorAll('.pc-row'), i;
    for(i = 0; i < rows.length; i++){
      var on = i === sel;
      rows[i].classList.toggle('sel', on);
      if(on){ try{ rows[i].scrollIntoView({ block:'nearest' }); }catch(e){} }
    }
  }
  function showIntro(){
    resEl.hidden = true;
    introEl.hidden = false;
    if(lineEl){
      lineEl.textContent = files.length
        ? '“' + folderName + '” · 파일 ' + commafy(files.length) + '개를 읽어 뒀습니다 · 키워드를 넣어 보세요'
        : '폴더를 고르면 하위 폴더까지 읽어 둡니다 · 이 PC 밖으로 나가지 않습니다';
    }
    updateCount();
  }

  /* ══════════ ⑤ 복사 · 파일 열기 ══════════ */
  function copyText(txt){
    var s = String(txt == null ? '' : txt);
    if(!s){ toast('복사할 본문이 없습니다'); return; }
    function done(){ toast('복사했습니다 · ' + commafy(s.length) + '자'); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = s;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = false;
      try{ ok = document.execCommand('copy'); }catch(e){}
      try{ document.body.removeChild(ta); }catch(e){}
      if(ok) done();
      else toast('복사가 막혔습니다 · [전체 보기]에서 글자를 선택해 주세요', 3200);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(s).then(done, fallback);
    } else fallback();
  }
  function hitText(e){
    if(!e.text) return '';
    var spans = hitSpans(e.text, curToks, 3);
    if(!spans.length) return e.text.slice(0, 1200);
    var out = [], i;
    for(i = 0; i < spans.length; i++){
      out.push(e.text.slice(spans[i][0], spans[i][1]).replace(/[ \t]+\n/g, '\n').trim());
    }
    return out.join('\n…\n');
  }
  function download(url, name){
    var a = document.createElement('a');
    a.href = url;
    a.download = name || 'file';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    try{ document.body.removeChild(a); }catch(e){}
  }
  function openFile(e){
    if(!e || !e.file){ toast('파일을 열 수 없습니다'); return; }
    var url;
    try{ url = URL.createObjectURL(e.file); }catch(err){ toast('파일을 열 수 없습니다'); return; }
    var openable = !e.ext || !!OPEN_EXT[e.ext];
    if(openable){
      var w = null;
      try{ w = window.open(url, '_blank'); }catch(err){}
      if(w){
        toast(e.ext === 'pdf' || e.ext === 'txt' ? '새 창에서 열었습니다' : '새 창에서 열었습니다 · 저장은 Ctrl+S');
      } else {
        download(url, e.name);
        toast('새 창이 막혀 내려받기로 열었습니다', 3000);
      }
    } else {
      download(url, e.name);
      toast('내려받았습니다 · 다운로드 폴더에서 열어 주세요', 3000);
    }
    setTimeout(function(){ try{ URL.revokeObjectURL(url); }catch(err){} }, 120000);
  }

  /* ══════════ ⑥ 전체 본문 보기 창 ══════════ */
  function openPreview(e){
    if(!e) return;
    viewEntry = e;
    if(!pv) return;
    pvTitle.textContent = e.name;
    pvMeta.textContent = e.path + ' · ' + fmtSize(e.size) + ' · ' + stateLabel(e);
    if(e.state === 'text'){
      var body = e.text.length > 60000 ? e.text.slice(0, 60000) : e.text;
      pvBody.innerHTML = highlight(body, curToks) +
        (e.text.length > 60000 ? '<span class="pcv-cut">… 앞부분 60,000자만 보여 줍니다 · [본문 복사]는 전체를 복사합니다</span>' : '');
    } else if(TEXT_EXT[e.ext] || ZIP_EXT[e.ext]){
      pvBody.innerHTML = '<span class="pcv-cut">본문을 아직 읽지 못했습니다(' + esc(stateLabel(e)) + ') · [파일 열기]로 원본을 여세요.</span>';
    } else {
      pvBody.innerHTML = '<span class="pcv-cut">이 형식은 본문을 읽지 않습니다(구형 .hwp·.xls·.doc 등) · [파일 열기]로 원본을 여세요.</span>';
    }
    if(pvCopyAll) pvCopyAll.disabled = e.state !== 'text';
    if(pvCopyHit) pvCopyHit.disabled = e.state !== 'text';
    pv.hidden = false;
    try{ pvBody.scrollTop = 0; }catch(err){}
  }
  function closePreview(){
    if(!pv || pv.hidden) return false;
    pv.hidden = true;
    viewEntry = null;
    return true;
  }

  /* ══════════ ⑦ 탭 전환 ══════════ */
  function setMode(pc, keepFocus){
    pcOn = !!pc;
    if(modeAll){ modeAll.classList.toggle('on', !pcOn); modeAll.setAttribute('aria-selected', pcOn ? 'false' : 'true'); }
    if(modePc){ modePc.classList.toggle('on', pcOn); modePc.setAttribute('aria-selected', pcOn ? 'true' : 'false'); }
    panel.hidden = !pcOn;
    if(gsTop) gsTop.hidden = pcOn;
    if(gsBody) gsBody.hidden = pcOn;
    if(gsFoot) gsFoot.hidden = pcOn;
    if(pcOn){
      if(lastQuery && qEl.value !== lastQuery) qEl.value = lastQuery;
      if(files.length){ if(lastQuery) runSearch(); else showIntro(); }
      else showIntro();
      if(keepFocus !== false){ try{ qEl.focus({ preventScroll:true }); }catch(e){ try{ qEl.focus(); }catch(e2){} } }
    } else {
      var q = document.getElementById('gsQ');
      if(q){ try{ q.focus({ preventScroll:true }); }catch(e){ try{ q.focus(); }catch(e2){} } }
    }
  }

  /* ══════════ ⑧ 지난 폴더 (IndexedDB) ══════════ */
  function idbOpen(){
    return new Promise(function(res, rej){
      if(!window.indexedDB) return rej(new Error('no-idb'));
      var rq;
      try{ rq = indexedDB.open('sangteol-pc-folder', 1); }catch(e){ return rej(e); }
      rq.onupgradeneeded = function(){ try{ rq.result.createObjectStore('h'); }catch(e){} };
      rq.onsuccess = function(){ res(rq.result); };
      rq.onerror = function(){ rej(rq.error || new Error('idb')); };
    });
  }
  function saveHandle(h){
    idbOpen().then(function(db){
      try{
        var tx = db.transaction('h', 'readwrite');
        tx.objectStore('h').put(h, 'last');
        tx.oncomplete = function(){ try{ db.close(); }catch(e){} };
      }catch(e){ try{ db.close(); }catch(e2){} }
    }).catch(function(){});
  }
  function loadHandle(){
    return idbOpen().then(function(db){
      return new Promise(function(res){
        try{
          var tx = db.transaction('h', 'readonly');
          var rq = tx.objectStore('h').get('last');
          rq.onsuccess = function(){ res(rq.result || null); };
          rq.onerror = function(){ res(null); };
          tx.oncomplete = function(){ try{ db.close(); }catch(e){} };
        }catch(e){ res(null); }
      });
    }).catch(function(){ return null; });
  }
  function showRestore(){
    if(!restoreEl || !restoreTx || !savedHandle) return;
    restoreTx.textContent = '지난 폴더 · ' + (savedHandle.name || '선택한 폴더');
    restoreEl.hidden = false;
  }
  function restoreLast(){
    if(!savedHandle) return;
    var h = savedHandle;
    function go(){ scanHandle(h); saveHandle(h); if(restoreEl) restoreEl.hidden = true; }
    if(h.queryPermission){
      h.queryPermission({ mode:'read' }).then(function(p){
        if(p === 'granted'){ go(); return; }
        h.requestPermission({ mode:'read' }).then(function(p2){
          if(p2 === 'granted') go();
          else setLine('폴더 접근이 허용되지 않았습니다 · [📁 폴더 고르기]로 다시 골라 주세요');
        }).catch(function(){ setLine('폴더 접근을 다시 허용해 주세요 · [📁 폴더 고르기]'); });
      }).catch(function(){ go(); });
    } else go();
  }
  loadHandle().then(function(h){ if(h){ savedHandle = h; showRestore(); } });

  /* ══════════ ⑨ 이벤트 ══════════ */
  if(modeAll) modeAll.addEventListener('click', function(){ setMode(false); });
  if(modePc)  modePc.addEventListener('click', function(){ setMode(true); });
  if(pickBtn) pickBtn.addEventListener('click', function(){ pick(); });
  if(restoreBtn) restoreBtn.addEventListener('click', restoreLast);
  if(qEl){
    qEl.addEventListener('input', function(){
      clearEl && clearEl.classList.toggle('on', !!qEl.value);
      runSearch();
      if(bodyEl) bodyEl.scrollTop = 0;
    });
    qEl.addEventListener('keydown', function(e){
      var k = e.key;
      if(k === 'ArrowDown'){ e.preventDefault(); if(results.length){ sel = (sel + 1 + results.length) % results.length; syncSel(); } }
      else if(k === 'ArrowUp'){ e.preventDefault(); if(results.length){ sel = (sel - 1 + results.length) % results.length; syncSel(); } }
      else if(k === 'Enter'){ e.preventDefault(); if(sel >= 0 && results[sel]) openPreview(results[sel].e); }
      else if(k === 'Escape'){
        if(closePreview()){ e.preventDefault(); e.stopPropagation(); }
      }
    });
  }
  if(clearEl) clearEl.addEventListener('click', function(){
    qEl.value = '';
    clearEl.classList.remove('on');
    runSearch();
    try{ qEl.focus(); }catch(e){}
  });

  resEl.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('button[data-act]') : null;
    if(b){
      var i = parseInt(b.getAttribute('data-i'), 10);
      var r = results[i];
      if(!r) return;
      e.preventDefault();
      e.stopPropagation();
      var act = b.getAttribute('data-act');
      if(act === 'copy') copyText(hitText(r.e));
      else if(act === 'open') openFile(r.e);
      else openPreview(r.e);
      return;
    }
    var row = e.target && e.target.closest ? e.target.closest('.pc-row') : null;
    if(row){
      var j = parseInt(row.getAttribute('data-i'), 10);
      if(!isNaN(j) && results[j]) openPreview(results[j].e);
    }
  });
  resEl.addEventListener('keydown', function(e){
    var row = e.target && e.target.closest ? e.target.closest('.pc-row') : null;
    if(!row) return;
    if(e.key === 'Enter' || e.key === ' '){
      e.preventDefault();
      var j = parseInt(row.getAttribute('data-i'), 10);
      if(results[j]) openPreview(results[j].e);
    }
  });

  if(pvClose) pvClose.addEventListener('click', function(){ closePreview(); });
  if(pv) pv.addEventListener('click', function(e){ if(e.target === pv) closePreview(); });
  if(pvCopyAll) pvCopyAll.addEventListener('click', function(){ if(viewEntry) copyText(viewEntry.text); });
  if(pvCopyHit) pvCopyHit.addEventListener('click', function(){ if(viewEntry) copyText(hitText(viewEntry) || viewEntry.text.slice(0, 1200)); });
  if(pvOpen) pvOpen.addEventListener('click', function(){ if(viewEntry) openFile(viewEntry); });

  /* ── 통합검색 카드(search.js)와 맞물리는 고리 ── */
  window.__pcOpen = function(){
    if(pcOn && files.length){ if(lastQuery) runSearch(); else showIntro(); }
    if(!files.length) showIntro();
    if(pcOn){ try{ qEl.focus({ preventScroll:true }); }catch(e){ try{ qEl.focus(); }catch(e2){} } }
  };
  window.__pcClose = function(){ closePreview(); };
  window.__pcMode = function(){ return pcOn; };
  window.__pcEsc = function(){ return closePreview(); };
  window.__pcKey = function(e){
    if(!pcOn) return false;
    var k = e.key || '';
    var viewOpen = !!pv && !pv.hidden;
    if(k === 'Escape' && closePreview()) return true;
    if((e.ctrlKey || e.metaKey) && (k === 'k' || k === 'K') && viewOpen){
      e.preventDefault(); e.stopPropagation(); closePreview(); return true;
    }
    if(document.activeElement === qEl) return false;   /* 입력창은 자기 keydown 이 처리 */
    if(k === 'ArrowDown' && viewOpen) return true;
    if(results.length && (k === 'ArrowDown' || k === 'ArrowUp')){
      e.preventDefault(); e.stopPropagation();
      sel = (sel + (k === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      syncSel();
      return true;
    }
    if(k === 'Enter' && viewOpen) return true;
    return false;
  };

  /* ── 확인용 손잡이 (자동 점검) ── */
  window.__pcTest = {
    reset: function(list){
      scanSeq++;
      files = []; results = []; sel = -1; textChars = 0;
      folderName = '테스트 폴더';
      var jobs = (list || []).map(function(o){
        var data = o.bytes ? new Uint8Array(o.bytes) : (o.text != null ? o.text : '');
        var f = new File([data], o.name);
        var e = makeEntry(o.name, o.path || o.name, f);
        files.push(e);
        if(o.text != null){ e.text = o.text; e.nText = norm(o.text); e.state = 'text'; return null; }
        return extractEntry(e).catch(function(){});
      });
      return Promise.all(jobs).then(function(){
        files.sort(function(a, b){ return a.path.localeCompare(b.path); });
        updateCount();
        showIntro();
        return files.length;
      });
    },
    mode: setMode,
    /* 폴더 손잡이를 그대로 넣어 재귀 스캔을 확인할 수 있게 (자동 점검용) */
    scan: function(h){ return scanHandle(h); },
    search: function(q){ qEl.value = q; runSearch(); return results.length; },
    view: function(i){ if(results[i]) openPreview(results[i].e); },
    state: function(){
      return {
        mode: pcOn,
        n: files.length,
        q: qEl.value,
        rows: results.slice(0, 12).map(function(r){ return r.e.path + ' :: ' + r.e.state; })
      };
    }
  };
})();
