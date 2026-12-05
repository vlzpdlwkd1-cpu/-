#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 에 One UI 목업(v98)을 심습니다.

  · tools/ui-mock.js  →  <!-- UI-MOCK:START --> … <!-- UI-MOCK:END --> 사이에 삽입
  · 개발자 옵션 사진(img) 19장 → <div class="um" data-mock="…">
  · 05 유용한 정보 탭 목록에 '보안솔루션해제(수리모드)' 추가 + 화면 삽입 (한 번만)
  · 목업 CSS 추가 (한 번만)

  python3 tools/inject_ui_mock.py          # 적용
  python3 tools/inject_ui_mock.py --check  # 적용 안 하고 상태만 확인
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.abspath(os.path.join(HERE, '..', 'index.html'))
JS = os.path.join(HERE, 'ui-mock.js')
PANEL = os.path.join(HERE, 'secunlock-panel.html')

START = '<!-- UI-MOCK:START -->'
END = '<!-- UI-MOCK:END -->'

# 개발자 옵션 사진 → 목업 이름
IMG2MOCK = {
    'devopt-basic-oem': 'dgo-basic',
    'devopt-quick-tiles': 'dgo-tiles',
    'devopt-quick-shade': 'dgo-shade',
    'devopt-bt-sampling': 'dgo-bt-rate',
    'devopt-bt-bits': 'dgo-bt-bits',
    'devopt-bt-codec': 'dgo-bt-codec',
    'devopt-wifi-hz': 'dgo-wifi',
    'devopt-touch-layout': 'dgo-touch',
    'devopt-display-sim': 'dgo-dissim',
    'devopt-display-menu': 'dgo-dismenu',
    'devopt-refresh': 'dgo-refresh',
    'devopt-overdraw-menu': 'dgo-odmenu',
    'devopt-overdraw-compare': 'dgo-odcmp',
    'devopt-monitoring-hwui': 'dgo-hwui',
    'devopt-standby': 'dgo-standby',
    'devopt-split': 'dgo-split',
    'devopt-desktop-mode': 'dgo-desktop',
    'devopt-freeform': 'dgo-freeform',
    'devopt-shortcut-log': 'dgo-shortcut',
}

CSS = """  /* ── v98: 서브 탭 11개 — 520px 아래는 4개, 그 위는 6개씩 (수리모드는 두 줄 허용) ── */
  @media (max-width:520px){ #page-info .itabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))} }
  @media (min-width:521px){ #page-info .itabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))} }
  #page-info .itab.nav-2l{white-space:normal;line-height:1.12;font-size:9px;letter-spacing:-.06em;padding:5px 1px}

  /* ── v98: 사진 대신 One UI 목업(SVG) — 누르면 라이트박스에서 크게 ── */
  .um{display:flex;justify-content:center;width:100%}
  .um svg{display:block;width:auto;max-width:100%;height:auto;max-height:272px;cursor:zoom-in;-webkit-tap-highlight-color:transparent;border-radius:10px}
  .um svg *{pointer-events:none}

  /* ── v98: 05 보안솔루션해제(수리모드) ── */
  #isub-secunlock{gap:7px}
  .sec-sec{
    background:var(--card);border:1px solid var(--line);border-radius:14px;padding:9px 10px 11px;
    box-shadow:var(--shadow);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
  }
  .sec-sec[hidden]{display:none}
  .sec-h{display:flex;align-items:center;gap:6px;padding-bottom:6px;border-bottom:1px dashed rgba(30,86,196,.18)}
  .sec-no{
    width:16px;height:16px;flex:none;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;
    background:var(--accent-soft);border:1px solid var(--accent-line);color:var(--accent);
    font-size:9.5px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums;
  }
  .sec-h h3{margin:0;font-size:12px;font-weight:900;letter-spacing:-.03em;color:var(--ink)}
  .sec-tag{margin-left:auto;font-size:9px;font-weight:800;color:var(--ink-faint);letter-spacing:-.01em}
  .sec-note{margin:6px 0 0;font-size:10px;line-height:1.5;font-weight:600;color:var(--ink-2);letter-spacing:-.015em;word-break:keep-all}
  .sec-note b{color:#1A4AAE;font-weight:900}
  .sec-warn{
    margin:6px 0 0;padding:6px 8px;border-radius:8px;background:#FFF6E8;border:1px solid #FFDCAE;
    font-size:9.5px;line-height:1.5;font-weight:700;color:#8A5A12;letter-spacing:-.01em;word-break:keep-all;
  }
  .sec-warn b{color:#7A4A05;font-weight:900}
  .sec-steps{margin:7px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:3px}
  .sec-steps li{position:relative;padding-left:18px;font-size:10.5px;line-height:1.5;font-weight:600;color:var(--ink-2);letter-spacing:-.015em;word-break:keep-all}
  .sec-steps li i{
    position:absolute;left:0;top:1px;width:13px;height:13px;border-radius:50%;background:#EEF3FC;
    border:1px solid var(--accent-line);color:var(--accent);font-style:normal;font-size:8px;font-weight:900;line-height:12px;text-align:center;
  }
  .sec-steps li b{color:#1A4AAE;font-weight:900}
  .sec-tail{font-size:9px;font-weight:700;color:var(--ink-faint)}
  .sec-cp{
    display:inline-flex;align-items:center;gap:3px;padding:1px 5px;border-radius:6px;
    border:1px solid var(--accent-line);background:var(--accent-soft);color:var(--accent);
    font-size:9.5px;font-weight:900;letter-spacing:-.01em;cursor:pointer;font-family:inherit;vertical-align:baseline;
  }
  .sec-cp::after{content:'복사';font-size:8px;font-weight:800;opacity:.65}
  .sec-cp.on{background:#1E56C4;color:#fff;border-color:#1E56C4}
  .sec-cp.on::after{content:'✓'}
  .sec-fig{margin:8px 0 0;display:flex;flex-direction:column;align-items:center;gap:5px}
  .sec-fig figcaption{font-size:9px;font-weight:700;line-height:1.45;letter-spacing:-.01em;color:var(--ink-faint);text-align:center;word-break:keep-all}
  @media (min-width:760px){
    .sec-h h3{font-size:12.5px}
    .sec-steps li{font-size:11.5px}
    .sec-note,.sec-warn{font-size:10.5px}
    .um svg{max-height:300px}
    .sec-fig figcaption{font-size:10px}
  }
"""


def main():
    check_only = '--check' in sys.argv
    html = open(INDEX, encoding='utf-8').read()
    orig = html
    js = open(JS, encoding='utf-8').read().strip()
    panel = open(PANEL, encoding='utf-8').read()

    # ① 목업 스크립트 (마커 사이 교체)
    block = START + '\n<script id="ui-mock">\n' + js + '\n</script>\n' + END
    if START in html and END in html:
        html = re.sub(re.escape(START) + r'.*?' + re.escape(END), lambda m: block, html, flags=re.S)
    else:
        anchor = "/* ══════════════════ 4페이지 · 유용한 정보 서브 탭"
        i = html.index(anchor)
        i = html.rindex('<script>', 0, i)
        html = html[:i] + block + '\n\n' + html[i:]

    # ② 개발자 옵션 사진 → 목업
    def repl_img(m):
        tag = m.group(0)
        src = re.search(r'src="data/devopt/([A-Za-z0-9._-]+)\.jpg"', tag)
        alt = re.search(r'alt="([^"]*)"', tag)
        if not src or src.group(1) not in IMG2MOCK:
            return tag
        return '<div class="um" data-mock="%s" role="img" aria-label="%s"></div>' % (
            IMG2MOCK[src.group(1)], alt.group(1) if alt else '')
    html = re.sub(r'<img class="dgo-img"[^>]*>', repl_img, html)

    # ③ CSS (한 번)
    if '.sec-steps{' not in html:
        anchor = '  /* ===== GLOSSARY-SECURE:START ===== */'
        html = html.replace(anchor, CSS + '\n' + anchor, 1)

    # ④ 서브 탭 버튼 + 화면 (한 번)
    if 'data-isub="secunlock"' not in html:
        html = html.replace(
            '        <button class="itab" type="button" role="tab" aria-selected="false" data-isub="dgopt" title="개발자 옵션 · 안드로이드">개발자 옵션</button>\n',
            '        <button class="itab" type="button" role="tab" aria-selected="false" data-isub="dgopt" title="개발자 옵션 · 안드로이드">개발자 옵션</button>\n'
            '        <button class="itab nav-2l" type="button" role="tab" aria-selected="false" data-isub="secunlock" title="보안솔루션해제 · 수리모드">보안솔루션해제(수리모드)</button>\n',
            1)
        html = html.replace('      <!-- GLOSSARY-SECURE:START -->', panel + '      <!-- GLOSSARY-SECURE:START -->', 1)

    if check_only:
        print('img checks left:', len(re.findall(r'src="data/devopt/', html)))
        print('has secunlock:', 'data-isub="secunlock"' in html)
        print('has ui-mock:', '<script id="ui-mock">' in html)
        return

    if html == orig:
        print('변경 없음')
        return
    open(INDEX, 'w', encoding='utf-8').write(html)
    print('index.html 갱신:', len(orig), '→', len(html))


if __name__ == '__main__':
    main()
