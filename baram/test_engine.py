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
check('id="appVer"' in html and ">v3<" in html, "index.html 헤더에 버전 표기 v3 있음")
check("var APP_VER = 'v3';" in html, "index.html APP_VER = v3")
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
check("baram-v3" in sw, "sw.js 캐시 버전 baram-v3")
check("baram-v2" not in sw, "sw.js 옛 캐시 버전(baram-v2) 없음")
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

print()
if fails:
    print("RESULT: FAIL (%d/%d)" % (len(fails), len(fails) + len(oks)))
    sys.exit(1)
print("RESULT: ALL PASS (%d)" % len(oks))
