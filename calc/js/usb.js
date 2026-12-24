/* ══════════════════ 04 유용한 정보 · 🔌 USB 업로드모드 제한 (v22109) ══════════════════
   [📋 요청 문구 복사] 버튼 · [적용 모델 빠른 참고] 접기/펼치기만 담당합니다.
   화면 내용은 전부 index.html 안에 있고, 바깥으로 보내는 요청은 0건입니다. */
(function(){
  'use strict';
  var root = document.getElementById('isub-usb');
  if(!root) return;

  function toast(msg){
    var el = document.getElementById('toast');
    if(!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__usbToast);
    window.__usbToast = setTimeout(function(){ el.classList.remove('show'); }, 2000);
  }

  function copyText(text, btn){
    var done = function(){
      toast('복사됨');
      if(!btn) return;
      if(!btn.dataset.label) btn.dataset.label = btn.textContent;
      btn.classList.add('on');
      btn.textContent = '✓ 복사됨';
      clearTimeout(btn.__t);
      btn.__t = setTimeout(function(){
        btn.classList.remove('on');
        btn.textContent = btn.dataset.label;
      }, 1200);
    };
    var fallback = function(){
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;top:-999px;left:0;opacity:0';
      document.body.appendChild(t); t.select();
      try{ document.execCommand('copy'); }catch(e){}
      document.body.removeChild(t);
      done();
    };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  root.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;

    /* 📋 요청 문구 복사 */
    var cp = t.closest('[data-usb-copy]');
    if(cp){
      var src = document.getElementById('usbCopyText');
      copyText(src ? (src.textContent || '') : '', cp);
      return;
    }

    /* 📦 적용 모델 빠른 참고 — 접기 / 펼치기 */
    var fb = t.closest('#usbModelsFold');
    if(fb){
      var body = document.getElementById('usbModelsBody');
      if(!body) return;
      var open = fb.getAttribute('aria-expanded') !== 'false';
      fb.setAttribute('aria-expanded', open ? 'false' : 'true');
      body.hidden = open;
      fb.textContent = open ? '펼치기 ▴' : '접기 ▾';
    }
  });
})();
