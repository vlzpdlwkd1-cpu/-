#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""guide/secunlock.html — QR 로 바로 여는 '보안솔루션해제(수리모드)' 공개 가이드.

  · tools/guide-secunlock.tpl.html (틀) + tools/ui-mock.js (One UI 벡터 목업) → guide/secunlock.html
  · 초대코드 잠금이 없는 화면이라, 사내 글번호·내부 전용 패스워드 같은 값이 들어가지 않았는지
    빌드 단계에서 검사합니다(아래 FORBIDDEN). 고객에게 보여도 되는 내용만 남깁니다.
  · 목업 이름이 tools/ui-mock.js 의 사전에 있는지도 함께 확인합니다.

  python3 tools/build_guide.py          # 생성
  python3 tools/build_guide.py --check  # 생성하지 않고 상태만 확인
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CALC = os.path.abspath(os.path.join(HERE, '..'))
TPL = os.path.join(HERE, 'guide-secunlock.tpl.html')
JS = os.path.join(HERE, 'ui-mock.js')
OUT_DIR = os.path.join(CALC, 'guide')
OUT = os.path.join(OUT_DIR, 'secunlock.html')
MARK = '<!--UI-MOCK-->'

# 공개 화면에 남으면 안 되는 값 — 사내 글번호 · 내부 전용 패스워드 · 사내 시스템 이름
FORBIDDEN = [
    '494255',            # k zone 글번호
    'Retail-9102',       # 진열폰 Store Setting 패스워드
    'M729Q16K8545',      # OQC TSP 스크린세이버 코드
    'k zone', 'kzone', 'K ZONE',
]
# 사람 이름은 저장소에 적지 않습니다(공개 저장소). 워크스페이스의 비공개 목록을 읽어 검사합니다.
try:
    import json as _json
    _p = os.path.join(HERE, '..', '..', '..', 'notes', 'public-name-guard.json')
    with open(_p, encoding='utf-8') as _f:
        FORBIDDEN = FORBIDDEN + list(_json.load(_f).get('names') or [])
except Exception:
    pass


# 목업이 화면에 그리는 내부 값 → 공개 화면에서는 가림 처리
def _mask():
    return None


MASK_JS = [
    ("'Retail-9102'", "'••••••••'"),
    ("'OQC 중 TSP Self Test 에서 화면 꺼짐 → M729Q16K8545'",
     "'OQC 중 TSP Self Test 에서 화면 꺼짐 → 지정 코드 입력'"),
]


def build(check_only=False):
    html = open(TPL, encoding='utf-8').read()
    js = open(JS, encoding='utf-8').read().strip()
    # 목업 안에 그려지는 내부 전용 값은 공개 화면용 글자로 바꿉니다(앱 안 가이드는 그대로).
    for a, b in MASK_JS:
        js = js.replace(a, b)
    assert MARK in html, '틀에 목업 자리 표시가 없습니다'
    # </script> 가 목업 스크립트 안에 들어가면 문서가 끊깁니다
    assert '</script' not in js.lower(), 'ui-mock.js 안에 </script> 가 있습니다'
    out = html.replace(MARK, js, 1)

    for bad in FORBIDDEN:
        assert bad not in out, '공개 가이드에 내부 값이 남아 있습니다: ' + bad

    names = set(re.findall(r"\n\s*M\['([a-z0-9\-]+)'\] = function", js))
    used = set()
    for m in re.findall(r'data-mock="([^"]+)"', out):
        used.update(m.split('+'))
    missing = sorted(used - names)
    assert not missing, '목업 사전에 없는 이름: %s' % missing
    assert len(used) >= 35, '수리모드 목업 이름 35개를 기대했습니다 (실제 %d)' % len(used)

    if check_only:
        print('guide: sections=%d mockups=%d forbidden=0' % (html.count('<section class="sec"'), len(used)))
        return 0

    os.makedirs(OUT_DIR, exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(out)
    print('written:', OUT, len(out), 'bytes · 목업', len(used), '개')
    return 0


if __name__ == '__main__':
    sys.exit(build('--check' in sys.argv))
