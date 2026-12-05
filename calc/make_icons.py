#!/usr/bin/env python3
"""똑똑수첩 아이콘 생성 — 승규 님이 보내준 캐릭터 원본(icons/source-icon.jpg)에서
웹/PWA 아이콘 규격별 PNG와 favicon.svg를 만든다.

- 원본 바깥 네 모서리의 흰 여백은 둥근 사각(radius ≈ 22.7%) 마스크로 투명 처리한다.
- maskable·apple-touch 아이콘은 투명 여백이 없어야 하므로, 같은 둥근 사각을
  흐린 배경색으로 메워 꽉 찬 정사각으로 만든다.
- 마지막에 launcher/mini.ps1 안의 ICON_B64 블록(위젯 Base64 PNG)과
  ICO_B64 블록(바탕화면 바로가기용 favicon.ico)도 갱신한다.
"""
import base64
import io
import os
import struct

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ICONS = os.path.join(HERE, "icons")
SRC = os.path.join(ICONS, "source-icon.jpg")

SRC_SIDE = 1254
CORNER_RATIO = 285.0 / SRC_SIDE      # 원본 둥근 모서리 반지름 비율
EDGE_INSET = 0.0050                  # 흰 테두리 한 겹을 잘라내는 안쪽 여백(비율)


def _rounded_mask(size, inset_ratio=EDGE_INSET, ss=4):
    """부드러운 둥근 사각 알파 마스크 (4배 슈퍼샘플)."""
    big = size * ss
    m = Image.new("L", (big, big), 0)
    pad = big * inset_ratio
    ImageDraw.Draw(m).rounded_rectangle(
        [pad, pad, big - 1 - pad, big - 1 - pad],
        radius=max(1.0, big * CORNER_RATIO - pad),
        fill=255,
    )
    return m.resize((size, size), Image.LANCZOS)


def _source():
    return Image.open(SRC).convert("RGB")


def rounded(size, inset_ratio=EDGE_INSET):
    """투명 모서리 아이콘."""
    img = _source().resize((size, size), Image.LANCZOS).convert("RGBA")
    img.putalpha(_rounded_mask(size, inset_ratio))
    return img


def _soft_backdrop(size):
    """모서리를 메울 배경 — 아이콘을 아주 작게 줄였다 키운 부드러운 색면."""
    small = _source().resize((24, 24), Image.BILINEAR)
    big = small.resize((size, size), Image.BICUBIC)
    return big.filter(ImageFilter.GaussianBlur(radius=size / 22.0))


def square(size, scale=1.0):
    """투명 여백 없는 꽉 찬 정사각 (maskable · apple-touch)."""
    canvas = _soft_backdrop(size).convert("RGBA")
    if scale >= 0.999:
        art = _source().resize((size, size), Image.LANCZOS).convert("RGBA")
        canvas = Image.alpha_composite(canvas, art)
    else:
        inner = max(1, int(round(size * scale)))
        art = rounded(inner).resize((inner, inner), Image.LANCZOS)
        off = (size - inner) // 2
        canvas.alpha_composite(art, (off, off))
    return canvas


def _ico_image_blob(img):
    """ICO 안에 넣는 32bpp BMP(DIB) 한 장 — 알파 포함 BGRA, 아래에서 위로, AND 마스크 붙임."""
    w, h = img.size
    rgba = img.convert("RGBA").tobytes()
    rows = []
    for y in range(h - 1, -1, -1):
        row = bytearray(w * 4)
        base = y * w
        for x in range(w):
            i = (base + x) * 4
            o = x * 4
            row[o] = rgba[i + 2]      # B
            row[o + 1] = rgba[i + 1]  # G
            row[o + 2] = rgba[i]      # R
            row[o + 3] = rgba[i + 3]  # A
        rows.append(bytes(row))
    pixels = b"".join(rows)
    mask_row = ((w + 31) // 32) * 4          # 1비트 AND 마스크, 4바이트 정렬
    mask = b"\x00" * (mask_row * h)          # 투명도는 알파가 담당 → 마스크는 전부 0
    header = struct.pack(
        "<IiiHHIIiiII",
        40, w, h * 2, 1, 32, 0, len(pixels) + len(mask), 0, 0, 0, 0,
    )
    return header + pixels + mask


def write_favicon_ico(sizes=(16, 32, 48, 64)):
    """Windows(타이틀바·작업표시줄·Edge 앱 창)가 읽는 멀티사이즈 favicon.ico.

    Edge·Explorer 는 .svg 를 읽지 못하므로 16/32/48/64 를 한 파일에 담아 둔다.
    """
    blobs = []
    entries = []
    offset = 6 + 16 * len(sizes)
    for s in sizes:
        blob = _ico_image_blob(rounded(s))
        dim = 0 if s >= 256 else s
        entries.append(struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(blob), offset))
        blobs.append(blob)
        offset += len(blob)
    data = struct.pack("<HHH", 0, 1, len(sizes)) + b"".join(entries) + b"".join(blobs)
    path = os.path.join(ICONS, "favicon.ico")
    with open(path, "wb") as f:
        f.write(data)
    return path


def favicon_svg(png_bytes):
    b64 = base64.b64encode(png_bytes).decode("ascii")
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">'
        '<image width="64" height="64" href="data:image/png;base64,' + b64 + '"/></svg>\n'
    )


def png_bytes(img, **kw):
    buf = io.BytesIO()
    img.save(buf, format="PNG", **kw)
    return buf.getvalue()


def write_icons():
    os.makedirs(ICONS, exist_ok=True)
    written = []

    def save(name, img, **kw):
        path = os.path.join(ICONS, name)
        img.save(path, **kw)
        written.append(path)

    save("icon-512.png", rounded(512), optimize=True)
    save("icon-192.png", rounded(192), optimize=True)
    save("icon-maskable-512.png", square(512, 0.85), optimize=True)
    # iOS 는 자기 둥근 마스크를 씌우므로 투명 여백 없이 정사각으로 준다(모서리는 배경색으로 메움)
    save("apple-touch-icon.png", square(180, 0.94).convert("RGB"))
    save("favicon-64.png", rounded(64), optimize=True)
    save("favicon-32.png", rounded(32), optimize=True)
    written.append(write_favicon_ico())

    with open(os.path.join(ICONS, "favicon.svg"), "w", encoding="utf-8") as f:
        f.write(favicon_svg(png_bytes(rounded(64), optimize=True)))
    written.append(os.path.join(ICONS, "favicon.svg"))

    return written


def update_widget_base64(size=192, wrap=120):
    """mini.ps1 의 ICON_B64 블록을 새 위젯 아이콘(투명 모서리 PNG)으로 갱신."""
    path = os.path.join(HERE, "launcher", "mini.ps1")
    if not os.path.exists(path):
        return None
    b64 = base64.b64encode(png_bytes(rounded(size), optimize=True)).decode("ascii")
    lines = [b64[i:i + wrap] for i in range(0, len(b64), wrap)]
    block = "\n".join(lines)

    with open(path, encoding="utf-8") as f:
        ps = f.read()
    start = "# >>> ICON_B64 START"
    end = "# >>> ICON_B64 END"
    i = ps.find(start)
    j = ps.find(end)
    if i < 0 or j < 0 or j < i:
        print("mini.ps1: ICON_B64 블록을 찾지 못했습니다")
        return None
    head = ps[:i]
    tail = ps[j:]
    ps = head + start + "\n$script:IconBase64 = @'\n" + block + "\n'@\n" + tail
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(ps)
    return path, len(b64)


def update_icon_ico_base64(wrap=120):
    """mini.ps1 의 ICO_B64 블록을 새 favicon.ico(16·32·48·64 멀티사이즈)로 갱신.

    위젯이 이 Base64 를 %LOCALAPPDATA%\\SangrokCalcMini\\toktok.ico 로 풀어 두고,
    바탕화면 '똑똑수첩' 바로가기(.lnk)의 아이콘으로 쓴다.
    """
    path = os.path.join(HERE, "launcher", "mini.ps1")
    ico = os.path.join(ICONS, "favicon.ico")
    if not os.path.exists(path) or not os.path.exists(ico):
        return None
    with open(ico, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    block = "\n".join(b64[i:i + wrap] for i in range(0, len(b64), wrap))

    with open(path, encoding="utf-8") as f:
        ps = f.read()
    start = "# >>> ICO_B64 START"
    end = "# >>> ICO_B64 END"
    i = ps.find(start)
    j = ps.find(end)
    if i < 0 or j < 0 or j < i:
        print("mini.ps1: ICO_B64 블록을 찾지 못했습니다")
        return None
    head = ps[:i]
    tail = ps[j:]
    ps = head + start + "\n$script:IcoBase64 = @'\n" + block + "\n'@\n" + tail
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(ps)
    return path, len(b64)


if __name__ == "__main__":
    for p in write_icons():
        print("written:", p, os.path.getsize(p), "bytes")
    got = update_widget_base64()
    if got:
        print("widget base64:", got)
    got = update_icon_ico_base64()
    if got:
        print("shortcut ico base64:", got)
