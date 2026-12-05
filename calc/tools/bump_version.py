#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""화면 버전을 한 번에 올립니다 (v134 — 화면 코드 모듈 분리 뒤 버전 자리가 여러 곳이라서).

    python3 tools/bump_version.py v135     # 미리 보기 없이 바로 고침
    python3 tools/bump_version.py v135 --dry

고치는 곳 (check_release.py ①·test_launcher_v92.py ③ 이 서로 같은지 보는 자리)
  · index.html      ?v=vNNN (css·js 링크 전부) · amVer 카드
  · sw.js           CACHE = 'sangrok-calc-vNNN'
  · js/data.js      var VER
  · js/about.js     var VER
  · js/visit-ping.js var PING_VER
  · test_launcher_v92.py  WEB_VER
  · launcher-version.json note 안의 "웹 vNNN"

바꾼 뒤에는 꼭: python3 build_standalone.py → python3 tools/check_release.py → python3 test_launcher_v92.py
이 스크립트는 위 파일들의 버전 글자만 바꿉니다(데이터·문구는 건드리지 않습니다).
"""
import io
import json
import os
import re
import sys

CALC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry" in sys.argv
    if not args or not re.fullmatch(r"v\d+", args[0]):
        raise SystemExit("사용법: python3 tools/bump_version.py v135 [--dry]")
    new = args[0]
    changed = []

    def sub(rel, pattern, repl, count=0, flags=0):
        path = os.path.join(CALC, rel)
        if not os.path.exists(path):
            print("건너뜀(없음):", rel)
            return
        with io.open(path, encoding="utf-8") as f:
            text = f.read()
        text2, n = re.subn(pattern, repl, text, count=count, flags=flags)
        if n:
            changed.append((rel, n))
            if not dry:
                with io.open(path, "w", encoding="utf-8", newline="") as f:
                    f.write(text2)

    sub("index.html", r"\?v=v\d+", "?v=" + new)
    sub("index.html", r'(id="amVer">)v\d+(<)', r"\g<1>" + new + r"\g<2>")
    sub("sw.js", r"const CACHE = 'sangrok-calc-v\d+'", "const CACHE = 'sangrok-calc-" + new + "'")
    sub("js/data.js", r"var VER = 'v\d+'", "var VER = '" + new + "'")
    sub("js/about.js", r"var VER = 'v\d+'", "var VER = '" + new + "'")
    sub("js/visit-ping.js", r"var PING_VER = 'v\d+'", "var PING_VER = '" + new + "'")
    sub("test_launcher_v92.py", r'(?m)^WEB_VER = "v\d+"$', 'WEB_VER = "' + new + '"', count=1)

    # launcher-version.json note 의 "웹 vNNN" (런처 본문·해시는 그대로)
    vj = os.path.join(CALC, "launcher-version.json")
    with io.open(vj, encoding="utf-8") as f:
        data = json.load(f)
    note = str(data.get("note") or "")
    note2 = re.sub(r"웹 v\d+", "웹 " + new, note, count=1)
    if note2 != note:
        changed.append(("launcher-version.json", 1))
        if not dry:
            data["note"] = note2
            with io.open(vj, "w", encoding="utf-8") as f:
                f.write(json.dumps(data, ensure_ascii=False, indent=2) + "\n")

    if not changed:
        print("바꾼 곳이 없습니다 — 이미", new, "인 것 같습니다")
        return 0
    for rel, n in changed:
        print(("(미리보기) " if dry else "") + "%s · %d곳" % (rel, n))
    print(("미리보기만 했습니다. --dry 를 빼고 다시 실행하세요."
           if dry else "이제 build_standalone.py → check_release.py → test_launcher_v92.py 를 돌리세요."))
    return 0


if __name__ == "__main__":
    sys.exit(main())
