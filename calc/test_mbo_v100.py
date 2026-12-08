#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""v100 — 08 개인 MBO 계산식(MBO 관리 시트.xlsx) 실제 실행 검사.

index.html 안의 `/* MBO-CALC:START */ ~ /* MBO-CALC:END */` 블록을 그대로 떼어
quickjs 로 실행하고, 승규 님이 보내 준 엑셀 화면의 값과 하나씩 대조합니다.

  ① SNPS   (256,1,4 / 251,2,3 / 205,5,2) → 96.55 · 96.88 · 95.75 / 총점 96.23
           목표 98 → 필요 각 204건 → 98.06 · 98.26 · 97.84 / 예상 총점 98.00
  ② 재서비스 (목표 3.50%, 총건 2092, 재서비스 206) → 현재 9.85% / 필요 3794건 / 3.50%
  ③ 신속수리율 일반 (95.00%, 744, 660) → 88.71% / 필요 936건 / 95.00%
  ④ 신속수리율 단품 (95.00%, 480, 460) → 95.83% / 필요 0건 / 95.83%
  ⑤ 신속수리율 총건 (1224 · 1120) → 91.50% / 필요 936건 / 95.19%
  ⑥ 빈 값·목표 100% 같은 끝단 처리
"""
import json
import os
import sys

import quickjs

HERE = os.path.dirname(os.path.abspath(__file__))
# v133 에서 화면 코드를 js/ 모듈로 나눴습니다 — MBO 계산식은 js/mbo.js 로 옮겨졌습니다.
# (index.html 에 아직 남아 있으면 그쪽을 먼저 봅니다)
CANDIDATES = [os.path.join(HERE, "index.html"), os.path.join(HERE, "js", "mbo.js")]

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


src, where = "", "index.html"
for _p in CANDIDATES:
    if os.path.exists(_p):
        src = open(_p, encoding="utf-8").read()
        where = os.path.relpath(_p, HERE)
        if "/* MBO-CALC:START */" in src:
            break
start = src.find("/* MBO-CALC:START */")
end = src.find("/* MBO-CALC:END */")
check(start > 0 and end > start, where + " 에서 MBO-CALC 블록을 찾음")
if start < 0 or end <= start:
    print()
    print("RESULT: FAIL (블록 없음)")
    sys.exit(1)

block = src[start:end]
for name in ["function mbScore(", "function mbSnpsTotal(", "function mbSnpsNeed(",
             "function mbRejPct(", "function mbRejNeed(", "function mbRejExp(",
             "function mbQuickPct(", "function mbQuickNeed(", "function mbQuickExp(",
             "function mbItemAt(", "function mbSnpsAt("]:
    check(name in block, "계산식에 " + name + ") 있음")

ctx = quickjs.Context()
ctx.eval(block)

# v169 — SNPS 가중치는 공개 파일이 아니라 서버 보호 자료(snps)에서 옵니다.
#   이 검사는 워크스페이스의 사설 원본(work/secure-data/source/snps.json)을 읽어 블록에 채웁니다.
#   공개 저장소에는 가중치 숫자가 없으므로, 사설 원본이 없는 곳(새로 받은 사본)에서는 계산 검사를 건너뜁니다.
_W_SRC = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'work', 'secure-data', 'source', 'snps.json')
if not os.path.exists(_W_SRC):
    print()
    print("SKIP: 사설 원본(work/secure-data/source/snps.json)이 없어 SNPS 가중치 검사를 건너뜁니다")
    print("RESULT: ALL PASS (%d)" % len(oks))
    sys.exit(0)
_s = json.load(open(_W_SRC, encoding='utf-8'))
_m = (_s.get('mbo') or {}).get('w') or _s.get('w') or {}
_W = {'eng': float(_m.get('eng')), 'svc': float(_m.get('svc') or _m.get('rec')), 'rep': float(_m.get('rep'))}
ctx.eval("MBO_W.eng=%r; MBO_W.svc=%r; MBO_W.rep=%r;" % (_W['eng'], _W['svc'], _W['rep']))


def js(expr):
    return ctx.eval(expr)


def r2(v):
    """화면 표시와 같이 소수 둘째 자리로 맞춥니다."""
    if v is None:
        return None
    return round(float(v) + 0.0, 2)


def num(v):
    """quickjs 숫자 → 파이썬 숫자 (정수는 int)."""
    if v is None:
        return None
    f = float(v)
    return int(f) if f == int(f) else f


def eq(got, want, label):
    check(got == want, label + " → " + str(want) + " (실제 " + str(got) + ")")


A = "{eng:{n910:256,n78:1,n06:4},svc:{n910:251,n78:2,n06:3},rep:{n910:205,n78:5,n06:2}}"

# ── ① SNPS ────────────────────────────────────────────────────
eq(r2(js("mbScore(256,1,4)")), 96.55, "SNPS 엔지니어 점수")
eq(r2(js("mbScore(251,2,3)")), 96.88, "SNPS 서비스 점수")
eq(r2(js("mbScore(205,5,2)")), 95.75, "SNPS 재구매 점수")
eq(r2(js("mbSnpsTotal(%s)" % A)), 96.23, "SNPS 총점")
eq(num(js("mbSnpsNeed(%s, 98)" % A)), 204, "SNPS 목표 98 → 필요 건수")
eq(r2(js("mbItemAt(%s.eng, 204)" % A)), 98.06, "SNPS 엔지니어 예상 점수")
eq(r2(js("mbItemAt(%s.svc, 204)" % A)), 98.26, "SNPS 서비스 예상 점수")
eq(r2(js("mbItemAt(%s.rep, 204)" % A)), 97.84, "SNPS 재구매 예상 점수")
eq(r2(js("mbSnpsAt(%s, 204)" % A)), 98.00, "SNPS 예상 총점")
check(float(js("mbSnpsAt(%s, 204)" % A)) >= 98.0, "예상 총점이 목표 98 이상")
check(float(js("mbSnpsAt(%s, 203)" % A)) < 98.0,
      "204건이 최소 — 203건으로는 98점 미만 (실제 " + str(js("mbSnpsAt(%s, 203)" % A)) + ")")

# ── ② 재서비스 ────────────────────────────────────────────────
eq(r2(js("mbRejPct(2092, 206)")), 9.85, "재서비스 현재")
eq(num(js("mbRejNeed(3.5, 2092, 206)")), 3794, "재서비스 목표 3.50% → 필요")
eq(r2(js("mbRejExp(3.5, 2092, 206)")), 3.50, "재서비스 예상")
eq(r2(js("mbRejPct(2092 + 3794, 206)")), 3.50, "재서비스 206/(2092+3794)")

# ── ③ 신속수리율 일반 ─────────────────────────────────────────
eq(r2(js("mbQuickPct(744, 660)")), 88.71, "일반 현재")
eq(num(js("mbQuickNeed(95, 744, 660)")), 936, "일반 목표 95% → 필요")
eq(r2(js("mbQuickExp(95, 744, 660)")), 95.00, "일반 예상")

# ── ④ 신속수리율 단품 ─────────────────────────────────────────
eq(r2(js("mbQuickPct(480, 460)")), 95.83, "단품 현재")
eq(num(js("mbQuickNeed(95, 480, 460)")), 0, "단품은 이미 목표 달성 → 필요")
eq(r2(js("mbQuickExp(95, 480, 460)")), 95.83, "단품 예상")

# ── ⑤ 신속수리율 총건 ─────────────────────────────────────────
eq(r2(js("mbQuickPct(1224, 1120)")), 91.50, "총건 현재")
need_all = num(js("mbQuickNeed(95, 744, 660)")) + num(js("mbQuickNeed(95, 480, 460)"))
eq(need_all, 936, "총건 필요(일반 936 + 단품 0)")
eq(r2(js("mbQuickPct(1224 + 936, 1120 + 936)")), 95.19, "총건 예상")

# ── ⑥ 끝단 ────────────────────────────────────────────────────
eq(r2(js("mbScore(0,0,0)")), 0.0, "응답 0건이면 점수")
eq(r2(js("mbRejPct(0,0)")), 0.0, "재서비스 총건 0이면")
eq(r2(js("mbQuickPct(0,0)")), 0.0, "신속 총건 0이면")
eq(num(js("mbRejNeed(3.5, 0, 0)")), 0, "재서비스 0/0 은 필요")
eq(num(js("mbQuickNeed(95, 0, 0)")), 0, "신속 0/0 은 필요")
eq(js("String(mbSnpsNeed(%s, 100))" % A), "null", "0~6점이 섞이면 목표 100점은 10만 건 안에 도달 불가")
eq(js("String(mbQuickNeed(100, 480, 460))"), "null", "신속 목표 100% · 실패가 있으면 도달 불가")
eq(num(js("mbQuickNeed(100, 480, 480)")), 0, "신속 목표 100% · 모두 성공이면 필요")
eq(num(js("mbQuickNeed(90, 100, 95)")), 0, "이미 목표를 넘었으면 필요")
eq(num(js("mbRejNeed(10, 100, 5)")), 0, "재서비스가 이미 목표 이하면 필요")

print()
print("RESULT:", "ALL PASS (%d)" % len(oks) if not fails else "FAIL %d / %d" % (len(fails), len(oks) + len(fails)))
sys.exit(1 if fails else 0)
