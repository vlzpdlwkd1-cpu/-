/* ══════════════════ v2.4.0 (v24000) · 공통 선형 SVG 아이콘 ══════════════════
   이모지 대신 앱 전체가 같은 선 굵기(1.5px · 24그리드 · 둥근 끝)의 모노크롬 SVG 를 씁니다.
   심볼 정의는 index.html 맨 위 <svg id="icSprite"> 안에 한 번만 두고,
   화면 코드는 window.__IC('이름', '클래스') 로 <svg class="ic"><use href="#i-이름"/></svg> 를 찍습니다. */
(function(){
  window.__IC = function(name, cls){
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  };
  /* 이모지를 아이콘 이름으로 바꿔 주는 짧은 표 (기존 문자열을 이모지 없이 다시 쓸 때) */
  window.__ICN = {
    bolt: 'bolt', search: 'search', refresh: 'refresh', more: 'more', home: 'home',
    pin: 'pin', flag: 'flag', megaphone: 'megaphone', print: 'print', receipt: 'receipt',
    copy: 'copy', check: 'check', message: 'message', chat: 'chat', voice: 'voice',
    clipboard: 'clipboard', stack: 'stack', x: 'x', plus: 'plus', star: 'star',
    phone: 'phone', calendar: 'calendar', image: 'image', edit: 'edit', box: 'box',
    bell: 'bell', timer: 'timer', clock: 'clock', wifi: 'wifi', globe: 'globe',
    droplet: 'droplet', watch: 'watch', battery: 'battery', file: 'file', qr: 'qr',
    adoff: 'adoff', tool: 'tool', signal: 'signal', calculator: 'calculator',
    target: 'target', chart: 'chart', park: 'park', money: 'money', info: 'info',
    device: 'device', keyboard: 'keyboard', gear: 'gear', notebook: 'notebook',
    restore: 'restore', type: 'type', eraser: 'eraser', checkCircle: 'check-circle'
  };
})();
