#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""바람의나라 체마 계산기 — '여태 누적 경험치' 검사.

engine.js 를 quickjs 로 그대로 실행해, 구간표 처음(0만)부터 현재 체력·마력까지
쌓아 온 경험치(체력/마력/합계)가 맞는지 봅니다.

기대값은 아래에 따로 적어 둔 구간표로 파이썬이 직접 더해 만들고,
엔진 결과와 하나씩 대조합니다. (엔진 표를 읽어 쓰지 않아 서로 검산이 됩니다)

  예) 도적(격수) 체력 260만 → 20조 2,400억 / 마력 65만 → 17조 9,800억
      합계 38조 2,200억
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
# [최소(만), 최대(만), 1만당 필요 경험치(억)]
T = {
    "gyeoksu": {
        "che": [[0, 80, 20], [80, 100, 40], [100, 120, 100], [120, 150, 200],
                [150, 170, 400], [170, 200, 600], [200, 220, 800], [220, 230, 1200],
                [230, 240, 1800], [240, 250, 4000], [250, 260, 8000], [260, 1000, 20000]],
        "ma": [[0, 10, 40], [10, 15, 80], [15, 20, 200], [20, 25, 400],
               [25, 30, 800], [30, 40, 1200], [40, 45, 1600], [45, 50, 2400],
               [50, 55, 4000], [55, 60, 8000], [60, 65, 16000], [65, 1000, 40000]],
    },
    "bigyeoksu": {
        "che": [[0, 40, 20], [40, 50, 40], [50, 60, 100], [60, 70, 200],
                [70, 80, 400], [80, 90, 600], [90, 100, 800], [100, 110, 1200],
                [110, 120, 1800], [120, 125, 2400], [125, 130, 4000], [130, 140, 8000],
                [140, 150, 20000], [150, 160, 40000], [160, 165, 100000], [165, 170, 200000],
                [170, 1000, 400000]],
        "ma": [[0, 60, 40], [60, 70, 80], [70, 80, 200], [80, 90, 400],
               [90, 100, 800], [100, 110, 1200], [110, 120, 1600], [120, 140, 2400],
               [140, 155, 3600], [155, 160, 8000], [160, 165, 16000], [165, 1000, 40000]],
    },
}

JOB_TYPE = {"warrior": "gyeoksu", "rogue": "gyeoksu",
            "shaman": "bigyeoksu", "taoist": "bigyeoksu"}


def py_exp(type_key, stat_key, to):
    """파이썬이 직접 더한 기대값(억). 0 ~ to(만)."""
    to = max(0.0, min(1000.0, float(to)))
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

# ── ② 손으로 검산한 대표 값 ─────────────────────────────────────
# 도적(격수) 체 260 / 마 65  → 체 20조 2,400억 · 마 17조 9,800억 · 합 38조 2,200억
#   0~80:80×20=1,600 · ~100:20×40=800 · ~120:20×100=2,000 · ~150:30×200=6,000
#   ~170:20×400=8,000 · ~200:30×600=18,000 · ~220:20×800=16,000 · ~230:10×1,200=12,000
#   ~240:10×1,800=18,000 · ~250:10×4,000=40,000 · ~260:10×8,000=80,000  ⇒ 202,400
eq(num("BaramEngine.totalExp('rogue',260,65).che"), 202400, "도적 체력 260만 누적 체력 경험치")
eq(num("BaramEngine.totalExp('rogue',260,65).ma"), 179800, "도적 마력 65만 누적 마력 경험치")
eq(num("BaramEngine.totalExp('rogue',260,65).total"), 382200, "도적 260/65 여태 누적 합계")
eq(s("BaramEngine.formatExp(BaramEngine.totalExp('rogue',260,65).total)"), "38조 2,200억",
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

# ── ③ 네 직업 × 여러 지점을 파이썬 검산과 전부 대조 ─────────────
points = [0, 1, 6.5, 10, 25, 40, 50, 60, 65, 70, 80, 85, 86, 90, 100,
          110, 120, 125, 130, 140, 150, 160, 165, 170, 198, 200, 220, 230,
          240, 250, 260, 270, 300, 500, 1000]
bad = 0
for job in ("warrior", "rogue", "shaman", "taoist"):
    for che in points:
        for ma in (0, 2.5, 65, 110, 165, 400):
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
    len(points) * 6, bad))

# ── ④ 성질 검사: 단조 증가 · 0부터 합과 같음 · 합계 = 체 + 마 ────
mono_ok = True
for job in ("rogue", "taoist"):
    prev = -1
    for che in range(0, 1001, 5):
        v = num("BaramEngine.expFromStart('%s','che',%d)" % (JOB_TYPE[job], che))
        if v < prev:
            mono_ok = False
        prev = v
check(mono_ok, "체력이 오를수록 누적 경험치가 줄지 않음(0~1,000만)")

eq(num("BaramEngine.totalExp('rogue',199.5,64.5).total"),
   round(py_exp("gyeoksu", "che", 199.5) + py_exp("gyeoksu", "ma", 64.5), 1),
   "소수 지점(199.5/64.5) 검산 일치")

split_ok = True
for che, ma in ((260, 65), (120, 40), (1000, 1000)):
    t = num("BaramEngine.totalExp('shaman',%d,%d).total" % (che, ma))
    c = num("BaramEngine.totalExp('shaman',%d,%d).che" % (che, ma))
    m = num("BaramEngine.totalExp('shaman',%d,%d).ma" % (che, ma))
    if round(c + m, 1) != t:
        split_ok = False
check(split_ok, "합계 = 체력 누적 + 마력 누적")

# 목표까지 필요 경험치와 이어짐: 0 → 목표 = 목표의 여태 누적
eq(num("BaramEngine.needExp('rogue',0,0,260,65).total"),
   num("BaramEngine.totalExp('rogue',260,65).total"),
   "0에서 260/65까지 필요 경험치 = 260/65의 여태 누적")

# ── ⑤ 화면(index.html) 연결 ────────────────────────────────────
html = open(INDEX, encoding="utf-8").read()
for token in ('id="lifeTotal"', 'id="lifeChe"', 'id="lifeMa"',
              "E.totalExp(", "여태 누적"):
    check(token in html, "index.html 에 " + token + " 있음")
check('id="appVer"' in html and ">v2<" in html, "index.html 헤더에 버전 표기 v2 있음")
check('id="btnRefresh"' in html, "index.html 헤더에 🔄 새로고침 버튼 있음")
check("function hardRefresh(" in html, "새로고침 버튼 처리(hardRefresh) 있음")
check("reg.update()" in html, "새로고침 → 서비스워커 업데이트 확인(reg.update)")
check("clearBaramCaches" in html and "caches.delete" in html,
      "새로고침 → baram- 캐시 비우기(caches.delete)")
check("'SKIP_WAITING'" in html, "새로고침 → 새 워커에 SKIP_WAITING 전달")

# ── ⑥ 서비스워커 자동 업데이트 ─────────────────────────────────
sw = open(SW, encoding="utf-8").read()
check("baram-v2" in sw, "sw.js 캐시 버전 baram-v2")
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
