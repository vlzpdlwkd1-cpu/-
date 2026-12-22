/* ══════════════════ 탭 전환 ══════════════════
   v2.2.20 — 「SNPS 목표」는 메인 탭에서 빠져 08 개인 MBO 안의 하위 탭이 됐습니다.
   · pages 에 snps 가 없습니다. 예전처럼 부르는 곳을 위해 window.goTab('snps') 를 두었고,
     이 함수는 08 개인 MBO 로 간 뒤 📊 SNPS 목표 칸을 열어 줍니다.
   · 옛 링크 #snps · 마지막에 보던 화면(sangrokLastView='snps') · 시작 탭 'tab:snps' 도
     같은 길로 들어옵니다(window.__mboSubWant). */
(function(){
  const tabs = document.querySelectorAll('.tab');
  const pages = {
    home: document.getElementById('page-home'),
    calc: document.getElementById('page-calc'),
    repair: document.getElementById('page-repair'),
    sch: document.getElementById('page-sch'),
    info: document.getElementById('page-info'),
    qr: document.getElementById('page-qr'),
    park: document.getElementById('page-park'),
    mbo: document.getElementById('page-mbo'),
    edu: document.getElementById('page-edu'),
    usimcode: document.getElementById('page-usimcode'),
    tips: document.getElementById('page-tips'),   /* v2.2.95 — 10 실전 꿀팁 */
    memo: document.getElementById('page-memo')
  };
  const HASH = {home: '#home', repair: '#repair', sch: '#schedule', info: '#info', qr: '#qr', park: '#park', mbo: '#mbo', edu: '#edu', usimcode: '#usimcode', tips: '#tips', memo: '#memo'};
  /* 마지막으로 보던 화면 기억 — 해시 없이 다시 열면 그 화면으로 복원합니다 */
  const VIEW_KEY = 'sangrokLastView';
  function readView(){ try{ return localStorage.getItem(VIEW_KEY) || ''; }catch(e){ return ''; } }
  function saveView(name){ try{ localStorage.setItem(VIEW_KEY, name); }catch(e){} }
  /* v2.2.20 — 옛 화면 이름 → 지금 화면 이름 (SNPS 목표는 개인 MBO 안으로) */
  function aliasName(name){
    if(name === 'snps'){ window.__mboSubWant = 'snps'; return 'mbo'; }
    return name;
  }
  function show(name){
    name = aliasName(name);
    if(!pages[name]) name = 'calc';
    saveView(name);
    tabs.forEach(t => {
      const on = t.dataset.tab === name;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Object.keys(pages).forEach(k => pages[k].classList.toggle('on', k === name));
    document.body.classList.toggle('wide', name !== 'calc' || (window.__spWide ? !!window.__spWide() : false));
    /* v2231 — PC 2분할 작업대: 왼쪽 탭이 바뀌어도 오른쪽 고정 패널을 유지합니다. */
    if(window.__spSync){ try{ window.__spSync(name); }catch(e){} }
    /* v2.2.20 — 개인 MBO 로 들어오면서 'SNPS 목표 칸으로' 요청이 있으면 그 칸을 엽니다 */
    if(name === 'mbo' && window.__mboSubWant && window.__mboSubPick){
      const want = window.__mboSubWant;
      window.__mboSubWant = '';
      try{ window.__mboSubPick(want); }catch(e){}
    }
    if(name === 'park' && window.__pkBoot){ try{ window.__pkBoot(); }catch(e){} }
    if(name === 'home' && window.__homeRender){ try{ window.__homeRender(); }catch(e){} }
    /* v2.2.95 — 10 실전 꿀팁: 처음 열 때 서버(v17)에서 목록·내 이름을 불러옵니다 */
    if(name === 'tips' && window.__ftOnShow){ try{ window.__ftOnShow(); }catch(e){} }
    if(history.replaceState){
      history.replaceState(null, '', HASH[name] || (location.pathname + location.search));
    }
  }
  /* v2.2.20 — 화면 이름으로 이동하는 공용 문. 'snps' 는 08 개인 MBO > 📊 SNPS 목표 칸. */
  window.goTab = function(id){
    if(id === 'snps'){ window.__mboSubWant = 'snps'; show('mbo'); return true; }
    if(pages[id]){ show(id); return true; }
    return false;
  };
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
  const h = location.hash;
  if(/^#(home|today)$/.test(h)) show('home');
  else if(/^#(repair|tab2|2)$/.test(h)) show('repair');
  else if(h === '#snps') show('snps');                       /* 옛 링크 → 개인 MBO > SNPS 목표 */
  else if(/^#(schedule|sch|tab3|3)$/.test(h)) show('sch');
  else if(/^#(info|tab4|4)$/.test(h)) show('info');
  else if(/^#(qr|tab5|5)$/.test(h)) show('qr');
  else if(/^#(park|tab7|7)$/.test(h)) show('park');
  else if(/^#(mbo|tab8|8)$/.test(h)) show('mbo');
  else if(/^#(edu|tab9|9)$/.test(h)) show('edu');
  else if(/^#(usimcode|tab11|11)$/.test(h)) show('usimcode');   /* v2.2.30 — 09 유심 각인 */
  else if(/^#(tips|fieldtips|tab12|12)$/.test(h)) show('tips');   /* v2.2.95 — 10 실전 꿀팁 */
  else if(/^#(memo|tab00|00|tab10|10)$/.test(h)) show('memo');
  else if(/^#(tel|call|tab6|6)$/.test(h)){ window.__startSubtab = 'ops'; show('info'); }   /* 옛 통화 탭 링크는 유용한 정보 > 통신사 비교로 */
  else if(h && h !== '#' && !/^#(calc|tab1|1)$/.test(h)) show('calc');   /* 모르는 해시 → 기본 화면 */
  else {
    /* 해시가 없는 기본 진입(아이콘·미니창 새 실행) → 설정한 시작 탭, 없으면 마지막에 보던 탭 */
    const P = window.__tabPrefs;
    const last = aliasName(readView());
    let target = P ? P.startTabId() : '';
    if(!target){
      if(P && last && P.isHidden(last)) target = P.firstVisible();
      else target = pages[last] ? last : 'home';   /* 처음 켜면 홈 */
    }
    /* 마지막에 보던 화면이 SNPS 였어도 다른 탭으로 열렸다면 그 요청은 접습니다 */
    if(target !== 'mbo') window.__mboSubWant = '';
    show(pages[target] ? target : 'calc');
  }
})();
