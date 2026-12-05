/*!
 * 바람의나라 체마 계산 엔진
 * - 격수(전사·도적) / 비격수(주술사·도사) 구간표 100% 반영
 * - 단위: 스탯은 '만', 경험치는 '억'
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BaramEngine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ───────────────────────────── 구간표 ─────────────────────────────
     각 행: [최소(만), 최대(만), 1만당 필요 경험치(억)]
     최대는 미포함(다음 구간 시작). 마지막 구간의 최대는 Infinity = 무한정.
     - 격수 체력: 260만부터 무한정 2조(20,000억) / 격수 마력: 60만부터 무한정 4조(40,000억)
     - 비격수 체력: 140만부터 무한정 2조(20,000억) / 비격수 마력: 165만부터 무한정 4조(40,000억) */
  var TABLES = {
    gyeoksu: {
      label: '격수',
      che: [
        [0, 80, 20], [80, 100, 40], [100, 120, 100], [120, 150, 200],
        [150, 170, 400], [170, 200, 600], [200, 220, 800], [220, 230, 1200],
        [230, 240, 1800], [240, 250, 4000], [250, 260, 8000], [260, Infinity, 20000]
      ],
      ma: [
        [0, 10, 40], [10, 15, 80], [15, 20, 200], [20, 25, 400],
        [25, 30, 800], [30, 40, 1200], [40, 45, 1600], [45, 50, 2400],
        [50, 55, 4000], [55, 60, 8000], [60, Infinity, 40000]
      ]
    },
    bigyeoksu: {
      label: '비격수',
      che: [
        [0, 40, 20], [40, 50, 40], [50, 60, 100], [60, 70, 200],
        [70, 80, 400], [80, 90, 600], [90, 100, 800], [100, 110, 1200],
        [110, 120, 1800], [120, 125, 2400], [125, 130, 4000], [130, 140, 8000],
        [140, Infinity, 20000]
      ],
      ma: [
        [0, 60, 40], [60, 70, 80], [70, 80, 200], [80, 90, 400],
        [90, 100, 800], [100, 110, 1200], [110, 120, 1600], [120, 140, 2400],
        [140, 155, 3600], [155, 160, 8000], [160, 165, 16000], [165, Infinity, 40000]
      ]
    }
  };

  /* 승급 기준 (원본 체마 계산기 표)
     chal = 칼승(승급 최소), full = 풀승(승급 전 최대)
     격수는 체력만, 비격수는 체력·마력 모두 (없으면 null) */
  var JOBS = {
    warrior: {
      name: '전사', type: 'gyeoksu', stages: ['검격', '검제', '검황', '검성'],
      promo: [
        { stage: '검격', chal: { che: 7, ma: null }, full: { che: 14, ma: null } },
        { stage: '검제', chal: { che: 20, ma: null }, full: { che: 30, ma: null } },
        { stage: '검황', chal: { che: 60, ma: null }, full: { che: 120, ma: null } },
        { stage: '검성', chal: { che: 140, ma: null }, full: { che: 198, ma: null } }
      ]
    },
    rogue: {
      name: '도적', type: 'gyeoksu', stages: ['자객', '진검', '귀검', '태성'],
      promo: [
        { stage: '자객', chal: { che: 6.5, ma: null }, full: { che: 14, ma: null } },
        { stage: '진검', chal: { che: 22, ma: null }, full: { che: 30, ma: null } },
        { stage: '귀검', chal: { che: 60, ma: null }, full: { che: 120, ma: null } },
        { stage: '태성', chal: { che: 140, ma: null }, full: { che: 198, ma: null } }
      ]
    },
    shaman: {
      name: '주술사', type: 'bigyeoksu', stages: ['술사', '현사', '현인', '현자'],
      promo: [
        { stage: '술사', chal: { che: 3, ma: 2 }, full: { che: 6, ma: 4 } },
        { stage: '현사', chal: { che: 15, ma: 10 }, full: { che: 20, ma: 15 } },
        { stage: '현인', chal: { che: 30, ma: 50 }, full: { che: 60, ma: 70 } },
        { stage: '현자', chal: { che: 65, ma: 90 }, full: { che: 86, ma: 110 } }
      ]
    },
    taoist: {
      name: '도사', type: 'bigyeoksu', stages: ['도인', '명인', '진인', '진선'],
      promo: [
        { stage: '도인', chal: { che: 2.5, ma: 2.5 }, full: { che: 6, ma: 4 } },
        { stage: '명인', chal: { che: 8, ma: 7 }, full: { che: 20, ma: 15 } },
        { stage: '진인', chal: { che: 25, ma: 25 }, full: { che: 60, ma: 70 } },
        { stage: '진선', chal: { che: 60, ma: 82.5 }, full: { che: 85, ma: 110 } }
      ]
    }
  };

  /* 스탯 상한 없음 — 구간표가 무한정이라 1,000만 위로도 그대로 계산합니다. */
  var STAT_MAX = Infinity; // 만

  function clampStat(v) {
    v = Number(v);
    if (!isFinite(v) || v < 0) return 0;
    return v;
  }

  /* 구간표로부터 from(만) → to(만) 필요 경험치(억) */
  function expBetween(typeKey, statKey, from, to) {
    var table = TABLES[typeKey] && TABLES[typeKey][statKey];
    if (!table) return 0;
    var a = clampStat(from), b = clampStat(to);
    if (b <= a) return 0;
    var sum = 0;
    for (var i = 0; i < table.length; i++) {
      var lo = table[i][0], hi = table[i][1], rate = table[i][2];
      var s = Math.max(a, lo), e = Math.min(b, hi);
      if (e > s) sum += (e - s) * rate;
    }
    return round1(sum);
  }

  function round1(v) { return Math.round(v * 10) / 10; }

  /* 구간표 처음(0만)부터 현재 스탯까지, 여태 쌓아 온 경험치(억)
     체마표의 최하단(0만) 기준이라 '이 체력·마력이 되기까지 쓴 경험치'입니다. */
  function expFromStart(typeKey, statKey, to) {
    return expBetween(typeKey, statKey, 0, to);
  }

  /* 직업 + 현재 체마 → 여태 누적 경험치 (체력/마력/합계, 단위 억)
     기준점은 각 구간표의 시작(0만). */
  function totalExp(jobKey, che, ma) {
    var job = JOBS[jobKey] || JOBS.rogue;
    var c = expFromStart(job.type, 'che', che);
    var m = expFromStart(job.type, 'ma', ma);
    return { che: c, ma: m, total: round1(c + m) };
  }

  /* 직업 + 현재/목표 체마 → 필요 경험치 3종 */
  function needExp(jobKey, curChe, curMa, tgtChe, tgtMa) {
    var job = JOBS[jobKey] || JOBS.rogue;
    var che = expBetween(job.type, 'che', curChe, tgtChe);
    var ma = expBetween(job.type, 'ma', curMa, tgtMa);
    return { che: che, ma: ma, total: round1(che + ma) };
  }

  /* 경험치(억)를 현재 스탯에서 위로 소모 → 도달 스탯(만) */
  function addExp(typeKey, statKey, from, amountEok) {
    var table = TABLES[typeKey] && TABLES[typeKey][statKey];
    if (!table) return { value: clampStat(from), leftover: amountEok || 0 };
    var v = clampStat(from);
    var left = Number(amountEok) || 0;
    if (left <= 0) return { value: v, leftover: 0 };
    for (var i = 0; i < table.length; i++) {
      var lo = table[i][0], hi = table[i][1], rate = table[i][2];
      if (v >= hi) continue;
      var s = Math.max(v, lo);
      if (s >= hi) continue;
      var cost = (hi - s) * rate;
      if (left >= cost - 1e-6) { left = round1(left - cost); v = hi; }
      else { v = round1(s + left / rate); left = 0; break; }
    }
    return { value: v, leftover: left };
  }

  /* 현재 스탯 → 승급 단계 인덱스 (칼승 기준 충족 최고 단계). -1 = 칼승 전 */
  function stageIndex(jobKey, che, ma) {
    var job = JOBS[jobKey];
    if (!job) return -1;
    var idx = -1;
    for (var i = 0; i < job.promo.length; i++) {
      var c = job.promo[i].chal;
      var okChe = (c.che == null) || che >= c.che;
      var okMa = (c.ma == null) || ma >= c.ma;
      if (okChe && okMa) idx = i; else break;
    }
    return idx;
  }

  /* ───────────────────────── 표기 / 입력 ───────────────────────── */

  function group3(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* 억 단위 숫자 → "19조 8,000억" */
  function formatExp(eok) {
    var v = Number(eok) || 0;
    var sign = v < 0 ? '-' : '';
    v = Math.abs(v);
    if (v < 1e-6) return '0억';
    if (v < 1) {
      var man = Math.round(v * 10000);
      return sign + group3(man) + '만';
    }
    if (v < 10000) {
      var e = Math.round(v * 10) / 10;
      return sign + group3(Math.floor(e)) + (e % 1 ? '.' + String(Math.round((e % 1) * 10)) : '') + '억';
    }
    var jo = Math.floor(v / 10000);
    var rest = Math.round(v - jo * 10000);
    if (rest === 10000) { jo += 1; rest = 0; }
    var s = group3(jo) + '조';
    if (rest > 0) s += ' ' + group3(rest) + '억';
    return sign + s;
  }

  /* "1.5조", "1조 5,000억", "2000억", "2000", "5000만" → 억 */
  function parseExp(text) {
    if (text == null) return null;
    var s = String(text).trim().replace(/[,\s]/g, '').replace(/원|EXP|exp/g, '');
    if (!s) return null;
    var re = /(\d+(?:\.\d+)?)(조|억|만|천)?/g;
    var m, total = 0, found = false;
    while ((m = re.exec(s))) {
      var n = parseFloat(m[1]);
      if (!isFinite(n)) continue;
      var u = m[2];
      if (u === '조') total += n * 10000;
      else if (u === '억' || !u) total += n;
      else if (u === '만') total += n / 10000;
      else if (u === '천') total += n / 10;
      found = true;
    }
    if (!found) return null;
    return Math.round(total * 10000) / 10000;
  }

  /* 수식 입력 — 덧셈·뺄셈: "3,395억 + 1,220억", "3395+1220", "1.5조 - 500억" → 억
     단위를 안 붙인 숫자는 억으로 봅니다(parseExp와 같은 기준).
     반환: { value: 억, terms: [{ op: '+'|'-', value }] } 또는 null */
  function evalExpInfo(text) {
    if (text == null) return null;
    var s = String(text).trim()
      .replace(/[,\s]/g, '')
      .replace(/＋/g, '+')
      .replace(/[－−–—]/g, '-')
      .replace(/원|EXP|exp/g, '');
    if (!s) return null;
    var re = /([+-]?)((?:\d+(?:\.\d+)?(?:조|억|만|천)?)+)/g;
    var m, value = 0, terms = [];
    while ((m = re.exec(s))) {
      var part = parseExp(m[2]);
      if (part == null) continue;
      var op = m[1] === '-' ? '-' : '+';
      value += op === '-' ? -part : part;
      terms.push({ op: op, value: part });
    }
    if (!terms.length) return null;
    return { value: round4(value), terms: terms };
  }
  function evalExp(text) {
    var info = evalExpInfo(text);
    return info ? info.value : null;
  }

  /* 입력 문자열 → { value: 만, scaled: 원단위를 만으로 나눴는지, mixed: '만' 뒤 소수부가 있었는지 }
     - '만'이 붙으면(예: 130만, 2000만, 130만 9306) 그대로 만 단위
     - '만' 없이 10000 이상(예: 1309306, 1,309,306)은 게임 화면 원단위로 보고 /10000
     - 10000 미만(예: 140, 130.9306, 2.5)은 만 단위 그대로
     저장값은 언제나 만 단위 숫자입니다. */
  function parseStatInfo(text) {
    if (text == null) return null;
    var s = String(text).trim().replace(/[,\s]/g, '');
    if (!s) return null;
    var manIdx = s.indexOf('만');
    if (manIdx >= 0) {
      var head = s.slice(0, manIdx);
      var tail = s.slice(manIdx + 1);
      var base = parseFloat(head);
      if (!isFinite(base)) return null;
      var extra = 0;
      if (tail) {
        var t = parseFloat(tail);
        if (!isFinite(t)) return null;
        extra = t / 10000;
      }
      return { value: round4(clampStat(base + extra)), scaled: false, mixed: !!tail };
    }
    var n = parseFloat(s);
    if (!isFinite(n)) return null;
    if (Math.abs(n) >= 10000) {
      return { value: round4(clampStat(n / 10000)), scaled: true, mixed: false };
    }
    return { value: round4(clampStat(n)), scaled: false, mixed: false };
  }

  /* "260" / "260만" / "2만 5,000" / "2.5만" / "1309306"(원단위) → 만 */
  function parseStat(text) {
    var info = parseStatInfo(text);
    return info ? info.value : null;
  }

  function round4(v) { return Math.round(v * 10000) / 10000; }

  /* 260 → "260만", 2.5 → "2만 5,000" */
  function formatStat(v) {
    var n = round4(Number(v) || 0);
    var whole = Math.floor(n);
    var frac = Math.round((n - whole) * 10000);
    if (frac >= 10000) { whole += 1; frac = 0; }
    if (frac === 0) return group3(whole) + '만';
    return group3(whole) + '만 ' + group3(frac);
  }

  /* ───────────────────── 달력(월간 경험치 표) ───────────────────── */

  function pad2(n) { n = Number(n); return (n < 10 ? '0' : '') + n; }

  /* Date 또는 연/월/일 → 'YYYY-MM-DD' (달력 칸의 저장 키, 월은 0부터) */
  function dayKey(y, m, d) {
    if (y instanceof Date) return y.getFullYear() + '-' + pad2(y.getMonth() + 1) + '-' + pad2(y.getDate());
    return Number(y) + '-' + pad2(Number(m) + 1) + '-' + pad2(Number(d));
  }

  /* 달력 한 장: 일요일 시작 7열, 그 달이 걸친 주 수만큼(4~6주, 28/35/42칸). 그 달이 아닌 칸은 null. */
  function monthMatrix(year, month) {
    var y = Number(year), m = Number(month);
    var start = new Date(y, m, 1).getDay();          // 0 = 일요일
    var days = new Date(y, m + 1, 0).getDate();      // 그 달 마지막 날
    var rows = Math.ceil((start + days) / 7);
    var out = [];
    for (var i = 0; i < rows * 7; i++) {
      var d = i - start + 1;
      out.push(d >= 1 && d <= days
        ? { year: y, month: m, day: d, dow: i % 7, date: dayKey(y, m, d) }
        : null);
    }
    return out;
  }

  /* 그 달에 적어 둔 경험치 합계(억) */
  function monthSum(map, year, month) {
    if (!map) return 0;
    var pre = Number(year) + '-' + pad2(Number(month) + 1) + '-';
    var sum = 0;
    for (var k in map) {
      if (Object.prototype.hasOwnProperty.call(map, k) && k.indexOf(pre) === 0) {
        var v = Number(map[k]);
        if (isFinite(v) && v > 0) sum += v;
      }
    }
    return Math.round(sum * 10000) / 10000;
  }

  /* 달력 칸에 들어가는 짧은 표기: 2,000억 / 1.5조 / 20.2조 / 5,000만 */
  function formatCellExp(eok) {
    var v = Number(eok) || 0;
    if (v <= 0) return '';
    if (v < 1) return group3(Math.round(v * 10000)) + '만';
    if (v < 10000) {
      var e = Math.round(v * 10) / 10;
      var ew = Math.floor(e), ef = Math.round((e - ew) * 10);
      return group3(ew) + (ef ? '.' + ef : '') + '억';
    }
    var j = Math.round(v / 1000) / 10;               // 조 단위, 소수 한 자리
    var jw = Math.floor(j), jf = Math.round((j - jw) * 10);
    return group3(jw) + (jf ? '.' + jf : '') + '조';
  }

  function formatHours(hours) {
    if (!isFinite(hours) || hours <= 0) return '—';
    var totalMin = Math.round(hours * 60);
    if (totalMin < 1) return '1분 미만';
    var d = Math.floor(totalMin / 1440);
    var h = Math.floor((totalMin % 1440) / 60);
    var m = totalMin % 60;
    var out = '';
    if (d) out += d + '일 ';
    if (h) out += h + '시간 ';
    if (m || (!d && !h)) out += m + '분';
    return out.trim();
  }

  return {
    TABLES: TABLES,
    JOBS: JOBS,
    STAT_MAX: STAT_MAX,
    expBetween: expBetween,
    expFromStart: expFromStart,
    totalExp: totalExp,
    needExp: needExp,
    addExp: addExp,
    stageIndex: stageIndex,
    formatExp: formatExp,
    parseExp: parseExp,
    evalExp: evalExp,
    evalExpInfo: evalExpInfo,
    parseStat: parseStat,
    parseStatInfo: parseStatInfo,
    formatStat: formatStat,
    formatHours: formatHours,
    dayKey: dayKey,
    monthMatrix: monthMatrix,
    monthSum: monthSum,
    formatCellExp: formatCellExp,
    clampStat: clampStat
  };
});
