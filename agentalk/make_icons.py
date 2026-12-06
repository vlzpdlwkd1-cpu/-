#!/usr/bin/env python3
"""AI 토론방 — PWA 아이콘 생성기

보라색(#6D5DF6) 그라데이션 배경 위에 흰 말풍선 + 귀여운 로봇 얼굴을 그려
1024px로 만든 뒤 512 / 192 / 180(apple-touch) 로 줄여 저장합니다.

실행: python3 make_icons.py
"""
import os

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
S = 1024
OUT = [
    ("icon-512.png", 512),
    ("icon-192.png", 192),
    ("apple-touch-icon.png", 180),
    ("icon-1024.png", 1024),
]

ACC_TOP = (129, 113, 255)     # #8171FF
ACC_BOT = (92, 74, 226)       # #5C4AE2
ACC = (109, 93, 246)          # #6D5DF6
WHITE = (255, 255, 255)
WHITE_SOFT = (247, 246, 255)
PINK = (255, 196, 208)


def vgrad(size, top, bottom):
    w, h = size
    img = Image.new("RGB", (1, h))
    px = img.load()
    for y in range(h):
        t = y / max(1, h - 1)
        px[0, y] = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
    return img.resize((w, h), Image.NEAREST)


def main():
    # 배경: 위→아래 그라데이션
    img = vgrad((S, S), ACC_TOP, ACC_BOT).convert("RGBA")

    # 왼쪽 위 은은한 광원
    glow = Image.new("L", (S, S), 0)
    gd = ImageDraw.Draw(glow)
    gd.ellipse([-260, -320, 620, 480], fill=90)
    glow = glow.filter(ImageFilter.GaussianBlur(150))
    light = Image.new("RGBA", (S, S), (255, 255, 255, 0))
    light.putalpha(glow)
    img = Image.alpha_composite(img, light)

    d = ImageDraw.Draw(img)

    # 말풍선(둥근 사각형) + 꼬리
    bx0, by0, bx1, by1 = 176, 206, 848, 742
    radius = 172
    d.rounded_rectangle([bx0, by0, bx1, by1], radius=radius, fill=WHITE + (255,))
    # 꼬리 (왼쪽 아래로, 끝은 둥글게) — 몸통 안쪽까지 겹쳐 이음새 제거
    # 꼬리 (왼쪽 아래로, 뾰족한 말풍선 꼬리) — 뿌리는 몸통 안쪽까지 겹쳐 이음새 제거
    d.polygon([(352, 708), (286, 892), (458, 708)], fill=WHITE + (255,))

    # 말풍선 안쪽 옅은 그림자 테두리
    d.rounded_rectangle([bx0 + 10, by0 + 10, bx1 - 10, by1 - 10], radius=radius - 10,
                        outline=(232, 229, 255, 255), width=4)

    # 로봇 얼굴
    # 눈
    eye_w, eye_h = 84, 96
    eye_y = 402
    for cx in (406, 618):
        d.rounded_rectangle([cx - eye_w // 2, eye_y, cx + eye_w // 2, eye_y + eye_h],
                            radius=34, fill=ACC + (255,))
        # 눈 반짝이
        d.ellipse([cx + 6, eye_y + 10, cx + 26, eye_y + 30], fill=WHITE + (235,))
    # 웃는 입
    d.arc([442, 512, 582, 632], start=15, end=165, fill=ACC + (255,), width=22)
    # 볼
    d.ellipse([300, 520, 356, 568], fill=PINK + (170,))
    d.ellipse([668, 520, 724, 568], fill=PINK + (170,))

    # 머리 위 안테나(말풍선 위 작은 점)
    d.line([(512, 206), (512, 132)], fill=(255, 228, 138, 255), width=14)
    d.ellipse([478, 78, 546, 146], fill=(255, 228, 138, 255))
    d.ellipse([494, 94, 530, 130], fill=(255, 245, 205, 255))

    img = img.convert("RGB")
    for name, size in OUT:
        out = img.resize((size, size), Image.LANCZOS) if size != S else img
        out.save(os.path.join(HERE, name), "PNG", optimize=True)
        print("saved", name, size)


if __name__ == "__main__":
    main()
