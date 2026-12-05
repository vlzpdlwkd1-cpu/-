
/* ═══════════ 복사는 서식 없이 순수 텍스트만 (v82) ═══════════
   · 화면 글자를 마우스로 긁어 Ctrl+C 해도 글자색·배경·폰트 같은 HTML 서식이
     따라가지않고 툴자만 복사됩니다(사내 메신저에 붙였을 때 색이 묻어나지 않음).
   · input·textarea 안의 복사는 브라우저 기본 그대로 둡니다(이미 평문).
   · 일부러 서식을 담는 복사가 필요하면 window.__richCopy = true 로 잠시 열어 둘 수 있습니다.
     (v86 부터 '전체 복사'는 화면 그대로 그린 PNG 이미지를 127.0.0.1 이미지 브릿지 → 브라우저
      이미지 클립보드 → 평문 순서로 처리하므로, 이 가드는 평문 폴백에서만 쓰입니다) */
(function(){
  if(window.__plainCopyGuard) return;
  window.__plainCopyGuard = true;
  function selectionText(){
    var sel = window.getSelection();
    if(!sel || !sel.rangeCount) return '';
    try{
      var holder = document.createElement('div');
      holder.appendChild(sel.getRangeAt(0).cloneContents());
      holder.style.cssText = 'position:fixed;left:-9999px;top:0;white-space:pre-wrap;font:inherit';
      document.body.appendChild(holder);
      var t = holder.innerText || holder.textContent || '';
      document.body.removeChild(holder);
      return String(t).replace(/\u00a0/g, ' ');
    }catch(e){ return sel.toString(); }
  }
  document.addEventListener('copy', function(e){
    if(window.__richCopy) return;
    var t = e.target;
    if(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if(!e.clipboardData) return;
    e.clipboardData.setData('text/plain', selectionText());
    e.preventDefault();
  }, true);
})();
