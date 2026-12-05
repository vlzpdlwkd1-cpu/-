#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 확인용 임시 페이지(preview-v120.html)를 만듭니다.

- index.html 을 그대로 복사하되 <html class="iv-ok"> 로 초대코드 잠금만 건너뜁니다.
- ?demo=1 로 열면 페이지가 스스로 ① 폴더 탭 마우스 드래그(포인터 이벤트) ② 볼륨 슬라이더 0~100
  동작을 한 번 시험하고 결과를 window.__v120 에 남깁니다(원격 브라우저 확인용).
- 확인이 끝나면 이 파일로 만든 preview-v120.html 과 함께 지웁니다.
"""
import os

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, "index.html")
DST = os.path.join(HERE, "preview-v120.html")

DEMO = r"""
<script id="v120-verify-demo">
/* ══ v120 확인용(임시) — ?demo=1 이면 폴더 탭 드래그·볼륨 슬라이더를 한 번 시험합니다 ══ */
(function(){
  'use strict';
  if (location.search.indexOf('demo') < 0) return;
  function tabs(){ return [].slice.call(document.querySelectorAll('#memoTabs .mtab')); }
  function keys(){
    return tabs().filter(function(b){
      return !b.classList.contains('all') && !b.classList.contains('add');
    }).map(function(b){ return b.getAttribute('data-slot'); });
  }
  function stored(){
    try { return JSON.parse(localStorage.getItem('sangteol.memo.folders.v1') || '[]')
              .map(function(f){ return f.key; }); } catch(e){ return []; }
  }
  function pe(type, el, x, y){
    var ev = new PointerEvent(type, {
      bubbles: true, cancelable: true, clientX: x, clientY: y,
      button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerId: 1, pointerType: 'mouse', isPrimary: true
    });
    el.dispatchEvent(ev);
  }
  function center(el){
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function dragTab(fromKey, toKey){
    var list = tabs(), from = null, to = null;
    for (var i = 0; i < list.length; i++){
      if (list[i].getAttribute('data-slot') === fromKey) from = list[i];
      if (list[i].getAttribute('data-slot') === toKey) to = list[i];
    }
    if (!from || !to) return 'tab-not-found';
    var a = center(from), b = center(to);
    pe('pointerdown', from, a.x, a.y);
    pe('pointermove', document.body, a.x + 14, a.y);
    pe('pointermove', document.body, (a.x + b.x) / 2, (a.y + b.y) / 2);
    pe('pointermove', document.body, b.x, b.y);
    pe('pointerup', document.body, b.x, b.y);
    return 'ok';
  }
  function xNoDrag(key){
    var list = tabs(), tab = null;
    for (var i = 0; i < list.length; i++){
      if (list[i].getAttribute('data-slot') === key) tab = list[i];
    }
    if (!tab) return 'tab-not-found';
    var x = tab.querySelector('.mtx');
    if (!x) return 'no-x';
    var before = keys().join('|');
    var a = center(x), b = center(tab);
    pe('pointerdown', x, a.x, a.y);
    pe('pointermove', document.body, b.x, b.y);
    pe('pointermove', document.body, b.x + 40, b.y);
    pe('pointerup', document.body, b.x + 40, b.y);
    var dragging = !!document.querySelector('#memoTabs .mtab.dragging');
    return (dragging ? 'DRAGGED' : 'no-drag') + '/' + (keys().join('|') === before ? 'order-same' : 'order-changed');
  }
  function run(){
    var out = window.__v120 = { ok: true, at: new Date().toISOString() };
    out.orderBefore = keys();
    out.storedBefore = stored();
    out.drag = dragTab('imgdata', 'default');            /* 이미지자료 → 똑똑수첩 자리로 */
    out.orderAfter = keys();
    out.storedAfter = stored();
    out.allFirst = document.querySelector('#memoTabs .mtab.all') === document.querySelector('#memoTabs .mtab');
    /* × 삭제 버튼을 잡아 끌어도 드래그가 걸리지 않는지(실제 삭제는 하지 않습니다) */
    var victim = keys().filter(function(k){ return k !== 'default' && k !== 'imgdata'; })[0];
    out.xGuard = victim ? xNoDrag(victim) : 'no-user-folder';
    /* 볼륨 슬라이더 */
    var vol = document.getElementById('tmrVol'), vt = document.getElementById('tmrVolTxt');
    out.volBefore = vol ? vol.value : null;
    if (vol){
      vol.value = '35';
      vol.dispatchEvent(new Event('input', { bubbles: true }));
      out.volAfterInput = vol.value + '/' + (vt ? vt.textContent : '') + '/' +
        (function(){ try{ return JSON.parse(localStorage.getItem('sangteol.timer.v2') || '{}').vol; }catch(e){ return 'err'; } })();
    }
    out.hasPrev = !!document.getElementById('tmrPrev');
    out.hasToneName = !!(document.getElementById('tmrToneName') || {}).textContent;
  }
  window.addEventListener('load', function(){ setTimeout(run, 900); });
})();
</script>
"""


def main():
    with open(SRC, encoding="utf-8") as f:
        s = f.read()
    s = s.replace('<html lang="ko">', '<html lang="ko" class="iv-ok">', 1)
    s = s.replace('<title>똑똑수첩</title>', '<title>똑똑수첩 v120 · 확인용(임시)</title>', 1)
    assert 'class="iv-ok"' in s
    assert '</body>' in s
    s = s.replace('</body>', DEMO + '\n</body>', 1)
    with open(DST, "w", encoding="utf-8") as f:
        f.write(s)
    print("written", DST, len(s))


if __name__ == "__main__":
    main()
