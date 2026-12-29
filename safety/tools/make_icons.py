#!/usr/bin/env python3
"""안전수첩 앱 아이콘 생성 — 포인트 블루(#0381FE) 바탕 + 흰 방패 + 체크.
실행: python3 tools/make_icons.py
"""
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'icons')
os.makedirs(OUT, exist_ok=True)

SS = 2048
BLUE = (3, 129, 254)           # #0381FE
BLUE_DEEP = (4, 102, 204)      # #0466CC
WHITE = (255, 255, 255)


def shield_mask(size, scale=1.0):
    m = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(m)

    def P(x, y):
        return ((0.5 + (x - 0.5) * scale) * size, (0.5 + (y - 0.5) * scale) * size)

    pts = [P(0.50, 0.125), P(0.805, 0.235), P(0.805, 0.495),
           P(0.788, 0.618), P(0.720, 0.740), P(0.610, 0.822), P(0.500, 0.876),
           P(0.390, 0.822), P(0.280, 0.740), P(0.212, 0.618), P(0.195, 0.495),
           P(0.195, 0.235)]
    d.polygon(pts, fill=255)
    return m


def check_mask(size, scale=1.0):
    m = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(m)

    def P(x, y):
        return ((0.5 + (x - 0.5) * scale) * size, (0.5 + (y - 0.5) * scale) * size)

    w = int(size * 0.072 * scale)
    d.line([P(0.355, 0.505), P(0.462, 0.615), P(0.655, 0.395)],
           fill=255, width=w, joint='curve')
    r = w // 2
    for x, y in (P(0.355, 0.505), P(0.655, 0.395)):
        d.ellipse([x - r, y - r, x + r, y + r], fill=255)
    return m


def make_icon(size, maskable=False, rounded=True):
    base = Image.new('RGBA', (SS, SS), BLUE + (255,))
    if rounded and not maskable:
        rmask = Image.new('L', (SS, SS), 0)
        d = ImageDraw.Draw(rmask)
        d.rounded_rectangle([0, 0, SS - 1, SS - 1], radius=int(SS * 0.225), fill=255)
        base.putalpha(rmask)

    sc = 0.78 if maskable else 0.86
    sh = shield_mask(SS, sc)
    layer = Image.new('RGBA', (SS, SS), (0, 0, 0, 0))
    layer.paste(Image.new('RGBA', (SS, SS), WHITE + (255,)), (0, 0), sh)

    ck = check_mask(SS, sc)
    layer.paste(Image.new('RGBA', (SS, SS), BLUE_DEEP + (255,)), (0, 0), ck)

    base = Image.alpha_composite(base, layer)
    return base.resize((size, size), Image.LANCZOS)


def main():
    make_icon(512).save(os.path.join(OUT, 'icon-512.png'))
    make_icon(192).save(os.path.join(OUT, 'icon-192.png'))
    make_icon(512, maskable=True).save(os.path.join(OUT, 'icon-maskable-512.png'))
    make_icon(180).save(os.path.join(OUT, 'apple-touch-icon.png'))
    make_icon(64).save(os.path.join(OUT, 'favicon-64.png'))
    make_icon(32).save(os.path.join(OUT, 'favicon-32.png'))
    ico = [make_icon(s) for s in (16, 32, 48)]
    ico[0].save(os.path.join(OUT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])

    svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="#0381FE"/>
<path d="M32 10.4 50.2 17.2v16.6c0 8.8-7.6 16.2-18.2 20-10.6-3.8-18.2-11.2-18.2-20V17.2Z" fill="#fff"/>
<path d="M24.2 32.6l6.2 6.3 11.3-12.3" fill="none" stroke="#0466CC" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
'''
    with open(os.path.join(OUT, 'favicon.svg'), 'w', encoding='utf-8') as f:
        f.write(svg)
    print('icons ->', OUT, sorted(os.listdir(OUT)))


if __name__ == '__main__':
    main()
