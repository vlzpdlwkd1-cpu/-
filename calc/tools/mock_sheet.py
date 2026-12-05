#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""목업 SVG 를 PNG 로 그려 한 장에 모아 봅니다 (확인용).

    python3 tools/mock_sheet.py out.png dgo-basic dgo-tiles ...
    python3 tools/mock_sheet.py out.png            # 전체
"""
import os
import sys

import resvg_py
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SVG = os.path.join(HERE, '..', '..', '..', 'tmp_crop', 'svg')
OUT = os.path.join(HERE, '..', '..', '..', 'tmp_crop', 'png')


def one(name, scale=2.6):
    src = open(os.path.join(SVG, name + '.svg'), encoding='utf-8').read()
    data = bytes(resvg_py.svg_to_bytes(svg_string=src, zoom=scale))
    p = os.path.join(OUT, name + '.png')
    open(p, 'wb').write(data)
    return Image.open(p).convert('RGB')


def sheet(names, out, cols=4, scale=2.6, pad=10):
    ims = [(nm, one(nm, scale)) for nm in names]
    cw = max(i.width for _, i in ims) + pad
    ch = max(i.height for _, i in ims) + 24
    rows = (len(ims) + cols - 1) // cols
    W, H = cw * cols + pad, ch * rows + pad
    canvas = Image.new('RGB', (W, H), (236, 241, 248))
    d = ImageDraw.Draw(canvas)
    for k, (nm, im) in enumerate(ims):
        x = pad // 2 + (k % cols) * cw
        y = pad // 2 + (k // cols) * ch
        canvas.paste(im, (x, y))
        d.text((x + 2, y + im.height + 4), nm, fill=(40, 60, 90))
    canvas.save(out)
    print('sheet:', out, canvas.size)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    args = sys.argv[1:]
    out = args[0] if args else 'sheet.png'
    names = args[1:]
    if not names:
        names = sorted(f[:-4] for f in os.listdir(SVG) if f.endswith('.svg'))
    sheet(names, out if os.path.isabs(out) else os.path.join(OUT, out))
