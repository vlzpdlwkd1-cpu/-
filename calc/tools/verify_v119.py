#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 확인용 임시 페이지(preview-v119.html)를 만듭니다.

- index.html 을 그대로 복사하되 <html class="iv-ok"> 로 초대코드 잠금만 건너뜁니다.
- ?demo=1 로 열면 '표 붙여넣기 · 그림 붙여넣기'를 페이지 스스로 한 번 시험합니다
  (원격 브라우저에서는 클립보드를 만질 수 없어, 붙여넣기 이벤트를 페이지 안에서 흉내 냅니다).
- 확인이 끝나면 이 파일로 만든 preview-v119.html 과 함께 지웁니다.
"""
import os

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, "index.html")
DST = os.path.join(HERE, "preview-v119.html")

DEMO = r"""
<script id="v119-verify-demo">
/* ══ v119 확인용(임시) — ?demo=1 이면 표·그림 붙여넣기를 한 번 시험합니다 ══ */
(function(){
  'use strict';
  if (location.search.indexOf('demo') < 0) return;
  function caretEnd(el){
    try {
      var r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(false);
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      el.focus();
    } catch(e){}
  }
  function pasteEvent(dt){
    return new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
  }
  function tableHtml(){
    var rows = [
      ['지역', '매트', '기타'],
      ['오두막', '시그니처 · 계약유의', '라떼 크림이 매주 올 경우 계열'],
      ['고선', '소나무 마루 · 계절 한정', '2호점 · 예약 우선'],
      ['수주', '바닐라향 · 월 1회', '샘플 요청 시 3일 소요'],
      ['지열', '시그니처 리필', '계약서 2부 · 사인 후 반송'],
      ['카페', '원두 500g', '라떼아트 교육 1회 포함']
    ];
    var h = '<html><head><style>td{border:.5pt solid #000;font-family:Malgun Gothic}</style></head><body><!--StartFragment-->' +
      '<table border="1" cellspacing="0" cellpadding="3" style="border-collapse:collapse;font-size:9pt">';
    for (var i = 0; i < rows.length; i++){
      h += '<tr>';
      for (var j = 0; j < rows[i].length; j++){
        var tag = (i === 0) ? 'th' : 'td';
        var extra = (i === 1 && j === 0) ? ' rowspan="2"' : '';
        var bad = (i === 3 && j === 1) ? ' onclick="window.__evil=1"' : '';
        h += '<' + tag + extra + bad + '>' + rows[i][j] + '</' + tag + '>';
      }
      h += '</tr>';
    }
    h += '</table><!--EndFragment--></body></html>';
    return h;
  }
  function picture(){
    var cv = document.createElement('canvas');
    cv.width = 900; cv.height = 560;
    var x = cv.getContext('2d');
    x.fillStyle = '#0f172a'; x.fillRect(0, 0, 900, 560);
    x.fillStyle = '#1e293b'; x.fillRect(40, 60, 820, 440);
    x.fillStyle = '#e2e8f0';
    x.font = 'bold 34px "Malgun Gothic", sans-serif';
    x.fillText('매트 발주표 (현장 사진)', 70, 120);
    x.font = '22px "Malgun Gothic", sans-serif';
    var lines = ['지역 | 매트 | 기타', '오두막 | 시그니처 | 라떼 크림', '고선 | 소나무 마루 | 2호점', '수주 | 바닐라향 | 샘플 3일'];
    for (var i = 0; i < lines.length; i++){
      x.fillStyle = i ? '#cbd5e1' : '#93c5fd';
      x.fillText(lines[i], 70, 190 + i * 60);
    }
    return cv;
  }
  function step(){
    var rich = document.getElementById('memoRich');
    var tab = document.querySelector('#memoTabs .mtab[data-slot="imgdata"]');
    if (!rich || !tab) { setTimeout(step, 250); return; }
    if (!tab.classList.contains('on')) { tab.click(); }
    setTimeout(function(){
      var rich2 = document.getElementById('memoRich');
      var title = document.getElementById('memoTitle');
      /* 1) 표 붙여넣기 */
      var dt = new DataTransfer();
      dt.setData('text/html', tableHtml());
      dt.setData('text/plain', '지역\t매트\t기타\n오두막\t시그니처\t라떼 크림');
      caretEnd(rich2);
      rich2.dispatchEvent(pasteEvent(dt));
      /* 2) 그림 붙여넣기 (캔버스 → PNG 파일) */
      var cv = picture();
      cv.toBlob(function(blob){
        var f = new File([blob], '매트 발주표.png', { type: 'image/png' });
        var dt2 = new DataTransfer();
        dt2.items.add(f);
        var rich3 = document.getElementById('memoRich');
        caretEnd(rich3);
        rich3.dispatchEvent(pasteEvent(dt2));
        /* 3) 제목 */
        setTimeout(function(){
          var t = document.getElementById('memoTitle');
          t.value = '매트·고선 표 정리';
          t.dispatchEvent(new Event('input', { bubbles: true }));
          window.__v119demo = 'done';
        }, 400);
      }, 'image/png');
    }, 500);
  }
  setTimeout(step, 700);
})();
</script>
"""


def main():
    with open(SRC, encoding="utf-8") as f:
        html = f.read()
    html = html.replace('<html lang="ko">', '<html lang="ko" class="iv-ok">', 1)
    html = html.replace('<title>똑똑수첩</title>', '<title>똑똑수첩 v119 · 확인용(임시)</title>', 1)
    assert "</body>" in html
    html = html.replace("</body>", DEMO + "</body>", 1)
    with open(DST, "w", encoding="utf-8") as f:
        f.write(html)
    print("written:", DST, len(html), "chars")


if __name__ == "__main__":
    main()
