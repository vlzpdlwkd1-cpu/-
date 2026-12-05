#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""test_launcher_v92.py 패치 — 런처 v92(.bat 압축 포장) 검사로 바꿉니다."""
import io
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(HERE, "test_launcher_v92.py")
s = io.open(P, encoding="utf-8").read()
orig = s


def sub_once(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        print("FAIL", label, n)
        sys.exit(1)
    s = s.replace(old, new, 1)
    print("ok  ", label)


# ── 머리말 ──────────────────────────────────────────────────────────
sub_once(
    'r"""런처 v91 · 웹앱 v121 배포 일관성 검사.\n',
    'r"""런처 v92 · 웹앱 v121 배포 일관성 검사.\n',
    "머리말 — 버전",
)
sub_once(
    "이 리눅스 환경에서는 PowerShell 도 Excel 도 실행할 수 없으므로, '사람이 놓치기 쉬운\n"
    "배포 어긋남'과 'v91 에서 바꾼 코드가 빠지는 일'을 기계적으로 확인합니다.\n",
    "이 리눅스 환경에서는 PowerShell 도 Excel 도 실행할 수 없으므로, '사람이 놓치기 쉬운\n"
    "배포 어긋남'과 'v92 에서 바꾼 코드가 빠지는 일'을 기계적으로 확인합니다.\n",
    "머리말 — 소개",
)
sub_once(
    "  ② .bat 무결성 — #PS1# 표식 1개, 본문이 mini.ps1 과 '바이트 단위로' 같음(CRLF 정규화)\n",
    "  ② .bat 무결성 — gzip+Base64 본문을 실제로 풀어 mini.ps1 과 100% 같은지,\n"
    "     메모장으로 열었을 때 개발 이력·내부 코드가 안 보이는지, cmd 한 줄 8191자 이하인지,\n"
    "     v91 업데이터가 잘라 쓴 사본(#PS1# 아래)도 스스로 풀리는지\n",
    "머리말 — ②",
)

# ── import ─────────────────────────────────────────────────────────
sub_once(
    "import json\nimport os\nimport re\nimport sys\n",
    "import base64\nimport gzip\nimport json\nimport os\nimport re\nimport sys\n",
    "import base64 · gzip",
)

sub_once('LAUNCHER_VER = 91\n', 'LAUNCHER_VER = 92\n', "LAUNCHER_VER = 92")

# ── ② .bat 무결성 ──────────────────────────────────────────────────
OLD_2 = '''# ② .bat 무결성
mark = b"#PS1#\\r\\n"
check(bat.count(mark) == 1, ".bat 안 #PS1# 표식이 정확히 1개 (실제 %d)" % bat.count(mark))
i = bat.find(mark)
body = bat[i + len(mark):] if i >= 0 else b""
norm = lambda b: b.replace(b"\\r\\n", b"\\n").rstrip(b"\\n")
check(norm(body) == norm(ps1.encode("utf-8")), ".bat 본문이 mini.ps1 과 같음")
check(("$script:LauncherVer = %d" % LAUNCHER_VER).encode("utf-8") in bat, ".bat 안 LauncherVer = %d" % LAUNCHER_VER)
for name in ["똑똑수첩_미니창.bat", "엔지봇_미니창.bat", "만능계산기_미니창.bat"]:
    p = os.path.join(HERE, name)
    check(os.path.exists(p) and open(p, "rb").read() == bat, "호환 .bat 동일: " + name)
'''

NEW_2 = '''# ② .bat 무결성 — v92 는 본문을 gzip+Base64 로 감싸 두었습니다.
MARK_PS = "#PS1#"
MARK_B64 = "#B64#"
norm = lambda b: b.replace(b"\\r\\n", b"\\n").rstrip(b"\\n")
bat_txt = bat.decode("utf-8")


def payload_text(text):
    """`.bat`/`mini.ps1` 글자에서 #B64# 아래 압축 본문을 실제로 풀어 돌려줍니다(프로그램과 같은 규칙)."""
    i = text.rfind("\\n" + MARK_B64)
    if i < 0:
        return None
    b64 = "".join(text[i + 1 + len(MARK_B64):].split())
    return gzip.decompress(base64.b64decode(b64)).decode("utf-8")


check(bat.count(MARK_PS.encode("utf-8")) == 1, ".bat 안 #PS1# 표식이 정확히 1개 (실제 %d)" % bat.count(MARK_PS.encode("utf-8")))
check(bat.count(MARK_B64.encode("utf-8")) == 1, ".bat 안 #B64# 표식이 정확히 1개 (실제 %d)" % bat.count(MARK_B64.encode("utf-8")))
body = payload_text(bat_txt)
check(body is not None, ".bat 압축 본문을 찾음")
check(body is not None and norm(body.encode("utf-8")) == norm(ps1.encode("utf-8")),
      ".bat 압축 본문을 풀면 mini.ps1 과 100% 같음(gzip+Base64 무손실)")
check(body is not None and ("$script:LauncherVer = %d" % LAUNCHER_VER) in body,
      "푼 본문 안 LauncherVer = %d" % LAUNCHER_VER)
check(bat_txt.encode("ascii", "ignore").decode("ascii") == bat_txt, ".bat 이 전부 ASCII(한글·깨진 글자 없음)")
check(bat_txt.startswith("@echo off\\r\\n"), ".bat 첫 줄이 @echo off")

# ── 메모장으로 열었을 때: 개발 이력·내부 코드가 보이지 않아야 합니다 ──
for bad in ["# --- v88", "# --- v89", "#  · v9", "#  · 런처 v92", "#  · v74", "#  · v73",
            "function Start-CalcWindow", "function Start-BridgeLoop", "function Invoke-ParcsProxy",
            "Invoke-ExcelComCopy", "Write-Log", "New-Object System.Windows.Forms",
            "CF_HTML", "$script:LauncherVer", "LauncherVerUrl", "똑똑수첩.bat"]:
    check(bad not in bat_txt, ".bat 평문에 없음 — %s" % bad)
check("function " not in bat_txt, ".bat 어디에도 PowerShell 함수 정의(앱 코드) 없음")
check(bat_txt.count("$env:TEMP") <= 2, ".bat 평문의 TEMP 사용은 로더뿐(2곳 이하) — 실제 %d" % bat_txt.count("$env:TEMP"))

# ── cmd.exe 한 줄 길이 제한(8191자) ──
longest = max(len(x) for x in bat_txt.split("\\r\\n"))
check(longest <= 8191, "cmd 한 줄 8191자 이하 — 가장 긴 줄 %d자" % longest)
enc_lines = [x for x in bat_txt.split("\\r\\n") if "-EncodedCommand " in x]
check(len(enc_lines) == 1, "부트스트랩 -EncodedCommand 줄 1개")
check(len(enc_lines) == 1 and len(enc_lines[0]) <= 8191, "부트스트랩 한 줄 8191자 이하 — 실제 %s자"
      % (len(enc_lines[0]) if enc_lines else "-"))

# ── 부트스트랩(숨김 실행)과 #PS1# 아래 로더가 같은 글자여야 합니다 ──
boot = base64.b64decode(enc_lines[0].split("-EncodedCommand ")[1].strip()).decode("utf-16-le") if enc_lines else ""
stub = bat_txt.split("\\r\\n" + MARK_PS + "\\r\\n", 1)[1].split("\\r\\n" + MARK_B64 + "\\r\\n", 1)[0] if MARK_PS in bat_txt else ""
check(norm(boot.replace("\\r\\n", "\\n").encode("utf-8")) == norm(stub.replace("\\r\\n", "\\n").encode("utf-8")),
      "부트스트랩(UTF-16LE Base64) == #PS1# 아래 로더")
check("ProcessStartInfo" in stub and "GzipStream" in stub and "sangrok-calc-mini.ps1" in stub,
      "로더가 압축을 풀어 %TEMP%\\sangrok-calc-mini.ps1 로 쓰고 숨김 실행")
check("-STA" in stub and "-WindowStyle Hidden" in stub, "로더가 -STA · -WindowStyle Hidden 으로 띄움")

# ── v91 업데이터 호환: #PS1# 아래를 잘라 mini.ps1 사본으로 써도 스스로 풀려야 합니다 ──
i_ps = bat_txt.find(MARK_PS)
tail = re.sub("^\\r?\\n", "", bat_txt[i_ps + len(MARK_PS):]) if i_ps >= 0 else ""
tail_body = payload_text(tail)
check(tail_body is not None and norm(tail_body.encode("utf-8")) == norm(ps1.encode("utf-8")),
      "v91 업데이터가 잘라 쓴 사본(#PS1# 아래)도 스스로 풀려 mini.ps1 과 같음")
check(len(bat) >= 51200, "v91 업데이터 크기 조건(51200바이트 이상) 충족 — 실제 %d" % len(bat))
check(re.search(r"(?m)^#PS1#[ \\t\\r]*$", bat_txt) is not None, "v91 업데이터가 찾는 #PS1# 한 줄 표식")
check("$PSVersionTable" in bat_txt or "Add-Type" in bat_txt, "v91 업데이터가 요구하는 PowerShell 표식")

# ── 압축 본문은 Base64 글자만 ──
blob = bat_txt.split("\\r\\n" + MARK_B64 + "\\r\\n", 1)[1] if MARK_B64 in bat_txt else ""
check(blob != "" and re.fullmatch(r"[A-Za-z0-9+/=\\r\\n]+", blob) is not None,
      "압축 본문이 Base64 글자만으로 이루어짐")
check(len(blob) > 100000, "압축 본문 길이 — 실제 %d자" % len(blob))

for name in ["똑똑수첩_미니창.bat", "엔지봇_미니창.bat", "만능계산기_미니창.bat"]:
    p = os.path.join(HERE, name)
    check(os.path.exists(p) and open(p, "rb").read() == bat, "호환 .bat 동일: " + name)

# ── 출처 표기: 만든 사람이 남아 있는지 ──
check("상록센터 백승규" in ps1, "mini.ps1 머리말에 만든 사람 표기")
check("상록센터 백승규" in index and "상록센터 백승규" in dl, "앱 정보·내려받기 화면에 제작 표기")
'''
sub_once(OLD_2, NEW_2, "② .bat 무결성")

io.open(P, "w", encoding="utf-8", newline="\n").write(s)
print("OK  %d → %d bytes" % (len(orig), len(s)))
