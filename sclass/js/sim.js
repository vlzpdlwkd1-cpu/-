/* S급직장인 · 미리보기 시뮬레이터
   규칙을 적용했을 때 어떤 파일이 어디로 몇 개 가는지 계산한다.
   PowerShell 스크립트와 같은 순서(제외 → 형식 → 보관함)로 판단한다. */
(function () {
  'use strict';

  var SC = (window.SC = window.SC || {});

  var SAMPLE = [
    '2026_11월_정비내역.xlsx',
    '거래명세서_12월.hwp',
    '고객응대_매뉴얼.pdf',
    'SM-S921N_배터리단가.xlsx',
    '현장사진_01.jpg',
    '현장사진_02.jpg',
    '백업_2025.zip',
    '카톡_받은파일.docx',
    '교육자료_발표.pptx',
    '똑똑수첩_바로가기.lnk',
    '삼성전자서비스.url',
    '설치_SmartSwitch.exe',
    '메모.txt',
    '오래된_견적서_2024.docx | 210',
    '2026_교육자료.pdf | 3'
  ];

  /* "이름 | 45" 형태에서 며칠 지난 파일인지 읽는다. 없으면 null. */
  function parseLine(line) {
    var s = String(line || '').replace(/\s+$/, '');
    if (!s.trim()) return null;
    var m = s.match(/^(.*?)\s*\|\s*(\d{1,5})\s*$/);
    if (m && m[1].trim()) return { name: m[1].trim(), ageDays: parseInt(m[2], 10) };
    return { name: s.trim(), ageDays: null };
  }

  function plan(text, rules) {
    var lines = String(text || '').split(/\r?\n/);
    var groups = [];
    var index = {};
    var keep = [];
    var total = 0;

    function bucket(folder, key) {
      if (!index[folder]) {
        index[folder] = { folder: folder, key: key, files: [] };
        groups.push(index[folder]);
      }
      return index[folder];
    }

    lines.forEach(function (line) {
      var item = parseLine(line);
      if (!item) return;
      total++;
      var hit = SC.classify(item.name, rules, item.ageDays);
      if (!hit.key) {
        keep.push({
          name: item.name,
          reason: SC.REASON_TEXT[hit.reason] || '그대로',
          detail: hit.kw ? '“' + hit.kw + '” 포함' : ''
        });
        return;
      }
      bucket(hit.folder, hit.key).files.push({
        name: item.name,
        old: hit.key === 'old',
        ago: hit.ageDays
      });
    });

    return {
      groups: groups,
      keep: keep,
      total: total,
      moveCount: groups.reduce(function (n, g) {
        return n + g.files.length;
      }, 0)
    };
  }

  SC.SAMPLE = SAMPLE;
  SC.parseLine = parseLine;
  SC.plan = plan;
})();
