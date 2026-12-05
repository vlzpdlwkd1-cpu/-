/* ══════════════════ 탭 전환 ══════════════════ */
(function(){
  const tabs = document.querySelectorAll('.tab');
  const pages = {
    home: document.getElementById('page-home'),
    calc: document.getElementById('page-calc'),
    repair: document.getElementById('page-repair'),
    snps: document.getElementById('page-snps'),
    sch: document.getElementById('page-sch'),
    info: document.getElementById('page-info'),
    qr: document.getElementById('page-qr'),
    park: document.getElementById('page-park'),
    mbo: document.getElementById('page-mbo'),
    edu: document.getElementById('page-edu'),
    memo: document.getElementById('page-memo')
  };
  const HASH = {home: '#home', repair: '#repair', snps: '#snps', sch: '#schedule', info: '#info', qr: '#qr', park: '#park', mbo: '#mbo', edu: '#edu', memo: '#memo'};
  /* 마지막으로 보던 화면 기억 — 해시 없이 다시 열면 그 화면으로 복원합니다 */
  const VIEW_KEY = 'sangrokLastView';
  function readView(){ try{ return localStorage.getItem(VIEW_KEY) || ''; }catch(e){ return ''; } }
  function saveView(name){ try{ localStorage.setItem(VIEW_KEY, name); }catch(e){} }
  function show(name){
    if(!pages[name]) name = 'calc';
    saveView(name);
    tabs.forEach(t => {
      const on = t.dataset.tab === name;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Object.keys(pages).forEach(k => pages[k].classList.toggle('on', k === name));
    document.body.classList.toggle('wide', name !== 'calc');
    if(name === 'park' && window.__pkBoot){ try{ window.__pkBoot(); }catch(e){} }
    if(name === 'home' && window.__homeRender){ try{ window.__homeRender(); }catch(e){} }
    if(history.replaceState){
      history.replaceState(null, '', HASH[name] || (location.pathname + location.search));
    }
  }
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
  const h = location.hash;
  if(/^#(home|today)$/.test(h)) show('home');
  else if(/^#(repair|tab2|2)$/.test(h)) show('repair');
  else if(h === '#snps') show('snps');
  else if(/^#(schedule|sch|tab3|3)$/.test(h)) show('sch');
  else if(/^#(info|tab4|4)$/.test(h)) show('info');
  else if(/^#(qr|tab5|5)$/.test(h)) show('qr');
  else if(/^#(park|tab7|7)$/.test(h)) show('park');
  else if(/^#(mbo|tab8|8)$/.test(h)) show('mbo');
  else if(/^#(edu|tab9|9)$/.test(h)) show('edu');
  else if(/^#(memo|tab00|00|tab10|10)$/.test(h)) show('memo');
  else if(/^#(tel|call|tab6|6)$/.test(h)){ window.__startSubtab = 'ops'; show('info'); }   /* 옛 통화 탭 링크는 유용한 정보 > 통신사 비교로 */
  else if(h && h !== '#' && !/^#(calc|tab1|1)$/.test(h)) show('calc');   /* 모르는 해시 → 기본 화면 */
  else {
    /* 해시가 없는 기본 진입(아이콘·미니창 새 실행) → 설정한 시작 탭, 없으면 마지막에 보던 탭 */
    const P = window.__tabPrefs;
    const last = readView();
    let target = P ? P.startTabId() : '';
    if(!target){
      if(P && last && P.isHidden(last)) target = P.firstVisible();
      else target = pages[last] ? last : 'home';   /* 처음 켜면 00 홈(오늘) */
    }
    show(pages[target] ? target : 'calc');
  }
})();

