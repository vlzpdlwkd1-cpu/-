#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""launcher/mini.ps1 → 똑똑수첩.bat · 똑똑수첩_미니창.bat · 엔지봇_미니창.bat · 만능계산기_미니창.bat
(파일 1개 · 설치 없음) — 런처 v93.

v93 에서 달라진 점 (보안·안정화):
  · 빌드할 때 launcher-version.json 의 version·url·sha256 을 **자동으로** 맞춥니다.
    version 은 mini.ps1 의 `$script:LauncherVer`, url 은 배포 주소의 .bat 링크(URL 인코딩),
    sha256 은 방금 만든 .bat 의 해시입니다. 손으로 세 곳을 고치다 어긋나는 일을 없앱니다.
  · 런처는 내려받은 .bat 의 SHA-256 이 이 값과 같을 때만 교체합니다(자동 업데이트 무결성).
  · 설명(note)은 --note 로 넘기면 그 글로, 없으면 기존 글을 그대로 둡니다.

v92 에서 달라진 점 (사용자 요청: "메모장으로 열어도 코드가 안 보이게"):
  · .bat 앞부분은 cmd 가 실행할 최소 줄만 둡니다(ASCII · 개발 이력 없음).
  · PowerShell 본문은 gzip + Base64 로 압축해 `#B64#` 줄 아래에 넣습니다.
    → 메모장으로 열면 @echo off 몇 줄 + 알파벳/숫자 덩어리만 보입니다.
  · .bat 이 실행되면 부트스트랩(UTF-16LE Base64 `-EncodedCommand`)이 자기 파일에서
    압축 본문을 찾아 풀고, %TEMP%\sangrok-calc-mini.ps1 로 써서 숨김 PowerShell 로 띄웁니다.
    (v74 와 같은 실행 방식 — 동작·바로가기·자동 업데이트 모두 그대로)

`#PS1#` 줄과 그 아래 로더(디코더)는 **일부러 평문으로 남깁니다**:
  · v91 이 이미 설치된 PC 의 자동 업데이터는 받은 .bat 을 `#PS1#` 줄 기준으로 잘라
    mini.ps1 사본을 만들고 그것을 실행합니다 — 그 사본이 스스로 풀 수 있어야
    v91 → v92 자동 업데이트가 한 번에 성공합니다.
  · 로더는 압축을 풀어 실행만 하는 20여 줄이고, 앱 코드·개발 이력은 들어 있지 않습니다.

cmd.exe 한 줄 길이 제한(8191자) — 부트스트랩 한 줄은 4~5천 자라 여유가 있습니다.
Base64 본문은 100자씩 끊어 여러 줄로 둡니다(줄 길이 제한과 무관하게 안전).
"""
import base64
import gzip
import hashlib
import json
import os
import re
import sys
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "launcher", "mini.ps1")
DST = os.path.join(HERE, "똑똑수첩.bat")
VERJSON = os.path.join(HERE, "launcher-version.json")
PUBLIC_DIR = "https://vlzpdlwkd1-cpu.github.io/-/calc/"
# 옛 이름 — 이미 공유된 다운로드 링크가 깨지지 않게 같은 내용을 함께 둔다
COMPAT = [
    os.path.join(HERE, "똑똑수첩_미니창.bat"),
    os.path.join(HERE, "엔지봇_미니창.bat"),
    os.path.join(HERE, "만능계산기_미니창.bat"),
]
MARK_PS = "#PS1#"
MARK_B64 = "#B64#"
WRAP = 100

# ── 로더(디코더) ─────────────────────────────────────────────────────
#  .bat 부트스트랩(-EncodedCommand)과 .bat 아래 `#PS1#` 사본이 같은 글자를 씁니다.
#  · $PSCommandPath 가 있으면(=.ps1 로 실행) 그 파일에서, 없으면 TT_SELF(.bat)에서 본문을 찾습니다.
#  · 풀어 쓴 본문을 숨김 PowerShell(-STA)로 띄우고 이 프로세스는 끝납니다.
LOADER = r"""$ErrorActionPreference = 'Stop'
$log = Join-Path $env:TEMP 'sangrok-calc-mini.log'
try {
  if ($PSVersionTable.PSVersion.Major -lt 3) { exit 3 }
  $src = [string]$PSCommandPath
  $fromBat = $false
  if ([string]::IsNullOrEmpty($src) -or -not (Test-Path -LiteralPath $src -PathType Leaf)) {
    $src = [string]$env:TT_SELF; $fromBat = $true
    if (-not (Test-Path -LiteralPath $src -PathType Leaf)) { throw 'no source' }
  }
  $t = [IO.File]::ReadAllText($src, [Text.Encoding]::UTF8)
  $mk = '#' + 'B64' + '#'
  $i = $t.LastIndexOf([string][char]10 + $mk)
  if ($i -lt 0) { throw 'no payload' }
  try { [void][Reflection.Assembly]::LoadWithPartialName('System.IO.Compression') } catch { }
  $b = $t.Substring($i + 1 + $mk.Length) -replace '\s', ''
  $gz = [Convert]::FromBase64String($b)
  $ms = New-Object IO.MemoryStream
  $ms.Write($gz, 0, $gz.Length)
  $ms.Position = 0
  $z = New-Object IO.Compression.GzipStream($ms, [IO.Compression.CompressionMode]::Decompress)
  $r = New-Object IO.StreamReader($z, [Text.Encoding]::UTF8)
  $out = Join-Path $env:TEMP 'sangrok-calc-mini.ps1'
  [IO.File]::WriteAllText($out, $r.ReadToEnd(), (New-Object System.Text.UTF8Encoding($true)))
  $r.Close()
  $exe = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
  if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { $exe = 'powershell.exe' }
  $c = '-NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "' + $out + '"'
  if ($fromBat) {
    $c += ' "' + [string]$env:TT_SELF + '" "' + [string]$env:TT_DIR + '"'
    if (-not [string]::IsNullOrEmpty($env:TT_ARG)) { $c += ' ' + $env:TT_ARG }
  } else {
    foreach ($a in @($args)) { if (-not [string]::IsNullOrEmpty([string]$a)) { $c += ' "' + [string]$a + '"' } }
  }
  $si = New-Object System.Diagnostics.ProcessStartInfo
  $si.FileName = $exe; $si.Arguments = $c; $si.UseShellExecute = $false; $si.CreateNoWindow = $true
  [void][System.Diagnostics.Process]::Start($si)
  exit 0
} catch {
  try { Add-Content -LiteralPath $log -Value ('[{0}] [start] {1}' -f (Get-Date -Format 'HH:mm:ss'), $_.Exception.Message) -Encoding UTF8 } catch { }
  exit 9
}
"""

BOOT = r"""@echo off
rem ============================================================
rem  TTOTTTOK SUCHEOP (Ddok-ddok Sucheop) - Windows icon widget
rem  Sangrok Center service tool.  One file, no install.
rem
rem  Double-click this file: a borderless 64x64 notebook icon stays
rem  on top.  Double-click the icon to open / hide the app window,
rem  drag it anywhere, right-click for the menu, quit from that menu.
rem  The first run also puts an app-like shortcut on the desktop.
rem
rem  Arguments given to this file are passed through to the widget
rem  (the Windows Startup shortcut adds --icon-only, so a boot shows
rem  only the icon, at the last saved position).
rem
rem  The body of this launcher is packed: the real script is kept
rem  compressed below the marker line.  Editing this file is not
rem  needed - a new version replaces it by itself.
rem ============================================================
setlocal
set "TT_SELF=%~f0"
set "TT_DIR=%~dp0."
set "TT_ARG=%*"
powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -EncodedCommand {enc}
exit /b 0
"""


def payload(ps_text):
    """mini.ps1 본문 → gzip + Base64(줄바꿈 포함) 문자열."""
    body = ps_text.replace("\r\n", "\n").replace("\n", "\r\n")
    if not body.endswith("\r\n"):
        body += "\r\n"
    gz = gzip.compress(body.encode("utf-8"), 9, mtime=0)
    b64 = base64.b64encode(gz).decode("ascii")
    return "\r\n".join(b64[i:i + WRAP] for i in range(0, len(b64), WRAP)) + "\r\n"


def launcher_version(ps_text):
    """mini.ps1 의 $script:LauncherVer = N — 매니페스트·파일 이름·.bat 과 같은 값이어야 합니다."""
    m = re.search(r"\$script:LauncherVer\s*=\s*(\d+)", ps_text)
    if not m:
        raise SystemExit("mini.ps1 에서 $script:LauncherVer 를 찾지 못했습니다")
    return int(m.group(1))


def write_manifest(bat_bytes, ver, note=None):
    """launcher-version.json — version · url · sha256 을 방금 만든 .bat 에 맞춥니다.
    note 는 넘길 때만 바꿉니다(설명을 손으로 고쳐 둔 경우 그대로 보존)."""
    data = {}
    if os.path.exists(VERJSON):
        try:
            with open(VERJSON, encoding="utf-8") as f:
                data = json.load(f) or {}
        except Exception as e:
            print("경고: launcher-version.json 을 읽지 못했습니다(%s) — 새로 씁니다" % e)
            data = {}
    if note is None:
        note = data.get("note", "")
    name = os.path.basename(DST)
    out = {
        "version": int(ver),
        "url": PUBLIC_DIR + quote(name) + "?v=" + str(ver),
        "note": note,
        "sha256": hashlib.sha256(bat_bytes).hexdigest(),
    }
    with open(VERJSON, "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write("\n")
    return out


def build(note=None):
    with open(SRC, encoding="utf-8") as f:
        ps = f.read().replace("\r\n", "\n")
    ver = launcher_version(ps)
    # 본문에 표식 문자열이 있으면 로더가 본문 시작 위치를 잘못 잡는다(v56 사고) — 빌드에서 막는다.
    assert MARK_PS not in ps, "mini.ps1 본문에 표식 문자열이 있습니다 — '#' + 'PS1#' 로 나눠 쓰세요"
    assert MARK_B64 not in ps, "mini.ps1 본문에 압축 표식 문자열이 있습니다 — 나눠 쓰세요"
    assert '{enc}' in BOOT
    assert MARK_PS not in LOADER and MARK_B64 not in LOADER, "로더에 표식 문자열이 있습니다"

    enc = base64.b64encode(LOADER.replace("\n", "\r\n").encode("utf-16-le")).decode("ascii")
    boot = BOOT.replace("{enc}", enc).replace("\r\n", "\n").replace("\n", "\r\n")
    loader = LOADER.replace("\r\n", "\n").replace("\n", "\r\n")
    if not loader.endswith("\r\n"):
        loader += "\r\n"
    data = (boot + MARK_PS + "\r\n" + loader + MARK_B64 + "\r\n" + payload(ps)).encode("utf-8")

    # ── 빌드 검사 ──
    text = data.decode("utf-8")            # 전체가 UTF-8(사실상 ASCII)이어야 한다
    assert data.count(MARK_PS.encode()) == 1, "생성된 .bat 에 '#PS1#' 표식이 정확히 1개가 아닙니다"
    assert data.count(MARK_B64.encode()) == 1, "생성된 .bat 에 '#B64#' 표식이 정확히 1개가 아닙니다"
    assert text.encode("ascii", "ignore").decode("ascii") == text, ".bat 에 비 ASCII(한글 등) 글자가 있습니다"
    assert "\n" not in enc, "인코딩된 부트스트랩이 한 줄이 아닙니다"
    for ln in text.split("\r\n"):
        assert len(ln) <= 8191, "cmd 한 줄 제한(8191자) 초과: %d자" % len(ln)
    head = text.split("\r\n")[0]
    assert head == "@echo off", "첫 줄이 @echo off 가 아닙니다"
    marker_at = text.index("\r\n" + MARK_PS + "\r\n")
    before = text[:marker_at]
    assert "function " not in before and "Add-Type" not in before, "앞부분에 PowerShell 코드가 남아 있습니다"
    assert "$script:LauncherVer" not in text, ".bat 평문에 버전 코드가 남아 있습니다"

    for path in [DST] + COMPAT:
        with open(path, "wb") as f:
            f.write(data)
    manifest = write_manifest(data, ver, note)
    return DST, len(data), len(enc), manifest


if __name__ == "__main__":
    note = None
    argv = sys.argv[1:]
    if argv and argv[0] == "--note":
        if len(argv) < 2:
            raise SystemExit("--note 뒤에 설명 글을 주세요")
        note = argv[1]
    p, n, e, man = build(note)
    print("written:", p, n, "bytes (bootstrap line:", e, "chars)")
    for c in COMPAT:
        print("written (compat):", c, n, "bytes")
    print("url path:", quote(os.path.basename(p)))
    print("launcher-version.json:", "version=%d" % man["version"], "sha256=%s" % man["sha256"][:16] + "...")
