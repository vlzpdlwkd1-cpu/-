#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""똑똑수첩 릴리스 무결성 검사 — 커밋·배포 전에 한 번에 돌립니다.

    python3 tools/check_release.py          # 검사만 (커밋 전 확인)
    python3 tools/check_release.py --fix    # 단일 파일 배포본을 index.html 로 다시 만든 뒤 검사
    python3 tools/check_release.py -q       # 실패만 보기

무엇을 보는가 (2026-12-05 · A2)
  ① 화면 버전 — index.html 의 `var VER`(여러 곳) · `amVer` 표기 == sw.js 의 CACHE 접미사
     (sangrok-calc-vNNN) == 단일 파일 배포본(상록센터_만능계산기.html)
  ② 런처 버전 — launcher-version.json version == mini.ps1 `$script:LauncherVer` ==
     download.html 의 `?v=` == `.bat` 안의 `$script:LauncherVer`
  ③ .bat 무결성 — launcher-version.json 의 sha256 == 실제 .bat 해시,
     네 개 .bat(똑똑수첩·미니창·엔지봇·만능계산기)이 같은 파일인지
  ④ 오프라인 캐시 — sw.js 의 ASSETS·DATA 목록 파일이 디스크에 모두 있는지
  ⑤ 단일 파일 배포본 — index.html 을 그대로 빌드한 결과와 같은지(어긋나면 --fix 로 재생성)
  ⑥ 문법 — index.html · 상록센터_만능계산기.html 안의 <script> 를 esprima 로 파싱

동작 메모: 이 검사는 파일을 읽기만 합니다(--fix 는 ⑤의 배포본만 다시 씁니다).
Windows 실기(PowerShell·Edge) 동작은 여기서 확인할 수 없습니다 — test_launcher_v92.py 가
구조 검사를, 승규 님 PC 가 실제 동작을 확인합니다.
"""
import base64
import gzip
import hashlib
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CALC = os.path.dirname(HERE)
INDEX = os.path.join(CALC, "index.html")
SW = os.path.join(CALC, "sw.js")
DL = os.path.join(CALC, "download.html")
VERJSON = os.path.join(CALC, "launcher-version.json")
PS1 = os.path.join(CALC, "launcher", "mini.ps1")
STANDALONE = os.path.join(CALC, "상록센터_만능계산기.html")
BATS = ["똑똑수첩.bat", "똑똑수첩_미니창.bat", "엔지봇_미니창.bat", "만능계산기_미니창.bat"]

fails = []
oks = []
quiet = "-q" in sys.argv


def ok(msg):
    oks.append(msg)
    if not quiet:
        print("OK   " + msg)


def fail(msg):
    fails.append(msg)
    print("FAIL " + msg)


def check(cond, msg):
    ok(msg) if cond else fail(msg)
    return bool(cond)


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def payload_text(text):
    """`.bat`/`mini.ps1` 글자에서 `#B64#` 아래 압축 본문을 풀어 돌려줍니다(런처와 같은 규칙)."""
    mark = "#" + "B64" + "#"
    i = text.rfind("\n" + mark)
    if i < 0:
        return None
    b64 = "".join(text[i + 1 + len(mark):].split())
    try:
        return gzip.decompress(base64.b64decode(b64)).decode("utf-8")
    except Exception:
        return None


def main():
    # ── 0) 파일이 있는지 ─────────────────────────────────────────────
    for p in (INDEX, SW, DL, VERJSON, PS1, STANDALONE):
        if not os.path.exists(p):
            fail("파일 없음: " + os.path.relpath(p, CALC))
    if fails:
        return 1

    # v133 — 화면 코드는 역할별 모듈로 나뉘었습니다.
    #   html  : index.html 껍데기(마크업)          — 화면 구조·순서 검사
    #   index : html + css/app.css + js/*.js(문서 순서) — 코드 문장 검사
    html = read(INDEX)
    css_path = os.path.join(CALC, "css", "app.css")
    modules = re.findall(r'<script src="\./js/([^"?.]+)\.js\?v=[^"]+"></script>', html)
    if not os.path.exists(css_path) or not modules:
        fail("모듈 구조(css/app.css · js/*.js)를 찾지 못했습니다")
        return 1
    index = html + "\n" + read(css_path) + "\n" + "".join(
        read(os.path.join(CALC, "js", n + ".js")) for n in modules)
    sw = read(SW)
    dl = read(DL)
    ps1 = read(PS1)
    try:
        ver = json.loads(read(VERJSON))
    except Exception as e:
        fail("launcher-version.json 을 읽지 못했습니다: %s" % e)
        return 1

    # ── ① 화면 버전 ────────────────────────────────────────────────
    m = re.search(r"const CACHE = 'sangrok-calc-(v\d+)'", sw)
    if not m:
        fail("sw.js 에서 CACHE 버전을 찾지 못했습니다")
        return 1
    web_ver = m.group(1)

    vers = re.findall(r"var VER = '(v\d+)'", index)
    check(len(vers) >= 2, "index.html 에 var VER 표기 %d곳" % len(vers))
    check(all(v == web_ver for v in vers),
          "index.html var VER 모두 = %s (실제 %s)" % (web_ver, sorted(set(vers))))

    am = re.search(r'id="amVer">([^<]+)<', index)
    check(bool(am) and am.group(1) == web_ver,
          "index.html amVer(앱 정보 카드) = %s (실제 %s)" % (web_ver, am.group(1) if am else "-"))

    std = read(STANDALONE)
    std_vers = re.findall(r"var VER = '(v\d+)'", std)
    check(bool(std_vers) and all(v == web_ver for v in std_vers),
          "단일 파일 배포본 var VER = %s (실제 %s)" % (web_ver, sorted(set(std_vers)) or "-"))

    # ── ② 런처 버전 ────────────────────────────────────────────────
    mp = re.search(r"\$script:LauncherVer\s*=\s*(\d+)", ps1)
    ps1_ver = int(mp.group(1)) if mp else -1
    man_ver = int(ver.get("version", -1) or -1)
    check(ps1_ver > 0, "mini.ps1 $script:LauncherVer = %d" % ps1_ver)
    check(man_ver == ps1_ver,
          "launcher-version.json version = %d == mini.ps1 %d" % (man_ver, ps1_ver))

    dls = sorted(set(re.findall(r"\?v=(\d+)", dl)))
    check(dls == [str(ps1_ver)],
          "download.html ?v= 값 = %d (실제 %s)" % (ps1_ver, dls or "-"))

    check(("?v=%d" % ps1_ver) in str(ver.get("url", "")),
          "launcher-version.json url 에 ?v=%d" % ps1_ver)

    # ── ③ .bat 무결성 ─────────────────────────────────────────────
    bat_path = os.path.join(CALC, BATS[0])
    bat_bytes = open(bat_path, "rb").read()
    got = hashlib.sha256(bat_bytes).hexdigest()
    want = str(ver.get("sha256", "")).strip().lower()
    check(re.fullmatch(r"[0-9a-f]{64}", want) is not None,
          "launcher-version.json 에 sha256 64자 hex")
    check(got == want, "launcher-version.json sha256 = 실제 .bat 해시 (%s)" % got[:16] + "...")

    for name in BATS[1:]:
        p = os.path.join(CALC, name)
        check(os.path.exists(p) and open(p, "rb").read() == bat_bytes,
              "호환 .bat 이 같은 파일: " + name)

    body = payload_text(bat_bytes.decode("utf-8", "ignore"))
    check(body is not None, ".bat 압축 본문을 풀 수 있음")
    if body:
        bm = re.search(r"\$script:LauncherVer\s*=\s*(\d+)", body)
        bat_ver = int(bm.group(1)) if bm else -1
        check(bat_ver == man_ver == ps1_ver,
              ".bat 안 LauncherVer = %d (매니페스트 %d · mini.ps1 %d)" % (bat_ver, man_ver, ps1_ver))
        check(body.replace("\r\n", "\n").strip() == ps1.replace("\r\n", "\n").strip(),
              ".bat 압축 본문 = mini.ps1 (내용 100% 같음)")

    if "sha256" not in ver:
        fail("launcher-version.json 에 sha256 필드가 없습니다 — build_launcher.py 를 다시 실행하세요")

    # ── ④ sw.js ASSETS 가 디스크에 있는지 ─────────────────────────
    names = re.findall(r"'\./([^']+)'", sw)
    assets = [n for n in names if n and not n.startswith("http")]
    if not assets:
        fail("sw.js 에서 ASSETS 목록을 찾지 못했습니다")
    for rel in assets:
        if rel == "":
            continue
        p = os.path.join(CALC, rel.replace("/", os.sep))
        check(os.path.exists(p), "sw.js ASSETS 있음: " + rel)

    # DATA 배열은 '... ./data/x.json' 형태 — 위 정규식이 함께 잡습니다(없다면 따로 확인)
    data_names = re.findall(r"'\./data/([A-Za-z0-9._-]+\.json)'", sw)
    for n in data_names:
        check(os.path.exists(os.path.join(CALC, "data", n)), "sw.js DATA 있음: data/" + n)

    # ── ⑤ 단일 파일 배포본 동기화 ────────────────────────────────
    import importlib.util
    spec = importlib.util.spec_from_file_location("build_standalone", os.path.join(CALC, "build_standalone.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    prev = read(STANDALONE)
    if "--fix" in sys.argv:
        dst, _ = mod.build()
        print("재생성:", os.path.relpath(dst, CALC))
        prev = read(STANDALONE)
    # 빌드를 그대로 한 번 더 돌려 나온 글자와 비교합니다(파일은 그대로 덮어씀).
    dst, _ = mod.build()
    built = read(STANDALONE)
    if "--fix" not in sys.argv and built != prev:
        # build() 가 DST 를 덮어썼으므로, 원래 내용을 되돌려 놓습니다.
        with open(STANDALONE, "w", encoding="utf-8") as f:
            f.write(prev)
        fail("단일 파일 배포본이 index.html 과 다릅니다 — `python3 tools/check_release.py --fix` 로 다시 만드세요")
    else:
        ok("단일 파일 배포본 = index.html 빌드 결과 (%s)" % os.path.basename(STANDALONE))

    # ── ⑥ 인라인 JS 문법 ─────────────────────────────────────────
    rc = 0
    for path in (INDEX, STANDALONE):
        r = subprocess.run([sys.executable, os.path.join(CALC, "check_js.py"), path],
                           capture_output=True, text=True)
        out = (r.stdout or "").strip()
        if r.returncode == 0:
            ok("문법 OK — %s (%s)" % (os.path.basename(path), out.splitlines()[-1] if out else "esprima"))
        else:
            rc = 1
            fail("문법 오류 — %s\n%s" % (os.path.basename(path), out or (r.stderr or "").strip()))

    # ── ⑦ 곁다리 위생 ─────────────────────────────────────────────
    check(not os.path.exists(os.path.join(CALC, ".vercel")),
          "calc/.vercel(만료 토큰 잔재) 없음")

    # ── ⑧ v125 — 사내 규정·주차 주소는 공개 파일에 0건 (초대코드 인증 기기만 서버에서 받음) ──
    secret_marks = [
        ("제5조", "임직원 할인 확인 절차 조항"),
        ("2조 3항", "임직원 할인 가족 조항"),
        ("humax", "주차 콘솔 주소"),
        ("console.humax", "주차 콘솔 주소(console)"),
        ("/discountItems", "주차 API 경로"),
        ("stores.store", "주차 API 경로(store)"),
        ("o.traffic", "주차 API 경로(traffic)"),
    ]
    for path in (INDEX, STANDALONE, SW):
        if path == SW:
            text = sw
        elif path == INDEX:
            text = index
        else:
            text = std
        name = os.path.basename(path)
        for mark, what in secret_marks:
            check(mark not in text, "%s 에 %s 없음('%s')" % (name, what, mark))
    check('js/secure-data.js' in html and "window.SecureData" in index and "parking: res.parking || null" in index,
          "index.html: 사내 자료(규정·주차 설정)는 secureData 로만 받음")
    check("data/glossary.json" not in index, "index.html: 용어집 암호문 파일 참조 없음")

    # ── ⑨ v126 — 홈 탭 (v137: 이름 '홈(이번 한 주도 화이팅😍)') ──────
    check('data-tab="home"' in index and 'id="page-home"' in index,
          "index.html: 홈 탭·화면 있음")
    check(html.index('data-tab="home"') < html.index('data-tab="memo"'),
          "index.html: 홈 탭이 맨 앞")
    check("home: document.getElementById('page-home')" in index,
          "index.html: 화면 전환에 홈 등록")
    check('id="page-home"' in std and 'data-tab="home"' in std,
          "단일 파일 배포본에도 홈")
    check(html.count('class="hcard"') == 4, "index.html: 홈 카드 4개")

    # ── ⑩ v127 — 전역 통합검색 (Ctrl+K) ─────────────────────────
    check('id="gsBtn"' in index and 'aria-controls="gsModal"' in index,
          "index.html: 상단 [검색] 버튼(gsBtn)")
    check(html.index('id="gsBtn"') < html.index('<div class="util">'),
          "index.html: 검색 버튼이 .util 묶음 밖 — 단일 파일 배포본에도 남음")
    check('id="gsModal"' in index and 'id="gsQ"' in index and 'id="gsRes"' in index,
          "index.html: 통합검색 카드(gsModal · gsQ · gsRes)")
    check("(e.ctrlKey || e.metaKey)" in index and "k === 'K'" in index,
          "index.html: Ctrl+K / Cmd+K 단축키")
    check("'ArrowDown'" in index and "'ArrowUp'" in index and "k === 'Enter'" in index and "k === 'Escape'" in index,
          "index.html: ↑↓ 이동 · Enter 열기 · Esc 닫기")
    for hook in ("window.__repairIndex", "window.__repairJump", "window.__eduJump",
                 "window.__infoJump", "window.__memoJump"):
        check(hook in index, "index.html: 검색 연결 고리 %s" % hook)
    check("sangteol.searchRecent.v1" in index, "index.html: 최근 본 항목은 이 기기에만 저장")
    check("if(it.sub === 'glossary' && !secureTerms()) continue;" in index,
          "index.html: 용어집은 인증(서버 자료) 전에는 검색에서 제외")
    check("'배터리'" in index and "'충전·급방전'" in index and "'해피콜'" in index and "'수리모드'" in index,
          "index.html: 추천 빠른 검색어 칩 7개")
    check('id="gsBtn"' in std and 'id="gsModal"' in std,
          "단일 파일 배포본에도 통합검색")
    check('상록센터' not in html[html.index('class="utilbar"'):html.index('<nav class="tabs"')],
          "index.html: 상단 머리에 '상록센터' 배지 없음")

    # ── ⑪ v128 — 런처 v95 : 주차 콘솔 주소·경로는 미니 .ps1·.bat 에도 0건 ──
    bat_txt = open(bat_path, encoding="utf-8", errors="ignore").read()
    bat_body = payload_text(bat_txt) or ""
    check(bool(bat_body), "v128: .bat 압축 본문을 풀어 확인")
    for mark, what in (("humax", "주차 콘솔 주소"), ("console.humax", "주차 콘솔 주소(console)"),
                       ("humax-parcs", "주차 콘솔 도메인"), ("stores.store", "주차 API 경로(store)"),
                       ("discountItems", "주차 API 경로"), ("o.traffic", "주차 API 경로(traffic)")):
        check(mark not in ps1, "v128: mini.ps1 에 %s 없음('%s')" % (what, mark))
        check(mark not in bat_body, "v128: .bat 압축 본문에 %s 없음('%s')" % (what, mark))
    check("$script:ParcsBase" not in ps1 and "$script:ParcsAllow" not in ps1,
          "v128: mini.ps1 에 콘솔 주소·허용 경로 상수 없음")
    check("function Test-ParcsBase" in ps1 and "function Test-ParcsPath" in ps1 and
          "$base = Test-ParcsBase $base" in ps1 and "$path = Test-ParcsPath $path" in ps1,
          "v128: 미니 런처는 웹이 넘긴 base·path 를 형식 검사한 뒤에만 호출")
    check('"parcs":2' in ps1, "v128: /ping parcs=2(주소를 받아 쓰는 런처)")

    # ── ⑫ v128 — 00 메모장 📌 고정 ──
    check('id="memoPin"' in index and "function togglePin(id){" in index,
          "v128: 메모장 [📌 고정] 버튼(편집창)")
    check("'<button class=\"memo-pin'" in index and "data-pin=\"1\"" in index,
          "v128: 메모 목록 각 항목에도 📌 고정 버튼")
    check("function pinFirst(list){" in index and "var list = displayNotes();" in index,
          "v128: 고정 메모를 목록 맨 위에")
    check("📌 고정 <b>" in index, "v128: 홈 메모 카드에 고정 개수 안내")
    check("pin: !!n.pin };   /* v128 — 예전 JSON(고정 없음)도 그대로 읽힙니다 */" in index,
          "v128: 예전 메모 JSON(고정 없음)과 호환")
    check("slot: rawSlot(n), pin: !!n.pin };" in index and "pin: !!b.pin };" in std,
          "v128: 백업 저장·복원에 pin 보존")
    check('id="memoPin"' in std and "function pinFirst(list){" in std,
          "v128: 단일 파일 배포본에도 📌 고정")

    # ── ⑬ v129 — 비서실 동료 이름 0건 + 실사용 접속 카운터(C5) ──
    office = os.path.dirname(CALC)
    office_data = os.path.join(office, "data.json")
    office_index = os.path.join(office, "index.html")
    od_txt = read(office_data) if os.path.exists(office_data) else ""
    oi_txt = read(office_index) if os.path.exists(office_index) else ""
    check(bool(od_txt) and bool(oi_txt), "v129: 비서실 data.json · index.html 있음")
    check('"memo"' not in od_txt, "v129: 비서실 data.json 에 이름(memo) 필드 0건")
    check('"memo"' not in oi_txt, "v129: 비서실 index.html(FALLBACK) 에 이름(memo) 필드 0건")
    # 이름 목록은 저장소가 아니라 워크스페이스의 비공개 파일에서 읽습니다(없으면 구조 검사만).
    guard = os.path.join(os.path.dirname(office), "notes", "public-name-guard.json")
    if os.path.exists(guard):
        try:
            names = json.loads(read(guard)).get("names") or []
        except Exception:
            names = []
        check(bool(names), "v129: 비공개 이름 목록 %d명" % len(names))
        leaked = [n for n in names if n in od_txt or n in oi_txt]
        check(not leaked, "v129: 공개 비서실 파일에 실명 0건 (문제 %s)" % (leaked or "없음"))
    else:
        ok("v129: 비공개 이름 목록 없음 — 구조 검사(memo 0건)만 수행")
    # 12-07 — 비서실에서 초대코드 목록·이름 메모 입력을 걷어냈습니다(건수 요약만 · 세부는 비서에게 문의).
    check("exportInviteMemos" not in oi_txt and "memo-input" not in oi_txt,
          "v129→12.07: 비서실은 초대코드 행·이름 메모 입력을 두지 않음(건수 요약만)")
    check("action=visitStats" in oi_txt and 'id="visitWeek"' in oi_txt,
          "v129: 비서실이 서버 visitStats 로 실사용 접속을 그림")
    check('js/visit-ping.js' in html and "var PING_VER = '%s';" % web_ver in index and ('var PING_VER = \'%s\';' % web_ver) in std,
          "v129: 똑똑수첩에 접속 핑(하루 1회·무음)")
    check("var KEY = 'sangteol.visitPing.v1';" in index and "if(ls(KEY) === day) return;" in index,
          "v129: 접속 핑은 기기당 하루 1회")
    check("+ '?action=visit'" in index and "'&ver=' + encodeURIComponent(PING_VER)" in index,
          "v129: 접속 핑은 코드·기기ID·버전만 보냄")
    gs_path = os.path.join(os.path.dirname(office), "work", "invite-server", "Code.gs")
    gs = read(gs_path) if os.path.exists(gs_path) else ""
    if gs:
        check("else if (a === 'visit') out = visit_(q.code, q.deviceId, q.ver);" in gs
              and "else if (a === 'visitstats') out = visitStats_();" in gs,
              "v129 서버: visit · visitStats 라우팅")
        check("var PROP_VISITS = 'SR_VISITS';" in gs and "function visitHash_(dev)" in gs,
              "v129 서버: 익명 해시로만 기기 구분")
        check("map.days[day].h[h] = 1;" in gs and "active7" in gs,
              "v129 서버: 같은 날 1대 · 오늘/7일 집계")
    else:
        ok("v129 서버: Code.gs 가 워크스페이스에 없음 — 건너뜀")

    # ── ⑭ v130 — C3 단가 오류 제보 · D6 단축키 · A1 예비 주소 · A3 상태 점검 ──
    check('id="rpReport"' in index and 'id="rpRepModal"' in index and "'?action=reportPrice'" in index,
          "v130: 02 예상수리비 [단가 오류 제보] 버튼·모달·전송")
    check('id="rpRepPart"' in index and 'id="rpRepAmount"' in index and 'id="rpRepMemo"' in index,
          "v130: 제보 모달 항목(부품·금액·메모)")
    check('js/keys.js' in html and "if(e.altKey && !e.ctrlKey && !e.metaKey){" in index,
          "v130: 키보드 단축키 스크립트(Alt 조합)")
    check("goNum('0' + d, false);" in index and "if(d === '0'){ if(!goNum('00', true)) goHome(); return; }" in index,
          "v130: Alt+1~9 · Alt+0 동작")
    check('class="tm-keys"' in index and 'Alt+H' in index, "v130: [순서] 창에 단축키 안내")
    check("k === 'K'" in index, "v130: 기존 Ctrl+K 유지")
    check('raw.githack.com/vlzpdlwkd1-cpu/-/main/calc/' in dl, "v130: download.html 에 예비 주소")
    check('raw.githack.com/vlzpdlwkd1-cpu/-/main/calc/' in read(office_index),
          "v130: 비서실에 예비 주소")
    hc = os.path.join(HERE, "check_health.py")
    check(os.path.exists(hc), "v130: tools/check_health.py 있음")
    if os.path.exists(hc):
        hct = read(hc)
        check("action=ping" in hct and "action=visitStats" in hct and "raw.githack.com" in hct,
              "v130: 상태 점검은 라이브·예비 주소·서버 ping·visitStats 를 봄")
    if gs:
        check("else if (a === 'reportprice') out = reportPrice_(" in gs and
              "else if (a === 'pricereports') out = priceReports_(q.key, q.clear);" in gs and
              "else if (a === 'ping') out = ping_();" in gs,
              "v130 서버: reportPrice · priceReports · ping 라우팅")
        check("var PROP_PRICE_REPORTS = 'SR_PRICE_REPORTS';" in gs and
              "while (list.length > PRICE_REPORT_MAX) list.shift();" in gs,
              "v130 서버: SR_PRICE_REPORTS 최근 100건")

    # ── ⑮ v131 — 비서실 14일 실사용 추이·재방문(리텐션) · 02 단가 기준일/최근 대조일 ──
    check('id="visitPanel"' in oi_txt and 'id="vpBars"' in oi_txt and "function renderVisitTrend()" in oi_txt,
          "v131: 비서실 14일 실사용 추이 막대")
    check('id="vpLegend"' in oi_txt and "재방문 <b>" in oi_txt and "연속 <b>" in oi_txt,
          "v131: 비서실 재방문·연속(리텐션) 칩")
    check("VISIT.days = obj.days" in oi_txt and "Array.isArray(obj.week)" in oi_txt,
          "v131: 서버 days(14일) · 예전 week(7일) 모두 대응")
    _vb = oi_txt[oi_txt.index("function loadVisitStats()"):]
    _vb = _vb[:_vb.index("function renderKpis")]
    check("sangrokDeviceId" not in _vb and "deviceId" not in _vb,
          "v131: 비서실은 서버 숫자만 받음(기기ID 없음)")
    if gs:
        check("days.push({ d: day, n: n })" in gs and "repeatRate7: active7 ? Math.round(rep7 * 100 / active7) : 0" in gs,
              "v131 서버: 14일 추이·재방문율 집계")
        check("retention: c.retention, days: c.days, week: c.week, versions: c.versions" in gs,
              "v131 서버: visitStats 에 리텐션·14일 포함")
        check("return hex.slice(0, 8);" in gs and "for (i = 0; i < VISIT_KEEP_DAYS; i++) {" in gs,
              "v131 서버: 해시 8자 · 14일 보관")
    pm = os.path.join(CALC, "data", "price-meta.json")
    check(os.path.exists(pm), "v131: data/price-meta.json 있음")
    if os.path.exists(pm):
        try:
            meta = json.loads(read(pm))
            nprice = len(json.loads(read(os.path.join(CALC, "data", "repair-prices.json"))))
        except Exception:
            meta, nprice = {}, 0
        check(bool(meta.get("basis")) and bool(meta.get("checked")),
              "v131: 단가 기준일·최근 대조일 값")
        check(int(meta.get("models") or 0) == nprice,
              "v131: price-meta 모델 수 = 단가표 %d종" % nprice)
    check('id="rpBasis"' in index and 'id="rpBasisFull"' in index and "function paintBasis(meta)" in index,
          "v131: 02 상단·하단 단가 기준일 표시")
    check("SB.get('price-meta')" in index and 'id="rpBasis"' in std,
          "v131: 단일 파일 배포본에도 기준일")
    check("'./data/price-meta.json'" in sw, "v131: sw.js DATA 에 price-meta.json")

    # ── ⑯ v132 — 신규 초대코드 8자리 영숫자 · 기존 SR-XXXX 호환 ──
    check('placeholder="ABCD-2345"' in index and 'placeholder="ABCD-2345"' in std,
          "v132: 초대코드 입력란 예시가 8자리(ABCD-2345)")
    check("function norm(s){ return String(s || '').replace(/[\\s\\-_]/g, '').toUpperCase(); }" in index,
          "v132: 화면이 하이픈·공백·소문자를 지우고 비교(기존 코드도 통과)")
    check("8자리(예: ABCD-2345)" in index and "SR-0000 코드도 그대로" in index,
          "v132: 게이트 안내에 새 코드·기존 코드 안내")
    # 12-07 — 코드 행을 그리지 않으므로 판별식도 함께 걷어냈습니다(코드 문자열은 공개 파일에 없음).
    _memo_re = re.search(r"var MEMO_CODE_RE = /(.+?)/i;", oi_txt)
    check(_memo_re is None and "SR-" not in od_txt and "SR-" not in oi_txt,
          "v132→12.07: 비서실에 초대코드 행·코드 문자열 0건")
    if gs:
        check("var SERVER_VER = 10;" in gs and "var CODE_LEN = 8;" in gs,
              "v156 서버: 배포 버전 10 · 새 코드 길이 8")
        check("var CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';" in gs,
              "v132 서버: 31글자(0·O·1·I·L 제외)")
        check("var cand = randCode_();" in gs and "'SR' + ('0000' + Math.floor(Math.random() * 10000)).slice(-4)" not in gs,
              "v132 서버: 자동 발급이 SR+4자리가 아니라 randCode_")
        check("function randCode_()" in gs and "out += CODE_ALPHABET.charAt(Math.floor(Math.random() * CODE_ALPHABET.length));" in gs,
              "v132 서버: 8자리 생성 함수")
        check("function norm_(code)" in gs and "replace(/[\\s\\-_]/g, '').toUpperCase()" in gs,
              "v132 서버: 코드 정규화(하이픈·공백 제거·대문자)")
    else:
        ok("v132 서버: Code.gs 가 워크스페이스에 없음 — 건너뜀")

    # ── ⑰ v133 — 09 본문·Wi-Fi QR 서버 이동 + 화면 코드 모듈 분리 ──
    check(os.path.exists(css_path), "v133: css/app.css 있음")
    for name in modules:
        check(os.path.exists(os.path.join(CALC, "js", name + ".js")), "v133: js/" + name + ".js 있음")
    listed = re.findall(r"'\./((?:css|js)/[^']+)'", sw)
    missing = [p for p in (["css/app.css"] + ["js/%s.js" % n for n in modules]) if p not in listed]
    check(not missing, "v133: sw.js CORE 에 CSS 1 · JS %d 전부 등록 (빠진 것: %s)"
          % (len(modules), missing or "없음"))

    # ── v163 — 화면이 부르는 CSS 를 하나도 빠짐없이 sw.js CORE 에 등록 ──
    #   (index.html 의 <link rel="stylesheet"> 순서 그대로 · v2.css 같은 두 번째 장도 포함)
    sheet_links = re.findall(r'<link rel="stylesheet" href="\./((?:css/)?[^"?]+\.css)\?v=[^"]+">', html)
    check(bool(sheet_links), "v163: index.html 에 스타일 장이 있음 (%s)" % (sheet_links or "-"))
    sheet_missing = [p for p in sheet_links if ("'./" + p + "'") not in sw]
    check(not sheet_missing, "v163: 화면이 부르는 CSS %d장 모두 sw.js CORE 에 등록 (빠진 것: %s)"
          % (len(sheet_links), sheet_missing or "없음"))
    for p in sheet_links:
        check(os.path.exists(os.path.join(CALC, p.replace("/", os.sep))), "v163: %s 파일 있음" % p)
    check("css/app.css" in sheet_links and "css/v2.css" in sheet_links,
          "v163: app.css 뒤에 v2.css 를 함께 부름 (%s)" % sheet_links)
    if "css/v2.css" in sheet_links:
        check(sheet_links.index("css/app.css") < sheet_links.index("css/v2.css"),
              "v163: v2.css 는 app.css 다음(던어쓰기 순서)")

    check("const CACHE = 'sangrok-calc-%s'" % web_ver in sw, "v133: sw.js 캐시 = %s" % web_ver)
    check("/\/js\/[^/]+\.js$/.test(url.pathname)" in sw and "codeFirst(req)" in sw,
          "v133: sw.js — 모듈은 네트워크 우선(배포 직후 바로 반영) + 오프라인 사본")
    check('<link rel="stylesheet" href="./css/app.css?v=' in html, "v133: index.html 이 css/app.css 를 부름")
    check('js/protected.js' in html and 'js/edu.js' in html and 'js/wifi.js' in html,
          "v133: 보호 자료·교육자료·Wi-Fi 모듈 연결")

    # 공개 소스 어디에도 09 본문·Wi-Fi 원문이 없어야 합니다
    public = {"index.html": html, "css/app.css": read(css_path), "sw.js": sw,
              "상록센터_만능계산기.html": std}
    if "css/v2.css" in sheet_links:
        public["css/v2.css"] = read(os.path.join(CALC, "css", "v2.css"))
    for name in modules:
        public["js/" + name + ".js"] = read(os.path.join(CALC, "js", name + ".js"))
    secret_marks = ["svc15883366", "svciptime", "svctest5", "WIFI:S:",
                    '<article class="rs-card"', '<article class="lg-card"', '<article class="db-card"',
                    '<article class="chg-card', '<section class="edu-sec"',
                    "LTE 기반기술", "massive MIMO", "Component 사용이력", "ASOC 85%"]
    leaked = []
    for fname, text in public.items():
        for mark in secret_marks:
            if mark in text:
                leaked.append("%s:%s" % (fname, mark))
    check(not leaked, "v133: 공개 소스(HTML·CSS·JS·단일 파일·sw)에 09 본문·Wi-Fi 원문 0건 (문제: %s)"
          % (leaked[:4] or "없음"))

    # 잠금 안내 · 보호 자료 로더
    check('id="eduLock"' in html and 'id="eduLockRetry"' in html, "v133: 09 인증 전 잠금 안내 자리")
    check("action: 'protectedData'" in index and "var KEY = 'sangteolProtected.v1';" in index,
          "v133: 보호 자료는 action=protectedData + 이 기기 사본(sangteolProtected.v1)")
    check("document.dispatchEvent(new CustomEvent('sangteol:protected'" in index,
          "v133: 자료가 오면 화면에 알림(sangteol:protected)")
    check("if(res.reason === 'invalid' || res.reason === 'already_used'){ clear();" in index,
          "v133: 회수·무효면 보호 자료 사본도 삭제")
    check("window.Protected.refresh()" in index and "window.Protected.clear()" in index,
          "v133: 초대 통과 시 받기 · 잠기면 지우기")
    check("if(window.__gsEduReset) window.__gsEduReset();" in index,
          "v133: 통합검색 교육자료 색인도 다시(본문이 붙은 뒤)")
    check("WIFI:S:" not in index and "svc15883366" not in index, "v133: Wi-Fi QR 원문은 코드에 없음")

    # 서버 — protectedData/setProtected(관리자) · gzip+base64 조각 저장
    if gs:
        check("else if (a === 'protecteddata') out = protectedData_(q.code, q.deviceId);" in gs,
              "v133 서버: action=protectedData 라우팅(초대코드+기기)")
        check("else if (a === 'setprotected') out = setProtected_(q.key || body.key, body);" in gs,
              "v133 서버: setProtected 는 POST·관리자 키")
        check("var PROP_PROTECTED_META = 'PROTECTED_META';" in gs and
              "var PROP_PROTECTED_CHUNK = 'PROTECTED_C';" in gs, "v133 서버: 보호 자료 저장소")
        check("Utilities.gzip(" in gs and "Utilities.ungzip(" in gs,
              "v133 서버: gzip+base64 조각으로만 저장(평문 없음)")
        check("var v = verify_(code, deviceId);" in gs and "function protectedData_(code, deviceId)" in gs,
              "v133 서버: 초대코드를 통과한 기기에만 내려줌")
        check("function protectedStatus_(key)" in gs and "meta.ok = true;" in gs,
              "v133 서버: 관리자 요약(내용 없이 조각 수·시각만)")
        check("protectedSavedAt" in gs, "v133 서버: ping 에 보호 자료 저장 시각")
    # 사설 원본(워크스페이스)이 있으면 조각 구성까지 확인합니다
    _priv = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(office))), "work",
                         "protected-content", "payload-v9.json")
    if os.path.exists(_priv):
        try:
            _p = json.loads(read(_priv))
        except Exception:
            _p = {}
        edu = _p.get("edu") or {}
        check(sorted(edu.keys()) == ["basic", "charge", "debug", "log", "reset"],
              "v133 사설 원본: 교육자료 5조각")
        check(all(len(edu.get(k) or "") > 5000 for k in edu), "v133 사설 원본: 조각마다 본문 있음")
        check(len((_p.get("wifi") or {}).get("nets") or []) == 2, "v133 사설 원본: Wi-Fi 2개")
        # 보호 자료는 09·Wi-Fi 본문을 다시 올릴 때만 버전이 올라가므로 앱 버전과 다를 수 있습니다.
        # (v134부터 앱 캐시만 올리는 배포는 보호 자료를 건드리지 않습니다 — 앞선 미래 버전만 막습니다.)
        _pv = str(_p.get("version") or "")
        check(re.fullmatch(r"v\d+", _pv) is not None and int(_pv[1:]) <= int(web_ver[1:]),
              "v133 사설 원본: 버전 %s (앱 %s 이하)" % (_pv or "-", web_ver))
    else:
        ok("v133 사설 원본(work/protected-content) 없음 — 구조 검사만")

    # ── ⑱ v134 — 02 예상수리비 [📋 변동 내역] 모달 ───────────────────
    pc = os.path.join(CALC, "data", "price-changes.json")
    check(os.path.exists(pc), "v134: data/price-changes.json 있음")
    if os.path.exists(pc):
        try:
            pcd = json.loads(read(pc))
        except Exception:
            pcd = {}
        check(isinstance(pcd.get("changes"), list), "v134: 변동 내역은 changes 배열")
        check("basis" in pcd and "checked" in pcd, "v134: 기준일·대조일 값")
    check("'./data/price-changes.json'" in sw, "v134: sw.js DATA 에 price-changes.json")
    check('id="rpChanges"' in html and "📋 변동 내역" in html, "v134: 02 헤더에 [📋 변동 내역] 버튼")
    check('id="rpChgModal"' in html and 'id="rpChgList"' in html and 'id="rpChgChips"' in html,
          "v134: 변동 내역 모달(분류 칩·목록)")
    check(".rpc-item" in read(css_path) and ".rpc-chip" in read(css_path), "v134: 변동 내역 목록·칩 스타일")
    check("SB.get('price-changes')" in index, "v134: 화면이 data/price-changes.json 을 읽음")
    check("function chgPick" in index and "pickModel(m)" in index,
          "v134: 항목을 누르면 그 기종을 02 에서 엽니다")
    check("price-changes" in std, "v134: 단일 파일 배포본에도 변동 내역")

    # ── ⑲ v135 — 동료 제보 유형 · 모바일 한 손 퀵 뷰 · 비서실 제보 현황 ──
    css_txt = read(css_path)
    check('id="rpRepTypes"' in html and 'data-rt="model"' in html and 'data-rt="idea"' in html,
          "v135: 제보 모달에 유형 선택(단가 오류·모델 누락·정보·기능 제안)")
    check('id="rpRepSubject"' in html and "'&category=' + encodeURIComponent(repType)" in index,
          "v135: 유형을 payload(category)로 함께 — action=reportPrice 는 그대로")
    check('id="qvBar"' in html and 'id="qvBtn"' in html and 'id="qvPanel"' in html,
          "v135: 모바일 퀵 바·패널")
    check('js/quickview.js' in html and './js/quickview.js' in sw,
          "v135: 퀵 뷰 모듈이 index·sw 에 연결")
    check("var RECENT_KEY = 'sangteol.qvRecent.v1';" in index and 'var RECENT_MAX = 4;' in index,
          "v135: 최근 본 기종 4개 · 이 기기에만")
    check('@media (max-width:600px)' in css_txt and 'body.wide .qvbar{' in css_txt,
          "v135: 퀵 바는 스마트폰 폭에서만(PC·위젯 화면 그대로)")
    check('.qv-card b{font-size:23px' in css_txt and '--accent:#1E56C4' in css_txt,
          "v135: 퀵 뷰 큰 글씨 · 소프트 블루 포인트")
    check('"reports"' in oi_txt or "'reports'" in oi_txt, "v135: 비서실이 동료 제보 현황을 그림")
    try:
        _odj = json.loads(read(os.path.join(CALC, "..", "data.json")))
        check(isinstance(_odj.get("reports"), dict) and "count" in _odj["reports"] and "items" in _odj["reports"],
              "v135: 비서실 data.json 에 reports{count,items}")
    except Exception as e:  # noqa: BLE001
        ok("v135: 비서실 data.json 없음 — 건너뜀 (%s)" % e)

    # ── ⑳ v136 — 간편 한줄 제보(기종·부품 선택 없이 메모 한 줄로 전송) ──────
    check("repSetMsg('기종을 먼저 골라 주세요'" not in index and "repSetMsg('제보할 부품을 먼저 골라 주세요'" not in index,
          "v136: 제보에 기종·부품 선택을 강제하지 않음")
    check("(c ? c.label : '단가 제보')" in index and "|| subject || '자유제보'" in index,
          "v136: 기종·부품이 없으면 자유제보·단가 제보로 전송")
    check("'예: S26 울트라 배터리값 틀림 69000이 아니라 71000임'" in index,
          "v136: 메모 칸에 한 줄 제보 예시")
    check("else repMemoEl.focus();" in index, "v136: 모달을 열면 메모 칸에 커서")
    check("기종·부품을 고르지 않아도 됩니다" in html, "v136: 모달 안내문에 ‘고르지 않아도 됨’")
    check("자유제보" in std and "자유 제보 (기종 없이)" in std, "v136: 단일 파일 배포본에도 간편 제보")

    # ── ㉑ v137 — 홈 문구 정리(탭 이름 · 카드 아래 안내 삭제) ──────────────
    check('>홈(이번 한 주도 화이팅😍)</button>' in html,
          "v137: 상단 홈 탭 이름 '홈(이번 한 주도 화이팅😍)'")
    check('<span class="tnum">00</span>홈' not in html and "['home', '', '홈(이번 한 주도 화이팅😍)']" in index,
          "v137: 홈 탭 번호 없이 등록")
    check('aria-label="홈(이번 한 주도 화이팅😍)"' in html and 'aria-label="홈 이번 한 주도 화이팅"' in html,
          "v137: 홈 탭·화면 aria-label 도 같은 문구")
    check('00 홈(오늘)' not in index, "v137: 옛 이름 '00 홈(오늘)' 남지 않음")
    check('바뀐 내용은 왼쪽 위' not in index and '눌러도 보여요' not in index,
          "v137: '이번 주 바뀐 단가·자료' 카드 아래 안내 삭제")
    check("var UPDATES = [" in index and "갤럭시 S21 배터리 71,500원 반영" in index,
          "v137: 기존 바뀐 단가·자료 항목은 그대로")
    check("갤럭시 S21 배터리 71,500원 반영" in std and '바뀐 내용은 왼쪽 위' not in std,
          "v137: 단일 파일 배포본에도 같음")

    # ── ㉒ v144 — 홈 '단가' 줄 아코디언(바뀐 내역 한 줄 펼치기) ────────────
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
    check(".hrow.hprice{padding:0;gap:0;align-items:stretch;overflow:hidden}" in read(css_path),
          "v144: 단가 줄 — 화살표·[02 탭] 배치 스타일")
    check(".hpr .prnm{flex:1 1 auto;min-width:0" in read(css_path)
          and ".hpr .prp{flex:none" in read(css_path),
          "v144: 펼친 목록이 한 줄에 1건(이름만 줄어들고 금액은 그대로)")
    check(".hprice.on .hchev{transform:rotate(180deg)}" in read(css_path),
          "v144: 펼치면 화살표가 위로")
    check(".hprice .hpt .prpt, .hpr .prpt{display:none}" in read(css_path),
          "v144: 360 미니창에서는 부품 이름만 숨김(잘림 없이)")
    check("갤럭시 S21 배터리 71,500원 반영" in index and "갤럭시 S21 배터리 71,500원 반영" in std,
          "v144: 자료를 못 읽으면 기존 문구를 그대로(폴백)")
    check('data-price-toggle="1"' in std and "homePriceAc" in std and 'hac-pop' in std,
          "v144: 단일 파일 배포본에도 펼치기")
    check('.hac-pop{position:fixed' in read(css_path) and 'placePrice()' in index
          and 'getBoundingClientRect()' in index,
          "v144: 카드 높이에 잘리지 않는 떠 있는 상자 — 단가 줄 아래에 폭 맞춰 띄움")
    check('data-price-go="repair"' in index, "v144: 상자 안에서 02 예상수리비 전체 보기")

    # ── v164 — 상단 머리만 v2 유지 · 본문은 app.css(v1.6.2) ────────
    v2_path = os.path.join(CALC, "css", "v2.css")
    if os.path.exists(v2_path):
        v2 = read(v2_path)
        check(".utilbar{" in v2 and ".tabs{" in v2 and '.tab[data-tab="home"]{' in v2,
              "v164: 상단 머리 규칙(유틸바 · 🏠 홈 캡슐 · 탭 칩)")
        check("--v2-blue:#2563EB" in v2 and "--v2-line:#E3EAF4" in v2, "v164: 상단 전용 토큰")
        check("--accent:#2563EB" not in v2 and "--card:#FFFFFF" not in v2 and "body{" not in v2,
              "v164: app.css 변수·body 는 건드리지 않음(본문 v1.6.2 톤 그대로)")
        _leaks = [x for x in (".page{", "#page-repair", ".ctabs{", ".pad{", ".display{", ".k{",
                              ".qv-sheet{", ".memo-edit{", ".itabs{", ".pk-card{", ".mb-card{",
                              ".qvbar{") if x in v2]
        check(not _leaks, "v164: 본문 v2 규칙 없음 (남은 것: %s)" % (_leaks or "없음"))
        check("@media (min-width:760px){" in v2 and ".tabs{padding:9px 22px 11px" in v2,
              "v164: 큰 창(1280×800) 상단 분기 그대로")
        check("content:attr(data-tip)" not in v2 and "[data-tip]::after" not in v2,
              "v164: v161 툴팁 규칙을 다시 쓰지 않음(그대로 동작)")
        check("--v2-blue:#2563EB" in std and '.tab[data-tab="home"]{' in std,
              "v164: 단일 파일 배포본에도 상단 머리 v2")
    else:
        fail("v164: css/v2.css 가 없습니다")

    # ── v166 — 00 메모장 본문: 크림 종이 줄노트(시안 A)를 B 헤더 안쪽에 합체 ────────
    _css = read(css_path)
    check("#page-memo .memo-body{background:#FFFDF7;padding:0}" in _css,
          "v166: 메모장 본문 바탕 = 크림 종이 #FFFDF7")
    check("#page-memo #memoBody,\n  #page-memo .memo-rich,\n  #page-memo #memoHL{" in _css,
          "v166: textarea · 이미지자료 서식 상자 · 검색 보기 세 곳에 같은 종이")
    check("font-size:12.5px;line-height:26px;font-weight:500;" in _css
          and "rgba(96,128,182,.30) 25px 26px" in _css
          and "background-position:0 0,0 8px" in _css,
          "v166: 글자 line-height 26px = 줄선 26px · 글자 시작만큼 줄선도 내림")
    check("background-attachment:scroll,local" in _css,
          "v166: 줄선은 local — 스크롤해도 글자와 함께 움직임")
    check("rgba(203,84,84,.42) 38px 39px" in _css and "padding:8px 16px 12px 46px" in _css,
          "v166: 왼쪽 여백선 오른쪽에서 글자 시작(겹치지 않음)")
    check("background-attachment:scroll,local" in std and "#page-memo .memo-body{background:#FFFDF7;padding:0}" in std,
          "v166: 단일 파일 배포본에도 같은 종이")

    print()
    if fails:
        print("RESULT: FAIL %d / %d" % (len(fails), len(oks) + len(fails)))
        return 1
    print("RESULT: ALL PASS (%d)" % len(oks))
    return 0


if __name__ == "__main__":
    sys.exit(main())
