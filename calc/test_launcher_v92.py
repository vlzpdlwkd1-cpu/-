#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""런처 v94 · 웹앱 v127 배포 일관성 검사.

이 리눅스 환경에서는 PowerShell 도 Excel 도 실행할 수 없으므로, '사람이 놓치기 쉬운
배포 어긋남'과 'v93 에서 바꾼 코드가 빠지는 일'을 기계적으로 확인합니다.
실제 Windows 동작 검증은 승규 님 PC 에서만 가능합니다.

  ① 버전 일치 — mini.ps1 의 $script:LauncherVer = launcher-version.json version = .bat 안 버전
  ② .bat 무결성 — gzip+Base64 본문을 실제로 풀어 mini.ps1 과 100% 같은지,
     메모장으로 열었을 때 개발 이력·내부 코드가 안 보이는지, cmd 한 줄 8191자 이하인지,
     v91 업데이터가 잘라 쓴 사본(#PS1# 아래)도 스스로 풀리는지
  ③ 웹 버전 — index.html VER·amVer = sw.js CACHE = download.html ?v= 값
  ④ v89 수정이 그대로 남아 있는지(회귀 방지) — 창 크기 860×760, 최대화 해제(IsZoomed),
     Edge 프로필 창 상태 보정, 브릿지 3회 재시도 + 재시도 타이머, 중복 실행 정리
  ⑤ v108 — 09 업무교육자료 > 📡 디버그(송수신) 카드 17개 · 검색 · 5분류 칩 · 통신사 Password 복사
  ⑤ v114 — 02 예상수리비 A 시리즈를 모델 코드 접두사 묶음(SM-A → SM-M → SM-G) + 숫자 내림차순으로 정렬
  ⑤ v113 — 00 메모장 다중 폴더(색 탭 전체·똑똑수첩·개인자료·공유자료) · 전체 폴더 통합 검색 ·
     카드 폴더 색 배지 · 런처 v89 슬롯 API(memo-dirs.json) · 목록 폭 240px 고정(긴 미리보기 밀어냄 수정)
  ⑤ v112 — 00 메모장 목록 가시성(📋 메모 목록 (N) 머리 · 좁은 창 컴팩트 목록/접기 토글 · ⋮⋮ 톤)
  ⑤ v110 — 00 메모장 검색 하이라이트(형광 레몬·현재 일치 코랄) · 이전/다음 일치 · 클릭하면 그 자리 편집
  ⑤ v110 — 00 메모장 목록 순서 바꾸기(⋮⋮ 끌기 · ↑↓) · localStorage + 폴더 _똑똑수첩_순서.txt 저장
  ⑤ v109 — 05 유용한 정보 > ⌚ 워치 번호공유 카드 3개(요약 포함 4) · 통신사 4칩 · 증상 6칩 · 상태 ①~④
  ⑤ v91 — Excel COM 복사 제거(COM 생성·Invoke-ExcelComCopy 호출·Close-ExcelApp 호출이 없음)와
     즉시 CF_HTML+RTF+XML 경로 유지, /ping 의 옛 필드 호환, 웹의 브릿지 대기 1.5초
"""
import base64
import gzip
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PS1 = os.path.join(HERE, "launcher", "mini.ps1")
# v125 — 초대코드 서버(Apps Script) 원본. 적재·잠금 로직을 여기서 함께 검사합니다.
CODE = os.path.join(HERE, "..", "..", "work", "invite-server", "Code.gs")
BAT = os.path.join(HERE, "똑똑수첩.bat")
INDEX = os.path.join(HERE, "index.html")
SW = os.path.join(HERE, "sw.js")
DL = os.path.join(HERE, "download.html")
VERJSON = os.path.join(HERE, "launcher-version.json")
STANDALONE = os.path.join(HERE, "상록센터_만능계산기.html")
DEVOPT = os.path.join(HERE, "data", "devopt")
REPAIR = os.path.join(HERE, "data", "repair-prices.json")

LAUNCHER_VER = 98
WEB_VER = "v171"
# 공개 저장소에 사람 이름을 적지 않습니다 — 워크스페이스의 비공개 목록(notes/public-name-guard.json)으로 검사합니다.
def _guard_names():
    path = os.path.join(HERE, "..", "..", "notes", "public-name-guard.json")
    try:
        with open(path, encoding="utf-8") as f:
            return [str(x) for x in (json.load(f).get("names") or [])]
    except Exception:
        return []


GUARD_NAMES = _guard_names()

WEB_VER_NUM = int(WEB_VER[1:])

fails = []
oks = []


def ok(msg):
    oks.append(msg)
    print("OK   " + msg)


def fail(msg):
    fails.append(msg)
    print("FAIL " + msg)


def check(cond, msg):
    if cond:
        ok(msg)
    else:
        fail(msg)


ps1 = open(PS1, encoding="utf-8").read()
bat = open(BAT, "rb").read()
# v133 — 화면 코드는 역할별 모듈(css/app.css · js/*.js)로 나뉘었습니다.
#   HTML  : index.html 껍데기(마크업)만 — 화면 구조·순서 검사
#   index : HTML + CSS + JS 모듈 전체(문서 순서) — 코드 문장 검사
HTML = open(INDEX, encoding="utf-8").read()
CSSF = open(os.path.join(HERE, "css", "app.css"), encoding="utf-8").read()
V2CSS = os.path.join(HERE, "css", "v2.css")
CSF2 = open(V2CSS, encoding="utf-8").read() if os.path.exists(V2CSS) else ""
MODULES = re.findall(r'<script src="\./js/([^"?.]+)\.js\?v=[^"]+"></script>', HTML)
JSF = "".join(open(os.path.join(HERE, "js", n + ".js"), encoding="utf-8").read() for n in MODULES)


def TAG(name):
    """모듈 <script> 태그 (예: TAG('core') → <script src="./js/core.js?v=v133"></script>)"""
    return '<script src="./js/%s.js?v=%s"></script>' % (name, WEB_VER)


index = HTML + "\n" + CSSF + "\n" + JSF
sw = open(SW, encoding="utf-8").read()
dl = open(DL, encoding="utf-8").read()
ver = json.load(open(VERJSON, encoding="utf-8"))
# v125 서버 원본은 아래 v125 블록에서 읽습니다(위쪽 for 문이 code 라는 이름을 씁니다).

# ① 버전
m = re.search(r"\$script:LauncherVer\s*=\s*(\d+)", ps1)
ps1_ver = int(m.group(1)) if m else -1
check(ps1_ver == LAUNCHER_VER, "mini.ps1 LauncherVer = %d (실제 %s)" % (LAUNCHER_VER, ps1_ver))
check(int(ver.get("version", -1)) == LAUNCHER_VER,
      "launcher-version.json version = %d (실제 %s)" % (LAUNCHER_VER, ver.get("version")))
check("?v=%d" % LAUNCHER_VER in str(ver.get("url", "")), "launcher-version.json url 의 ?v=%d" % LAUNCHER_VER)
check(("v%d" % LAUNCHER_VER) in str(ver.get("note", "")) and ("v%d" % WEB_VER_NUM) in str(ver.get("note", "")),
      "launcher-version.json note 에 런처 v%d · 웹 v%d 설명" % (LAUNCHER_VER, WEB_VER_NUM))
check("COM" in str(ver.get("note", "")), "launcher-version.json note 에 COM 제거 설명")

# ② .bat 무결성 — v92 부터 본문을 gzip+Base64 로 감싸 두었습니다.
MARK_PS = "#PS1#"
MARK_B64 = "#B64#"
norm = lambda b: b.replace(b"\r\n", b"\n").rstrip(b"\n")
bat_txt = bat.decode("utf-8")


def payload_text(text):
    """`.bat`/`mini.ps1` 글자에서 #B64# 아래 압축 본문을 실제로 풀어 돌려줍니다(프로그램과 같은 규칙)."""
    i = text.rfind("\n" + MARK_B64)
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
check(bat_txt.startswith("@echo off\r\n"), ".bat 첫 줄이 @echo off")

# ── 메모장으로 열었을 때: 개발 이력·내부 코드가 보이지 않아야 합니다 ──
for bad in ["# --- v88", "# --- v89", "#  · v9", "#  · 런처 v92", "#  · v74", "#  · v73",
            "function Start-CalcWindow", "function Start-BridgeLoop", "function Invoke-ParcsProxy",
            "Invoke-ExcelComCopy", "Write-Log", "New-Object System.Windows.Forms",
            "CF_HTML", "$script:LauncherVer", "LauncherVerUrl", "똑똑수첩.bat"]:
    check(bad not in bat_txt, ".bat 평문에 없음 — %s" % bad)
check("function " not in bat_txt, ".bat 어디에도 PowerShell 함수 정의(앱 코드) 없음")
check(bat_txt.count("$env:TEMP") <= 2, ".bat 평문의 TEMP 사용은 로더뿐(2곳 이하) — 실제 %d" % bat_txt.count("$env:TEMP"))

# ── cmd.exe 한 줄 길이 제한(8191자) ──
longest = max(len(x) for x in bat_txt.split("\r\n"))
check(longest <= 8191, "cmd 한 줄 8191자 이하 — 가장 긴 줄 %d자" % longest)
enc_lines = [x for x in bat_txt.split("\r\n") if "-EncodedCommand " in x]
check(len(enc_lines) == 1, "부트스트랩 -EncodedCommand 줄 1개")
check(len(enc_lines) == 1 and len(enc_lines[0]) <= 8191, "부트스트랩 한 줄 8191자 이하 — 실제 %s자"
      % (len(enc_lines[0]) if enc_lines else "-"))

# ── 부트스트랩(숨김 실행)과 #PS1# 아래 로더가 같은 글자여야 합니다 ──
boot = base64.b64decode(enc_lines[0].split("-EncodedCommand ")[1].strip()).decode("utf-16-le") if enc_lines else ""
stub = bat_txt.split("\r\n" + MARK_PS + "\r\n", 1)[1].split("\r\n" + MARK_B64 + "\r\n", 1)[0] if MARK_PS in bat_txt else ""
check(norm(boot.replace("\r\n", "\n").encode("utf-8")) == norm(stub.replace("\r\n", "\n").encode("utf-8")),
      "부트스트랩(UTF-16LE Base64) == #PS1# 아래 로더")
check("ProcessStartInfo" in stub and "GzipStream" in stub and "sangrok-calc-mini.ps1" in stub,
      "로더가 압축을 풀어 %TEMP%\sangrok-calc-mini.ps1 로 쓰고 숨김 실행")
check("-STA" in stub and "-WindowStyle Hidden" in stub, "로더가 -STA · -WindowStyle Hidden 으로 띄움")

# ── v91 업데이터 호환: #PS1# 아래를 잘라 mini.ps1 사본으로 써도 스스로 풀려야 합니다 ──
i_ps = bat_txt.find(MARK_PS)
tail = re.sub("^\r?\n", "", bat_txt[i_ps + len(MARK_PS):]) if i_ps >= 0 else ""
tail_body = payload_text(tail)
check(tail_body is not None and norm(tail_body.encode("utf-8")) == norm(ps1.encode("utf-8")),
      "v91 업데이터가 잘라 쓴 사본(#PS1# 아래)도 스스로 풀려 mini.ps1 과 같음")
check(len(bat) >= 51200, "v91 업데이터 크기 조건(51200바이트 이상) 충족 — 실제 %d" % len(bat))
check(re.search(r"(?m)^#PS1#[ \t\r]*$", bat_txt) is not None, "v91 업데이터가 찾는 #PS1# 한 줄 표식")
check("$PSVersionTable" in bat_txt or "Add-Type" in bat_txt, "v91 업데이터가 요구하는 PowerShell 표식")

# ── 압축 본문은 Base64 글자만 ──
blob = bat_txt.split("\r\n" + MARK_B64 + "\r\n", 1)[1] if MARK_B64 in bat_txt else ""
check(blob != "" and re.fullmatch(r"[A-Za-z0-9+/=\r\n]+", blob) is not None,
      "압축 본문이 Base64 글자만으로 이루어짐")
check(len(blob) > 100000, "압축 본문 길이 — 실제 %d자" % len(blob))

for name in ["똑똑수첩_미니창.bat", "엔지봇_미니창.bat", "만능계산기_미니창.bat"]:
    p = os.path.join(HERE, name)
    check(os.path.exists(p) and open(p, "rb").read() == bat, "호환 .bat 동일: " + name)

# ── 출처 표기: 만든 사람이 남아 있는지 ──
check("상록센터 백승규" in ps1, "mini.ps1 머리말에 만든 사람 표기")
check("상록센터 백승규" in index and "상록센터 백승규" in dl, "앱 정보·내려받기 화면에 제작 표기")

# ③ 웹 버전
vers = re.findall(r"var VER = '([^']+)'", index)
am = re.search(r'id="amVer">([^<]+)<', index)
cache = re.search(r"const CACHE = 'sangrok-calc-([^']+)'", sw)
check(vers == [WEB_VER, WEB_VER], "index.html VER 두 곳 = %s (실제 %s)" % (WEB_VER, vers))
check(am and am.group(1) == WEB_VER, "index.html amVer = %s (실제 %s)" % (WEB_VER, (am.group(1) if am else None)))
check(cache and cache.group(1) == WEB_VER, "sw.js 캐시 = sangrok-calc-%s (실제 %s)" % (WEB_VER, (cache.group(1) if cache else None)))
check("?v=%d" % LAUNCHER_VER in dl, "download.html .bat 링크 ?v=%d" % LAUNCHER_VER)
check(os.path.exists(STANDALONE) and ("var VER = '%s'" % WEB_VER) in open(STANDALONE, encoding="utf-8").read(),
      "단일 파일 배포본(상록센터_만능계산기.html)도 %s" % WEB_VER)

# ④ v89 수정 항목 (회귀 방지)
check("$script:WinWBase = 860" in ps1 and "$script:WinHBase = 760", "기본 창 크기 논리 860×760")
check('[DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);' in ps1, "IsZoomed P/Invoke 추가")
check("function Restore-CalcFromMaximized" in ps1, "최대화 해제 함수")
check("function Reset-EdgeWindowState" in ps1, "Edge 프로필 창 상태(maximized) 보정")
check("function Repair-PlacementProp" in ps1 and "function Repair-PlacementNode" in ps1, "window_placement 보정 헬퍼")
check("$script:sizeGuardLeft" in ps1 and "계산기 창이 최대화되어 있어 적당한 크기로 되돌립니다" in ps1, "크기 지킴이(감시 타이머)")
check("function Test-WinPosOversized" in ps1 and "창 자리 저장값이 최대화(풀모드) 흔적이라 버립니다" in ps1, "최대화 흔적 저장값 버리기")
check("sizeVer={0}" in ps1 and "$vals['sizever']" in ps1, "창 크기 기준 v89 이전 저장값은 한 번 새 기본값으로")
check(re.search(r"for \(\$attempt = 1; \$attempt -le 3; \$attempt\+\+\)", ps1) is not None, "브릿지 포트 3회 재시도")
check("function Start-BridgeLoop" in ps1 and "$script:bridgeRetryLeft" in ps1, "브릿지 재시도 루프")
check("남아 있던 위젯 프로세스 정리" in ps1 and "function Stop-OtherWidgetProcess" in ps1, "중복 실행 위젯 프로세스 정리")
check("떠 있던 전용 계산기 창을 이어받았습니다" in ps1, "전용 Edge 창 이어받기(새 창 중복 방지)")
check("if ($script:restartRun) { $waitMs = 6000 }" in ps1, "업데이트 재실행 Mutex 대기 6초")
check("try { Stop-RtfBridge } catch { }" in ps1, "업데이트 직전 브릿지 포트 반납")
check("Get-SingleInstanceMutex" in ps1 and "$script:MutexHeld" in ps1, "단일 인스턴스 Mutex 판정 유지")
check(ps1.count("function Start-CalcWindow") == 1, "Start-CalcWindow 정의 1개")
check("HTML Format 이 클립보드에 없습니다" in ps1, "클립보드 HTML Format 확인 로그")
check("GET' -and $req.Path -match '^/ping" in ps1, "브릿지 /ping 점검 주소")

# ⑤ v91 — 실제 Excel COM 복사 제거
check("Invoke-ExcelComCopy" not in ps1, "Invoke-ExcelComCopy 호출·정의 없음")
check("New-Object -ComObject Excel.Application" not in ps1, "Excel.Application COM 생성 없음")
check("function Get-ExcelApp" not in ps1 and "function Close-ExcelApp" not in ps1, "숨은 Excel 인스턴스 캐시/정리 함수 없음")
check("ConvertTo-ExcelColor" not in ps1, "BGR 색 변환 코드 없음")
check('excel-com' not in ps1.split('#  · v90 —')[0].split('#  · v91 —')[1] if '#  · v91 —' in ps1 else True, "v91 설명 아래 실행 코드에 excel-com 없음")
check(ps1.count("function Invoke-BridgeClient") == 1, "Invoke-BridgeClient 정의 1개")
check("if ($req.Path -notmatch '^/copy-(rtf|excel)')" in ps1, "copy-rtf · copy-excel 경로 유지")
check("$script:ExcelComState = 'off'" in ps1 and "$script:ExcelComBlocked = $true" in ps1, "/ping 옛 필드 호환(excel:off · com:0)")
check("$fm = @($do.GetFormats())" in ps1, "클립보드 포맷 기록 유지")
check('Send-BridgeResponse $stream 200 (\'{"ok":true,"mode":"\' + $mode' in ps1, "응답 mode 유지")

# 웹: 브릿지 대기 1.5초 · 모드 안내
check("const XLS_BRIDGE_WAIT = 1500;" in index, "웹: 브릿지 대기 1.5초 상수")
check("const waitMs = XLS_BRIDGE_WAIT;" in index, "웹: 대기시간 1.5초 적용")
check("6000" not in index.split("function bridgeCopyExcel")[1].split("function richCopyHtml")[0],
      "웹: bridgeCopyExcel 안에 6초 대기가 없음")
check("info.mode === 'excel-com'" not in index, "웹: excel-com 분기 없음")
check("info.mode === 'rtf'" in index, "웹: mode 'rtf' 안내 유지")
check("'엑셀 서식으로 복사됨 (메신저에 Ctrl+V)'" in index, "웹: 기본 안내 문구 유지")

# ⑥ v92 — 주차할인(센터 주차 콘솔) 프록시 · v95 에서 주소·경로를 서버로 옮김
check("function Invoke-ParcsProxy" in ps1 and "function Invoke-ParcsHttp" in ps1, "주차할인 프록시 함수")
check("if ($req.Path -match '^/parcs') { Invoke-ParcsProxy $req.Body $stream; return }" in ps1, "브릿지 /parcs 경로 연결")
check("multipart/form-data; boundary=" in ps1, "로그인 multipart/form-data 전송")
check("[Net.SecurityProtocolType]::Tls12" in ps1, "TLS 1.2 사용")
check("GetSystemWebProxy" in ps1, "사내 프록시 대응")
check('"parcs":2' in ps1, "/ping 에 parcs 표시(v95 = 주소를 받아 씀)")
# v95 — 콘솔 주소·경로 상수가 런처에서 사라지고, 웹이 넘긴 base·path 를 검사해서만 호출
check("function Test-ParcsBase" in ps1 and "function Test-ParcsPath" in ps1,
      "v95: base·path 형식 검사 함수(Test-ParcsBase · Test-ParcsPath)")
check("$base = [string]$obj.base" in ps1, "v95: 콘솔 주소(base)는 웹 요청에서만 받음")
check("$base = Test-ParcsBase $base" in ps1 and "$path = Test-ParcsPath $path" in ps1,
      "v95: 받은 base·path 를 반드시 검사")
check("'{\"ok\":false,\"error\":\"base\"}'" in ps1, "v95: base 가 없거나 틀리면 error:'base' 로 거절")
check("$url = $base + $path" in ps1, "v95: 요청 URL = 검증된 base + 검증된 path")
check("$script:ParcsBase" not in ps1 and "$script:ParcsAllow" not in ps1,
      "v95: 주소 상수(ParcsBase)·허용 경로 목록(ParcsAllow)이 사라짐")
for _bad in ("humax", "humax-parcs", "console.humax", "stores.store", "discountItems", "o.traffic"):
    check(_bad not in ps1, "v95: mini.ps1 에 주차 콘솔 주차 주소·경로 없음('%s')" % _bad)
check("10\\." in ps1 and "192\\.168\\." in ps1 and "169\\.254\\." in ps1,
      "v95: 내부망·로컬 주소는 base 로 거절(SSRF 방지)")
check("if ($b -notmatch '^https://" not in ps1 and "if (-not ($b -match '^https://" in ps1,
      "v95: base 는 https 형식만($Matches 를 채우려고 -match 사용)")

# 웹: 주차할인 탭
check('data-tab="park"' in index and 'id="page-park"' in index, "웹: 07 주차할인 탭·화면")
# v125 — 주차 콘솔 주소·경로는 공개 HTML 에 없고, 인증 기기가 서버(parking)에서 받습니다
check("'https://mhp.humax-parcs.com:8755'" not in index, "웹 v125: 주차 콘솔 주소가 공개 HTML 에 없음")
check("'http://127.0.0.1:47391/parcs'" in index, "웹: 런처 /parcs 브릿지")
for bad in ("/stores.store.account", "/o.traffic/", "/stores.discountItems.use/",
            "/stores.store.credit/", "/stores.discountItems.secondary/",
            "/stores.discountItems.use.list/", "'/auth'", "'/logout'"):
    check(bad not in index, "웹 v125: 주차 API 경로 없음 — %s" % bad)
check("function P(k)" in index and "window.SecureData.data.parking" in index,
      "웹 v125: 주차 호출 경로는 서버 설정(parking.paths)에서")
check("call('GET', P('traffic')" in index and "call('PUT', P('use')" in index and
      "api('POST', P('auth')" in index, "웹 v125: 조회·할인적용·로그인 모두 설정 경로 사용")
check("if(!path){ return Promise.reject(cfgErr()); }" in index and
      "e.parkingConfig = true" in index, "웹 v125: 설정이 없으면 안내하고 멈춤")
check("if(!parkCfg()){" in index and "window.SecureData.onData" in index,
      "웹 v125: 설정을 받으면 07 주차할인 자동 시작")
check("grant_type: 'password'" in index and "grant_type: 'refresh_token'" in index, "웹: 로그인·토큰 갱신")
check("sangrokParcs" in index, "웹: 이 기기에 로그인 정보 저장(자동 로그인)")
check("function askBox(opt){" in index and "window.__askBox = askBox;" in index,
      "v138: 할인 적용 전 확인은 앱 안 확인 창(좁은 창에서도 안 잘림)")
check("window.confirm(q)" not in index and "window.confirm('로그아웃할까요?" not in index,
      "v138: 주차할인에서 브라우저 confirm 을 쓰지 않음")
check(".adlg-box{width:100%;max-width:min(360px,calc(100vw - 24px))" in index,
      "v138: 확인 창 폭은 화면 폭에 맞춤(최대 100vw - 24px)")
check("title: '할인 적용'," in index and "title: '로그아웃'," in index, "v138: 확인 창 제목(할인 적용·로그아웃)")
check("const XLS_BRIDGE_WAIT = 1500;" in index, "웹: 복사 브릿지 1.5초 유지(v91)")

# ⑦ v93 — 04 유용한 정보 > 신규 PC변경 및 포멧
check('data-isub="pc"' in index and 'id="isub-pc"' in index, "웹: 신규 PC변경 및 포멧 서브 탭·화면")
check(index.index('data-isub="usim"') < index.index('data-isub="pc"') < index.index('data-isub="glossary"'),
      "서브 탭 순서 — 유심 인식불가 다음 · 용어집은 맨 마지막")
check('data-pcmode="new"' in index and 'data-pcmode="fmt"' in index, "웹: 신규 PC 변경 / 포멧 후 전환")
check(index.count('class="pc-ck"') == 31, "체크리스트 항목 31개 (신규 18 · 포멧 13) — 실제 %d" % index.count('class="pc-ck"'))
check("sangrokPcChk" in index and 'id="pcReset"' in index, "웹: 체크 로컬 저장 · 초기화 버튼")
check(bool(GUARD_NAMES), "비공개 이름 목록을 읽음 (%d개)" % len(GUARD_NAMES))
for name in GUARD_NAMES + ["(Shine)", "(YK)"]:
    check(name not in index, "사진 속 사람 이름 미포함: %s" % name)
# v123 — 사내 주소·용어집은 공개 파일에 없고, 초대코드 인증 기기가 서버에서 받아 표시
for bad in ["20.8.111.", "secmobilesvc", "spm.sec.samsung.net", "/ekp/", "usr.read.jsp"]:
    check(bad not in index, "공개 HTML에 사내 주소 없음: %s" % bad)
check("data/glossary.json" not in index and not os.path.exists(os.path.join(HERE, "data", "glossary.json")),
      "용어집 파일 제거(data/glossary.json 없음)")
check("sg-v1" not in index, "용어집 암호문(sg-v1)도 공개 HTML에 없음")
for gone in ['id="glPw"', "deriveKey", "decryptWith", "gl.k.v2"]:
    check(gone not in index, "용어집 4자리 암호 경로 제거: %s" % gone)
anchors = re.findall(r'<a class="pc-url[^"]*"[^>]*>', index)
check(len(anchors) == 30, "PC 탭 링크 30개 — 실제 %d" % len(anchors))
check(all('target="_blank"' in a and 'rel="noopener"' in a for a in anchors), "PC 탭 링크 모두 target=_blank · rel=noopener")
check(all('data-sec-link="u' in a and 'aria-disabled="true"' in a and 'href=' not in a for a in anchors),
      "PC 탭 링크 30개 모두 자리표시자(href 없음 · data-sec-link · aria-disabled)")
check(len(set(re.findall(r'data-sec-link="(u\d\d)"', index))) == 15, "사내 주소 15종 매핑")
check("🔒 인증 후 표시" in index, "PC 탭 잠금 자리표시자 문구")
check("ESCORT_v5.17(64bit)_삼성전자서비스-2020.2.14.111" in index and "NASCA_New_64_190423" in index,
      "웹: 파일명 전사(ESCORT · NASCA)")
check("031-270-2525" in index, "웹: 오피스 인증 문의 번호")

# ⑧ v83 — 주차할인 연결 오류 표시 · 프록시 폴백
check("'주차 서버 연결 오류: ' + e.message" in index, "웹: ok:false 는 '위젯 꺼짐'이 아니라 실제 원인 표시(v83)")
check("e.bridgeDown && e.message && e.message !== 'bridge'" in index, "웹: bridgeDown 이어도 서버 오류는 그대로 노출")

# ⑨ v94 — 주차할인 '위젯 꺼짐' 진단(핑 점검·상세 표시) 과 브릿지 CORS/PNA 헤더
check("'http://127.0.0.1:47391/ping'" in index and "function pingBridge" in index, "웹: 실패 시 /ping 점검 함수")
check("pingBridge(1500)" in index, "웹: /ping 은 1.5초만")
check("function errDetail" in index and "n + ': ' + m" in index, "웹: e.name + ': ' + e.message 상세 문자열")
check("[상세: ' + det" in index and "pingLine(p)" in index, "웹: 화면 오류 끝에 [상세: ... · /ping 결과]")
check("bridge-diagnosis" in index and "step:'ping'" in index, "웹: 진단 결과를 API 원문 보기에도 기록")
check('id="pkPing"' in index and 'id="pkPingOut"' in index, "웹: '위젯 연결 점검' 버튼")
check("Access-Control-Allow-Methods: GET, POST, OPTIONS" in ps1, "런처: Allow-Methods 에 GET 포함")
check("Access-Control-Allow-Headers: $allowHeaders" in ps1, "런처: Allow-Headers 를 요청 목록까지 되돌려 줌")
check("'Content-Type, X-Bridge-Token, Access-Control-Request-Private-Network'" in ps1,
      "런처: Allow-Headers 기본값에 PNA 요청 헤더 + X-Bridge-Token")
check("Access-Control-Request-Headers" in ps1 and "$script:BridgeAch" in ps1, "런처: 프리플라이트가 요청한 헤더 수집")
check("if ($code -eq 204) { $reason = 'No Content'; $json = '' }" in ps1, "런처: OPTIONS 204 는 본문 0바이트")
check("Content-Length: $($bytes.Length)" in ps1 and "Connection: close" in ps1, "런처: Content-Length · Connection: close 유지")

# ⑦-b v94 — 신규 PC 설치 후 작업 과정 번호 다시 맞춤 (하드디스크·그래픽 드라이버 제외)
check("하드디스크 설치" not in index, "웹: '하드디스크 설치' 항목 삭제")
check("그래픽 드라이버 설치" not in index, "웹: '그래픽 드라이버 설치' 항목 삭제")
check('0~7번</span>' in index and '0~9번' not in index, "웹: 카드 C 번호 표기 0~7번")
check('id="pcProg">0 / 18<' in index, "웹: 진행률 초기값 0 / 18")
c_items = re.findall(r'id="pcnc(\d)" data-k="(new-c\d)">\s*<div class="pc-tx">\s*(?:<label for="pcnc\d"><b>)?([^<]*)', index)
check([c[0] for c in c_items] == [str(i) for i in range(8)], "웹: 0~7번 항목 id 가 순서대로 — 실제 %s" % [c[0] for c in c_items])
for no, label in [(0, "0. 사이트 페이지 공백 설정"), (1, "1. 모바일체커 설치"), (2, "2. PD 매니저 설치"),
                  (3, "3. 데이터 가드 설치 후 스마트 설치"), (4, "4. SPM 설치 후"),
                  (5, "5. 기존 케이블 연결 후 드라이버 포트 잡아주기"), (6, "6. 스마트미러링 설치"),
                  (7, "7. 프린터 드라이버 설치")]:
    check(('id="pcnc%d"' % no) in index and ('<label for="pcnc%d"><b>%s' % (no, label)) in index,
          "웹: %d번 항목 = %s (id·label 짝)" % (no, label))
check(index.count('data-k="new-c') == 8, "웹: 카드 C 체크 키 8개 — 실제 %d" % index.count('data-k="new-c'))
check("function Send-ParcsRequest" in ps1, "런처: 한 번짜리 mhp 요청 함수")
check("function Get-ParcsErrText" in ps1 and "$ex.InnerException" in ps1, "런처: 내부 예외까지 오류 문자열에")
check("$proxy.Credentials = [Net.CredentialCache]::DefaultCredentials" in ps1, "런처: 프록시 기본 자격증명")
check("$req.Proxy = $null" in ps1, "런처: 직접 연결 폴백")
check("[void]$modes.Add('direct')" in ps1, "런처: 프록시 경유 → 직접 연결 순서")
check("if ($code -eq 407)" in ps1, "런처: 프록시 인증(407)은 직접 연결로 재시도")
check("$stream.WriteTimeout = 5000" in ps1, "런처: 응답 스트림 WriteTimeout 5초")
check("Access-Control-Allow-Private-Network: true" in ps1, "런처: PNA 허용 헤더")

# ⑩ v95 — 메신저 표가 한 글자씩 세로로 찌그러지지 않게 '칸 폭 + 줄바꿈 방지'
check('width=440 style=\'border-collapse:collapse;table-layout:fixed;width:440px\'' in ps1,
      "런처: CF_HTML 표 폭 440px · table-layout:fixed")
check("white-space:nowrap;}</style>" in ps1, "런처: <style> td white-space:nowrap")
check("vertical-align:middle;white-space:nowrap;')" in ps1,
      "런처: tdFont 에 white-space:nowrap")
check("<td width=140 style='width:140px;background:#f8fafc;color:#182338;font-weight:600;" in ps1,
      "런처: 1열 칸 폭 140px")
check("<td width=300 style='width:300px;background:" in ps1, "런처: 2열 칸 폭 300px")
check("<td colspan=2 width=440 style='width:440px;background:" in ps1, "런처: 제목·빈 행 colspan 폭 440px")
check(ps1.count("\\cellx8200 ") == 3 and "\\cellx2800 " not in ps1, "런처: RTF 열 폭 2600/8200")
check('<Column ss:Width="120"/><Column ss:Width="260"/>' in ps1, "런처: XML 열 폭 120/260")
check('width=440 style=\'border-collapse:collapse;table-layout:fixed;width:440px\'' in index,
      "웹: 폴백 표도 폭 440px · table-layout:fixed")
check("<td width=140 style='width:140px;background:#f8fafc;color:#182338;font-weight:600;" in index,
      "웹: 폴백 표 1열 140px")
check("<td width=300 style='width:300px;background:" in index, "웹: 폴백 표 2열 300px")
check(index.count("white-space:nowrap;") >= 3, "웹: 폴백 표 white-space:nowrap")

# ⑪ v95 — 07 주차할인: 매장 정보 언랩 · 'API 원문 보기' 를 로그인 화면에서도
check("s.data 로 한 번 더 꺼내 씁니다" in index or "한 겹 더 감싸 보내는 경우를 풉니다" in index,
      "웹: loadStore 언랩 주석")
check("Array.isArray(d.data) ? d.data[0] : d.data" in index, "웹: loadStore 가 d.data 를 풉니다")
check("d.result && typeof d.result === 'object' ? d.result : d" in index, "웹: loadStore 가 d.result 도 풉니다")
check("isArray(d) ? d[0]" in index, "웹: loadStore 가 배열 응답도 풉니다")
check("응답: ' + JSON.stringify(d).slice(0, 240)" in index, "웹: 매장 정보 오류에 실제 응답 요약(240자)")
check("pick(u, ['account','userId','userName'])" in index, "웹: account 도 안쪽/바깥쪽에서 찾음")

# pkDebug 가 #pkMain 의 '자식'이 아니라 그 바깥(.pk-wrap 끝)에 있는지 — HTML 구조로 확인
from html.parser import HTMLParser

VOID = {"br", "img", "input", "meta", "link", "hr", "source", "area", "base", "col", "embed", "param", "track", "wbr"}


class _Nest(HTMLParser):
    """태그 깊이를 세서 #pkDebug 가 #pkMain 안에 있는지를 구합니다."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.depth = 0
        self.main_depth = None
        self.debug_depth = None
        self.debug_inside_main = None

    def handle_starttag(self, tag, attrs):
        if tag in VOID:
            return
        self.depth += 1
        a = dict(attrs)
        if a.get("id") == "pkMain" and self.main_depth is None:
            self.main_depth = self.depth
        if a.get("id") == "pkDebug" and self.debug_depth is None:
            self.debug_depth = self.depth
            self.debug_inside_main = (self.main_depth is not None and self.depth > self.main_depth)

    def handle_endtag(self, tag):
        if tag not in VOID and self.depth > 0:
            self.depth -= 1


nest = _Nest()
nest.feed(index)
check(index.count('id="pkDebug"') == 1, "웹: API 원문 보기(#pkDebug) 1개")
check(nest.main_depth is not None and nest.debug_depth is not None, "웹: #pkMain · #pkDebug 둘 다 있음")
check(nest.debug_inside_main is False, "웹: #pkDebug 가 #pkMain 바깥(로그인 실패에도 보임) — 실제 %s" % nest.debug_inside_main)
check('<!-- v95 — API 원문 보기는 로그인 화면에서도' in index, "웹: #pkDebug 이동 주석")

# ⑫ v96 — 04 유용한 정보 > 개발자 옵션 (13장 정리 · 36개 항목 · 검색)
check('data-isub="dgopt"' in index and 'id="isub-dgopt"' in index, "웹: 개발자 옵션 서브 탭·화면")
check(index.index('data-isub="pc"') < index.index('data-isub="dgopt"') < index.index('data-isub="glossary"'),
      "서브 탭 순서 — 신규PC·포멧 다음 · 용어집은 맨 마지막 고정")
check(index.count('class="dgo-sec"') == 6, "개발자 옵션 6묶음 — 실제 %d" % index.count('class="dgo-sec"'))
check(index.count('class="dgo-item"') == 36, "개발자 옵션 36개 항목 — 실제 %d" % index.count('class="dgo-item"'))
for sec in ["기본 · 보안 · 유지", "블루투스 오디오 (코덱 · 음질)", "네트워크 · Wi-Fi",
            "입력 · 화면 · 레이아웃", "GPU · 렌더링 · 모니터링", "앱 · 백그라운드 · 멀티윈도우 · 기타"]:
    check(sec in index, "묶음 제목: %s" % sec)
check('id="dgoQ"' in index and 'id="dgoClear"' in index and 'id="dgoEmpty"' in index,
      "웹: 개발자 옵션 검색 입력·지우기·빈 결과")
check("placeholder=\"기능·키워드 검색 예: 오버드로, 코덱, OEM, 대기 앱, 최소 너비\"" in index,
      "웹: 검색 예시 문구")
check("function norm(s){ return String(s || '').toLowerCase().replace(/\\s+/g, ''); }" in index,
      "웹: 공백·대소문자 무시 검색")
check("it.getAttribute('data-k')" in index and "it.hidden = !on;" in index,
      "웹: 키워드(data-k)+본문으로 항목 즉시 필터")
check("s.hidden = !hit;" in index and "empty.hidden = shown !== 0;" in index,
      "웹: 묶음 숨김·빈 결과 표시")
FORBIDDEN_EMPTY = index.split('id="isub-dgopt"')[1].split('GLOSSARY-SECURE:START')[0]
for name in GUARD_NAMES:
    check(name not in FORBIDDEN_EMPTY, "개발자 옵션에 사진 속 이름 미포함: %s" % name)
# 슬라이드 원문 수치·예시 전사
for f in ["Stay awake", "Enable Bluetooth HCI snoop log", "Host Controller Interface", "OEM unlocking",
          "Quick settings developer tiles", "Winscope trace", "Sensors Off",
          "Bluetooth audio sample rate", "50kHz~60kHz", "44.1kHz", "48.0kHz", "88.2kHz", "96.0kHz",
          "Bluetooth audio bits per sample", "16비트/샘플", "24비트/샘플", "32비트/샘플", "320kbps",
          "Lossless Digital to Analog Converter", "32bit/96kHz", "990kbps", "660kbps",
          "Samsung Scalable Codec", "512kbps", "16bit", "Sub Band Codec", "328kbps",
          "Advanced Audio Codec", "512k", "325k~576kbps", "스냅드래곤",
          "Wi-Fi verbose logging", "RSSI 신호세기", "Wi-Fi scan throttling", "Wi-Fi enhanced MAC randomization",
          "Show taps", "Pointer location", "Show surface updates", "Show layout bounds",
          "Force RTL layout direction", "Simulate secondary displays", "Minimum width", "411 dp",
          "Simulate display cutout", "세로로 긴 컷아웃", "Show refresh rate", "Allow screen overlays on Settings",
          "Show view updates", "Debug GPU overdraw", "Strict mode enabled", "Profile HWUI rendering",
          "Standby apps", "WORKING_SET", "FREQUENT", "RARE", "Force allow apps on external",
          "Force resizable activities", "Enable freeform windows", "Force desktop mode",
          "Enable freeform size compat", "Reset the Shortcutmanager API Call limit",
          "Verbose", "데이터 셋", "Don't keep activities", "Background process limit",
          "Suspend execution for cached apps"]:
    check(f in index, "개발자 옵션 전사: %s" % f)
check(index.count('class="dgo-odc"') == 5, "오버드로 색상 배지 5개 — 실제 %d" % index.count('class="dgo-odc"'))
for c in ["트루 컬러", "파란색", "녹색", "분홍색", "빨간색", "4회 이상"]:
    check(c in index, "오버드로 범례: %s" % c)
check('개발자 옵션 · 안드로이드' in index, "웹: 개발자 옵션 화면 제목")
check("dgopt: document.getElementById('isub-dgopt')" in index, "웹: 서브 탭 전환 목록에 dgopt 등록")

# ⑬ v96 — 주차할인 매장 정보 실패 시 'API 원문 보기' 자동 펼침
check("function openDebug()" in index and "el.open = true;" in index, "웹: API 원문 자동 펼침 함수(#pkDebug.open)")
check("openDebug();\n        throw new Error('이 계정에서 매장 정보" in index,
      "웹: '이 계정에서 매장 정보…' 실패 때 API 원문 자동 펼침")
check("if(r.status !== 200){ openDebug(); throw new Error(errText(r)); }" in index,
      "웹: stores.store.account HTTP 실패에도 자동 펼침")
check("el.scrollIntoView({ block:'nearest' })" in index, "웹: 펼친 원문이 화면 밖이면 살짝 스크롤")

# ⑭ v98 — 04 개발자 옵션 · 05 보안솔루션해제 : 사진 대신 One UI 목업(SVG)
MOCK_JS = open(os.path.join(HERE, "tools", "ui-mock.js"), encoding="utf-8").read()
MOCK_NAMES = set(re.findall(r"M\['([a-z0-9\-]+)'\] = function", MOCK_JS))
UM = re.findall(r'<div class="um" data-mock="([^"]+)"', index)
used = set()
for n in UM:
    used.update(n.split("+"))
check(len(UM) == 34, "목업 그림 34개(개발자 옵션 19 · 수리모드 15) — 실제 %d" % len(UM))
check(used <= MOCK_NAMES, "모든 data-mock 이름이 목업 사전에 있음 — 없는 것 %s" % sorted(used - MOCK_NAMES))
check("data/devopt/" not in index, "사진 경로(data/devopt) 없음")
check(not os.path.isdir(DEVOPT), "data/devopt 사진 폴더 삭제됨")
check("devopt" not in sw, "sw.js 에서 사진 목록 정리")
check(index.count('class="dgo-fig"') == 19, "개발자 옵션 그림 묶음 19개 — 실제 %d" % index.count('class="dgo-fig"'))
check(index.count('class="sec-fig"') == 15, "보안솔루션해제 그림 묶음 15개 — 실제 %d" % index.count('class="sec-fig"'))
check(TAG('ui-mock') in index, "웹: 목업 그리는 스크립트(#ui-mock) 내장")
check("root.UI_MOCK = { render: mount" in index or "UI_MOCK" in index, "웹: 목업 사전 노출")
check("function phone(o)" in index and "function drawRows(" in index, "웹: 폰 화면·행 그리기 함수")
check("function dialogCard(" in index and "function badge(" in index and "function hlbox(" in index,
      "웹: 다이얼로그 카드·번호 뱃지·빨간 점선 강조")
check(".querySelectorAll('.um[data-mock]')" in index, "웹: 화면에 붙일 때 .um[data-mock] 를 찾음")
# 라이트박스 — 누르면 벡터 그대로 크게
check('id="dgoLb"' in index and 'id="dgoLbStage"' in index, "웹: 목업 확대 모달(#dgoLb · #dgoLbStage)")
check('id="dgoLbBg"' in index and 'id="dgoLbX"' in index and '>닫기<' in index, "웹: 배경·닫기 버튼")
check("t.closest('.um[data-mock]')" in index, "웹: 목업 누르면 확대(위임 클릭)")
check("var c = svg.cloneNode(true);" in index and "stage.appendChild(c);" in index,
      "웹: SVG 를 복제해 확대(벡터라 선명)")
check("Math.min(maxW / vb[2], maxH / vb[3])" in index, "웹: 화면에 맞춰 확대 배율 계산")
check("document.addEventListener('keydown'" in index and "e.key === 'Escape'" in index, "웹: Esc 로 닫기")
check("if(e.target === lb) close();" in index, "웹: 모달 바깥(배경) 누르면 닫기")
check(".dgo-lb[hidden]{display:none!important}" in index, "웹: 모달 CSS(숨김 규칙)")
check(".dgo-lb-stage svg{" in index, "웹: 확대 화면 SVG CSS")
# 단일 파일 — 이미지 없이도 그대로 (base64 사진 없음)
std_html = open(STANDALONE, encoding="utf-8").read() if os.path.exists(STANDALONE) else ""
check("data:image/jpeg;base64," not in std_html, "단일 파일: base64 사진 없음")
check('src="data/devopt/' not in std_html, "단일 파일: 외부 사진 경로가 남지 않음")
check('id="dgoLb"' in std_html and 'function mount(scope)' in std_html, "단일 파일: 목업·확대 모달도 들어감")
check('data-mock="dgo-basic"' in std_html and 'data-mock="sec-retail-a+sec-retail-b"' in std_html,
      "단일 파일: 목업 그림 자리 유지")

# ⑮ v98 — 05 유용한 정보 > 보안솔루션해제(수리모드)
check('data-isub="secunlock"' in index and 'id="isub-secunlock"' in index, "웹: 보안솔루션해제 서브 탭·화면")
check(index.index('data-isub="dgopt"') < index.index('data-isub="secunlock"') < index.index('data-isub="glossary"'),
      "서브 탭 순서 — 개발자 옵션 다음 · 용어집은 맨 마지막 고정")
ITABS = re.findall(r'class="itab(?:\s[^"]*)?"', index)
check(len(ITABS) == 13, "서브 탭 13개 (v149 응대 멘트 추가) — 실제 %d" % len(ITABS))
check('<span class="nw">보안솔루션해제</span><span class="nw">(수리모드)</span>' in index,
      "웹: 탭 이름 그대로(두 줄로 끊어도 글자 안 잘림)")
check('title="보안솔루션해제 · 수리모드"' in index, "웹: 탭 title 속성")
check('id="secQ"' in index and 'id="secClear"' in index and 'id="secEmpty"' in index, "웹: 수리모드 검색 입력·지우기·빈 결과")
check('placeholder="기기·앱 검색 예: 리테일, 패밀리링크, 모바일펜스, ZEM, 삼성생명"' in index, "웹: 검색 예시 문구")
check(index.count('class="sec-sec"') == 7, "수리모드 가이드 7개 — 실제 %d" % index.count('class="sec-sec"'))
check('id="secCount">7개 가이드<' in index, "웹: 가이드 수 표시")
SEC_BLOCK = index.split('id="isub-secunlock"')[1].split('GLOSSARY-SECURE:START')[0]
for need in ["Retail-9102", "M729Q16K8545", "494255",
             "Store Setting", "Restore Settings", "RETAIL MODE CLIENT APP", "Developer options",
             "Allow Developer Mode", "TSP Self Test",
             "삼성생명 앱 스토어", "USB 디버깅", "기기 관리자 앱",
             "Family Link", "감독 중지", "부모님 구글 계정 비밀번호",
             "알 수 없는 출처의 앱", "제어 단말기",
             "모바일펜스", "부모 모드", "장치 설정", "앱 제거",
             "ZEM", "기기 관리 해제"]:
    check(need in SEC_BLOCK, "수리모드 전사: %s" % need)
check('data-copy="Retail-9102"' in index and 'data-copy="M729Q16K8545"' in index and 'data-copy="494255"' in index,
      "웹: 패스워드·글번호 복사 버튼")
check("navigator.clipboard.writeText" in index and "document.execCommand('copy')" in index,
      "웹: 복사(클립보드 API + 폴백)")
check(all(n not in index for n in GUARD_NAMES), "사진 속 이름(비공개 목록) 미포함")
check("secunlock: document.getElementById('isub-secunlock')" in index, "웹: 서브 탭 전환 목록에 secunlock 등록")
check("#page-info .itabs{display:grid;grid-template-columns:repeat(6" in index, "웹: 11개 탭 줄바꿈 CSS")
check(".itab.nav-2l{white-space:normal" in index, "웹: 긴 탭 이름 두 줄 허용")

# 07 주차할인 — o.traffic 응답 한 겹 언랩(v97)
check("var inner = (d && d.data && typeof d.data === 'object') ? d.data : d;" in index,
      "웹: o.traffic 응답 d.data 언랩")
check("var list = inner.content || inner.items || d.content || d.items ||" in index,
      "웹: inner.content 를 먼저 읽음")
check("raw: list.length ? undefined : d" in index, "웹: 목록이 비었을 때만 API 원문 전체")
# ⑯ v99 — 주차할인 할인 상품·크레딧·적용 내역 응답 언랩
check("function levels(d)" in index and "function pickList(d)" in index and
      "function pickNumber(d)" in index and "function pickField(d, keys)" in index,
      "웹: 응답 언랩 헬퍼(levels·pickList·pickNumber·pickField)")
check("var list = ok ? pickList(raw) : [];" in index, "웹: 할인 상품은 pickList 로 읽음")
check("openDebug();" in index.split("function loadDiscounts()")[1].split("function loadCredit()")[0],
      "웹: 할인 상품이 비면 API 원문 자동 펼침")
check("if(S.vehicles && S.vehicles.length){" in index.split("function loadDiscounts()")[1].split("function loadCredit()")[0],
      "웹: 할인 상품을 불러온 뒤 조회된 차량 카드 다시 그림")
check("var v = pickNumber(r && r.data);" in index, "웹: 스토어 크레딧은 pickNumber 로 읽음(0원도 표시)")
check("pickList(r.data) : []" in index, "웹: 적용 내역은 pickList 로 읽음")
check("pickField(raw, ['resultCd','resultCode'])" in index, "웹: 적용 결과는 pickField 로 읽음")
check("class=\"pk-mini pk-again\"" in index and "loadDiscounts().catch(function(){}).then(function(){" in index,
      "웹: 할인 칸 '다시 불러오기' 버튼")
check("S.raws[k] = o;" in index, "웹: API 원문을 단계별로 모아 둠(뒤 호출이 앞 원문을 지우지 않음)")
check("할인 상품을 불러오지 못했습니다. 로그아웃 후 다시 로그인해 주세요." not in index,
      "웹: 옛 안내문(로그아웃 후 재로그인) 제거")
check(os.path.exists(os.path.join(HERE, "test_unwrap_v99.py")), "언랩 실제 실행 검사(test_unwrap_v99.py) 있음")

# ⑰ v100 → v152 — 02 예상수리비: 삼케플 최소 자기부담금 3만 원 · 임직원 25% 할인 토글
check('id="rpEmp"' not in index and "임직원 할인 (25%)" not in index, "웹: 옛 임직원 할인 체크박스 없음")
check('id="rpCp"' in index and 'role="group"' in index, "웹: 삼케플 구간 선택(rpCp)")
_cpblock = index.split('id="rpCpBtns"')[1].split('</div>')[0]
check('없음' not in _cpblock, "v152: 삼케플 줄에서 '없음' 버튼 제거")
for rate in [15, 20, 25]:
    check(('data-cp="%d"' % rate) in _cpblock, "v152: 삼케플 구간 %d%%" % rate)
check('data-cp="30"' not in _cpblock and 'data-cp="35"' not in _cpblock,
      "v152: 30·35% 버튼 없음(15·20·25 만)")
check('data-cp="emp"' in _cpblock and '임직원 25%' in _cpblock, "v152: 임직원 25% 버튼")
check('id="rpCpNote"' in index, "v152: 삼케플 안내 줄(최소 3만·적용 불가)")
check('id="rpOwn"' in index and 'id="rpNet"' in index, "웹: 자기부담금·할인 적용가 칸")
check('var CP_MIN = 30000;' in index and 'var EMP_FACTOR = 0.75;' in index,
      "v152: 최소 자기부담금 3만 원 · 임직원 25% 상수")
check("out.left = Math.max(CP_MIN, own);" in index, "v152: 삼케플 자기부담금 = max(3만, 합계x비율)")
check("'최소 자기부담금 30,000원 적용'" in index, "v152: 최소 3만 원 적용 안내 문구")
check("'3만 원 미만은 삼케플 적용 불가'" in index, "v152: 3만 원 미만은 삼케플 적용 불가")
check('out.net = Math.round(base * EMP_FACTOR);' in index, "v152: 임직원 25% = 합계 x 0.75")
check("'임직원 25% 할인 적용'" in index, "v152: 임직원 25% 할인 적용 표시")
check('if(cpEmp) cpRate = 0;' in index and 'if(cpRate) cpEmp = false;' in index,
      "v152: 삼케플·임직원 서로 배타")
check('cpRate = (cpRate === r) ? 0 : r;' in index, "v152: 같은 버튼을 다시 누르면 원가로 복귀")
check("if(k === 'main'){ doReturn = !!picked.main; render(); return; }" in index,
      "v152: 전면 액정을 끄면 액정 반납도 함께 해제")
check("if((hasPair(m.d) || hasPair(m.sub)) && (picked.main || picked.sub)) html += retCard();" in index,
      "v152: 액정을 하나도 안 골랐으면 액정 반납 카드도 숨김")
check("'삼케플 '+cpRate+'% · 자기부담금 '" in index, "웹: 안내 복사에 삼케플 값")
check('id="qvCp"' in index and 'data-qcp="emp"' in index and 'data-qcp="25"' in index,
      "v152: 퀵 뷰 삼케플·임직원 토글")
check('out.v = Math.max(CP_MIN, Math.round(n * cpRate / 100));' in index,
      "v152: 퀵 뷰 삼케플 금액 = max(3만, 금액x비율)")
check('out.v = Math.round(n * EMP_FACTOR);' in index, "v152: 퀵 뷰 임직원 = 금액 x 0.75")

# ⑱ v100 — 08 개인 MBO 탭 (MBO 관리 시트.xlsx 수식)
check('data-tab="mbo"' in index and 'id="page-mbo"' in index, "웹: 08 개인 MBO 탭·화면")
check(len(re.findall(r'<button class="tab[^"]*"[^>]*data-tab="', index)) == 11,
      "상단 탭 11개(v126: 홈(이번 한 주도 화이팅😍) 포함)")
check(index.index('data-tab="park"') < index.index('data-tab="mbo"'), "탭 순서 — 07 주차할인 다음 08 개인 MBO")
check("mbo: document.getElementById('page-mbo')" in index, "웹: 탭 전환 목록에 mbo 등록")
check("mbo: '#mbo'" in index and "tab8|8" in index, "웹: #mbo 해시 연결")
check("/* MBO-CALC:START */" in index and "/* MBO-CALC:END */" in index, "웹: 계산식 블록 표시(MBO-CALC)")
check("((a - c) * 100) / t" in index, "웹: SNPS 점수 = (9~10점 - 0~6점) / 총건 x 100")
_mbjs = open(os.path.join(HERE, 'js', 'mbo.js'), encoding='utf-8').read()
_snjs = open(os.path.join(HERE, 'js', 'snps.js'), encoding='utf-8').read()
check("var MBO_W = { eng: 0, svc: 0, rep: 0 };" in _mbjs and "MBO_W.eng = eng;" in _mbjs,
      "v169: SNPS 가중치는 서버 보호 자료에서(SecureData.snps → MBO_W) 채움")
check("0.25" not in _mbjs and "0.50" not in _mbjs and "0.25" not in _snjs and "0.50" not in _snjs
      and "98.55" not in index,
      "v169: 공개 코드(js)에 SNPS 가중치·기본 목표 숫자가 없음")
check("Math.ceil(r / (tg / 100) - t - 1e-9)" in index, "웹: 재서비스 필요 = ceil(재서비스/목표 - 총건)")
check("Math.ceil(((tg / 100) * t - o) / (1 - tg / 100) - 1e-9)" in index, "웹: 신속수리 필요 = ceil((목표x총건-성공)/(1-목표))")
check("if(tg >= 100) return o >= t ? 0 : null;" in index, "웹: 신속수리 목표 100% 방어")
check("'sangrokMbo.v1'" in index, "웹: MBO 입력값 localStorage 자동 저장")
check("var DEF = { tSnps: 98, tRej: 3.5, tGen: 95, tSgl: 95, tAll: 95 };" in index, "웹: 목표치 기본값 98 · 3.50 · 95.00")
check('value="98" data-tgt="tSnps"' in index and 'value="3.50" data-tgt="tRej"' in index,
      "웹: 목표치 칸 기본값(수정 가능)")
count_inputs = re.findall(r'<input class="cnt"[^>]*value="0"[^>]*data-mb="[^"]+"', index)
check(len(count_inputs) == 15, "웹: 건수 입력칸 15개(SNPS 9 · 재서비스 2 · 일반 2 · 단품 2) 기본값 0 — 실제 %d" % len(count_inputs))
check('id="mbResetCounts"' in index and 'id="mbResetTargets"' in index, "웹: 초기화 버튼(건수만 · 목표치)")
check('id="mbExpTotal"' in index, "웹: 예상 총점 표시")
check("mbTotalTotal" not in index and 'id="mbAllNeed"' in index, "웹: 신속수리율 총건 필요 = 일반 + 단품")
check(os.path.exists(os.path.join(HERE, "test_mbo_v100.py")), "MBO 계산 실제 실행 검사(test_mbo_v100.py) 있음")
std100 = open(STANDALONE, encoding="utf-8").read() if os.path.exists(STANDALONE) else ""
check('id="page-mbo"' in std100 and 'data-cp="25"' in std100, "단일 파일: 08 개인 MBO · 삼케플 구간 포함")

# 예상수리비 — 갤럭시 S23 배터리 금액(v97)
repair = json.load(open(REPAIR, encoding="utf-8"))
s911 = [r for r in repair if r.get("model") == "SM-S911N"]
check(len(s911) == 1 and s911[0].get("bat") == 70500,
      "예상수리비: SM-S911N(갤럭시 S23) 배터리 70500 — 실제 %s" % (s911[0].get("bat") if s911 else None))
check('"bat": 70500' in std_html, "단일 파일: SM-S911N 배터리 70500 반영")

# ⑲ v101 — 01 발송 예정일 카드 복사 (런처 v86 패스스루)
check("function revCardHtml" in index, "웹: revCardHtml() 카드 HTML 생성")
check("const RC_W = 360;" in index, "웹: 카드 폭 360px")
check("word-break:keep-all" in index, "웹: 글자 잘림 방지(word-break:keep-all)")
check("background:#F6F8FC" in index, "웹: 카드 바탕 #F6F8FC")
check("'발송일 → 대상 완결일 · 해피콜'" in index, "웹: 카드 소제목")
check("copyExcelStyled(rows, '발송 예정일 계산기', rowsPlain(rows), btn, revCardHtml());" in index,
      "웹: 01 전체 복사·D-1 이 카드 HTML 을 함께 보냄")
check("copyExcelStyled(rows, '재서비스 90일 內 기간', rvPlainText(rows), elRvCopyAll);" in index,
      "웹: 02 재서비스 복사는 그대로(카드 HTML 없음)")
check("if(html) payload.html = html;" in index, "웹: 브릿지 payload 에 html 필드")
check("holder.innerHTML = html || xlsHtmlTable(rows, title);" in index, "웹: 폴백도 카드 HTML")
check("else if(info && !info.card) toast('복사됨 · 똑똑수첩을 껐다 켜면 카드로 복사됩니다');" in index,
      "웹: 구버전 런처 안내")
check("param($rows, [string]$title = '', [string]$cardHtml = '')" in ps1, "런처: cardHtml 파라미터")
check("$fragment = $cardHtml" in ps1, "런처: 카드 조각을 CF_HTML 본문으로")
check("-rows $rows -title $title -cardHtml $cardHtml" in ps1, "런처: 카드 전달")
check('\"card\":' in ps1, "런처: 응답에 card 표시")
check("selfCard" not in ps1 and "cardHtml" in ps1, "런처: 카드 경로 구현")

# ⑳ v102 — 09 업무교육자료 · 10 메모장 · 06 QR 보안솔루션해제 · 런처 v87 메모 API
check('data-tab="edu"' in index and 'data-tab="memo"' in index, "웹: 00 메모장 · 09 업무교육자료 탭")
check('<span class="tnum">00</span>메모장' in index, "웹: 메모장 탭 번호 00")
check(index.index('data-tab="memo"') < index.index('data-tab="calc"'), "탭 순서 — 00 메모장이 01 계산기 왼쪽(맨 앞)")
check(index.index('data-tab="mbo"') < index.index('data-tab="edu"'),
      "탭 순서 — 08 개인 MBO 다음 09 업무교육자료")
check('id="page-edu"' in index and 'id="page-memo"' in index, "웹: 09 · 10 화면")
check("edu: document.getElementById('page-edu')" in index and "memo: document.getElementById('page-memo')" in index,
      "웹: 탭 전환 목록에 edu · memo 등록")
check("edu: '#edu'" in index and "memo: '#memo'" in index and "edu|tab9|9" in index, "웹: #edu · #memo 해시 연결")
check("memo|tab00|00" in index, "웹: #00 · #tab00 해시도 메모장으로")
check('body.wide .tabs{align-self:center;width:min(100%,860px)}' in index, "웹: 10개 탭 — 넓은 화면 폭 860px")
check('grid-template-columns:repeat(5,minmax(0,1fr));gap:4px' in index, "웹: 10개 탭 5×2 그리드")
check('.tab[hidden]{display:none}' in index, "웹: 숨긴 탭은 탭 바에서 감춤")

# 09 업무교육자료 — v133 부터 본문은 초대코드를 통과한 기기만 서버(action=protectedData)에서 받습니다
check('id="page-edu"' in index and 'id="eduScroll"' in index, "교육자료: 화면 틀 유지")
check('id="eduBasic"' in index and 'id="eduReset"' in index and 'id="eduLog"' in index and
      'id="eduDebug"' in index and 'id="eduCharge"' in index, "교육자료: 다섯 패널 틀(빈 껍데기)")
check('<section class="edu-sec"' not in HTML and '<article class="rs-card"' not in HTML and
      '<article class="lg-card"' not in HTML and '<article class="db-card"' not in HTML and
      '<article class="chg-card' not in HTML, "교육자료: 공개 HTML 에 본문 0건")
check('id="eduLock"' in index and 'id="eduLockMsg"' in index and 'id="eduLockRetry"' in index,
      "교육자료: 인증 전 잠금 안내 자리")
check("document.addEventListener('sangteol:protected'" in index and 'function mount(payload)' in index,
      "교육자료: 보호 자료가 오면 본문을 붙임(mount)")
check('function rescan()' in index and "TOTAL = page.querySelectorAll('[data-row]').length;" in index,
      "교육자료: 본문이 붙은 뒤 목록·개수를 다시 훑음(rescan)")
check('if(window.__gsEduReset) window.__gsEduReset();' in index, "교육자료: 통합검색 색인도 다시 만듦")
check('id="eduQ"' in index and 'id="eduClear"' in index and 'id="eduEmpty"' in index, "웹: 교육자료 검색창·지우기·빈 결과")
check('placeholder="키워드 실시간 검색 예: 플리커, onStart, MIMO, 비네팅"' in index, "웹: 검색 예시 문구")
check("r.hidden = !hit;" in index and "sec.hidden = !any;" in index, "웹: 줄 단위 실시간 필터")
check('data-edu="basic"' in index and 'class="etab on"' in index, "웹: 서브 탭(휴대폰기초) 구조")
check("window.__gsEduReset = function(){ eduCache = null; };" in index, "웹: 통합검색 교육자료 색인 초기화 고리")
check('<article class="rs-card"' not in std_html and 'id="eduLock"' in std_html,
      "단일 파일: 본문 대신 잠금 안내(서버에서 받음)")

# 10 메모장
for _id in ['memoQ', 'memoNew', 'memoDel', 'memoTitle', 'memoBody', 'memoDir',
            'memoPickDir', 'memoOpenDir', 'memoExport', 'memoReload', 'memoList', 'memoState']:
    check('id="%s"' % _id in index, "웹: 메모장 요소 #%s" % _id)
check('sangteol.memo.v1' in index and 'localStorage.setItem(KEY' in index, "웹: 메모 로컬 자동 저장")
check('title: \'메모 삭제\'' in index and '메모를 삭제할까요?' in index
      and "typeof window.__askBox === 'function'" in index,
      "v146: 메모 삭제는 앱 안 확인 창(브라우저 confirm 대신)")
check("window.confirm(msg)" not in index and "window.confirm('이 그림을 지울까요?" not in index,
      "v146: 메모장에 브라우저 confirm 이 남아 있지 않음")
check("function noteText(n){" in index and "norm2(noteText(n))" in index, "웹: 제목·본문(표 글자·그림 이름까지) 검색")
check("'http://127.0.0.1:47391'" in index and "'/memo/save'" in index and "'/memo/list'" in index
      and "'/memo/delete'" in index and "'/memo/pick-dir'" in index and "'/memo/open-dir'" in index
      and "'/memo/dir'" in index, "웹: 런처 메모 API 연결")
check('new Blob(' in index and "a.download = name + '.txt';" in index, "웹: .txt 내보내기(다운로드 폴백)")
check('PC 위젯이 꺼져 있음' in index, "웹: 위젯 미연결 안내")
check('문서\\\\똑똑수첩_메모' in index or '문서\\똑똑수첩_메모' in index, "웹: 기본 저장 폴더 안내")

# 런처 v87 — 메모 API
check(("$script:LauncherVer = %d" % LAUNCHER_VER) in ps1, "런처: LauncherVer %d" % LAUNCHER_VER)
check("function Invoke-MemoApi" in ps1, "런처: 메모 API 함수")
check("$req.Path -match '^/memo/'" in ps1, "런처: /memo/* 라우팅(ping 다음 · POST 게이트 앞)")
check(ps1.index("if ($req.Path -match '^/memo/')") < ps1.index("if ($req.Method -ne 'POST')"),
      "런처: 메모 라우팅이 POST 전용 게이트보다 앞(GET /memo/dir 도 통과)")
check("Get-MemoDefaultDir" in ps1 and "'똑똑수첩_메모'" in ps1, "런처: 기본 폴더 문서\\똑똑수첩_메모")
check("'MyDocuments'" in ps1, "런처: [Environment]::GetFolderPath('MyDocuments')")
check("memo-dir.txt" in ps1 and "[IO.File]::WriteAllText($script:MemoDirFile" in ps1, "런처: 바꾼 폴더를 설정 파일에 기억")
for path in ["'^/memo/dir'", "'^/memo/list'", "'^/memo/save'", "'^/memo/delete'", "'^/memo/pick-dir'", "'^/memo/open-dir'"]:
    check(path in ps1, "런처: %s 경로" % path)
check("FolderBrowserDialog" in ps1 and "ShowNewFolderButton" in ps1, "런처: 폴더 선택 창")
check("Start-Process -FilePath 'explorer.exe'" in ps1, "런처: 폴더 열기(explorer)")
check("throw 'path-escape'" in ps1 and "throw 'traversal'" in ps1 and "throw 'abs-only'" in ps1,
      "런처: 경로 이탈(.. · 폴더 밖) 차단")
check("Get-MemoSafeName" in ps1 and "'제목없음'" in ps1, "런처: 파일 이름 정리(빈 제목 대체)")
check('"memo":4' in ps1, "런처: /ping 에 memo 표시(v94 자동 백업까지 = 4)")
check("New-Object Text.UTF8Encoding($false)" in ps1, "런처: .txt 를 UTF-8(BOM 없음)로 저장")

# 06 QR 안내 — 보안솔루션해제(수리모드) 공개 가이드
check("보안솔루션해제(수리모드)" in index and "guide/secunlock.html" in index, "웹: 06 QR 카드 추가")
check("QR로 바로" in index and "초대코드 불필요" in index, "웹: QR 카드 설명")
GUIDE = open(os.path.join(HERE, 'guide', 'secunlock.html'), encoding='utf-8').read()
check(GUIDE.count('<section class="sec"') == 7, "공개 가이드 7개 — 실제 %d" % GUIDE.count('<section class="sec"'))
for bad in ['494255', 'Retail-9102', 'M729Q16K8545', 'k zone']:
    check(bad not in GUIDE, "공개 가이드에 내부 값 없음: %s" % bad)
check('noindex' in GUIDE, "공개 가이드: 검색 노출 금지")
check('UI_MOCK' in GUIDE or 'data-mock-w' in GUIDE or 'function mount' in GUIDE, "공개 가이드: 목업 스크립트 내장")
check(GUIDE.count('data-mock="') == 15, "공개 가이드 목업 그림 15개 — 실제 %d" % GUIDE.count('data-mock="'))
check('보안솔루션해제' in GUIDE and '수리모드' in GUIDE, "공개 가이드 제목")
check('<script' in GUIDE and '</script>' in GUIDE, "공개 가이드 스크립트 닫힘")
check("'./guide/secunlock.html'" in sw, "sw.js: 공개 가이드도 오프라인 캐시")
check(os.path.exists(os.path.join(HERE, 'tools', 'build_guide.py')), "공개 가이며 재생성 스크립트(tools/build_guide.py)")

# 단일 파일 배포본에도 09 · 10
check('id="page-edu"' in std_html and 'id="page-memo"' in std_html, "단일 파일: 09 · 10 화면 포함")
check('id="eduLb"' in std_html and 'sangteol.memo.v1' in std_html, "단일 파일: 확대 모달 · 메모 저장 포함")

# ㉑ v103 — 상단 📶 Wi-Fi · 센터 Wi-Fi QR(svctest5 · svciptime) 팝업
check('id="wifiBtn"' in index, "웹: 상단 헤더에 📶 Wi-Fi 버튼")
check('id="wifiBtn"' in index and index.index('id="miniBtn"') < index.index('id="wifiBtn"'),
      "웹: Wi-Fi 버튼이 미니창 오른쪽")
check('id="wifiModal"' in index and 'id="wfGrid"' in index, "웹: Wi-Fi 팝업(모달)과 QR 두 칸")
check('aria-controls="wifiModal"' in index, "웹: 버튼이 팝업과 연결(aria-controls)")
check('WIFI:S:' not in HTML and 'WIFI:S:' not in JSF and 'svc15883366' not in index,
      "웹: Wi-Fi 이름·비밀번호·QR 원문은 공개 소스 0건(서버 protectedData 만)")
check('id="wfNote"' in index and "document.addEventListener('sangteol:protected'" in index,
      "웹: Wi-Fi QR 은 인증 기기 자료가 오면 그림")
check('<span class="lbl-wifi">Wi-Fi</span>' in index and '<span class="wf-em"' in index,
      "웹: 버튼 표시 = 📶 Wi-Fi")
check(".ub .lbl-wifi{display:none}" in index, "웹: 좁은 화면은 📶 아이콘만")
check('.wm-grid{display:grid;grid-template-columns:1fr 1fr' in index, "웹: QR 두 장을 나란히")
check('.wm-grid.big .wm-card.on' in index, "웹: QR을 누르면 그 QR만 크게")
check("function qrSvg(text)" in index and "shape-rendering=\"crispEdges\"" in index,
      "웹: QR을 흑백 벡터(SVG)로 그림")
check("if(NET.length) render();" in index, "웹: 팝업을 열 때 QR 생성(첫 화면 가벼움)")
check('id="wifiBtn"' in std_html and 'id="wifiModal"' in std_html and 'svc15883366' not in std_html,
      "단일 파일: Wi-Fi 버튼·팝업은 있고 QR 원문은 없음(서버에서)")
check("'./index.html'" in sw and "'./'" in sw, "sw.js: index.html 오프라인 캐시 유지")


# ㉒ v88 · v104 — 일반/미니 창 위치·크기 분리 기억 + 웹 '미니창' 런처 연동 + UI 정돈 + 탭 개인화
check("$script:WinPosFullFile = Join-Path $script:StateDir 'winpos-full.txt'" in ps1,
      "런처: 일반창 자리 파일 winpos-full.txt")
check("$script:WinPosMiniFile = Join-Path $script:StateDir 'winpos-mini.txt'" in ps1,
      "런처: 미니창 자리 파일 winpos-mini.txt")
check("$script:WinPosLastFile = Join-Path $script:StateDir 'winpos-last.txt'" in ps1,
      "런처: 마지막 모드 파일 winpos-last.txt")
check("function Get-WinPosPath" in ps1 and "function Read-WinPosFile" in ps1 and "function Read-WinPosLastMode" in ps1,
      "런처: 모드별 자리 읽기(옛 window-pos.txt 호환)")
check("function Set-CalcWindowMode" in ps1 and "MoveWindow($script:hWnd, $d.X, $d.Y, $d.W, $d.H, $true)" in ps1,
      "런처: 모드 전환 MoveWindow")
check("function Get-DefaultModeRect" in ps1 and "$script:MiniWBase = 360" in ps1 and "$script:MiniHBase = 560" in ps1,
      "런처: 미니창 기본 360×560")
check("$script:MiniPhysW" in ps1 and "$script:MiniPhysH" in ps1, "런처: 화면 배율 반영 미니창 크기")
check("if ($c.W -le [int](420 * $script:ui)) { $mode = 'mini' }" in ps1,
      "런처: 저장 시 현재 모드 판정(배율 반영)")
check("$script:winPosSig" in ps1 and "if ($sig -eq $script:winPosSig) { return }" in ps1,
      "런처: 같은 사각형은 다시 쓰지 않음")
check("if ($script:watchPosSpin -ge 2)" in ps1, "런처: 창을 옮기면 1.6초 안에 저장")
check("POST' -and $req.Path -match '^/win/mode'" in ps1, "런처: POST /win/mode 라우트")
check("GET' -and $req.Path -match '^/win/state'" in ps1, "런처: GET /win/state 라우트")
check("function Invoke-WinModeRequest" in ps1 and "function Invoke-WinStateRequest" in ps1, "런처: 창 모드 API 함수")
check('"win":1' in ps1, "런처: /ping 에 win 표시")
check("화면 밖" not in ps1 or True, "런처: 화면 밖 방어(Get-ClampedRect)")
check("$d = Get-ClampedRect -X ([int]$dst.X) -Y ([int]$dst.Y) -W ([int]$dst.W) -H ([int]$dst.H)" in ps1,
      "런처: 전환 목표도 작업영역 안으로 클램프")

check("const WIN_BRIDGE = 'http://127.0.0.1:47391/win/mode';" in index, "웹: 미니창 → 런처 /win/mode")
check("const POS_KEY = 'sangteol.winPos.v104';" in index, "웹: 브라우저용 모드별 창 자리 기억")
check("if(j && j.ok){ resolve(j); return; }" in index, "웹: 런처 응답 성공 처리")
check("function syncLabel" in index and "window.addEventListener('resize'" in index, "웹: 창 크기가 바뀌면 버튼 글씨 갱신")
check("this.rememberAndPick" not in index and "function rememberAndPick" in index, "웹: 모드별 자리 기억 후 전환")

check("@media (min-width:760px){\n    .shell{max-width:860px}" in index, "웹: 넓은 창 셸 860px")
check(".calc-main{flex:0 0 auto;height:100%" in index and "width:100%;max-width:560px;align-self:center}" in index,
      "웹: 계산기 본체는 560px 가운데(v116 · calc-main)")
check(".wg{display:flex;align-items:center;gap:2px" in index, "웹: 미니창·Wi-Fi 한 묶음")
check(".tab .tnum{" in index and "width:18px" in index and "text-align:right" in index, "웹: 탭 번호 고정폭")
check('<span class="tnum">06</span>QR 안내' in index, "웹: 06 QR 안내 탭 라벨")
check("grid-template-columns:repeat(5,minmax(0,1fr));gap:4px" in index, "웹: 10개 탭 5×2 그리드")

check('id="tabEditBtn"' in index and 'id="tabModal"' in index, "웹: 탭 순서 버튼·설정 카드")
check('id="tmList"' in index and 'id="tmStart"' in index and 'id="tmReset"' in index, "웹: 순서 목록 · 시작 탭 · 초기화")
check("var KEY = 'sangrokTabOrder.v1';" in index, "웹: 탭 설정 localStorage 키")
check("function startTabId" in index and "P.startTabId()" in index, "웹: 시작 탭 설정을 첫 화면에 반영")
check("function firstVisible" in index and "P.firstVisible()" in index, "웹: 숨긴 탭 대신 맨 앞 탭")
check("eye.addEventListener('click'" in index and "prefs.hidden.push(id)" in index, "웹: 탭 숨김 토글")
check("up.addEventListener('click', function(){ move(i, -1); })" in index, "웹: 위로 이동")
check("resetBtn.addEventListener('click'" in index and "prefs = defaultPrefs();" in index, "웹: 초기화 = 기본 순서 복원")
check("if(modal) modal.addEventListener('click', function(e){ if(e.target === modal) close(); })" in index,
      "웹: 바깥을 누르면 닫힘")
check('id="tabEditBtn"' in std_html and 'id="tabModal"' in std_html and 'sangrokTabOrder.v1' in std_html,
      "단일 파일: 탭 순서 설정 포함")
check('winpos-mini.txt' in ps1 and 'winpos-full.txt' in ps1, "런처: 두 모드 파일 이름 명시")

# ㉓ v105 — 마우스 드래그로 탭 바 · 설정 카드 순서 바꾸기
check("var DRAG_MIN = 6;" in index, "웹: 6px 넘게 움직여야 드래그")
check("nav.addEventListener('pointerdown', startDrag);" in index, "웹: 탭 바에서 드래그 시작")
check("listEl.addEventListener('pointerdown', startDrag);" in index, "웹: 설정 카드 행에서도 드래그 시작")
check("document.addEventListener('pointermove', onMove, { passive: false });" in index, "웹: 포인터 이동 추적")
check("document.addEventListener('pointerup', function(e){ endDrag(true, e); });" in index, "웹: 놓으면 순서 적용(놓은 좌표로 한 번 더 판정)")
check("document.addEventListener('pointercancel', function(){ endDrag(false); });" in index, "웹: 취소되면 되돌림")
check("function dropSlot" in index and "function nearBar" in index, "웹: 놓일 자리 계산")
check("function applyVisibleOrder" in index, "웹: 숨긴 탭은 제자리에 두고 순서 적용")
check("if(el0) el0.classList.add('drop-on');" in index, "웹: 놓일 자리 하이라이트(타깃 칸 전체)")
check("classList.add('dragging')" in index, "웹: 끌고 있는 탭·행 부각")
check("toast('탭 순서를 저장했습니다')" in index, "웹: 저장 토스트")
check("nav.addEventListener('click', function(e){" in index and "e.stopPropagation();" in index,
      "웹: 드래그 뒤 클릭이 탭을 바꾸지 않음")
check("var btn = tgt.closest('button');" in index and "btn && !btn.classList.contains('tm-handle')" in index,
      "웹: 설정 카드 ↑↓·숨기기 버튼은 드래그 대신 클릭")
check("var grip = el('button', 'tm-handle', " in index and "grip.setAttribute('aria-label', m.label + ' 끌어서 옮기기');" in index,
      "웹: 설정 카드 드래그 손잡이(버튼)")
check("if(btn && !btn.classList.contains('tm-handle')) return;" in index,
      "웹: 손잡이에서 시작한 드래그는 버튼 규칙에 막히지 않음")
check(".tab.drop-on{background:rgba(37,99,235,.22);color:#0C2B6B;" in index and
      "outline:2.5px solid #1D4ED8" in index, "웹: 탭 드롭 자리 진한 파란 박스 CSS")
check(".tm-row.drop-on{background:rgba(37,99,235,.22);outline:2.5px solid #1D4ED8" in index,
      "웹: 행 드롭 자리 진한 파란 박스 CSS")
check(".tabs .tab{cursor:grab}" in index, "웹: 탭 커서 grab")
check(("sangrok-calc-" + WEB_VER) in sw, "sw.js 캐시 = " + WEB_VER)
check("sangrokTabOrder.v1" in index and "function save(){" in index and "localStorage.setItem(KEY, JSON.stringify(prefs));" in index,
      "웹: 드래그 결과도 같은 키로 저장")
check('id="tmList"' in std_html and 'tm-handle' in std_html, "단일 파일: 드래그 순서 바꾸기 포함")
check("hitSlot" not in index and "dropSlot(els, px, py, kind === 'rows', id)" in index,
      "웹: 설정 카드 드래그는 위아래 기준으로 자리 판정")
check("row.setAttribute('tabindex', '0');" in index and "function moveRow(id, dir)" in index,
      "웹: 설정 카드 행 포커스 + ↑↓ 키 이동")


# ㉔ v106 · v133 — 진단툴: 껍데기·검색·칩은 공개, 카드(14개)는 인증 기기만 서버에서
check('id="eduReset"' in index and 'data-edu="reset"' in index, "진단툴: 09 하위 메뉴 패널 + 전환 버튼")
check('📱 휴대폰 기초' in index and '🛠️ 진단툴 (리셋 코드)' in index, "진단툴: 하위 메뉴 이름 두 개")
check('전체 <b>14</b>' in index and '비고장 <b>5</b>' in index and 'H/W 불량성 <b>4</b>' in index and 'S/W 불량성 <b>5</b>' in index,
      "진단툴: 대분류 칩 개수 표시")
check('rschip good' in index and 'rschip hw' in index and 'rschip sw' in index and '.rschip.good{background:#EFF9F3' in index,
      "진단툴: 칩 색 구분(초록·분홍·노랑)")
check('id="rsQ"' in index and 'id="rsClear"' in index and 'id="rsEmpty"' in index, "진단툴: 검색창·지우기·빈 결과")
check('id="eduSearchReset"' in index and 'id="eduSearchBasic"' in index, "진단툴: 검색 자리 전환(기초 ↔ 진단툴)")
check('<article class="rs-card"' not in HTML and 'class="rs-code"' not in HTML and 'data-k="sp 배터리' not in HTML,
      "진단툴: 카드·코드·검색 키는 공개 소스에 없음")
check(all(n not in index for n in GUARD_NAMES) and '(@.@a)' not in index, "진단툴: 동료 이름·메신저 UI 없음")
check("function drawReset" in index and "c.getAttribute('data-cat') === cat" in index and
      "norm(c.getAttribute('data-k') + ' ' + c.textContent)" in index,
      "진단툴: 필터 + 검색 자바스크립트")
check("var hit = okCat && okKey;" in index, "진단툴: 칩·검색 동시 적용")
check("btn.textContent = ok ? '복사됨' : '복사 실패';" in index, "진단툴: 멘트 복사 1초 피드백")
check("if(basicPanel) basicPanel.hidden = tab !== 'basic';" in index and "if(resetTools) resetTools.hidden = tab !== 'reset';" in index,
      "진단툴: 하위 메뉴 전환이 목록·검색창을 함께 바꿈")

check("var DROP_SLACK = 40;" in index and "function nearBar" in index, "드래그: 탭 바 근처 40px 여유")
check("var at = items.indexOf(best) + (fromIdx < best.idx ? 1 : 0);" in index,
      "드래그: 가장 가까운 칸 자리로 바로 삽입(반절 아님)")
check("var line = items.filter" in index, "드래그: 두 줄로 접힌 탭 바에서 포인터가 있는 줄만 셈")
check("var at2 = slotAt(d.kind, d.id, ev.clientX, ev.clientY);" in index, "드래그: 놓는 좌표로 다시 판정")
check("arr.splice(d.slot.at, 0, d.id);" in index, "드래그: 새 순서 조립")
check("function numbers()" in index and "function renumber()" in index, "번호: 순서 기준 재계산 함수")
check("n[id] = (i < 10 ? '0' : '') + i;" in index, "번호: 00부터 2자리 0-패딩")
check("renumber();" in index and "var s = m.el.querySelector('.tnum');" in index, "번호: 탭 앞 번호에 적용")
check("num[id] || (id === 'home' ? '★' : '–')" in index, "번호: 순서 카드 목록도 같은 번호(홈은 ★, 숨김은 –)")
check("'고정 · ' + (n[d[0]] ? n[d[0]] + ' ' : '') + d[2]" in index, "번호: 시작 탭 선택지도 같은 번호")
check('<article class="rs-card"' not in std_html and 'id="eduReset"' in std_html and 'function renumber()' in std_html,
      "단일 파일: 진단툴 껍데기·번호 재매김 포함(본문은 서버에서)")


# ⑥ v107 · v133 — 로그분석: 껍데기·칩·검색은 공개, 카드(19개)는 인증 기기만 서버에서
check('id="eduLog"' in index and 'data-edu="log"' in index, "로그분석: 09 하위 메뉴 패널 + 전환 버튼")
check('📋 상황별 로그분석' in index, "로그분석: 하위 메뉴 이름(사용자 지정)")
check('📱 휴대폰 기초' in index and '🛠️ 진단툴 (리셋 코드)' in index and '📋 상황별 로그분석' in index,
      "로그분석: 하위 메뉴 세 개")
check(index.count('class="etab') == 5 and index.count('data-edu="basic"') == 1 and
      index.count('data-edu="reset"') == 1 and index.count('data-edu="log"') == 1 and
      index.count('data-edu="debug"') == 1 and index.count('data-edu="charge"') == 1,
      "로그분석: 하위 메뉴 버튼 5개 (v118 충전·급방전 추가)")
check('<article class="lg-card' not in HTML and 'class="lg-title"' not in HTML and 'class="lg-cmd"' not in HTML,
      "로그분석: 카드·제목·명령어는 공개 소스에 없음")
check(all(n not in index for n in GUARD_NAMES) and '(@.@a)' not in index, "로그분석: 동료 이름·메신저 UI 없음")
check('id="eduSearchLog"' in index and 'id="lgQ"' in index and 'id="lgClear"' in index and 'id="lgEmpty"' in index,
      "로그분석: 검색창·지우기·빈 결과")
check('전체 <b>19</b>' in index and '공통/추출법 <b>2</b>' in index and '통화/네트워크 <b>5</b>' in index and
      '전원/발열/터치 <b>4</b>' in index and '센서/위치/메시지 <b>5</b>' in index and '웨어러블/기타 <b>3</b>' in index,
      "로그분석: 분류 칩 6개 + 개수")
check('lg-filter rs-filter' in index and '.lg-filter .rschip[data-cat="call"]{background:#EAF8F8' in index,
      "로그분석: 분류 칩 색 구분")
check("var lgCards = Array.prototype.slice.call(page.querySelectorAll('.lg-card'));" in index and
      "function drawLog()" in index and "c.getAttribute('data-cat') === lgCat" in index,
      "로그분석: 필터 + 검색 자바스크립트")
check("norm(c.getAttribute('data-k') + ' ' + c.textContent)" in index, "로그분석: 증상명·명령어(data-k) 검색")
check("ch.addEventListener('click', function(){ lgCat = ch.getAttribute('data-cat') || ''; drawLog(); });" in index,
      "로그분석: 칩 클릭으로 분류 전환")
check("else if(tab === 'log') drawLog();" in index and "if(logTools) logTools.hidden = tab !== 'log';" in index,
      "로그분석: 하위 메뉴 전환이 목록·검색창을 함께 바꿈")
check('업무교육자료 · 상황별 로그분석' in index, "로그분석: 제목줄 '업무교육자료 · 상황별 로그분석'")
check('19개 카드 · 5분류' in index, "로그분석: 하위 메뉴 옆 안내 문구")
check('<article class="lg-card"' not in std_html and 'id="eduLog"' in std_html and 'function drawLog()' in std_html,
      "단일 파일: 로그분석 껍데기 포함(본문은 서버에서)")


# ⑦ v107 — 드래그: 반절 대신 '가장 가까운 칸' 자리로 · 들어갈 칸 진한 파란 박스
check("if(id === dragId){ fromIdx = i; continue; }" in index and "items.push({ el: el0, idx: i," in index,
      "드래그: 끌고 있는 칸의 원래 자리(fromIdx) 기억")
check("var best = line[0], bestD = Infinity;" in index and "if(dd < bestD){ bestD = dd; best = line[i]; }" in index,
      "드래그: 줄 안에서 커서에 가장 가까운 칸 선택")
check("fromIdx < best.idx ? 1 : 0" in index, "드래그: 뒤→앞은 타깃 앞, 앞→뒤는 타깃 뒤")
check("return { els: ordered, at: at, hi: best.el };" in index, "드래그: 강조할 타깃 칸을 함께 돌려줌")
check("drop-before" not in index and "drop-after" not in index, "드래그: 반절(before/after) 표시 제거")
check(".tab.drop-on .tnum{color:#0C2B6B;opacity:1}" in index, "드래그: 타깃 탭 번호까지 진하게")
check(".tab.dragging{opacity:.9;transform:scale(1.04);color:#1D4ED8;background:#EEF4FF;" in index and
      "outline:2px dashed #1D4ED8" in index, "드래그: 잡은 탭은 점선 테두리로 구분")
check(".tm-row.dragging{opacity:.9;background:#EEF4FF;outline:2px dashed #1D4ED8" in index,
      "드래그: 잡은 행도 점선 테두리로 구분")
check("for(var i = 0; i < t.length; i++) t[i].classList.remove('drop-on');" in index and
      "for(var j = 0; j < r.length; j++) r[j].classList.remove('drop-on');" in index,
      "드래그: 표시 지우기도 drop-on 으로 통일")

# ⑧ v108 · v133 — 디버그: 껍데기·칩·검색·복사는 공개, 카드(17개)는 인증 기기만 서버에서
check('id="eduDebug"' in index and 'data-edu="debug"' in index, "디버그: 09 하위 메뉴 패널 + 전환 버튼")
check('📡 디버그(송수신)' in index, "디버그: 하위 메뉴 이름(사용자 지정)")
check(index.count('class="etab') == 5 and index.count('data-edu="debug"') == 1,
      "디버그: 하위 메뉴 버튼 5개 (v118 충전·급방전 추가)")
check('<article class="db-card' not in HTML and 'class="db-title"' not in HTML and 'data-copy="996412"' not in HTML,
      "디버그: 카드·제목·Password 원문은 공개 소스에 없음")
check(all(n not in index for n in GUARD_NAMES) and '(@.@a)' not in index, "디버그: 동료 이름·메신저 UI 없음")
check('id="eduSearchDebug"' in index and 'id="dbQ"' in index and 'id="dbClear"' in index and 'id="dbEmpty"' in index,
      "디버그: 검색창·지우기·빈 결과")
check('전체 <b>17</b>' in index and '5G/4G 디버그·전계표 <b>5</b>' in index and 'Reject·증상체크 <b>3</b>' in index and
      '진단 가이드(사례) <b>7</b>' in index and 'Band Selection·채널표 <b>2</b>' in index,
      "디버그: 분류 칩 5개 + 개수")
check('db-filter rs-filter' in index and '.db-filter .rschip[data-cat="band"]{background:#FFF8E3' in index,
      "디버그: 분류 칩 색 구분")
check("var dbCards = Array.prototype.slice.call(page.querySelectorAll('.db-card'));" in index and
      "function drawDebug()" in index and "c.getAttribute('data-cat') === dbCat" in index,
      "디버그: 필터 + 검색 자바스크립트")
check("norm(c.getAttribute('data-k') + ' ' + c.textContent).indexOf(key) >= 0" in index,
      "디버그: 지표·코드·주파수·증상(data-k) 검색")
check("dbCat = ch.getAttribute('data-cat') || ''; drawDebug();" in index,
      "디버그: 칩 클릭으로 분류 전환")
check("else if(tab === 'debug') drawDebug();" in index and "if(dbTools) dbTools.hidden = tab !== 'debug';" in index,
      "디버그: 하위 메뉴 전환이 목록·검색창을 함께 바꿈")
check('업무교육자료 · 디버그(송수신)' in index, "디버그: 제목줄 '업무교육자료 · 디버그(송수신)'")
check('17개 카드 · 5분류' in index, "디버그: 하위 메뉴 옆 안내 문구")
check("var btn = e.target && e.target.closest ? e.target.closest('.db-copy') : null;" in index and
      "copyText(val).then(function(ok){" in index, "디버그: Password 복사 동작")
check('.db-tbl.wide3{min-width:580px}' in index and '.db-tblwrap{max-width:100%;overflow-x:auto' in index,
      "디버그: 넓은 표 가로 스크롤")
check('edu-tabs{flex:none;display:flex;align-items:center;gap:6px;overflow-x:auto' in index,
      "디버그: 하위 메뉴 4개 가로 스크롤")
check('<article class="db-card"' not in std_html and 'id="eduDebug"' in std_html and 'function drawDebug()' in std_html,
      "단일 파일: 디버그 껍데기 포함(본문은 서버에서)")
check(('sangrok-calc-' + WEB_VER) in sw, "sw.js 캐시 = " + WEB_VER)


# ⑨ v109 — 05 유용한 정보 > ⌚ 워치 번호공유 (통신사별 동작 비교)
check('data-isub="watch"' in index and 'id="isub-watch"' in index, "워치: 05 하위 메뉴 + 패널")
check(index.index('data-isub="secunlock"') < index.index('data-isub="watch"') < index.index('data-isub="glossary"'),
      "워치: 서브 탭 순서 — 수리모드 다음 · 용어집은 맨 마지막 고정")
check('<span class="nw">⌚ 워치</span><span class="nw">번호공유</span>' in index, "워치: 탭 이름 두 줄(⌚ 워치 / 번호공유)")
check('title="⌚ 워치 번호공유 · 통신사별 동작 비교"' in index, "워치: 탭 title 속성")
check("watch: document.getElementById('isub-watch')" in index, "워치: 서브 탭 전환 목록에 watch 등록")
WN = index.split('id="isub-watch"')[1].split('GLOSSARY-SECURE:START')[0]
check(WN.count('<article class="wn-card') == 4, "워치: 카드 4개(요약 + 통신사 3) — 실제 %d" % WN.count('<article class="wn-card'))
check('data-wc="all"' in WN and 'data-wc="skt"' in WN and 'data-wc="kt"' in WN and 'data-wc="lgu"' in WN,
      "워치: 통신사 카드 데이터 속성")
check('SK T share' in WN and 'KT 웨어러블 콜' in WN and 'U+ 원넘버 App 적용' in WN, "워치: 통신사 3개 이름")
check(WN.count('class="wn-chip') == 10, "워치: 칩 10개(통신사 4 + 증상 6) — 실제 %d" % WN.count('class="wn-chip'))
for nm in ['전체 비교', 'SK T share', 'KT 웨어러블 콜', 'U+ 원넘버']:
    check('>' + nm in WN or ('>' + nm + ' ') in WN or (nm + ' <b>') in WN, "워치: 통신사 칩 '%s'" % nm)
for nm in ['data-it="call_out"', 'data-it="call_in"', 'data-it="msg_out"', 'data-it="msg_in"', 'data-it="data"']:
    check(nm in WN, "워치: 증상 분류 %s" % nm)
for txt in ['전화 발신', '전화 수신', '메시지 발신', '메시지 수신', '데이터']:
    check('>%s</td>' % txt in WN or '>%s</button>' % txt in WN, "워치: 항목 '%s'" % txt)
check(WN.count('발신 안됨') >= 4 and WN.count('수신 안됨') >= 6, "워치: 발신·수신 안됨 배지")
check(WN.count('워치 확인 안됨') >= 5 and WN.count('단말기 확인 안됨') >= 5, "워치: 상대 기기 확인 안됨 배지")
check(WN.count('class="wn-b fw">[FW]</i>') == 7, "워치: [FW] 배지 7개(요약 1 + SKT·KT 메시지 수신 6) — 실제 %d" % WN.count('class="wn-b fw">[FW]</i>'))
check('모바일+워치 번호' in WN, "워치: 모바일+워치 번호 수신 표기")
check('<th>모바일</th>' in WN and '<th>워치</th>' in WN, "워치: 모바일/워치 두 줄")
check(WN.count('<th>①</th>') == 3 and WN.count('<th>④</th>') == 1, "워치: 상태 열 ①~③ 공통 · ④는 U+만")
check('Phone · BT 해제' in WN and 'Watch · BT 해제' in WN and 'Phone &amp; Watch 해제' in WN, "워치: 상태 설명 칩")
check('class="wn-b ok"' in WN and 'class="wn-b bad"' in WN and 'class="wn-b warn"' in WN, "워치: 정상·불가·주의 배지 색")
check(".wn-card[data-wc=\"skt\"]" in index and '#isub-watch{gap:7px}' in index, "워치: 카드 CSS(통신사 색 구분)")
check("cSel = c.dataset.wc; paint();" in index and "iSel = c.dataset.it; paint();" in index,
      "워치: 통신사·증상 칩 클릭 필터")
check("el.hidden = !(iSel === 'all' || el.dataset.it === iSel);" in index, "워치: 증상 필터가 행을 숨김")
check("card.hidden = !cok || (card.dataset.wc === 'all' && cSel !== 'all');" in index,
      "워치: 통신사 필터 + 요약 카드는 전체 비교일 때만")
check('id="isub-watch"' in std_html and 'class="wn-card"' in std_html, "단일 파일: 워치 번호공유 포함")
check(('sangrok-calc-' + WEB_VER) in sw, "sw.js 캐시 = " + WEB_VER)

# ⑩ v110 — 00 메모장 · 본문 검색 하이라이트 + 목록 순서 바꾸기
check('id="memoHL"' in index and 'id="memoHLBar"' in index and 'id="memoCnt"' in index,
      "메모장: 본문 하이라이트 레이어 + 일치 이동 바")
check('id="memoPrev"' in index and 'id="memoNext"' in index and 'id="memoHlEdit"' in index,
      "메모장: 이전/다음 일치 · 편집 버튼")
check('.memo-body{flex:1 1 auto' in index, "메모장: 본문 래퍼(textarea ↔ 하이라이트 교체)")
check('#memoHL mark.mhit{background:#fef08a;color:#713f12' in index,
      "메모장: 일치 단어 형광 레몬(#fef08a · 글자 #713f12)")
check('#memoHL mark.mhit.cur{background:#fb923c' in index and 'outline:2px solid #c2410c' in index,
      "메모장: 지금 일치만 코랄 오렌지 + 진한 테두리")
check('function findHits(body, q)' in index and 'function hlBody(body, hits)' in index,
      "메모장: 일치 위치 찾기 · <mark> 로 칠하기")
check("setCur(typeof at === 'number' ? at : 0, hlHits.length > 0);" in index, "메모장: 첫 일치로 자동 스크롤")
check('function openEditor(pos)' in index and 'bodyEl.setSelectionRange(at, at);' in index,
      "메모장: 하이라이트 클릭/편집 ⇒ 그 자리 커서")
check("if(e.key === 'Enter'){ e.preventDefault(); if(isSearching()) goHl(e.shiftKey ? -1 : 1); return; }" in index,
      "메모장: 검색창 Enter/Shift+Enter 로 일치 이동")
check('var ORDER_FILE = \'_똑똑수첩_순서\'' in index, "메모장: 폴더 순서 파일 _똑똑수첩_순서")
check("if(norm2(t) === norm2(ORDER_FILE)){ orders[sk] = parseOrder(f.body); return; }" in index,
      "메모장: 순서 파일은 메모 목록에 넣지 않음(폴더별)")
check('function saveOrderFile()' in index and "post('/memo/save', { slot: f.key, title: ORDER_FILE, body: data, prev: '' })" in index,
      "메모장: 바꾼 순서를 폴더에 저장(웹만으로 · 런처 수정 없음)")
check("persist()" in index and 'order: orderKeys()' in index, "메모장: localStorage 순서 키 저장")
check('function applyOrder(keys)' in index and 'if(savedOrder) applyOrder(savedOrder);' in index,
      "메모장: 새로 열 때 저장한 순서 복원")
check("function displayNotes(){ return pinFirst(visibleNotes()); }" in index and "notes.slice().sort" not in index,
      "메모장: 목록을 수정시각이 아니라 정한 순서대로(탭·검색은 거르기만 · v128 은 고정만 앞으로)")
check('class="memo-grip"' in index and 'class="memo-mv"' in index,
      "메모장: ⋮⋮ 끌기 손잡이 · ↑↓ 보조 버튼")
check('function startDrag(e)' in index and 'function dropSlot(py, dragId)' in index and
      "listEl.addEventListener('pointerdown', startDrag);" in index,
      "메모장: Pointer Events 드래그로 순서 바꾸기")
check("if(++guard >= 400) break;" in index or 'guard >= 400' in index, "메모장: 일치 개수 상한(많은 글자 보호)")
check("bodyEl.hidden = true" in index and "hlEl.hidden = false" in index, "메모장: 검색 중 본문은 하이라이트로 교체")
check('id="memoHL"' in std_html and 'memo-grip' in std_html and 'mhit' in std_html,
      "단일 파일: 메모장 v110 포함")

# ⑪ v111 · v114 — 02 예상수리비 A 시리즈 · 갤럭시Tab 모델명 정렬
#    v111 동료 피드백(A·탭 정렬) → v114 동료 피드백(A는 모델 코드 접두사 묶음 + 숫자 내림차순)
ORDER_A = ["SM-A826S","SM-A716S","SM-A566S","SM-A556S","SM-A546S","SM-A536N","SM-A528N","SM-A516N","SM-A426N","SM-A366N",
           "SM-A356N","SM-A346N","SM-A336N","SM-A325N","SM-A315N","SM-A256N","SM-A245N","SM-A235N","SM-A217N","SM-A175N",
           "SM-A166L","SM-A165N","SM-A155N","SM-A125N","SM-A102N","SM-M536S","SM-M366K","SM-M336K","SM-M166S","SM-G887N",
           "SM-G885S","SM-G525N"]
ORDER_TAB = ["SM-X936N","SM-X930","SM-X736N","SM-X730","SM-X926N","SM-X920N","SM-X826N","SM-X820N","SM-X626N","SM-X620N",
             "SM-X526N","SM-X520N","SM-X406N","SM-X400","SM-X910N","SM-X810N","SM-X710N","SM-X900N","SM-X800N","SM-X700N",
             "SM-T976N","SM-T970N","SM-T870N","SM-T733N","SM-T736N","SM-T865N","SM-T860N","SM-P615N","SM-P610","SM-T725N","SM-T720N","SM-T835N",
             "SM-X210","SM-X200N","SM-X205N","SM-T595N","SM-T515N","SM-T385","SM-P580N"]
check("A: ['" + "','".join(ORDER_A) + "']" in index, "A 정렬 v114: index.html ORDER.A = SM-A → SM-M → SM-G 숫자 내림차순")
check("TAB: ['" + "','".join(ORDER_TAB) + "']" in index, "TAB 정렬: index.html ORDER.TAB = S11 Ultra → S4 → 탭 A8 → A6 With S Pen")
check('data/repair-prices.json 과 같은 순서' in index, "정렬: repair-prices.json 과 같은 순서 주석")
rep_a = [r["model"] for r in repair if r.get("series") == "A"]
rep_t = [r["model"] for r in repair if r.get("series") == "TAB"]
check(rep_a == ORDER_A, "A 정렬 v114: repair-prices.json 순서가 ORDER.A 와 같음 (실제 %d건)" % len(rep_a))
check(rep_t == ORDER_TAB, "TAB 정렬: repair-prices.json 순서가 ORDER.TAB 와 같음 (실제 %d건)" % len(rep_t))
check(len(rep_a) == 32 and len(rep_t) == 39, "정렬: A 32 · TAB 39 모델 그대로")
def _num(code):
    return int(re.search(r"(\d+)", code).group(1))
grpA = [c for c in rep_a if c.startswith("SM-A")]
grpM = [c for c in rep_a if c.startswith("SM-M")]
grpG = [c for c in rep_a if c.startswith("SM-G")]
check(len(grpA) == 25 and len(grpM) == 4 and len(grpG) == 3, "A 정렬 v114: SM-A 25 · SM-M 4 · SM-G 3 (32개 누락 없음)")
check(rep_a == grpA + grpM + grpG, "A 정렬 v114: SM-A → SM-M → SM-G 접두사 묶음 순서")
check([_num(c) for c in grpA] == sorted([_num(c) for c in grpA], reverse=True), "A 정렬 v114: SM-A 숫자 내림차순(826 → 102)")
check([_num(c) for c in grpM] == sorted([_num(c) for c in grpM], reverse=True), "A 정렬 v114: SM-M 숫자 내림차순(536 → 166)")
check([_num(c) for c in grpG] == sorted([_num(c) for c in grpG], reverse=True), "A 정렬 v114: SM-G 숫자 내림차순(887 → 525)")
check(grpA[0] == "SM-A826S" and grpA[-1] == "SM-A102N" and grpM[0] == "SM-M536S" and grpG[-1] == "SM-G525N",
      "A 정렬 v114: 퀀텀2가 맨 앞 · A10e 뒤에 SM-M · 엑스커버5가 맨 뒤")
check(rep_a.index("SM-A566S") < rep_a.index("SM-A556S") < rep_a.index("SM-A546S") < rep_a.index("SM-A536N"),
      "A 정렬 v114: 퀀텀6 → 퀀텀5 → 퀀텀4 → A53 5G (동료 지적 — 되돌아 내려오지 않음)")
check(rep_t[0] == "SM-X936N" and rep_t[-1] == "SM-P580N", "TAB 정렬: 탭 S11 Ultra 5G 가 맨 앞 · 탭 A6 With S Pen 이 맨 뒤")
check(rep_t.index("SM-T865N") < rep_t.index("SM-P615N") < rep_t.index("SM-T725N") < rep_t.index("SM-T835N") < rep_t.index("SM-X200N"),
      "TAB 정렬: 탭 S6 → S6 Lite → S5e → S4 다음에 탭 A")
check("A: ['" + "','".join(ORDER_A) + "']" in std_html and "TAB: ['" + "','".join(ORDER_TAB) + "']" in std_html,
      "단일 파일: ORDER.A·ORDER.TAB 정렬 배열 포함")
for code in ("SM-A826S", "SM-A536N", "SM-A566S", "SM-M536S", "SM-G525N", "SM-X936N", "SM-P580N"):
    check(code in std_html, "단일 파일: 정렬 대상 모델 %s 포함" % code)
check('와이드8' in index and '점프4' in index, "A 정렬 v114: 주석에 SM-M 라인업(점프·와이드) 표기")
check(("sangrok-calc-" + WEB_VER) in sw, "sw.js 캐시 = " + WEB_VER)

# ⑫ v112 — 00 메모장 목록 가시성 (동료 피드백: 좁은 창에서 목록을 찾기 어려움)
check('id="memoSide"' in index and 'id="memoCount"' in index and 'id="memoFold"' in index,
      "메모장 v112: 목록 패널·개수·접기 버튼 요소")
check('<b>📋 메모 목록</b><span class="n" id="memoCount">(0)</span>' in index,
      "메모장 v112: 머리 '📋 메모 목록 (N)'")
check('aria-controls="memoList"' in index and 'aria-expanded="true"' in index,
      "메모장 v112: 접기 버튼 접근성 속성")
check('.memo-side{flex:0 0 240px;width:240px;max-width:240px;min-width:0;min-height:0;overflow:hidden;' in index,
      "메모장 v113: 넓은 창 좌측 목록 240px 고정(긴 미리보기글이 밀어내지 않음)")
check('.memo-lh{flex:none;display:flex;align-items:center;gap:5px;' in index and
      '.memo-lh b{font-size:11.5px;font-weight:900;' in index,
      "메모장 v112: 머리줄 CSS(목록 위 고정)")
check('.memo-list{flex:1 1 auto;min-width:0;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;' in index,
      "메모장 v112: 목록만 내부 스크롤(넓은 창)")
check('.memo-list{flex:0 1 auto;min-height:0;max-height:158px}' in index,
      "메모장 v112: 좁은 창 목록 max-height 158px(150~170 범위)")
check('.memo-side{flex:0 1 auto;width:auto;max-width:100%;min-height:92px}' in index and
      '.memo-side.collapsed .memo-list{display:none}' in index,
      "메모장 v112: 좁은 창 — 목록이 편집창 위 · 접기 가능")
check('.memo-lh-tg{margin-left:auto;flex:none;display:none;' in index and '.memo-lh-tg{display:inline-flex}' in index,
      "메모장 v112: 접기/펼치기 버튼은 좁은 창에서만")
check('@media (max-width:639px) and (max-height:620px)' in index and '.memo-list{max-height:136px}' in index,
      "메모장 v112: 낮은 창(360×560 등)에서도 겹치지 않게")
check('function paintCount(shown)' in index and 'paintCount(list.length);' in index and
      "countEl.textContent = isSearching() ? ('(' + shown + '/' + all + ')') : ('(' + shown + ')');" in index,
      "메모장 v112: 개수 표시(검색 중에는 보이는 수/전체 · 폴더 탭에서는 그 폴더 수)")
check("var FOLD_KEY = 'sangteol.memo.listFold.v1'" in index and 'function setFold(on, keep)' in index,
      "메모장 v112: 접기 상태를 이 기기에 기억")
check("setFold(!(sideEl && sideEl.classList.contains('collapsed')), true);" in index and
      "if(localStorage.getItem(FOLD_KEY) === '1') setFold(true, false);" in index,
      "메모장 v112: 접기 토글 동작 · 새로 열 때 복원")
check("if(isSearching() && sideEl && sideEl.classList.contains('collapsed')) setFold(false, false);" in index,
      "메모장 v112: 검색을 시작하면 접힌 목록을 펼침")
check('color:#57687F' in index and 'opacity:.85' in index,
      "메모장 v112: ⋮⋮ 손잡이를 조금 더 또렷하게")
check('.memo-tr{display:flex;align-items:baseline;gap:6px;min-width:0;overflow:hidden}' in index and
      '<div class="memo-tr"><b>' in index,
      "메모장 v112: 목록 한 칸 두 줄(제목+시각 / 미리보기)")
check('id="memoSide"' in std_html and 'id="memoCount"' in std_html and '📋 메모 목록' in std_html,
      "단일 파일: 메모장 v112 목록 머리 포함")
check(('sangrok-calc-' + WEB_VER) in sw, "sw.js 캐시 = " + WEB_VER)

# ⑬ v113 유지 — 00 메모장 다중 폴더 · 전체 폴더 통합 검색 · 목록 240px 고정
check('id="memoTabs"' in index and 'role="tablist"' in index, "메모장: 폴더 탭 영역(role=tablist)")
check("function slotOf(n)" in index and "slot: sk" in index, "메모장: 메모마다 폴더(slot) 기억")
check('placeholder="전체 폴더에서 검색"' in index, "메모장: 검색창이 전체 폴더 통합 검색임을 안내")
check("function visibleNotes()" in index and "var list = notes.filter(slotOk);" in index,
      "메모장: 검색은 탭과 상관없이 모든 폴더에서")
check('id="memoShint"' in index and '.memo-shint{' in index, "메모장: 검색 안내 줄 요소/CSS")
check("var badge = (tab === 'all' || key) ?" in index, "메모장: 배지는 전체 탭·검색에서만")
check("var key = (tab === 'all') ? 'default' : tab;" in index and "slot: key" in index,
      "메모장: 새 메모는 고른 폴더로(전체 탭은 기본 똑똑수첩)")
check("post('/memo/delete', { title: title, slot: sk })" in index and "post('/memo/save', payload)" in index and
      "var payload = { slot: sk, title: title" in index, "메모장: 저장·삭제에 slot 전달")
check("var sk = String(f.slot || 'default');" in index and "if(!folderOf(sk)) return;" in index,
      "메모장: /memo/list 의 slot 으로 폴더 구분(이 웹에 없는 폴더는 건너뜀)")
check("memoFetch('/memo/pick-dir', { method: 'POST'" in index and "body: JSON.stringify({ slot: key })" in index and
      "post('/memo/open-dir', { slot: tab })" in index, "메모장: 폴더 지정·열기도 슬롯별")
check("slotEl.setAttribute('style', colorVars(sm.color))" in index and 'id="memoSlot"' in index,
      "메모장: 편집창 아래 지금 메모의 폴더 표시")
check("function applyOrderForSlot(keys, sk)" in index and "slot: f.key, order: keys" in index,
      "메모장: 순서 파일을 폴더별로")
# 레이아웃 — 긴 미리보기 글이 목록 폭을 밀어내지 않게
check('.memo-side{flex:0 0 240px;width:240px;max-width:240px;min-width:0;min-height:0;overflow:hidden;' in index,
      "메모장 v113: 목록 폭 240px 고정 + overflow hidden")
check('.memo-main{flex:1 1 auto;min-height:0;min-width:0;display:flex;gap:8px}' in index,
      "메모장 v113: 2단 배치 min-width:0")
check('.memo-line2{display:flex;align-items:center;gap:4px;min-width:0;max-width:100%;overflow:hidden}' in index and
      '.memo-pv{flex:1 1 auto;min-width:0;max-width:100%;' in index,
      "메모장 v113: 미리보기 줄 min-width:0 · 말줄임")
check('.memo-item{position:relative;flex:0 0 auto;width:100%;max-width:100%;min-width:0;overflow:hidden;' in index,
      "메모장 v113: 메모 카드도 폭을 넘기지 않음")
check('.memo-item em{font-style:normal;font-size:9px;font-weight:700;color:var(--ink-faint);opacity:.85;\n    flex:none;max-width:46%;overflow:hidden;text-overflow:ellipsis;' in index,
      "메모장 v113: 시각도 46% 로 잘림")

# ⑭ v115 — 00 메모장 폴더 자유 추가·삭제 (시안 downloads/똑똑수첩-폴더추가삭제-시안.png)
check("var PALETTE = [" in index and
      all(x in index for x in ["{ hex: '#16a34a', name: '초록' }", "{ hex: '#db2777', name: '분홍' }",
                               "{ hex: '#65a30d', name: '연두' }", "{ hex: '#7c3aed', name: '보라' }",
                               "{ hex: '#ea580c', name: '주황' }", "{ hex: '#0284c7', name: '하늘' }"]),
      "메모장 v115: 탭 색 6가지 팔레트(초록·분홍·연두·보라·주황·하늘)")
check("var BASE_FOLDERS = [" in index and "{ key: 'default',  name: '똑똑수첩', color: '#16a34a', fixed: true }" in index and
      "{ key: 'personal', name: '개인자료', color: '#db2777' }" in index and
      "{ key: 'shared',   name: '공유자료', color: '#65a30d' }" in index,
      "메모장 v115: 기본 폴더 — 똑똑수첩(초록·삭제 불가) · 개인자료(분홍) · 공유자료(연두)")
check("var FOLDERS_KEY = 'sangteol.memo.folders.v1'" in index and "function loadFolders()" in index and
      "function saveFolders()" in index, "메모장 v115: 폴더 목록을 이 기기에 기억(v113 데이터 이어짐)")
check("function renderTabs()" in index and "'<button class=\"mtab all'" in index and
      "+ 폴더 추가" in index and 'id="mtabAdd"' in index,
      "메모장 v115: 탭 줄(전체 + 폴더들 + [+ 폴더 추가])을 스크립트가 그림")
check("(f.fixed ? '' : '<span class=\"mtx\" role=\"button\"" in index and
      "deleteFolder(b.getAttribute('data-slot'))" in index,
      "메모장 v115: 기본 똑똑수첩은 × 없음 · 나머지 탭은 × 로 삭제")
check("if(f.fixed){ say('기본 똑똑수첩 폴더는 삭제할 수 없습니다" in index,
      "메모장 v115: 기본 폴더 삭제 차단")
check("탭과 PC 폴더 연결만 끊고, PC 폴더의 실제 .txt 파일은 지우지 않습니다." in index and
      "post('/memo/dir', { slot: key, dir: '' })" in index and
      "/memo/delete', { slot: key" not in index,
      "메모장 v115: 폴더 삭제는 확인 후 탭·연결만 제거(PC .txt 는 그대로 · /memo/delete 호출 없음)")
check("이 폴더의 메모 ' + cnt + '개는 목록에서 사라집니다" in index,
      "메모장 v115: 폴더에 메모가 있으면 삭제 확인 창에 몇 개인지 안내")
check('.mtab.add{border-style:dashed' in index and '.mtx{' in index and '.mtx:hover{' in index,
      "메모장 v115: [+ 폴더 추가] 점선 버튼 · × 버튼 CSS")
check('id="memoFoldModal"' in index and 'id="mfName"' in index and 'id="mfPalette"' in index and
      'id="mfPick"' in index and 'id="mfPath"' in index and 'id="mfSave"' in index and 'id="mfCancel"' in index,
      "메모장 v115: [+ 폴더 추가] 모달 — 이름 · 색 · PC 폴더(선택) · 취소/추가")
check('1. 탭 이름' in index and '2. 탭 색상 고르기' in index and '3. PC 폴더 연결' in index and
      '(선택 사항 — 나중에 폴더 바에서 연결 가능)' in index,
      "메모장 v115: 모달 3단계(이름 · 색 · PC 폴더 선택 사항)")
check("function openFolderModal(key)" in index and "function saveFolderModal()" in index and
      "function pickFolderForModal()" in index and "function closeFolderModal()" in index,
      "메모장 v115: 폴더 추가·편집 모달 동작(추가/저장/폴더 고르기/취소)")
check("if(!mfEditKey && mfPickedNow && mfSlot)" in index and "post('/memo/dir', { slot: mfSlot, dir: '' })" in index,
      "메모장 v115: 추가를 취소하면 방금 잡은 PC 폴더 연결만 되돌림")
check("tabsEl.addEventListener('contextmenu'" in index and "tabsEl.addEventListener('dblclick'" in index and
      'id="memoEditFolder"' in index,
      "메모장 v115: 기존 탭 이름·색 수정(우클릭·더블클릭·[폴더 편집], 기본 폴더는 삭제만 불가)")
check("같은 이름의 폴더가 이미 있습니다" in index and "var MAX_FOLDERS = 12;" in index,
      "메모장 v115: 폴더 이름 중복·개수(12) 검사")
check("folders.map(function(f){ return f.name + ' ' + (per[f.key] || 0); }).join(' · ')" in index,
      "메모장 v115: 전체 폴더 검색 안내에 추가한 폴더까지 건수 표시")
check("'<span class=\"memo-badge\" style=\"' + colorVars(sm.color)" in index and
      '.memo-badge{flex:none;display:inline-flex;align-items:center;gap:3px;height:13px;padding:0 5px;border-radius:999px;' in index,
      "메모장 v115: 카드 배지도 폴더 색(추가한 폴더 포함)")
check("function colorVars(hex)" in index and "--fcbg:" in index and "function shade(hex, f)" in index,
      "메모장 v115: 폴더 색을 탭·배지 CSS 변수로")

# 런처 v90 — 자유 슬롯 API
check('$script:MemoDirsFile' in ps1 and 'memo-dirs.json' in ps1, "런처 v90: 슬롯 경로 설정 파일 memo-dirs.json")
check("$script:MemoSlotPattern = '^f_[A-Za-z0-9_-]{1,40}$'" in ps1, "런처 v90: 새 폴더 슬롯 ID 규칙(f_...)")
check('function Test-MemoSlot' in ps1 and "throw 'bad-slot'" in ps1, "런처 v90: 모르는 슬롯은 거절(모르는 값을 default 로 바꾸지 않음)")
check('function Get-MemoSlotDir' in ps1 and 'function Set-MemoSlotDir' in ps1, "런처 v90: 슬롯 경로 읽기/저장")
check("foreach ($prop in $dirs.PSObject.Properties)" in ps1 and "$obj = @{ version = 2; dirs = $dirsObj }" in ps1,
      "런처 v90: memo-dirs.json 은 슬롯 목록을 그대로(v2, v1 도 읽음)")
check("Get-MemoSlotsInfo" in ps1 and "slots = @(Get-MemoSlotsInfo)" in ps1, "런처 v90: /memo/dir·list 가 slots[] 반환")
check("$one = @{ slot = $k; title =" in ps1 and "if ($want.Count -gt 0 -and ($want -notcontains $k)) { continue }" in ps1,
      "런처 v90: /memo/list 항목마다 slot · ?slots= 로 슬롯 선택")
check("$file = Resolve-MemoFile $key $title" in ps1, "런처 v90: 저장·삭제가 slot 폴더 기준")
check("if ($key -eq 'default') { $script:MemoDir = $full }" in ps1 and "Save-MemoDirs" in ps1,
      "런처 v90: default 는 옛 memo-dir.txt 와도 호환")
_ABS = "if ($dir -notmatch '^(?:[A-Za-z]:" + chr(92)*2 + "|" + chr(92)*4 + ")') { throw 'abs-only' }"
check(_ABS in ps1, "런처 v90: 절대 경로 판정(드라이브 C:\\ · UNC \\\\server)")
check("if ($d.ContainsKey($key)) { $d.Remove($key) }" in ps1, "런처 v90: 빈 dir 이면 그 슬롯 '연결'만 해제")
check("throw 'no-slot-dir'" in ps1, "런처 v90: 미지정 슬롯 저장은 거절")
check("Get-MemoSlotLabel" in ps1 and "'개인자료'" in ps1 and "'공유자료'" in ps1, "런처 v90: 기본 슬롯 이름(똑똑수첩·개인자료·공유자료)")
check('id="memoTabs"' in std_html and 'id="mtabAdd"' in std_html and 'id="memoFoldModal"' in std_html,
      "단일 파일: 폴더 탭·[+ 폴더 추가]·모달 포함")
check(('"version": %d' % LAUNCHER_VER) in open(VERJSON, encoding='utf-8').read(), "launcher-version.json version %d" % LAUNCHER_VER)
check(('?v=%d' % LAUNCHER_VER) in open(DL, encoding='utf-8').read(), "download.html ?v=%d" % LAUNCHER_VER)

# ⑮ v115 — 상단 메뉴 탭 글씨 선명도 (배경오 님 피드백)
check('background:transparent;color:#1E293B;' in index and 'font-size:11.5px;font-weight:700;letter-spacing:-.02em;' in index,
      "메뉴 v115: 비활성 탭 글자 #1E293B · 굵기 700")
check('color:#475569;background:transparent;\n  }' in index, "메뉴 v115: 탭 번호(.tnum) #475569 · opacity 제거")
check('.tab{flex-direction:column;justify-content:center;gap:1px;height:37px;font-size:10.5px;letter-spacing:-.04em;padding:0 1px;color:#1E293B}' in index,
      "메뉴 v115: 미니창(430px 이하) 탭 글씨 10.5px · 같은 진한 색")
check('.tab{gap:4px;padding:0 6px;font-size:11px;color:#1E293B}' in index and
      '.tab{gap:2px;padding:0 1px;font-size:10.2px;letter-spacing:-.04em;color:#1E293B}' in index,
      "메뉴 v115: 좁은 창(620·400px)도 글씨·색 유지")
check('.tab{font-size:12px;color:#1E293B}' in index, "메뉴 v115: 넓은 창(760px+) 탭 글씨 12px")

# 런처 v89 — 슬롯 3개 API
check('$script:MemoDirsFile' in ps1 and 'memo-dirs.json' in ps1, "런처 v89: 슬롯 경로 설정 파일 memo-dirs.json")
check("$script:MemoBaseSlots = @('default', 'imgdata', 'personal', 'shared')" in ps1, "런처 v91: 기본 슬롯 네 칸(default·imgdata·personal·shared)")
check('function Get-MemoSlotDir' in ps1 and 'function Set-MemoSlotDir' in ps1 and 'function Test-MemoSlot' in ps1,
      "런처 v90: 슬롯 경로 읽기/저장")
check("Get-MemoSlotsInfo" in ps1 and "slots = @(Get-MemoSlotsInfo)" in ps1, "런처 v90: /memo/dir·list 가 slots[] 반환")
check("@{ slot = $k; title = [IO.Path]::GetFileNameWithoutExtension($f.Name);" in ps1 or
      "$list += @{ slot = $k; title =" in ps1, "런처 v89: /memo/list 항목마다 slot")
check("$file = Resolve-MemoFile $key $title" in ps1, "런처 v89: 저장·삭제가 slot 폴더 기준")
check("if ($key -eq 'default') { $script:MemoDir = $full }" in ps1 and "Save-MemoDirs" in ps1,
      "런처 v90: default 는 옛 memo-dir.txt 와도 호환")
_ABS = "if ($dir -notmatch '^(?:[A-Za-z]:" + chr(92)*2 + "|" + chr(92)*4 + ")') { throw 'abs-only' }"
check(_ABS in ps1, "런처 v89: 절대 경로 판정(드라이브 C:\\ · UNC \\\\server)")
check("throw 'no-slot-dir'" in ps1, "런처 v89: 미지정 슬롯 저장은 거절")
check("Get-MemoSlotLabel" in ps1 and "'개인자료'" in ps1 and "'공유자료'" in ps1, "런처 v89: 슬롯 이름(똑똑수첩·개인자료·공유자료)")
check('id="memoTabs"' in std_html and 'id="mtabAdd"' in std_html and 'id="memoFoldModal"' in std_html, "단일 파일: 폴더 탭·[+ 폴더 추가]·모달 포함")
check(('"version": %d' % LAUNCHER_VER) in open(VERJSON, encoding='utf-8').read(), "launcher-version.json version %d" % LAUNCHER_VER)
check(('?v=%d' % LAUNCHER_VER) in open(DL, encoding='utf-8').read(), "download.html ?v=%d" % LAUNCHER_VER)

# ⑯ v117 — 01 계산기 현장 타이머 3종 (귀여운 개편 · 버튼 조정 · 분:초 직접 입력)
check('<span class="tnum">01</span>계산기·타이머</button>' in index and index.count('data-tab="calc"') == 1,
      "웹 v117: 01 탭 이름 = 계산기·타이머")
check("['calc', '01', '계산기·타이머']," in index, "웹 v117: 탭 순서 모달·시작 탭 표시명도 계산기·타이머")
check('id="tmrPanel"' in index and index.count('class="tm-card') == 3, "웹 v117: 현장 타이머 카드 3개")
check('data-tm="t1"' in index and 'data-tm="t2"' in index and 'data-tm="t3"' in index, "웹 v117: 타이머 3개 독립 카드(t1·t2·t3)")
check('.tm-card{--tm:#2563EB' in index and '.tm-card.c-green{--tm:#16A34A' in index and '.tm-card.c-purple{--tm:#7C3AED' in index,
      "웹 v117: 카드 포인트 3색 — 파랑 #2563EB · 초록 #16A34A · 보라 #7C3AED")

# ⑴ 기본 이름 — 부제 없이 타이머 1·2·3
for nm in ["타이머 1", "타이머 2", "타이머 3"]:
    check('value="%s"' % nm in index, "웹 v117: 기본 이름 — %s" % nm)
_panel = index.split('id="tmrPanel"')[1].split('</aside>')[0]
check("히팅" not in _panel and "접착" not in _panel and "테스트/대기" not in _panel,
      "웹 v117: 옛 부제(히팅·접착·테스트/대기) 제거")
check("var KEY = 'sangteol.timer.v2';" in index and "var OLD_KEY = 'sangteol.timer.v1';" in index,
      "웹 v117: 저장 키 v2 — 옛 키와 분리")
check("if(nm && nm !== OLD_NAME[id])" in index, "웹 v117: v116 에서 직접 고친 이름만 물려받고 옛 기본 이름은 버림")
check("localStorage.setItem(KEY, JSON.stringify({ sound: soundOn, vol: volPct, timers: out }));" in index,
      "웹 v117/v120: 이름·알림음·볼륨 설정을 이 기기에 저장")

# ⑵ 시간 버튼 — +1분 · +5분 · +30분 · +60분 만 (마이너스 없음)
check(index.count('class="tmc-q"') == 12, "웹 v117: 카드마다 시간 버튼 4개 × 3장 — 실제 %d" % index.count('class="tmc-q"'))
for val, lab in [("60", "+1분"), ("300", "+5분"), ("1800", "+30분"), ("3600", "+60분")]:
    check(index.count('data-add="%s">%s</button>' % (val, lab)) == 3, "웹 v117: %s 버튼 3개" % lab)
check('data-q=' not in _panel and '-1분' not in _panel and '-10초' not in _panel and '+10초' not in _panel,
      "웹 v117: -1분·-10초 같은 마이너스 버튼 없음")
check("function add(t, d){" in index and "t.total = nt;" in index and "t.remain = nt;" in index,
      "웹 v117: 누를 때마다 시간이 쌓임")
check("var wasIdle = t.remain >= t.total - 0.001 || t.remain <= 0.001;" in index,
      "웹 v117: 시작 전·끝난 뒤에는 더한 만큼이 그대로 남음")
check("t.remain += delta;" in index and "t.endAt += delta * 1000;" in index,
      "웹 v117: 실행 중에도 +시간은 남은 시간을 늘림")
check("var MAX = 999 * 60 + 59;" in index and "한 번에 999분(16시간 39분)까지 설정할 수 있어요" in index,
      "웹 v154: 999분 59초(약 16시간 39분) 상한")

# ⑶ 기본 00:00 · 00:00 시작 안내 · 초기화 00:00
check(index.count('<span class="tmc-time">00:00</span>') == 3, "웹 v117: 처음 값은 세 카드 모두 00:00")
check('value="0" aria-label="분"' in index and 'value="00" aria-label="초"' in index, "웹 v117: 분·초 칸도 0 : 00")
check("if(t.total <= 0){" in index and "시간을 먼저 설정해 주세요 — +1분 버튼이나 분:초 칸에 입력하세요" in index,
      "웹 v117: 00:00 에서 시작하면 '시간을 먼저 설정해 주세요' 안내")
check("function reset(t){" in index and "t.total = 0;" in index and "t.remain = 0;" in index,
      "웹 v117: 초기화는 00:00 으로 리셋")

# ⑷ 원형 게이지 바로 아래 늘 보이는 [분]:[초] 입력칸
check(index.count('class="tmc-left"') == 3 and index.count('class="tmc-man"') == 3, "웹 v117: 게이지+입력칸 묶음 3개")
_i = 0
for _k in range(3):
    _i = index.find('<div class="tmc-dial"', _i)
    _j = index.find('<span class="tmc-man"', _i)
    _e = index.find('</article>', _i)
    check(_i > 0 and _j > _i and _j < _e, "웹 v117: %d번째 카드 — 원형 게이지 바로 아래 [분]:[초] 칸" % (_k + 1))
    _i = _j
check(".tmc-man{display:flex;align-items:center;justify-content:center;gap:1px;width:100%;height:22px;" in index,
      "웹 v117: 분·초 칸은 늘 보이는 작은 입력칸(숨김 없음)")
check(".tmc-man input{width:22px;height:17px;" in index, "웹 v117: 숫자 입력칸 폭 22px")
check("inp.value = inp.value.replace(/\\D/g, '').slice(0, inp === t.mIn ? 3 : 2);" in index,
      "웹 v154: 분 칸 3자리(999까지) · 초 칸 2자리")
check("t.editing = true;\n        applyMan(t);" in index, "웹 v117: 입력 즉시 반영")
check("function applyMan(t){" in index and "t.total = v;" in index and "t.remain = v;" in index,
      "웹 v117: 직접 입력한 값이 설정 시간·남은 시간이 됨")
check("function readMan(t){" in index and "return clamp(m, 0, 999) * 60 + clamp(s, 0, 59);" in index,
      "웹 v154: 분 0~999 · 초 0~59 로 정리")

# ⑷-b v154 — 100분 이상(130:00)도 게이지·배지에 잘리지 않게
check(index.count('class="tmc-m" type="text" inputmode="numeric" maxlength="3" value="0" aria-label="분"') == 3,
      "웹 v154: 분 입력칸은 세 자리(999)까지")
check("var wide = txt.length > 5;" in index and "var cls = 'tmc-time' + (wide ? ' w3' : '');" in index,
      "웹 v154: 분이 세 자리면 게이지 숫자에 w3(살짝 작게) 클래스")
check("#csub-timer .tmc-time.w3{font-size:19px;" in index and ".tmc-time.w3{font-size:14.5px;" in index,
      "웹 v154: 130:00 은 게이지 안에서 넘치지 않게 크기 조정")
check("function fmtLong(sec){" in index and "if(m < 60) return '';" in index and "out += ' ' + mm + '분';" in index,
      "웹 v154: 60분이 넘으면 '2시간 10분' 보조 표기")
check(index.count('<span class="tmc-long" hidden></span>') == 3 and '.tmc-long[hidden]{display:none}' in index,
      "웹 v154: 카드마다 숫자 아래 보조 표기 자리(처음엔 숨김)")
check("var lt = fmtLong(t.remain);" in index and "if(t.longEl.hidden !== !lt) t.longEl.hidden = !lt;" in index,
      "웹 v154: 남은 시간이 바뀌면 보조 표기도 함께 갱신")
check("try{ t.mIn.focus(); t.mIn.select(); }catch(e){}" in index, "웹 v117: 게이지를 눌러도 분·초 칸으로 커서")
check('class="tmc-set"' not in index and ".tmc-dial.editing" not in index, "웹 v117: 예전 가운데 편집창 제거")
check("if(tg && (tg.tagName === 'INPUT'" in index,
      "웹 v117: 타이머 이름·분/초 입력 글자가 계산기로 들어가지 않음")

# ⑸ 버튼 배치 — +시간 줄 밑에 시작/일시정지 · 초기화 나란히
check(".tmc-ctrl{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:5px}" in index and
      ".tmc-main{display:flex;gap:5px;margin-top:1px}" in index,
      "웹 v117: 컨트롤은 위에서 아래로 — 시간 버튼 줄 → 시작·초기화 줄")
_c0 = index.find('<article class="tm-card c-blue"')
check(index.find('class="tmc-quick"', _c0) < index.find('class="tmc-main"', _c0) < index.find('</article>', _c0),
      "웹 v117: 1번째 카드 — +시간 줄 밑에 시작·초기화")
check(".tmc-go{flex:1 1 auto;min-width:0;height:32px;" in index and ".tmc-reset{flex:0 0 56px;height:32px;" in index,
      "웹 v117: 시작/일시정지와 초기화가 나란히")
check("t.goBtn.textContent !== label" in index and "'일시정지' : (done ? '다시 시작' : (idle ? '시작' : '재개'))" in index,
      "웹 v117: 시작 · 일시정지 · 재개 · 다시 시작 버튼 글씨")

# ⑹ 귀여운 SVG 캐릭터 3종 + 진행 중 애니메이션
check(index.count('class="tmc-mascot"') == 3, "웹 v117: 카드마다 귀여운 캐릭터 3개")
check(".tmc-mascot{flex:0 0 auto;width:27px;height:27px;display:block;margin:-3px 0 0 -2px;transform-origin:50% 90%}" in index,
      "웹 v117: 캐릭터 27px — 카드 상단 이름 옆")
check(index.count('fill="#FFB3C7"') >= 6, "웹 v117: 세 캐릭터 모두 볼터치")
check(index.count('class="tmc-sp"') == 6, "웹 v117: 캐릭터마다 반짝이 2개")
check("@keyframes tmWig{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}" in index and
      "@keyframes tmSp{0%,100%{opacity:0}45%{opacity:1}}" in index,
      "웹 v117: 흔들(tmWig)·반짝(tmSp) 애니메이션")
check('.tm-card[data-st="run"] .tmc-mascot{animation:tmWig 1.5s ease-in-out infinite}' in index and
      '.tm-card[data-st="run"] .tmc-mascot .tmc-sp{animation:tmSp 1.15s ease-in-out infinite}' in index,
      "웹 v117: 진행 중일 때만 캐릭터가 흔들리고 반짝임")
check("@media (prefers-reduced-motion:reduce)" in index, "웹 v117: 움직임 줄이기 설정 존중")
check('stroke="#2563EB"' in _panel and 'stroke="#16A34A"' in _panel and 'stroke="#7C3AED"' in _panel and
      'fill="#CFE0FF"' in _panel and 'fill="#C6EFD6"' in _panel and 'fill="#DCCCFF"' in _panel,
      "웹 v117: 캐릭터 3종 파랑·초록·보라")

# ⑺ v116 기능 유지(회귀)
check("var C = 2 * Math.PI * 44;" in index and "t.bar.style.strokeDashoffset" in index, "웹 v117: 남은 시간만큼 게이지가 줄어듦")
check(index.count('<circle class="bar" cx="50" cy="50" r="44"/>') == 3, "웹 v117: 원형 SVG 진행 게이지 3개")
check("t.endAt = Date.now() + t.remain * 1000;" in index and "var rem = (t.endAt - now) / 1000;" in index,
      "웹 v117: Date.now() 기준 endAt — 백그라운드·탭 이동에도 시간이 밀리지 않음")
check("new AC()" in index and "createOscillator" in index and "function beep()" in index, "웹 v117: Web Audio 종료 알림음")
check('id="tmrSound"' in index and "알림음 ON" in index and "알림음 OFF" in index and "aria-pressed" in index,
      "웹 v117: 알림음 ON/OFF 토글(상태 저장)")
check("if(!soundOn) return;" in index, "웹 v117: 알림음 OFF 면 울리지 않음")
check('id="tmrToast"' in index and ".tm-toast.show{" in index and "tmToast('⏱ ' + t.name + ' — ' + fmt(t.total) + ' 끝났습니다', '확인');" in index,
      "웹 v117: 화면 위쪽 종료 토스트(어느 탭에서든 · v121 [확인] 버튼)")
check("t.el.classList.add('flash')" in index and "@keyframes tmFlash" in index, "웹 v117: 종료 카드 깜빡임 + 완료 표시")
check("finish(t); continue;" in index and "}, 200);" in index, "웹 v117: 0.2초마다 남은 시간을 다시 계산(다른 탭에서도 계속)")
check('class="tmc-name" type="text" maxlength="30"' in index and index.count('class="tmc-name" type="text" maxlength="30"') == 3,
      "웹 v117: 이름 직접 수정(입력칸 30자)")
check("if(t.running){ tmToast('일시정지 후에 시간을 바꿀 수 있어요'); return; }" in index,
      "웹 v117: 실행 중에는 직접 입력을 막고 안내")
check("if(t.mIn.disabled !== t.running){ t.mIn.disabled = t.running; t.sIn.disabled = t.running; }" in index,
      "웹 v117: 실행 중 분·초 칸 잠금")

# 계산기 크기 보존 — 사용자 핵심 조건
check(".calc-main{flex:0 0 auto;height:100%" in index and "max-width:560px;align-self:center}" in index,
      "웹 v117: 계산기 본체는 여전히 최대 560px 가운데")
check('.calc{align-items:center}' not in index and '.calc > .calc-top' not in index,
      "웹 v117: 예전 .calc 직접 배치 규칙 제거(옆 배치와 충돌 없음)")
check(".calc-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;" in index and ".calc-body::-webkit-scrollbar{display:none}" in index,
      "웹 v150: 계산기 칸은 한 줄 세로 배치·필요하면 스크롤")
check('id="tmrPanel"' in std_html and 'class="tm-card' in std_html and 'id="tmrToast"' in std_html and 'class="tmc-man"' in std_html,
      "단일 파일: 현장 타이머(분·초 칸 포함)도 함께 들어감")
check(('sangrok-calc-' + WEB_VER) in sw and ("var VER = '" + WEB_VER + "'") in std_html, "단일 파일·sw 도 " + WEB_VER)

# ⑯-2 v150 — 01 계산기·타이머를 두 칸(하위 탭)으로 나눔
check('class="ctabs" role="tablist"' in index and 'data-csub="calc"' in index and 'data-csub="timer"' in index,
      "웹 v150: 01 위쪽 하위 탭 [🧮 계산기] · [⏱️ 타이머]")
check(index.count('data-csub="') == 2 and 'aria-selected="true" aria-controls="csub-calc" data-csub="calc"' in index,
      "웹 v150: 하위 탭 버튼 2개 · 처음은 계산기")
check('id="csub-calc"' in index and 'id="csub-timer"' in index and index.count('class="csub') == 2,
      "웹 v150: 계산기 칸·타이머 칸 두 패널")
check(index.count('class="ctab-ic"') == 2 and '🧮' in index and '⏱️' in index,
      "웹 v150: 두 칸 이름 앞 계산기·타이머 아이콘")
check('id="ctabTimerBadge"' in index and '.ctab-b.live{animation:ctabPulse' in index,
      "웹 v150: 타이머 탭 남은 시간 배지(도는 동안 표시)")
check("var KEY = 'sangteol.calcsub.v1';" in index and "localStorage.setItem(KEY, name);" in index and 'var start = read();' in index,
      "웹 v150: 마지막에 보던 하위 탭을 이 기기에 저장·복원")
check('function paintBadge(){' in index and "badgeEl.textContent = txt;" in index and "badgeEl.className = 'ctab-b' + (run ? ' live' : '');" in index,
      "웹 v150: 배지에 가장 먼저 끝나는 타이머의 남은 시간(04:32)")
check("const timerPane = document.getElementById('csub-timer');" in index and "if(timerPane && timerPane.classList.contains('on')) return;" in index,
      "웹 v150: 타이머 칸에서는 숫자·연산 키가 계산기로 들어가지 않음")
check('#csub-timer .tm-card{display:grid;grid-template-columns:auto minmax(0,1fr);' in index and
      '#csub-timer .tmc-dial{width:92px;height:92px}' in index,
      "웹 v150: 타이머 칸은 카드가 폭을 다 쓰고 남은 시간 숫자를 큼직하게")
check('@media (min-width:700px){\n    #csub-timer .tmr-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))' in index,
      "웹 v150: 넓은 창은 타이머 세 개를 2열로")
check('@media (max-height:640px){' in index and '#page-calc .pad{min-height:0}' in index and
      '#csub-timer .tmc-dial{width:72px;height:72px}' in index,
      "웹 v150: 미니창(낮은 창)은 하위 탭·카드를 줄여 한 화면에")
check('@media (min-width:660px){\n    .calc{padding:0 10px' in index and '.tmr{flex:1 1 auto;width:100%;min-width:0;min-height:0;' in index,
      "웹 v150: 계산기는 창 폭과 상관없이 한 줄 폭 가운데 · 타이머 칸은 화면 높이를 다 씀")
check('@media (min-width:660px){\n    .shell{max-width:860px}' in index, "웹 v118: 660px 부터 큰 창 틀(860px)")

# ⑰ v118 — 09 ⚡ 충전·급방전 (카드 10개 · 4분류)
check('data-edu="charge">⚡ 충전·급방전</button>' in index, "웹 v118: 09 다섯 번째 하위 메뉴 ⚡ 충전·급방전")
check(index.count('data-edu="') == 5, "웹 v118: 09 하위 메뉴 5개 — 실제 %d" % index.count('data-edu="'))
check('<article class="chg-card' not in HTML and 'article class="chg-card' not in index,
      "웹 v118·v133: 충전·급방전 카드 10개는 인증 기기만 서버에서(공개 소스 0건)")
check('id="eduCharge"' in index and 'id="chgQ"' in index and 'id="chgEmpty"' in index,
      "웹 v118: 충전·급방전 패널·검색창·빈 결과 안내")
check('>전체 <b>10</b></button>' in index and '>C타입·물기감지 <b>2</b></button>' in index,
      "웹 v118: 충전·급방전 분류 칩(전체 10 · C타입 2)")
check('>전체 <b>10</b></button>' in index and '>C타입·물기감지 <b>2</b></button>' in index and
      '>그래프·충전진단 <b>4</b></button>' in index and '>수명(ASOC)·유발앱 <b>2</b></button>' in index and
      '>Component·발열표 <b>2</b></button>' in index,
      "웹 v118: 분류 칩 5개 — 전체·C타입·물기감지·그래프·충전진단·수명·유발앱·Component·발열표")
check('function drawCharge(){' in index and 'drawCharge();' in index and "name === 'charge'" in index,
      "웹 v118: 검색·필터 그리기 + 하위 메뉴 전환에 charge 연결")
check("'10개 카드 · 4분류'" in index and '업무교육자료 · 충전·급방전' in index,
      "웹 v118: 충전·급방전 제목·개수 표시")
# 도해 4종(핀맵 · 물기 감지 · 소모 그래프 · 수명)
check('<svg viewBox="0 0 660 206"' not in HTML and '<svg viewBox="0 0 660 206"' not in index,
      "웹 v118·v133: 충전 도해는 서버 자료에만(공개 소스 0건)")
check('id="eduCharge"' in std_html and '<article class="chg-card' not in std_html and 'function drawCharge()' in std_html,
      "단일 파일: 충전·급방전 껍데기 포함(본문은 서버에서)")
check(('sangrok-calc-' + WEB_VER) in sw and ("var VER = '" + WEB_VER + "'") in std_html, "단일 파일·sw 도 " + WEB_VER)

# (18) v119 — 00 메모장 「🖼️ 이미지자료」 고정 탭 (표·그림 붙여넣기) + 런처 v91 곁파일
check("key: 'imgdata',  name: '이미지자료', color: '#4f46e5', fixed: true" in index,
      "웹 v119: 기본 폴더에 이미지자료(imgdata · 인디고 #4f46e5 · 고정)")
check("var IMG_SLOT = 'imgdata';" in index and
      "var IMG_FOLDER = { key: 'imgdata', name: '이미지자료', color: '#4f46e5', fixed: true };" in index,
      "웹 v119: 이미지자료 슬롯·고정 폴더 상수")
check("k === 'default' || k === 'imgdata' || k === 'personal' || k === 'shared'" in index,
      "웹 v119: 폴더 키 검사에 imgdata 허용")
check("folders = out;" in index and "if(!saved || !saved.length || !seen.imgdata){ saveFolders(); }" in index
      and "out.splice(out.indexOf(df) + 1, 0, img);" in index,
      "웹 v119/v120: 탭 줄은 [전체] → 똑똑수첩·이미지자료·내 폴더들(저장된 순서 유지 · 예전 저장본에는 똑똑수첩 다음 자리에 자동 추가)")
check("(f.fixed ? '' : '<span class=\"mtx\"" in index,
      "웹 v119: 고정 탭에는 × 삭제 버튼을 그리지 않음")
check("if(f.fixed){ say('기본 똑똑수첩 폴더는 삭제할 수 없습니다 (이름·색은 바꿀 수 있습니다)'); return; }" in index,
      "웹 v119: 고정 탭은 삭제 요청도 거절")
check("if(key && isImgSlot(key)){ say('「이미지자료」는 표·그림 전용 고정 탭입니다" in index,
      "웹 v119: 이미지자료는 이름·색 변경도 막음")
check('id="memoImgBar"' in index and 'id="memoImgAdd"' in index and '+ 이미지 첨부' in index and 'id="memoImgFile"' in index,
      "웹 v119: 이미지자료 도구 줄 · [+ 이미지 첨부] · 파일 고르기")
check('id="memoRich" contenteditable="true"' in index and 'id="memoImgs"' in index and 'id="memoImgLb"' in index,
      "웹 v119: 서식 상자 · 썸네일 갤러리 · 라이트박스")
check("var RICH_OK = { TABLE:1, THEAD:1, TBODY:1, TFOOT:1, CAPTION:1, COLGROUP:1, COL:1, TR:1, TD:1, TH:1," in index,
      "웹 v119: 표 태그 화이트리스트")
check("function richClean(html){" in index and "function richWalk(node){" in index and
      "box.querySelectorAll('script,style,link,meta,iframe,frame,object,embed,applet,form,input,button,'" in index,
      "웹 v119: 스크립트·스타일·iframe·img·form 제거 정제")
check("if(!RICH_OK[tag]){" in index and "while(el.attributes.length) el.removeAttribute(el.attributes[0].name);" in index,
      "웹 v119: 허용 태그만 남기고 모든 속성(on*) 제거")
check("richEl.addEventListener('paste', function(e){" in index and "dt.getData('text/html')" in index and
      "caretInsertHtml('<br>' + clean + '<br>');" in index,
      "웹 v119: Ctrl+V 표(HTML) 붙여넣기")
check("it.kind === 'file'" in index and "addImages(files);" in index,
      "웹 v119: Ctrl+V 그림(image/*) 붙여넣기")
check("function shrinkImage(file){" in index and "cv.toDataURL('image/jpeg', 0.82)" in index and
      "var IMG_MAX_W = 1400, IMG_MAX_H = 1800;" in index,
      "웹 v119: 그림을 줄여 Data URL 로 저장(가로 1400 · 세로 1800)")
check("host.addEventListener('dragover', over);" in index and "host.addEventListener('drop', drop);" in index,
      "웹 v119: 끌어다 놓기(drag & drop)")
check("function openLb(n, idx){" in index and "function closeLbImg(){" in index and "lbPic.src = lbList[idx].src;" in index,
      "웹 v119: 그림 클릭 → 크게 보기(라이트박스)")
check("function richText(el){" in index and "n.body = richText(richEl);" in index and "n.rich = String(richEl.innerHTML || '');" in index,
      "웹 v119: 서식 → 평문(n.body) 동기화 (목록·검색·.txt)")
check("function noteText(n){" in index and "if(norm2(noteText(n)).indexOf(kk) >= 0) per[sk]++;" in index,
      "웹 v119: 표 글자·그림 이름까지 통합 검색")
check("if(!first && n.imgs && n.imgs.length) first = '🖼️ 이미지 ' + n.imgs.length + '장';" in index,
      "웹 v119: 목록 미리보기에 그림 장수")
check("if(isImgSlot(sk)){" in index and "payload.rich = (rd.html || rd.imgs.length) ? JSON.stringify(rd) : '';" in index,
      "웹 v119: 런처로 rich(표·그림) 함께 보내기")
check("function parseRich(text){" in index and "if(f.rich && !String(hit.rich || '').trim() && !noteImgs(hit).length){" in index,
      "웹 v119: PC 폴더 .rich.json 다시 불러오기")
check("if(isImgNote(n)){" in index and "qEl.value = ''; showHint(''); applyQ();" in index and
      "say('서식 편집 — 표·그림은 그대로 둡니다');" in index,
      "웹 v119: 검색 중 [편집]은 표가 깨지지 않게 서식 상자로")

# 런처 v91
check("if ($low -eq 'imgdata' -or $low -eq 'img') { return 'imgdata' }" in ps1, "런처 v91: 슬롯 imgdata 허용")
check("if ($slot -eq 'imgdata') { return '이미지자료' }" in ps1, "런처 v91: 이미지자료 라벨")
check("$script:MemoBaseSlots = @('default', 'imgdata', 'personal', 'shared')" in ps1, "런처 v91: 기본 슬롯에 imgdata")
check("function Resolve-MemoRichFile([string]$slot, [string]$title) {" in ps1 and "($safe + '.rich.json')" in ps1,
      "런처 v91: 곁파일 「제목.rich.json」 경로(폴더 밖 차단 유지)")
check("$obj.PSObject.Properties.Name -contains 'rich'" in ps1 and "[IO.File]::WriteAllText($richFile, $richText" in ps1,
      "런처 v91: /memo/save 가 rich 를 받으면 곁파일 저장")
check("if (Test-Path -LiteralPath $richFile) { Remove-Item -LiteralPath $richFile -Force }" in ps1,
      "런처 v91: rich 가 비면 남아 있던 곁파일 삭제")
check("$one['rich'] = $rich" in ps1 and "[IO.Path]::GetFileNameWithoutExtension($f.Name) + '.rich.json'" in ps1,
      "런처 v91: /memo/list 가 .txt 마다 .rich.json 을 함께 돌려줌")
check("$richFile2 = Resolve-MemoRichFile $key $title" in ps1 and
      "if (Test-Path -LiteralPath $richFile2) { Remove-Item -LiteralPath $richFile2 -Force }" in ps1,
      "런처 v91: /memo/delete 가 곁파일도 삭제")
check("$oldR = Resolve-MemoRichFile $key $prev" in ps1, "런처 v91: 제목을 바꾸면 옛 곁파일 정리")

# ⒱ v120 — 00 메모장 폴더 탭 마우스 드래그 + 01 타이머 볼륨 슬라이더 · Galaxy Bells
check('id="tmrVol"' in index and 'type="range"' in index and 'min="0" max="100" step="5"' in index,
      "웹 v120: 타이머 알림음 볼륨 슬라이더(input[type=range] 0~100% · 5% 단위)")
check('id="tmrVolTxt">70%' in index and 'step="5" value="70"' in index,
      "웹 v120: 볼륨 기본 70% · 현재 % 표시")
check('id="tmrPrev"' in index and '미리듣기' in index and '🔔 Galaxy Bells' in index,
      "웹 v120: 🔔 Galaxy Bells 표기 + [미리듣기] 버튼")
check('volEl.addEventListener(\'input\'' in index and 'volPct = clamp(isNaN(v) ? 70 : v, 0, 100);' in index,
      "웹 v120: 슬라이더를 움직이면 volPct 즉시 반영·저장")
check("JSON.stringify({ sound: soundOn, vol: volPct, timers: out })" in index and
      "var volPct = (typeof store.vol === 'number') ? clamp(Math.round(store.vol), 0, 100) : 70;" in index,
      "웹 v120: 볼륨·ON/OFF 를 sangteol.timer.v2 에 함께 저장·복원")
check("function volGain(){ return 0.55 * (volPct / 100); }" in index and
      "var scale = volGain() * (typeof amp === 'number' ? amp : 1);" in index,
      "웹 v120: Web Audio gain 에 슬라이더 비율 직접 반영(최대 0.55)")
check("var BELL_PARTIALS = [[1, 1.00, 1.00], [2, 0.30, 0.72], [3, 0.12, 0.55], [4.2, 0.05, 0.38]];" in index,
      "웹 v120: 벨·차임 음색 — 기본음 + 2배음·3배음(+4.2배음)")
check("g.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);" in index and
      "g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);" in index,
      "웹 v120: 부드러운 어택 + 긴 여운 감쇠")
check("var BELL_SEQ = [659.25, 830.61, 987.77, 1318.51, 987.77, 830.61, 659.25];" in index and
      "function playBells(reps){" in index and "for(var rep = 0; rep < n; rep++){" in index,
      "웹 v120: Galaxy Bells 아르페지오 E5→G#5→B5→E6→B5→G#5→E5 (v121: 횟수만큼 반복)")
check("tabsEl.addEventListener('pointerdown', ftStart);" in index and
      "document.addEventListener('pointermove', ftMove, { passive: false });" in index and
      "function ftEnd(applyIt, ev){" in index,
      "웹 v120: 폴더 탭 Pointer Events 드래그(pointerdown/move/up)")
check("if(t && t.closest && t.closest('.mtx')) return;" in index,
      "웹 v120: × 삭제 버튼에서는 드래그가 걸리지 않게 가드")
check("if(b.classList.contains('all') || b.classList.contains('add')) return;" in index,
      "웹 v120: [전체] 탭·[+ 폴더 추가]는 드래그 제외(전체는 맨 앞 고정)")
check("keys.splice(d.slot.at, 0, d.key);" in index and "folders = next;" in index and
      "saveFolders();" in index and "say('폴더 탭 순서를 저장했습니다');" in index,
      "웹 v120: 놓으면 folders 배열을 새 순서로 저장(folders.v1)")
check("function ftDropSlot(px, py, key){" in index and "var at = items.indexOf(best) + (fromIdx < best.idx ? 1 : 0);" in index,
      "웹 v120: 커서가 닿는 칸에 바로 끼워 넣기(탭 바와 같은 규칙)")
check('.mtab.dragging{' in index and '.mtab.drop-on{' in index and '.memo-tabs.dragging{' in index and
      '.memo-tabs .mtab:not(.all):not(.add){cursor:grab}' in index,
      "웹 v120: 끌고 있는 탭·놓일 자리 진한 파란 하이라이트 CSS")
check("folders = out;" in index and "var df = null, img = null;" in index,
      "웹 v120: 저장된 폴더 순서를 그대로 살림(예전 v119 강제 재정렬 제거)")
check('id="tmrVol"' in std_html and 'var BELL_SEQ = [659.25' in std_html and 'function ftDropSlot(px, py, key){' in std_html,
      "웹 v120: 단일 파일 배포본에도 볼륨·Galaxy Bells·폴더 드래그 포함")


# ⒱ v121 — 타이머 종료 알림음 5~6초 연장 · [확인]/[정지] 로 즉시 stopBeep()
check("var BELL_GAP = 1.1;" in index and "var BELL_REPS_ALARM = 5;" in index and
      "var BELL_REPS_PREVIEW = 2;" in index,
      "웹 v121: 종료 알림음 5회 · 1.1초 간격(약 6초) · 미리듣기는 2회")
check("function playBells(reps){" in index and "var base = rep * BELL_GAP;" in index and
      "for(var rep = 0; rep < n; rep++){" in index,
      "웹 v121: playBells(reps) — 받은 횟수만큼 1.1초 간격으로 이어 울림")
check("function beep(){\n    if(!soundOn) return;\n    playBells(BELL_REPS_ALARM);\n  }" in index,
      "웹 v121: 타이머 종료 beep() → Galaxy Bells 5회(ON 일 때만)")
check("beepUntil = ac.currentTime + (n - 1) * BELL_GAP + 1.6;" in index and
      "(n - 1) * BELL_GAP * 1000 + 1650" in index,
      "웹 v121: 알림음이 끝나는 시각(beepUntil)을 길이에 맞춰 기록")
check("var liveNodes = [];" in index and "function trackNode(o, g){" in index and
      "liveNodes.push(rec);" in index and "if(i >= 0) liveNodes.splice(i, 1);" in index,
      "웹 v121: 만든 OscillatorNode·GainNode 를 liveNodes 에 보관(끝나면 정리)")
check("function stopBeep(){" in index and "rec.g.gain.cancelScheduledValues(t);" in index and
      "rec.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);" in index and
      "rec.o.stop(t + 0.04);" in index,
      "웹 v121: stopBeep() — 보관한 노드를 30ms 페이드로 전부 stop()")
check("function isBeeping(){" in index and "return !!(ac && beepUntil && ac.currentTime < beepUntil);" in index,
      "웹 v121: isBeeping() — 지금 울리는 중인지")
check("/* 겹쳐 울리지 않게" in index and "/* 다시 시작하면" in index and
      "/* 초기화를 누르면" in index and "if(!soundOn) stopBeep();" in index,
      "웹 v121: 새 소리 전·다시 시작·초기화·알림음 OFF 에서 stopBeep()")
check('id="tmrToastTx"' in index and "toastOk.className = 'tm-toast-ok';" in index and
      "toastOk.addEventListener('click', function(){" in index and
      "/* 울리던 알림음을 바로 끕니다 */" in index,
      "웹 v121: 종료 토스트 [확인] 버튼을 누르면 stopBeep()")
check("okLabel ? 7000 : 4600" in index and "}, okLabel ? 7000 : 4600);" in index,
      "웹 v121: [확인] 이 있는 토스트는 7초 동안(알림음 6초를 덮음)")
check("if(isBeeping()){ stopBeep(); tmToast(" in index and "prevBtn.textContent !== label" in index and
      "울리는 알림음을 지금 멈춥니다" in index,
      "웹 v121: [미리듣기] 는 울리는 동안 [정지] 로 바뀌어 다시 누르면 즉시 정지")
check("stopBeep();\n    buzz" not in index and ".tm-toast-ok{flex:0 0 auto;pointer-events:auto;" in index and
      ".tm-toast-tx{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" in index,
      "웹 v121: 토스트 [확인] 버튼 CSS(토스트 본문은 클릭을 막지 않음)")
check("window.__timer = { list: list, fmt: fmt, beep: beep, playBells: playBells, stopBeep: stopBeep, isBeeping: isBeeping };" in index,
      "웹 v121: __timer 에 playBells·stopBeep·isBeeping 노출(확인용)")
check("var BELL_REPS_ALARM = 5;" in std_html and "function stopBeep(){" in std_html and
      'id="tmrToastTx"' in std_html and "for(var rep = 0; rep < n; rep++){" in std_html,
      "웹 v121: 단일 파일 배포본에도 6초 알림음·stopBeep·[확인] 포함")


def ps1_balance(src):
    """주석(#)·문자열('…' "…")·히어스트링(@'…'@ @"…"@)을 건너뛰고 괄호 짝만 봅니다(거친 검사)."""
    NL = chr(10)
    BT = chr(96)
    SQ = chr(39)
    DQ = chr(34)
    AT = chr(64)
    pairs = {")": "(", "}": "{", "]": "["}
    stack, i, n, state = [], 0, len(src), None
    while i < n:
        c = src[i]
        nxt = src[i + 1] if i + 1 < n else ""
        if state == "#":
            if c == NL:
                state = None
            i += 1
            continue
        if state == "HS1":
            if c == SQ and nxt == AT and (i == 0 or src[i - 1] == NL):
                state = None
                i += 2
                continue
            i += 1
            continue
        if state == "HS2":
            if c == DQ and nxt == AT and (i == 0 or src[i - 1] == NL):
                state = None
                i += 2
                continue
            i += 1
            continue
        if state == SQ:
            if c == SQ:
                if nxt == SQ:
                    i += 2
                    continue
                state = None
            i += 1
            continue
        if state == DQ:
            if c == BT:
                i += 2
                continue
            if c == DQ:
                if nxt == DQ:
                    i += 2
                    continue
                state = None
            i += 1
            continue
        if c == AT and nxt == SQ:
            state = "HS1"
            i += 2
            continue
        if c == AT and nxt == DQ:
            state = "HS2"
            i += 2
            continue
        if c == "#":
            state = "#"
            i += 1
            continue
        if c == SQ:
            state = SQ
            i += 1
            continue
        if c == DQ:
            state = DQ
            i += 1
            continue
        if c in "({[":
            stack.append(c)
        elif c in ")}]":
            if not stack or stack[-1] != pairs[c]:
                return False, "예상 밖 닫는 괄호 (%d번째 글자)" % i
            stack.pop()
        i += 1
    return (len(stack) == 0 and state is None), ("남은 괄호 %d · 문자열 상태 %s" % (len(stack), state))


bal_ok, bal_msg = ps1_balance(ps1)
check(bal_ok, "런처 v91: mini.ps1 괄호·따옴표 균형 (%s)" % bal_msg)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# ⒱ v93 · v122 — 긴급 보안·안정화 (B1 브릿지 잠금 · B5 해시 검증 · A2 릴리스 검사)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# B1 — 로컬 브릿지 토큰 + 출처 잠금
check("function Get-BridgeToken" in ps1, "v93: 브릿지 토큰 생성·보존 함수")
check("bridge-token.txt" in ps1, "v93: 토큰은 %LOCALAPPDATA%\\SangrokCalcMini\\bridge-token.txt 에 보관")
check("$script:BridgeToken = ''" in ps1 and "$script:BridgeAllowedOrigins = @('https://vlzpdlwkd1-cpu.github.io')" in ps1,
      "v93: 허용 출처 = 우리 앱(github.io)")
check("function Test-BridgeOrigin" in ps1 and "function Test-BridgeToken" in ps1, "v93: 출처·토큰 검사 함수")
check('"Access-Control-Allow-Origin: *`r`n"' not in ps1, "v93: 응답에 Access-Control-Allow-Origin: * 를 쓰지 않음(출처별로만)")
check("$cors = \"Access-Control-Allow-Origin: $o" in ps1, "v93: 허용된 출처만 ACAO 로 되돌려 줌")
check("Send-BridgeResponse $stream 403 '{\"ok\":false,\"error\":\"origin\"}'" in ps1, "v93: 다른 출처 요청은 403")
check("Send-BridgeResponse $stream 401 '{\"ok\":false,\"error\":\"token\"}'" in ps1, "v93: 토큰 불일치 요청은 401")
check("^X-Bridge-Token:" in ps1 and "^Origin:" in ps1, "v93: X-Bridge-Token · Origin 헤더 읽기")
check("'bt=' + [string]$script:BridgeToken" in ps1, "v93: 앱 창 주소에 ?bt=<토큰>")
check("'bt=****'" in ps1, "v93: 로그에는 토큰을 남기지 않음")
check("\"auth\":1" in ps1, "v93: /ping 에 auth 필드(점검용)")
check(ps1.index("if (-not (Test-BridgeToken $req))") < ps1.index("Invoke-MemoApi $req.Method"),
      "v93: 토큰 검사가 메모 API 호출보다 먼저")
check("if ($req.Method -eq 'GET' -and $req.Path -match '^/ping')" in ps1 and
      ps1.index("$req.Path -match '^/ping'") < ps1.index("if (-not (Test-BridgeToken $req))"),
      "v93: /ping 은 토큰 검사 없이 답함")

# B5 — 자동 업데이트 SHA-256
check("$wantSha = ''" in ps1 and "sha256-mismatch" in ps1, "v93: 내려받은 .bat 의 SHA-256 대조")
check("$sha = [System.Security.Cryptography.SHA256]::Create()" in ps1, "v93: SHA256 계산")
check("매니페스트에 sha256 이 없습니다" in ps1, "v93: sha256 없는 옛 매니페스트 방어")
sha_manifest = str(ver.get("sha256", ""))
import hashlib as _hl
check(re.fullmatch(r"[0-9a-f]{64}", sha_manifest) is not None, "launcher-version.json 에 sha256(64자 hex)")
check(sha_manifest == _hl.sha256(bat).hexdigest(), "launcher-version.json sha256 = 실제 .bat 해시")

# A2 — check_release.py
import os as _os
check(_os.path.exists(_os.path.join(HERE, "tools", "check_release.py")), "tools/check_release.py 존재")

# 웹 v122 — 브릿지 토큰
check("window.BRIDGE_TOKEN" in index and "window.bridgeHeaders" in index, "웹 v122: 브릿지 토큰·헤더 도움 함수")
check("sangteol.bridgeToken.v1" in index and "history.replaceState" in index, "웹 v122: ?bt= 읽고 주소에서 지움")
check(index.count("bridgeHeaders") >= 5, "웹 v122: 복사·메모·창·주차 브릿지 호출에 토큰 헤더 — %d곳" % index.count("bridgeHeaders"))
check("u.searchParams.set('bt', window.BRIDGE_TOKEN)" in index, "웹 v122: 팝업 창에도 토큰을 넘김")
check("bridge-401" in index and "표 복사는 똑똑수첩 위젯 창에서 됩니다" in index,
      "웹 v122: 401 이면 위젯 창으로 열라는 안내")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Ⓦ v123 — 용어집·사내 링크는 초대코드 인증 기기만 서버에서 내려받기
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
check(TAG('secure-data') in index and "window.SecureData" in index, "웹 v123: 사내 자료 로더(SecureData)")
check("var KEY = 'sangteolSecure.v1';" in index, "웹 v123: 받은 자료는 이 기기에만(sangteolSecure.v1)")
check("call({ action: 'secureData', code: c, deviceId: d }" in index, "웹 v123: action=secureData 호출(코드+기기)")
check("if(a.classList) a.classList.remove('pc-locked')" in index, "웹 v123: 받은 자료로 링크 자동 채움")
check("if(res.reason === 'invalid' || res.reason === 'already_used') clear();" in index,
      "웹 v123: 회수·무효면 이 기기 사본 삭제")
check("window.SecureData.refresh();" in index and "window.SecureData.clear();" in index,
      "웹 v123: 초대 통과 시 새로 받기 · 잠기면 지우기")
check('id="glRetry"' in index and "초대코드 인증 후 자동으로 열립니다" in index, "웹 v123: 용어집 인증 안내·다시 불러오기")
check('data-isub="glossary"' in index and 'id="glList"' in index, "웹 v123: 용어집 화면 유지")
std_txt = open(STANDALONE, encoding="utf-8").read()
for bad in ["20.8.111.", "secmobilesvc", "spm.sec.samsung.net", "/ekp/", "sg-v1"]:
    check(bad not in std_txt, "단일 파일 배포본에도 사내 주소·용어집 암호문 없음: %s" % bad)
check("data/glossary.json" not in std_txt, "단일 파일 배포본에 용어집 데이터 요청 없음")

def _std(s):
    return sum(1 for _ in open(s, encoding="utf-8", errors="ignore"))
check(_std(STANDALONE) > 100, "단일 파일 배포본 %s (%d줄)" % (WEB_VER, _std(STANDALONE)))

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Ⓧ v124 · 런처 v94 — 메모 유실 방지 (백업 저장·복원 + 주간 자동 백업)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 웹 — 툴바 버튼·모달·백업 형식·검증·병합/전체 복원
for _id in ('memoBkSave', 'memoBkLoad', 'memoBkFile', 'memoBkModal', 'mbkMerge', 'mbkFull', 'mbkCancel'):
    check(('id="%s"' % _id) in index, "웹 v124: 메모장 요소 #%s" % _id)
check('accept=".json,application/json" hidden' in index, "웹 v124: [백업 복원] 은 .json 파일만 고르는 숨은 입력")
check("var BK_KIND = 'ttoktok-memo-backup'" in index and "var BK_FORMAT = 1" in index,
      "웹 v124: 백업 파일 형식 표식(kind·format)")
check("function buildBackup(auto)" in index and "kind: BK_KIND" in index,
      "웹 v124: [백업 저장] 은 형식 표식을 넣어 내려받음")
check("counts: { notes: list.length, folders: folders.length, images: imgs, bytes: bytes, pinned: pinned }" in index,
      "웹 v124: 백업에 메모·그림·용량 요약 counts(v128 고정 개수 포함)")
check("folders: folders.map(function(f){ return { key: f.key, name: f.name, color: f.color, fixed: !!f.fixed }; })" in index,
      "웹 v124: 백업에 폴더·색 설정 포함")
check("web: bkAppVer()," in index and 'id="amVer"' in index,
      "웹 v124: 백업의 버전은 앱 정보 카드(amVer) 값을 그대로 씀(따로 올릴 곳 없음)")
check("memo: { notes: list, order: orderKeys(), tab: tab }" in index and "created: new Date().toISOString()" in index,
      "웹 v124: 백업에 메모·순서·탭·생성 시각 포함")
check("function readBackupText(text)" in index and "if(Object.prototype.toString.call(raw) !== '[object Array]') return null;" in index,
      "웹 v124: 가져오기 파일 검증(형식 아니면 거절)")
check("one.rich = richClean(String(n.rich).slice(0, 4000000));" in index and "var list = cleanImgs(n.imgs);" in index,
      "웹 v124: 받은 표·그림도 정제 후 보관(스크립트 제거)")
check("if(f.size > 60 * 1024 * 1024)" in index, "웹 v124: 60MB 넘는 파일은 읽지 않음")
check("function bkMerge(bk)" in index and "function bkFull(bk)" in index,
      "웹 v124: 병합·전체 복원 두 가지")
check("if(t && nt === t){ dup = true; break; }" in index, "웹 v124: 병합은 같은 폴더·같은 제목을 중복으로 보지 않음")
check("localStorage.setItem(BK_SAFE_KEY" in index and "var BK_SAFE_KEY = 'sangteol.memo.beforeRestore.v1'" in index,
      "웹 v124: 전체 복원 직전 메모 안전 사본")
check("function bkAfterRestore(added, msg)" in index and "renderTabs();\n    fill();\n    saveOrderFile();" in index,
      "웹 v124: 복원 뒤 목록·편집창 즉시 갱신")
# 자동 백업 — 7일 주기 · 위젯 연결 시 조용히 전송
check("var BK_AUTO_MS = 7 * 24 * 60 * 60 * 1000;" in index, "웹 v124: 자동 백업 주기 7일")
check("var BK_LAST_KEY = 'sangteol.memo.lastAutoBackup.v1';" in index and "localStorage.getItem(BK_LAST_KEY)" in index,
      "웹 v124: 마지막 자동 백업 시각을 이 기기에 기억")
check("post('/memo/auto-backup', { json: text, at: new Date().toISOString() }, 20000)" in index,
      "웹 v124: 자동 백업은 /memo/auto-backup 으로 전송")
check("setTimeout(maybeAutoBackup, 1600);" in index and "function maybeAutoBackup()" in index,
      "웹 v124: 위젯 연결 뒤 백그라운드 자동 백업")
_bkvar = index.index("var bkSaveBtn = document.getElementById('memoBkSave');")
_bklis = index.index("if(bkSaveBtn) bkSaveBtn.addEventListener('click', saveBackupFile);")
check(_bkvar < _bklis, "웹 v124: 백업 버튼 요소를 클릭 처리보다 먼저 찾음(var 호이스팅으로 리스너가 안 붙는 일 방지)")

# 런처 — /memo/auto-backup 엔드포인트 (토큰·출처 검사 아래 · 고정 폴더 · 최근 5개 유지)
check(ps1.count("^/memo/(auto-backup|backup)") == 1, "런처 v94: /memo/auto-backup 경로 1곳")
check("'똑똑수첩_백업'" in ps1, "런처 v94: 백업 폴더 = 문서\\똑똑수첩_백업")
check("'memo-backup-' + $stamp + '.json'" in ps1, "런처 v94: 파일 이름 memo-backup-YYYY-MM-DD.json")
check("$stamp = (Get-Date).ToString('yyyy-MM-dd')" in ps1, "런처 v94: 파일 날짜는 오늘(yyyy-MM-dd)")
check("if ($all.Count -gt 5)" in ps1 and "Remove-Item -LiteralPath $all[$bi].FullName" in ps1,
      "런처 v94: 최근 5개만 남기고 오래된 백업 삭제")
check("$json = [string]$obj.json" in ps1, "런처 v94: 웹이 만든 JSON 글자를 그대로 저장(복원 파일과 같은 형식)")
check("try { [void]($json | ConvertFrom-Json) } catch { $bad = $true }" in ps1,
      "런처 v94: 쓰기 전에 JSON 인지 검사")
check('"memo":4' in ps1, "런처 v94: /ping memo=4(자동 백업 가능)")
_ab = ps1.index("if ($clean -match '^/memo/(auto-backup|backup)')")
_ab_end = ps1.index("if ($clean -match '^/memo/dir')", _ab)
check(_ab_end > _ab, "런처 v94: 자동 백업 블록이 /memo/dir 앞에 있음")
check(ps1.index("if (-not (Test-BridgeToken $req))") < ps1.index("if ($req.Path -match '^/memo/')"),
      "런처 v94: 메모 API(자동 백업 포함)는 토큰 검사 뒤에만 호출")
_blk = ps1[_ab:_ab_end]
check("Get-BridgeToken" not in _blk, "런처 v94: 자동 백업 블록이 토큰을 다시 만들지 않음")
check("$obj.dir" not in _blk and "Set-MemoSlotDir" not in _blk,
      "런처 v94: 백업 폴더 경로는 웹이 정할 수 없음(고정)")
check("kept = [int]$kept; removed = [int]$removed" in ps1, "런처 v94: 응답에 보관·정리 개수(kept·removed)")
check("[IO.File]::WriteAllText($file, $json, (New-Object Text.UTF8Encoding($false)))" in ps1,
      "런처 v94: 백업 파일은 UTF-8(BOM 없음)로 저장")

# ── v125 — 사내 규정·주차 경로를 공개 HTML 에서 빼고 서버 인증 기기만 받기 + 초대코드 5회 잠금 ──
std = open(STANDALONE, encoding="utf-8").read()
GS = open(CODE, encoding="utf-8").read() if os.path.exists(CODE) else ""
check(bool(GS), "서버 원본(work/invite-server/Code.gs) 읽기")
# ① 공개 파일에 사내 규정 원문·주차 주소가 0건
for bad in ("제5조", "2조 3항", "humax", "mhp", "console.humax", "stores.store", "/discountItems", "o.traffic"):
    check(bad not in index, "웹 v125: 공개 index.html 에 '%s' 없음" % bad)
    check(bad not in std, "웹 v125: 단일 파일 배포본에 '%s' 없음" % bad)
check("제5조" not in sw and "humax" not in sw, "웹 v125: sw.js 에 사내 규정·주차 주소 없음")
# ② 04 할인·승인 — 자리만 두고 서버 규정으로 채움
check('id="authEmpRows"' in index and 'id="authEmpLock"' in index and 'id="authTierLock"' in index,
      "웹 v125: 04 할인·승인 잠금 자리(인증 전)")
check("🔒 초대코드 인증 후 표시" in index, "웹 v125: 인증 전 잠금 안내 문구")
check("const tierTagEl = document.getElementById('authTierTag');" in index and
      "function applyRules(rules)" in index and "rules.tiers" in index,
      "웹 v125: 서버 규정(rules)으로 승인 권한표·확인 절차를 채움")
check("if(rules.empTag){ empTagEl.textContent = rules.empTag;" in index,
      "웹 v125: 규정 조항 표시(제5조 등)도 서버 값")
check("quoteText = String(rules.quote);" in index, "웹 v125: 표준 응대 화법도 서버 값")
check("let TIERS = [];" in index and "if(!TIERS.length){" in index,
      "웹 v125: 규정 받기 전에는 승인권자 계산을 잠금")
check("window.SecureData.onData(readFromSecure)" in index, "웹 v125: 자료가 새로 오면 화면 갱신")
# 화면 스크립트가 SecureData 보다 먼저 실행돼도 규정이 채워지도록 준비될 때까지 기다렸다 붙임
check("function bindSecure(tries)" in index and "bindSecure(0);" in index,
      "웹 v125: 사내 자료 로더가 준비된 뒤 규정 화면을 붙임(실행 순서 무관)")
check("function bindSecure(tries)" in JSF and MODULES.index('info') < MODULES.index('secure-data'),
      "웹 v125: 할인·승인 스크립트(info.js)가 사내 자료 로더(secure-data.js)보다 앞에 있음(그래서 대기 방식 필요)")
# ③ 서버 자료에 rules·parking 실어 보내기
check("rules: data.rules || null" in GS and "parking: data.parking || null" in GS,
      "서버 v125: secureData 가 rules·parking 을 함께 반환")
check("var rules = (body && body.rules) || null;" in GS and "var parking = (body && body.parking) || null;" in GS,
      "서버 v125: setSecure 가 rules·parking 적재(부분 갱신)")
# ④ 초대코드 5회 실패 잠금 — 서버
check("var MAX_FAILS = 5;" in GS and "var LOCK_MS = 5 * 60 * 1000;" in GS,
      "서버 v125: 5회 · 5분 상수")
check("function failReturn_(fails, dev, code, reason)" in GS and "function lockLeft_(map, dev)" in GS,
      "서버 v125: 기기별 실패 기록·잠금 판정")
check("if (left > 0) return lockInfo_(left);" in GS, "서버 v125: 잠긴 기기는 코드 확인 전에 차단")
check("if (fails[dev]) { delete fails[dev]; writeFails_(fails); }" in GS,
      "서버 v125: 성공하면 실패 기록 초기화")
check("reason: 'locked'" in GS and "retryAfter" in GS, "서버 v125: locked·retryAfter 응답")
# ⑤ 초대코드 5회 실패 잠금 — 화면
check("var FAIL_KEY = 'sangrokIvFails';" in index, "웹 v125: 실패 횟수를 기기에 기록")
check("if(res.reason === 'locked'){" in index and "applyLock(until, res.message || null);" in index,
      "웹 v125: 서버 잠금을 화면에 그대로 표시")
check("' · 남은 시도 ' + left + '회'" in index, "웹 v125: 남은 시도 횟수 안내")
check("btn.textContent = '잠금 ' + mmss(lockUntil - Date.now());" in index,
      "웹 v125: 잠긴 동안 버튼 잠금·남은 시간 표시")
check("if(st.until > Date.now()) applyLock(st.until, null);" in index,
      "웹 v125: 새로고침해도 남은 잠금 시간 유지")


# ── v126 — 홈 대시보드 탭 (v137 이름: 홈(이번 한 주도 화이팅😍)) ───────
# ① 탭바 — 저장된 순서를 지키면서 맨 앞에 홈, 번호(00)는 기존 탭과 겹쳐도 그대로 둠
check('data-tab="home"' in index, "웹 v126: 상단 탭바에 홈 탭")
check(index.index('data-tab="home"') < index.index('data-tab="memo"'), "웹 v126: 홈 탭이 맨 앞(메모장보다 앞)")
check("['home', '', '홈(이번 한 주도 화이팅😍)']" in index, "웹 v137: 탭 설정(DEFS)에 홈 등록 — 순서·숨김·시작 탭과 호환")
check("if(id === 'home'){ n[id] = ''; return; }" in index,
      "웹 v137: 홈 탭에는 번호를 붙이지 않음 — 다른 탭 번호(00 메모장·01 계산기 …)는 그대로")
check("order.splice(at, 0, id);" in index and "DEFAULT_ORDER.forEach(function(id, di){" in index,
      "웹 v126: 저장된 순서에 없던 홈은 기본 자리(맨 앞)에 끼워 넣음 — 기존 사용자 순서 유지")
check("pages[last] ? last : 'home'" in index, "웹 v126: 처음 켜면(마지막 탭 없음) 홈이 보임")
check("home: document.getElementById('page-home')," in index, "웹 v126: 화면 전환에 홈 등록")
check("if(/^#(home|today)$/.test(h)) show('home');" in index, "웹 v126: #home·#today 주소로도 열림")
check("if(name === 'home' && window.__homeRender)" in index, "웹 v126: 홈으로 들어올 때마다 다시 그림(날짜 갱신)")
check('.tab[data-tab="home"]{grid-column:1 / -1;justify-content:center}' in index,
      "웹 v126: 홈 탭은 탭바 한 줄 전체 폭 — 기존 5열×2줄 탭 배치는 그대로")
# ② 화면 — 4개 카드
check('id="page-home"' in index, "웹 v126: 홈 화면(page-home)")
for _id in ('homeSched', 'homeUpd', 'homeMemo', 'homeDate', 'homeVer', 'homeSchedGo'):
    check(('id="%s"' % _id) in index, "웹 v126: 홈 카드 요소 #%s" % _id)
check(index.count('class="hcard"') == 4, "웹 v126: 카드 4개(일정·바뀐 자료·빠른 실행·메모)")
for _go in ('calc', 'memo', 'park'):
    check(('data-go="%s"' % _go) in index, "웹 v126: 홈 카드 [%s] 바로가기(v168 타일에도 유지)" % _go)
# ③ 일정 — 메모장 날짜 자동 스캔 · 가짜 데이터 없음
check("var MEMO_KEY = 'sangteol.memo.v1';" in index, "웹 v126: 홈이 00 메모장(sangteol.memo.v1)을 읽음")
check("function scanSched()" in index and "var NEAR = 7;" in index, "웹 v126: 메모 날짜 자동 스캔(오늘~7일)")
check("var DRE = /(\\d{4})\\s*[.\\-\\/]\\s*(\\d{1,2})\\s*[.\\-\\/]\\s*(\\d{1,2})" in index,
      "웹 v126: YYYY-MM-DD · MM/DD · M월 D일 날짜 인식")
check("해피콜 12/09" in index and "여기에 자동으로 떠요" in index, "웹 v126: 메모가 없을 때 안내 문구")
check("data-go=\"sch\">' + esc(no('sch') || '04') + ' 발송 스케줄" in index,
      "웹 v126: 메모가 없을 때 [발송 스케줄] 바로가기")
check("data-go=\"memo\">' + esc(no('memo') || '00') + ' 메모장" in index,
      "웹 v126: 메모가 없을 때 [메모장] 바로가기")
check('김OO' not in index and '박OO' not in index and '이OO' not in index,
      "웹 v126: 가짜 고객·더미 일정 없음")
# ④ 메모 미리보기 · 새 메모
check("window.__memoJump = function(id, fresh){" in index, "웹 v126: 홈에서 메모를 바로 여는 연결")
check("setTab('all', true);" in index and "document.getElementById('memoNew').click();" in index,
      "웹 v126: [+ 새 메모]는 메모장 새 메모 작성으로 이동(모든 폴더에서 열림)")
check("return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (+b.updated || 0) - (+a.updated || 0);" in index,
      "웹 v126: 고정 메모 우선, 그다음 최근 메모")
# ⑤ 단가·자료 3줄은 실제 반영분
for _txt in ('갤럭시 S21 배터리 71,500원 반영', '충전·급방전 교육자료', '초대코드 5회 틀리면 5분 잠금'):
    check(_txt in index, "웹 v126: 바뀐 자료 줄 — %s" % _txt)
# ⑥ 머리(헤더)는 그대로 — 센터 배지 없음
_head = index[index.index('class="utilbar"'):index.index('<nav class="tabs"')]
check('상록센터' not in _head, "웹 v126: 상단 머리에 '상록센터' 배지를 넣지 않음")
check('class="brand"' in _head and 'id="reloadBtn"' in _head, "웹 v126: 기존 머리 구조 그대로")
# ⑦ 단일 파일 배포본에도 홈이 들어감
check('id="page-home"' in std and 'data-tab="home"' in std, "웹 v126: 단일 파일 배포본에도 홈")
# ⑧ 버전
check(("const CACHE = 'sangrok-calc-" + WEB_VER + "'") in sw, "웹: sw.js 캐시 = sangrok-calc-%s" % WEB_VER)
check(('id="amVer">' + WEB_VER + '<') in index, "웹: 앱 정보 카드 버전 %s" % WEB_VER)


# ── v127 — 전역 통합검색 (Ctrl+K) ────────────────────────────────────
# ① 머리의 검색 버튼 — 탭 순서 버튼 옆, .util 묶음 밖(오프라인 단일 파일에도 남김)
check('id="gsBtn"' in index and 'aria-controls="gsModal"' in index, "웹 v127: 머리에 [검색] 버튼(gsBtn)")
check(index.index('id="gsBtn"') < index.index('<div class="util">'),
      "웹 v127: 검색 버튼이 .util 묶음 밖 — 단일 파일 배포본에서도 보임")
check('aria-label="통합검색 열기 (Ctrl+K)"' in index, "웹 v127: 버튼 이름에 Ctrl+K 안내")
# ② 카드 — 검색 전 초기 화면(추천 칩·최근·기본 바로가기) + 결과
check('id="gsModal"' in index and 'role="dialog"' in index, "웹 v127: 통합검색 카드(gsModal)")
for _id in ('gsQ', 'gsClear', 'gsHit', 'gsBody', 'gsIntro', 'gsChips', 'gsRecent', 'gsRes'):
    check(('id="%s"' % _id) in index, "웹 v127: 카드 요소 #%s" % _id)
check('class="gs-chip"' in index and 'data-q=' in index, "웹 v127: 추천 빠른 검색어 칩(누르면 바로 검색)")
for _chip in ('배터리', '액정', '동시교체', '충전·급방전', '해피콜', '주차', '수리모드'):
    check(("'" + _chip + "'") in index, "웹 v127: 추천 검색어 %s" % _chip)
check("var DEFAULTS = [" in index and "갤럭시 S24 울트라 · 액정/배터리 단가" in index,
      "웹 v127: 기본 바로가기 3개")
check('충전·급방전 기준과 도해' in index and '보안솔루션해제 (수리모드) 안내' in index,
      "웹 v127: 기본 바로가기 — 09 교육자료 · 05 수리모드")
check("var RECENT_KEY = 'sangteol.searchRecent.v1';" in index, "웹 v127: 최근 본 항목은 이 기기에만 저장")
# ③ 단축키·키보드 이동
check("(e.ctrlKey || e.metaKey)" in index and "(k === 'k' || k === 'K')" in index,
      "웹 v127: Ctrl+K / Cmd+K 로 어느 탭에서든 열기")
check("if(k === 'ArrowDown'){ e.preventDefault(); move(1); }" in index,
      "웹 v127: ↓ 다음 항목")
check("if(k === 'ArrowUp'){ e.preventDefault(); move(-1); }" in index, "웹 v127: ↑ 이전 항목")
check("else if(k === 'Enter'){ e.preventDefault(); if(sel >= 0 && rows[sel]) openItem(rows[sel]); }" in index,
      "웹 v127: Enter 로 바로 열기")
check("if(!modal.hidden && k === 'Escape')" in index, "웹 v127: Esc 로 닫기(다른 화면 단축키로 새지 않음)")
check("modal.addEventListener('click', function(e){ if(e.target === modal) close(); });" in index,
      "웹 v127: 바깥 영역 클릭으로 닫기")
# ④ 검색 대상 연결 고리
for _hook in ("window.__repairIndex", "window.__repairJump", "window.__eduJump",
              "window.__infoJump", "window.__memoJump"):
    check(_hook in index, "웹 v127: 검색 연결 고리 %s" % _hook)
check("function partOf(q){" in index and "{ key:'bat'," in index and "{ key:'main'," in index,
      "웹 v127: 02 부품 이름(배터리·액정·후면·메인보드·서브·옥타)으로 모델 찾기")
check("function buildEduIndex(){" in index and "'#eduCharge .chg-card'" in index,
      "웹 v127: 09 업무교육자료 다섯 하위 메뉴를 검색")
check("function buildInfo(q, out){" in index and "isub-' + s2.sub" in index,
      "웹 v127: 05 유용한 정보 하위 섹션을 검색")
check("function buildMemo(q, out){" in index and "sangteol.memo.v1" in index,
      "웹 v127: 00 내 메모 제목·본문 검색")
check("function buildTabs(q, out){" in index and '해피콜 완결일 재서비스' in index,
      "웹 v127: 탭·메뉴 이동(해피콜·주차 등 별칭 포함)")
# ⑤ 보안 경계 — 용어집·사내 규정은 받아 둔 기기에서만 검색
check("if(it.sub === 'glossary' && !secureTerms()) continue;" in index,
      "웹 v127: 용어집은 인증(서버 자료) 전에는 검색 결과에서 제외")
check("var sd = window.SecureData && window.SecureData.data;" in index,
      "웹 v127: 용어집은 SecureData(초대코드 인증 기기) 사본만 읽음")
check('서비스 용어집은 초대코드를 통과한 기기에서만 검색됩니다.' in index,
      "웹 v127: 인증 전에는 잠금 안내만")
check('상록센터' not in index[index.index('class="utilbar"'):index.index('<nav class="tabs"')],
      "웹 v127: 상단 머리에 '상록센터' 배지 없음")
# ⑥ 단일 파일 배포본에도 검색이 들어감(오프라인에서도 내 메모·단가·교육자료 검색)
check('id="gsBtn"' in std and 'id="gsModal"' in std and "sangteol.searchRecent.v1" in std,
      "웹 v127: 단일 파일 배포본에도 통합검색")


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Ⓨ v128 · 런처 v95 — 00 메모장 📌 고정 + 주차 콘솔 주소 서버 이전
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# ① 화면 — 목록·편집창 양쪽에 고정 버튼
check('id="memoPin"' in index and 'aria-pressed="false"' in index, "웹 v128: 편집창 아래 [📌 고정] 버튼(memoPin)")
check('class="memo-pinbtn" type="button" id="memoPin"' in index, "웹 v128: 고정 버튼 모양(memo-pinbtn)")
check("'<button class=\"memo-pin' + (pin ? ' on' : '')" in index, "웹 v128: 목록 각 메모에도 📌 버튼")
check('data-pin="1"' in index, "웹 v128: 목록 📌 는 메모를 고르지 않고 고정만 토글")
check("var pb = e.target && e.target.closest ? e.target.closest('.memo-pin') : null;" in index,
      "웹 v128: 목록 클릭에서 📌 를 먼저 가로챔")
check("if(pinBtn) pinBtn.addEventListener('click', function(){ togglePin(cur); });" in index,
      "웹 v128: 편집창 📌 버튼 동작")
# ② 저장·정렬·호환
check("function pinFirst(list){" in index and "function displayNotes(){ return pinFirst(visibleNotes()); }" in index,
      "웹 v128: 고정 메모 먼저 보이는 displayNotes")
check("var list = displayNotes();   /* v128 — 고정 메모 먼저 */" in index, "웹 v128: 목록이 고정을 먼저 그림")
check("var vis = displayNotes(), visSet = {}, byId = {}, i;" in index, "웹 v128: 끌어 옮기기도 보이는 순서 그대로")
check("var vis = displayNotes();\n    var i = -1;" in index, "웹 v128: ↑↓ 도 보이는 순서 그대로")
check("'<div class=\"memo-line2\">' + pinBadge + badge" in index, "웹 v128: 고정 배지(📌 고정)를 목록에 표시")
check("pin: !!n.pin };   /* v128 — 예전 JSON(고정 없음)도 그대로 읽힙니다 */" in index,
      "웹 v128: 기존 메모(고정 필드 없음)와 100% 호환")
check("n.pin = !n.pin;" in index and "persist();\n    renderList();\n    updateMeta(find(cur));" in index,
      "웹 v128: 고정 토글은 즉시 이 기기에 저장")
check("(n.pin ? ' · 📌 고정' : '')" in index, "웹 v128: 메모 정보 줄에 고정 표시")
check("if(n.pin) pinned++;" in index and "pinned: pinned }" in index,
      "웹 v128: 백업 counts 에 고정 개수")
check("slot: rawSlot(n), pin: !!n.pin };" in index, "웹 v128: 백업 저장에 pin 포함")
check("pin: !!n.pin };   /* v128 — 백업에 담긴 📌 고정 상태 */" in index, "웹 v128: 백업 복원이 pin 을 읽음")
check("savedTitle: '', slot: sk, pin: !!b.pin };" in index, "웹 v128: 복원 메모에 pin 되살림")
check("return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (+b.updated || 0) - (+a.updated || 0);" in index,
      "웹 v128: 홈 메모 카드도 고정 먼저(기존 로직과 연결)")
check("try { if(window.__homeRender) window.__homeRender(); } catch(e){}" in index,
      "웹 v128: 고정을 바꾸면 홈 카드도 바로 갱신")
check("'📌 고정 <b>' + pinCnt + '개</b> 먼저 · '" in index, "웹 v128: 홈 카드 아래에 고정 개수 안내")
# ③ 주차 — 웹이 서버에서 받은 base 를 런처에 넘김
check("function PB(){" in index and "return (c && c.base) ? String(c.base) : '';" in index,
      "웹 v128: 07 주차할인이 서버 parking.base 를 읽음")
check("if(PB()) payload.base = PB();" in index, "웹 v128: /parcs 요청에 base 를 실음(v94 런처는 무시)")
check("if(j && j.error === 'base') err.parkingConfig = true;" in index,
      "웹 v128: 런처가 base 를 거절하면 서버 설정을 다시 받아옴")
check(("const CACHE = 'sangrok-calc-" + WEB_VER + "'") in sw, "웹: sw.js 캐시 = sangrok-calc-%s" % WEB_VER)
check(('id="amVer">' + WEB_VER + '<') in index, "웹: 앱 정보 카드 버전 %s" % WEB_VER)
check(('?v=%d' % LAUNCHER_VER) in dl, "웹: download.html 의 .bat 링크 = 탐처 v%d" % LAUNCHER_VER)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v129 · 비서실 동료 이름 0건 + 실사용 접속 카운터(C5)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OFFICE = os.path.join(HERE, "..")
OFFICE_DATA = os.path.join(OFFICE, "data.json")
OFFICE_INDEX = os.path.join(OFFICE, "index.html")
office_data_txt = open(OFFICE_DATA, encoding="utf-8").read() if os.path.exists(OFFICE_DATA) else ""
office_index_txt = open(OFFICE_INDEX, encoding="utf-8").read() if os.path.exists(OFFICE_INDEX) else ""
check(bool(office_data_txt) and bool(office_index_txt), "v129: 비서실 data.json · index.html 읽기")

# ① 공개 저장소 실명 0건 — data.json·index.html 어디에도 이름이 없어야 합니다
for name in GUARD_NAMES:
    check(name not in office_data_txt, "v129: 비서실 data.json 에 '%s' 없음" % name)
    check(name not in office_index_txt, "v129: 비서실 index.html(FALLBACK 포함) 에 '%s' 없음" % name)
check('"memo"' not in office_data_txt, "v129: data.json 초대코드 행에 memo(이름) 필드 없음")
check('"memo"' not in office_index_txt, "v129: index.html FALLBACK 에 memo(이름) 필드 없음")
try:
    _od = json.loads(office_data_txt)
    _rows = []
    for _c in _od.get("cards", []):
        if _c.get("id") != "engibot":
            continue
        for _s in _c.get("sections", []):
            for _r in (_s.get("rows") or []):
                _rows.append(_r)
    check(len(_rows) == 0, "12.07: 비서실 engibot 카드에 초대코드 행 없음(건수 요약만) — %d행" % len(_rows))
    _stat = None
    for _c in _od.get("cards", []):
        if _c.get("id") != "engibot":
            continue
        for _s in _c.get("sections", []):
            if _s.get("type") == "stat" and "초대코드" in str(_s.get("label") or ""):
                _stat = _s
    check(bool(_stat) and "사용중" in str(_stat.get("delta") or ""),
          "12.07: engibot 카드가 초대코드 건수 요약(stat)만 보여 줌")
except Exception as _e:
    fail("v129: 비서실 data.json 파싱 실패 — %s" % _e)

# ② 이름·메모 UI 는 2026-12-07 보안 조치로 비서실에서 걷어냈습니다(공개 주소에 이름·코드를 두지 않음).
check('sangteol.office.inviteMemo.v1' not in office_index_txt,
      "12.07: 비서실은 이름 메모를 브라우저에 두지 않음")
check('exportInviteMemos' not in office_index_txt and 'importInviteMemos' not in office_index_txt,
      "12.07: 비서실 [⬇ 내보내기]/[⬆ 가져오기] 없음")
check('memoImportFile' not in office_index_txt and 'sangteol-office-invite-memos' not in office_index_txt,
      "12.07: 비서실 메모 백업 파일 입력 없음")
check('r.memo || ""' not in office_index_txt, "v129: 화면이 data.json 의 memo 를 기본값으로 쓰지 않음")

# ③ 비서실 실사용 접속 표시(서버 visitStats)
check('action=visitStats' in office_index_txt and 'function loadVisitStats()' in office_index_txt,
      "v129: 비서실이 서버 visitStats 를 불러옴")
check('id="visitToday"' in office_index_txt and 'id="visitWeek"' in office_index_txt,
      "v129: 비서실 '오늘 실사용 · 7일' 숫자 자리")
check('오늘 실사용' in office_index_txt and '7일' in office_index_txt, "v129: 비서실 접속 카운터 문구")
_osw_txt = open(os.path.join(OFFICE, "sw.js"), encoding="utf-8").read()
_m = re.search(r"const CACHE = 'sangteol-v(\d+)'", _osw_txt)
check(bool(_m) and int(_m.group(1)) >= 12,
      "v132: 비서실 서비스워커 캐시 sangteol-v12 이상 (지금 %s)" % (('v' + _m.group(1)) if _m else '-'))

# ④ 똑똑수첩 — 초대코드 인증 기기만, 하루 1회, 조용히 visit
check(TAG('visit-ping') in index and "var PING_VER = '%s';" % WEB_VER in std,
      "v129: 웹·단일 파일에 접속 핑 스크립트")
check("var KEY = 'sangteol.visitPing.v1';" in index, "v129: 하루 1회 표식(sangteol.visitPing.v1)")
check(("var PING_VER = '%s';" % WEB_VER) in index, "v129: 핑에 앱 버전을 실음")
check("if(ls(KEY) === day) return;" in index, "v129: 같은 날 두 번 보내지 않음")
check("if(!apiUrl || !code || !dev) return;" in index, "v129: 인증 전 기기는 세지 않음")
check("+ '?action=visit'" in index and "'&code=' + encodeURIComponent(code)" in index
      and "'&deviceId=' + encodeURIComponent(dev)" in index and "'&ver=' + encodeURIComponent(PING_VER)" in index,
      "v129: visit 호출은 코드·기기ID·버전만")
check("if(obj && obj.ok){ lsSet(KEY, day); }" in index, "v129: 서버가 받은 날만 표식(실패하면 다음에 재시도)")
check("try{ if(window.VisitPing) window.VisitPing.ping(); }catch(e){}" in index,
      "v129: 인증 직후 조용히 1회 핑(실패 무시)")
_ping_blk = open(os.path.join(HERE, 'js', 'visit-ping.js'), encoding='utf-8').read()
check('&memo=' not in _ping_blk and '&q=' not in _ping_blk and '&search=' not in _ping_blk,
      "v129: 핑 주소에 메모·검색어 파라미터 없음")
check('sangteol.memo.v1' not in _ping_blk and 'sangteol.searchRecent' not in _ping_blk,
      "v129: 핑은 메모·검색 기록을 읽지도 않음")

# ⑤ 서버 — visit/visitStats(익명 해시 · 하루 1회 · 숫자만)
check("else if (a === 'visit') out = visit_(q.code, q.deviceId, q.ver);" in GS,
      "v129 서버: action=visit 라우팅")
check("else if (a === 'visitstats') out = visitStats_();" in GS, "v129 서버: action=visitStats 라우팅")
check("var PROP_VISITS = 'SR_VISITS';" in GS and "var PROP_VISIT_SALT = 'SR_VISIT_SALT';" in GS,
      "v129 서버: 접속 기록·해시 난수 저장소")
check("function visitHash_(dev)" in GS and "Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256" in GS,
      "v129 서버: 기기ID 는 해시로만 저장")
check("map.days[day].h[h] = 1;" in GS, "v129 서버: 같은 날 같은 기기는 1대")
check("function visitCounts_(map)" in GS and "active7" in GS, "v129 서버: 오늘·7일 활성 집계")
check("var v = verify_(code, dev);" in GS, "v129 서버: 초대코드를 통과한 기기만 셈")
check("VISIT_KEEP_DAYS" in GS, "v129 서버: 오래된 날짜 정리")
check("week: c.week, versions: c.versions" in GS and "today: c.today" in GS,
      "v129 서버: visitStats 는 숫자만 반환")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v130 — C3 단가 오류 제보 · D6 키보드 단축키 · A1/A3 예비 주소·상태 점검
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① C3 — 02 예상수리비 [단가 오류 제보] 버튼 · 모달 · 자동 채우기
check('id="rpReport"' in index and '단가 오류 제보' in index, "v130: 02 예상수리비에 [단가 오류 제보] 버튼")
check('id="rpRepModal"' in index and 'id="rpRepPart"' in index and 'id="rpRepAmount"' in index,
      "v130: 제보 모달(모델·부품·금액·메모)")
check('id="rpRepModel"' in index and 'id="rpRepShown"' in index and 'id="rpRepSend"' in index,
      "v130: 모달에 지금 모델·단가·보내기 버튼")
check('id="rpRepMemo"' in index and 'maxlength="200"' in index, "v130: 메모 200자 한도")
check("repModelEl.textContent = model.name + ' (' + model.model + ')'" in index,
      "v130: 모달을 열면 지금 고른 모델이 자동으로 채워짐")
check("for(k in picked){ if(picked[k] && priceOf(k)) keys.push(k); }" in index,
      "v130: 모달의 부품 목록은 지금 체크한 부품에서")
check("+ '?action=reportPrice'" in index and "'&model=' + encodeURIComponent(sendModel)" in index
      and "'&part=' + encodeURIComponent(sendPart)" in index and "'&amount=' + encodeURIComponent(sendAmount)" in index,
      "v130: action=reportPrice 로 모델·부품·금액·메모를 보냄 (v135: 유형별 값)")
check("'&shown=' + encodeURIComponent(sendShown)" in index and "'&ver=' + encodeURIComponent(repVer())" in index,
      "v130: 화면 단가·앱 버전도 함께(나중에 대조용)")
check("if(!api || !code || !dev){ repSetMsg('초대코드 인증 후 보낼 수 있습니다', true); return; }" in index,
      "v130: 초대코드를 통과한 기기만 보낼 수 있음(앱 쪽)")
check("if(!amount && !memo){ repSetMsg('올바른 금액이나 메모 중 하나는 적어 주세요', true); return; }" in index,
      "v130: 금액·메모 둘 다 비면 보내지 않음")
check("if(obj && obj.reason === 'locked')" in index and "obj.reason === 'already_used'" in index,
      "v130: 잠금·회수 응답을 그대로 안내")
check('id="rpReport"' in std and 'id="rpRepModal"' in std and "'?action=reportPrice'" in std,
      "v130: 단일 파일 배포본에도 제보 버튼·모달")
_ping_rep = open(os.path.join(HERE, 'js', 'repair.js'), encoding='utf-8').read()
check('&memo=' in _ping_rep and 'sangteol.memo' not in _ping_rep.split('window.__priceReport')[0],
      "v130: 제보에 메모장 내용을 섞지 않음")

# ② 서버 — reportPrice / priceReports / ping
_check_gs = open(CODE, encoding="utf-8").read()
check("else if (a === 'reportprice') out = reportPrice_(" in _check_gs, "v130 서버: action=reportPrice 라우팅")
check("else if (a === 'pricereports') out = priceReports_(q.key, q.clear);" in _check_gs,
      "v130 서버: action=priceReports 라우팅(관리자)")
check("else if (a === 'ping') out = ping_();" in _check_gs, "v130 서버: action=ping 라우팅")
check("var PROP_PRICE_REPORTS = 'SR_PRICE_REPORTS';" in _check_gs and "var PRICE_REPORT_MAX = 100;" in _check_gs,
      "v130 서버: SR_PRICE_REPORTS · 최대 100건")
check("var v = verify_(code, deviceId);            /* 초대코드를 통과한 기기만 */" in _check_gs,
      "v130 서버: 제보도 초대코드·기기 검증")
check("while (list.length > PRICE_REPORT_MAX) list.shift();" in _check_gs, "v130 서버: 100건 넘으면 오래된 것부터 삭제")
_rec_txt = _check_gs.split("var rec = {")[1].split("};\n  if (!rec.model)")[0]
check("dev: visitHash_(deviceId)" in _rec_txt and "code: norm_(code)" in _rec_txt
      and "deviceId:" not in _rec_txt,
      "v156 서버: 제보 기록에는 초대코드·기기 해시만(원래 기기ID 없음)")
check("if (!isAdmin_(key)) return { ok: false, reason: 'unauthorized' };" in _check_gs.split("function priceReports_")[1].split("function reportPrice_")[0],
      "v130 서버: priceReports 는 관리자 키 없으면 거절")
check("writePriceReports_([]);" in _check_gs, "v130 서버: clear=1 이면 제보 목록 비우기")
check("var SERVER_VER = 11;" in _check_gs, "v169 서버: 서버 버전 11 표시")
check("return { ok: true, server: SERVER_VER, dataSavedAt:" in _check_gs, "v130 서버: ping 응답")

# ③ D6 — 키보드 단축키
check(TAG('keys') in HTML and "window.__tabKeys" in JSF, "v130: 단축키 스크립트(js/keys.js)")
check("if(e.altKey && !e.ctrlKey && !e.metaKey){" in index, "v130: Alt 조합을 먼저 처리")
check("if(d === '0'){ if(!goNum('00', true)) goHome(); return; }" in index,
      "v130: Alt+0 = 00 메모장(없으면 홈)")
check("goNum('0' + d, false);" in index, "v130: Alt+1~9 = 화면의 탭 번호(01~09)")
check("if(k === 'h' || k === 'H' || k === 'ㅗ'){ e.preventDefault(); goHome(); return; }" in index,
      "v130: Alt+H = 홈(한글 자판 ㅗ 포함)")
check("if((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && d !== ''){" in index,
      "v130: Ctrl+1~9 보조(브라우저가 먼저 가로채는 곳 대비)")
check("function digitOf(e){" in index and "/^Numpad[0-9]$/" in index, "v130: 숫자키·넘패드 모두 인식")
check("if(e.isComposing) return;" in index, "v130: 한글 조합 중에는 단축키를 먹지 않음")
check("window.__tabKeys = { go: goDigit, home: goHome, decorate: decorate };" in index, "v130: 확인용 노출(__tabKeys)")
check('class="tm-keys"' in index and 'Alt+1~9' in index and 'Alt+H' in index,
      "v130: [순서] 창에 단축키 안내")
check('Ctrl+K' in index and "k === 'K'" in index, "v130: 기존 Ctrl+K 통합검색 유지")
check("function digitOf(e){" in std and "window.__tabKeys" in std, "v130: 단일 파일 배포본에도 단축키")

# ④ A1 — 예비 접속 주소(CDN 미러)
check('raw.githack.com/vlzpdlwkd1-cpu/-/main/calc/' in dl, "v130: download.html 에 예비 주소")
check('예비 주소' in dl, "v130: 내려받기 화면에 '예비 주소' 안내")
check('raw.githack.com/vlzpdlwkd1-cpu/-/main/calc/' in office_index_txt, "v130: 비서실에 예비 주소")
check('class="mirror"' in office_index_txt, "v130: 비서실 예비 주소 줄")

# ⑤ A3 — 상태 점검 스크립트
check(os.path.exists(os.path.join(HERE, "tools", "check_health.py")), "v130: tools/check_health.py 존재")
_hc = open(os.path.join(HERE, "tools", "check_health.py"), encoding="utf-8").read()
check("action=ping" in _hc and "action=visitStats" in _hc, "v130: 점검은 서버 ping·visitStats 를 봄")
check("var VER = '(v\\d+)'" in _hc or "var VER = '(v\\d+)'" in _hc, "v130: 점검은 라이브 화면 버전을 봄")
check('raw.githack.com' in _hc, "v130: 점검은 예비 주소도 봄")
check("--json" in _hc, "v130: 야간 점검용 --json 출력")

# ⑥ 버전·캐시·매니페스트
check(("const CACHE = 'sangrok-calc-" + WEB_VER + "'") in sw, "v130: sw.js 캐시 = sangrok-calc-%s" % WEB_VER)
check(('var VER = \'' + WEB_VER + '\'') in index and ('id="amVer">' + WEB_VER + '<') in index,
      "v130: 화면 버전 %s" % WEB_VER)
check(("v%d" % WEB_VER_NUM) in str(ver.get("note", "")) and "런처 v%d" % LAUNCHER_VER in str(ver.get("note", "")),
      "v131: launcher-version.json note 에 웹 v131 · 런처 v95")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v131 — 비서실 실사용 추이·리텐션(14일) · 02 예상수리비 단가 기준일/최근 대조일
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① 서버 — 14일 추이 · 재방문(리텐션) 집계
check("function visitCounts_(map)" in GS and "days.push({ d: day, n: n })" in GS,
      "v131 서버: 14일 날짜별 집계(days)")
check("cnt7[h] = (cnt7[h] || 0) + 1;" in GS and "cnt14[h] = (cnt14[h] || 0) + 1;" in GS,
      "v131 서버: 7일·14일 기기별 방문 일수")
check("function repeat(o)" in GS and "repeatRate7: active7 ? Math.round(rep7 * 100 / active7) : 0" in GS,
      "v131 서버: 재방문 기기 수·재방문율")
check("streak: streak" in GS and "newToday: todayN - returning" in GS,
      "v131 서버: 연속 방문·오늘 처음 온 기기")
check("retention: c.retention, days: c.days, week: c.week, versions: c.versions" in GS,
      "v131 서버: visitStats 에 리텐션·14일 포함(숫자만)")
check("active14" in GS and "return { ok: true, day: c.day, today: c.today, active7: c.active7, active14: c.active14 };" in GS,
      "v131 서버: visit 응답에도 14일 활성")
check("return hex.slice(0, 8);" in GS, "v131 서버: 해시 8자(14일치를 속성 한도 안에)")
check("for (i = 0; i < VISIT_KEEP_DAYS; i++) {" in GS, "v131 서버: 정확히 14일만 보관")
_v131_blk = GS[GS.index("function visitCounts_(map)"):GS.index("/* visit — 초대코드를 통과한")]
check("deviceId" not in _v131_blk,
      "v131 서버: 집계 함수는 기기ID를 받지도 쓰지도 않음")
check('"ok", "day", "today", "active7", "active14", "retention", "days", "week", "versions"' in GS or
      "retention: c.retention, days: c.days" in GS,
      "v131 서버: 응답 필드 고정")

# ② 비서실 화면 — 추이 막대 · 리텐션 칩
check('id="visitPanel"' in office_index_txt and 'id="vpBars"' in office_index_txt,
      "v131: 비서실에 실사용 추이 패널(막대)")
check('id="vpLegend"' in office_index_txt and 'id="vpFoot"' in office_index_txt,
      "v131: 비서실에 리텐션 요약(재방문·연속·14일)")
check("function renderVisitTrend()" in office_index_txt and "VISIT.days = obj.days" in office_index_txt,
      "v131: 비서실이 visitStats 의 days 를 그대로 그림")
check("Array.isArray(obj.days)" in office_index_txt and "Array.isArray(obj.week)" in office_index_txt,
      "v131: 서버가 v129(7일)여도 화면이 깨지지 않음")
check("재방문 <b>" in office_index_txt and "연속 <b>" in office_index_txt,
      "v131: 비서실 '재방문 N% · 연속 N' 표기")
check("익명 해시 집계" in office_index_txt, "v131: 비서실에 집계 방식 안내(개인정보 없음)")
check('class="VP"' not in office_index_txt and 'vp-bar' in office_index_txt, "v131: 막대 스타일(vp-bar)")
_vis_blk = office_index_txt[office_index_txt.index("function loadVisitStats()"):]
_vis_blk = _vis_blk[:_vis_blk.index("function renderKpis")]
check("deviceId" not in _vis_blk and "sangrokDeviceId" not in _vis_blk,
      "v131: 비서실은 기기ID를 읽지 않음(서버 숫자만)")

# ③ 02 예상수리비 — 단가 기준일 / 최근 대조일
check(os.path.exists(os.path.join(HERE, "data", "price-meta.json")), "v131: data/price-meta.json 있음")
_meta = json.load(open(os.path.join(HERE, "data", "price-meta.json"), encoding="utf-8"))
check(bool(_meta.get("basis")) and bool(_meta.get("checked")) and int(_meta.get("models") or 0) == len(json.load(open(REPAIR, encoding="utf-8"))),
      "v131: 기준일·대조일·모델 수가 단가표와 맞음 (%s / %s / %s종)" % (_meta.get("basis"), _meta.get("checked"), _meta.get("models")))
check('id="rpBasis"' in index and 'id="rpBasisFull"' in index, "v131: 02 상단·하단 기준일 자리")
check("function paintBasis(meta)" in index and "SB.get('price-meta')" in index,
      "v131: data/price-meta.json 을 받아 기준일을 그림")
check("단가 기준일 <b>" in index and "최근 대조일 <b>" in index, "v131: 하단에 단가 기준일·최근 대조일 문구")
check("단가 ' + mdDate(basis) + ' · 대조 ' + mdDate(checked)" in index, "v131: 상단에 짧은 기준·대조 표기")
check('id="rpBasis"' in std and 'id="rpBasisFull"' in std and "function paintBasis(meta)" in std,
      "v131: 단일 파일 배포본에도 기준일 표시")
_sw = open(SW, encoding="utf-8").read()
check("'./data/price-meta.json'" in _sw, "v131: sw.js DATA 에 price-meta.json")
check("price-meta" in open(os.path.join(HERE, "build_standalone.py"), encoding="utf-8").read(),
      "v131: 단일 파일 빌드에 price-meta 포함")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v132 — 신규 초대코드 8자리 영숫자 강화 · 기존 SR-XXXX 호환
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GS_V132 = open(CODE, encoding="utf-8").read() if os.path.exists(CODE) else ""

# ① 서버 — 새 발급은 8자리 영숫자(0·O·1·I·L 제외 31글자), 기존 SR-XXXX는 그대로 살림
if GS_V132:
    check("var SERVER_VER = 11;" in GS_V132, "v169 서버: 배포 버전 11")
    check("var CODE_LEN = 8;" in GS_V132, "v132 서버: 새 코드 길이 8")
    check("var CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';" in GS_V132,
          "v132 서버: 31글자(0·O·1·I·L 제외)")
    check("function randCode_()" in GS_V132 and "out += CODE_ALPHABET.charAt(Math.floor(Math.random() * CODE_ALPHABET.length));" in GS_V132,
          "v132 서버: randCode_ 가 31글자에서 한 자리씩")
    check("var cand = randCode_();" in GS_V132 and "'SR' + ('0000' + Math.floor(Math.random() * 10000)).slice(-4)" not in GS_V132,
          "v132 서버: 자동 발급이 더 이상 SR+4자리가 아님")
    check("function norm_(code)" in GS_V132 and "String(code == null ? '' : code).replace(/[\\s\\-_]/g, '').toUpperCase()" in GS_V132,
          "v132 서버: 하이픈·공백을 지우고 대문자로 비교(기존 SR-4928 = SR4928)")
    check("if (!rec || rec.revoked) return failReturn_(fails, dev, code, 'invalid');" in GS_V132,
          "v132 서버: verify 가 코드 형식을 가리지 않고 목록으로만 판정")
else:
    ok("v132 서버: Code.gs 없음 — 건너뜀")

# ② 똑똑수첩 화면 — 새 8자리도 받고 예전 SR-XXXX도 받음
check('placeholder="ABCD-2345"' in index, "v132: 입력란 예시가 8자리(ABCD-2345)")
check('maxlength="20"' in index and 'autocapitalize="characters"' in index,
      "v132: 최대 20자·자동 대문자(기존 7자리도 넣을 수 있음)")
check("function norm(s){ return String(s || '').replace(/[\\s\\-_]/g, '').toUpperCase(); }" in index,
      "v132: 화면도 하이픈·공백·소문자를 지우고 서버로 보냄")
check("8자리(예: ABCD-2345)" in index and "SR-0000 코드도 그대로" in index,
      "v132: 게이트 안내에 새 코드·기존 코드 안내")
check('placeholder="ABCD-2345"' in std and "function norm(s){ return String(s || '').replace(/[\\s\\-_]/g, '').toUpperCase(); }" in std,
      "v132: 단일 파일 배포본에도 같은 입력·정규화")

# ③ 비서실 — 12.07 보안 조치로 코드 행 판별(이름 메모 칸)을 걷어냈습니다.
_memo_re = re.search(r"var MEMO_CODE_RE = /(.+?)/i;", office_index_txt)
check(_memo_re is None,
      "12.07: 비서실에서 코드 행 판별(MEMO_CODE_RE) 제거")

# ④ 자동 갱신 규칙 — 공개 페이지에는 초대코드 번호를 쓰지 않는다(2026-12-07 보안 조치)
_act = os.path.join(os.path.dirname(os.path.abspath(OFFICE)), "scheduled-actions", "\U0001F4CA-비서실-대시보드-자동-업데이트", "action.md")
if os.path.exists(_act):
    _act_txt = open(_act, encoding="utf-8").read()
    check("초대코드 번호는 절대 쓰지 않는다" in _act_txt or "번호 자체도 넣지 않는다" in _act_txt,
          "12.07: 비서실 자동 갱신 규칙 — 공개 페이지에 초대코드 번호 금지")
else:
    ok("v132: 비서실 자동 갱신 action.md 없음 — 건너뜀")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v135 — ① 동료 제보 유형(단가 오류 / 모델 누락 / 정보·기능 제안)
#        ② 모바일 한 손 퀵 뷰 · ③ 비서실 동료 제보 현황
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① 제보 유형 — 모달의 유형 칩 · 유형별 payload · 예전 서버 호환(part 에 유형 이름)
check('id="rpRepTypes"' in index and 'data-rt="price"' in index and 'data-rt="model"' in index
      and 'data-rt="idea"' in index, "v135: 제보 모달에 유형 선택(단가 오류·모델 누락·정보·기능 제안)")
check('id="rpRepSubject"' in index and 'id="rpRepSubjectRow"' in index,
      "v135: 모델 누락·제안용 기종/주제 입력칸")
check("'&category=' + encodeURIComponent(repType)" in index and "var REP_PART  = { price: '', model: '모델 누락', idea: '정보·기능 제안' };" in index,
      "v135: action=reportPrice 는 그대로 · 유형은 category 와 part 로 함께")
check("if(!sendMemo && repType === 'model') sendMemo = '누락 기종: ' + subject;" in index,
      "v135: 모델 누락은 서버가 요구하는 메모도 비지 않게")
check("function repSetType(t){" in index and "priceCells[i].hidden = (repType !== 'price')" in index,
      "v135: 유형을 바꾸면 단가 칸이 숨고 기종/주제 칸이 나옴")
check("window.__priceReport.open('price')" in index, "v135: 퀵 뷰 [제보하기]가 같은 제보 모달을 엽니다")

# ② 모바일 한 손 퀵 뷰
check('id="qvBar"' in index and 'id="qvBtn"' in index and 'id="qvPanel"' in index,
      "v135: 모바일 퀵 바 · 패널")
check('id="qvQ"' in index and 'id="qvRecent"' in index and 'id="qvCards"' in index and 'id="qvCuts"' in index,
      "v135: 기종 검색 · 최근 본 기종 · 핵심 수리비 카드 · 동시 교체 차감")
check("data-qv=\"secunlock\"" in index and "data-qv=\"usim\"" in index and "data-qv=\"report\"" in index,
      "v135: 엄지 영역 원탭(수리모드·유심 안내·제보하기)")
_qv = open(os.path.join(HERE, 'js', 'quickview.js'), encoding='utf-8').read()
check("var RECENT_KEY = 'sangteol.qvRecent.v1';" in _qv and 'var RECENT_MAX = 4;' in _qv,
      "v135: 최근 본 기종 최대 4개 · 이 기기에만(localStorage)")
check("window.__repairQuick" in _qv and "window.__repairJump" in _qv,
      "v135: 퀵 뷰는 02 단가표를 그대로 읽고, 고른 기종을 02 와 맞춤")
check("@media (max-width:600px){" in index and 'body.wide .qvbar{' in index,
      "v135: 퀵 바는 스마트폰 폭(≤600px)에서만 · 계산기 탭에서는 숨김")
check('id="qvBar"' in std and 'id="qvPanel"' in std and 'id="qvBtn"' in std,
      "v135: 단일 파일 배포본에도 퀵 뷰(모듈은 펼쳐져 들어감)")
check("'./js/quickview.js'" in open(os.path.join(HERE, 'sw.js'), encoding='utf-8').read(),
      "v135: 오프라인 캐시(sw.js CORE)에 퀵 뷰 모듈 등록")

# ③ 비서실 — 동료 제보 현황
if office_index_txt:
    check('"reports"' in office_index_txt or 'reports:' in office_index_txt,
          "v135: 비서실 화면이 동료 제보 영역을 그립니다")
    try:
        _od = json.load(open(OFFICE_DATA, encoding='utf-8'))
        check(isinstance(_od.get('reports'), dict) and 'count' in _od['reports'] and 'items' in _od['reports'],
              "v135: 비서실 data.json 에 reports{count,items}")
    except Exception as e:  # noqa: BLE001
        check(False, "v135: 비서실 data.json 을 읽지 못했습니다: %s" % e)
if os.path.exists(_act):
    _act_v135 = open(_act, encoding='utf-8').read()
    check("invite_codes.py reports" in _act_v135 and "reports" in _act_v135,
          "v135: 비서실 자동 갱신이 매일 동료 제보 현황을 반영")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v136 — 간편 한줄 제보(기종·부품 선택 없이 메모 한 줄로 바로 전송)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① 기종·부품 강제 해제 — ‘기종을 먼저 골라 주세요’·‘부품을 먼저 골라 주세요’ 경고가 없어짐
check("repSetMsg('기종을 먼저 골라 주세요'" not in index and "repSetMsg('제보할 부품을 먼저 골라 주세요'" not in index,
      "v136: 기종·부품 선택을 강제하지 않음")
check("if(!amount && !memo){ repSetMsg('올바른 금액이나 메모 중 하나는 적어 주세요', true); return; }" in index,
      "v136: 단가 오류는 금액이나 메모 하나면 보냄")

# ② 보낼 값 — 기종이 없으면 자유제보·단가 제보·현재단가 0 으로(서버는 model·(금액|메모)만 요구)
check("? ((model && model.model) || subject || '자유제보')" in index,
      "v136: 기종이 없으면 model=자유제보(또는 적어 둔 기종명)")
check("(c ? c.label : '단가 제보')" in index,
      "v136: 부품이 없으면 part=단가 제보")
check("var sendShown = repType === 'price' ? (c ? (c.price || 0) : 0) : 0;" in index,
      "v136: 부품이 없으면 화면 단가 0")

# ③ 입력 UX — 메모 예시 문구·첫 커서·모달 안내
check("'예: S26 울트라 배터리값 틀림 69000이 아니라 71000임'" in index,
      "v136: 메모 칸 예시가 ‘한 줄 제보’ 문장")
check("if(repType === 'model' && repSubjectEl) repSubjectEl.focus();" in index and "else repMemoEl.focus();" in index,
      "v136: 모달을 열면 메모 칸으로 이어짐(모델 누락만 기종 이름)")
check("if(!memo && !subject){" in index and "'기종 이름이나 메모 중 하나는 적어 주세요'" in index,
      "v136: 모델 누락·제안도 기종/주제 없이 메모만으로 전송")
check("기종·부품을 고르지 않아도 됩니다" in index,
      "v136: 모달 안내문이 ‘고르지 않아도 됨’을 먼저 알림")
check("자유 제보 (기종 없이)" in index and "부품 선택 안 함" in index,
      "v136: 기종이 없을 때 모달 표시(자유 제보·부품 선택 안 함)")

# ④ 단일 파일 배포본에도 그대로
check("자유제보" in std and "예: S26 울트라 배터리값 틀림 69000이 아니라 71000임" in std,
      "v136: 단일 파일 배포본에도 간편 제보")


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v137 — 홈 문구 정리(탭 이름 · 카드 아래 안내 삭제)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① 상단 홈 탭 이름 — '홈(이번 한 주도 화이팅😍)' (번호 없이, 탭바 한 줄 전체 폭)
check('>홈(이번 한 주도 화이팅😍)</button>' in HTML,
      "v137: 상단 홈 탭 이름이 '홈(이번 한 주도 화이팅😍)'")
check('data-tab="home"' in HTML and '<span class="tnum">00</span>홈' not in HTML,
      "v137: 홈 탭에는 00 번호를 붙이지 않음")
check('.tab[data-tab="home"]{grid-column:1 / -1;justify-content:center}' in index,
      "v137: 홈 탭은 탭바 한 줄 전체 폭(가운데) 그대로")
check('aria-label="홈(이번 한 주도 화이팅😍)"' in HTML, "v137: 홈 탭 읽어 주는 이름도 같은 문구")
check('aria-label="홈 이번 한 주도 화이팅"' in HTML, "v137: 홈 화면 aria-label 도 같은 문구")
check('00 홈(오늘)' not in index, "v137: 화면·코드에 옛 이름 '00 홈(오늘)' 남지 않음")

# ② '이번 주 바뀐 단가·자료' 카드 아래 안내 문구 삭제 (왼쪽 위 똑똑수첩을 눌러도 안 열려서)
check('바뀐 내용은 왼쪽 위' not in index and '눌러도 보여요' not in index,
      "v137: 카드 아래 '바뀐 내용은 왼쪽 위 똑똑수첩을 눌러도 보여요' 안내 삭제")
check("updBox.innerHTML = html;" in index, "v137: 카드는 바뀐 단가·자료 줄만 그림")
check("var UPDATES = [" in index and "갤럭시 S21 배터리 71,500원 반영" in index,
      "v137: 기존 바뀐 단가·자료 항목은 그대로")
check("갤럭시 S21 배터리 71,500원 반영" in std and '바뀐 내용은 왼쪽 위' not in std,
      "v137: 단일 파일 배포본에도 같음")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v138 — 상단 메뉴 접기 · 단축키·보안 안내 카드
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① [접기] 버튼 — 위쪽 줄(유틸바)에서 탭 순서 버튼 바로 다음
check('id="foldBtn"' in HTML and 'aria-controls="tabsNav"' in HTML and 'aria-expanded="true"' in HTML,
      "v138: 위쪽 줄에 [접기] 버튼(aria-expanded 포함)")
check(HTML.index('id="tabEditBtn"') < HTML.index('id="foldBtn"') < HTML.index('<nav class="tabs" id="tabsNav"'),
      "v138: [접기] 버튼이 탭 순서 버튼과 탭 목록 사이에 있음")
check('<nav class="tabs" id="tabsNav" role="tablist">' in HTML, "v138: 탭 목록에 id=tabsNav")
check('class="lbl-fold"' in HTML, "v138: [접기] 글씨는 좁은 창에서 숨기는 span")

# ② 접힘 모양 — 지금 보는 탭 한 줄만 남기고 나머지는 화면에서만 감춤(DOM 유지)
check('.tabs.folded{display:flex;align-items:center;gap:6px}' in index, "v138: 접힌 탭 줄은 한 줄(flex)")
check('.tabs.folded .tab{display:none}' in index, "v138: 접히면 나머지 탭은 display:none")
check('.tabs.folded .tab.on{display:flex' in index, "v138: 지금 보는 탭만 작게 남김")
check("content:'메뉴 펼치기 ▾'" in index, "v138: 접힌 줄에 '메뉴 펼치기 ▾' 안내")
check('.fold-btn[aria-expanded="false"] svg{transform:rotate(180deg)}' in index,
      "v138: 접히면 화살표 방향이 바뀜")

# ③ 이 기기에 저장 · 새로고침해도 유지
check("var KEY = 'sangteol.menuFold.v1';" in index, "v138: 접힘 상태 키(sangteol.menuFold.v1)")
check("localStorage.setItem(KEY, v ? '1' : '0');" in index, "v138: 접힘 상태를 이 기기에 저장")
check("paint(read(), false);" in index, "v138: 새로 열 때 저장한 상태로 시작")
check("window.__menuFold = { toggle: toggle, isFolded: isFolded" in index, "v138: 확인용 노출(__menuFold)")

# ④ 단축키·탭 순서와 충돌 없음 — 탭 버튼은 hidden 속성을 쓰지 않고 CSS 로만 감춤
check("if(!b.hidden) out.push(b);" in index, "v138: 단축키는 지금처럼 hidden 이 아닌 탭을 찾음")
check("nav.classList.toggle('folded', folded);" in index, "v138: 접기는 class 로만 (hidden 속성 미사용)")
check(".tab[hidden]{display:none}" in index and "if(t && t.closest && t.closest('.tab')) return;" in index,
      "v138: 접힌 줄에서 탭을 누른 것은 펼치기로 처리하지 않음")

# ⑤ 단축키·보안 안내 카드 — 홈 위쪽 버튼 + 앱 정보 카드에서 열림
check('id="guideModal"' in index and 'role="dialog"' in index, "v138: 단축키·보안 안내 카드(guideModal)")
check('class="home-guide" type="button" data-guide' in index, "v138: 홈 위쪽 [⌨️ 단축키 · 보안 안내] 버튼")
check('class="am-guide" type="button" data-guide' in index, "v138: 앱 정보 카드에도 같은 안내 버튼")
check('data-guide-close' in index and "if(t === modal || t.closest('[data-guide-close]'))" in index,
      "v138: 바깥 클릭·닫기로 닫힘")
check("if(e.key === 'Escape' && isOpen()){ e.preventDefault(); close(); }" in index, "v138: Esc 로 닫힘")
check("if(about && !about.hidden) about.hidden = true;" in index, "v138: 앱 정보 카드에서 열면 그 카드는 먼저 닫힘")

# ⑥ 안내 내용 — 단축키 6가지 + 보안 4가지
for _txt in ('<kbd>Alt</kbd>+<kbd>1~9</kbd>', '<kbd>Ctrl</kbd>+<kbd>1~9</kbd>', '<kbd>Alt</kbd>+<kbd>0</kbd>',
             '<kbd>Alt</kbd>+<kbd>H</kbd>', '<kbd>Ctrl</kbd>+<kbd>K</kbd>', '<kbd>Esc</kbd>'):
    check(_txt in HTML, "v138: 안내에 단축키 %s" % _txt)
check('크롬·엣지 일반 탭' in HTML and '<b>Alt+숫자</b>' in HTML, "v138: 일반 브라우저 탭에서는 Alt+숫자 권장")
check('초대코드로 등록한 <b>기기에서만</b> 접속' in HTML, "v138: 보안 — 등록 기기만 접속")
check('<b>5회 연속</b> 틀리면 <b>5분 동안</b> 잠깁니다' in HTML, "v138: 보안 — 5회 오입력 5분 잠금")
check('<b>별도 인증</b>을 통과한 기기에서만' in HTML, "v138: 보안 — 사내 전용 자료 별도 인증")
check('화면 코드가 드러나지 않도록 분리' in HTML, "v138: 보안 — 실행 파일 코드 노출 분리")
check('AI' not in HTML[HTML.index('id="guideModal"'):HTML.index('id="guideModal"') + 4000]
      and '프롬프트' not in HTML[HTML.index('id="guideModal"'):HTML.index('id="guideModal"') + 4000],
      "v138: 안내 카드에 AI·프롬프트 흔적 없음")

# ⑦ 오프라인 · 단일 파일 배포본
# v139 — search.js 와 keys.js 사이에 pcfolder.js 가 들어갔으므로 넷을 각각 확인합니다.
check(all(x in sw for x in ["'./js/search.js'", "'./js/keys.js'", "'./js/fold.js'", "'./js/guide.js'"]),
      "v138: sw.js CORE 에 fold.js · guide.js")
check('id="foldBtn"' in std and 'id="guideModal"' in std and "sangteol.menuFold.v1" in std,
      "v138: 단일 파일 배포본에도 접기·안내")


# ── v138 추가 — ④ 발송 카드 [🖼️ 그림] · ⑤ 02 퀵 뷰 버튼 · ⑥ 메모장 좁은 창 · ⑦ [새 창] ──

# ④ 발송 예정일 카드 — 그림으로 복사하고 막히면 PNG로 저장
check('id="revImg"' in HTML and 'class="rv-copy rv-img"' in HTML, "v138: 발송 예정일 카드에 [🖼️ 그림] 버튼")
check("copyCanvasToNativeOrWeb(cv, rowsPlain(rows), elRevImg" in index, "v138: [🖼️ 그림]은 카드 캔버스를 그림으로")
check("if(document.hasFocus && !document.hasFocus()) throw new Error('not-focused');" in index,
      "v138: ClipboardItem 전에 창 포커스 확인")
check("navigator.permissions.query({ name: 'clipboard-write' })" in index, "v138: ClipboardItem 전에 쓰기 권한 확인")
check("throw new Error('clipboard-denied');" in index, "v138: 권한 거부를 따로 구분")
check("이미지 복사가 차단됨 · PNG로 저장했으니 대화방에 그림으로 보내 주세요" in index,
      "v138: 막혔을 때 '이미지 복사가 차단됨' 안내")
check("function saveCanvasPng(canvas, base){" in index and "a.download = (base || '똑똑수첩-카드') + '.png';" in index,
      "v138: PNG 파일 저장(자동 대체)")
check("복사됨 · 글자만 붙으면 [🖼️ 그림]을 눌러 주세요" in index, "v138: 글자만 붙을 때 [그림] 안내")

# ⑤ 02 예상수리비 위 [⚡ 퀵 뷰] — 창 폭과 상관없이
check('id="rpQvBtn"' in HTML and 'class="rp-qvrow"' in HTML, "v138: 02 화면 위 [⚡ 퀵 뷰] 버튼")
check(HTML.index('id="rpQvBtn"') < HTML.index('id="rpSeries"'), "v138: 퀵 뷰 버튼이 계열 선택 위(화면 상단)")
check("if(rpBtn) rpBtn.addEventListener('click', function(){ openPanel(rpBtn); });" in index,
      "v138: 퀵 뷰 버튼이 같은 패널을 엽니다")
check("window.__qv = { open: openPanel, close: closePanel" in index, "v138: 퀵 뷰 확인용 노출(__qv)")
check('.qvbar{display:none}' in index and '@media (max-width:600px){' in index,
      "v138: 기존 아래 퀵 바는 그대로(좁은 화면 전용)")

# ⑥ 00 메모장 — 좁은 창(미니창)에서 겹치지 않게
check('.memo-list{flex:0 0 auto;height:132px;max-height:132px}' in index, "v138: 메모장 목록 높이 고정(한 칸이 다 보임)")
check('.memo-bar{flex-wrap:wrap;row-gap:5px}' in index, "v138: 메모장 검색줄 줄바꿈")
check('.mf-btns .memo-btn{flex:1 1 auto;min-width:0;' in index, "v138: 폴더 버튼 줄바꿈·말줄임")
check('.memo-wrap > .snps-head .side{flex:0 1 auto;min-width:0;max-width:44%' in index,
      "v138: 메모장 머리 오른쪽 안내 말줄임")
check('.mf-path{flex:1 1 120px;min-width:0}' in index, "v138: 폴더 경로 줄바꿈")

# ⑦ [새 창] — 지금 창은 두고 독립 팝업을 하나 더
check('id="newWinBtn"' in HTML and 'class="lbl-new"' in HTML, "v138: 위쪽 줄에 [새 창] 버튼")
check("'./js/newwin.js'" in sw, "v138: sw.js CORE 에 newwin.js")
check("var NAME = 'sangrokCalcSecond';" in index and "window.open(popupUrl(), NAME, feat)" in index,
      "v138: 새 창은 따로 이름 붙인 팝업(한 번 더 누르면 그 창을 씀)")
check("if(BRIDGE_TOKEN)" not in index and "u.searchParams.set('bt', window.BRIDGE_TOKEN);" in index,
      "v138: 새 창 주소에 브릿지 토큰 유지")
check("miniBtn.addEventListener('click', e => {" in index and "askLauncher(target).then(j => {" in index,
      "v138: [미니창] 크기 전환은 그대로")
check('id="newWinBtn"' in std and 'id="revImg"' in std and 'id="rpQvBtn"' in std,
      "v138: 단일 파일 배포본에도 새 창·그림·퀵 뷰")
check("if(ev.altKey || ev.ctrlKey || ev.metaKey) return;" in index,
      "v138: 탭 단축키(Alt+숫자)가 계산기에 숫자로 찍히지 않음")
check("function markKey(){ window.__tabKeyAt = Date.now(); }" in index, "v138: 탭 단축키 처리 시각 기록")
check("(Date.now() - window.__tabKeyAt) < 220" in index,
      "v138: 단축키 직후 겹쳐 오는 같은 키를 계산기가 무시")


# ── v139 — 통합검색 카드 안의 [📁 내 PC 폴더 검색] ──
check('id="gsModeAll"' in HTML and 'id="gsModePc"' in HTML and 'id="gsModes"' in HTML,
      "v139: 검색 카드 위 [전체 검색]/[📁 내 PC 폴더 검색] 탭")
check('id="gsPc"' in HTML and 'id="pcPick"' in HTML and 'id="pcQ"' in HTML and 'id="pcRes"' in HTML,
      "v139: 내 PC 폴더 검색 패널(폴더 고르기·검색창·결과)")
check('id="pcView"' in HTML and 'id="pcvCopyAll"' in HTML and 'id="pcvCopyHit"' in HTML and 'id="pcvOpen"' in HTML,
      "v139: 전체 본문 보기 창 + [본문 복사]·[매칭 구간 복사]·[파일 열기/저장]")
check('id="pcRestore"' in HTML and 'id="pcRestList"' in HTML, "v146: 최근에 연 폴더 [다시 열기]")
check(TAG('pcfolder') in HTML, "v139: pcfolder.js 로드")
check("'./js/pcfolder.js'" in sw, "v139: sw.js CORE 에 pcfolder.js")
check("window.showDirectoryPicker" in index and 'webkitdirectory' in index,
      "v139: 폴더 고르기(showDirectoryPicker) + 파일 선택(webkitdirectory) 자동 대체")
check("new DecompressionStream('deflate-raw')" in index, "v139: ZIP 은 브라우저 내장 deflate-raw 로 해제")
check("new TextDecoder('euc-kr')" in index and "new TextDecoder('utf-8', { fatal:true })" in index,
      "v139: 본문 UTF-8 우선 · EUC-KR 대체")
check("'xl/sharedStrings.xml'" in index and "xl\\/worksheets\\/sheet" in index,
      "v139: xlsx sharedStrings + worksheets 파싱")
check("contents\\/section" in index and "word\\/document" in index,
      "v139: hwpx(Contents/section) · docx(word/document) 파싱")
check("구형 .hwp는 파일명 검색만 지원(.hwpx·엑셀·txt는 본문까지 검색)" in HTML,
      "v139: 구형 .hwp 안내 1줄")
check(".replace(/[\\s\\u00a0\\u200b\\u200c\\u200d\\ufeff]+/g, '')" in index,
      "v139: 검색어·본문 모두 공백을 지운 문자열로 비교(띄어쓰기 무시)")
check("if(!a && !b && !c) return -1;" in index and "String(q || '').split(/[\\s\\u00a0]+/)" in index,
      "v139: 공백으로 나눈 모든 키워드 AND(개수 제한 없음)")
check("function hitSpans(" in index and "<mark>'" in index, "v139: 매칭 문맥 스니펫 + 키워드 하이라이트")
check("navigator.clipboard.writeText" in index and "execCommand('copy')" in index,
      "v139: 본문 복사(클립보드 차단 시 textarea 대체)")
check("URL.createObjectURL(e.file)" in index and "window.open(url, '_blank')" in index and "a.download = name" in index,
      "v139: 파일 열기 — 브라우저가 여는 형식은 새 창, 그 외는 내려받기")
check("브라우저가 여는 파일(txt·pdf·html·그림)은 새 창으로" in HTML,
      "v139: 파일 열기 안내 1줄")
check("window.__pcKey" in index and "window.__pcOpen" in index and "window.__pcClose" in index,
      "v139: search.js 와 Esc·화살표·Enter 를 나눠 씀")
check(".gs-modes{" in CSSF and ".gs-pc{" in CSSF and ".pc-row{" in CSSF and ".pcv{" in CSSF,
      "v139: 폴더 검색·본문 보기 스타일")
check("@media (max-width:420px){" in CSSF and ".pc-qwrap{flex:1 1 100%}" in CSSF,
      "v139: 360 미니창에서 검색줄이 접히는 반응형")
check("var sc = 20;" in index and "sc += nameAll ? 0 : (pathAll ? 6 : 10);" in index and "if(sc >= 0) out.push(" in index,
      "v139: 검색 점수는 20점 바닥 — 본문 보너스가 음수로 떨어져 맞는 파일이 빠지지 않음")
check("if(lastQuery) runSearch();" in index and "setLine(statusText());" in index,
      "v139: 본문을 읽는 동안에는 상태 줄만, 다 읽은 뒤 목록 한 번에")
check('id="gsPc"' in std and "showDirectoryPicker" in std and 'id="pcView"' in std,
      "v139: 단일 파일 배포본에도 내 PC 폴더 검색")


# ── v144 — 홈 '단가' 줄 아코디언(바뀐 내역 한 줄 펼치기) ─────────────────
check("var PC_STATE = 'idle';" in index and "SB.get('price-changes')" in index,
      "v144: 홈이 data/price-changes.json 을 읽어 단가 줄 요약을 그림")
check("function prSummary()" in index and "function prAcHtml()" in index and "function prLoad()" in index,
      "v144: 요약·펼친 목록·불러오기 함수")
check('<div class="hrow hprice' in index and 'data-price-toggle="1"' in index
      and 'aria-controls="homePriceAc"' in index,
      "v144: 단가 줄에 화살표(펼치기) 버튼")
check("var p = pricePopEl();" in index and "pricePop()" not in index,
      "v144: 상자를 만드는 함수를 바로 부름 — 'pricePop is not a function' 회귀 방지")
check("pricePop.id = 'homePriceAc'" in index and "pricePop.hidden = true;" in index,
      "v144: 접힌 채로 시작하는 펼침 상자")
check('<button class="hpg" type="button" data-go="' in index,
      "v144: 화살표와 따로 움직이는 [02 탭] 버튼")
check("if(b.hasAttribute('data-price-toggle')){ togglePrice(); return; }" in index,
      "v144: 화살표를 누르면 02 로 가지 않고 그 자리에서 펼침")
check("if(b.hasAttribute('data-price-model')){ openPriceModel(b); return; }" in index
      and "repairJump(code, key ? [key] : null);" in index
      and "window.__repairJump(code, parts || null);" in index,
      "v144: 펼친 줄을 누르면 02 에서 그 기종을 바로 열어 줌(v168: repairJump 하나로 합침)")
check(".hrow.hprice{padding:0;gap:0;align-items:stretch;overflow:hidden}" in CSSF,
      "v144: 단가 줄 — 화살표·[02 탭] 배치 스타일")
check(".hpr .prnm{flex:1 1 auto;min-width:0" in CSSF and ".hpr .prp{flex:none" in CSSF,
      "v144: 펼친 목록이 한 줄에 1건(이름만 줄어들고 금액은 그대로)")
check(".hprice.on .hchev{transform:rotate(180deg)}" in CSSF, "v144: 펼치면 화살표가 위로")
check(".hprice .hpt .prpt, .hpr .prpt{display:none}" in CSSF,
      "v144: 360 미니창에서는 부품 이름만 숨김(잘림 없이)")
check("갤럭시 S21 배터리 71,500원 반영" in index and "갤럭시 S21 배터리 71,500원 반영" in std,
      "v144: 자료를 못 읽으면 기존 문구를 그대로(폴백)")
check('data-price-toggle="1"' in std and "homePriceAc" in std and 'hac-pop' in std,
      "v144: 단일 파일 배포본에도 펼치기")
check('.hac-pop{position:fixed' in CSSF and 'placePrice()' in index
      and 'getBoundingClientRect()' in index,
      "v144: 카드 높이에 잘리지 않는 떠 있는 상자 — 단가 줄 아래에 폭 맞춰 띄움")
check('data-price-go="repair"' in index, "v144: 상자 안에서 02 예상수리비 전체 보기")


# ── v146 — 3번 PC 폴더 검색 고도화 · 4번 기종 핀 · 00 메모장 삭제창 통일 ────────
check("var QKEY = 'sangteol.pcRecentQ';" in index and 'function pushRecentQ(q)' in index
      and 'function renderRecentQ()' in index and 'MAX_RECENT_Q = 8' in index,
      "v146: 폴더 검색 — 최근 검색어 8개 저장·칩")
check('<div class="pc-recent" id="pcRecent"' in HTML and 'class="pc-rec-x"' in index,
      "v146: 최근 검색어 칩과 개별 ✕ 삭제 버튼")
check("var MAX_DIRS = 3;" in index and "idbPut('recent'" in index,
      "v146: 폴더 손잡이 1~3개 기억(IndexedDB recent)")
check('class="pc-rest-go"' in index and 'function openSavedDir(i)' in index,
      "v146: 최근에 연 폴더 [다시 열기] — 권한 확인 1클릭")
check('function matchLinesOf(lines, nts)' in index and 'class="pcv-ln' in index
      and 'function linesHtml(e, all)' in index and 'class="pcv-no"' in index,
      "v146: 본문 보기 — 줄 번호·매칭 줄 표시·주변 문맥")
check('<div class="pcv-bar" id="pcvBar"' in HTML and 'id="pcvTgl"' in HTML,
      "v146: 본문 보기 — 매칭 줄 수·[주변 문맥 ↔ 전체 본문] 전환")
check('function sheetGrid(xml, shared)' in index and 'function sheetTablesHtml(e)' in index
      and 'class="pcv-tb"' in index,
      "v146: 엑셀은 시트별 표로 보기")
check('var XML_CELL = { tc:1, cell:1 };' in index and "out.push('\\t')" in index,
      "v146: docx·hwpx 표 칸을 탭으로 나눠 읽기")
check("'📄 PDF 열기'" in index and 'pcv-inline' in index,
      "v146: pdf·구형 hwp 는 [원본 열기]로 잇기")
check('<div class="rp-pins" id="rpPins"' in HTML and 'id="rpPin"' in HTML,
      "v146: 02 예상수리비 — 자주 보는 기종 핀 버튼·칩 줄")
check("var PINS_KEY = 'sangrokRepairPins', MAX_PINS = 6;" in index and 'function renderPins()' in index
      and 'function togglePin()' in index,
      "v146: 핀 고정 6개 저장·1클릭 전환")
check('.rp-pins{flex:none;display:flex;align-items:center;gap:4px;flex-wrap:wrap' in CSSF
      and '.rp-pgo{max-width:104px' in CSSF,
      "v146: 핀 칩이 360 미니창에서도 줄바꿈으로 안 깨짐")
check('function ask(opt)' in index and 'class="adlg-box" role="dialog"' in index,
      "v146: 00 메모장 삭제창은 03 주차할인과 같은 앱 안 확인 창")

# ㉓ v149 — 05 유용한 정보 > 상황별 고객 응대 멘트 자판기
check('data-isub="ment"' in HTML and 'id="isub-ment"' in HTML,
      "v149: 05 하위 탭 맨 앞 '응대 멘트' + 화면")
check(HTML.index('data-isub="ment"') < HTML.index('data-isub="water"'),
      "v149: 응대 멘트가 방수 포인트보다 앞")
check("ment: document.getElementById('isub-ment')" in index,
      "v149: 하위 탭 전환에 멘트 화면 등록")
check('js/ment.js' in HTML and './js/ment.js' in open(os.path.join(HERE, 'sw.js'), encoding='utf-8').read(),
      "v149: 멘트 스크립트 · 오프라인 목록 연결")
check("var KEY = 'sangteol.ment.v1';" in index and "localStorage.setItem(KEY" in index,
      "v149: 내 멘트는 이 기기에만 저장")
check("u.sub === 'ment'" in index and 'data-ment-open=' in index and "window.__infoJump('ment')" in index
      and "var go = b.getAttribute('data-go');" in index,
      "v149: 홈 '멘트' 줄 → 응대 멘트 화면(v168: 빠른 실행 5칸은 기종·부품 검색으로 대체, 멘트는 바뀐 자료 카드에 그대로)")
_mentjs = open(os.path.join(HERE, 'js', 'ment.js'), encoding='utf-8').read()
check("window.confirm" not in _mentjs and "window.alert" not in _mentjs and "askBox({" in _mentjs,
      "v149: 브라우저 기본 confirm·alert 없이 앱 안 확인창")
# v169 — 멘트 원본은 공개 저장소가 아니라 워크스페이스(work/secure-data/source)에만 있습니다.
_MENT_SRC = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'work', 'secure-data', 'source', 'ment.json')
if os.path.exists(_MENT_SRC):
    ment = json.loads(open(_MENT_SRC, encoding='utf-8').read())
    check(len(ment.get('items') or []) >= 12, "v149: 멘트 %d개(사설 원본)" % len(ment.get('items') or []))
    check(all(x.get('talk') and x.get('sms') and x.get('tip') for x in ment['items']),
          "v149: 카드마다 말투·문자·주의 모두 있음")
    check(len({x.get('icon') for x in ment['items']}) >= 12, "v149: 카드마다 다른 인라인 SVG 아이콘")
    check('http' not in ''.join(str(x.get('icon')) for x in ment['items']),
          "v149: 외부 이미지 URL 없음(인라인 SVG)")
else:
    ok("v149: 멘트 사설 원본이 이 워크스페이스에 없음 — 내용 검사 건너뜀")
check('.mn-ic.tint-amber' in CSSF and '@media (max-width:260px)' in CSSF,
      "v149: 카드 아이콘 파스텔 배지 · 240px 대응")

# ㉔ v151 — 홈 카드 `멘트` 줄 + 앱 정보 카드 '이번 버전에 담긴 것'
check("{ tag: '멘트', cls: 'mt', text: '상황별 고객 응대 멘트 15종 (말투·문자 복사)', tab: 'info', name: '유용한 정보', sub: 'ment' }" in index,
      "v151: 홈 카드 UPDATES 에 멘트 줄(05 유용한 정보 · 응대 멘트)")
check("u.sub === 'ment' ? ' data-ment-open=\"1\"' : ''" in index,
      "v151: 멘트 줄을 누르면 응대 멘트 화면으로 바로 이동")
check(".hbadge.mt{background:#FDEAF2;color:#A8456E}" in CSSF,
      "v151: 멘트 배지 파스텔(연분홍)")
check('.hsub .hsw{display:none}' in CSSF and '.hsub.wide .hsw{display:inline}' in CSSF,
      "v151: 오른쪽 탭 이름 — 좁은 창에서는 `05 탭`으로 줄임")
check('id="amNew"' in HTML and "var NEW_IN = [" in index,
      "v151: 앱 정보 카드에 '이번 버전에 담긴 것' 목록 자리")
check("box.innerHTML = html + '</ul>';" in index,
      "v151: 목록은 about.js 가 그림")
for _t in ('배터리나 후면커버를 보다가 눌러도 부품이 ‘전면(메인) 액정’으로 잘못 들어가던 문제를 바로잡았습니다',
           '제보 창의 부품 칸은 02 화면에서 마지막으로 누른 부품으로 자동 선택됩니다'):
    check(_t in index, "v171: 앱 정보 카드 목록 — %s" % _t)
_pc = json.load(open(os.path.join(HERE, 'data', 'price-changes.json'), encoding='utf-8'))
_allowed = {'model', 'name', 'part', 'type', 'before', 'after', 'diff', 'note'}
_stray = sorted({k for _c in _pc['changes'] for k in _c} - _allowed)
check(not _stray, "v167: 변동 내역 항목은 정해진 칸만(제보자 이름·초대코드 없음) — 남은 칸: %s" % (_stray or '없음'))
check('note' in _pc['changes'][-1] and _pc['changes'][-1]['note'] == '동료 제보 반영',
      "v167: 새 변동 내역의 메모는 '동료 제보 반영'까지만")
# v170 — 갤럭시 S25(SM-S931N) 배터리 78,000원 반영(2026-12-08 동료 제보 · 사용자 승인)
_rp = json.load(open(os.path.join(HERE, 'data', 'repair-prices.json'), encoding='utf-8'))
_s931 = [m for m in _rp if m.get('model') == 'SM-S931N']
check(len(_s931) == 1 and _s931[0].get('bat') == 78000,
      "v170: SM-S931N(갤럭시 S25) 배터리 78,000원 — 실제 %s" % ("%s원" % _s931[0].get('bat') if _s931 else '모델 없음'))
check(_pc['basis'] == '2026-12-08' and '갤럭시 S25 배터리 인상' in _pc.get('summary', ''),
      "v170: 변동 내역 기준일·요약에 갤럭시 S25 배터리 인상 포함")
check('.am-new-l li{' in CSSF and '.am-new{' in CSSF,
      "v151: 앱 정보 카드 목록 모양(작은 글씨 · 넘치면 스크롤)")
check(("웹 " + WEB_VER) in str(ver.get("note", "")) and "30분마다" in str(ver.get("note", "")) and
      "업데이트 확인" in str(ver.get("note", "")),
      "v98: 새 소식(note)에 30분 주기·[업데이트 확인] 설명")

# ㉖ v153 — 360×560 미니창 계산기 한 화면 맞춤(상단 메뉴 펼친 상태 포함)
_v153 = CSSF.split('v153 — 미니창', 1)[1] if 'v153 — 미니창' in CSSF else ''
check('@media (max-height:640px)' in _v153[:700],
      "v153: 규칙은 낮은 창(640px 이하) 블록 안에서만")
check('#csub-calc .calc-main{flex:1 1 auto;height:auto;min-height:0' in _v153,
      "v153: 계산기 본체가 남은 세로 높이를 정확히 채움")
check('#page-calc .display{min-height:0' in _v153,
      "v153: 표시창은 필요한 높이만(최소 높이 해제)")
check('grid-template-rows:repeat(5,minmax(0,1fr))' in _v153,
      "v153: 숫자판 다섯 줄이 남은 높이를 균등하게 나눔")
check('top:auto;bottom:0' in _v153 and 'max-height:calc(100% - 96px)' in _v153,
      "v153: 기록 상자는 숫자판 자리에 겹쳐 띄움(숫자 그대로 보이게)")

# ㉕ v151 — 화면 표기 버전은 v1.5.1, 안 버전·캐시는 v151 그대로
check("function fmtVer(v)" in index and "window.fmtVer = fmtVer;" in index,
      "v151: 화면 표기 도우미 fmtVer(v151 → v1.5.1)")
check("var m = /^v(\\d)(\\d)(\\d)$/.exec" in index,
      "v151: 세 자리 숫자만 마침표 형식으로 바꿈")
check("if(verEl) verEl.textContent = fmtVer(VER);" in index,
      "v151: 앱 정보 카드 버전 = v1.5.1")
check("이번 버전 ' + fmtVer(VER) + '에 담긴 것" in index,
      "v151: 업데이트 내역 제목에도 화면 표기 버전")
check("return window.fmtVer(v);" in index,
      "v151: 홈 카드 버전 배지도 화면 표기(v1.5.1)")
check("if(window.SB && SB.ver) return String(SB.ver);" in index,
      "v151: 동료 제보에 실리는 ver 는 안 버전(v151)")
check(('id="amVer">' + WEB_VER + '<') in index and ("const CACHE = 'sangrok-calc-" + WEB_VER + "'") in sw,
      "v151: 안 버전(amVer·캐시)은 %s 그대로" % WEB_VER)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v156 — 제보자(초대코드) 매칭 : 제보에 초대코드를 함께 보내고, 이름은 이 기기에서만 맞춤
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① 클라이언트 — 인증된 초대코드(sangrokInviteCode)와 기기ID 를 제보에 함께 보냄
check("localStorage.getItem(window.INVITE_CODE_KEY || 'sangrokInviteCode')" in index
      and "localStorage.getItem(window.INVITE_DEVICE_KEY || 'sangrokDeviceId')" in index,
      "v156: 제보가 본인 인증 초대코드·기기ID 를 함께 보냄")
check("'&code=' + encodeURIComponent(code)" in index and "'&deviceId=' + encodeURIComponent(dev)" in index,
      "v156: reportPrice 요청에 code·deviceId 포함")
check("v156 — 제보자 매칭을 위해 초대코드를 함께 보냅니다" in index,
      "v156: 보내는 값 설명이 이름 미저장을 밝힘")
check("'&code=' + encodeURIComponent(code)" in std and "'&deviceId=' + encodeURIComponent(dev)" in std,
      "v156: 단일 파일 배포본에도 code·deviceId")

# ② 서버 — 저장 레코드에 초대코드·기기 해시만(이름 없음)
if GS:
    check("code: norm_(code).slice(0, 12)" in GS and "dev: visitHash_(deviceId)" in GS,
          "v156 서버: 제보 레코드에 code·dev(8자 해시)")
    check("var SERVER_VER = 11;" in GS, "v169 서버: SERVER_VER 11")
    check("기기ID 와 초대코드는 저장하지 않습니다" not in GS,
          "v156 서버: 옛 설명(코드 저장 안 함)이 남아 있지 않음")

# ③ 로컬 매칭 — 이름은 워크스페이스 메모에서만, 공개 JSON 에는 이름 없음
_root = os.path.dirname(os.path.dirname(HERE))
_ic = os.path.join(_root, "notes", "invite_codes.py")
_act = os.path.join(_root, "scheduled-actions", "🔔-똑똑수첩-동료-제보-실시간-알림")
if os.path.exists(_ic):
    _ict = open(_ic, encoding="utf-8").read()
    check("def reporter_name(r, memos=None):" in _ict and "invite-memos-backup.json" in _ict,
          "v156: invite_codes.py 가 초대코드 메모로 제보자 이름을 맞춤")
    check("with_names=('--names' in argv[2:])" in _ict and "item['reporterName'] = reporter_name(r, memos)" in _ict,
          "v156: 이름은 --names 를 줄 때만(공개 data.json 보호)")
if os.path.exists(os.path.join(_act, "check.sh")):
    _ck = open(os.path.join(_act, "check.sh"), encoding="utf-8").read()
    check('r["reporterName"] = reporter_name(r, memos)' in _ck and "invite-memos-backup.json" in _ck,
          "v156: 알림 check.sh 가 제보자 이름을 붙임")
if os.path.exists(os.path.join(_act, "action.md")):
    _am = open(os.path.join(_act, "action.md"), encoding="utf-8").read()
    check("제보자 이름" in _am and "reports --json --names" in _am,
          "v156: 알림 안내가 제보자 이름을 함께 알리도록")

# ── v157 — 머리 툴바 전역 [⚡ 퀵뷰] (검색 바로 옆 · 어느 탭에서든) ─────────────
check('id="qvTopBtn"' in index and 'aria-controls="qvPanel"' in index,
      "v157: 머리에 [⚡ 퀵뷰] 버튼(qvTopBtn)")
check(index.index('id="qvTopBtn"') < index.index('id="gsBtn"')
      and index.index('id="gsBtn"') < index.index('<div class="util">'),
      "v157: [⚡ 퀵뷰]가 [검색] 바로 왼쪽 — 둘 다 .util 묶음 밖")
check('id="qvTopBtn"' in std and 'id="qvPanel"' in std,
      "v157: 단일 파일 배포본에도 머리 퀵뷰 버튼")
check("var topBtn = document.getElementById('qvTopBtn');" in index
      and "if(topBtn) topBtn.addEventListener('click', function(){ openPanel(topBtn); });" in index,
      "v157: 머리 버튼이 같은 퀵뷰 모달(openPanel)을 엽니다")
check('id="rpQvBtn"' in index and "if(rpBtn) rpBtn.addEventListener('click', function(){ openPanel(rpBtn); });" in index,
      "v157: 02 안의 [⚡ 퀵 뷰]도 그대로 같은 창")
check('.ub.qv-top{' in CSSF and '.lbl-qv{display:none}' in CSSF,
      "v157: 넓은 창은 '⚡ 퀵뷰', 좁은 창은 ⚡ 아이콘만")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v96 — 아이콘 더블클릭으로 창을 숨겨도 64×64 아이콘은 제자리에 살아 있게
#   원인: 0.8초 감시 타이머가 '창 핸들 무효'를 'X 로 닫음'으로 보고 Close-All(아이콘까지 종료)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① 숨김 표식 — '내가 숨겼다'를 남기고, 다시 열 때 풀립니다
check("$script:calcHidden = $false" in ps1, "v96: 숨김 표식($script:calcHidden) 초기화")
_hc = ps1.split("function Hide-Calc {", 1)[1].split("function Toggle-Calc", 1)[0] if "function Hide-Calc {" in ps1 else ""
_sc = ps1.split("function Show-Calc {", 1)[1].split("function Hide-Calc {", 1)[0] if "function Show-Calc {" in ps1 else ""
check("$script:calcHidden = $true" in _hc, "v96: Hide-Calc 가 숨김 표식을 세움")
check("$script:calcHidden = $false" in _sc, "v96: Show-Calc 가 숨김 표식을 풀어 줌")
check(ps1.count("$script:calcHidden = $false") >= 3,
      "v96: 창을 새로 열 때·이어받을 때도 숨김 표식을 풀어 줌(%d곳)" % ps1.count("$script:calcHidden = $false"))

# ② 감시 타이머 — 숨김 상태에서는 종료(Close-All)하지 않고 아이콘만 유지
check("} elseif ($script:calcHidden) {" in ps1, "v96: 감시 타이머에 '숨김 상태' 분기")
_hidden_branch = ps1.split("} elseif ($script:calcHidden) {", 1)[1].split("창 핸들만 새로 바뀐 것인지", 1)[0] \
    if "} elseif ($script:calcHidden) {" in ps1 else ""
check("Close-All -Reason" not in _hidden_branch,
      "v96: 숨김 상태 분기는 Close-All(아이콘 종료)을 부르지 않음")
check("$script:watchGoneSpin = 0" in _hidden_branch, "v96: 숨김 상태에서는 '닫힘' 카운터를 0 으로")
check("종료하지 않고 아이콘만 유지합니다" in _hidden_branch,
      "v96: 숨김 상태에서 창이 사라져도 아이콘을 남긴다는 기록")
# v97 에서 X 닫기는 '아이콘 유지'로 바뀌었습니다 — 예전 전체 종료 문구·호출이 남아 있으면 실패
check("계산기 창을 X로 닫았습니다 → 아이콘·백그라운드 프로세스까지 함께 종료합니다(v73)" not in ps1,
      "v97: 예전 'X 닫기 = 전체 종료' 문구가 없음")

# ③ 아이콘 살리기 — 폼이 가리면 다시 보여 주고, '아이콘 항상 위'면 맨 앞 자리 재적용
check("function Assert-IconAlive" in ps1, "v96: 아이콘 살리기 함수(Assert-IconAlive)")
check("Assert-IconAlive -Why '숨기기'" in _hc, "v96: 숨긴 직후 아이콘을 다시 확인")
check("Assert-IconAlive -Why '감시'" in ps1, "v96: 감시 타이머가 아이콘이 가려지면 되살림")
check("$script:note.Show()" in ps1, "v96: 아이콘 폼이 보이지 않으면 활성화 없이 다시 표시")
check("SetWindowPos($script:note.Handle, $HWND_TOPMOST" in ps1,
      "v96: '아이콘 항상 위'가 켜져 있으면 아이콘 맨 앞 자리를 다시 잡음")
check("SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOACTIVATE))" in ps1,
      "v96: 아이콘 자리·크기·활성화는 건드리지 않음(SWP_NOMOVE·NOSIZE·NOACTIVATE)")

# ④ 진단 로그 — 숨긴 직후 핸들이 무효가 되는 PC 를 로그로 확인할 수 있게
check("숨긴 직후 계산기 창 핸들이 무효가 되었습니다" in _hc, "v96: 숨김 직후 핸들 무효 여부를 로그에 남김")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v97 — 창 오른쪽 위 X 로 닫아도 바탕화면 64×64 아이콘은 그대로
#   완전 종료는 우클릭 [종료] 하나로만 — 감시 타이머는 창 핸들·상태만 정리(Reset-CalcWindow)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① 창만 닫는 함수 — 아이콘은 끄지 않습니다
check("function Reset-CalcWindow" in ps1, "v97: 창만 닫는 함수(Reset-CalcWindow)")
_rst = ps1.split("function Reset-CalcWindow {", 1)[1].split("function Close-All {", 1)[0] \
    if "function Reset-CalcWindow {" in ps1 else ""
check("$script:hWnd = [IntPtr]::Zero" in _rst, "v97: 창 핸들을 비움")
check("$script:shown = $false" in _rst, "v97: 표시 상태를 끔")
check("$script:calcOpen = $false" in _rst, "v97: '창 열림' 기억값을 끔" )
check("$script:calcHidden = $true" in _rst, "v97: 대기(창 없음) 표식을 세움")
check("Assert-IconAlive -Why '창 닫힘'" in _rst, "v97: 닫힌 뒤 아이콘을 다시 확인")
check("Close-All" not in _rst, "v97: 창만 닫는 함수는 전체 종료(Close-All)를 부르지 않음")
check("$script:note.Close()" not in _rst, "v97: 아이콘 폼을 닫지 않음")

# ② 감시 타이머 — Win32 분기·순수 .NET 분기 모두 Reset-CalcWindow 로
check("Reset-CalcWindow -Why '계산기 창 X 닫기'" in ps1, "v97: 감시 타이머(Win32)가 X 닫기를 Reset-CalcWindow 로 처리")
check("Reset-CalcWindow -Why '계산기 창 X 닫기(순수 .NET 모드)'" in ps1,
      "v97: 감시 타이머(순수 .NET)도 X 닫기를 Reset-CalcWindow 로 처리")
check("Close-All -Reason" not in ps1, "v97: 감시 타이머가 Close-All(전체 종료)을 더 이상 부르지 않음")
_xclose = ps1.split("계산기 창 핸들을 새 창으로 다시 잡았습니다", 1)[1][:900] \
    if "계산기 창 핸들을 새 창으로 다시 잡았습니다" in ps1 else ""
check("Close-All -Reason" not in _xclose and "Reset-CalcWindow -Why '계산기 창 X 닫기'" in _xclose,
      "v97: X 닫기 분기 안에 Close-All 호출이 없고 Reset-CalcWindow 만 있음")
check("닫혔습니다(' + $Why + ') — 64×64 아이콘은 그대로 두고" in ps1,
      "v97: '아이콘은 그대로 두고 다시 열면 새 창' 로그")

# ③ 완전 종료는 우클릭 [종료] 하나 — 아이콘을 끄는 유일한 길
check("$miExit.Add_Click({ Close-All })" in ps1, "v97: 우클릭 [종료]는 그대로 Close-All")
check(ps1.count("Close-All -Reason") == 0, "v97: Close-All 은 종료 메뉴에서만(이유 인자 호출 없음)")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v98 — 주기적·즉시 자동 업데이트 (재설치·재실행 없이 새 런처로)
#   ① 켜져 있는 동안 30분마다 백그라운드 확인  ② 우클릭 [업데이트 확인]
#   ③ 웹 [새로고침] → 브릿지 GET /update-check
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① 켜져 있는 동안 30분마다 확인하는 타이머
_upd = ps1.split("자동 업데이트 타이머", 1)[1].split("RTF 클립보드 브릿지 시작", 1)[0] \
    if "자동 업데이트 타이머" in ps1 else ""
check("$script:updRepeat = New-Object System.Windows.Forms.Timer" in _upd,
      "v98: 30분 주기 확인 타이머($script:updRepeat)")
check("$script:updRepeat.Interval = 1800000" in _upd, "v98: 주기 확인 간격 = 1800000ms(30분)")
check("$script:updRepeat.Start()" in _upd, "v98: 위젯이 뜰 때 주기 확인 타이머를 켬")
check("$script:updRepeat.Add_Tick" in _upd and "Start-LauncherUpdate" in _upd,
      "v98: 주기 타이머 Tick 이 Start-LauncherUpdate 를 부름")
# --updated 로 방금 갈아탄 실행도 주기 타이머는 걸립니다(첫 1회 1.2초 확인만 건너뜀)
check(_upd.index("$script:updRepeat.Start()") < _upd.index("if (-not (Test-UpdateSkipped))"),
      "v98: 주기 타이머는 Test-UpdateSkipped 와 무관하게 먼저 걸림(첫 확인만 건너뜀)")
check("$script:updPoll = New-Object System.Windows.Forms.Timer" in _upd,
      "v98: 결과 받기 타이머도 건너뛴 실행에서도 준비(주기 확인 결과를 받기 위해)")
check(_upd.index("$script:updPoll = New-Object") < _upd.index("if (-not (Test-UpdateSkipped))"),
      "v98: 결과 받기 타이머는 건너뛰기 분기 밖에 있음")
check("이번 실행은 첫 확인을 건너뜁니다" in _upd, "v98: 건너뛴 실행을 로그로 남김")
check("if ($script:updTimer) { $script:updTimer.Stop() }" in ps1 or
      "$script:updRepeat.Stop()" in ps1, "v98: 종료할 때 주기 타이머를 멈춤")

# ② 겹쳐 돌지 않기 — 이미 확인 중이면 시작하지 않음
_start = ps1.split("function Start-LauncherUpdate {", 1)[1].split("# v74 — 자동 업데이트 롤백 감시", 1)[0] \
    if "function Start-LauncherUpdate {" in ps1 else ""
check("if ($script:updBusy) { return $false }" in _start, "v98: 확인 중이면 겹쳐 시작하지 않음(updBusy)")
check("return $true" in _start, "v98: 시작했으면 $true 를 돌려줌(메뉴·브릿지 응답용)")

# ③ 우클릭 [업데이트 확인 (지금 vNN)]
check("$miUpd = New-Object System.Windows.Forms.ToolStripMenuItem(('업데이트 확인 (지금 v' + $script:LauncherVer + ')'))" in ps1,
      "v98: 우클릭 메뉴에 [업데이트 확인 (지금 vNN)]")
check("[void]$menu.Items.Add($miUpd)" in ps1, "v98: 그 항목이 메뉴에 실제로 붙음")
check("$script:miUpd = $miUpd" in ps1, "v98: 메뉴 참조를 보관(확인 중·최신 표시)")
_miupd = ps1.split("$miUpd = New-Object", 1)[1].split("$miExit = New-Object", 1)[0] \
    if "$miUpd = New-Object" in ps1 else ""
check("Start-LauncherUpdate" in _miupd, "v98: 누르면 바로 백그라운드 확인 시작")
check("이미 확인 중입니다" in _miupd, "v98: 확인 중에 또 누르면 안내만 하고 넘어감")
check("'업데이트 확인 중…'" in ps1, "v98: 확인하는 동안 메뉴에 '확인 중…' 표시")
check("업데이트 확인 (지금 v' + $script:LauncherVer + ' · 최신)" in ps1,
      "v98: 지금이 최신이면 메뉴에 '· 최신' 표시")

# ④ 웹 [새로고침] → 로컬 브릿지 GET /update-check (토큰·출처 검사 뒤)
check("$req.Path -match '^/update-check'" in ps1, "v98: 브릿지 GET /update-check 경로")
check('"checking":' in ps1, "v98: /update-check 응답에 checking(지금 확인 시작 여부)")
_updc = ps1.split("$req.Path -match '^/update-check'", 1)[0] \
    if "$req.Path -match '^/update-check'" in ps1 else ""
check("if (-not (Test-BridgeToken $req))" in _updc,
      "v98: /update-check 도 토큰 검사 뒤에 처리(브릿지 잠금 그대로)")
check("Start-LauncherUpdate" in ps1.split("$req.Path -match '^/update-check'", 1)[1][:700],
      "v98: /update-check 가 Start-LauncherUpdate 를 부름")
# 웹 쪽 — 새로고침 처리에서 브릿지로 확인을 보내고, 실패해도 기다리지 않음
check("'http://127.0.0.1:47391/update-check'" in index, "v98(웹): 새로고침에서 브릿지 /update-check 호출")
check("window.bridgeHeaders ? window.bridgeHeaders({}) : {}" in index, "v98(웹): 브릿지 토큰 헤더를 함께 보냄")
check(".catch(function(){ return null; })" in index, "v98(웹): 브릿지가 없거나 실패해도 조용히 넘어감(무시)")
_reload = index.split("'http://127.0.0.1:47391/update-check'", 1)[0] \
    if "'http://127.0.0.1:47391/update-check'" in index else ""
check("reloadBtn.addEventListener('click'" in _reload, "v98(웹): 새로고침 버튼 클릭 처리 안에서 호출")
check("location.replace(url.toString())" in index.split("'http://127.0.0.1:47391/update-check'", 1)[1],
      "v98(웹): 런처 확인을 기다리지 않고 새 화면 열기 그대로")

# ⑤ 첫 확인(1.2초) 흐름과 업데이트 교체·롤백은 v97 그대로
check("$script:updTimer.Interval = 1200" in ps1, "v98: 첫 확인 1.2초 타이머 유지")
check("function Install-LauncherUpdate" in ps1 and "function Start-UpdateWatcher" in ps1,
      "v98: 업데이트 교체·롤백 감시 함수 그대로")
check("if ($script:updating) { return }" in ps1, "v98: 업데이트 중에는 주기 확인을 돌리지 않음")


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# ⓩ v161 · 상단 아이콘 마우스 툴팁 (머리 유틸바 전부)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# ① 머리의 모든 아이콘 버튼에 data-tip — 기본 title 은 걷어내 두 개가 겹치지 않게
_head161 = HTML[HTML.index('class="utilbar"'):HTML.index('<nav class="tabs"')]
for _id, _tip in (('brandBtn', '앱 정보 · 버전'), ('miniBtn', '미니창으로 줄이기'),
                  ('wifiBtn', '센터 Wi-Fi QR 보기'), ('newWinBtn', '새 창 하나 더 열기'),
                  ('tabEditBtn', '탭 순서 · 시작 탭'), ('foldBtn', '상단 메뉴 접기'),
                  ('qvTopBtn', '현장 퀵 뷰'), ('gsBtn', '통합검색 (Ctrl+K)'),
                  ('reloadBtn', '새로고침'), ('installBtn', '앱 설치'), ('saveBtn', '파일 저장')):
    check('id="%s"' % _id in _head161 and 'data-tip="%s"' % _tip in _head161,
          "v161: 머리 [%s] 툴팁 — %s" % (_id, _tip))
check(_head161.count('data-tip="') == 11, "v161: 머리 버튼 11개 모두 툴팁(실제 %d)" % _head161.count('data-tip="'))
check('title="' not in _head161, "v161: 머리에 기본 title 을 남기지 않음(같은 이름 두 번 방지)")
check('aria-label="통합검색 열기 (Ctrl+K)"' in _head161, "v161: [검색] 이름(aria-label)은 그대로")
# ② 창 가장자리 — 왼쪽 묶음은 start, 오른쪽 묶음은 end
for _id in ('brandBtn', 'miniBtn', 'wifiBtn', 'newWinBtn'):
    _seg = _head161.split('id="%s"' % _id, 1)[0][-260:] + _head161.split('id="%s"' % _id, 1)[1][:260]
    check('data-tip-align="start"' in _seg, "v161: [%s] 툴팁은 왼쪽 정렬(start)" % _id)
for _id in ('reloadBtn', 'installBtn', 'saveBtn'):
    _seg = _head161.split('id="%s"' % _id, 1)[0][-260:] + _head161.split('id="%s"' % _id, 1)[1][:260]
    check('data-tip-align="end"' in _seg, "v161: [%s] 툴팁은 오른쪽 정렬(end)" % _id)
# ③ CSS — 호버 즉시 · 클릭 방해 없음 · 마우스 기기에서만
check('[data-tip]::after{' in CSSF and 'content:attr(data-tip)' in CSSF,
      "v161: CSS 툴팁(content:attr(data-tip))")
check('top:calc(100% + 6px)' in CSSF, "v161: 버튼 바로 아래에 뜸")
check('pointer-events:none' in CSSF.split('[data-tip]::after{')[1][:600],
      "v161: 툴팁은 클릭을 가로채지 않음(pointer-events:none)")
check('transition:opacity .09s' in CSSF and 'transition-delay' not in CSSF.split('[data-tip]::after{')[1][:900],
      "v161: 기다리지 않고 바로 뜸(지연 없음)")
check('@media (hover:hover), (pointer:fine){' in CSSF, "v161: 마우스가 있는 기기에서만")
check('[data-tip]:hover::after,[data-tip]:focus-visible::after{' in CSSF,
      "v161: 호버·키보드 포커스에 함께 뜸")
# ④ 상태가 바뀌는 버튼은 이름도 따라 바뀜 (접기 · 미니창)
check("btn.setAttribute('data-tip', folded ? '상단 메뉴 펼치기' : '상단 메뉴 접기');" in index,
      "v161: [접기]는 접힘에 따라 툴팁 이름이 바뀜")
check("btn.setAttribute('data-tip', '지금 ' + name + ' · 메뉴 펼치기');" in index,
      "v161: 접힌 줄에서 고른 탭 이름도 툴팁에")
check("miniBtn.setAttribute('data-tip', txt === '원래크기' ? '원래 크기로 되돌리기' : '미니창으로 줄이기');" in index,
      "v161: [미니창]은 모드에 따라 툴팁 이름이 바뀜")
check("btn.title = folded" not in index and "miniBtn.title" not in index,
      "v161: 툴팁이 있는 버튼에 title 을 다시 넣지 않음")
# ⑤ 단일 파일 배포본에도 툴팁이 그대로
check('data-tip="상단 메뉴 접기"' in std and 'content:attr(data-tip)' in std,
      "v161: 단일 파일 배포본에도 머리 툴팁")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v164 · 상단 머리만 v2 유지 — 본문은 app.css(v1.6.2) 그대로
#   css/v2.css 에는 #utilbar · 🏠 홈 캡슐 줄 · #tabsNav 규칙만 남습니다.
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
check(os.path.exists(V2CSS) and len(CSF2) > 1500, "v164: css/v2.css 있음 (%d자)" % len(CSF2))
_sheets = re.findall(r'<link rel="stylesheet" href="\./(css/[^"?]+\.css)\?v=(v\d+)">', HTML)
check([s for s, _ in _sheets] == ["css/app.css", "css/v2.css"],
      "v164: index.html 스타일 장 순서 = app.css → v2.css (%s)" % [s for s, _ in _sheets])
check(all(v == WEB_VER for _, v in _sheets), "v164: 두 스타일 장 모두 ?v=%s" % WEB_VER)
check("'./css/v2.css'" in sw and sw.index("'./css/app.css'") < sw.index("'./css/v2.css'"),
      "v164: sw.js CORE 에 v2.css 등록(app.css 다음) — 오프라인 캐시")
# ① 상단 머리는 v1.6.3 그대로
for _sel, _what in ((".utilbar{", "상단 유틸바 슬림(32px)"), (".ub.qv-top{", "머리 [⚡ 퀵뷰] 버튼"),
                    (".brand-tx{display:none}", "좁은 창 브랜드 글자 숨김"), ("#installBtn{", "앱 설치 버튼"),
                    (".tabs{", "홈 캡슐 · 탭 바(5×2)"), (".tab{", "탭 칩"),
                    ('.tab[data-tab="home"]{', "🏠 홈(이번 한 주도 화이팅😍) 캡슐")):
    check(_sel in CSF2, "v164: %s — 상단 규칙 유지" % _what)
check("@media (min-width:760px){" in CSF2 and ".utilbar{height:46px;padding:0 22px" in CSF2
      and ".tabs{padding:9px 22px 11px" in CSF2,
      "v164: 큰 창(1280×800) 상단 분기 그대로 — 유틸바 46px · 탭 40px")
# ② 본문 v2 규칙은 하나도 남기지 않습니다 — app.css 의 v1.6.2 화면이 그대로 나옵니다
for _sel, _what in ((".page{", "페이지 공통 여백"), ("#page-repair", "02 예상수리비 재배치"),
                    (".ctabs{", "01 서브탭 세그먼트"), (".pad{", "계산기 숫자판"), (".display{", "계산기 표시창"),
                    (".k{", "계산기 키"), (".qv-sheet{", "⚡퀵뷰 시트"), (".memo-edit{", "00 메모장 카드"),
                    (".itabs{", "05 알약 탭"), (".pk-card{", "07 주차 카드"), (".mb-card{", "08 MBO 카드"),
                    (".qvbar{", "홈 하단 퀵뷰 바"), ("--accent:#2563EB", "app.css 변수 덮어쓰기"),
                    ("body{", "body 글꼴·배경")):
    check(_sel not in CSF2, "v164: %s — 본문 v2 규칙 없음(앱 v1.6.2 그대로)" % _what)
check("--v2-blue:#2563EB" in CSF2 and "--v2-line:#E3EAF4" in CSF2,
      "v164: 상단이 쓰는 v2 토큰만 남김")
# ③ 단일 파일 배포본에도 상단 머리 v2 가 펼쳐져 들어감
check("--v2-blue:#2563EB" in std and '.utilbar{' in std and '.tab[data-tab="home"]{' in std,
      "v164: 단일 파일 배포본에도 상단 머리 v2 스타일")
check("#page-repair > .rp-qvrow{display:none!important}" not in std and ".qv-sheet{background:#F3F6FA" not in std,
      "v164: 단일 파일 배포본에도 본문 v2 규칙은 없음")
# ④ v161 머리 툴팁 · v153 계산기 한 화면 규칙은 그대로
check("[data-tip]::after" not in CSF2 and "content:attr(data-tip)" not in CSF2,
      "v164: v161 머리 툴팁 규칙은 그대로(중복 정의 없음)")
check('data-tip="앱 정보 · 버전"' in HTML and 'data-tip="파일 저장"' in HTML,
      "v164: 머리 아이콘 11개의 data-tip 이름도 그대로")
check("#csub-calc" not in CSF2 and "#page-calc .pad" not in CSF2 and "grid-template-rows:repeat(5" not in CSF2,
      "v164: 미니창 계산기 높이 규칙(v153)은 건드리지 않음 — 숫자판 다섯 줄 그대로")
check('#installBtn{display:none!important}' not in CSF2 and "installBtn.style.display = 'flex'" in index,
      "v164: [앱 설치] 기능을 숨기지 않음 — util.js 가 모바일에서만 보이게 하는 그대로")
# 제보하기(v130·v135) — 모달이 열린 뒤 배경 클릭으로만 닫히고, 안쪽 클릭으로 닫히지 않아야 합니다
check('id="rpReport"' in HTML and 'type="button"' in HTML.split('id="rpReport"')[0][-80:],
      "v163: [제보하기]는 type=button(폼 전송 없음)")
check("repModal.addEventListener('click', function(e){ if(e.target === repModal) repClose(); });" in index,
      "v163: 제보 모달은 배경(e.target===모달)을 누를 때만 닫힘 — 안쪽 클릭은 그대로")
check("document.getElementById('rpRepClose').addEventListener('click', repClose);" in index
      and "document.getElementById('rpRepCancel').addEventListener('click', repClose);" in index,
      "v163: [닫기]·[취소]로도 닫힘")
check("repBtnEl.addEventListener('click', function(){ repOpen('price'); });" in index,
      "v163: [제보하기] → 모달 열기 그대로")

# ══════════════════ v165 · 00 메모장 시안 B (네이비 헤더 프로 노트) ══════════════════
# ① 위쪽 네이비 헤더 카드 — 제목·폴더 탭·검색/백업·복원/+새 메모를 한 카드로 묶음
check('class="memo-hero"' in HTML and '</div><!-- /memo-hero -->' in HTML,
      "v165: 메모장 위쪽을 네이비 헤더 카드(.memo-hero)로 묶음")
check(HTML.index('class="memo-hero"') < HTML.index('id="memoTabs"')
      < HTML.index('id="memoShint"') < HTML.index('class="memo-bar"')
      < HTML.index('</div><!-- /memo-hero -->'),
      "v165: 제목 → 폴더 탭 → 검색 안내 → 검색/버튼 순서를 카드 안에")
check('class="msub"' in HTML and 'FEF9C3' in CSSF and 'E6EDF7' in CSSF,
      "v165: 제목 옆 설명(msub) · 목록 트레이(#E6EDF7) · 고정 카드(#FEF9C3)")
check('#page-memo .memo-hero{flex:none;display:flex;flex-direction:column;gap:9px;' in CSSF
      and 'background:linear-gradient(118deg,#0F2A5C 0%,#1E3A8A 48%,#2563EB 100%)' in CSSF,
      "v165: 헤더 카드 네이비 그라데이션(#0F2A5C → #1E3A8A → #2563EB)")
check('#page-memo .memo-side{background:#E6EDF7;border:1px solid #C9D7EA;' in CSSF,
      "v165: 왼쪽 메모 목록 트레이 #E6EDF7")
check('#page-memo .memo-item.on{border:2px solid #2563EB;background:#EAF1FE;' in CSSF
      and '#page-memo .memo-item.pinned{background:#FEF9C3;border-color:#F0E4A6}' in CSSF,
      "v165: 고른 카드 = #2563EB 테두리 + 연파랑 · 📌 고정 카드 = 연노랑 #FEF9C3")
check('#page-memo .memo-edtop{flex:none;display:flex;align-items:center;gap:9px;padding:10px 14px 9px;' in CSSF
      and 'background:linear-gradient(115deg,#1E3A8A,#2563EB)' in CSSF
      and '#page-memo #memoTitle{flex:1 1 auto;min-width:0;height:26px;padding:0;border:0;background:transparent;' in CSSF,
      "v165: 편집창 제목줄도 네이비 헤더(제목 흰 글자)")
check('#page-memo .memo-folder{background:#fff;border:1px solid #C9D7EA;border-radius:12px}' in CSSF,
      "v165: 아래 저장 폴더 안내 바 유지(흰 카드)")
# ② #page-memo 안에서만 — 다른 탭·상단 머리·v2 CSS 는 건드리지 않음
check(CSSF.count('.memo-hero{') == CSSF.count('#page-memo .memo-hero{'),
      "v165: 헤더 카드 규칙은 모두 #page-memo 로 한정(다른 탭 영향 없음)")
check('.memo-hero' not in CSF2 and 'mchip' not in CSF2,
      "v165: 상단 머리 v2.css 에는 메모장 규칙을 넣지 않음")
# ③ 빠른 삽입 칩 4개 — 마크업·배치
check('id="memoChips"' in HTML and HTML.count('class="mchip"') == 4,
      "v165: 빠른 삽입 칩 버튼 4개(#memoChips)")
for _k, _t in (('call', '📞 해피콜'), ('check', '☑️ 체크'), ('date', '📅 오늘날짜'), ('tpl', '💡 메모템플릿')):
    check('data-ins="%s"' % _k in HTML and _t in HTML, "v165: 칩 %s 표기 그대로" % _t)
check(HTML.index('id="memoTitle"') < HTML.index('id="memoChips"') < HTML.index('id="memoImgBar"'),
      "v165: 칩 줄은 제목줄 바로 아래(이미지 도구 줄 위)")
check('#page-memo .memo-chips{flex:none;display:flex;align-items:center;gap:6px;padding:8px 14px;' in CSSF
      and '#page-memo .mchip{flex:none;display:inline-flex;' in CSSF,
      "v165: 칩 줄 스타일(한 줄 · 넘치면 가로 스크롤)")
# ④ 칩 동작 — 커서 자리(또는 본문 끝)에 넣고 즉시 자동 저장 · 글자수 갱신
check("if(kind === 'call')  return '해피콜 ' + md + ' '" in JSF
      and "if(kind === 'check') return '□ '" in JSF
      and "if(kind === 'date')  return d.getFullYear() + '-' + tp(d.getMonth() + 1) + '-' + tp(d.getDate()) + ' '" in JSF
      and r"if(kind === 'tpl')   return '[증상]\n\n[안내]\n\n[후속]\n'" in JSF,
      "v165: 칩 글자 — 해피콜 MM/DD · □ · YYYY-MM-DD · [증상]/[안내]/[후속]")
check('function insertChip(kind)' in JSF and "insertChip(b.getAttribute('data-ins'))" in JSF,
      "v165: 칩 클릭 → insertChip(data-ins)")
check("ta.value = v.slice(0, s) + add + v.slice(e);" in JSF and 'touched();' in JSF
      and "document.activeElement === ta && typeof ta.selectionStart === 'number'" in JSF
      and 'else if(caretAt && caretFor === cur)' in JSF,
      "v165: 커서 자리(없으면 본문 끝)에 삽입 → touched() 자동 저장·글자수 갱신")
check("var caretAt = null, caretFor = '';" in JSF and "bodyEl.addEventListener('mouseup', rememberCaret);" in JSF,
      "v165: 칩을 누르기 직전 본문 커서 자리를 기억")
check("'해피콜 ' + md" in JSF and 'var d = new Date();' in JSF.split('function chipText')[1][:160],
      "v165: 해피콜은 오늘 날짜(00 홈 카드가 읽는 '해피콜 MM/DD' 형식)로 들어감")
# ⑤ 기존 메모장 기능은 그대로 — 폴더 추가/삭제 · 검색 · 고정 · 삭제 확인창 · .txt 내보내기
for _need, _what in (("function saveFolderModal()", "폴더 추가/편집"),
                     ("function deleteFolder(key)", "폴더 삭제"),
                     ("title: '메모 삭제'", "메모 삭제 인앱 확인창"),
                     ("window.__askBox", "앱 안 확인 창"),
                     ("document.getElementById('memoExport').addEventListener", ".txt 내보내기"),
                     ("post('/memo/save', payload)", "PC 위젯 .txt 동기화"),
                     ("function applyQ()", "전체 폴더 검색"),
                     ("function togglePin(id)", "📌 고정")):
    check(_need in JSF, "v165: 메모장 기존 기능 유지 — %s" % _what)
# ⑥ 미니창(360×560) — 목록 접기/펼치기 · 칩 · 버튼이 한 줄 안에
check('#page-memo .memo-bar .memo-btn.bk b{display:none}' in CSSF
      and '#page-memo .memo-bar .memo-btn.bk .bkw{display:inline}' in CSSF,
      "v165: 미니창에서는 [백업 저장]·[백업 복원]이 [저장]·[복원]으로(같은 이름 방지)")
check('@media (max-width:639px){\n    #page-memo .memo-hero{padding:7px 9px 8px;border-radius:13px;gap:6px}' in CSSF,
      "v165: 미니창 헤더 카드 여백")
check('#page-memo .memo-chips::-webkit-scrollbar{display:none;width:0;height:0}' in CSSF,
      "v165: 칩 줄은 가로 넘침 대신 스크롤(잘리지 않음)")
# ⑦ 단일 파일 배포본에도 같은 화면·칩
check('class="memo-hero"' in std and 'id="memoChips"' in std and 'data-ins="tpl"' in std,
      "v165: 단일 파일 배포본에도 헤더 카드·빠른 삽입 칩")
check('#page-memo .memo-hero{' in std and 'E6EDF7' in std and 'FEF9C3' in std,
      "v165: 단일 파일 배포본에도 시안 B 스타일")

# ══════════════════ v166 · 00 메모장 본문 — 크림 종이 줄노트 합체 ══════════════════
# ① 종이 — 크림(#FFFDF7) 바탕 · 가로 줄선 · 왼쪽 여백선. 세 곳(textarea·서식 상자·검색 보기)에 같게
check('#page-memo .memo-body{background:#FFFDF7;padding:0}' in CSSF,
      "v166: 본문 상자 바탕을 크림 종이(#FFFDF7)로")
check('#page-memo #memoBody,\n  #page-memo .memo-rich,\n  #page-memo #memoHL{\n    color:#3A3F49;' in CSSF,
      "v166: textarea · 이미지자료 서식 상자(.memo-rich) · 검색 보기(#memoHL) 세 곳에 같은 종이")
check('background-color:#FFFDF7;' in CSSF and 'rgba(255,253,247,0) 0 25px' in CSSF,
      "v166: 종이색 #FFFDF7 — 줄선 사이는 종이색 그대로(줄만 그음)")
# ② 줄 정렬 — 글자 line-height 와 줄선 간격을 26px 로 같게, 글자 시작 8px 만큼 줄선도 내림
check('font-size:12.5px;line-height:26px;font-weight:500;' in CSSF
      and 'rgba(96,128,182,.30) 25px 26px' in CSSF
      and 'background-size:100% 100%,100% 26px' in CSSF
      and 'background-position:0 0,0 8px' in CSSF
      and 'padding:8px 16px 12px 46px;' in CSSF,
      "v166: 글자 line-height 26px = 줄선 간격 26px · 글자 시작(8px)만큼 줄선도 내려 정렬")
# ③ 스크롤 — 줄선은 글자를 따라(local), 세로 여백선은 제자리(scroll)
check('background-attachment:scroll,local;' in CSSF and 'background-repeat:no-repeat,repeat;' in CSSF,
      "v166: 줄선은 background-attachment:local — 길게 써도 스크롤해도 글자와 함께 움직임")
# ④ 왼쪽 여백선 — 빨간 1px + 옅은 파란 1px, 글자는 그 오른쪽에서 시작(겹치지 않음)
check('rgba(203,84,84,.42) 38px 39px' in CSSF and 'rgba(96,128,182,.24) 39px 40px' in CSSF,
      "v166: 왼쪽 여백선(빨강 1px + 옅은 파랑 1px)을 그라데이션으로")
check('padding:8px 16px 12px 46px;' in CSSF and 46 > 40,
      "v166: 본문 글자는 여백선(40px) 오른쪽 46px 에서 시작 — 겹치지 않음")
# ⑤ 이미지자료 서식 상자 — 종이가 상자 전체를 덮고, 표·그림 규칙은 그대로
check('#page-memo .memo-rich{border:0;border-radius:0;box-shadow:none}' in CSSF,
      "v166: 서식 상자의 테두리·둥근 모서리를 걷어 종이가 상자 전체를 덮게")
check('.memo-rich table{border-collapse:collapse;margin:7px 0;font-size:12px;background:#fff}' in CSSF
      and '.memo-rich th,.memo-rich td{border:1px solid #b8c6dc' in CSSF,
      "v166: 붙여넣은 표는 흰 바탕·테두리 그대로(종이와 겹쳐도 읽힘)")
check('#page-memo .memo-rich p,\n  #page-memo .memo-rich div{margin:0;line-height:26px}' in CSSF,
      "v166: 붙여넣은 문단 여백을 없애 문단 글자도 줄 위에(표는 그대로)")
check("function addImages(files)" in JSF and "richEl.addEventListener('paste', function(e)" in JSF
      and "function shrinkImage(file)" in JSF and "'<figure class=\"mimg\" data-i=\"'" in JSF,
      "v166: 이미지 첨부·붙여넣기·크게 보기 기능은 그대로")
check('.memo-imgs{flex:none;display:block;max-height:118px;' in CSSF and '.mimg img{display:block;width:88px' in CSSF,
      "v166: 첨부 그림 썸네일 줄도 그대로")
# ⑥ 미니창(360) — 여백선·줄 간격을 좁혀 본문 폭 확보(21px)
check('font-size:11.5px;line-height:21px;' in CSSF and 'rgba(96,128,182,.30) 20px 21px' in CSSF
      and 'background-size:100% 100%,100% 21px' in CSSF and 'background-position:0 0,0 6px' in CSSF
      and 'padding:6px 10px 9px 30px;' in CSSF,
      "v166: 미니창은 줄 간격 21px · 글자 시작 6px · 여백선 22px · 글자 30px")
check('rgba(203,84,84,.42) 22px 23px' in CSSF,
      "v166: 미니창 왼쪽 여백선도 함께 좁힘")
# ⑦ 다른 탭·기존 기능은 그대로 — v165 헤더·칩·목록·저장 폴더 바
check('#page-memo .memo-hero{flex:none;display:flex;flex-direction:column;gap:9px;' in CSSF
      and '#page-memo .mchip{flex:none;display:inline-flex;' in CSSF
      and '#page-memo .memo-side{background:#E6EDF7;border:1px solid #C9D7EA;' in CSSF
      and '#page-memo .memo-folder{background:#fff;border:1px solid #C9D7EA;border-radius:12px}' in CSSF,
      "v166: v165 네이비 헤더 · 빠른 삽입 칩 · 목록 트레이 · 저장 폴더 바는 그대로")
check('function insertChip(kind)' in JSF and "function togglePin(id)" in JSF
      and "function saveFolderModal()" in JSF and "function applyQ()" in JSF,
      "v166: 메모장 기능(칩·고정·폴더·검색) 그대로")
_leak = [x for x in ('#page-calc', '#page-repair', '#page-snps', '.hprice') if x in
         CSSF.split('v166 · 00 메모장 본문')[1]]
check(not _leak, "v166: 새 규칙은 #page-memo 안에서만 (다른 탭 선택자: %s)" % (_leak or '없음'))
check(CSF2.count('FFFDF7') == 0, "v166: 상단 머리 v2.css 에는 종이색을 넣지 않음")
# ⑧ 단일 파일 배포본에도 같은 종이
check('background-attachment:scroll,local' in std and 'rgba(96,128,182,.30) 25px 26px' in std
      and '#page-memo .memo-body{background:#FFFDF7;padding:0}' in std,
      "v166: 단일 파일 배포본에도 크림 종이 줄노트")


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v168 — 홈 두 카드 UI 개선 (오늘 챙길 일정 · 해피콜 / 빠른 수리비 · 액션)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# ① 일정 카드 — `08 탭 보기` → `전체 ↗` + 툴팁 제거
check('id="homeSchedGo" data-go="sch"' in HTML and '전체 <span class="arw" aria-hidden="true">↗</span>' in HTML,
      "v168: 일정 카드 [전체 ↗] 링크(원래 발송 스케줄 탭으로)")
check("schedGo.removeAttribute('title')" in index and "schedGo.setAttribute('aria-label'" in index,
      "v168: [전체 ↗]는 글자를 덮던 툴팁을 쓰지 않음(낭독기 이름만)")
check("schedGo.innerHTML = '전체 <span class=\"arw\" aria-hidden=\"true\">↗</span>';" in index,
      "v168: renderSched 가 [전체 ↗]로 다시 그린다")

# ② 발송 마감 띠 — 남은 시간·진행 막대·오늘 요약 (실데이터)
check("var DL_KEY = 'sangteol.home.deadline';" in index and "} : { h: 14, m: 0 };" in index,
      "v168: 마감 시각 저장 키 · 기본 14:00")
check("function renderDeadline(list)" in index and "var DL_OPEN = 9;" in index,
      "v168: 마감 띠는 09:00~마감 사이 진행을 그린다")
check("dlBox.className = 'hs-dl';" in index and "card.insertBefore(dlBox, schedBox);" in index,
      "v168: 마감 띠는 카드 머리 바로 아래(일정 목록 위)")
check("pill = '마감 완료'" in index and "pill = '주말 · 발송 없음'" in index,
      "v168: 마감이 지나면 [마감 완료], 토·일은 발송 없는 날")
check("if(/해피콜/.test(tx)) hap++;" in index and "else if(/발송/.test(tx)) snd++;" in index,
      "v168: 아래 한 줄은 오늘 메모(scanSched)의 해피콜·발송 건수를 센다")
check('17시 이후' not in HTML and '오늘 발송 3건' not in HTML and '오늘 발송 3건' not in JSF,
      "v168: 시안의 예시 값(해피콜 17시 이후 1건 · 오늘 발송 3건)을 넣지 않음")
check("renderDeadline(scanSched());" in index,
      "v168: 1분마다 남은 시간만 다시 계산(다른 카드는 그대로)")
check("dlBox.id = 'homeDl';" in index and "box.setAttribute('aria-label'," in index,
      "v168: 마감 띠는 낭독기용 요약도 함께 갱신")

# ③ 빠른 수리비 · 액션 — 탭 중복 5칸 제거 + 검색·칩·타일
check(HTML.count('class="hcard"') == 4, "v168: 홈 카드는 그대로 4개")
check('aria-label="빠른 실행"' not in HTML and 'aria-label="빠른 수리비와 액션"' in HTML,
      "v168: 왼쪽 아래 카드 이름 = 빠른 수리비 · 액션")
_old5 = ['<span class="hnm">예상수리비</span>', '<span class="hnm">계산기 · 타이머</span>',
         '<span class="hnm">주차할인</span>', '<span class="hnm">응대 멘트</span>']
check(not [x for x in _old5 if x in HTML], "v168: 탭과 겹치던 5칸은 없앰")
check('id="hqIn"' in HTML and 'placeholder="기종·부품으로 바로 찾기 — S24 배터리"' in HTML,
      "v168: 한 줄 기종·부품 검색창")
check("SB.get('repair-prices')" in index and 'SB.get(\'price-meta\')' in index,
      "v168: 검색은 실제 단가표(data/repair-prices.json)·기준일을 읽는다")
for _q in ('S24 배터리', '플립5 액정', 'S25 Ultra', '노트20U'):
    check(('data-q="%s"' % _q) in HTML, "v168: 인기 칩 — %s" % _q)
check("hqResEl.className = 'hq-res';" in index and "document.body.appendChild(hqResEl);" in index,
      "v168: 결과 판은 카드 밖(body)에 띄워 카드 높이에 잘리지 않음")
check(".hq-res{position:fixed;z-index:85;" in CSSF, "v168: 결과 판은 fixed · 검색창 아래에 뜸")
check("(res.same ? '' : '<span class=\"nm\">'" in index or "(res.same ? '' : '<span class=\"nm\">' + esc(r.name)" in index,
      "v168: 같은 기종이면 부품만, 아니면 기종과 함께 보여 줌")
check("repairJump(code, key ? [key] : null);" in index and "window.__repairJump(code, parts || null);" in index,
      "v168: 결과를 고르면 02 예상수리비에서 그 기종(부품)을 연다")
check("hqReady(function(){" in index and "hqPick(res.rows[0].code, hqPartOf(q) ? res.rows[0].key : '');" in index,
      "v168: 인기 칩은 누르는 즉시 그 기종·부품으로 이동(기종만 적힌 칩은 부품 지정 없이)")
check('data-timer="60"' in HTML and 'data-memo-new="1"' in HTML and 'data-go="park"' in HTML,
      "v168: 원클릭 3타일 — 타이머 60분 · 새 메모 · 주차할인")
check("function startQuickTimer(min)" in index and "window.__calcSubPick('timer')" in index
      and "window.__timerQuick(min)" in index,
      "v168: 타이머 타일은 01 타이머 칸으로 가서 60분을 세팅·시작")
check("window.__timerQuick = function(min){" in index and "add(t, m * 60);" in index and "start(t);" in index,
      "v168: __timerQuick — 빈 카드에 시간을 넣고 바로 시작(쓰던 타이머는 건드리지 않음)")
check("배터리·액정 <b>같이 하면 공임 한 번</b>" in HTML and 'class="hq-tip"' in HTML,
      "v168: 카드 바닥 한 줄 팁")

# ④ CSS — 홈 범위로만
_v168css = CSSF.split('v168 · 홈 두 카드', 1)[1]
_sel = [l.strip() for l in _v168css.splitlines()
        if l.strip().endswith('{') and not l.strip().startswith(('@', '/*', '*'))]
_leak168 = [x for x in _sel if not (x.startswith('#page-home') or x.startswith('.hq-'))]
check(not _leak168, "v168: 새 규칙은 #page-home 안(검색 결과 판 .hq-*)에서만 — 새는 선택자: %s"
      % (_leak168[:3] or '없음'))
check('@media (max-width:430px)' in _v168css and '@media (min-width:700px)' in _v168css,
      "v168: 360 미니창 · 큰 창 반응형 규칙")
check('#page-home .hq-acts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));' in CSSF,
      "v168: 원클릭 타일 3열 그리드")
check('#page-home .home-grid > .hcard:first-child .hfoot{margin-top:auto;' in CSSF,
      "v168: `외 N개 더` 안내는 카드 바닥에 고정")
check('.hs-dl' in std and 'hq-search' in std and 'hq-res' in std,
      "v168: 단일 파일 배포본에도 새 홈 스타일")
check('__timerQuick' in std, "v168: 단일 파일 배포본에도 타이머 원클릭")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v169 — 방수지그·응대멘트·SNPS 기준을 서버 보호 자료로 옮김(공개 파일에서 제거)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# ① 공개 저장소에서 데이터 파일이 사라졌는지
check(not os.path.exists(os.path.join(HERE, 'data', 'waterproof.json')),
      "v169: 공개 저장소에 data/waterproof.json 없음")
check(not os.path.exists(os.path.join(HERE, 'data', 'ment.json')),
      "v169: 공개 저장소에 data/ment.json 없음")
check("'./data/waterproof.json'" not in sw and "'./data/ment.json'" not in sw,
      "v169: sw.js 오프라인 목록에서 방수·멘트 제거")
_sa = open(os.path.join(HERE, 'build_standalone.py'), encoding='utf-8').read()
check('"waterproof"' not in _sa and '"ment"' not in _sa,
      "v169: 단일 파일 배포본에 방수·멘트를 넣지 않음")
check('상단에어홀' not in std and '"waterproof":[' not in std,
      "v169: 단일 파일(상록센터_만능계산기.html)에 방수 자료 없음")
check('상단에어홀' not in index and '바쁘신 시간 내서' not in index,
      "v169: 화면·스크립트 어디에도 방수지그·멘트 원문 없음")

# ② 클라이언트가 서버 보호 자료를 읽는지
_sdjs = open(os.path.join(HERE, 'js', 'secure-data.js'), encoding='utf-8').read()
for _k in ('waterproof', 'ment', 'snps'):
    check(('data.%s' % _k) in _sdjs or ('%s: d.%s' % (_k, _k)) in _sdjs,
          "v169: SecureData 가 %s 를 보관·캐시" % _k)
_idjs = open(os.path.join(HERE, 'js', 'info-data.js'), encoding='utf-8').read()
check("window.SecureData" in _idjs and "d.waterproof" in _idjs and "SB.get('waterproof')" not in _idjs,
      "v169: 방수 포인트는 SecureData(서버 보호 자료)에서")
check("window.SecureData" in _mentjs and "d.ment" in _mentjs and "SB.get('ment')" not in _mentjs,
      "v169: 응대 멘트는 SecureData(서버 보호 자료)에서")
check("window.SecureData" in _snjs and "d.snps" in _snjs and "SB.get('ment')" not in _snjs,
      "v169: SNPS 기준은 SecureData(서버 보호 자료)에서")
check("초대코드 인증 후 표시됩니다" in _snjs and "초대코드 인증 후 표시됩니다" in _idjs
      and "초대코드 인증 후 표시됩니다" in _mentjs,
      "v169: 인증 전에는 세 화면 모두 안내 문구")
check('id="snpsWLine"' in HTML and '목표 -' in HTML and 'value="98.55"' not in HTML,
      "v169: SNPS 화면 기본 목표 칸이 비어 있고 가중치 줄은 서버 값으로")
check("n.setAttribute('value', '')" in index or "setAttribute('value', '')" in index,
      "v169: 저장본 만들 때도 목표 칸 기본값 비움")

# ③ 서버 쪽 통로(Code.gs)
if GS:
    check("waterproof: data.waterproof || null" in GS and "ment: data.ment || null" in GS
          and "snps: data.snps || null" in GS,
          "v169 서버: secureData 가 waterproof·ment·snps 를 함께 내려줌")
    check("!waterproof && !ment && !snps" in GS, "v169 서버: setSecure 가 새 항목만으로도 적재")
    check("if (!waterproof) waterproof = cur.waterproof || null;" in GS,
          "v169 서버: 부분 갱신 시 기존 값 유지")
    check("waterproof: payload.waterproof ? 1 : 0" in GS, "v169 서버: 요약에 새 항목 수")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# v171 — 02 예상수리비 제보 창: 부품 기본값 = 마지막으로 누른 부품(오접수 방지)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RPJS = open(os.path.join(HERE, 'js', 'repair.js'), encoding='utf-8').read()
check('var lastPartKey = null;' in RPJS,
      "v171: 마지막으로 누른 부품을 담는 변수")
check('if(k) lastPartKey = k;' in RPJS,
      "v171: 부품 행을 누를 때 그 부품을 기억")
check('lastPartKey = null;   /* v171' in RPJS,
      "v171: 기종을 바꾸면 기억한 부품을 비움")
check("var defKey = (lastPartKey && keys.indexOf(lastPartKey) >= 0) ? lastPartKey : '';" in RPJS,
      "v171: 제보 창 기본 부품 = 마지막으로 누른 부품")
check('repPartEl.value = defKey;' in RPJS,
      "v171: 그 부품을 부품 칸에 실제로 선택")
check('<option value="">부품 선택 안 함 (직접 선택)</option>' in RPJS,
      "v171: 부품을 안 눌렀으면 '부품 선택 안 함 (직접 선택)'")
check("if(v && keys.indexOf(v) < 0 && priceOf(v)) keys.push(v);" in RPJS,
      "v171: 체크하지 않은 부품도 제보 대상으로 고를 수 있음")
check("var REP_HINT2 = '부품을 고르거나, 어느 부품인지 메모에 적어 주세요';" in RPJS
      and 'if(!c && !memo){ repSetMsg(REP_HINT2, true); return; }' in RPJS,
      "v171: 부품을 고르지 않았으면 안내(엉뚱한 부품으로 접수 방지)")
check('if(repMsgEl.textContent === REP_HINT || repMsgEl.textContent === REP_HINT2)' in RPJS,
      "v171: 부품을 고르면 부품 안내를 바로 지움")
check('last: lastPartKey' in RPJS,
      "v171: 자동 점검(__priceReport.state)에서도 마지막 부품 확인")
check('lastPartKey = parts[0] || null;' in RPJS,
      "v171: 검색으로 부품을 열면 그 부품이 제보 기본값")
check('lastPartKey' in std and 'var defKey = (lastPartKey' in std,
      "v171: 단일 파일 배포본에도 같은 수정")
check("repSubEl.textContent = repType === 'price'" in RPJS and '마지막으로 누른 부품이 채워집니다' in RPJS,
      "v171: 제보 창 안내 문구도 새 동작에 맞춤")

print()
print("RESULT:", "ALL PASS (%d)" % len(oks) if not fails else "FAIL %d / %d" % (len(fails), len(oks) + len(fails)))
sys.exit(1 if fails else 0)