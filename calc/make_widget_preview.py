#!/usr/bin/env python3
"""엔지봇 미니 아이콘 위젯(64×64) 미리보기 이미지.

`launcher/mini.ps1`의 GDI+ 그리기 코드와 같은 좌표·색을 Pillow로 다시 그려
실제 위젯과 같은 모습을 만든다.

- downloads/엔지봇-아이콘-위젯.png      240×160  (바탕화면 느낌 위에 실제 64×64 크기)
- downloads/엔지봇-아이콘-위젯_4배.png   960×640  (같은 장면을 4배로 선명하게)
"""
import os

from PIL import Image, ImageDraw, ImageFilter

# ── mini.ps1 과 같은 값 ─────────────────────────────────────────────
C_BADGE_0 = (0xF2, 0xF7, 0xFF)     # 연한 스카이(좌상단)
C_BADGE_1 = (0xCB, 0xDE, 0xFF)     # 조금 진한 하늘(우하단)
C_RIM = (255, 255, 255, 225)       # 얇은 흰 테두리
C_HAIR = (0x14, 0x28, 0xA0, 60)    # 안쪽 삼성 블루 헤어라인
C_BODY_0 = (0x7F, 0xB4, 0xFF)      # 밝은 블루(좌상단)
C_BODY_1 = (0x14, 0x28, 0xA0)      # 삼성 블루(우하단)
SHEEN_A = 58                       # 위쪽 유리 광택(흰색 알파)
DEEP_A = 46                        # 아래쪽 깊이감(짙은 남색 알파)
DEEP_C = (0x06, 0x12, 0x5A)
C_EYE = (0x10, 0x10, 0x14, 255)

DESIGN = 64.0
CX = CY = 32.0
BODY_R = 26.8
RADIUS = 16.0

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(os.path.dirname(HERE)), "downloads")   # 작업 폴더의 downloads/


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def diag(size, c0, c1):
    img = Image.new("RGB", (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            px[x, y] = lerp(c0, c1, (x + y) / (2.0 * (size - 1)))
    return img


def rounded_mask(size, r, fill=255):
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=fill)
    return m


def icon(size=64, ss=8):
    """GDI+ 위젯과 같은 모습의 엔지봇 아이콘 한 장(정사각, 투명 배경)."""
    n = int(size * ss)
    u = n / DESIGN

    # ① 배지 바탕 (좌상단 → 우하단)
    img = diag(n, C_BADGE_0, C_BADGE_1).convert("RGBA")
    img.putalpha(rounded_mask(n, RADIUS * u))

    d = ImageDraw.Draw(img)

    # ② 얇은 흰 테두리 + 안쪽 삼성 블루 헤어라인
    rim_w = max(1.0, round(1.25 * u, 1))
    rim_in = rim_w / 2.0
    d.rounded_rectangle(
        [rim_in, rim_in, n - rim_in - 1, n - rim_in - 1],
        radius=max(1.0, RADIUS * u - rim_in),
        outline=C_RIM,
        width=max(1, int(round(rim_w))),
    )
    hin = max(1.6 * u, rim_w + 0.7 * u)
    d.rounded_rectangle(
        [hin, hin, n - hin - 1, n - hin - 1],
        radius=max(1.0, RADIUS * u - hin),
        outline=C_HAIR,
        width=max(1, int(round(max(0.6, 0.7 * u)))),
    )

    # ③ 몸통 — 삼성 블루 45° 원
    bcx, bcy, br = CX * u, CY * u, BODY_R * u
    body_mask = Image.new("L", (n, n), 0)
    ImageDraw.Draw(body_mask).ellipse([bcx - br, bcy - br, bcx + br, bcy + br], fill=255)
    img = Image.composite(diag(n, C_BODY_0, C_BODY_1).convert("RGBA"), img, body_mask)

    # ③-1 원 안에서만: 위쪽 광택 + 아래쪽 깊이감
    sheen = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    sp = sheen.load()
    gy0 = int((bcy - br * 1.12))
    gh = max(2, int(-(-br * 1.22 // 1)))
    for y in range(max(0, gy0), min(n, gy0 + gh)):
        a = int(round(SHEEN_A * (1.0 - (y - gy0) / float(gh))))
        for x in range(n):
            sp[x, y] = (255, 255, 255, max(0, a))
    img = Image.composite(Image.alpha_composite(img, sheen), img, body_mask)

    deep = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    dp = deep.load()
    dy0 = int((bcy + br * 0.45))
    dh = int(-(-br * 0.61 // 1)) + 1
    for y in range(max(0, dy0), min(n, dy0 + dh)):
        a = int(round(DEEP_A * ((y - dy0) / float(dh))))
        for x in range(n):
            dp[x, y] = DEEP_C + (max(0, a),)
    img = Image.composite(Image.alpha_composite(img, deep), img, body_mask)

    # ④ 까만 타원 눈 2개 + 우상단 흰 하이라이트
    d = ImageDraw.Draw(img)
    dd = 2.0 * br
    ew, eh = 0.199 * dd, 0.250 * dd
    edx, edy = 0.167 * dd, -0.029 * dd
    dot_r = 0.030 * dd
    for sx in (-1, 1):
        ecx, ecy = bcx + edx * sx, bcy + edy
        d.ellipse([ecx - ew / 2, ecy - eh / 2, ecx + ew / 2, ecy + eh / 2], fill=C_EYE)
        hcx, hcy = ecx + 0.076 * dd, ecy - 0.081 * dd
        d.ellipse([hcx - dot_r, hcy - dot_r, hcx + dot_r, hcy + dot_r], fill=(255, 255, 255, 255))

    return img.resize((size, size), Image.LANCZOS)


def scene(scale=1, icon_px=64):
    """바탕화면 느낌 위에 아이콘을 얹은 장면 (240×160 × scale)."""
    W, H = 240 * scale, 160 * scale
    s = scale

    # 벽지: 위는 밝은 하늘색, 아래는 조금 진한 청회색
    bg = Image.new("RGB", (W, H))
    px = bg.load()
    top, bot = (0xEE, 0xF5, 0xFA), (0xC7, 0xDA, 0xE7)
    for y in range(H):
        c = lerp(top, bot, y / (H - 1))
        for x in range(W):
            px[x, y] = c

    # 왼쪽 위 은은한 빛
    light = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(light)
    ld.ellipse([-40 * s, -60 * s, 150 * s, 110 * s], fill=(255, 255, 255, 70))
    light = light.filter(ImageFilter.GaussianBlur(18 * s))
    bg = Image.alpha_composite(bg.convert("RGBA"), light)

    d = ImageDraw.Draw(bg)

    # 바탕화면 아이콘 느낌(비교용 크기 감각): 왼쪽에 흐릿한 바로가기 두 개
    for i, y in enumerate((22, 56)):
        x = 16
        d.rounded_rectangle(
            [x * s, y * s, (x + 22) * s, (y + 22) * s],
            radius=5 * s,
            fill=(255, 255, 255, 62),
            outline=(255, 255, 255, 120),
            width=max(1, s // 2),
        )
        d.rounded_rectangle(
            [(x + 5) * s, (y + 6) * s, (x + 17) * s, (y + 16) * s],
            radius=2 * s,
            outline=(255, 255, 255, 110),
            width=max(1, s // 2),
        )

    # 작업 표시줄
    tb = 18 * s
    bar = Image.new("RGBA", (W, int(tb)), (0xF8, 0xFB, 0xFD, 243))
    bg.alpha_composite(bar, (0, H - int(tb)))
    d = ImageDraw.Draw(bg)
    d.line([(0, H - tb), (W, H - tb)], fill=(0xCF, 0xDF, 0xEA, 255), width=max(1, s))
    d.rounded_rectangle(
        [8 * s, H - tb + 4 * s, 24 * s, H - tb + 14 * s], radius=3 * s, fill=(0x14, 0x28, 0xA0, 255)
    )
    for gx in range(2):
        for gy in range(2):
            d.rectangle(
                [(11 + gx * 4) * s, H - tb + (6 + gy * 4) * s, (11 + gx * 4 + 3) * s, H - tb + (6 + gy * 4 + 3) * s],
                fill=(255, 255, 255, 235),
            )
    for i in range(2):
        x = 34 + i * 14
        d.rounded_rectangle(
            [x * s, H - tb + 4 * s, (x + 10) * s, H - tb + 14 * s],
            radius=3 * s,
            fill=(0xE2, 0xEC, 0xF3, 255),
            outline=(0xC9, 0xDA, 0xE6, 255),
            width=max(1, s // 2),
        )

    # 위젯: 그림자 + 아이콘 (오른쪽 위)
    art = icon(icon_px, ss=8 if icon_px <= 64 else 5)
    x0, y0 = W - icon_px - 16 * s, 16 * s

    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle(
        [x0 + 1 * s, y0 + 4 * s, x0 + icon_px + 1 * s, y0 + icon_px + 4 * s],
        radius=int(icon_px * 0.25),
        fill=(0x20, 0x30, 0x60, 105),
    )
    sh = sh.filter(ImageFilter.GaussianBlur(3.2 * s))
    bg = Image.alpha_composite(bg, sh)

    bg.alpha_composite(art, (int(x0), int(y0)))
    return bg.convert("RGB")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    p1 = os.path.join(OUT, "엔지봇-아이콘-위젯.png")
    p2 = os.path.join(OUT, "엔지봇-아이콘-위젯_4배.png")
    scene(1, 64).save(p1)
    scene(4, 256).save(p2)
    print("written:", p1)
    print("written:", p2)
