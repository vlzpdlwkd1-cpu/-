#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""똑똑수첩 접속 상태 점검 (v130 · A3)

    python3 tools/check_health.py          # 전부 점검 (사람이 볼 요약)
    python3 tools/check_health.py -q       # 실패한 것만
    python3 tools/check_health.py --json   # 기계가 읽을 요약(야간 점검·알림용)

무엇을 보는가
  ① 라이브 화면  https://vlzpdlwkd1-cpu.github.io/-/calc/  → HTTP 200 · 화면 버전(amVer · v133 부터는 js/data.js 의 VER)
                 이 지금 배포본과 같은지
  ② 라이브 단가표 data/repair-prices.json                   → HTTP 200 · JSON 으로 읽히는지
  ③ 서비스워커   sw.js                                     → HTTP 200 · `sangrok-calc-vNNN` 일치
  ④ 내려받기 화면 download.html                            → HTTP 200
  ⑤ 예비 주소    raw.githack.com (같은 저장소를 CDN 으로 한 겹 더)  → HTTP 200 · HTML 로 오는지
                 (CDN 캐시 때문에 버전이 몇 시간 늦을 수 있습니다 — 실패로 보지 않고 '늦음'으로 적습니다)
  ⑥ 초대코드 서버 Apps Script  ?action=ping               → ok:true · 배포 버전번호
  ⑦ 초대코드 서버 ?action=visitStats                      → ok:true · 오늘/7일 숫자

종료 코드: 0 = 전부 정상, 1 = 하나라도 실패(서버·라이브). 네트워크가 막힌 환경에서는
모든 항목이 실패로 나올 수 있으니, 야간 점검에서는 결과를 그대로 보고에 적습니다.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CALC = os.path.dirname(HERE)
SW = os.path.join(CALC, "sw.js")

LIVE = "https://vlzpdlwkd1-cpu.github.io/-/calc/"
LIVE_DL = LIVE + "download.html"
LIVE_DATA = LIVE + "data/repair-prices.json"
LIVE_SW = LIVE + "sw.js"
MIRROR = "https://raw.githack.com/vlzpdlwkd1-cpu/-/main/calc/"
MIRROR_DL = "https://raw.githack.com/vlzpdlwkd1-cpu/-/main/calc/download.html"
API = "https://script.google.com/macros/s/AKfycbwlEkvEMwY0K5gWj87fLT0t6MkHsnMqkP_lPkaAijLkOo_DQ-8GnpH7kkiSyUZcc_dPyw/exec"

results = []


def rec(name, ok, note, hard=True):
    results.append({"name": name, "ok": bool(ok), "note": note, "hard": hard})
    return ok


def fetch(url, timeout=25, binary=False):
    """(상태코드, 본문, 걸린 시간) — 실패하면 (None, 오류문자열, 시간)."""
    t0 = time.time()
    req = urllib.request.Request(url, headers={
        "User-Agent": "ttoktok-health/1.0",
        "Cache-Control": "no-cache",
    })
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read()
            code = r.status
        text = body if binary else body.decode("utf-8", "replace")
        return code, text, round(time.time() - t0, 1)
    except urllib.error.HTTPError as e:
        return e.code, str(e), round(time.time() - t0, 1)
    except Exception as e:  # noqa: BLE001 — 어떤 이유로든 결과만 남깁니다
        return None, "%s: %s" % (type(e).__name__, e), round(time.time() - t0, 1)


def jsonp_strip(text):
    """Apps Script 는 리다이렉트를 거치면 `)]}'` 접두어가 붙을 수 있습니다."""
    return re.sub(r"^\s*\)\]\}'[^\n]*\n", "", str(text or ""))


def page_ver(html):
    """v133 — 화면 코드가 모듈로 나뉘어 index.html 에는 `var VER` 이 없습니다.
       먼저 앱 정보 카드의 amVer 를, 없으면 js/data.js 의 VER 를 봅니다."""
    m = re.search(r'id="amVer">(v\d+)<', str(html or ""))
    if m:
        return m.group(1)
    try:
        code, body, _t = fetch(LIVE + "js/data.js")
        if code == 200:
            m2 = re.search(r"var VER = '(v\d+)'", body)
            return m2.group(1) if m2 else ""
    except Exception:
        pass
    return ""


def local_ver():
    try:
        with open(SW, encoding="utf-8") as f:
            m = re.search(r"const CACHE = 'sangrok-calc-(v\d+)'", f.read())
        return m.group(1) if m else ""
    except Exception:
        return ""


def main():
    quiet = "-q" in sys.argv
    as_json = "--json" in sys.argv
    want = local_ver()

    # ① 라이브 화면
    code, body, took = fetch(LIVE)
    got_ver = ""
    if code == 200:
        got_ver = page_ver(body)
    rec("라이브 화면", code == 200, "HTTP %s · %s초%s" % (
        code, took, (" · 화면 %s" % got_ver) if got_ver else ("" if code == 200 else " · " + str(body)[:80])))
    if code == 200:
        rec("화면 버전", (not want) or got_ver == want,
            "화면 %s · 이 저장소 %s" % (got_ver or "-", want or "-"))

    # ② 단가표
    code, body, took = fetch(LIVE_DATA)
    ok = False
    note = "HTTP %s · %s초" % (code, took)
    if code == 200:
        try:
            data = json.loads(body)
            n = len(data if isinstance(data, list) else (data.get("models") or []))
            ok = n > 0
            note += " · 모델 %d종" % n
        except Exception as e:  # noqa: BLE001
            note += " · JSON 아님(%s)" % e
    rec("라이브 단가표", ok, note)

    # ③ 서비스워커
    code, body, took = fetch(LIVE_SW)
    m = re.search(r"const CACHE = 'sangrok-calc-(v\d+)'", str(body)) if code == 200 else None
    sw_ver = m.group(1) if m else ""
    rec("서비스워커", code == 200, "HTTP %s · 캐시 %s" % (code, sw_ver or "-"))
    if code == 200:
        rec("캐시 버전", (not want) or sw_ver == want, "sw.js %s · 이 저장소 %s" % (sw_ver or "-", want or "-"))

    # ④ 내려받기 화면
    code, _b, took = fetch(LIVE_DL)
    rec("내려받기 화면", code == 200, "HTTP %s · %s초" % (code, took))

    # ⑤ 예비 주소(CDN) — 늦은 버전은 실패가 아닙니다
    code, body, took = fetch(MIRROR, timeout=40)
    mirror_ver = page_ver(body) if code == 200 else ""
    ctype_ok = code == 200 and "<!DOCTYPE HTML" in str(body)[:600].upper()
    rec("예비 주소(CDN)", ctype_ok, "HTTP %s · %s%s" % (
        code, ("화면 %s" % mirror_ver) if mirror_ver else "-", " · HTML 아님" if code == 200 and not ctype_ok else ""),
        hard=False)
    if ctype_ok and want and mirror_ver and mirror_ver != want:
        rec("예비 주소 최신성", False, "CDN 사본이 %s (지금 %s) — 캐시라 몇 시간 늦을 수 있음" % (mirror_ver, want), hard=False)
    code, _b, took = fetch(MIRROR_DL, timeout=40)
    rec("예비 내려받기", code == 200, "HTTP %s" % code, hard=False)

    # ⑥ 서버 ping
    code, body, took = fetch(API + "?action=ping&_=%d" % int(time.time() * 1000), timeout=30)
    obj = {}
    try:
        obj = json.loads(jsonp_strip(body)) if code == 200 else {}
    except Exception:
        obj = {}
    rec("초대코드 서버 ping", bool(obj.get("ok")), "HTTP %s · 서버 버전 %s%s" % (
        code, obj.get("server", "-"),
        (" · 자료 저장 " + str(obj.get("dataSavedAt") or "-")) if obj.get("ok") else (" · " + str(body)[:80])))

    # ⑦ 서버 visitStats
    code, body, took = fetch(API + "?action=visitStats&_=%d" % int(time.time() * 1000), timeout=30)
    obj = {}
    try:
        obj = json.loads(jsonp_strip(body)) if code == 200 else {}
    except Exception:
        obj = {}
    rec("초대코드 서버 visitStats", bool(obj.get("ok")),
        "오늘 %s명 · 7일 %s명" % (obj.get("today", "-"), obj.get("active7", "-")))

    fails = [r for r in results if not r["ok"] and r["hard"]]
    soft = [r for r in results if not r["ok"] and not r["hard"]]

    if as_json:
        print(json.dumps({
            "ok": not fails, "ver": want, "checkedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
            "results": results, "fails": [r["name"] for r in fails], "soft": [r["name"] for r in soft],
        }, ensure_ascii=False))
        return 0 if not fails else 1

    if not quiet:
        print("똑똑수첩 접속 상태 점검 · %s (저장소 버전 %s)" % (time.strftime("%Y-%m-%d %H:%M"), want or "?"))
        print("-" * 72)
    for r in results:
        if quiet and r["ok"]:
            continue
        print("%s  %-18s %s" % ("OK  " if r["ok"] else "WARN" if not r["hard"] else "FAIL", r["name"], r["note"]))
    print()
    if fails:
        print("RESULT: FAIL %d / %d — %s" % (len(fails), len(results), ", ".join(r["name"] for r in fails)))
        return 1
    print("RESULT: 정상 (%d항목%s)" % (len(results), (" · 참고 %d" % len(soft)) if soft else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
