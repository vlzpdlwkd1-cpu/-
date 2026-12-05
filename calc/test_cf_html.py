#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""CF_HTML · RTF 표 복사 검증 (v88 · 카드 v101).

launcher/mini.ps1 의 New-CfHtmlFromRows · New-RtfFromRows · New-XmlSpreadsheetFromRows ·
Get-ExcelText 와 '같은 문자열'로 같은 계산을 다시 해서 확인합니다.

  ⓪ 카드(v101) — 웹앱이 보낸 카드 HTML(`html`)을 그대로 본문으로 감쌀 때도
     UTF-8 바이트 오프셋이 맞고, 엑셀 네임스페이스/ProgId 헤더가 그대로 붙는지
  ① CF_HTML 바이트 오프셋
     StartHTML · EndHTML · StartFragment · EndFragment 가 UTF-8 바이트 기준으로
     1바이트도 어긋나지 않는지, 표가 정말 'border=1 · 2열'인지,
     v95 의 칸 폭(width=440 · 140/300px)과 white-space:nowrap 이 들어 있는지.
  ② RTF 표
     중괄호 균형 · \trowd/\row 짝 · 셀 개수(2열) · \cellx2600/\cellx8200.
  ③ XML Spreadsheet
     XML 로 파싱되는지(well-formed) · 2열(MergeAcross=1 제목, 라벨+값)인지.
  ④ UnicodeText
     '항목<TAB>값 꼬리말' 인지.

PowerShell 을 이 리눅스 환경에서 실행할 수 없어 만든 대조 하네스입니다.
mini.ps1 안에 든 리터럴이 아래 상수와 '그대로' 있는지도 함께 확인하므로,
둘 중 하나만 고쳐지는 일을 막습니다.
"""
import os
import re
import sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
PS1 = os.path.join(HERE, "launcher", "mini.ps1")

# ── mini.ps1 과 같은 리터럴 ────────────────────────────────────────────
HEADER = ("Version:0.9\r\n"
          "StartHTML:{0:010d}\r\n"
          "EndHTML:{1:010d}\r\n"
          "StartFragment:{2:010d}\r\n"
          "EndFragment:{3:010d}\r\n")
FONT = "'맑은 고딕',Malgun Gothic,'Apple SD Gothic Neo',sans-serif"
TD_FONT = "font-family:" + FONT + ";font-size:10pt;vertical-align:middle;white-space:nowrap;";
PRE = ('<html xmlns:o="urn:schemas-microsoft-com:office:office" '
       'xmlns:x="urn:schemas-microsoft-com:office:excel" '
       'xmlns="http://www.w3.org/TR/REC-html40">'
       '<head>'
       '<meta http-equiv=Content-Type content="text/html; charset=utf-8">'
       '<meta name=ProgId content=Excel.Sheet>'
       '<meta name=Generator content="Microsoft Excel 15">'
       "<style>td{border:.5pt solid #cbd5e1;padding:6px 10px;"
       "font-family:'맑은 고딕',sans-serif;font-size:10pt;vertical-align:middle;white-space:nowrap;}</style>"
       '</head>'
       '<body>'
       '<!--StartFragment-->')
POST = '<!--EndFragment--></body></html>'
TABLE_OPEN = ("<table border=1 cellpadding=0 cellspacing=0 width=440 "
              "style='border-collapse:collapse;table-layout:fixed;width:440px'>")
TITLE_TD = ("<tr height=28><td colspan=2 width=440 "
            "style='width:440px;background:#1e3a8a;color:#ffffff;")
LABEL_TD = ("<tr><td width=140 "
            "style='width:140px;background:#f8fafc;color:#182338;font-weight:600;")
VALUE_TD = "<td width=300 style='width:300px;background:"

BORDERS = (r'\clbrdrt\brdrs\brdrw10\brdrcf2\clbrdrl\brdrs\brdrw10\brdrcf2'
           r'\clbrdrb\brdrs\brdrw10\brdrcf2\clbrdrr\brdrs\brdrw10\brdrcf2')

XLS_HEAD = ('<?xml version="1.0" encoding="UTF-8"?>\r\n'
            '<?mso-application progid="Excel.Sheet"?>\r\n'
            '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"'
            ' xmlns:o="urn:schemas-microsoft-com:office:office"'
            ' xmlns:x="urn:schemas-microsoft-com:office:excel"'
            ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"'
            ' xmlns:html="http://www.w3.org/TR/REC-html40">\r\n')


def esc(s):
    return (str(s or "").replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))


# ── ⓪ 카드 HTML(v101) ──────────────────────────────────────────────
#    New-CfHtmlFromRows -cardHtml : 표를 조립하지 않고 카드 조각을 본문으로.
#    헤더·ProgId·바이트 오프셋 계산은 표와 똑같습니다.
def card_build(card):
    fragment = card
    sample = HEADER.format(0, 0, 0, 0)
    head_len = len(sample.encode("utf-8"))
    pre_len = len(PRE.encode("utf-8"))
    frag_len = len(fragment.encode("utf-8"))
    post_len = len(POST.encode("utf-8"))
    start_html = head_len
    start_frag = head_len + pre_len
    end_frag = start_frag + frag_len
    end_html = end_frag + post_len
    head = HEADER.format(start_html, end_html, start_frag, end_frag)
    return head + PRE + fragment + POST, dict(
        StartHTML=start_html, EndHTML=end_html,
        StartFragment=start_frag, EndFragment=end_frag)


def check_card(card, label):
    html, off = card_build(card)
    b = html.encode("utf-8")
    problems = []
    if len(b) != off["EndHTML"]:
        problems.append("EndHTML != byte length (%d vs %d)" % (len(b), off["EndHTML"]))
    if b[off["StartHTML"]:off["StartHTML"] + 6] != b"<html ":
        problems.append("StartHTML not at '<html '")
    if b[off["StartFragment"]:off["StartFragment"] + 6] != b"<table":
        problems.append("StartFragment not at '<table'")
    if b[off["EndFragment"] - 8:off["EndFragment"]] != b"</table>":
        problems.append("EndFragment not right after '</table>'")
    frag = b[off["StartFragment"]:off["EndFragment"]].decode("utf-8")
    if frag != card:
        problems.append("card fragment changed")
    for token in ('xmlns:x="urn:schemas-microsoft-com:office:excel"',
                  'xmlns:o="urn:schemas-microsoft-com:office:office"',
                  "content=Excel.Sheet", 'content="Microsoft Excel 15"'):
        if token not in html:
            problems.append("excel token missing: " + token)
    # 카드 자체 — 폭·줄바꿈·표 머리
    if "width:360px" not in frag:
        problems.append("card width 360px missing")
    if "word-break:keep-all" not in frag:
        problems.append("'word-break:keep-all' missing (글자 잘림 방지)")
    status = "OK " if not problems else "FAIL"
    print("%s %-24s CARD StartFragment=%-5d EndFragment=%-5d EndHTML=%-5d (bytes=%d)"
          % (status, label, off["StartFragment"], off["EndFragment"], off["EndHTML"], len(b)))
    for p in problems:
        print("      - " + p)
    return not problems


# ── ① CF_HTML ─────────────────────────────────────────────────────────
def html_build(rows, title=""):
    body = []
    n = 0
    if title:
        body.append(TITLE_TD + TD_FONT + "font-size:11pt;font-weight:700'>" + esc(title) + '</td></tr>')
    for r in rows:
        lab, val, tail = esc(r.get("label")), esc(r.get("val")), esc(r.get("tail"))
        col = r.get("color") or "#182338"
        bg = r.get("bg") or "#ffffff"
        body.append(LABEL_TD + TD_FONT + "'>" + lab + '</td>')
        body.append(VALUE_TD + bg + ";color:#182338;" + TD_FONT + "'>")
        if val:
            body.append("<font color='" + col + "'><b>" + val + "</b></font>")
        if tail:
            body.append(tail)
        if not (lab or val or tail):
            body.append("&nbsp;")
        body.append("</td></tr>")
        n += 1
    if not body:
        body.append("<tr><td colspan=2 width=440 style='width:440px;background:#f8fafc;color:#182338;"
                    + TD_FONT + "'>(내용 없음)</td></tr>")

    fragment = TABLE_OPEN + "".join(body) + "</table>"
    sample = HEADER.format(0, 0, 0, 0)
    head_len = len(sample.encode("utf-8"))
    pre_len = len(PRE.encode("utf-8"))
    frag_len = len(fragment.encode("utf-8"))
    post_len = len(POST.encode("utf-8"))
    start_html = head_len
    start_frag = head_len + pre_len
    end_frag = start_frag + frag_len
    end_html = end_frag + post_len
    head = HEADER.format(start_html, end_html, start_frag, end_frag)
    return head + PRE + fragment + POST, dict(
        StartHTML=start_html, EndHTML=end_html,
        StartFragment=start_frag, EndFragment=end_frag), head, n


def check_html(rows, title="", label=""):
    html, off, head, n = html_build(rows, title)
    b = html.encode("utf-8")
    problems = []
    if len(head.encode("utf-8")) != off["StartHTML"]:
        problems.append("header length changed")
    for key in ("StartHTML", "EndHTML", "StartFragment", "EndFragment"):
        val = head.split(key + ":")[1].split("\r\n")[0]
        if len(val) != 10 or not val.isdigit():
            problems.append(key + " not 10-digit")
    if len(b) != off["EndHTML"]:
        problems.append("EndHTML != byte length (%d vs %d)" % (len(b), off["EndHTML"]))
    if b[off["StartHTML"]:off["StartHTML"] + 6] != b"<html ":
        problems.append("StartHTML not at '<html '")
    if b[off["StartFragment"]:off["StartFragment"] + 6] != b"<table":
        problems.append("StartFragment not at '<table'")
    if b[off["EndFragment"] - 8:off["EndFragment"]] != b"</table>":
        problems.append("EndFragment not right after '</table>'")
    frag = b[off["StartFragment"]:off["EndFragment"]].decode("utf-8")
    if not (frag.startswith("<table border=1") and frag.endswith("</table>")):
        problems.append("fragment is not '<table border=1'")
    if "cellspacing=0" not in frag or "border-collapse:collapse" not in frag:
        problems.append("table attributes missing")
    if "table-layout:fixed" not in frag or "width:440px" not in frag or "width=440" not in frag:
        problems.append("table width / table-layout missing (v95)")
    if "white-space:nowrap" not in frag:
        problems.append("white-space:nowrap missing (v95)")
    # 엑셀 네임스페이스 · ProgId (메신저가 표로 알아보는 조건)
    for token in ('xmlns:x="urn:schemas-microsoft-com:office:excel"',
                  'xmlns:o="urn:schemas-microsoft-com:office:office"',
                  "content=Excel.Sheet", 'content="Microsoft Excel 15"',
                  "border:.5pt solid #cbd5e1"):
        if token not in html:
            problems.append("excel token missing: " + token)
    # 2열 — <td> 개수 = 행수×2 (+제목 1)
    need = n * 2 + (1 if title else 0)
    if n == 0:
        need = 1
    got = frag.count("<td")
    if got != need:
        problems.append("<td> count %d != %d (2열 표 아님)" % (got, need))
    if rows:
        if "<td width=140 style='width:140px;background:#f8fafc" not in frag:
            problems.append("label cell width missing (140px)")
        if "<td width=300 style='width:300px;background:" not in frag:
            problems.append("value cell width missing (300px)")
        if "<font color=" not in frag and any(r.get("val") for r in rows):
            problems.append("value font color missing")
    for r in rows:
        if r.get("val") and ("<b>" + esc(r["val"]) + "</b>") not in frag:
            problems.append("value lost: " + r["val"])
        if r.get("tail") and esc(r["tail"]) not in frag:
            problems.append("tail lost: " + r["tail"])
    if "&nbsp;</td></tr>" not in frag and any(
            not (r.get("label") or r.get("val") or r.get("tail")) for r in rows):
        problems.append("empty row not &nbsp;")

    status = "OK " if not problems else "FAIL"
    print("%s %-24s StartHTML=%-5d StartFragment=%-5d EndFragment=%-5d EndHTML=%-5d (bytes=%d, td=%d)"
          % (status, label, off["StartHTML"], off["StartFragment"], off["EndFragment"],
             off["EndHTML"], len(b), got))
    for p in problems:
        print("      - " + p)
    return not problems, html, off


# ── ② RTF 표 ──────────────────────────────────────────────────────────
def rtf_text(s):
    out = []
    for ch in str(s or ""):
        c = ord(ch)
        if c == 92:
            out.append("\\\\")
        elif c == 123:
            out.append("\\{")
        elif c == 125:
            out.append("\\}")
        elif c == 13:
            pass
        elif c == 10:
            out.append("\\line ")
        elif c == 9:
            out.append("\\tab ")
        elif c < 128:
            out.append(ch)
        else:
            v = c - 65536 if c > 32767 else c
            out.append("\\u" + str(v) + "?")
    return "".join(out)


def rtf_color(hexs):
    h = str(hexs or "").lstrip("#")
    if len(h) != 6:
        return None
    try:
        n = int(h, 16)
    except ValueError:
        return None
    return r"\red%d\green%d\blue%d" % ((n >> 16) & 255, (n >> 8) & 255, n & 255)


def rtf_build(rows, title=""):
    colors = [r"\red24\green35\blue56", r"\red203\green213\blue225",
              r"\red248\green250\blue252", r"\red255\green255\blue255",
              r"\red30\green58\blue138"]
    cmap = {"#182338": 1, "#CBD5E1": 2, "#F8FAFC": 3, "#FFFFFF": 4, "#1E3A8A": 5}

    def add_color(hexs):
        key = str(hexs or "").upper()
        if not key.strip():
            return 0
        if key in cmap:
            return cmap[key]
        c = rtf_color(key)
        if not c:
            return 0
        colors.append(c)
        i = len(colors)
        cmap[key] = i
        return i

    out = []
    if title:
        out.append(r"\trowd\trgaph108\trleft-108\clmgf\clvertalc\clcbpat5" + BORDERS + r"\cellx2600 ")
        out.append(r"\trowd\trgaph108\trleft-108\clmrg\clvertalc\clcbpat5" + BORDERS + r"\cellx8200 ")
        out.append(r"\pard\intbl\f0\fs22\cf4\b " + rtf_text(title) + r"\b0\cf1\cell ")
        out.append(r"\pard\intbl\f0\fs20\cf1 \cell\row ")
    n = 0
    for r in rows:
        lab, val, tail = rtf_text(r.get("label")), rtf_text(r.get("val")), rtf_text(r.get("tail"))
        ci = 1
        if str(r.get("color") or "").strip():
            ci = add_color(r.get("color")) or 1
        shade = ""
        if str(r.get("bg") or "").strip():
            bi = add_color(r.get("bg"))
            if bi > 0:
                shade = r"\clcbpat" + str(bi)
        out.append(r"\trowd\trgaph108\trleft-108\clvertalc\clcbpat3" + BORDERS + r"\cellx2600 ")
        out.append(r"\trowd\trgaph108\trleft-108\clvertalc" + shade + BORDERS + r"\cellx8200 ")
        out.append(r"\pard\intbl\f0\fs20\cf1 ")
        if lab:
            out.append(r"\b " + lab + r"\b0 ")
        out.append(r"\cell ")
        out.append(r"\pard\intbl\f0\fs20\cf1 ")
        if val:
            out.append("{\\b\\cf" + str(ci) + " " + val + "}")
        if tail:
            out.append(r"\cf1 " + tail)
        out.append(r"\cell\row ")
        n += 1
    if n == 0:
        out.append(r"\trowd\trgaph108\trleft-108\clvertalc\clcbpat3" + BORDERS + r"\cellx2600 ")
        out.append(r"\trowd\trgaph108\trleft-108\clvertalc" + BORDERS + r"\cellx8200 ")
        out.append(r"\pard\intbl\f0\fs20\cf1 (내용 없음)\cell ")
        out.append(r"\pard\intbl\f0\fs20\cf1 \cell\row ")
    out.append(r"\pard\f0\fs20\cf1 ")

    color_tbl = "{\\colortbl ;" + ";".join(colors) + ";}"
    return ("{\\rtf1\\ansi\\ansicpg949\\deff0"
            "{\\fonttbl{\\f0\\fnil\\fcharset129 Malgun Gothic;}}"
            + color_tbl + r"\viewkind4\uc1 " + "".join(out) + "}"), n


def brace_state(s):
    """중괄호 깊이 — RTF 제어어(\\{ \\})는 세지 않습니다."""
    depth = 0
    low = 0
    i = 0
    while i < len(s):
        ch = s[i]
        if ch == "\\":
            i += 2
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            low = min(low, depth)
        i += 1
    return depth, low


def check_rtf(rows, title="", label=""):
    rtf, n = rtf_build(rows, title)
    problems = []
    depth, low = brace_state(rtf)
    if depth != 0 or low < 0:
        problems.append("brace unbalanced (depth=%d low=%d)" % (depth, low))
    if not rtf.startswith("{\\rtf1"):
        problems.append("not an rtf document")
    if r"{\colortbl ;" not in rtf:
        problems.append("no colortbl")
    trowd = rtf.count("\\trowd")
    row = rtf.count("\\row")
    want_rows = n + (1 if title else 0)
    if row != want_rows:
        problems.append("\\row %d != %d" % (row, want_rows))
    # 셀 정의는 칸마다 \trowd 로 시작합니다 — 2열표라 행당 2개
    if trowd != want_rows * 2:
        problems.append("\\trowd %d != %d" % (trowd, want_rows * 2))
    cells = len(re.findall(r"\\cell(?![a-z])", rtf))
    want_cells = (n * 2) + (2 if title else 0)
    if n == 0:
        want_cells = 2
    if cells != want_cells:
        problems.append("\\cell %d != %d" % (cells, want_cells))
    if rtf.count("\\cellx2600") != want_rows or rtf.count("\\cellx8200") != want_rows:
        problems.append("cellx 2열 경계가 행마다 있지 않음")
    if r"\intbl" not in rtf:
        problems.append("no \\intbl (표 안 문단 아님)")
    if title and r"\clmgf" not in rtf:
        problems.append("title row not merged")
    for r in rows:
        if r.get("val") and ("{\\b\\cf" not in rtf):
            problems.append("value not bold/colored")
            break
    if r"\cell\row" not in rtf:
        problems.append("row not closed with \\cell\\row")

    status = "OK " if not problems else "FAIL"
    print("%s %-24s RTF %d자 · rows=%d · \\trowd=%d · \\cell=%d · depth=%d"
          % (status, label, len(rtf), want_rows, trowd, cells, depth))
    for p in problems:
        problems and print("      - " + p)
    return not problems, rtf


# ── ③ XML Spreadsheet ─────────────────────────────────────────────────
def xml_build(rows, title=""):
    bd = ('<Borders>'
          '<Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>'
          '<Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>'
          '<Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>'
          '<Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>'
          '</Borders>')
    styles = []
    ids = {}

    def add_val_style(bg, fg):
        b = str(bg or "").upper() or "#FFFFFF"
        f = str(fg or "").upper() or "#182338"
        key = b + "|" + f
        if key in ids:
            return ids[key]
        sid = "sVal" + str(len(ids) + 1)
        styles.append('<Style ss:ID="' + sid + '"><Font ss:FontName="맑은 고딕" ss:Size="10" '
                      'ss:Bold="1" ss:Color="' + f + '"/><Interior ss:Color="' + b +
                      '" ss:Pattern="Solid"/><Alignment ss:Vertical="Center" ss:WrapText="0"/>'
                      + bd + '</Style>')
        ids[key] = sid
        return sid

    body = []
    if title:
        body.append('<Row ss:Height="24"><Cell ss:StyleID="sTitle" ss:MergeAcross="1">'
                    '<Data ss:Type="String">' + esc(title) + '</Data></Cell></Row>')
    for r in rows:
        sid = add_val_style(r.get("bg"), r.get("color"))
        body.append('<Row><Cell ss:StyleID="sLabel"><Data ss:Type="String">'
                    + esc(r.get("label")) + '</Data></Cell>')
        body.append('<Cell ss:StyleID="' + sid + '"><Data ss:Type="String">'
                    + esc((r.get("val") or "") + (r.get("tail") or "")) + '</Data></Cell></Row>')
    if not body:
        body.append('<Row><Cell ss:StyleID="sLabel"><Data ss:Type="String">(내용 없음)</Data></Cell>'
                    '<Cell ss:StyleID="sLabel"><Data ss:Type="String"></Data></Cell></Row>')

    fixed = ('<Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="맑은 고딕" ss:Size="10"/>'
             '<Alignment ss:Vertical="Center"/></Style>'
             '<Style ss:ID="sTitle"><Font ss:FontName="맑은 고딕" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>'
             '<Interior ss:Color="#1E3A8A" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>'
             '<Style ss:ID="sLabel"><Font ss:FontName="맑은 고딕" ss:Size="10" ss:Bold="1" ss:Color="#182338"/>'
             '<Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/>'
             + bd + '</Style>')
    return (XLS_HEAD + '<Styles>' + fixed + "".join(styles) + '</Styles>\r\n'
            '<Worksheet ss:Name="Sheet1"><Table><Column ss:Width="120"/><Column ss:Width="260"/>'
            + "".join(body) + '</Table></Worksheet></Workbook>')


def check_xml(rows, title="", label=""):
    doc = xml_build(rows, title)
    problems = []
    try:
        root = ET.fromstring(doc.encode("utf-8"))
        ns = "{urn:schemas-microsoft-com:office:spreadsheet}"
        ws = root.find(ns + "Worksheet")
        table = ws.find(ns + "Table")
        want_rows = len(rows) + (1 if title else 0)
        if len(table.findall(ns + "Row")) != want_rows:
            problems.append("row count")
        cols = table.findall(ns + "Column")
        if [c.get(ns + "Width") for c in cols] != ["120", "260"]:
            problems.append("column width != 120/260 (v95)")
        for tr in table.findall(ns + "Row"):
            cells = tr.findall(ns + "Cell")
            if len(cells) == 1 and cells[0].get(ns + "MergeAcross") == "1":
                continue   # 제목 행은 2칸 병합
            if len(cells) != 2:
                problems.append("not 2 cells in a row")
                break
    except ET.ParseError as e:
        problems.append("XML parse error: " + str(e))
    status = "OK " if not problems else "FAIL"
    print("%s %-24s XML %d자 · parse=%s" % (status, label, len(doc), "ok" if not problems else "fail"))
    for p in problems:
        print("      - " + p)
    return not problems


# ── ④ UnicodeText ─────────────────────────────────────────────────────
def check_text(rows, title="", label=""):
    lines = []
    if title:
        lines.append(title)
    for r in rows:
        lines.append(((r.get("label") or "") + "\t" + (r.get("val") or "") + (r.get("tail") or "")).rstrip())
    text = "\r\n".join(lines)
    problems = []
    if rows and any((r.get("label") or r.get("val") or r.get("tail")) for r in rows) and "\t" not in text:
        problems.append("no tab separator")
    for r in rows:
        if r.get("label") and r.get("val") and (r["label"] + "\t") not in text:
            problems.append("label/val not tab-joined")
            break
    status = "OK " if not problems else "FAIL"
    print("%s %-24s TEXT 탭 구분" % (status, label))
    for p in problems:
        print("      - " + p)
    return not problems


RESV = [
    {"label": "금일", "val": "2026-12-03(목)", "tail": " 입니다", "color": "#1E56C4", "bg": "#EEF3FC"},
    {"label": "90일초과 재서비스", "val": "2026-09-03(목)", "tail": " 부터 입니다.", "color": "#B54F28", "bg": "#FBEFE9"},
    {"label": "60일초과 재서비스", "val": "2026-10-03(토)", "tail": " 부터 입니다.", "color": "#C4841D", "bg": "#FDF5E6"},
    {"label": "14일초과 재서비스", "val": "2026-11-18(수)", "tail": " 부터 입니다.", "color": "#2563EB", "bg": "#EAF1FE"},
]
REV = [
    {"label": "발송일", "val": "2026-12-04(금)", "tail": "", "color": "#1E56C4", "bg": "#EEF3FC"},
    {"label": "수리 완결일", "val": "2026-12-08(화) ~ 2026-12-10(목)", "tail": " · 3일치", "color": "#B54F28", "bg": "#FBEFE9"},
    {"label": "참고", "val": "공휴일·주말 이월 · 금·토·일 묶음", "tail": "", "color": "#55637A", "bg": "#F2F5F9"},
]

CASES = [
    (RESV, "재서비스 90일 內 기간", "02 재서비스 (한글·색)"),
    (REV, "발송 예정일 계산기", "01 발송 예정일"),
    (RESV, "", "02 (제목 없음)"),
    ([{"label": "", "val": "2026-12-03", "tail": "", "color": "", "bg": ""}], "", "값만 있는 행"),
    ([{"label": "특수문자", "val": 'A&B <C> "D"', "tail": "", "color": "#1E56C4", "bg": ""}],
     "제목 & <꺾쇠>", "HTML 이스케이프"),
    ([{"label": "", "val": "", "tail": "", "color": "", "bg": ""}], "", "빈 행"),
]


def main():
    ok = True
    # ⓪ 카드(v101) — index.html revCardHtml() 이 만드는 모양 그대로
    CARD = ("<table border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"360\" "
            "style=\"width:360px;border-collapse:separate;border-spacing:0;background:#F6F8FC;"
            "border:1px solid #D5E1F4;border-radius:14px;font-family:'맑은 고딕',Malgun Gothic,sans-serif;\">"
            "<tr><td style=\"padding:12px 14px 13px;border-radius:14px;\">"
            "<table border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"width:100%;border-collapse:collapse;\">"
            "<tr><td style=\"font-size:11px;font-weight:800;color:#4A5A73;word-break:keep-all;\">발송일 → 대상 완결일 · 해피콜</td>"
            "<td align=\"right\"><span style=\"border-radius:999px;padding:2px 9px;\">D-1</span></td></tr>"
            "<tr><td colspan=\"2\" style=\"font-size:30px;font-weight:800;color:#223049;\">2026-12-05"
            "<span style=\"background:#1E56C4;color:#FFFFFF;\">토</span></td></tr>"
            "<tr><td colspan=\"2\" style=\"font-size:11px;color:#6E7E96;\">이 날은 발송이 없습니다</td></tr>"
            "<tr><td colspan=\"2\" style=\"background:#FBEEE7;\">휴일(토요일)이라 발송 없음</td></tr>"
            "<tr><td colspan=\"2\" style=\"border-top:1px dashed #E5B394;\">다음 발송 영업일 2026-12-07(월) 대상</td></tr>"
            "<tr><td colspan=\"2\">11/04 수</td></tr>"
            "<tr><td colspan=\"2\">완결 2026-11-04(수) · 1일치</td></tr>"
            "</table></td></tr></table>")
    ok = check_card(CARD, "01 카드 (휴일)") and ok
    for rows, title, label in CASES:
        ok = check_html(rows, title, label)[0] and ok
        ok = check_rtf(rows, title, label)[0] and ok
        ok = check_xml(rows, title, label) and ok
        ok = check_text(rows, title, label) and ok

    # mini.ps1 안에 같은 리터럴이 들어 있는지 (둘 중 하나만 고치는 사고 방지)
    src = open(PS1, encoding="utf-8").read()
    for name, lit in [
        ("헤더 서식", "Version:0.9`r`nStartHTML:{0:0000000000}`r`nEndHTML:{1:0000000000}`r`n"
                     "StartFragment:{2:0000000000}`r`nEndFragment:{3:0000000000}`r`n"),
        ("td 폰트", "$tdFont = ('font-family:' + $font + ';font-size:10pt;vertical-align:middle;white-space:nowrap;')"),
        ("폰트", "\"'맑은 고딕',Malgun Gothic,'Apple SD Gothic Neo',sans-serif\""),
        ("표 시작", "<table border=1 cellpadding=0 cellspacing=0 width=440 style='border-collapse:collapse;table-layout:fixed;width:440px'>"),
        ("td 줄바꿈 방지(v95)", "white-space:nowrap;}"),
        ("1열 폭(v95)", "<td width=140 style='width:140px;"),
        ("2열 폭(v95)", "<td width=300 style='width:300px;"),
        ("엑셀 네임스페이스", 'xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"'),
        ("ProgId", "<meta name=ProgId content=Excel.Sheet>"),
        ("Generator", '<meta name=Generator content="Microsoft Excel 15">'),
        ("td 테두리", "<style>td{border:.5pt solid #cbd5e1;padding:6px 10px;font-family:'맑은 고딕',sans-serif;"),
        ("제목 행", "<tr height=28><td colspan=2 width=440 style='width:440px;background:#1e3a8a;color:#ffffff;"),
        ("1열 칸", "<td width=140 style='width:140px;background:#f8fafc;color:#182338;font-weight:600;"),
        ("XML 열 폭(v95)", '<Column ss:Width="120"/><Column ss:Width="260"/>'),
        ("값 글꼴", "<font color='\" + $col + \"'><b>"),
        ("조각 시작 주석", "<!--StartFragment-->"),
        ("조각 끝 주석", "<!--EndFragment-->"),
        ("바이트 검사", "$enc.GetString($bytes, $startFrag, 6) -ne '<table'"),
        ("RTF 표", "\\trowd\\trgaph108\\trleft-108\\clvertalc\\clcbpat3"),
        ("RTF 셀 경계", "\\cellx2600 "),
        ("RTF 둘째 셀 경계", "\\cellx8200 "),
        ("RTF 셀 마감", "\\cell\\row "),
        ("RTF 병합", "\\clmgf"),
        ("RTF 테두리", "\\clbrdrt\\brdrs\\brdrw10\\brdrcf2"),
        ("XML Spreadsheet", "<?mso-application progid=\"Excel.Sheet\"?>"),
        ("XML 병합", "ss:MergeAcross=\"1\""),
        ("XML 포맷 등록", "$data.SetData('XML Spreadsheet', $xs)"),
        ("HTML 널 종료", "$buff[$utf8.Length] = 0"),
        ("탭 구분", '(([string]$r.label) + "`t" + ([string]$r.val) + ([string]$r.tail))'),
        ("카드 파라미터(v101)", "param($rows, [string]$title = '', [string]$cardHtml = '')"),
        ("카드 판정(v101)", "$isCard = -not [string]::IsNullOrWhiteSpace($cardHtml)"),
        ("카드 본문(v101)", "$fragment = $cardHtml"),
        ("카드 전달(v101)", "-rows $rows -title $title -cardHtml $cardHtml"),
        ("카드 응답(v101)", '\"card\":'),
    ]:
        if lit not in src:
            print("FAIL mini.ps1 에 리터럴이 없습니다: " + name)
            ok = False
        else:
            print("OK   mini.ps1 리터럴 확인: " + name)

    print("\nRESULT:", "ALL PASS" if ok else "FAILED")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
