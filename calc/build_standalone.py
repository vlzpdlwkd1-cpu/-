#!/usr/bin/env python3
"""index.html → 상록센터_만능계산기.html (단일 파일 · 오프라인용).

- 배포 위치에 의존하는 부분만 뺀다(앱 설치 · 새로고침 · 파일 저장 버튼/스크립트,
  manifest / 아이콘 링크 / 서비스워커 등록)
- 미니창(현재 창 크기 토글 · 360×560) 버튼은 그대로 남긴다
- v74: data/*.json(예상수리비·용어집·방수 포인트)은 파일로 열면 fetch 가 막히므로
  window.__SB_DATA__ 에 그대로 넣어 준다. index.html 은 내장본을 먼저 쓰고, 없을 때만
  서버에서 data/*.json 을 받아 온다.
나머지 스타일·계산 로직은 index.html과 완전히 같다.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "index.html")
DST = os.path.join(HERE, "상록센터_만능계산기.html")
DATA_DIR = os.path.join(HERE, "data")
DATA_NAMES = ["repair-prices", "waterproof", "price-meta"]


def data_script():
    """data/*.json 을 단일 파일 안에 넣을 <script> 로 만든다 (JSON 그대로)."""
    parts = []
    for name in DATA_NAMES:
        path = os.path.join(DATA_DIR, name + ".json")
        with open(path, encoding="utf-8") as f:
            raw = f.read().strip()
        json.loads(raw)          # 형식 검증
        assert "</script" not in raw.lower(), name + " 에 </script> 가 있습니다"
        parts.append(json.dumps(name) + ":" + raw)
    return ('<script id="sb-embed">\n'
            'window.__SB_DATA__ = {' + ",".join(parts) + '};\n'
            '</script>\n')


def build():
    with open(SRC, encoding="utf-8") as f:
        html = f.read()

    # 0) v74 — data/*.json 을 단일 파일에 내장 (파일로 열어도 동작)
    anchor = '<script id="sb-data">'
    if anchor not in html:
        raise SystemExit('데이터 로더(sb-data) 없음 — index.html 구조를 확인하세요')
    html = html.replace(anchor, data_script() + anchor, 1)

    # 1) 서버가 있어야 동작하는 버튼 묶음만 뺀다 (미니창 버튼은 남긴다)
    html = re.sub(r'\n[ \t]*<div class="util">.*?</div>\n', "\n", html, flags=re.S)
    # 1-1) 초대코드 화면의 앱 아이콘 그림 (단일 파일에는 icons/ 폴더가 없음)
    html = re.sub(r'\n[ \t]*<div class="iv-badge"[^>]*>.*?</div>\n', "\n", html, flags=re.S)
    # 2) util 스크립트 (앱 설치 · 새로고침 · 파일 저장)
    html = re.sub(r"/\* util:start.*?/\* util:end \*/\n\n", "", html, flags=re.S)
    # 3) 배포 위치 의존 요소
    html = re.sub(r'<link rel="manifest"[^>]*>\n', "", html)
    html = re.sub(r'<link rel="(?:shortcut )?(?:apple-touch-)?icon"[^>]*>\n', "", html)
    html = re.sub(r'<meta name="apple-mobile-web-app-[^>]*>\n', "", html)
    html = re.sub(r'<meta name="mobile-web-app-capable"[^>]*>\n', "", html)
    # 4) 빌드 표식 주석 정리
    html = re.sub(r'\n[ \t]*<!-- (?:util|mini):(?:start|end)[^>]*-->\n', "\n", html)
    # 5) 서비스워커 등록
    html = re.sub(r"/\* PWA \*/\nif\('serviceWorker'.*?\n\}\n", "", html, flags=re.S)
    # 6) v98 — 사진 대신 인라인 SVG 목업이라 내장할 이미지가 없습니다 (확인만)
    assert 'data/devopt/' not in html, '개발자 옵션 사진 경로가 남아 있습니다'
    imgs = []
    html = html.replace(
        '<meta name="description"',
        '<!-- 상록센터_만능계산기.html — 단일 파일 배포본 (index.html 과 같은 내용) -->\n<meta name="description"',
        1,
    )
    with open(DST, "w", encoding="utf-8") as f:
        f.write(html)
    return DST, imgs


if __name__ == "__main__":
    p, imgs = build()
    print("written:", p, os.path.getsize(p), "bytes")
    print("embedded devopt images:", len(imgs), "(v98: 없음)")
