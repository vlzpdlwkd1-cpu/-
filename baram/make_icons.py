#!/usr/bin/env python3
"""바람의나라 체마 계산기 — PWA 아이콘 생성기

옛바 감성(목판 테두리 + 양피지 + 도트 검 + 체/마 게이지)의 정사각형 앱 아이콘을
1024px로 그린 뒤 512 / 192 / 180(apple-touch) 로 줄여 저장합니다.

실행: python3 make_icons.py
"""
import os
import random

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
S = 1024          # 작업 해상도
OUT = [
    ("icon-512.png", 512),
    ("icon-192.png", 192),
    ("apple-touch-icon.png", 180),
    ("icon-1024.png", 1024),
]

# ── 색 ────────────────────────────────────────────────────────────────
WOOD_D = (36, 24, 16)
WOOD_M = (74, 50, 34)
WOOD_L = (107, 74, 46)
WOOD_HL = (160, 123, 77)
GOLD_D = (138, 100, 40)
GOLD = (201, 162, 74)
GOLD_L = (238, 213, 138)
PAPER_D = (220, 199, 156)
PAPER = (241, 230, 203)
PAPER_L = (250, 243, 225)
INK = (58, 42, 27)
STEEL_D = (92, 104, 116)
STEEL = (176, 189, 201)
STEEL_L = (233, 241, 247)
HILT_D = (74, 46, 29)
HILT = (112, 72, 44)
RED_D = (110, 28, 28)
RED = (176, 52, 48)
RED_L = (232, 108, 96)
BLUE_D = (26, 52, 96)
BLUE = (52, 94, 168)
BLUE_L = (120, 168, 232)


def vgrad(size, top, bottom):
    w, h = size
    img = Image.new("RGB", (1, h))
    px = img.load()
    for y in range(h):
        t = y / max(1, h - 1)
        px[0, y] = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
    return img.resize((w, h), Image.NEAREST)


def main():
    random.seed(7)
    img = vgrad((S, S), WOOD_M, WOOD_D).convert("RGBA")
    d = ImageDraw.Draw(img)

    # ── 배경: 목판 결 ────────────────────────────────────────────────
    for i in range(26):
        y = random.randint(0, S)
        h = random.choice([3, 4, 5, 7])
        shade = random.choice([(0, 0, 0, 26), (255, 220, 170, 12)])
        d.rectangle([0, y, S, y + h], fill=shade)
    # 바깥 비네트
    vig = Image.new("L", (S, S), 0)
    vd = ImageDraw.Draw(vig)
    for i in range(120):
        a = int(90 * (1 - i / 120))
        vd.rectangle([i, i, S - 1 - i, S - 1 - i], outline=a)
    img = Image.composite(Image.new("RGBA", (S, S), (0, 0, 0, 255)), img, vig.filter(ImageFilter.GaussianBlur(40)))
    d = ImageDraw.Draw(img)

    # ── 나무 액자 ────────────────────────────────────────────────────
    m = 54                      # 액자 바깥 여백
    bw = 40                     # 액자 두께
    d.rectangle([m, m, S - m, S - m], fill=WOOD_M)
    d.rectangle([m, m, S - m, S - m], outline=WOOD_D, width=6)
    d.rectangle([m + 6, m + 6, S - m - 6, S - m - 6], outline=WOOD_HL, width=4)
    # 액자 안쪽 그늘
    inner = [m + bw, m + bw, S - m - bw, S - m - bw]
    d.rectangle(inner, outline=WOOD_D, width=8)

    # ── 양피지 ──────────────────────────────────────────────────────
    paper = vgrad((inner[2] - inner[0], inner[3] - inner[1]), PAPER_L, PAPER_D).convert("RGBA")
    pd = ImageDraw.Draw(paper)
    # 양피지 얼룩·섬유
    for _ in range(260):
        x = random.randint(0, paper.width - 1)
        y = random.randint(0, paper.height - 1)
        r = random.choice([1, 1, 2, 3])
        c = random.choice([(180, 154, 108, 22), (255, 255, 255, 26), (150, 122, 82, 18)])
        pd.ellipse([x, y, x + r, y + r], fill=c)
    paper = paper.filter(ImageFilter.GaussianBlur(0.6))
    img.paste(paper, (inner[0] + 8, inner[1] + 8))
    d = ImageDraw.Draw(img)

    # 양피지 테두리(이중선)
    p0 = (inner[0] + 8, inner[1] + 8)
    p1 = (inner[2] - 8, inner[3] - 8)
    d.rectangle([p0[0], p0[1], p1[0], p1[1]], outline=(143, 111, 66), width=4)
    d.rectangle([p0[0] + 10, p0[1] + 10, p1[0] - 10, p1[1] - 10], outline=(183, 154, 107), width=2)

    # 액자 네 귀 금 장식
    for cx, cy in [(m, m), (S - m, m), (m, S - m), (S - m, S - m)]:
        s = 20
        d.rectangle([cx - s, cy - s, cx + s, cy + s], fill=GOLD_D)
        d.rectangle([cx - s + 4, cy - s + 4, cx + s - 4, cy + s - 4], fill=GOLD)
        d.rectangle([cx - s + 8, cy - s + 8, cx + s - 12, cy + s - 12], fill=GOLD_L)
        d.rectangle([cx - s, cy - s, cx + s, cy + s], outline=WOOD_D, width=3)

    # ── 도트 검 (세로) ──────────────────────────────────────────────
    # 좌표는 4px 격자에 맞춰 픽셀 느낌 유지
    cx = S // 2
    tip_y, shoulder_y, blade_bot = 208, 320, 600
    hw_mid, hw_bot = 33, 44          # 반폭

    # 칼 그림자 (양피지 위 옅게)
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.polygon([(cx + 10, tip_y + 14), (cx + hw_bot + 10, blade_bot + 10), (cx - hw_bot + 10, blade_bot + 10)],
               fill=(80, 52, 20, 60))
    sd.rectangle([cx - 148 + 10, 600 + 12, cx + 148 + 10, 636 + 12], fill=(80, 52, 20, 60))
    sd.rectangle([cx - 28 + 10, 636 + 12, cx + 28 + 10, 728 + 12], fill=(80, 52, 20, 60))
    shadow = shadow.filter(ImageFilter.GaussianBlur(6))
    img.alpha_composite(shadow)
    d = ImageDraw.Draw(img)

    # 칼날 몸통 (가드 쪽이 넓고 위로 갈수록 살짝 좁아짐)
    for y in range(shoulder_y, blade_bot, 4):
        t = (y - shoulder_y) / (blade_bot - shoulder_y)
        hw = round(hw_mid + (hw_bot - hw_mid) * t)
        d.rectangle([cx - hw, y, cx + hw, y + 3], fill=STEEL)
        d.rectangle([cx - hw, y, cx - hw + 9, y + 3], fill=STEEL_L)         # 왼쪽 날 하이라이트
        d.rectangle([cx + hw - 9, y, cx + hw, y + 3], fill=STEEL_D)         # 오른쪽 날 그늘
        d.rectangle([cx - 3, y, cx + 2, y + 3], fill=(146, 160, 174))       # 중앙 혈조
    # 칼끝 (삼각형)
    d.polygon([(cx, tip_y), (cx + hw_mid, shoulder_y + 4), (cx - hw_mid, shoulder_y + 4)], fill=STEEL)
    d.polygon([(cx, tip_y), (cx - hw_mid, shoulder_y + 4), (cx - hw_mid + 12, shoulder_y + 4)], fill=STEEL_L)
    d.polygon([(cx, tip_y), (cx + hw_mid, shoulder_y + 4), (cx + 4, shoulder_y + 4)], fill=STEEL_D)
    # 칼날 테두리
    for y in range(shoulder_y, blade_bot, 4):
        t = (y - shoulder_y) / (blade_bot - shoulder_y)
        hw = round(hw_mid + (hw_bot - hw_mid) * t)
        d.rectangle([cx - hw - 3, y, cx - hw - 1, y + 3], fill=INK)
        d.rectangle([cx + hw + 1, y, cx + hw + 3, y + 3], fill=INK)
    d.line([(cx, tip_y - 2), (cx - hw_mid - 2, shoulder_y + 6)], fill=INK, width=3)
    d.line([(cx, tip_y - 2), (cx + hw_mid + 2, shoulder_y + 6)], fill=INK, width=3)

    # 가드 (십자 금장)
    gy = blade_bot
    g_hh = 18
    d.rectangle([cx - 150, gy, cx + 150, gy + 2 * g_hh], fill=GOLD_D)
    d.rectangle([cx - 144, gy + 6, cx + 144, gy + 2 * g_hh - 6], fill=GOLD)
    d.rectangle([cx - 138, gy + 10, cx + 138, gy + 18], fill=GOLD_L)
    d.rectangle([cx - 150, gy, cx + 150, gy + 2 * g_hh], outline=INK, width=4)
    # 가드 양끝 장식
    for x in (cx - 150, cx + 150):
        d.rectangle([x - 12 if x < cx else x - 12, gy - 10, x + 12, gy + 2 * g_hh + 10], fill=GOLD_D)
        d.rectangle([x - 8, gy - 6, x + 8, gy + 2 * g_hh + 6], fill=GOLD)
        d.rectangle([x - 12, gy - 10, x + 12, gy + 2 * g_hh + 10], outline=INK, width=3)

    # 손잡이
    hy = gy + 2 * g_hh
    d.rectangle([cx - 30, hy, cx + 30, hy + 92], fill=HILT)
    for i in range(4):
        y = hy + 10 + i * 20
        d.rectangle([cx - 30, y, cx + 30, y + 7], fill=HILT_D)
    d.rectangle([cx - 30, hy, cx - 22, hy + 92], fill=(140, 94, 60))
    d.rectangle([cx - 30, hy, cx + 30, hy + 92], outline=INK, width=4)
    # 폼멜
    py = hy + 92
    d.rectangle([cx - 34, py, cx + 34, py + 34], fill=GOLD_D)
    d.rectangle([cx - 26, py + 6, cx + 26, py + 26], fill=GOLD)
    d.rectangle([cx - 14, py + 12, cx + 14, py + 20], fill=GOLD_L)
    d.rectangle([cx - 34, py, cx + 34, py + 34], outline=INK, width=4)

    # ── 체/마 게이지 (아래) ─────────────────────────────────────────
    gw, gh = 340, 34
    gx = cx - gw // 2
    bars = [(RED_D, RED, RED_L, 0.78), (BLUE_D, BLUE, BLUE_L, 0.46)]
    by = 796
    for dd, mid, lt, ratio in bars:
        d.rectangle([gx - 6, by - 6, gx + gw + 6, by + gh + 6], fill=INK)
        d.rectangle([gx, by, gx + gw, by + gh], fill=dd)
        fillw = int(gw * ratio) // 8 * 8
        d.rectangle([gx, by, gx + fillw, by + gh], fill=mid)
        d.rectangle([gx + 4, by + 4, gx + fillw - 8, by + 10], fill=lt)
        # 눈금
        for k in range(1, 8):
            x = gx + gw * k // 8
            d.rectangle([x, by, x + 3, by + gh], fill=(0, 0, 0, 90))
        d.rectangle([gx, by, gx + gw, by + gh], outline=GOLD_D, width=3)
        by += gh + 22

    # ── 저장 ────────────────────────────────────────────────────────
    base = img.convert("RGB")
    for name, size in OUT:
        out = base.resize((size, size), Image.LANCZOS)
        path = os.path.join(HERE, name)
        out.save(path, "PNG", optimize=True)
        print(f"saved {path} ({size}x{size})")


if __name__ == "__main__":
    main()
