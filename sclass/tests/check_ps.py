#!/usr/bin/env python3
"""S급직장인 · 생성된 PowerShell 스크립트 검사

tests/out/*.ps1 을 PowerShell 문법 트리로 파싱해 ERROR 노드가 없는지 보고,
한글 경로 · BOM · 되돌리기 안전장치를 다시 확인한다.

실행: python3 tests/check_ps.py
"""
import pathlib
import sys

import tree_sitter_powershell as tsp
from tree_sitter import Language, Parser

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "out"

LANG = Language(tsp.language())
PARSER = Parser(LANG)

fails = []
passes = 0


def ok(cond, label, extra=""):
    global passes
    if cond:
        passes += 1
    else:
        fails.append(label + (f"  →  {extra}" if extra else ""))


def walk(node, out):
    if node.type == "ERROR" or node.is_missing:
        out.append(node)
    for child in node.children:
        walk(child, out)


def check(name):
    path = OUT / name
    ok(path.exists(), f"{name} 파일이 있다")
    if not path.exists():
        return ""
    with open(path, encoding="utf-8", newline="") as fh:
        raw = fh.read()
    tree = PARSER.parse(raw.encode("utf-8"))
    errors = []
    walk(tree.root_node, errors)
    ok(not errors, f"{name}: 문법 오류 없음",
       f"{len(errors)}곳: " + "; ".join(
           f"{e.type}@{e.start_point[0] + 1}행:{raw.splitlines()[e.start_point[0]][:60] if e.start_point[0] < len(raw.splitlines()) else ''}"
           for e in errors[:3]))
    lines = raw.rstrip("\n").split("\n")
    ok(tree.root_node.end_point[0] <= len(lines), f"{name}: 끝까지 해석됨",
       f"end={tree.root_node.end_point[0] + 1} lines={len(lines)}")
    return raw


def main():
    org = check("organize.ps1")
    und = check("restore.ps1")
    cus = check("organize-custom.ps1")
    bom = check("organize.bom.ps1")

    # 스크립트 공통 안전 점검
    ok("$ErrorActionPreference = 'Stop'" in org, "정리: 오류 시 멈춤")
    ok("[Console]::OutputEncoding" in org, "정리: 콘솔 한글 인코딩")
    ok("Get-ChildItem -LiteralPath $desk -File" in org, "정리: 바탕화면 바로 아래 파일만")
    ok("return $null" in org and "Public\\Desktop" in org, "정리: 공용 바탕화면 제외")
    ok(org.count("Move-Item -LiteralPath") == 1, "정리: Move-Item 한 곳")
    ok("Remove-Item" not in org, "정리: 삭제 코드 없음")
    ok("ConvertTo-Json -InputObject @($all) -Depth 4" in org, "정리: 로그 배열 저장")
    ok("if ($ans -match '^(y|Y|ㅛ)$')" in org or "(y|Y|ㅛ)" in org, "정리: Y/ㅛ 확인")

    ok("Remove-Item -LiteralPath $logPath -Force" in und, "되돌리기: 로그 정리")
    ok("Move-Item -LiteralPath $movedPath -Destination $dst" in und, "되돌리기: 원래 자리로")
    ok("$remain.Count -eq 0" in und, "되돌리기: 남 leftover 판정")
    ok("Remove-Item" in und and "Move-Item" in und, "되돌리기: 이동+폴더정리")

    # 이동 로그 읽기 (Windows PowerShell 5.1 배열 중첩 버그 재발 방지)
    ok("function Read-LogRecords" in org and "function Read-LogRecords" in und,
       "두 스크립트: 로그 읽기 함수")
    ok("@(Get-Content" not in org and "@(Get-Content" not in und,
       "@(Get-Content … | ConvertFrom-Json) 패턴 없음")
    ok(org.count("| ConvertFrom-Json") == 1 and und.count("| ConvertFrom-Json") == 1,
       "ConvertFrom-Json 호출은 헬퍼 한 곳",
       f"org={org.count('| ConvertFrom-Json')} und={und.count('| ConvertFrom-Json')}")
    ok("Add-FlatRecord -Item $raw -List $list" in org and "Add-FlatRecord -Item $raw -List $list" in und,
       "평탄화 헬퍼 호출")
    ok("$records = Read-LogRecords -Path $logPath" in und, "되돌리기: 로그를 목록으로 받기")
    ok("$movedPath = [string]$r.moved" in und and "Test-LogPath $movedPath" in und,
       "되돌리기: 레코드 경로 문자열 고정·검사")
    ok("Copy-Item -LiteralPath $logPath" in org, "읽지 못한 로그는 사본으로 남김")

    # BOM 파일
    ok(bom.startswith("\ufeff"), "BOM: 첫 글자가 U+FEFF")
    ok("\r\n" in bom, "BOM: CRLF")
    body = bom[1:]
    ok("\n" not in body.replace("\r\n", ""), "BOM: 홀로 있는 LF 없음")

    # 한글 경로 · 이름
    ok("'바탕 화면'" in org and "'Desktop'" in org, "한글/영문 바탕화면 이름 모두 탐지")
    ok("'01_문서'" in org, "한글 폴더 이름")
    ok("'99_미사용_보관함'" in org, "보관함 폴더 이름")
    ok("'업무문서별첨'" in cus, "바꾼 폴더 이름(금지 문자 제거)이 그대로 들어감")
    ok("$false" in cus, "끈 형식이 false")

    # 규칙 주입 확인
    ok("$excludeKeywords = @('똑똑수첩', 'eZone', 'S급직장인')" in org, "제외 키워드 주입")
    ok("$staleDays = 30" in org, "보관함 일수 주입")

    # 금지 흔적
    for bad in ("GPT", "Claude", "claude", "상털이", "피클"):
        ok(bad not in org, f"‘{bad}’ 흔적 없음")

    print(f"통과 {passes}건")
    if fails:
        print(f"실패 {len(fails)}건")
        for f in fails:
            print("  ✗ " + f)
        return 1
    print("모두 통과")
    return 0


if __name__ == "__main__":
    sys.exit(main())
