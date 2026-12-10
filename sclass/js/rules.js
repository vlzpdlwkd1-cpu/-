/* S급직장인 · 정리 규칙 (기본값 · 저장 · 분류)
   제작 · 상록센터 백승규 */
(function () {
  'use strict';

  var SC = (window.SC = window.SC || {});

  var ORDER = ['doc', 'sheet', 'slide', 'media', 'pack', 'link'];

  var DEFAULT = {
    v: 1,
    cats: {
      doc: {
        on: true,
        folder: '01_문서',
        label: '문서',
        hint: '워드 · 한글 · 텍스트',
        exts: ['docx', 'doc', 'hwp', 'hwpx', 'txt', 'rtf', 'md']
      },
      sheet: {
        on: true,
        folder: '02_엑셀·표',
        label: '엑셀 · 표',
        hint: '엑셀 · CSV',
        exts: ['xlsx', 'xls', 'csv']
      },
      slide: {
        on: true,
        folder: '03_발표·PDF',
        label: '발표 · PDF',
        hint: '파워포인트 · PDF',
        exts: ['pptx', 'ppt', 'pdf']
      },
      media: {
        on: true,
        folder: '04_이미지·영상',
        label: '이미지 · 영상',
        hint: '사진 · 캡처 · 동영상',
        exts: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'mp4', 'mov']
      },
      pack: {
        on: true,
        folder: '05_압축·설치',
        label: '압축 · 설치',
        hint: '압축파일 · 설치파일',
        exts: ['zip', '7z', 'rar', 'alz', 'egg', 'msi', 'exe']
      },
      link: {
        on: false,
        folder: '06_바로가기',
        label: '바로가기',
        hint: '프로그램 · 사이트 아이콘',
        exts: ['lnk', 'url']
      }
    },
    oldOn: true,
    oldFolder: '99_미사용_보관함',
    staleDays: 30,
    autoConfirm: true,
    exclude: ['똑똑수첩', 'eZone', 'S급직장인']
  };

  var KEY = 'sclass.rules.v1';

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  /* 폴더 이름은 Windows 에서 쓸 수 없는 문자만 지우고, 비면 기본값으로 되돌린다. */
  function safeFolder(name, fallback) {
    var s = String(name == null ? '' : name)
      .replace(/[\\/:*?"<>|]/g, '')
      .replace(/[\r\n\t]/g, ' ')
      .replace(/^[.\s]+/, '')
      .trim();
    if (!s || s === '.' || s === '..') s = fallback;
    return s.slice(0, 60);
  }

  function normalize(input) {
    var base = clone(DEFAULT);
    if (!input || typeof input !== 'object') return base;

    ORDER.forEach(function (k) {
      var c = input.cats && input.cats[k];
      if (!c) return;
      base.cats[k].on = !!c.on;
      base.cats[k].folder = safeFolder(c.folder, DEFAULT.cats[k].folder);
    });

    base.oldOn = input.oldOn !== undefined ? !!input.oldOn : base.oldOn;
    base.oldFolder = safeFolder(input.oldFolder, DEFAULT.oldFolder);

    var d = parseInt(input.staleDays, 10);
    base.staleDays = [14, 30, 60, 90].indexOf(d) >= 0 ? d : 30;

    base.autoConfirm = input.autoConfirm !== undefined ? !!input.autoConfirm : base.autoConfirm;

    if (Array.isArray(input.exclude)) {
      var seen = {};
      base.exclude = [];
      input.exclude.forEach(function (kw) {
        var s = String(kw == null ? '' : kw).trim();
        if (!s) return;
        if (seen[s.toLowerCase()]) return;
        seen[s.toLowerCase()] = true;
        base.exclude.push(s.slice(0, 40));
      });
    }
    return base;
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULT);
      return normalize(JSON.parse(raw));
    } catch (e) {
      return clone(DEFAULT);
    }
  }

  function save(rules) {
    try {
      localStorage.setItem(KEY, JSON.stringify(rules));
      return true;
    } catch (e) {
      return false;
    }
  }

  function reset() {
    try {
      localStorage.removeItem(KEY);
    } catch (e) {}
    return clone(DEFAULT);
  }

  function extOf(name) {
    var s = String(name || '');
    var i = s.lastIndexOf('.');
    if (i <= 0 || i === s.length - 1) return '';
    return s.slice(i + 1).toLowerCase();
  }

  /*
    파일 하나를 어디로 보낼지 정한다.
    돌려주는 값: { key: 'doc' | ... , folder: '01_문서' } 또는 { key: null, reason: '...' }
    PowerShell 스크립트(Get-FileCategory)와 같은 순서로 판단한다.
      1) 임시 파일(~$ 로 시작)은 그대로
      2) 제외 키워드가 이름에 들어 있으면 그대로
      3) 확장자를 아는 형식만 대상
      4) 그 형식이 꺼져 있으면 그대로
      5) 보관함이 켜져 있고 마지막 수정이 N일 이상 지났으면 보관함
  */
  function classify(name, rules, ageDays) {
    var nm = String(name || '');
    if (!nm) return { key: null, reason: 'none' };
    if (nm.indexOf('~$') === 0) return { key: null, reason: 'temp' };
    if (/\.tmp$/i.test(nm)) return { key: null, reason: 'temp' };

    var low = nm.toLowerCase();
    for (var i = 0; i < rules.exclude.length; i++) {
      var kw = rules.exclude[i];
      if (kw && low.indexOf(kw.toLowerCase()) >= 0) return { key: null, reason: 'exclude', kw: kw };
    }

    var ext = extOf(nm);
    if (!ext) return { key: null, reason: 'noext' };

    var hit = null;
    for (var j = 0; j < ORDER.length; j++) {
      var k = ORDER[j];
      if (rules.cats[k].exts.indexOf(ext) >= 0) {
        hit = k;
        break;
      }
    }
    if (!hit) return { key: null, reason: 'unknown' };
    if (!rules.cats[hit].on) return { key: null, reason: 'off', cat: hit };

    if (rules.oldOn && typeof ageDays === 'number' && ageDays >= rules.staleDays) {
      return { key: 'old', folder: rules.oldFolder, from: hit, ageDays: ageDays };
    }

    return { key: hit, folder: rules.cats[hit].folder };
  }

  var REASON_TEXT = {
    temp: '임시 파일',
    exclude: '제외 키워드',
    noext: '확장자 없음',
    unknown: '형식 미지정',
    off: '형식 꺼짐',
    none: '빈 이름'
  };

  SC.ORDER = ORDER;
  SC.DEFAULT = DEFAULT;
  SC.REASON_TEXT = REASON_TEXT;
  SC.clone = clone;
  SC.safeFolder = safeFolder;
  SC.normalize = normalize;
  SC.loadRules = load;
  SC.saveRules = save;
  SC.resetRules = reset;
  SC.extOf = extOf;
  SC.classify = classify;
})();
