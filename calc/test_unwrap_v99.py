#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""v99 — 주차할인 응답 언랩(levels · pickList · pickNumber · pickField) 실제 실행 검사.

index.html 안에 있는 언랩 함수를 그대로 뽑아 quickjs 로 실행하고, mhp 서버가 실제로
보내는 여러 모양({status, meta, data} 한 겹 감싸기 · data.content · 문자열 이중 인코딩 ·
맨 배열)에 대해 할인 상품 목록·크레딧·적용 결과가 제대로 나오는지 확인합니다.

  1) 함수를 뽑아내지 못하면 실패 (이름이 바뀌면 여기서 먼저 걸립니다)
  2) 할인 상품 / 적용 내역 — 배열이 어느 층에 있든 찾아냄
  3) 크레딧 — 숫자 0 도 값으로 읽음(0원이 '-'(미확인)로 보이면 안 됨)
  4) 적용 결과 — SUCCESS 를 감싼 응답에서도 찾아냄
  5) 오류 메시지 — {data:{error_description}} 도 찾아냄
"""
import json
import os
import re
import sys

import quickjs

HERE = os.path.dirname(os.path.abspath(__file__))
# v133 에서 화면 코드를 js/ 모듈로 나눴습니다 — 주차 언랩 함수는 js/parking.js 로 옮겨졌습니다.
# (index.html 에 아직 남아 있으면 그쪽을 먼저 봅니다)
CANDIDATES = [os.path.join(HERE, "index.html"), os.path.join(HERE, "js", "parking.js")]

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
        if "function levels(d){" in src:
            break

start = src.find("  function levels(d){")
end = src.find("  function pad(n){")
check(start > 0 and end > start, where + " 에서 levels() ~ pickField() 블록을 찾음")
if start < 0 or end <= start:
    print()
    print("RESULT: FAIL (블록 없음)")
    sys.exit(1)

block = src[start:end]
for name in ["function levels(", "function pickList(", "function pickNumber(", "function pickField("]:
    check(name in block, "언랩 블록에 " + name + ") 있음")
check("LIST_KEYS" in block and "NUM_KEYS" in block, "목록·숫자 키 사전 있음")

ctx = quickjs.Context()
ctx.eval(block)


def js(expr):
    return ctx.eval(expr)


# ── 1) 할인 상품 ───────────────────────────────────────────────
DIS_LIST = [{"discountItemId": "A1", "discountItemName": "1시간 할인"},
            {"discountItemId": "B2", "discountItemName": "2시간 할인"}]
DIS = json.dumps(DIS_LIST, ensure_ascii=False)
DOUBLE = json.dumps({"status": 200, "data": json.dumps({"status": 200, "data": DIS_LIST}, ensure_ascii=False)}, ensure_ascii=False)
cases = [
    ("{status:200,meta:{count:2},data:%s}" % DIS, 2, "status·meta·data 한 겹 감싸기"),
    ("{status:200,data:{content:%s,meta:{total:2}}}" % DIS, 2, "data 안의 content"),
    ("JSON.parse(%s)" % json.dumps(DOUBLE, ensure_ascii=False), 2, "문자열로 이중 인코딩된 본문"),
    (DIS, 2, "맨 배열"),
    ("{content:%s}" % DIS, 2, "content 만 있는 응답"),
    ("{status:200,items:%s}" % DIS, 2, "items 키"),
    ("{status:200,data:[]}", 0, "빈 배열"),
    ("{status:200,data:{list:[]}}", 0, "빈 list"),
    ("{status:500,data:{error:'x'}}", 0, "오류 응답"),
    ("null", 0, "null"),
]
for payload, want, label in cases:
    got = js("pickList(%s).length" % payload)
    check(got == want, "할인 상품 목록 %s → %s (실제 %s)" % (label, want, got))

names = js("pickList({status:200,data:%s}).map(function(x){return x.discountItemName;}).join('|')" % DIS)
check(names == "1시간 할인|2시간 할인", "할인 상품 이름이 순서대로 나옴 — 실제 %s" % names)

# ── 2) 스토어 크레딧 ───────────────────────────────────────────
credit_cases = [
    ("{status:200,data:12345}", 12345, "data 가 숫자"),
    ("{status:200,data:{credit:5000}}", 5000, "data.credit"),
    ("{status:200,data:{data:{storeCredit:0}}}", 0, "두 겹 · 0원"),
    ("{status:200,data:{balance:'8700'}}", 8700, "문자열 숫자"),
    ("{data:{amount:250}}", 250, "data.amount"),
    ("{status:200,data:{}}", None, "값이 없으면 null"),
    ("{status:200,data:{error:'x'}}", None, "오류 응답은 null"),
]
for payload, want, label in credit_cases:
    got = js("pickNumber(%s)" % payload)
    got = None if got is None else got
    check(got == want, "크레딧 %s → %s (실제 %s)" % (label, want, got))

# 0원이 '-' 로 보이지 않는지(loadCredit 의 표시 조건)까지 확인
zero_ok = js("(function(){var v=pickNumber({status:200,data:{credit:0}});return v==null?'null':String(v);})()")
check(zero_ok == "0", "크레딧 0원이 null 이 아니라 0 으로 표시 — 실제 %s" % zero_ok)

# ── 3) 적용 결과 ───────────────────────────────────────────────
apply_cases = [
    ("{status:200,data:{resultCd:'SUCCESS'}}", "SUCCESS", "data.resultCd"),
    ("{status:200,resultCode:'SUCCESS'}", "SUCCESS", "맨 resultCode"),
    ("{status:201,data:{data:{resultCd:'FAIL'}}}", "FAIL", "두 겹 resultCd"),
    ("{status:200,meta:{}}", "", "결과 코드 없음"),
]
for payload, want, label in apply_cases:
    got = js("String(pickField(%s,['resultCd','resultCode']))" % payload)
    check(got == want, "적용 결과 %s → '%s' (실제 '%s')" % (label, want, got))

# ── 4) 적용 내역 · 오류 메시지 ─────────────────────────────────
hist = js("pickList({status:200,data:{content:[{discountUseState:'WAIT',applyCount:1}]}}).length")
check(hist == 1, "적용 내역 data.content → 1건 (실제 %s)" % hist)
hist2 = js("pickList({status:200,data:{content:[],meta:{count:0}}}).length")
check(hist2 == 0, "적용 내역 빈 content → 0건 (실제 %s)" % hist2)
emsg = js("String(pickField({status:400,data:{error_description:'비밀번호 만료'}},['error_description','resultMessage','error']))")
check(emsg == "비밀번호 만료", "오류 메시지 data.error_description — 실제 %s" % emsg)
nested = js("String(pickField({data:{data:{resultMessage:'이미 적용된 차량입니다'}}},['error_description','resultMessage','error']))")
check(nested == "이미 적용된 차량입니다", "두 겹 resultMessage — 실제 %s" % nested)

print()
print("RESULT:", "ALL PASS (%d)" % len(oks) if not fails else "FAIL %d / %d" % (len(fails), len(oks) + len(fails)))
sys.exit(1 if fails else 0)
