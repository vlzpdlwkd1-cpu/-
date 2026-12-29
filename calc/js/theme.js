/* ══════════════ v2.5.0 · 다크 모드 ON/OFF (⋯ 더보기 메뉴 맨 첫 줄 스위치) ══════════════
   · 켜면 html[data-theme="dark"] → css/v2.css 맨 끝 v2.5.0 매트 다크 레이어가 적용됩니다.
   · 기본값은 라이트(꺼짐). 켠 기기에서만 localStorage 'st_theme' = 'dark' 로 저장합니다.
   · 저장값은 <head> 인라인 스크립트가 본문을 그리기 전에 먼저 복원합니다(깜빡임 방지).
   · 서버로 보내는 값은 없습니다(이 기기에서만).
   · 스위치가 있는 ⋯ 메뉴는 열어 둔 채로 ON/OFF 할 수 있습니다(js/more.js). */
(function(){
  'use strict';
  var KEY = 'st_theme';
  var root = document.documentElement;
  var btn = document.getElementById('darkToggle');

  function isDark(){ return root.getAttribute('data-theme') === 'dark'; }

  function apply(dark, save){
    if(dark) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    var m = document.querySelector('meta[name="theme-color"]');
    if(m) m.setAttribute('content', dark ? '#0E1117' : '#F2F4F6');
    if(btn){
      btn.setAttribute('aria-checked', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? '다크 모드 끄기' : '다크 모드 켜기');
      btn.classList.toggle('on', dark);
    }
    if(save){
      try{ localStorage.setItem(KEY, dark ? 'dark' : 'light'); }catch(e){}
    }
    /* v2.5.3 (v25300) — 다크 모드를 켜고 끌 때 네이티브 슬림바(런처 v142)에도 바로 반영합니다.
       브라우저·비네이티브에서는 postHudSync 가 nativeOn 이 아니면 아무 일도 하지 않습니다. */
    if(window.__hudBar && window.__hudBar.postHudSync) window.__hudBar.postHudSync();
  }

  apply(isDark(), false);

  if(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      apply(!isDark(), true);
    });
  }

  /* 다른 화면·다른 탭에서 저장값이 바뀌면 따라갑니다 */
  window.addEventListener('storage', function(e){
    if(e.key === KEY) apply(e.newValue === 'dark', false);
  });

  window.__theme = { isDark: isDark, apply: apply };
})();
