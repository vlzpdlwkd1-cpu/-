#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""mini.ps1 을 런처 v92(본문 압축 + 디코더)로 고치는 일회용 패치.

- 헤더에 만든 사람 · v92 설명 추가
- LauncherVer 91 → 92
- Get-PayloadText 함수 추가(gzip+Base64 / 옛 평문 형식 모두)
- 자동 업데이트: 받은 .bat 의 압축 본문을 풀어 버전 확인
- 설치: mini.ps1 사본을 풀어 쓴 본문으로 교체
"""
import io
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PS1 = os.path.join(HERE, "launcher", "mini.ps1")

src = io.open(PS1, encoding="utf-8").read()
orig = src
changes = []


def sub_once(old, new, label):
    global src
    n = src.count(old)
    if n != 1:
        print("FAIL  %s — 일치 %d회" % (label, n))
        sys.exit(1)
    src = src.replace(old, new, 1)
    changes.append(label)


# ── ① 헤더: 만든 사람 ────────────────────────────────────────────────
sub_once(
    "#  · 회사 PC에서 이 파일 하나(.bat)만 더블클릭하면 실행됩니다.\n",
    "#  · 만든 사람: 상록센터 백승규\n"
    "#  · 회사 PC에서 이 파일 하나(.bat)만 더블클릭하면 실행됩니다.\n",
    "헤더 — 만든 사람",
)

# ── ② 헤더: v92 설명 ────────────────────────────────────────────────
sub_once(
    "#  · v91 — 메모장 「🖼️ 이미지자료」 고정 탭(웹 v119)을 받아 줍니다.\n",
    "#  · 런처 v92 — 배포 파일(.bat)을 메모장으로 열어도 개발 메모·내부 코드가 보이지 않게 감쌌습니다.\n"
    "#    · .bat 에는 실행에 필요한 몇 줄만 남기고, 이 PowerShell 본문은 gzip+Base64 로 압축해 넣습니다.\n"
    "#    · 실행하면 풀어서 %TEMP%\\sangrok-calc-mini.ps1 로 한 번 써서 띄웁니다(동작은 v91 과 같습니다).\n"
    "#    · 자동 업데이트도 새 형식을 그대로 받아 스스로 풀고, 옛 형식(.bat 안 평문)도 계속 받습니다.\n"
    "#\n"
    "#  · v91 — 메모장 「🖼️ 이미지자료」 고정 탭(웹 v119)을 받아 줍니다.\n",
    "헤더 — v92 설명",
)

# ── ③ 버전 ──────────────────────────────────────────────────────────
sub_once("$script:LauncherVer = 91\n", "$script:LauncherVer = 92\n", "LauncherVer = 92")

# ── ④ Get-PayloadText ───────────────────────────────────────────────
FN = r"""
  # v92 — .bat 안의 본문을 꺼냅니다.
  #  · 새 형식: '#B64#' 줄 아래가 gzip+Base64 로 압축된 PowerShell 본문입니다.
  #  · 옛 형식: '#PS1#' 줄 아래가 본문 평문 그대로입니다(그대로 돌려줍니다).
  #  · 어느 쪽도 아니면 빈 문자열 — 부르는 쪽이 '실패'로 다룹니다.
  function Get-PayloadText([string]$text) {
    if ([string]::IsNullOrEmpty($text)) { return '' }
    $m2 = [string][char]35 + 'B64' + [string][char]35
    $ix = $text.LastIndexOf([string][char]10 + $m2)
    if ($ix -ge 0) {
      $b64 = ($text.Substring($ix + 1 + $m2.Length) -replace '\s', '')
      if ($b64.Length -lt 1024) { return '' }
      try { [void][Reflection.Assembly]::LoadWithPartialName('System.IO.Compression') } catch { }
      $gz = [Convert]::FromBase64String($b64)
      $ms = New-Object IO.MemoryStream(, $gz)
      $zr = New-Object IO.Compression.GzipStream($ms, [IO.Compression.CompressionMode]::Decompress)
      $sr = New-Object IO.StreamReader($zr, [Text.Encoding]::UTF8)
      try { return $sr.ReadToEnd() } finally { $sr.Close() }
    }
    $m1 = '#' + 'PS1#'
    $ix1 = $text.IndexOf($m1)
    if ($ix1 -lt 0) { return '' }
    return ($text.Substring($ix1 + $m1.Length) -replace '^\r?\n', '')
  }
"""
anchor = "'@\n\n  # 방금 업데이트로 다시 뜬 것이면 이번 한 번은 확인을 건너뜁니다 (무한 재실행 방지)\n"
sub_once(anchor, "'@\n" + FN + "\n  # 방금 업데이트로 다시 뜬 것이면 이번 한 번은 확인을 건너뜁니다 (무한 재실행 방지)\n",
         "Get-PayloadText 함수")

# ── ⑤ 자동 업데이트: 받은 .bat 검증에서 본문을 풀어 버전 확인 ──────────
OLD_E = (
    "  if ($text.IndexOf('$PSVersionTable') -lt 0 -and $text.IndexOf('Add-Type') -lt 0) { throw 'no-powershell-body' }\n"
    "\n"
    "  # 받은 파일이 매니페스트가 말한 버전인지 확인 ($script:LauncherVer = N)\n"
    "  #  · 받은 파일이 옛 버전이면 다시 깔아도 또 업데이트가 걸려 재실행이 반복됩니다 — 그래서 거절합니다.\n"
    "  $mv = [regex]::Match($text, '\\$script:LauncherVer\\s*=\\s*(\\d+)')\n"
)
NEW_E = (
    "  if ($text.IndexOf('$PSVersionTable') -lt 0 -and $text.IndexOf('Add-Type') -lt 0) { throw 'no-powershell-body' }\n"
    "\n"
    "  # v92 — 본문은 gzip+Base64 로 압축되어 있습니다. 풀어서 안의 버전을 확인합니다.\n"
    "  #  · 옛 형식(.bat 안에 PowerShell 본문이 그대로)도 그대로 받습니다.\n"
    "  $m2 = [string][char]35 + 'B64' + [string][char]35\n"
    "  $ix2 = $text.LastIndexOf([string][char]10 + $m2)\n"
    "  if ($ix2 -ge 0) {\n"
    "    $b64 = ($text.Substring($ix2 + 1 + $m2.Length) -replace '\\s', '')\n"
    "    if ($b64.Length -lt 1024) { throw 'payload-short' }\n"
    "    try {\n"
    "      try { [void][Reflection.Assembly]::LoadWithPartialName('System.IO.Compression') } catch { }\n"
    "      $gzBytes = [Convert]::FromBase64String($b64)\n"
    "      $pms = New-Object IO.MemoryStream(, $gzBytes)\n"
    "      $pzr = New-Object IO.Compression.GzipStream($pms, [IO.Compression.CompressionMode]::Decompress)\n"
    "      $psr = New-Object IO.StreamReader($pzr, [Text.Encoding]::UTF8)\n"
    "      $bodyText = $psr.ReadToEnd()\n"
    "      $psr.Close()\n"
    "    } catch { throw ('payload-decode ' + $_.Exception.Message) }\n"
    "  } else {\n"
    "    $bodyText = $text.Substring($text.IndexOf($mk) + $mk.Length) -replace '^\\r?\\n', ''\n"
    "  }\n"
    "  if ($bodyText.IndexOf('$PSVersionTable') -lt 0 -and $bodyText.IndexOf('Add-Type') -lt 0) { throw 'no-powershell-body' }\n"
    "\n"
    "  # 받은 파일이 매니페스트가 말한 버전인지 확인 ($script:LauncherVer = N)\n"
    "  #  · 받은 파일이 옛 버전이면 다시 깔아도 또 업데이트가 걸려 재실행이 반복됩니다 — 그래서 거절합니다.\n"
    "  $mv = [regex]::Match($bodyText, '\\$script:LauncherVer\\s*=\\s*(\\d+)')\n"
)
sub_once(OLD_E, NEW_E, "업데이트 검증 — 본문 풀기")

# ── ⑥ 설치: mini.ps1 사본을 푼 본문으로 교체 ──────────────────────────
OLD_F = (
    "        $mk = '#' + 'PS1#'\n"
    "        $ix = $nt.IndexOf($mk)\n"
    "        if ($ix -ge 0) {\n"
    "          $body = $nt.Substring($ix + $mk.Length)\n"
    "          $body = $body -replace '^\\r?\\n', ''\n"
)
NEW_F = (
    "        # v92 — 새 .bat 의 본문을 풀어 mini.ps1 사본으로 씁니다(옛 평문 형식도 그대로).\n"
    "        $body = ''\n"
    "        try { $body = Get-PayloadText $nt } catch { Write-Log ('새 본문 풀기 실패: ' + $_.Exception.Message) }\n"
    "        if (-not [string]::IsNullOrEmpty($body)) {\n"
)
sub_once(OLD_F, NEW_F, "설치 — 본문 풀어 쓰기")

io.open(PS1, "w", encoding="utf-8", newline="\n").write(src)
print("OK   %d bytes → %d bytes" % (len(orig), len(src)))
for c in changes:
    print("  ·", c)
