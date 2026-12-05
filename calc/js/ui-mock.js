
/*!
 * 똑똑수첩 · One UI 미니 목업 (v98)
 * ─ 모니터 촬영 사진 대신, 화면과 같은 결의 벡터 목업을 그립니다.
 *    .um[data-mock] 자리에 SVG 를 채웁니다.
 *    누르면 라이트박스에서 화면 가득 크게(벡터라 아무리 키워도 선명).
 */
(function (root) {
  'use strict';

  /* ─────────── 색 ─────────── */
  var C = {
    ink: '#16202E', ink2: '#3B4C66', faint: '#93A1B4', line: '#E6ECF5',
    card: '#F2F6FD', accent: '#1E56C4', accent2: '#3B76E8', soft: '#E7EFFD',
    red: '#E5484D', green: '#22A552', amber: '#E8A317',
    dk: '#0B1018', dkTop: '#151D2A', dkTxt: '#EAF0FA', dkSub: '#93A3BA', dkLine: '#25303F',
    on: '#1E56C4', off: '#C3CFDF'
  };
  var FR = 11;                 /* 화면 모서리 */
  var seq = 0;
  function nid() { return 'umk' + (++seq); }
  function n(v) { return Math.round(v * 10) / 10; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* 글자 폭 어림 — 한글 1.0 · 숫자 0.58 · 대문자 0.66 · 그 외 0.53 */
  function tw(s, fs) {
    var w = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i), ch = s.charAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) w += fs * 1.04;
      else if (c >= 0x3130 && c <= 0x318F) w += fs * 0.92;
      else if (' .,:;·|!\''.indexOf(ch) >= 0) w += fs * 0.3;
      else if (c >= 0x30 && c <= 0x39) w += fs * 0.58;
      else if (c >= 0x41 && c <= 0x5A) w += fs * 0.66;
      else w += fs * 0.53;
    }
    return w;
  }
  function fit(s, maxW, fs) {
    s = String(s);
    if (tw(s, fs) <= maxW) return s;
    var t = s;
    while (t.length > 1 && tw(t + '…', fs) > maxW) t = t.slice(0, -1);
    return t + '…';
  }
  function wrap(s, maxW, fs) {
    var out = [], line = '';
    String(s).split(/\s+/).forEach(function (word) {
      if (!word) return;
      var t = line ? line + ' ' + word : word;
      if (line && tw(t, fs) > maxW) {
        out.push(line);
        while (tw(word, fs) > maxW) {
          var k = word.length;
          while (k > 1 && tw(word.slice(0, k), fs) > maxW) k--;
          out.push(word.slice(0, k));
          word = word.slice(k);
        }
        line = word;
      } else line = t;
    });
    if (line) out.push(line);
    return out;
  }

  /* ─────────── 도형 ─────────── */
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + n(x) + '" y="' + n(y) + '" font-size="' + (o.fs || 9) +
      '" font-weight="' + (o.fw || 700) + '" fill="' + (o.fill || C.ink) + '"' +
      (o.an ? ' text-anchor="' + o.an + '"' : '') +
      (o.ls != null ? ' letter-spacing="' + o.ls + '"' : '') +
      (o.op != null ? ' opacity="' + o.op + '"' : '') + '>' + esc(s) + '</text>';
  }
  function R(x, y, w, h, o) {
    o = o || {};
    var r = o.r == null ? 5 : o.r;
    return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) +
      '" rx="' + r + '" fill="' + (o.fill || 'none') + '"' +
      (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 1) + '"' : '') +
      (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') +
      (o.op != null ? ' opacity="' + o.op + '"' : '') + '/>';
  }
  function L(x1, y1, x2, y2, o) {
    o = o || {};
    return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) +
      '" stroke="' + (o.stroke || C.line) + '" stroke-width="' + (o.sw || 1) + '"' +
      (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function P(d, o) {
    o = o || {};
    return '<path d="' + d + '" fill="' + (o.fill || 'none') + '"' +
      (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 1) + '"' : '') +
      (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') +
      ' stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function Ci(cx, cy, r, o) {
    o = o || {};
    return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + (o.fill || 'none') + '"' +
      (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 1) + '"' : '') + '/>';
  }

  function tg(x, y, on, w) {                       /* 토글 스위치 */
    w = w || 21; var h = w * 0.57;
    var s = R(x, y, w, h, { r: h / 2, fill: on ? C.on : C.off });
    s += Ci(on ? x + w - h / 2 - 1.3 : x + h / 2 + 1.3, y + h / 2, h / 2 - 2.1, { fill: '#fff' });
    return s;
  }
  function chev(x, y, c, s) {                       /* › */
    s = s || 1;
    return P('M' + n(x - 2 * s) + ' ' + n(y - 3 * s) + 'L' + n(x + 1 * s) + ' ' + n(y) +
      'L' + n(x - 2 * s) + ' ' + n(y + 3 * s), { stroke: c || C.faint, sw: 1.25 });
  }
  function radio(x, y, on, c) {                     /* ◉ */
    var s = Ci(x, y, 4.2, { stroke: on ? (c || C.accent) : '#C2CDDD', sw: 1.2 });
    if (on) s += Ci(x, y, 2.2, { fill: c || C.accent });
    return s;
  }
  function tick(x, y, c) {
    return P('M' + n(x - 3.4) + ' ' + n(y) + 'l2.4 2.5 4.2-5.2', { stroke: c || C.accent, sw: 1.7 });
  }
  function dots(x, y, c) {
    var s = '';
    for (var i = 0; i < 3; i++) s += Ci(x, y - 2.6 + i * 2.6, 0.95, { fill: c || C.ink });
    return s;
  }
  function badge(cx, cy, t, o) {                    /* 빨간 번호 뱃지 */
    o = o || {};
    var r = o.r || 7;
    return Ci(cx, cy, r, { fill: '#E5484D' }) +
      T(cx, cy + 2.7, String(t), { fs: o.fs || 8, fw: 900, fill: '#fff', an: 'middle' });
  }
  function hlbox(x, y, w, h) {                      /* 빨간 점선 강조 */
    return R(x, y, w, h, { r: 3.5, stroke: '#E5484D', sw: 1.1, dash: '3.4 2.4' });
  }
  function arrowRight(x, y, s) {                    /* 파란 진행 화살표 */
    s = s || 4.6;
    return P('M' + n(x - s) + ' ' + n(y - s) + 'L' + n(x + s * 0.9) + ' ' + n(y) +
      'L' + n(x - s) + ' ' + n(y + s) + 'Z', { fill: '#8FAEE8' });
  }

  /* ─────────── 폰 한 대 ─────────── */
  function statusBar(W, dark) {
    var c = dark ? '#94A5BE' : '#96A3B4';
    var s = T(7, 9.4, '12:08', { fs: 5.6, fw: 700, fill: c });
    s += P('M' + (W - 30) + ' 6.4a3.2 3.2 0 0 1 4.4 0M' + (W - 32) + ' 8.6a5.6 5.6 0 0 1 8.8 0', { stroke: c, sw: 0.9 });
    s += R(W - 21, 5.4, 7.6, 4, { r: 1.1, stroke: c, sw: 0.7 });
    s += R(W - 20, 6.2, 5.4, 2.4, { r: 0.5, fill: c });
    return s;
  }
  function appBar(W, y, title, o) {
    o = o || {};
    var dark = o.dark, h = o.h || 24;
    var s = R(0, y, W, h, { r: 0, fill: dark ? C.dkTop : '#F3F7FD' });
    s += L(0, y + h, W, y + h, { stroke: dark ? C.dkLine : '#E7EDF6' });
    if (o.back !== false) s += P('M10.5 ' + (y + 8.4) + 'l-4 4.2 4 4.2', { stroke: dark ? C.dkTxt : C.ink, sw: 1.4 });
    s += T(o.back === false ? 9 : 17.5, y + 15.6, fit(title, W - (o.back === false ? 18 : 30) - (o.menu ? 12 : 0), o.fs || 8.2),
      { fs: o.fs || 8.2, fw: 900, fill: dark ? C.dkTxt : C.ink });
    if (o.menu) s += dots(W - 11, y + 12, dark ? C.dkTxt : C.ink);
    return s;
  }
  function tabbar(W, y, dark) {
    var s = R(0, y, W, 16, { r: 0, fill: dark ? C.dkTop : '#F7FAFF' });
    s += L(0, y, W, y, { stroke: dark ? C.dkLine : '#E7EDF6' });
    ['◁', '○', '▷'].forEach(function (g, i) {
      s += T(W / 2 + (i - 1) * 26, y + 11, g, { fs: 7, fw: 700, fill: dark ? '#5C6D86' : '#B4C0D0', an: 'middle' });
    });
    return s;
  }

  /* 행 목록 — 높이를 계산하며 그립니다 */
  function rowH(r) {
    if (r.k === 'gap') return r.h == null ? 6 : r.h;
    if (r.k === 'sec') return 15;
    if (r.k === 'note') return 0;                       /* 따로 계산 */
    if (r.k === 'box') return (r.h || 30) + 8;
    if (r.k === 'kv') return (r.s ? 25 : 20) + (r.pad || 0);
    if (r.k === 'inp') return 26;
    if (r.k === 'btn') return 30;
    if (r.k === 'keys') return 92;
    if (r.k === 'apps') return 0;                        /* 따로 계산 */
    if (r.k === 'tiles') return 0;
    if (r.k === 'chart') return r.h || 34;
    if (r.k === 'custom') return r.h || 24;
    return (r.s ? 25 : 21) + (r.pad || 0);
  }

  function drawRows(y0, W, list, dark) {
    var y = y0, svg = '', badges = [];
    list.forEach(function (r) {
      if (!r.k) r.k = 'kv';
      var h, s = '';
      if (r.k === 'gap') { y += (r.h == null ? 6 : r.h); return; }
      if (r.k === 'sec') {
        svg += T(11, y + 8, r.t, { fs: 7.2, fw: 900, fill: dark ? '#7FA3E0' : C.accent });
        y += 15; return;
      }
      if (r.k === 'note') {
        var fs = r.fs || 6.8, lh = fs * 1.6, maxW = W - 22;
        wrap(r.t, maxW, fs).forEach(function (ln, i) {
          svg += T(12, y + 7.4 + i * lh, ln, { fs: fs, fw: 600, fill: dark ? C.dkSub : '#75849A' });
        });
        y += wrap(r.t, maxW, fs).length * lh + 5;
        return;
      }
      if (r.k === 'box') {
        var bw = W - 20, bh = r.h || 30;
        s += R(10, y + 2, bw, bh, { r: 7, fill: r.fill || (dark ? '#121A26' : '#F6F9FE'), stroke: r.stroke || (dark ? C.dkLine : C.line) });
        if (r.t) s += T(17, y + 2 + (r.s ? 11 : bh / 2 + 2.8), fit(r.t, bw - 16, r.fs || 8), { fs: r.fs || 8, fw: 800, fill: dark ? C.dkTxt : C.ink });
        if (r.s) s += T(17, y + 2 + 21, r.s, { fs: 6.8, fw: 600, fill: dark ? C.dkSub : '#7C8AA0' });
        if (r.hl) s += hlbox(8, y, bw + 4, bh + 4);
        if (r.badge) badges.push({ y: y + bh / 2 + 2, t: r.badge });
        svg += s; y += bh + 8; return;
      }
      if (r.k === 'kv') {                             /* 라벨 : 값 */
        h = (r.s ? 25 : 20) + (r.pad || 0);
        var rw = W - 26 - (r.tg != null ? 30 : r.chev ? 20 : r.radio != null ? 18 : (r.val ? 34 : 6));
        if (r.s) {
          s += T(11, y + 9, fit(r.t, rw, 7.4), { fs: 7.4, fw: 800, fill: dark ? C.dkTxt : C.ink });
          s += T(11, y + 18.2, fit(r.s, W - 22, 6.3), { fs: 6.3, fw: 600, fill: dark ? C.dkSub : '#7C8AA0' });
        } else {
          s += T(11, y + h / 2 + 2.6, fit(r.t, rw, 7.6), { fs: 7.6, fw: 800, fill: dark ? C.dkTxt : C.ink });
        }
        if (r.val) s += T(W - 10, y + h / 2 + 2.3, r.val, { fs: 7, fw: 800, fill: dark ? C.dkSub : '#8697AB', an: 'end' });
        if (r.tg != null) s += tg(W - 8 - 21, y + h / 2 - 6, r.tg);
        else if (r.chev) s += chev(W - 12, y + h / 2, dark ? C.dkSub : C.faint);
        else if (r.radio != null) s += radio(W - 17, y + h / 2, r.radio);
        if (r.hl) s += hlbox(5, y + 0.5, W - 10, h - 1);
        if (r.badge) badges.push({ y: y + h / 2, t: r.badge });
        if (r.line !== false) s += L(11, y + h, r.full ? W - 6 : W - 11, y + h, { stroke: dark ? C.dkLine : '#EFF3F9' });
        svg += s; y += h; return;
      }
      if (r.k === 'inp') {
        h = 32;
        s += T(11, y + 7, r.t, { fs: 6.4, fw: 700, fill: dark ? C.dkSub : '#7C8AA0' });
        s += R(10, y + 10, W - 20, 15, { r: 4.5, fill: dark ? '#121A26' : '#F5F8FE', stroke: dark ? C.dkLine : C.line });
        s += T(15, y + 20.6, r.v || '', { fs: 7.4, fw: 700, fill: dark ? C.dkTxt : C.ink });
        if (r.eye) s += T(W - 15, y + 20.6, '◉', { fs: 6.6, fill: C.faint, an: 'end' });
        if (r.hl) s += hlbox(7, y + 2, W - 14, 25);
        if (r.badge) badges.push({ y: y + 16, t: r.badge });
        svg += s; y += h; return;
      }
      if (r.k === 'btn') {
        h = 30;
        var items = r.items || [], bw2 = (W - 24 - (items.length - 1) * 6) / items.length;
        items.forEach(function (b, i) {
          var bx = 12 + i * (bw2 + 6);
          s += R(bx, y + 4, bw2, 17, { r: 5, fill: b.primary ? C.accent : (dark ? '#1B2433' : '#EFF3FA') });
          s += T(bx + bw2 / 2, y + 15.4, b.t, { fs: 7.4, fw: 800, an: 'middle', fill: b.primary ? '#fff' : (dark ? C.dkTxt : C.ink2) });
        });
        if (r.hl) { s += hlbox(8, y + 1, W - 16, 23); badges.push({ y: y + 13, t: r.hl }); }
        svg += s; y += h; return;
      }
      if (r.k === 'keys') {                            /* 자판 */
        var rowsK = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
        rowsK.forEach(function (row, ri) {
          var kw = 10.4, x0 = (W - row.length * kw) / 2;
          for (var i = 0; i < row.length; i++) {
            s += R(x0 + i * kw, y + ri * 15, kw - 1.4, 13, { r: 2.6, fill: dark ? '#1A2331' : '#F1F5FC' });
            s += T(x0 + i * kw + (kw - 1.4) / 2, y + ri * 15 + 9, row.charAt(i),
              { fs: 6.2, fw: 700, fill: dark ? C.dkTxt : C.ink2, an: 'middle' });
          }
        });
        svg += s; y += 62; return;
      }
      if (r.k === 'apps') {
        var cols = r.cols || 4, cell = (W - 16) / cols, rowsN = Math.ceil(r.items.length / cols);
        r.items.forEach(function (a, i) {
          var cx = 8 + (i % cols) * cell + cell / 2, cy = y + 12 + Math.floor(i / cols) * (cell + 13);
          s += appIcon(cx, cy, cell * 0.6, a);
          s += T(cx, cy + cell * 0.6 / 2 + 9, fit(a.t, cell - 2, 5.6), { fs: 5.6, fw: 700, fill: dark ? C.dkSub : '#5C6C82', an: 'middle' });
        });
        if (r.hlIdx != null) {
          var i2 = r.hlIdx, cx2 = 8 + (i2 % cols) * cell + cell / 2, cy2 = y + 12 + Math.floor(i2 / cols) * (cell + 13);
          s += R(cx2 - cell * 0.36, cy2 - cell * 0.36, cell * 0.72, cell * 0.72, { r: 8, stroke: '#E5484D', sw: 1.1, dash: '3.2 2.2' });
          badges.push({ y: cy2, t: r.hlBadge || r.hlIdx + 1 });
        }
        svg += s; y += rowsN * (cell + 13) + 6; return;
      }
      if (r.k === 'tiles') {                           /* 빠른 설정 타일 */
        var cols2 = 3, cell2 = (W - 18) / cols2, rows2 = Math.ceil(r.items.length / cols2);
        r.items.forEach(function (a, i) {
          var tx = 3 + (i % cols2) * cell2, ty = y + Math.floor(i / cols2) * (cell2 + 4);
          s += R(tx, ty, cell2 - 4, cell2 - 4, { r: 9, fill: a.on ? C.accent : (dark ? '#1B2433' : '#EDF2FA') });
          s += Ci(tx + (cell2 - 4) / 2, ty + (cell2 - 4) / 2 - 3, 4.6, { fill: a.on ? '#fff' : (dark ? '#63758F' : '#B7C4D6') });
          s += T(tx + (cell2 - 4) / 2, ty + (cell2 - 4) - 4, fit(a.t, cell2 - 8, 5.1), { fs: 5.1, fw: 800, an: 'middle', fill: a.on ? '#fff' : (dark ? C.dkSub : '#6C7C92') });
          if (a.hl) s += hlbox(tx - 1, ty - 1, cell2 - 2, cell2 - 2);
        });
        svg += s; y += rows2 * (cell2 + 4) + 4; return;
      }
      if (r.k === 'chart') {                           /* 막대 그래프 */
        var hh = r.h || 34, bwid = 3.2, gap = 1.4, cnt = Math.floor((W - 20) / (bwid + gap));
        s += R(9, y, W - 18, hh, { r: 5, fill: dark ? '#121A26' : '#F5F8FE', stroke: dark ? C.dkLine : C.line });
        for (var i3 = 0; i3 < cnt; i3++) {
          var v = 0.18 + Math.abs(Math.sin(i3 * 0.7) * 0.62 + Math.cos(i3 * 0.31) * 0.2);
          if (v > 0.95) v = 0.92;
          var col = v > 0.7 ? '#E0549B' : v > 0.45 ? '#22A552' : '#2563EB';
          s += R(11 + i3 * (bwid + gap), y + hh - 2 - (hh - 6) * v, bwid, (hh - 6) * v, { r: 1, fill: col, op: 0.9 });
        }
        svg += s; y += hh + 4; return;
      }
      if (r.k === 'custom') { if (r.svg) svg += '<g transform="translate(0,' + n(y) + ')">' + r.svg + '</g>'; y += (r.h || 24); return; }
    });
    return { svg: svg, y: y, badges: badges };
  }

  function appIcon(cx, cy, s, a) {
    var x = cx - s / 2, y = cy - s / 2;
    var out = R(x, y, s, s, { r: s * 0.24, fill: a.c || '#3B76E8' });
    if (a.g) out += T(cx, cy + s * 0.17, a.g, { fs: s * 0.4, fw: 900, fill: '#fff', an: 'middle' });
    return out;
  }

  function phone(o) {
    o = o || {};
    var W = o.w || 152, dark = !!o.dark;
    var inb = '', y = 0;
    if (o.status !== false) { inb += statusBar(W, dark); y = 15.5; }
    if (o.title != null) {
      inb += appBar(W, y, o.title, { dark: dark, back: o.back, menu: o.menu, fs: o.titleFs, h: o.appH });
      y += (o.appH || 24);
    }
    var body = drawRows(y, W, o.rows || [], dark);
    inb += body.svg; y = body.y;
    if (o.tabbar !== false && o.tabs) { inb += tabbar(W, y + 2, dark); y += 18; }
    var H = Math.max(o.minH || 0, y + (o.padB == null ? 9 : o.padB));
    if (o.over) inb += o.over(W, H, dark);
    if (o.bg) inb = R(0, 0, W, H, { r: 0, fill: o.bg }) + inb;

    var id = nid(), extra = body.badges.length ? 18 : 0;
    var svg = '<defs><clipPath id="' + id + '"><rect x="0" y="0" width="' + W + '" height="' + n(H) + '" rx="' + FR + '"/></clipPath></defs>' +
      R(-1.6, -1.6, W + 3.2, H + 3.2, { r: FR + 2, fill: o.frame || (dark ? '#26313F' : '#D7E1EF') }) +
      R(0, 0, W, H, { r: FR, fill: dark ? C.dk : '#fff' }) +
      '<g clip-path="url(#' + id + ')">' + inb + '</g>';
    body.badges.forEach(function (b) {
      var cy = b.y;
      svg += L(W - 6, cy, W + 3, cy, { stroke: '#E5484D', sw: 0.9, dash: '2 1.6' });
      svg += badge(W + 8.5, cy, b.t);
    });
    return { svg: svg, w: W + extra, h: H + 3, badges: body.badges.length };
  }

  /* ─────────── 조립 ─────────── */
  function col(items, gap) {
    gap = gap == null ? 8 : gap;
    var y = 0, W = 0, svg = '';
    items.forEach(function (it, i) {
      if (i) y += gap;
      svg += '<g transform="translate(0,' + n(y) + ')">' + it.svg + '</g>';
      W = Math.max(W, it.w);
      y += it.h;
    });
    return box(svg, W, y);
  }
  function row(items, opt) {
    opt = opt || {};
    var gap = opt.gap == null ? 14 : opt.gap;
    var x = 0, H = 0, svg = '', W = 0, labelH = 0;
    items.forEach(function (it) { if (it.label) labelH = 14; });
    items.forEach(function (it, i) {
      if (i) x += gap;
      svg += '<g transform="translate(' + n(x) + ',0)">' + it.svg + '</g>';
      if (it.label) svg += T(x + (it.w - (it.badgeW || 0)) / 2, it.h + 10.5, it.label,
        { fs: 7.2, fw: 800, fill: C.faint, an: 'middle' });
      W = x + it.w;
      H = Math.max(H, it.h + (it.label ? labelH : 0));
      x += it.w;
    });
    return box(svg, W, H);
  }
  function box(svg, w, h) {
    return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n(w + 2) + ' ' + n(h + 2) +
      '" width="' + n(w + 2) + '" height="' + n(h + 2) + '" font-family="-apple-system,BlinkMacSystemFont,\'Malgun Gothic\',\'Apple SD Gothic Neo\',\'Noto Sans KR\',sans-serif">' +
      '<g transform="translate(1,1)">' + svg + '</g></svg>', w: w + 2, h: h + 2 };
  }

  /* 다이얼로그 카드 (화면 위에 겹쳐 그림) */
  function dialogCard(W, H, o) {
    var pad = 9, w = Math.min(W - 16, o.w || 132), x = (W - w) / 2;
    var lines = [];
    (o.lines || []).forEach(function (t) { lines = lines.concat(wrap(t, w - pad * 2, 7)); });
    var bodyH = lines.length * 10.4;
    var btnH = o.ok || o.cancel ? 24 : 0;
    var h = 12 + (o.title ? 12 : 0) + bodyH + (o.extra ? (o.extraH || 12) : 0) + btnH + 10;
    var y = o.y != null ? o.y : Math.max(24, (H - h) * 0.34);
    var s = R(0, 0, W, H, { r: 0, fill: '#0A1020', op: o.dim == null ? 0.45 : o.dim });
    s += R(x, y, w, h, { r: 10, fill: o.dark ? '#151D2A' : '#fff', stroke: o.dark ? '#2A3648' : '#E3EAF4' });
    var ty = y + 14;
    if (o.title) {
      s += T(W / 2, ty + 1, o.title, { fs: 8, fw: 900, an: 'middle', fill: o.dark ? C.dkTxt : C.ink });
      ty += 12;
    }
    lines.forEach(function (ln, i) {
      s += T(W / 2, ty + 8 + i * 10.4, ln, { fs: 7, fw: 600, an: 'middle', fill: o.dark ? C.dkSub : '#6D7B90' });
    });
    ty += bodyH;
    if (o.extra) { s += o.extra(W, ty, w, x); ty += (o.extraH || 12); }
    if (btnH) {
      var bw = w - pad * 2, half = (bw - 6) / 2;
      var by = y + h - btnH - 4;
      if (o.cancel) {
        s += R(x + pad, by, o.ok ? half : bw, 18, { r: 5, fill: o.dark ? '#1B2433' : '#EFF3FA' });
        s += T(x + pad + (o.ok ? half : bw) / 2, by + 12, o.cancel, { fs: 7.2, fw: 800, an: 'middle', fill: o.dark ? C.dkTxt : C.ink2 });
      }
      if (o.ok) {
        var ox = x + pad + half + 6;
        s += R(ox, by, half, 18, { r: 5, fill: C.accent });
        s += T(ox + half / 2, by + 12, o.ok, { fs: 7.2, fw: 800, an: 'middle', fill: '#fff' });
        if (o.okHl) s += hlbox(ox - 2, by - 2, half + 4, 22);
      }
      if (o.okHl) s += badge(W / 2 + w / 2 - 2, by + 9, o.okHl);
    }
    if (o.badgeTop) s += badge(x + w - 2, y + 2, o.badgeTop);
    return s;
  }

  /* ─────────── 목업 사전 ─────────── */
  var M = {};

  /* ══════ 개발자 옵션 ══════ */

  M['dgo-basic'] = function () {
    return row([phone({
      dark: true, title: '개발자 옵션', rows: [
        { t: '화면 켜짐 상태 유지', s: 'Stay awake', tg: 1, hl: true },
        { t: '블루투스 HCI 스누프 로그 사용', s: 'Enable Bluetooth HCI snoop log', tg: 0 },
        { t: 'OEM 잠금 해제', s: 'OEM unlocking', tg: 0 },
        { t: '빠른 설정 개발자 타일', s: 'Quick settings developer tiles', chev: true },
        { t: 'USB 디버깅', s: 'USB debugging', tg: 0 },
        { k: 'note', t: '충전 중에는 화면이 꺼지지 않습니다.' }
      ]
    })]);
  };

  M['dgo-tiles'] = function () {
    return row([phone({
      dark: true, title: '빠른 설정 개발자 타일', rows: [
        { t: '동기화', tg: 1 },
        { t: '레이아웃 범위 표시', tg: 0 },
        { t: '프로필 HWUI 렌더링', tg: 1 },
        { t: 'RTL 레이아웃 방향 강제 적용', tg: 0 },
        { t: '창 애니메이션 배율', tg: 1 },
        { t: 'Winscope trace', tg: 0 },
        { t: 'Sensors Off', tg: 0 },
        { t: '무선 디버깅', tg: 1 }
      ]
    })]);
  };

  M['dgo-shade'] = function () {
    return row([phone({
      w: 152, dark: true, title: null, status: false, rows: [
        { k: 'custom', h: 18, svg: T(10, 13, '12:08', { fs: 8, fw: 800, fill: C.dkTxt }) + T(142, 13, '6월 3일 목', { fs: 5.8, fw: 700, fill: C.dkSub, an: 'end' }) },
        { k: 'custom', h: 14, svg: R(10, 2, 132, 7, { r: 4, fill: '#1B2433' }) + R(10, 2, 96, 7, { r: 4, fill: '#5C7FC0' }) },
        { k: 'tiles', items: [
          { t: '동기화', on: 1 }, { t: '레이아웃 범위', on: 0 }, { t: '프로필 HWUI', on: 1 },
          { t: 'RTL 레이아웃', on: 0 }, { t: '창 애니메이션', on: 1 }, { t: '무선 디버깅', on: 1, hl: 1 }
        ] },
        { k: 'note', t: '켠 타일만 상태바에 보입니다.' }
      ], padB: 8
    })]);
  };

  function radioScreen(title, opts, sel) {
    return phone({
      dark: true, title: title, back: false, titleFs: 7.4, rows: [
        { k: 'custom', h: 10, svg: '' }
      ].concat(opts.map(function (t, i) {
        return {
          k: 'custom', h: 24,
          svg: radio(139, 12, i === sel, '#4F8BFF') +
            T(15, 15.4, t, { fs: i === sel ? 7.6 : 7.4, fw: i === sel ? 900 : 700, fill: i === sel ? '#7FB0FF' : C.dkTxt })
        };
      })).concat([{ k: 'note', t: '지원하지 않는 값은 흐리게 보입니다.' }]),
      padB: 12
    });
  }
  M['dgo-bt-rate'] = function () { return row([radioScreen('블루투스 오디오 샘플링 비율', ['시스템 설정 사용 (기본)', '44.1kHz', '48.0kHz', '88.2kHz', '96.0kHz'], 1)]); };
  M['dgo-bt-bits'] = function () { return row([radioScreen('블루투스 오디오 샘플당 비트', ['시스템 설정 사용 (기본)', '16비트/샘플', '24비트/샘플', '32비트/샘플'], 2)]); };
  M['dgo-bt-codec'] = function () { return row([radioScreen('블루투스 오디오 코덱 실행', ['SBC', 'AAC', 'aptX', 'LDAC', 'Scalable Codec'], 3)]); };

  M['dgo-wifi'] = function () {
    return row([phone({
      dark: true, title: '네트워크', rows: [
        { k: 'sec', t: 'Wi-Fi' },
        { t: 'Wi-Fi 상세 로깅 사용', s: 'Wi-Fi verbose logging', tg: 1, hl: true },
        { t: 'Wi-Fi 스캔 쓰로틀링', s: 'Wi-Fi scan throttling', tg: 1 },
        { t: '강화된 Wi-Fi MAC 무작위', s: 'Wi-Fi enhanced MAC', tg: 1 },
        { k: 'note', t: 'AP 정보(RSSI · 대역폭 · MAC · RX/TX)를 표시합니다.' }
      ]
    })]);
  };

  M['dgo-touch'] = function () {
    var p = phone({
      title: '설정', back: false, rows: [
        { t: '연결', chev: true },
        { t: 'Wi-Fi', val: 'Home_5G' },
        { t: '블루투스', val: '켜짐' },
        { t: '디스플레이', chev: true },
        { t: '잠금화면', chev: true },
        { t: '생체 인식 및 보안', chev: true }
      ],
      over: function (W, H) {
        var s = '';
        /* 레이아웃 범위 — 행마다 경계선 */
        [39.5, 60.5, 81.5, 102.5, 123.5, 144.5].forEach(function (yy, i) {
          s += R(3, yy, W - 6, 20, { r: 2, stroke: i % 2 ? '#E0549B' : '#3B76E8', sw: 0.7, dash: '2 1.6', op: 0.85 });
        });
        /* 표면 업데이트 — 분홍 플래시 */
        s += R(6, 60.5, W - 12, 20, { r: 3, fill: '#FF7BC0', op: 0.3 });
        /* 탭한 항목 — 하얀 점 + 파문 */
        s += Ci(58, 113, 8.5, { stroke: '#fff', sw: 1, op: 0.9 }) + Ci(58, 113, 3.4, { fill: '#fff' });
        /* 포인터 위치 — 상단 좌표 바 + 십자선 */
        s += R(0, 0, W, 11, { r: 0, fill: '#111820', op: 0.92 });
        s += T(5, 8, 'X 512  Y 843  P 1.00', { fs: 5.6, fw: 800, fill: '#7CFF9A' });
        s += L(58, 11, 58, H, { stroke: '#FF3B6B', sw: 0.8, dash: '2 2' });
        s += L(0, 113, W, 113, { stroke: '#FF3B6B', sw: 0.8, dash: '2 2' });
        return s;
      }
    });
    var legend = {
      w: 152, h: 0, svg: '', label: ''
    };
    var items = [
      { c: '#fff', s: '#B9C5D6', t: '탭한 항목' },
      { c: '#FF3B6B', t: '포인터 위치' },
      { c: '#FF7BC0', t: '표면 업데이트' },
      { c: '#3B76E8', t: '레이아웃 범위' }
    ];
    var svg = '', y = 0;
    items.forEach(function (it, i) {
      var x = (i % 2) * 78, yy = Math.floor(i / 2) * 13;
      svg += R(x, yy + 1, 7, 7, { r: 2, fill: it.c, stroke: it.s || it.c, op: it.c === '#fff' ? 1 : 0.85 });
      svg += T(x + 10, yy + 7, it.t, { fs: 6.6, fw: 800, fill: C.ink2 });
    });
    legend.svg = svg; legend.h = 26; legend.w = 158;
    return col([p, legend], 6);
  };

  M['dgo-dissim'] = function () {
    return row([phone({
      title: '설정', rows: [
        { t: '디스플레이', chev: true },
        { t: '잠금화면', chev: true },
        { t: '생체 인식 및 보안', chev: true },
        { t: '개발자 옵션', chev: true }
      ],
      over: function (W, H) {
        var s = R(10, 68, W - 40, 74, { r: 6, fill: '#DCE8FA', stroke: '#3B76E8', sw: 1 });
        s += R(14, 72, W - 66, 8, { r: 2, fill: '#3B76E8', op: 0.35 });
        s += R(14, 84, W - 80, 5, { r: 2, fill: '#3B76E8', op: 0.22 });
        s += R(14, 92, W - 72, 5, { r: 2, fill: '#3B76E8', op: 0.22 });
        s += T(14, 138, '1080p 보조 디스플레이', { fs: 6.4, fw: 900, fill: '#1E56C4' });
        return s;
      }
    })]);
  };

  M['dgo-dismenu'] = function () {
    return row([phone({
      title: '개발자 옵션', rows: [
        { t: '보조 디스플레이 시뮬레이션', val: '1080p', hl: true },
        { t: '최소 너비', val: '411 dp' },
        { t: '디스플레이 컷아웃 시뮬레이션', val: '기본' },
        { t: '화면 재생률 표시', tg: 0 }
      ],
      over: function (W, H) {
        var s = R(0, 0, W, H, { r: 0, fill: '#0A1020', op: 0.3 });
        var y = 44, w = W - 26, x = 13;
        s += R(x, y, w, 58, { r: 8, fill: '#fff', stroke: '#E3EAF4' });
        ['사용 안 함', '720p', '1080p', '4K'].forEach(function (t, i) {
          var on = i === 2;
          s += T(x + 9, y + 15 + i * 12, t, { fs: 7, fw: on ? 900 : 700, fill: on ? C.accent : C.ink2 });
          if (on) s += tick(x + w - 12, y + 12 + i * 12, C.accent);
        });
        return s;
      }
    })]);
  };

  M['dgo-refresh'] = function () {
    return row([phone({
      title: '개발자 옵션', rows: [
        { t: '화면 재생률 표시', s: 'Show refresh rate', tg: 1, hl: true },
        { t: '설정 앱에 화면 오버레이 허용', s: 'Allow screen overlays on Settings', tg: 1 },
        { k: 'note', t: '화면 왼쪽 위에 지금 주파수(Hz)가 떠 있습니다.' }
      ],
      over: function (W) {
        return R(6, 20, 30, 13, { r: 4, fill: '#111820', op: 0.92 }) +
          T(21, 29, '120', { fs: 8, fw: 900, fill: '#8CFFB0', an: 'middle' });
      }
    })]);
  };

  M['dgo-odmenu'] = function () {
    return row([phone({
      dark: true, title: '개발자 옵션', rows: [
        { t: '보기 업데이트 표시', s: 'Show view updates', tg: 1 },
        { t: 'GPU 오버드로 디버그', s: 'Debug GPU overdraw', val: '오버드로 영역', hl: true },
        { t: '엄격 모드 사용', tg: 0 },
        { t: '프로필 HWUI 렌더링', tg: 0 }
      ],
      minH: 190,
      over: function (W, H) {
        return dialogCard(W, H, {
          dark: true, title: 'GPU 오버드로 디버그', w: 130, extraH: 44,
          lines: [], ok: '', cancel: '',
          extra: function (ww, ty, dw, dx) {
            var s = '';
            ['사용 안 함', '오버드로 영역 표시', '녹색약 영역 표시'].forEach(function (t, i) {
              var on = i === 0;
              s += T(dx + 10, ty + 8 + i * 12, t, { fs: 6.8, fw: on ? 900 : 700, fill: on ? '#7FB0FF' : C.dkTxt });
              if (on) s += tick(dx + dw - 12, ty + 5 + i * 12, '#7FB0FF');
            });
            return s;
          }
        });
      }
    })]);
  };

  M['dgo-odcmp'] = function () {
    function mini(colors, label) {
      var W = 104, H = 172;
      var id = nid();
      var s = '<defs><clipPath id="' + id + '"><rect x="0" y="0" width="' + W + '" height="' + H + '" rx="8"/></clipPath></defs>';
      s += R(-1.4, -1.4, W + 2.8, H + 2.8, { r: 9.6, fill: '#D7E1EF' });
      s += R(0, 0, W, H, { r: 8, fill: '#fff' });
      s += '<g clip-path="url(#' + id + ')">';
      s += R(0, 0, W, 14, { r: 0, fill: '#F1F5FC' });
      s += T(6, 10, label, { fs: 6, fw: 800, fill: '#8794A6' });
      colors.forEach(function (c) {
        s += R(c[0], c[1], c[2], c[3], { r: 2, fill: c[4], op: c[5] == null ? 0.78 : c[5] });
      });
      s += '</g>';
      return { svg: s, w: W + 3, h: H + 3 };
    }
    var heavy = mini([
      [6, 22, 92, 26, '#2563EB'], [14, 34, 60, 12, '#22A552'],
      [6, 54, 92, 30, '#2563EB'], [20, 62, 64, 16, '#22A552'], [30, 70, 40, 8, '#E0549B'],
      [6, 90, 92, 34, '#2563EB'], [12, 96, 70, 20, '#22A552'], [18, 100, 44, 12, '#E0549B'], [24, 104, 18, 6, '#DC3B2E'],
      [6, 130, 92, 36, '#22A552'], [16, 138, 60, 18, '#E0549B'], [26, 144, 26, 8, '#DC3B2E']
    ], '오버드로 많음');
    var light = mini([
      [6, 22, 92, 26, '#2563EB'],
      [6, 54, 92, 30, '#DDE5F0', 0.5],
      [6, 90, 92, 34, '#DDE5F0', 0.5], [12, 96, 60, 12, '#2563EB'],
      [6, 130, 92, 36, '#DDE5F0', 0.5]
    ], '오버드로 적음');
    return row([heavy, light], { gap: 10 });
  };

  M['dgo-hwui'] = function () {
    return row([phone({
      dark: true, title: '개발자 옵션', rows: [
        { k: 'chart', h: 30 },
        { t: '엄격 모드 사용', s: 'Strict mode enabled', tg: 0 },
        { t: '프로필 HWUI 렌더링', s: 'Profile HWUI rendering', tg: 1, hl: true },
        { t: '활동 유지 안 함', s: "Don't keep activities", tg: 0 },
        { t: '백그라운드 프로세스 수 제한', val: '최대 4개' }
      ],
      over: function () { return ''; }
    })]);
  };

  M['dgo-standby'] = function () {
    var left = phone({
      dark: true, title: '개발자 옵션', rows: [
        { t: '대기 앱', s: 'Standby apps', chev: true, hl: true },
        { t: '외부에서 앱 강제 허용', tg: 0 },
        { t: '활동의 크기가 조정 가능하도록', tg: 1 },
        { t: '자유 형식 창 사용', tg: 1 },
        { t: '데스크톱 모드 강제 적용', tg: 1 }
      ]
    });
    var right = phone({
      dark: true, title: '대기 앱', w: 132, rows: [
        { k: 'custom', h: 12, svg: T(11, 9, '앱 상태를 직접 지정', { fs: 6.6, fw: 800, fill: C.dkSub }) },
        { k: 'custom', h: 20, svg: Ci(15, 10, 3, { fill: '#22A552' }) + T(23, 12.6, 'ACTIVE', { fs: 7, fw: 800, fill: C.dkTxt }) + T(120, 12.6, '활동', { fs: 6, fw: 700, fill: C.dkSub, an: 'end' }) },
        { k: 'custom', h: 20, svg: Ci(15, 10, 3, { fill: '#3B76E8' }) + T(23, 12.6, 'WORKING_SET', { fs: 6.4, fw: 800, fill: C.dkTxt }) },
        { k: 'custom', h: 20, svg: Ci(15, 10, 3, { fill: '#E8A317' }) + T(23, 12.6, 'FREQUENT', { fs: 7, fw: 800, fill: C.dkTxt }) },
        { k: 'custom', h: 20, svg: Ci(15, 10, 3, { fill: '#8C9AB0' }) + T(23, 12.6, 'RARE', { fs: 7, fw: 800, fill: C.dkTxt }) }
      ]
    });
    return row([left, right], { gap: 10 });
  };

  M['dgo-split'] = function () {
    function app(y, h, color, title) {
      return R(0, y, 104, h, { r: 0, fill: '#fff' }) + R(0, y, 104, 13, { r: 0, fill: color }) +
        T(6, y + 9, title, { fs: 6, fw: 800, fill: '#fff' }) +
        R(6, y + 19, 92, 6, { r: 2, fill: '#E6ECF5' }) + R(6, y + 29, 62, 6, { r: 2, fill: '#E6ECF5' });
    }
    function mini(parts, label) {
      var W = 104, H = 168, id = nid();
      var s = '<defs><clipPath id="' + id + '"><rect x="0" y="0" width="' + W + '" height="' + H + '" rx="8"/></clipPath></defs>';
      s += R(-1.4, -1.4, W + 2.8, H + 2.8, { r: 9.6, fill: '#D7E1EF' }) + R(0, 0, W, H, { r: 8, fill: '#fff' });
      s += '<g clip-path="url(#' + id + ')">' + R(0, 0, W, 12, { r: 0, fill: '#F1F5FC' });
      parts.forEach(function (p, i) {
        s += app(p[0], p[1], p[2], p[3]);
        if (i < parts.length - 1) s += R(28, p[0] + p[1] - 2, 48, 4, { r: 2, fill: '#243043', op: 0.5 });
      });
      s += '</g>';
      return { svg: s, w: W + 3, h: H + 3, label: label };
    }
    return row([
      mini([[12, 156, '#7C8DB0', '메시지']], '설정 전 — 한 화면'),
      mini([[12, 78, '#7C8DB0', '메시지'], [90, 78, '#9C7CB0', '갤러리']], '설정 후 — 분할 화면')
    ], { gap: 12 });
  };

  M['dgo-desktop'] = function () {
    /* 왼쪽: 데스크톱 모드(창 UI) · 오른쪽: 휴대폰 화면 */
    var W1 = 170, H1 = 122, id = nid();
    var d = '<defs><clipPath id="' + id + '"><rect x="0" y="0" width="' + W1 + '" height="' + H1 + '" rx="6"/></clipPath></defs>';
    d += R(-1.6, -1.6, W1 + 3.2, H1 + 18, { r: 7, fill: '#D7E1EF' });
    d += R(0, 0, W1, H1, { r: 6, fill: '#1B2635' }) + '<g clip-path="url(#' + id + ')">';
    d += R(0, 0, W1, H1, { r: 6, fill: '#EAF1FB' });
    d += R(0, 0, W1, 11, { r: 0, fill: '#DCE6F5' }) + T(6, 8, '데스크톱 모드', { fs: 5.6, fw: 800, fill: '#5A6B85' });
    d += R(6, 16, 74, 46, { r: 4, fill: '#fff', stroke: '#C9D6E8' }) + R(6, 16, 74, 10, { r: 4, fill: '#1E56C4', op: 0.12 }) + T(11, 23, '메시지', { fs: 5.4, fw: 800, fill: '#33455E' });
    d += R(88, 16, 74, 46, { r: 4, fill: '#fff', stroke: '#C9D6E8' }) + R(88, 16, 74, 10, { r: 4, fill: '#1E56C4', op: 0.12 }) + T(93, 23, '갤러리', { fs: 5.4, fw: 800, fill: '#33455E' });
    d += R(6, 70, 156, 42, { r: 4, fill: '#fff', stroke: '#C9D6E8' }) + T(11, 80, '인터넷', { fs: 5.4, fw: 800, fill: '#33455E' });
    d += R(11, 86, 110, 4, { r: 2, fill: '#E6ECF5' }) + R(11, 94, 76, 4, { r: 2, fill: '#E6ECF5' });
    d += '</g>';
    d += R(56, H1 - 2, 58, 5, { r: 2.5, fill: '#9FB0C8' });
    var desk = { svg: d, w: W1 + 3, h: H1 + 18, label: '데스크탑 모드 (창 UI)' };

    var p = phone({
      w: 96, title: '메시지', back: false, status: false, rows: [
        { k: 'custom', h: 40, svg: R(8, 4, 66, 12, { r: 5, fill: '#E9F0FD' }) + R(8, 20, 50, 12, { r: 5, fill: '#E9F0FD' }) },
        { k: 'custom', h: 34, svg: R(8, 2, 80, 14, { r: 5, fill: '#1E56C4', op: 0.15 }) },
        { k: 'note', t: '앱을 휴대폰 화면 그대로' }
      ], padB: 60
    });
    p.label = '휴대폰 화면 (미러링)';
    return row([desk, p], { gap: 12 });
  };

  M['dgo-freeform'] = function () {
    return row([phone({
      title: '자유 형식 창', rows: [
        { k: 'custom', h: 120, svg:
            R(0, 0, 152, 120, { r: 0, fill: '#EAF1FB' }) +
            R(8, 8, 92, 54, { r: 5, fill: '#fff', stroke: '#C9D6E8' }) + R(8, 8, 92, 11, { r: 5, fill: '#1E56C4', op: 0.12 }) +
            T(13, 16, '메시지', { fs: 5.6, fw: 800, fill: '#33455E' }) +
            R(12, 24, 70, 4, { r: 2, fill: '#E6ECF5' }) + R(12, 32, 52, 4, { r: 2, fill: '#E6ECF5' }) +
            R(52, 60, 92, 46, { r: 5, fill: '#fff', stroke: '#C9D6E8' }) + R(52, 60, 92, 11, { r: 5, fill: '#22A552', op: 0.16 }) +
            T(57, 68, '갤러리', { fs: 5.6, fw: 800, fill: '#33455E' }) +
            R(56, 76, 84, 26, { r: 3, fill: '#DCE8FA' }) +
            P('M120 100 C 130 112, 138 100, 142 108', { stroke: '#E5484D', sw: 1.1, dash: '3 2' }) +
            P('M136 104l6 4-7 1Z', { fill: '#E5484D' })
        },
        { k: 'note', t: '창을 끌어 옮기고 모서리로 크기를 조정합니다.' }
      ], padB: 8
    })]);
  };

  M['dgo-shortcut'] = function () {
    return row([phone({
      dark: true, title: '개발자 옵션', rows: [
        { t: 'Shortcut manager API 통화제한 초기화', s: 'Reset the Shortcutmanager API Call limit', chev: true, hl: true },
        { t: '로깅 레벨', s: 'Logger level', val: 'Verbose' },
        { t: '세션당 최대 요청 횟수', s: 'Max request per session', val: '10' },
        { k: 'note', t: '세션 = 명령 입력부터 응답 출력까지' }
      ]
    })]);
  };

  /* ══════ 보안솔루션해제 (수리 모드) ══════ */

  M['sec-retail-a'] = function () {
    return row([phone({
      dark: true, w: 148, title: null, status: true, bg: '#080B11', rows: [
        { k: 'custom', h: 40, svg: T(74, 18, 'SAMSUNG', { fs: 11, fw: 900, fill: '#F2F5FA', an: 'middle' }) + T(74, 30, 'RETAIL MODE PLATFORM', { fs: 6.4, fw: 800, fill: '#C9D6E8', an: 'middle' }) },
        { k: 'note', t: 'This application is intended solely for retail display devices.' },
        { k: 'note', t: 'Do not activate this application unless you are an employee of an authorized partner.' },
        { k: 'custom', h: 12, svg: '' },
        { k: 'box', h: 26, t: 'Store Setting', hl: true, badge: 1, fill: '#1A2331', stroke: '#3A4658', fs: 8.4 },
        { k: 'note', t: '진열 폰 관리 메뉴로 들어갑니다.' }
      ], padB: 16
    })]);
  };

  M['sec-retail-b'] = function () {
    return row([phone({
      dark: true, w: 148, title: 'Samsung Retail Mode', back: false, rows: [
        { k: 'custom', h: 16, svg: T(74, 12, 'SAMSUNG', { fs: 8, fw: 900, fill: '#E8EEF9', an: 'middle' }) },
        { k: 'custom', h: 16, svg: T(74, 12, 'Authentication', { fs: 8, fw: 900, fill: '#7FB0FF', an: 'middle' }) },
        { k: 'custom', h: 26, svg: T(74, 10, 'Please enter the password', { fs: 6.4, fw: 700, fill: '#C6D2E4', an: 'middle' }) + T(74, 21, '••••••••', { fs: 8, fw: 900, fill: '#EAF0FA', an: 'middle' }) },
        { k: 'box', h: 16, t: 'Retail-9102', badge: 2, hl: true, fill: '#2A1216', stroke: '#E5484D', fs: 8.4 },
        { k: 'btn', items: [{ t: 'CANCEL' }, { t: 'OK', primary: true }] },
        { k: 'keys' }
      ], padB: 8
    })]);
  };

  M['sec-retail-c'] = function () {
    return row([phone({
      dark: true, title: 'Samsung Retail Mode', rows: [
        { t: 'RMS Registration', s: 'Device Registration on Rms' },
        { t: 'Display Mode Setting', s: 'Deactivate, Switch, etc.' },
        { t: 'Screensaver Settings', s: 'Handle screensaver setting' },
        { t: 'Restore Settings', s: 'Account, Application, etc.', hl: true, badge: 3 },
        { t: 'Take bug report', s: 'Extract device log info' },
        { t: 'Device details', s: 'Compact details of device' }
      ]
    })]);
  };

  M['sec-retail-d'] = function () {
    return row([phone({
      dark: true, title: 'Samsung Retail Mode', menu: true, rows: [
        { t: 'Account settings', s: 'Select accounts configured by store', hl: true, badge: 4 },
        { t: 'Application settings', s: 'Select application to be white listed' },
        { t: 'Allow Mobile Data' },
        { k: 'note', t: '우측 상단 ⋮ (More) → Device Info' }
      ]
    })]);
  };

  M['sec-retail-e'] = function () {
    return row([phone({
      dark: true, title: 'Samsung Retail Mode', rows: [
        { t: 'RETAIL MODE CLIENT APP', s: 'com.Samsung.rms.retailagent.global', hl: true, badge: 5 },
        { t: 'SERVER SYNC DATE/TIME', s: '2025-05-15T06:02:21' },
        { t: 'MANUFACTURER', s: 'SAMSUNG' },
        { t: 'NAME', s: 'Galaxy Z Flip6' },
        { t: 'Carrier', s: 'KOO' }
      ]
    })]);
  };

  M['sec-retail-f'] = function () {
    return row([phone({
      dark: true, title: 'Samsung Retail Mode', rows: [
        { t: 'RETAIL MODE CLIENT APP', s: '5회 연속 터치', hl: true, badge: 6 },
        { t: 'SERVER SYNC DATE/TIME', s: '2025-05-15T06:02:21' },
        { t: 'MANUFACTURER', s: 'SAMSUNG' },
        { t: 'Developer options', s: 'Allow Developer mode', hl: true, badge: 7 }
      ],
      over: function () { return ''; }
    })]);
  };

  M['sec-retail-g'] = function () {
    return row([phone({
      dark: true, title: 'Developer options', rows: [
        { t: 'Enable Test mode', tg: 0 },
        { t: 'Allow Developer Mode', s: '개발자 모드 허용', tg: 1, hl: true, badge: 8 },
        { t: 'Collect logs and CPU usage', tg: 0 },
        { k: 'note', t: 'OQC 중 TSP Self Test 에서 화면 꺼짐 → M729Q16K8545' }
      ]
    })]);
  };

  M['sec-life-a'] = function () {
    return row([phone({
      title: '기기 관리자 앱', rows: [
        { k: 'note', t: '기기 관리자 앱은 분실폰 도난·초기화를 막고, 일부 앱은 기기 관리 권한이 필요합니다.' },
        { t: 'Outlook 정책', tg: 0 },
        { t: 'V3 Mobile Security', tg: 0 },
        { t: 'Windows와 연결', tg: 0 },
        { t: '내 기기 찾기', tg: 0 },
        { t: '삼성생명 앱 스토어', tg: 1, hl: true, badge: 1 }
      ]
    })]);
  };

  M['sec-life-b'] = function () {
    return row([phone({
      title: null, back: false, status: true, rows: [
        { k: 'apps', cols: 4, items: [
          { t: '전화', c: '#2FA84F', g: 'T' }, { t: '메시지', c: '#3B76E8', g: 'M' }, { t: '인터넷', c: '#4A5C78', g: 'I' }, { t: '카메라', c: '#2B3444', g: 'C' },
          { t: '갤러리', c: '#D2558B', g: 'G' }, { t: '설정', c: '#7C8CA8', g: 'S' }, { t: '삼성생명 앱스토어', c: '#1E56C4', g: '생' }, { t: '계산기', c: '#5B8DEF', g: '=' }
        ], hlIdx: 6, hlBadge: 2 },
        { k: 'custom', h: 26, svg: R(30, 2, 92, 20, { r: 6, fill: '#FFF3C4', stroke: '#E8A317', sw: 0.9 }) + T(76, 15.5, '실행', { fs: 8.4, fw: 900, fill: '#8A6100', an: 'middle' }) + P('M66 12l8 0m-4 -4l0 8', { stroke: '#E8A317', sw: 1.4 }) },
        { k: 'note', t: '앱 스토어를 열어 설치된 앱을 삭제합니다.' }
      ], padB: 10
    })]);
  };

  M['sec-fl-a'] = function () {
    return row([phone({
      title: null, back: false, rows: [
        { k: 'apps', cols: 4, items: [
          { t: '전화', c: '#2FA84F', g: 'T' }, { t: '메시지', c: '#3B76E8', g: 'M' }, { t: '인터넷', c: '#4A5C78', g: 'I' }, { t: '카메라', c: '#2B3444', g: 'C' },
          { t: 'YouTube', c: '#D93025', g: 'Y' }, { t: '지도', c: '#E8A317', g: 'M' }, { t: '설정', c: '#7C8CA8', g: 'S' }, { t: '자녀 보호 기능', c: '#3B6FE0', g: 'F' }
        ], hlIdx: 7, hlBadge: 1 },
        { k: 'note', t: '자녀 보호 기능(Family Link) 앱을 엽니다.' }
      ]
    })]);
  };

  M['sec-fl-b'] = function () {
    return row([phone({
      title: '자녀 보호 기능', menu: true, rows: [
        { k: 'custom', h: 26, svg: T(11, 17, '12분', { fs: 13, fw: 900, fill: C.ink }) + T(52, 17, '오늘 사용 시간', { fs: 6.4, fw: 700, fill: C.faint }) },
        { t: '앱 활동', chev: true },
        { t: '기기 사용 시간 제한', chev: true },
        { t: '일일 한도', val: '3시간' },
        { t: '수면 시간', val: '21:00 – 07:00' },
        { k: 'note', t: '우측 상단 ⋮ → 감독 중지' }
      ],
      over: function (W, H) { return hlbox(W - 21, 16, 15, 16) + badge(W - 30, 40, 2); }
    })]);
  };

  M['sec-fl-c'] = function () {
    return row([phone({
      title: '자녀 보호 기능', menu: true, rows: [
        { k: 'custom', h: 26, svg: T(11, 17, '12분', { fs: 13, fw: 900, fill: C.ink }) + T(52, 17, '오늘 사용 시간', { fs: 6.4, fw: 700, fill: C.faint }) },
        { t: '앱 활동', chev: true },
        { t: '기기 사용 시간 제한', chev: true }
      ],
      over: function (W, H) {
        var s = R(0, 0, W, H, { r: 0, fill: '#0A1020', op: 0.22 });
        s += R(W - 92, 34, 84, 56, { r: 8, fill: '#fff', stroke: '#E3EAF4' });
        ['감독 중지', '설정', '도움말'].forEach(function (t, i) {
          s += T(W - 84, 46 + i * 16, t, { fs: 7.2, fw: i === 0 ? 900 : 700, fill: i === 0 ? C.red : C.ink2 });
        });
        s += hlbox(W - 95, 36, 91, 15);
        return s;
      }
    })]);
  };

  M['sec-fl-d'] = function () {
    return row([phone({
      title: '자녀 보호 기능', rows: [
        { k: 'custom', h: 26, svg: T(11, 17, '12분', { fs: 13, fw: 900, fill: C.ink }) },
        { t: '앱 활동', chev: true },
        { t: '기기 사용 시간 제한', chev: true }
      ],
      minH: 196,
      over: function (W, H) {
        return dialogCard(W, H, {
          title: '감독 중지', w: 128,
          lines: ['자녀의 Google 계정을 감독해야', '합니까?', '이 기기에서 부모 권한을', '해제하게 됩니다.'],
          cancel: '취소', ok: '감독 중지', okHl: 4
        });
      }
    })]);
  };

  M['sec-fl-e'] = function () {
    return row([phone({
      title: '계정을 삭제하시겠습니까?', titleFs: 7.6, rows: [
        { k: 'custom', h: 26, svg: T(74, 12, 'G', { fs: 15, fw: 900, fill: '#4285F4', an: 'middle' }) },
        { k: 'note', t: 'ji***@gmail.com · 이 기기에서만 관리 정보가 삭제됩니다.' },
        { k: 'note', t: '자녀의 Google 계정 감독이 끝나면 이 기기에서 계정을 삭제할 수 있습니다.' },
        { k: 'btn', items: [{ t: '계정 삭제', primary: true }], hl: 5 }
      ], padB: 10
    })]);
  };

  M['sec-fl-f'] = function () {
    return row([phone({
      title: '부모님 구글 계정', rows: [
        { k: 'custom', h: 26, svg: T(74, 14, 'G', { fs: 15, fw: 900, fill: '#4285F4', an: 'middle' }) },
        { k: 'note', t: '부모님 구글계정 비밀번호를 입력해 주세요.' },
        { k: 'inp', t: '부모님 비밀번호', v: '••••••••', hl: true, badge: 6, eye: true },
        { k: 'btn', items: [{ t: '다음', primary: true }] },
        { k: 'custom', h: 16, svg: T(74, 10, '다른 방법으로', { fs: 6.6, fw: 800, fill: C.accent, an: 'middle' }) }
      ], padB: 12
    })]);
  };

  M['sec-flp-a'] = function () {
    return row([phone({
      title: null, back: false, rows: [
        { k: 'apps', cols: 4, items: [
          { t: '전화', c: '#2FA84F', g: 'T' }, { t: '메시지', c: '#3B76E8', g: 'M' }, { t: '설정', c: '#7C8CA8', g: 'S' }, { t: '카메라', c: '#2B3444', g: 'C' },
          { t: 'Family Link', c: '#34A853', g: 'F' }, { t: '갤러리', c: '#D2558B', g: 'G' }, { t: '지도', c: '#E8A317', g: 'M' }, { t: 'YouTube', c: '#D93025', g: 'Y' }
        ], hlIdx: 4, hlBadge: 1 },
        { k: 'note', t: '부모님 단말기에서 패밀리링크를 실행합니다.' }
      ]
    })]);
  };

  M['sec-flp-b'] = function () {
    return row([phone({
      title: 'Family Link', rows: [
        { k: 'custom', h: 22, svg: T(11, 14, '1분', { fs: 11, fw: 900, fill: C.ink }) + T(38, 14, '오늘 사용 시간', { fs: 6.2, fw: 700, fill: C.faint }) },
        { k: 'custom', h: 26, svg: R(8, 2, 136, 22, { r: 6, fill: '#F4F8FE', stroke: '#1E56C4', sw: 1 }) + T(14, 12, 'Galaxy S25+', { fs: 7.6, fw: 800, fill: C.ink }) + T(14, 20, '지금 해제됨', { fs: 6, fw: 700, fill: C.faint }) + chev(136, 13) },
        { k: 'note', t: '제어 단말기가 두 대 이상이면 여기서 선택합니다.' },
        { t: '시간 제한', s: '취침시간 및 앱 사용 시간' },
        { t: '일정', s: '미루었던 일 · 숙제 시간' }
      ]
    })]);
  };

  M['sec-flp-c'] = function () {
    return row([phone({
      title: '자녀 화면 설정', rows: [
        { t: '자녀 화면 설정', s: '잠금 해제 방법 · 앱 제한' },
        { t: '계정 관리' },
        { t: '위치 공유' },
        { t: '사용자 추가/제거' },
        { t: '앱을 찾을 수 없는 경우', s: 'Google Play 스토어에서 앱 숨기기' },
        { t: '알 수 없는 출처의 앱', tg: 1, hl: true, badge: 3 },
        { t: '개발자 옵션', tg: 1, hl: true, badge: 4 }
      ],
      over: function (W, H) {
        return P('M' + (W - 7) + ' 30 L' + (W - 7) + ' 96', { stroke: '#E8A317', sw: 1.6, dash: '3 2' }) +
          P('M' + (W - 10) + ' 92l3 5 3-5Z', { fill: '#E8A317' }) +
          T(W - 11, 26, '아래로', { fs: 6.2, fw: 900, fill: '#8A6100', an: 'end' });
      }
    })]);
  };

  M['sec-flp-d'] = function () {
    return row([phone({
      title: '자녀 화면 설정', rows: [
        { t: '사용자 추가/제거' },
        { t: '알 수 없는 출처의 앱', tg: 1 },
        { t: '개발자 옵션', tg: 1 },
        { k: 'custom', h: 20, svg: T(76, 14, '완료', { fs: 9, fw: 900, fill: C.green, an: 'middle' }) }
      ],
      over: function (W, H) { return hlbox(2, 42, W - 8, 44) + badge(W - 8, 44, 5); },
      padB: 10
    })]);
  };

  M['sec-mf-a'] = function () {
    return row([phone({
      title: '자녀 모드', rows: [
        { k: 'custom', h: 20, svg: T(11, 13, '모바일펜스', { fs: 8.4, fw: 900, fill: C.ink }) + T(11, 20, '자녀 스마트폰 관리', { fs: 6, fw: 700, fill: C.faint }) },
        { t: '차단 기록', val: '0회' },
        { t: '설치된 앱', val: '3개' },
        { t: '오늘 사용시간', val: '0분' },
        { t: '유해물질 차단', val: '사용 중' },
        { t: '설정', chev: true }
      ],
      padB: 46,
      over: function (W, H) {
        return R(10, H - 34, W - 20, 20, { r: 6, fill: '#1E56C4' }) +
          T(W / 2, H - 20, '부모 모드', { fs: 8, fw: 900, fill: '#fff', an: 'middle' }) +
          hlbox(7, H - 37, W - 14, 26) + badge(W - 12, H - 34, 1);
      }
    })]);
  };

  M['sec-mf-b'] = function () {
    return row([phone({
      title: '부모 모드', rows: [
        { k: 'custom', h: 24, svg: T(76, 16, '로그인 시도는 실시간 보고됩니다.', { fs: 5.8, fw: 700, fill: C.faint, an: 'middle' }) },
        { k: 'inp', t: '아이메일', v: 'parent@mail.com' },
        { k: 'inp', t: '비밀번호', v: '••••••••', eye: true },
        { k: 'btn', items: [{ t: '로그인', primary: true }], hl: 2 },
        { k: 'note', t: '자녀 기기에서 부모 계정으로 로그인합니다.' }
      ], padB: 12
    })]);
  };

  M['sec-mf-c'] = function () {
    return row([phone({
      title: '부모님 계정', rows: [
        { k: 'custom', h: 24, svg: R(8, 2, 136, 20, { r: 5, fill: '#F4F8FE', stroke: '#E3EAF4' }) + T(13, 15, '지* (고객명)', { fs: 7.2, fw: 800, fill: C.ink }) + chev(136, 11) },
        { t: 'Galaxy S25', s: '등록 기기', chev: true, hl: true, badge: 3 },
        { k: 'note', t: '삭제할 단말기를 선택합니다.' },
        { t: '사용 시간', val: '1시간 20분' },
        { t: '차단 기록', val: '0회' }
      ]
    })]);
  };

  M['sec-mf-d'] = function () {
    return row([phone({
      title: '장치 설정', rows: [
        { t: '안전모드 차단', s: '안전모드로 부팅하지 못하게', val: '켜기' },
        { t: '금칙어 차단', s: '유해 문구가 오가면 알림', val: '켜기' },
        { t: '원격 안심', s: '원격으로 기기 관리', val: '켜기' },
        { t: '화면 스크린샷 차단', s: '캡처를 막습니다', val: '켜기' },
        { t: '모바일펜스 동작', val: '켜기' },
        { t: '앱 제거', s: '모바일펜스 앱을 삭제합니다', hl: true, badge: 4, chev: true }
      ]
    })]);
  };

  M['sec-mf-e'] = function () {
    return row([phone({
      title: '장치 설정', rows: [
        { t: '안전모드 차단', val: '켜기' },
        { t: '금칙어 차단', val: '켜기' },
        { t: '원격 안심', val: '켜기' },
        { t: '모바일펜스 동작', val: '켜기' },
        { t: '앱 제거', s: '모바일펜스 앱을 삭제합니다', hl: true, chev: true }
      ],
      minH: 190,
      over: function (W, H) {
        return dialogCard(W, H, {
          title: '앱을 삭제하시겠습니까?', w: 132,
          lines: ['삭제하면 자녀 보호 기능이', '중지되고 다시 설치해야 합니다.'],
          cancel: '취소', ok: '앱 제거', okHl: 5, extra: function () { return ''; }
        });
      }
    })]);
  };

  M['sec-mf-f'] = function () {
    return row([phone({
      title: '자녀 모드', rows: [
        { t: '모바일펜스', s: '앱 삭제 확인' }
      ],
      minH: 190,
      over: function (W, H) {
        return dialogCard(W, H, {
          title: '모바일펜스 앱을 제거하시겠습니까?', w: 136,
          lines: ['제거하면 자녀 보호가 중지됩니다.'],
          cancel: '취소', ok: '확인', okHl: 6
        });
      }
    })]);
  };

  M['sec-mfp-a'] = function () {
    return row([phone({
      title: '부모 모드', rows: [
        { k: 'custom', h: 18, svg: T(76, 12, '모바일펜스 · 부모 계정', { fs: 6.6, fw: 800, fill: C.faint, an: 'middle' }) },
        { k: 'inp', t: '아이디', v: 'parent@mail.com' },
        { k: 'inp', t: '비밀번호', v: '••••••••', eye: true },
        { k: 'btn', items: [{ t: '로그인', primary: true }], hl: 1 },
        { k: 'note', t: '부모 계정으로 로그인합니다.' }
      ], padB: 12
    })]);
  };

  M['sec-mfp-b'] = function () {
    return row([phone({
      title: '기기 선택', rows: [
        { k: 'custom', h: 24, svg: R(8, 2, 136, 20, { r: 5, fill: '#F4F8FE', stroke: '#E3EAF4' }) + T(13, 15, '지* 고객님', { fs: 7.2, fw: 800, fill: C.ink }) + chev(136, 11) },
        { k: 'custom', h: 26, svg: R(8, 2, 136, 22, { r: 5, fill: '#fff', stroke: '#1E56C4', sw: 1 }) + R(13, 8, 9, 9, { r: 2.5, fill: '#1E56C4' }) + tick(17.5, 12.5, '#fff') + T(27, 14.6, 'Galaxy S25 (SM-S921N)', { fs: 6.6, fw: 800, fill: C.ink }) },
        { k: 'custom', h: 26, svg: R(8, 2, 136, 22, { r: 5, fill: '#fff', stroke: '#E3EAF4' }) + R(13, 8, 9, 9, { r: 2.5, fill: '#fff', stroke: '#C2CDDD', sw: 1 }) + T(27, 14.6, 'Galaxy Tab A9', { fs: 6.6, fw: 800, fill: C.ink2 }) },
        { k: 'note', t: '삭제할 단말기를 고릅니다.' }
      ]
    })]);
  };

  M['sec-mfp-c'] = function () {
    return row([phone({
      title: '장치 설정', rows: [
        { t: '안전모드 차단', val: '켜기' },
        { t: '금칙어 차단', val: '켜기' },
        { t: '원격 안심', val: '켜기' },
        { t: '화면 스크린샷 차단', val: '켜기' },
        { t: '앱 제거', s: '모바일펜스 앱 삭제', hl: true, badge: 3, chev: true }
      ]
    })]);
  };

  M['sec-mfp-d'] = function () {
    return row([phone({
      title: '장치 설정', rows: [
        { t: '안전모드 차단', val: '켜기' }, { t: '금칙어 차단', val: '켜기' },
        { t: '앱 제거', s: '모바일펜스 앱 삭제', hl: true, chev: true }
      ],
      minH: 190,
      over: function (W, H) {
        return dialogCard(W, H, {
          title: '앱을 삭제하시겠습니까?', w: 132,
          lines: ['삭제하면 자녀 보호 기능이 중지됩니다.'],
          cancel: '취소', ok: '앱 제거', okHl: 4
        });
      }
    })]);
  };

  M['sec-mfp-e'] = function () {
    return row([phone({
      title: '자녀 모드', rows: [
        { t: '차단 기록', val: '0회' }, { t: '설치된 앱', val: '3개' },
        { t: '모바일펜스', s: '앱 삭제 확인', chev: true }
      ],
      minH: 190,
      over: function (W, H) {
        return dialogCard(W, H, {
          title: '모바일펜스 앱을 제거하시겠습니까?', w: 136,
          lines: ['제거하면 자녀 보호가 중지됩니다.'],
          cancel: '취소', ok: '확인', okHl: 5
        });
      }
    })]);
  };

  M['sec-zem-a'] = function () {
    return row([phone({
      title: '기타 보안 설정', rows: [
        { t: '비밀번호, 패스키, 자동 입력', s: 'Samsung Pass' },
        { t: '입력 시 비밀번호 표시', tg: 0 },
        { t: 'Samsung Blockchain Keystore' },
        { t: '출처를 알 수 없는 앱 설치' },
        { t: '기기 관리자 앱', s: '사용 중인 앱 확인', hl: true, badge: 1, chev: true }
      ]
    })]);
  };

  M['sec-zem-b'] = function () {
    return row([phone({
      title: '기기 관리자 앱', rows: [
        { t: 'Outlook 정책', tg: 0 },
        { t: 'V3 Mobile Security', tg: 0 },
        { t: 'Windows와 연결', tg: 0 },
        { t: 'ZEM', s: '자녀 스마트폰 관리', tg: 1, hl: true, badge: 2 },
        { t: '내 기기 찾기', tg: 0 }
      ]
    })]);
  };

  M['sec-zem-c'] = function () {
    return row([phone({
      title: '기기 관리자 앱', rows: [
        { t: 'Outlook 정책', tg: 0 }, { t: 'V3 Mobile Security', tg: 0 },
        { t: 'ZEM', tg: 1, hl: true }, { t: '내 기기 찾기', tg: 0 }
      ],
      minH: 186,
      over: function (W, H) {
        return dialogCard(W, H, {
          title: 'ZEM 기기 관리 해제', w: 132,
          lines: ['이 기기 관리자 앱을 사용', '중지하시겠습니까?'],
          cancel: '취소', ok: '해제', okHl: 3
        });
      }
    })]);
  };

  M['sec-zem-d'] = function () {
    return row([phone({
      title: '기기 관리자 앱', rows: [
        { t: 'Outlook 정책', tg: 0 }, { t: 'ZEM', tg: 0 }, { t: '내 기기 찾기', tg: 0 }
      ],
      minH: 186,
      over: function (W, H) {
        return dialogCard(W, H, {
          title: '기기 관리자를 해제하시겠습니까?', w: 136,
          lines: ['일부 앱의 데이터가 삭제될 수 있습니다.'],
          cancel: '취소', ok: '확인', okHl: 4
        });
      }
    })]);
  };

  M['sec-zem-e'] = function () {
    return row([phone({
      title: null, back: false, rows: [
        { k: 'apps', cols: 4, items: [
          { t: '전화', c: '#2FA84F', g: 'T' }, { t: '메시지', c: '#3B76E8', g: 'M' }, { t: '설정', c: '#7C8CA8', g: 'S' }, { t: '카메라', c: '#2B3444', g: 'C' },
          { t: '갤러리', c: '#D2558B', g: 'G' }, { t: 'ZEM', c: '#111826', g: 'ZEM' }, { t: '지도', c: '#E8A317', g: 'M' }, { t: 'YouTube', c: '#D93025', g: 'Y' }
        ], hlIdx: 5, hlBadge: 5 },
        { k: 'custom', h: 24, svg: R(24, 0, 96, 20, { r: 6, fill: '#fff', stroke: '#E3EAF4' }) + T(72, 13, '앱 제거', { fs: 7.6, fw: 800, fill: C.ink, an: 'middle' }) },
        { k: 'note', t: 'ZEM 앱을 길게 눌러 설치 삭제합니다.' }
      ], padB: 12
    })]);
  };

  /* ─────────── 화면에 붙이기 ─────────── */
  function render(el) {
    var name = el.getAttribute('data-mock');
    if (!name) return false;
    var out;
    try {
      if (name.indexOf('+') >= 0) {
        var parts = name.split('+'), items = [];
        for (var i = 0; i < parts.length; i++) {
          if (!M[parts[i]]) return false;
          items.push(M[parts[i]]());
        }
        out = row(items, { gap: 12 });
      } else {
        if (!M[name]) return false;
        out = M[name]();
      }
    } catch (e) { return false; }
    el.innerHTML = out.svg;
    el.setAttribute('data-mock-w', Math.round(out.w));
    el.setAttribute('data-mock-h', Math.round(out.h));
    return true;
  }
  function mount(scope) {
    var list = (scope || document).querySelectorAll('.um[data-mock]');
    for (var i = 0; i < list.length; i++) render(list[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(); });
  else mount();

  root.UI_MOCK = { render: mount, names: function () { return Object.keys(M); }, draw: function (name) { return M[name] && M[name](); } };
})(window);
