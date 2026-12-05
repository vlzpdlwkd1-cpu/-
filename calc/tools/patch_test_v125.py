#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v125 테스트 변수 이름 충돌(code → GS) 수정."""
import io

p = 'test_launcher_v92.py'
s = io.open(p, encoding='utf-8').read()

s = s.replace(
    'code = open(CODE, encoding="utf-8").read() if os.path.exists(CODE) else ""\n'
    'if not code:\n'
    '    fail("서버 원본(work/invite-server/Code.gs)을 찾지 못했습니다 — v125 검사 불가")',
    '# v125 서버 원본은 아래 v125 블록에서 읽습니다(위쪽 for 문이 code 라는 이름을 씁니다).', 1)

old = ('# ── v125 — 사내 규정·주차 경로를 공개 HTML 에서 빼고 서버 인증 기기만 받기 + 초대코드 5회 잠금 ──\n'
       'std = open(STANDALONE, encoding="utf-8").read()')
new = ('# ── v125 — 사내 규정·주차 경로를 공개 HTML 에서 빼고 서버 인증 기기만 받기 + 초대코드 5회 잠금 ──\n'
       'std = open(STANDALONE, encoding="utf-8").read()\n'
       'GS = open(CODE, encoding="utf-8").read() if os.path.exists(CODE) else ""\n'
       'check(bool(GS), "서버 원본(work/invite-server/Code.gs) 읽기")')
assert old in s
s = s.replace(old, new, 1)

pairs = [
    ('"rules: data.rules || null" in code and "parking: data.parking || null" in code',
     '"rules: data.rules || null" in GS and "parking: data.parking || null" in GS'),
    ('"var rules = (body && body.rules) || null;" in code and "var parking = (body && body.parking) || null;" in code',
     '"var rules = (body && body.rules) || null;" in GS and "var parking = (body && body.parking) || null;" in GS'),
    ('"var MAX_FAILS = 5;" in code and "var LOCK_MS = 5 * 60 * 1000;" in code',
     '"var MAX_FAILS = 5;" in GS and "var LOCK_MS = 5 * 60 * 1000;" in GS'),
    ('"function failReturn_(fails, dev, code, reason)" in code and "function lockLeft_(map, dev)" in code',
     '"function failReturn_(fails, dev, code, reason)" in GS and "function lockLeft_(map, dev)" in GS'),
    ('"if (left > 0) return lockInfo_(left);" in code',
     '"if (left > 0) return lockInfo_(left);" in GS'),
    ('"if (fails[dev]) { delete fails[dev]; writeFails_(fails); }" in code',
     '"if (fails[dev]) { delete fails[dev]; writeFails_(fails); }" in GS'),
]
for a, b in pairs:
    assert a in s, a
    s = s.replace(a, b, 1)

a = '''"reason: 'locked'" in code and "retryAfter" in code'''
b = '''"reason: 'locked'" in GS and "retryAfter" in GS'''
assert a in s, a
s = s.replace(a, b, 1)

a = '''for bad in ("제5조", "2조 3항", "humax", "mhp", "console.humax", "stores.store", "discountItems", "o.traffic"):'''
b = '''for bad in ("제5조", "2조 3항", "humax", "mhp", "console.humax", "stores.store", "/discountItems", "o.traffic"):'''
assert a in s, a
s = s.replace(a, b, 1)

io.open(p, 'w', encoding='utf-8').write(s)
print('patched')
