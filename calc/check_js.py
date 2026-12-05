#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html / 상록센터_만능계산기.html 안의 <script> 를 esprima 로 파싱해 문법 오류를 찾습니다."""
import re
import sys
import esprima

def main(path):
    src = open(path, encoding="utf-8").read()
    scripts = re.findall(r"<script\b[^>]*>(.*?)</script>", src, re.S)
    bad = 0
    for i, s in enumerate(scripts):
        if not s.strip():
            continue
        try:
            esprima.parseScript(s, {"tolerant": False})
        except Exception as e:
            bad += 1
            print("SYNTAX ERROR in script #%d of %s: %s" % (i, path, e))
    print("%s: %d scripts, %d error(s)" % (path, len(scripts), bad))
    return 1 if bad else 0

if __name__ == "__main__":
    rc = 0
    for p in sys.argv[1:]:
        rc |= main(p)
    sys.exit(rc)
