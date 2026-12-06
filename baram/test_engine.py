#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""바람의나라 체마 계산기 — '여태 누적 경험치' 검사.

engine.js 를 quickjs 로 그대로 실행해, 구간표 처음(0만)부터 현재 체력·마력까지
쌓아 온 경험치(체력/마력/합계)가 맞는지 봅니다.

기대값은 아래에 따로 적어 둔 구간표로 파이썬이 직접 더해 만들고,
엔진 결과와 하나씩 대조합니다. (엔진 표를 읽어 쓰지 않아 서로 검산이 됩니다)

  예) 도적(격수) 체력 260만 → 20조 2,400억 / 마력 65만 → 29조 9,800억
      합계 50조 2,200억

v3 구간표 (상한 없음)
  - 격수 체력 260만부터 무한정 2조(20,000억)당 1만
  - 격수 마력  60만부터 무한정 4조(40,000억)당 1만
  - 비격수 체력 140만부터 무한정 2조(20,000억)당 1만
  - 비격수 마력 165만부터 무한정 4조(40,000억)당 1만
"""
import os
import sys

import quickjs

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.join(HERE, "engine.js")
INDEX = os.path.join(HERE, "index.html")
SW = os.path.join(HERE, "sw.js")

fails = []
oks = []


def ok(msg):
    oks.append(msg)
    print("OK   " + msg)


def fail(msg):
    fails.append(msg)
    print("FAIL " + msg)


def check(cond, msg):
    ok(msg) if cond else fail(msg)


ctx = quickjs.Context()
js = ctx.eval


def num(expr):
    v = js(expr)
    if v is None:
        return None
    f = float(v)
    return int(f) if f == int(f) else f


def s(expr):
    v = js(expr)
    return None if v is None else str(v)


def eq(got, want, label):
    check(got == want, label + " → " + str(want) + " (실제 " + str(got) + ")")


# ── 검산용 구간표 (engine.js 와 별도로 적어 둔 사본) ─────────────────
# [최소(만), 최대(만), 1만당 필요 경험치(억)]  ·  최대 = math.inf 면 무한정
INF = float("inf")
T = {
    "gyeoksu": {
        "che": [[0, 80, 20], [80, 100, 40], [100, 120, 100], [120, 150, 200],
                [150, 170, 400], [170, 200, 600], [200, 220, 800], [220, 230, 1200],
                [230, 240, 1800], [240, 250, 4000], [250, 260, 8000], [260, INF, 20000]],
        "ma": [[0, 10, 40], [10, 15, 80], [15, 20, 200], [20, 25, 400],
               [25, 30, 800], [30, 40, 1200], [40, 45, 1600], [45, 50, 2400],
               [50, 55, 4000], [55, 60, 8000], [60, INF, 40000]],
    },
    "bigyeoksu": {
        "che": [[0, 40, 20], [40, 50, 40], [50, 60, 100], [60, 70, 200],
                [70, 80, 400], [80, 90, 600], [90, 100, 800], [100, 110, 1200],
                [110, 120, 1800], [120, 125, 2400], [125, 130, 4000], [130, 140, 8000],
                [140, INF, 20000]],
        "ma": [[0, 60, 40], [60, 70, 80], [70, 80, 200], [80, 90, 400],
               [90, 100, 800], [100, 110, 1200], [110, 120, 1600], [120, 140, 2400],
               [140, 155, 3600], [155, 160, 8000], [160, 165, 16000], [165, INF, 40000]],
    },
}

JOB_TYPE = {"warrior": "gyeoksu", "rogue": "gyeoksu",
            "shaman": "bigyeoksu", "taoist": "bigyeoksu"}


def py_exp(type_key, stat_key, to):
    """파이썬이 직접 더한 기대값(억). 0 ~ to(만). 상한 없음."""
    to = max(0.0, float(to))
    total = 0.0
    for lo, hi, rate in T[type_key][stat_key]:
        a, b = max(0.0, lo), min(to, hi)
        if b > a:
            total += (b - a) * rate
    return round(total, 1)


def py_total(job, che, ma):
    t = JOB_TYPE[job]
    c = py_exp(t, "che", che)
    m = py_exp(t, "ma", ma)
    return c, m, round(c + m, 1)


src = open(ENGINE, encoding="utf-8").read()
js(src)

# ── ① 함수가 있는지 ────────────────────────────────────────────
check(s("typeof BaramEngine.totalExp") == "function", "engine.js 에 totalExp() 있음")
check(s("typeof BaramEngine.expFromStart") == "function", "engine.js 에 expFromStart() 있음")

# ── ② 구간표가 새 규칙(무한정)인지 ─────────────────────────────
check(js("!isFinite(BaramEngine.TABLES.gyeoksu.che[11][1])"),
      "격수 체력 마지막 구간 최대 = 무한정")
check(num("BaramEngine.TABLES.gyeoksu.che[11][0]") == 260 and
      num("BaramEngine.TABLES.gyeoksu.che[11][2]") == 20000,
      "격수 체력 260만부터 무한정 2조(20,000억)")
check(js("!isFinite(BaramEngine.TABLES.gyeoksu.ma[10][1])") and
      num("BaramEngine.TABLES.gyeoksu.ma[10][0]") == 60 and
      num("BaramEngine.TABLES.gyeoksu.ma[10][2]") == 40000,
      "격수 마력 60만부터 무한정 4조(40,000억)")
check(js("!isFinite(BaramEngine.TABLES.bigyeoksu.che[12][1])") and
      num("BaramEngine.TABLES.bigyeoksu.che[12][0]") == 140 and
      num("BaramEngine.TABLES.bigyeoksu.che[12][2]") == 20000,
      "비격수 체력 140만부터 무한정 2조(20,000억)")
check(js("!isFinite(BaramEngine.TABLES.bigyeoksu.ma[11][1])") and
      num("BaramEngine.TABLES.bigyeoksu.ma[11][0]") == 165 and
      num("BaramEngine.TABLES.bigyeoksu.ma[11][2]") == 40000,
      "비격수 마력 165만부터 무한정 4조(40,000억)")
check(num("BaramEngine.TABLES.gyeoksu.che.length") == 12, "격수 체력 구간 12개(예전 12개 그대로)")
check(num("BaramEngine.TABLES.gyeoksu.ma.length") == 11, "격수 마력 구간 11개(60~65 16,000억 구간 삭제)")
check(num("BaramEngine.TABLES.bigyeoksu.che.length") == 13, "비격수 체력 구간 13개(140~170 세부 구간 삭제)")
check(num("BaramEngine.TABLES.bigyeoksu.ma.length") == 12, "비격수 마력 구간 12개")

# 옛 세부 구간이 사라졌는지 (경계 하나씩)
eq(num("BaramEngine.expBetween('gyeoksu','ma',60,61)"), 40000, "격수 마력 60→61만 = 4조")
eq(num("BaramEngine.expBetween('gyeoksu','ma',60,65)"), 200000, "격수 마력 60→65만 = 20조(옛 16,000억 구간 없음)")
eq(num("BaramEngine.expBetween('gyeoksu','che',260,261)"), 20000, "격수 체력 260→261만 = 2조")
eq(num("BaramEngine.expBetween('bigyeoksu','che',140,150)"), 200000, "비격수 체력 140→150만 = 20조")
eq(num("BaramEngine.expBetween('bigyeoksu','che',150,160)"), 200000, "비격수 체력 150→160만 = 20조(옛 4조 구간 없음)")
eq(num("BaramEngine.expBetween('bigyeoksu','che',165,170)"), 100000, "비격수 체력 165→170만 = 10조(옛 20조 구간 없음)")
eq(num("BaramEngine.expBetween('bigyeoksu','ma',165,166)"), 40000, "비격수 마력 165→166만 = 4조")

# ── ③ 손으로 검산한 대표 값 ─────────────────────────────────────
# 도적(격수) 체 260 / 마 65  → 체 20조 2,400억 · 마 29조 9,800억 · 합 50조 2,200억
#   0~80:80×20=1,600 · ~100:20×40=800 · ~120:20×100=2,000 · ~150:30×200=6,000
#   ~170:20×400=8,000 · ~200:30×600=18,000 · ~220:20×800=16,000 · ~230:10×1,200=12,000
#   ~240:10×1,800=18,000 · ~250:10×4,000=40,000 · ~260:10×8,000=80,000  ⇒ 202,400
#   마력 0~60 = 99,800 · 60~65 = 5×40,000 = 200,000  ⇒ 299,800
eq(num("BaramEngine.totalExp('rogue',260,65).che"), 202400, "도적 체력 260만 누적 체력 경험치")
eq(num("BaramEngine.totalExp('rogue',260,65).ma"), 299800, "도적 마력 65만 누적 마력 경험치")
eq(num("BaramEngine.totalExp('rogue',260,65).total"), 502200, "도적 260/65 여태 누적 합계")
eq(s("BaramEngine.formatExp(BaramEngine.totalExp('rogue',260,65).total)"), "50조 2,200억",
   "도적 260/65 화면 표기")

# 구간 경계마다: 80만 = 80 × 20억 = 1,600억
eq(num("BaramEngine.totalExp('rogue',80,0).che"), 1600, "격수 체력 80만(첫 구간 끝) = 1,600억")
# 격수 마력 10만 = 10 × 40억 = 400억
eq(num("BaramEngine.expFromStart('gyeoksu','ma',10)"), 400, "격수 마력 10만 = 400억")
# 소수 스탯: 도적 자객 칼승(체 6.5 / 마 2.5) → 6.5×20=130억 · 2.5×40=100억
eq(num("BaramEngine.totalExp('rogue',6.5,2.5).che"), 130, "도적 체력 6.5만 = 130억")
eq(num("BaramEngine.totalExp('rogue',6.5,2.5).ma"), 100, "도적 마력 2.5만 = 100억")
eq(num("BaramEngine.totalExp('rogue',6.5,2.5).total"), 230, "도적 6.5/2.5 합계 230억")

# 0 이면 0
eq(num("BaramEngine.totalExp('taoist',0,0).total"), 0, "도사 0/0 → 0억")
eq(s("BaramEngine.formatExp(0)"), "0억", "0억 표기")

# 1,000만 위도 그대로 계산 (예전 상한에 잘리지 않음)
# 격수 체력 1,500만 = 202,400 + (1,500-260)×20,000 = 25,002,400억 = 2,500조 2,400억
eq(num("BaramEngine.expFromStart('gyeoksu','che',1500)"), 25002400, "격수 체력 1,500만 누적 = 2,500조 2,400억")
eq(s("BaramEngine.formatExp(BaramEngine.expFromStart('gyeoksu','che',1500))"), "2,500조 2,400억",
   "격수 체력 1,500만 화면 표기")
eq(num("BaramEngine.expFromStart('gyeoksu','che',1200)"), py_exp("gyeoksu", "che", 1200),
   "격수 체력 1,200만 = 파이썬 검산값(상한 없음)")
check(num("BaramEngine.expFromStart('gyeoksu','che',1500)") >
      num("BaramEngine.expFromStart('gyeoksu','che',1000)"),
      "1,000만 → 1,500만 누적이 더 큼(1,000만에서 잘리지 않음)")

# ── ④ 상한 풀림 · 입력 처리 ────────────────────────────────────
check(js("BaramEngine.STAT_MAX > 1e9"), "STAT_MAX 상한이 사실상 없음(Infinity)")
eq(num("BaramEngine.clampStat(2500)"), 2500, "clampStat(2,500만) → 2,500 (안 잘림)")
eq(num("BaramEngine.clampStat(1500000)"), 1500000, "clampStat(150만) 큰 값도 그대로(잘림 없음)")
eq(num("BaramEngine.parseStat('1500')"), 1500, "parseStat('1500') → 1,500만 (안 잘림)")
eq(num("BaramEngine.parseStat('1,500')"), 1500, "parseStat('1,500') → 1,500만")
eq(num("BaramEngine.parseStat('2,500만')"), 2500, "parseStat('2,500만') → 2,500만")
eq(num("BaramEngine.parseStat('300만 5,000')"), 300.5, "parseStat('300만 5,000') → 300만 5,000")
eq(num("BaramEngine.addExp('bigyeoksu','che',1000,20000).value"), 1001,
   "비격수 체력 1,000만 + 2조 → 1,001만 (상한에 막히지 않음)")
eq(num("BaramEngine.addExp('gyeoksu','ma',60,40000).value"), 61, "격수 마력 60만 + 4조 → 61만")
eq(num("BaramEngine.addExp('gyeoksu','ma',60,20000).value"), 60.5, "격수 마력 60만 + 2조 → 60.5만")
eq(num("BaramEngine.addExp('bigyeoksu','che',140,60000).value"), 143, "비격수 체력 140만 + 6조 → 143만")

# ── ⑤ 네 직업 × 여러 지점을 파이썬 검산과 전부 대조 ─────────────
points = [0, 1, 6.5, 10, 25, 40, 50, 60, 65, 70, 80, 85, 86, 90, 100,
          110, 120, 125, 130, 140, 150, 160, 165, 170, 198, 200, 220, 230,
          240, 250, 260, 270, 300, 500, 1000, 1200, 1500, 2000, 3000, 5000]
ma_points = (0, 2.5, 65, 110, 165, 400, 1000, 1500)
bad = 0
for job in ("warrior", "rogue", "shaman", "taoist"):
    for che in points:
        for ma in ma_points:
            got_che = num("BaramEngine.totalExp('%s',%s,%s).che" % (job, che, ma))
            got_ma = num("BaramEngine.totalExp('%s',%s,%s).ma" % (job, che, ma))
            got_tot = num("BaramEngine.totalExp('%s',%s,%s).total" % (job, che, ma))
            w_che, w_ma, w_tot = py_total(job, che, ma)
            if (got_che, got_ma, got_tot) != (w_che, w_ma, w_tot):
                bad += 1
                if bad <= 5:
                    fail("%s %s/%s → 기대 %s/%s/%s (실제 %s/%s/%s)" % (
                        job, che, ma, w_che, w_ma, w_tot, got_che, got_ma, got_tot))
check(bad == 0, "네 직업 · %d개 지점 교차 검산 일치 (%d건 불일치)" % (
    len(points) * len(ma_points), bad))

# ── ⑥ 성질 검사: 단조 증가 · 합계 = 체 + 마 ─────────────────────
mono_ok = True
for job in ("rogue", "taoist"):
    for stat in ("che", "ma"):
        prev = -1
        for v in range(0, 3001, 25):
            got = num("BaramEngine.expFromStart('%s','%s',%d)" % (JOB_TYPE[job], stat, v))
            if got < prev:
                mono_ok = False
            prev = got
check(mono_ok, "체력·마력이 오를수록 누적 경험치가 줄지 않음(0~3,000만)")

eq(num("BaramEngine.totalExp('rogue',199.5,64.5).total"),
   round(py_exp("gyeoksu", "che", 199.5) + py_exp("gyeoksu", "ma", 64.5), 1),
   "소수 지점(199.5/64.5) 검산 일치")

split_ok = True
for che, ma in ((260, 65), (120, 40), (1000, 1000), (1500, 1200), (3000, 2500)):
    t = num("BaramEngine.totalExp('shaman',%d,%d).total" % (che, ma))
    c = num("BaramEngine.totalExp('shaman',%d,%d).che" % (che, ma))
    m = num("BaramEngine.totalExp('shaman',%d,%d).ma" % (che, ma))
    if round(c + m, 1) != t:
        split_ok = False
check(split_ok, "합계 = 체력 누적 + 마력 누적 (1,000만 위 포함)")

# 목표까지 필요 경험치와 이어짐: 0 → 목표 = 목표의 여태 누적
eq(num("BaramEngine.needExp('rogue',0,0,260,65).total"),
   num("BaramEngine.totalExp('rogue',260,65).total"),
   "0에서 260/65까지 필요 경험치 = 260/65의 여태 누적")
eq(num("BaramEngine.needExp('taoist',140,165,2000,2000).total"),
   round(num("BaramEngine.totalExp('taoist',2000,2000).total")
         - num("BaramEngine.totalExp('taoist',140,165).total"), 1),
   "필요 경험치 = 목표 누적 − 현재 누적 (1,000만 위)")

# ── ⑦ 화면(index.html) 연결 ────────────────────────────────────
html = open(INDEX, encoding="utf-8").read()
for token in ('id="lifeTotal"', 'id="lifeChe"', 'id="lifeMa"',
              "E.totalExp(", "여태 누적"):
    check(token in html, "index.html 에 " + token + " 있음")
check('id="appVer"' in html and ">v10<" in html, "index.html 헤더에 버전 표기 v10 있음")
check("var APP_VER = 'v10';" in html, "index.html APP_VER = v10")
check("'무한정'" in html, "index.html 체마표에 무한정 구간 표기")
check("isFinite(row[1])" in html, "index.html 체마표 마지막 구간(무한정) 안전 처리")
check('id="btnRefresh"' in html, "index.html 헤더에 🔄 새로고침 버튼 있음")
check("function hardRefresh(" in html, "새로고침 버튼 처리(hardRefresh) 있음")
check("reg.update()" in html, "새로고침 → 서비스워커 업데이트 확인(reg.update)")
check("clearBaramCaches" in html and "caches.delete" in html,
      "새로고침 → baram- 캐시 비우기(caches.delete)")
check("'SKIP_WAITING'" in html, "새로고침 → 새 워커에 SKIP_WAITING 전달")

# ── ⑧ 서비스워커 자동 업데이트 ─────────────────────────────────
sw = open(SW, encoding="utf-8").read()
check("baram-v10" in sw and "baram-v9" not in sw, "sw.js 캐시 버전 baram-v10")
check("baram-v8" not in sw and "baram-v7" not in sw and "baram-v6" not in sw and "baram-v5" not in sw, "sw.js 옛 캐시 버전(baram-v9·v8·v7·v6·v5) 없음")
check("self.skipWaiting()" in sw, "sw.js install → skipWaiting()")
check("self.clients.claim()" in sw, "sw.js activate → clients.claim()")
check("indexOf('baram-') === 0" in sw, "sw.js 이전 baram- 캐시만 삭제")
check("navigator.serviceWorker.addEventListener('controllerchange'" in html
      or 'navigator.serviceWorker.addEventListener("controllerchange"' in html,
      "index.html controllerchange 자동 새로고침 연결")
check("location.reload()" in html, "index.html 자동 location.reload()")
check("hadController" in html, "index.html 최초 설치(hadController=false)는 새로고침 안 함")
check("새 버전이 준비됐어요" not in html, "index.html 수동 '새로고침' 토스트 제거")
check("engine.js" in sw and "network" in sw.lower(), "sw.js network-first 처리 있음")

# ── ⑨ 월간 경험치 달력 (v4) ─────────────────────────────
#'YYYY-MM-DD' 저장 키
keq = lambda expr, want, label: check(s(expr) == want, label + " → " + want + " (실제 " + str(s(expr)) + ")")
keq("BaramEngine.dayKey(2026,11,5)", "2026-12-05", "dayKey(2026, 11, 5)")
keq("BaramEngine.dayKey(2026,0,1)", "2026-01-01", "dayKey(2026, 0, 1) 두 자리 채움")
keq("BaramEngine.dayKey(new Date(2026,11,5))", "2026-12-05", "dayKey(Date) → 2026-12-05")

# 한 장은 일~토 7열, 그 달이 걸친 주 수만큼 (4~6주 → 28/35/42칸)
for y, m in ((2026, 11), (2026, 10), (2026, 4), (2028, 1), (2027, 0)):
    import calendar as _cal
    import datetime as _dt
    start = (_dt.date(y, m + 1, 1).weekday() + 1) % 7
    days = _cal.monthrange(y, m + 1)[1]
    want = ((start + days + 6) // 7) * 7
    check(num("BaramEngine.monthMatrix(%d,%d).length" % (y, m)) == want,
          "monthMatrix(%d,%d) %d칸(%d주)" % (y, m, want, want // 7))
    check(want in (28, 35, 42), "monthMatrix(%d,%d) 주 수가 4~6주 안" % (y, m))

# 2026년 12월: 1일이 화요일 → 앞 2칸 비고, 31일 다음은 빈 칸 없음(5주 35칸)
check(js("BaramEngine.monthMatrix(2026,11)[0] === null") and js("BaramEngine.monthMatrix(2026,11)[1] === null"),
      "2026년 12월 1일 앞 두 칸(일·월)은 빈 칸")
eq(num("BaramEngine.monthMatrix(2026,11).length"), 35, "2026년 12월은 5주(35칸)로 끝남")
keq("BaramEngine.monthMatrix(2026,11)[2].date", "2026-12-01", "2026년 12월 첫 칸 = 12-01")
eq(num("BaramEngine.monthMatrix(2026,11)[2].dow"), 2, "2026-12-01 은 화요일(dow 2)")
keq("BaramEngine.monthMatrix(2026,11)[32].date", "2026-12-31", "2026년 12월 마지막 칸 = 12-31")
check(js("BaramEngine.monthMatrix(2026,11)[33] == null"), "2026년 12월 31일 뒤 빈 칸 없음(35칸)")

# 2026년 11월: 1일이 일요일 → 첫 칸부터 11-01, 30일까지 30칸
keq("BaramEngine.monthMatrix(2026,10)[0].date", "2026-11-01", "2026년 11월 1일이 일요일 칸")
keq("BaramEngine.monthMatrix(2026,10)[29].date", "2026-11-30", "2026년 11월 마지막 칸 = 11-30 (5주)")
eq(num("BaramEngine.monthMatrix(2026,10)[0].dow"), 0, "2026-11-01 은 일요일(dow 0)")

# 윤년 2028년 2월 = 29칸, 2026년 2월(1일 일요일) = 28칸
eq(num("BaramEngine.monthMatrix(2028,1).filter(Boolean).length"), 29, "2028년 2월(윤년) 29일")
eq(num("BaramEngine.monthMatrix(2026,1).filter(Boolean).length"), 28, "2026년 2월 28일")
eq(num("BaramEngine.monthMatrix(2026,1).length"), 28, "2026년 2월은 4주(28칸)로 끝남")

# 모든 칸의 날짜가 하루씩 이어지고 형식이 맞는지 (2026~2028 전 달)
seq_ok = True
import datetime
import json as _j
for y in (2026, 2027, 2028):
    for m in range(12):
        arr = [c for c in _j.loads(js("JSON.stringify(BaramEngine.monthMatrix(%d,%d))" % (y, m))) if c]
        for i, c in enumerate(arr):
            d = datetime.date(y, m + 1, i + 1)
            if c["date"] != d.isoformat() or c["dow"] != (d.weekday() + 1) % 7:
                seq_ok = False
check(seq_ok, "2026~2028년 모든 달: 날짜 키·요일이 실제 달력과 일치")

# 월 합계
eq(num("BaramEngine.monthSum({'2026-12-01':2000,'2026-12-05':15000,'2026-11-30':100},2026,11)"),
   17000, "12월 합계 = 2,000억 + 1.5조 (다른 달 값 제외)")
eq(num("BaramEngine.monthSum({'2026-12-01':2000},2027,11)"), 0, "기록 없는 달 합계 = 0")
eq(num("BaramEngine.monthSum({},2026,11)"), 0, "빈 달력 합계 = 0")
eq(num("BaramEngine.monthSum(null,2026,11)"), 0, "달력 없음(null) 합계 = 0")
eq(num("BaramEngine.monthSum({'2026-12-31':'5000'},2026,11)"), 5000, "문자로 저장된 값도 합계에 포함")
eq(s("BaramEngine.formatExp(BaramEngine.monthSum({'2026-12-01':2000,'2026-12-05':15000},2026,11))"),
   "1조 7,000억", "12월 합계 화면 표기")

# 칸 표기: 좁아서 짧게 (2,000억 / 1.5조 / 20.2조 / 5,000만)
keq("BaramEngine.formatCellExp(2000)", "2,000억", "칸 표기 2,000억")
keq("BaramEngine.formatCellExp(15000)", "1.5조", "칸 표기 1.5조")
keq("BaramEngine.formatCellExp(202400)", "20.2조", "칸 표기 20.2조(도적 태성 여태 누적)")
keq("BaramEngine.formatCellExp(50000)", "5조", "칸 표기 5조")
keq("BaramEngine.formatCellExp(0.5)", "5,000만", "칸 표기 5,000만")
keq("BaramEngine.formatCellExp(0)", "", "값 없음은 빈 칸")

# 입력은 기존 parseExp 그대로 호환
eq(num("BaramEngine.parseExp('2000')"), 2000, "달력 입력 '2000' → 2,000억")
eq(num("BaramEngine.parseExp('2000억')"), 2000, "달력 입력 '2000억' → 2,000억")
eq(num("BaramEngine.parseExp('1.5조')"), 15000, "달력 입력 '1.5조' → 15,000억")
eq(num("BaramEngine.parseExp('1조 5000억')"), 15000, "달력 입력 '1조 5000억' → 15,000억")
eq(num("BaramEngine.parseExp('1조 5,000억')"), 15000, "달력 입력 '1조 5,000억' → 15,000억")

# 날짜 키 ↔ 값이 JSON 백업에 그대로 담겼다 돌아오는지
js("var __cal = {'2026-12-01':2000,'2026-12-05':15000}; var __bak = JSON.stringify({state:{profiles:[{calendar:__cal}]}});")
keq("JSON.parse(__bak).state.profiles[0].calendar['2026-12-05']", "15000", "백업 JSON 에 달력 값 포함")
eq(num("BaramEngine.monthSum(JSON.parse(__bak).state.profiles[0].calendar,2026,11)"), 17000,
   "백업에서 되돌린 달력 합계 1조 7,000억")

# ── ⑪ 스탯 입력 자동 인식 (v5): 게임 원단위 ↔ 만 단위 ─────────────
# 브리프 예시: 1309306 → 1400000, 1660785 → 1700000
for raw, want, label in [
        ("1309306", 130.9306, "원단위 1309306"),
        ("1400000", 140, "원단위 1400000"),
        ("1660785", 166.0785, "원단위 1660785"),
        ("1700000", 170, "원단위 1700000"),
        ("2600000", 260, "원단위 2600000"),
        ("600000", 60, "원단위 600000"),
        ("50000", 5, "원단위 50000"),
        ("1,309,306", 130.9306, "쉼표 원단위 1,309,306"),
        ("1309306 원", 130.9306, "원단위에 '원' 붙음"),
        (" 1309306 ", 130.9306, "앞뒤 공백 원단위"),
        ("10000", 1, "경계 10000 = 1만"),
        ("9999", 9999, "경계 바로 아래 9999 = 9,999만"),
        ("140", 140, "만 단위 140"),
        ("260", 260, "만 단위 260"),
        ("1500", 1500, "만 단위 1500"),
        ("130.9306", 130.9306, "만 단위 소수 130.9306"),
        ("65", 65, "만 단위 65"),
        ("2.5", 2.5, "만 단위 2.5"),
        ("140만", 140, "'만' 붙은 140만"),
        ("1500만", 1500, "'만' 붙은 1500만(원단위로 안 나눔)"),
        ("2000만", 2000, "'만' 붙은 2000만(원단위로 안 나눔)"),
        ("2,500만", 2500, "'만' 붙은 2,500만"),
        ("130만 9306", 130.9306, "혼합 130만 9306")]:
    eq(num("BaramEngine.parseStat('%s')" % raw.replace("'", "\\'")), want,
       "parseStat('%s') → %s만" % (raw, want))

# 인식 방식 표시(scaled/mixed): 화면 힌트에 쓰임
eq(s("String(BaramEngine.parseStatInfo('1309306').scaled)"), "true",
   "parseStatInfo('1309306').scaled = true(원단위로 나눔)")
eq(s("String(BaramEngine.parseStatInfo('140').scaled)"), "false",
   "parseStatInfo('140').scaled = false(만 단위 그대로)")
eq(s("String(BaramEngine.parseStatInfo('130만9306').mixed)"), "true",
   "parseStatInfo('130만9306').mixed = true(만 뒤 소수부)")
check(js("BaramEngine.parseStatInfo('abc') === null"), "parseStatInfo('abc') → null")
check(js("BaramEngine.parseStatInfo('') === null"), "parseStatInfo('') → null")

# 화면 표기가 다시 입력으로 돌아오는지(blur 후 값 재사용)
for v in (130.9306, 140, 2.5, 1500):
    eq(num("BaramEngine.parseStat(BaramEngine.formatStat(%s))" % v), v,
       "formatStat(%s) → 다시 parseStat 하면 그대로" % v)

# 입력이 그대로 계산까지 이어지는지: 1,309,306 → 1,400,000 (격수 마력 4조/만)
need = num("BaramEngine.needExp('rogue',0,BaramEngine.parseStat('1660785'),0,BaramEngine.parseStat('1700000')).ma")
eq(need, round(py_exp("gyeoksu", "ma", 170) - py_exp("gyeoksu", "ma", 166.0785), 1),
   "1660785 → 1700000 마력 필요 경험치 = 파이썬 검산(약 15조 6,860억)")
eq(num("BaramEngine.needExp('rogue',0,0,0,0).ma"), 0, "0 → 0 필요 경험치 0")
check(js("BaramEngine.parseStat('1309306') < BaramEngine.parseStat('1400000')"),
      "1309306 → 130.9306만 이 1400000 → 140만 보다 작음")

# 화면: 힌트 문구와 입력 처리 연결
for token in ('id="statHint"', "E.parseStatInfo", "setStatHint(", "게임 화면 숫자 그대로"):
    check(token in html, "index.html 에 " + token + " 있음")

# ── ⑫ 화면(index.html) 달력 연결 ───────────────────────────
for token in ('id="calTitle"', 'id="calSum"', 'id="calPrev"', 'id="calNext"', 'id="calToday"',
              'id="calGrid"', 'id="dayDlg"', 'id="dayExp"', 'id="daySave"', 'id="dayDel"',
              'id="dayHint"', 'id="calendar"',
              "E.monthMatrix(", "E.monthSum(", "E.formatCellExp(", "E.dayKey(",
              "function renderCalendar(", "function openDay(", "function saveDay(", "function delDay(",
              "calendar: normCalendar("):
    check(token in html, "index.html 에 " + token + " 있음")
check("위 <b>사냥 기록</b>과 따로 저장돼요" in html, "index.html 달력에 '사냥 기록과 따로 저장' 안내 있음")
check('data-tab="log"' in html and ".card-log" in html and ".cal{" in html,
      "index.html 사냥 기록 카드 안에 달력 배치")
check("var APP_VER = 'v10';" in html and 'id="appVer"' in html,
      "index.html 버전 v10 표기")

# 달력은 위 사냥 기록 차감(compute)과 섞이지 않는 독립 데이터
compute_src = html[html.index("function compute(p)"):html.index("/* ───────── 렌더")]
check("calendar" not in compute_src, "compute() 안에는 달력 데이터가 섞이지 않음")
check("function seedProfile()" in html and "calendar: {}" in html, "새 프로필에도 빈 달력(calendar) 생성")

# 화면 스크립트 문법 검사(실행하지 않고 컴파일만)
import json as _json
script_start = html.rindex("<script>") + len("<script>")
script_end = html.rindex("</script>")
inline = html[script_start:script_end]
try:
    ctx.eval("new Function(" + _json.dumps(inline) + ")")
    ok("index.html 화면 스크립트 문법 이상 없음")
except Exception as e:  # noqa: BLE001
    fail("index.html 화면 스크립트 문법 오류: " + str(e))


# ── ⑬ 미니 사냥 타이머 · 1분 전 BGM (v6) ────────────────────────
import re as _re
timer_src = html[html.index("var KEY = 'baram.timer.v1'"):]
for token in ('id="tmBox"', 'id="tmClock"', 'id="tmStart"', 'id="tmReset"', 'id="tmBgm"',
              'id="tmBadge"', 'id="tmPreview"', 'id="tmYtFrame"', 'id="tmStatus"'):
    check(token in html, "index.html 에 " + token + " 있음")
for m in (1, 5, 10, 30):
    check('data-tmadd="%d"' % m in html, "타이머 +%d분 버튼 있음" % m)
check(html.count('data-tmadd="') == 4, "타이머 시간 추가 버튼은 4종(+1·+5·+10·+30분)")
check('9QmC_ue4-Po' in html, "타이머 BGM 유튜브 영상 ID(9QmC_ue4-Po) 연결")

# 도트 4종
for name, label in (("squirrel", "다람쥐"), ("rabbit", "토끼"), ("pig", "돼지"), ("deer", "사슴")):
    check('data-pet="%s"' % name in html, "타이머에 %s 도트 캔버스 있음" % label)
    check(("    %s: {" % name) in timer_src, "타이머 스프라이트 데이터에 %s 있음" % name)
check(timer_src.count("rows: [") == 4, "타이머 스프라이트 rows 4종")

# 1분 전 BGM 트리거 · 저장 · 알림
check("60000" in timer_src, "타이머 1분(60000ms) 기준 있음")
check("'baram.timer.v1'" in timer_src, "타이머 상태 localStorage 키(baram.timer.v1)")
check("endAt" in timer_src and "Date.now()" in timer_src, "타이머 남은 시간은 endAt 기준으로 계산")
check("iframe_api" in timer_src, "YouTube IFrame API 로드")
check("onYouTubeIframeAPIReady" in timer_src, "YouTube IFrame API 준비 콜백")
check("warmYT" in timer_src and "mute()" in timer_src, "시작 클릭 때 BGM 자동재생 잠금 해제(무음 예열)")
check("function chime(" in timer_src and "AudioContext" in timer_src, "종료 8비트 알림음(Web Audio)")
check("fadeStopBGM" in timer_src, "종료 시 BGM 페이드 정지")
check("브라우저가 소리를 막았어요" in timer_src, "자동재생 차단 시 안내·폴백")
check("function addMin(" in timer_src and "S.endAt = Math.min(" in timer_src,
      "실행 중에도 +시간이 남은 시간에 누적")
check("function reset(" in timer_src and "function finish(" in timer_src, "초기화·종료 처리 있음")

# ── ⑭ 타이머 소리 조절 슬라이더 (v7) ─────────────────────────────
check('id="tmVol"' in html, "index.html 에 음량 슬라이더(tmVol) 있음")
check('id="tmVolPct"' in html, "index.html 에 음량 퍼센트 표시(tmVolPct) 있음")
check('type="range"' in html and 'id="tmVol"' in html and 'min="0"' in html
      and 'max="100"' in html and 'step="5"' in html and 'value="35"' in html,
      "음량 슬라이더는 range 0~100·5단위·기본 35")
check('🔊' in html, "음량 줄에 🔊 아이콘 있음")
check('id="tmVolPct">35%<' in html, "음량 표시 기본값 35%")
check('aria-label="BGM 소리 크기"' in html, "음량 슬라이더 접근성 이름 있음")
check("var DEFAULT_VOL = 35;" in timer_src, "기본 음량 상수 DEFAULT_VOL = 35")
check("vol: DEFAULT_VOL" in timer_src, "타이머 상태 초기 음량 35")
check("vol: S.vol" in timer_src, "localStorage(baram.timer.v1)에 volume(vol) 저장")
check("S.vol = clampVol(d.vol)" in timer_src, "새로고침 후 저장된 음량 복원")
check("function clampVol(" in timer_src and "Math.max(0, Math.min(100" in timer_src,
      "음량은 0~100으로 제한(clampVol)")
check("function applyVolume(" in timer_src and "setVolume(S.vol)" in timer_src,
      "슬라이더 음량 즉시 적용(applyVolume → setVolume)")
check(timer_src.count("setVolume(S.vol)") >= 3, "setVolume(S.vol) 적용 지점 3곳 이상(onReady·재생·슬라이더)")
check("setVolume(45)" not in timer_src and "setVolume(48)" not in timer_src,
      "옛 고정 음량(45·48) 제거")
check("yt.player.unMute()" in timer_src and "yt.player.setVolume(S.vol)" in timer_src,
      "0.7초 뒤 unMute 때도 저장 음량 적용")
check("var v = S.vol;" in timer_src, "종료 페이드는 현재 음량에서 시작")
check("el.vol.addEventListener('input'" in timer_src and "el.vol.addEventListener('change'" in timer_src,
      "슬라이더 input/change 이벤트 연결")
check("0.14 * (S.vol / 100)" in timer_src, "8비트 종료음 크기도 음량에 비례")
check("if (S.vol <= 0) return;" in timer_src, "음량 0이면 종료음 무음")

# 음량 clamp 동작 검사(소스에서 함수만 떼어 실행)
_clamp_m = _re.search(r"function clampVol\(v\) \{.*?\n  \}", timer_src, _re.S)
check(bool(_clamp_m), "clampVol 함수 본문 추출")
if _clamp_m:
    _c2 = quickjs.Context()
    _c2.eval("var DEFAULT_VOL = 35;")
    _c2.eval(_clamp_m.group(0))
    for _inp, _want in ((0, 0), (35, 35), (100, 100), (150, 100), (-10, 0), (50, 50), (7, 7)):
        _got = int(_c2.eval("clampVol(%d)" % _inp))
        check(_got == _want, "clampVol(%d) → %d%% (실제 %d)" % (_inp, _want, _got))
    for _expr, _want in (("clampVol(undefined)", 35), ("clampVol('abc')", 35), ("clampVol(null)", 0)):
        _got = int(_c2.eval(_expr))
        check(_got == _want, _expr + " → %d%% (실제 %d)" % (_want, _got))

# 종료음(chime)이 슬라이더 음량에 비례하는지 실제 실행으로 확인
_chime_m = _re.search(r"function chime\(\) \{.*?\n  \}", timer_src, _re.S)
check(bool(_chime_m), "chime 함수 본문 추출")
if _chime_m:
    _harness = """
var calls = [];
var S = { vol: __VOL__ };
var actx = {
  currentTime: 0,
  destination: {},
  createOscillator: function () {
    return { type: '', frequency: { value: 0 }, connect: function () {}, start: function () {}, stop: function () {} };
  },
  createGain: function () {
    return { gain: {
      setValueAtTime: function () {},
      exponentialRampToValueAtTime: function (v) { calls.push(v); }
    }, connect: function () {} };
  }
};
__FUNC__
chime();
Math.max.apply(null, calls.concat([0]));
"""
    for _vol, _want, _label in ((100, 0.14, "100%"), (35, 0.049, "35%"), (0, 0.0, "0%")):
        _src = _harness.replace("__VOL__", str(_vol)).replace("__FUNC__", _chime_m.group(0))
        try:
            _peak = float(quickjs.Context().eval(_src))
            _good = abs(_peak - _want) < 1e-9 if _want else _peak <= 0.0001
            check(_good, "종료음 최대 음량 " + _label + " → %.3f (실제 %.3f)" % (_want, _peak))
        except Exception as _e:  # noqa: BLE001
            fail("종료음 음량 검사(" + _label + ") 실행 실패: " + str(_e))


# ── ⑮ 달력 수식 입력 + 자정 넘긴 사냥 기록 어제로 (v8) ─────────
import json as _json3


def ev(expr):
    v = js("BaramEngine.evalExp(" + _json3.dumps(expr) + ")")
    if v is None:
        return None
    f = float(v)
    return int(f) if f == int(f) else round(f, 4)


for _inp, _want in (
    ("3395+1220", 4615),
    ("3,395억 + 1,220억", 4615),
    ("3,395억＋1,220억", 4615),          # 전각 +
    ("3395 - 1220", 2175),
    ("1.5조 + 500억", 15500),
    ("3395+1220-500", 4115),
    ("1.5조-5000억", 10000),
    ("2,000억", 2000),
    ("1조 5000억", 15000),
    ("5000만 + 5000만", 1),
    ("1,220억 − 3,395억", -2175),
):
    check(ev(_inp) == _want, "수식 %s → %s억 (실제 %s)" % (_inp, _want, ev(_inp)))
for _inp in ("", "   ", "abc", "억", None):
    check(ev(_inp) is None, "수식 " + repr(_inp) + " → 없음(None)")
check(int(js("BaramEngine.evalExpInfo('3395+1220').terms.length")) == 2, "evalExpInfo 항 2개")
check(int(js("BaramEngine.evalExpInfo('2,000억').terms.length")) == 1, "단일 값은 항 1개")
# 기존 parseExp 동작은 그대로(달력·사냥 기록 입력 호환)
check(ev("2,000억") == num("BaramEngine.parseExp('2,000억')"), "parseExp 호환(2,000억)")
check(num("BaramEngine.parseExp('19조 5,000억')") == 195000, "parseExp 호환(19조 5,000억)")

# 화면 연결: 수식 미리보기 · 어제로 넘기기 · 모달 합치기
for token in ('id="dayMerge"', 'id="btnMoveYesterday"', 'id="btnMoveToday"', 'class="daymerge"',
              "mvPrev.className = 'mv'", "mvNext.className = 'mv'",
              "function moveTodayLogs(", "function moveOneLog(", "function setupDayMerge(",
              "function todayLogSum(", "function todayLogsOf(", "function dayLogSum(",
              "function yesterdayKey(", "function shiftTsDay(", "E.evalExpInfo", "E.evalExp("):
    check(token in html, "index.html 에 " + token + " 있음")
check("var v = E.evalExp ? E.evalExp(raw) : E.parseExp(raw);" in html,
      "날짜 모달 저장이 수식 계산(evalExp)을 씀")
check("3,395+1,220" in html, "날짜 모달·달력에 수식 예시(3,395+1,220) 안내 있음")

# 넘기기는 날짜(ts)만 바꾼다 → 총 누적·남은 경험치 그대로
today_src = html[html.index("function todayLogsOf(p)"):]
move_src = today_src[:today_src.index("/* 날짜 모달: 지난 날짜면")]
check("l.eok =" not in move_src.split("function moveOneLog")[1] and "l.eok=" not in move_src.split("function moveOneLog")[1],
      "moveOneLog 는 기록 금액(eok)을 건드리지 않음")
check("l.ts = new Date(" in move_src, "moveTodayLogs 는 기록 날짜(ts)만 하루 앞으로 옮김")
check("p.calendar[dateStr] = Math.round((calBefore + total) * 10000) / 10000;" in html,
      "모달 합치기는 그 날짜 달력 칸에 오늘 합계를 더함")
check("date < todayKey() ? todayLogSum(p) : 0" in html and "date === todayKey()" in html,
      "합치기 버튼은 지난 날짜(오늘→과거)와 오늘 칸(어제→오늘) 두 경우에만 표시")
check("if (calHad) q.calendar[dateStr] = calBefore;" in html and "else delete q.calendar[dateStr];" in html,
      "되돌리기는 달력 칸도 원래대로(없던 칸은 삭제)")
check("backup.forEach(function (b)" in html and "if (l) l.ts = b.ts;" in html,
      "되돌리기는 기록 날짜를 원래대로 복원")


# ── ⑯ 사냥 기록 양방향 날짜 이동 ↤/↦ (v9) ─────────
# 날짜(ts)만 하루 옮기고 시:분:초는 그대로 → 12/5 23:41 +1일 = 12/6 23:41
_m = _re.search(r"function shiftTsDay\(ts, delta\) \{.*?\n  \}", html, _re.S)
check(_m is not None, "index.html 에 shiftTsDay() 정의 있음")
if _m:
    ctx.eval(_m.group(0))

    def _shift(y, mo, d, h, mi, delta):
        expr = ("(function(){var t=shiftTsDay(new Date(%d,%d,%d,%d,%d).getTime(),%d);"
                "var x=new Date(t);"
                "return x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate()+' '+x.getHours()+':'+('0'+x.getMinutes()).slice(-2);})()"
                % (y, mo - 1, d, h, mi, delta))
        return s(expr)

    for _args, _want, _why in (
        ((2026, 12, 5, 23, 41, 1), "2026-12-6 23:41", "어제 23:41 → 오늘 23:41(시각 유지)"),
        ((2026, 12, 6, 0, 29, -1), "2026-12-5 0:29", "오늘 00:29 → 어제 00:29"),
        ((2026, 12, 31, 23, 59, 1), "2027-1-1 23:59", "연말 12/31 → 1/1"),
        ((2026, 1, 1, 0, 5, -1), "2025-12-31 0:05", "연초 1/1 → 12/31"),
        ((2026, 3, 1, 12, 0, -1), "2026-2-28 12:00", "3/1 → 2/28(2026년 평년)"),
    ):
        _got = _shift(*_args)
        check(_got == _want, "shiftTsDay " + _why + " (" + str(_got) + ")")

# 각 기록 줄에 ↤·↦ 두 버튼이 항상 붙고, ↦는 과거 기록일 때만 열림
_move_one = html[html.index("function moveOneLog(id, delta)"):]
_move_one = _move_one[:_move_one.index("/* 날짜 모달: 지난 날짜면")]
check("mvPrev.className = 'mv'" in html and "mvNext.className = 'mv'" in html,
      "사냥 기록 모든 줄에 ↤·↦ 버튼을 만든다")
check("mvNext.disabled = !(key < todayKey());" in html,
      "↦는 오늘보다 과거 기록일 때만 열림(오늘·미래 기록은 잠금)")
check("if (todayStr(d) === todayStr()) {" not in html,
      "예전처럼 오늘 기록에만 ↤를 다는 분기는 없앰")
check("if (delta > 0 && calKey(new Date(target)) > todayKey())" in html,
      "↦는 오늘보다 뒤(미래)로 못 넘어가게 막음")
check("mvPrev.addEventListener('click', function () { moveOneLog(l.id, -1); });" in html,
      "↤ 클릭 → moveOneLog(id, -1)")
check("if (!mvNext.disabled) moveOneLog(l.id, 1);" in html,
      "↦ 클릭 → moveOneLog(id, 1)")
check("var target = shiftTsDay(l.ts, delta);" in html and "l.ts = target;" in html,
      "한 건 이동은 ts만 바꿈(eok 유지)")
check("x.ts = back; sortLogs(q); save(); renderAll();" in _move_one,
      "↤·↦ 모두 [되돌리기]로 원래 날짜 복원")
check("grid-template-columns:54px 1fr auto auto auto" in html,
      "기록 줄 격자가 버튼 3개(↤·↦·×) 자리를 가짐")
# 어제 기록을 오늘로 한 번에 가져오기(하단 일괄 버튼 · 오늘 달력 칸)
check('id="btnMoveToday"' in html, "하단에 [↦ 어제 기록 오늘로] 버튼 있음")
check("backBtn.textContent = '↦ 어제 '" in html, "하단 버튼에 어제 날짜·합계 표시")
check("moveYesterdayLogsToToday(false)" in html, "하단 버튼은 어제 기록 전부를 오늘로")
check("function moveYesterdayLogsToToday(alsoCal)" in html and
      "return moveDayLogs(yesterdayKey(), todayKey(), alsoCal);" in html,
      "어제→오늘 이동은 moveDayLogs(어제, 오늘) 공통 처리")
check("ui.dayMergeMode = 'pull'" in html and "moveYesterdayLogsToToday(true)" in html,
      "오늘 달력 칸에서 '어제 기록 오늘로 가져오기'(달력 칸에도 합산)")
check("moveDayLogs(fromKey, toKey, alsoCal)" in html and "logsOnDay(p, fromKey)" in html,
      "양방향 모두 하루치 기록 전체를 옮기는 공통 함수 사용")


# ── ⑰ 빠른 추가 버튼 (+500억 · +1,000억 · +2,000억 · +5,000억) (v10) ─────
# v9까지는 핸들러가 엉뚱한 속성(data-tmadd)을 읽어 Number(null)=0 → addLog(0)이 조용히 막혔습니다.
quick_btns = _re.findall(r'<button class="btn" data-add="(\d+)">', html)
check(quick_btns == ["500", "1000", "2000", "5000"],
      "빠른 추가 버튼 4개 data-add = 500·1000·2000·5000 (실제 " + str(quick_btns) + ")")
_qstart = html.index("Array.prototype.forEach.call(document.querySelectorAll('.quick .btn')")
_qend = html.index("$('btnDiff')", _qstart)
_quick_src = html[_qstart:_qend]
check("getAttribute('data-add')" in _quick_src, "빠른 추가 핸들러가 data-add 를 읽음")
check("data-tmadd" not in _quick_src, "빠른 추가 핸들러가 data-tmadd(타이머 속성)를 읽지 않음")
check("if (!(v > 0)) return;" in _quick_src, "빠른 추가는 0·NaN 이면 기록하지 않음")

# 핸들러 본문을 그대로 떼어 가짜 버튼으로 실행 → 실제로 addLog(500) 이 불리는지
_qctx = quickjs.Context()
_qctx.eval("""
var added = [], cleared = 0;
var BTN_VALUE = '__VAL__';
var btn = {
  getAttribute: function (k) { return k === 'data-add' ? BTN_VALUE : null; },
  addEventListener: function (t, fn) { this.click = fn; }
};
var document = { querySelectorAll: function () { return [btn]; } };
var expEl = { _v: 'stale', set value(v) { cleared++; }, get value() { return expEl._v; } };
var $ = function (id) { return expEl; };
function addLog(v) { added.push(v); }
""".replace("__VAL__", "500") + _quick_src + "\nbtn.click();\n")
check(str(_qctx.eval("added.join(',') ")) == "500", "+500억 클릭 → addLog(500) 호출 (실제 " + str(_qctx.eval("added.join(',') ")) + ")")
check(int(_qctx.eval("cleared")) == 1, "+500억 클릭 → 입력칸 비움")

_qctx2 = quickjs.Context()
_qctx2.eval("""
var added = [];
var btn = {
  getAttribute: function (k) { return k === 'data-add' ? String(null) : null; },
  addEventListener: function (t, fn) { this.click = fn; }
};
var document = { querySelectorAll: function () { return [btn]; } };
var expEl = { value: '' };
var $ = function () { return expEl; };
function addLog(v) { added.push(v); }
""" + _quick_src + "\nbtn.click();\n")
check(str(_qctx2.eval("added.length")) == "0", "data-add 가 없으면 기록하지 않음(예전 data-tmadd 버그 재발 방지)")


# ── ⑱ 사냥 기록 날짜별 묶음 로직 (v10) ─────────────────────────────
_bstart = html.index("/* ── v10 기록 묶음 — 테스트가 이 블록만 떼어 실행합니다 ── */")
_bend = html.index("/* ── v10 기록 묶음 끝 ── */", _bstart)
_group_src = html[_bstart:_bend]
check("function logDayGroups(p)" in _group_src and "function isDayOpen(key)" in _group_src
      and "function dayLabel(key)" in _group_src,
      "v10 기록 묶음 블록에 logDayGroups·isDayOpen·dayLabel 있음")

_gctx = quickjs.Context()
_gctx.eval(open(ENGINE, encoding="utf-8").read())
_gctx.eval("""
var E = BaramEngine;
var ui = { openDays: {} };
function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
function calKey(d) { return E.dayKey(d); }
function todayKey() { return calKey(new Date()); }
function yesterdayKey() {
  var n = new Date();
  return calKey(new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1));
}
function dayStartOf(key) {
  var a = String(key).split('-');
  return new Date(Number(a[0]), Number(a[1]) - 1, Number(a[2]));
}
""" + _group_src + """
var now = new Date();
function ts(daysAgo, h) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, h || 9, 30).getTime();
}
var logs = [
  { id: 't1', ts: ts(0, 9),  eok: 500 },
  { id: 't2', ts: ts(0, 14), eok: 800 },
  { id: 'y1', ts: ts(1, 8),  eok: 1000 },
  { id: 'y2', ts: ts(1, 13), eok: 2000 },
  { id: 'y3', ts: ts(1, 21), eok: 1200 },
  { id: 'o1', ts: ts(3, 19), eok: 2500 }
];
var g = logDayGroups({ logs: logs });
JSON.stringify({
  n: g.length,
  keys: g.map(function (x) { return x.key; }),
  todayKey: todayKey(), yesterdayKey: yesterdayKey(), oldKey: calKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3)),
  counts: g.map(function (x) { return x.logs.length; }),
  sums: g.map(function (x) { return x.sum; }),
  firstIds: g.map(function (x) { return x.logs[0].id; }),
  total: g.reduce(function (s, x) { return s + x.logs.length; }, 0)
})
""")
_g = _json3.loads(str(_gctx.eval("JSON.stringify({n:g.length,keys:g.map(function(x){return x.key}),"
                                "todayKey:todayKey(),yesterdayKey:yesterdayKey(),"
                                "oldKey:calKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-3)),"
                                "counts:g.map(function(x){return x.logs.length}),"
                                "sums:g.map(function(x){return x.sum}),"
                                "firstIds:g.map(function(x){return x.logs[0].id}),"
                                "total:g.reduce(function(s,x){return s+x.logs.length},0)})")))
eq(_g["n"], 3, "서로 다른 3일 → 묶음 3개")
eq(_g["total"], 6, "모든 기록이 빠짐없이 묶임(6건)")
eq(_g["keys"][0], _g["todayKey"], "첫 묶음 = 오늘")
eq(_g["keys"][1], _g["yesterdayKey"], "두 번째 묶음 = 어제")
eq(_g["keys"][2], _g["oldKey"], "세 번째 묶음 = 3일 전(최근 날짜가 위)")
eq(_g["counts"], [2, 3, 1], "묶음별 기록 수 2·3·1")
eq(_g["sums"], [1300, 4200, 2500], "묶음별 합계 1,300·4,200·2,500억")
eq(_g["firstIds"], ["t2", "y3", "o1"], "묶음 안에서는 최근 기록이 먼저(t2·y3·o1)")

# 기본 펼침/접힘 — 오늘만 펼침, 어제·이전은 접힘. 누른 상태는 기억
check(_gctx.eval("isDayOpen(todayKey())") is True, "오늘 묶음은 기본 펼침")
check(_gctx.eval("isDayOpen(yesterdayKey())") is False, "어제 묶음은 기본 접힘")
check(_gctx.eval("isDayOpen(calKey(new Date(2000,0,1)))") is False, "오래된 날짜 묶음은 기본 접힘")
_gctx.eval("ui.openDays[yesterdayKey()] = true;")
check(_gctx.eval("isDayOpen(yesterdayKey())") is True, "사용자가 펼친 어제 묶음은 기억됨")
_gctx.eval("ui.openDays[todayKey()] = false;")
check(_gctx.eval("isDayOpen(todayKey())") is False, "사용자가 접은 오늘 묶음도 기억됨")
_gctx.eval("ui.openDays = {};")
check(_gctx.eval("isDayOpen(todayKey())") is True, "기억 비우면 오늘은 다시 펼침")

# 머리 이름: 오늘 / 어제 / 12/3 · 보조 표기 (요일)
_lab_today = _json3.loads(str(_gctx.eval("JSON.stringify(dayLabel(todayKey()))")))
_lab_y = _json3.loads(str(_gctx.eval("JSON.stringify(dayLabel(yesterdayKey()))")))
_lab_o = _json3.loads(str(_gctx.eval("JSON.stringify(dayLabel(calKey(new Date(2000,0,1))))")))
eq(_lab_today["name"], "오늘", "오늘 묶음 이름 = 오늘")
eq(_lab_y["name"], "어제", "어제 묶음 이름 = 어제")
echo = "2000/1/1"
eq(_lab_o["name"], echo, "다른 해 날짜는 연도까지 표기")
check("(" in _lab_today["sub"] and ")" in _lab_today["sub"], "오늘 묶음에 요일 표기 (" + _lab_today["sub"] + ")")
check("/" in _lab_today["sub"], "오늘 묶음에 날짜 표기 (" + _lab_today["sub"] + ")")
check(_lab_o["sub"] in ("(토)", "(금)", "(일)", "(월)", "(화)", "(수)", "(목)"),
      "다른 날짜는 요일만 보조 표기 (" + _lab_o["sub"] + ")")

# 빈 기록·한 건이면 그대로 동작
check(str(_gctx.eval("logDayGroups({ logs: [] }).length")) == "0", "기록 0건 → 묶음 0개")
check(str(_gctx.eval("logDayGroups({}).length")) == "0", "logs 없음도 오류 없이 0개")


# 화면 연결(v10)
for token in ('id="btnLogAll"', "head.className = 'logday-head'", "className = 'logday'",
              "li2.className = 'logrow'", "rows.className = 'logrows'",
              "head.setAttribute('aria-expanded'", "head.setAttribute('aria-controls'",
              "class=\"badge n\"", "class=\"badge e\"", "회</span>",
              "function toggleDay(", "ui.openDays", "openDays: {}"):
    check(token in html, "index.html 에 " + token + " 있음")
check("return key === todayKey();" in html, "기본 펼침 판정: 오늘만 펼침")
check("ui.openDays[todayKey()] = true;" in html, "새 기록을 더하면 오늘 묶음을 펼침")
check("ui.openDays[toKey] = true;" in html, "날짜 이동(하루치) 후 옮겨 간 묶음을 펼침")
check("ui.openDays[calKey(new Date(target))] = true;" in html, "날짜 이동(한 건) 후 옮겨 간 묶음을 펼침")
check("if (open) {" in html and "rows.hidden = !open;" in html, "접힌 묶음은 줄을 그리지 않고 hidden")
check("ul.loglist li.logday:not(.open) ul.logrows{display:none}" in html, "접힌 묶음 줄 숨김 CSS")
check("head.addEventListener('click', function () { toggleDay(g.key); });" in html,
      "날짜 머리 클릭 → 접기/펼치기")
check("allBtn.hidden = groups.length < 2;" in html, "묶음이 1개면 모두 펼치기 버튼 숨김")
check("$('btnLogAll').addEventListener('click'" in html, "모두 펼치기/접기 버튼 연결")
check("mvPrev.addEventListener('click', function () { moveOneLog(l.id, -1); });" in html
      and "if (!mvNext.disabled) moveOneLog(l.id, 1);" in html,
      "접기 안에서도 ↤·↦ 그대로 동작")
check("x.addEventListener('click', function () { removeLog(l.id); });" in html,
      "접기 안에서도 × 삭제 그대로 동작")


import json as _json2
blocks = _re.findall(r"<script>(.*?)</script>", html, _re.S)
check(len(blocks) >= 1, "index.html 인라인 스크립트 블록 %d개" % len(blocks))
all_ok = True
for i, blk in enumerate(blocks):
    try:
        ctx.eval("new Function(" + _json2.dumps(blk) + ")")
    except Exception as e:  # noqa: BLE001
        all_ok = False
        fail("index.html 스크립트 블록 %d 문법 오류: %s" % (i + 1, e))
check(all_ok, "index.html 모든 인라인 스크립트 문법 정상")


print()
if fails:
    print("RESULT: FAIL (%d/%d)" % (len(fails), len(fails) + len(oks)))
    sys.exit(1)
print("RESULT: ALL PASS (%d)" % len(oks))
