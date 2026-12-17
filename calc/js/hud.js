/* ══════════════════ v2234 · 초슬림 한 줄 HUD 바 + 슬림바 커스텀 ══════════════════
   머리의 [▬ 슬림바] 로 켭니다. 켜지면 body.hud-on 이 붙고, .shell 안의 화면(머리·탭·본문)은
   잠시 숨긴 채 한 줄 바(#hudBar)만 남습니다 — eZone 메뉴를 가리지 않는 높이(36px)입니다.

   · PC 위젯(런처 v110)에서는 위젯 창 자체도 '안쪽 화면'이 설정한 폭(520~900, 기본 820)×32 이 되게
     줄어듭니다 (POST http://127.0.0.1:47391/win/mode {mode:'hud', width:N, height:H, innerH, outerH, dpr}).
     브라우저에서는 창 크기는 그대로 두고 화면 안에 한 줄 바만 뜹니다.
   · 되돌리기 세 가지 — [⤢ 원복] · 바 빈 곳 더블클릭 · Esc. 셋 다 즉시 원래 화면으로 돌아갑니다.
   · 바의 바로가기 단추는 먼저 원복(창 크기까지 복원)한 뒤 그 기능을 엽니다.
   · 2분할이 켜져 있어도 그 상태는 건드리지 않습니다 — 원복하면 보던 그대로(1단/2분할) 돌아옵니다.
   · 켜짐 상태 자체는 저장하지 않습니다(위젯을 껐다 켜면 언제나 평소 화면으로 시작).
     다만 설정에서 「처음부터 슬림바로 시작」을 켜 두면 앱이 뜨자마자 이 바가 됩니다.

   ── v2234 슬림바 커스텀 (바 오른쪽 [⚙] · localStorage 'sangrokHudConfig')
     ① 표시할 정보: 📦 발송 마감 · 📌 메모 수 (각각 켜고 끄기)
     ② 바로가기 단추: 열 가지 중 원하는 것만, 원하는 순서로 (기본 ⚡퀵뷰 · 🔍검색 · 📝메모)
     ③ 가로 폭: 520~900px (기본 820) — 웹 바와 PC 위젯 창 폭에 함께 반영
     ④ 처음부터 슬림바로 시작 (기본 꺼짐)
   · 값은 이 기기의 localStorage 에만 남습니다(서버로 보내지 않음).
   · PC 위젯 없이(폰·브라우저)에서도 그대로 동작합니다 — 창 크기만 그대로일 뿐입니다.

   ── v2235 · 인라인 검색은 '아래 결과 패널'로 (바는 그대로!)
     ① 예전에는 검색창에 s928 을 넣고 Enter 를 치면 바가 사라지고 전체 큰 창(02 예상수리비)이
        열렸습니다. 이제는 #hudBar(맨 위 한 줄)는 그대로 있고, 바로 아래 #hudDrop 만 펼쳐집니다.
        · 모델명(s928 · S924 · 플립6 · SM-S928N) → 그 기종 부품별 수리비(전면 액정 반납/미반납 ·
          후면커버 · 배터리 · 메인보드 · 옥타 단품) + 삼케플 계산 + [📋 안내 복사] 가 바로 뜹니다.
          런처에는 {mode:'hud', width:설정폭, height:420} — 슬림바 폭 그대로 아래로만 늘어납니다.
        · 유심 4글자 각인(FGCA · SIJH) → FGCA → F731 · SM-F731N · 이름과
          [예상수리비 바로 보기](누르면 같은 패널 안에서 수리비) — height:220.
        · 그 밖의 말 → 예전처럼 통합검색(창을 잠깐 펼침).
     ② 결과 패널이 열린 상태에서 Esc(또는 패널 [✕]) → 패널만 닫히고 런처에
        {mode:'hud', width, height:32} — 내가 정한 폭·자리의 32px 슬림바로 즉시 돌아옵니다.
     ③ [⚡ 퀵뷰]·[📝 메모] 같은 바로가기로 잠깐 펼쳤다가 Esc/[← 슬림바]로 돌아올 때도
        언제나 {mode:'hud', width: cfg.width, height:32} 를 보냅니다(큰 창·기본값으로 안 돌아감).
     ④ 바 끝에 [—](창 최소화) · [□](큰 창으로) · [✕](창 숨기기) — 제목 표시줄이 없어도 한 줄 안에서 바로.
        PC 위젯(런처 v105+)에 POST /win/min · /win/hide 로 보냅니다. 숨긴 창은 바탕화면 아이콘을
        다시 더블클릭하면 그대로 돌아옵니다(브라우저에서는 안내만 뜨고 아무 일도 없습니다).

   ── v2236 · '모델명만 쳐도' 바로 아래에 수리비 (Enter 없이)
     ① 승규 님 제보(12-17 사진): 검색창에 S928 을 쳤지만 Enter 를 누르지 않아 아무 반응이 없었습니다.
        이제 #hudSearchInput 에 글자를 넣기만 하면(250ms 조용해지면) 스스로 찾아 아래 패널을 펼칩니다.
        · s928 · S928 · SM-S928N · s24 · 플립6 처럼 **기종으로 확실히 잡힐 때만** 펼칩니다.
          (s9 · s92 처럼 여러 기종에 걸리는 중간 글자로는 엉뚱한 기종을 띄우지 않고 기다립니다)
        · 유심 각인 네 글자(FGCA · SIJH)도 치는 순간 변환 결과가 펼쳐집니다.
        · 자동으로 펼칠 때는 입력한 글자를 지우지 않습니다 — 방금 친 모델명이 그대로 보입니다.
        · 백스페이스로 다 지우면 패널도 접혀 32px 한 줄 바로 돌아옵니다.
        · 한글은 IME 조합이 끝난 뒤에만 봅니다(조합 중 글자로 엉뚱한 기종을 띄우지 않음).
     ② Enter 는 기다리지 않고 바로 실행합니다(그 밖의 말은 예전처럼 통합검색).
   ── v2237 · 세 단추 아이콘 통일 · [✕]/[—] 진단 · Esc 뒤 '내 폭·자리' 원복
     ① [—] [□] [✕] 세 단추를 같은 12×12 선형 SVG 로 바꿨습니다(맑은 고딕의 '□' 가 개미만하게
        작아 보이던 문제 — 세 아이콘의 크기·굵기·수직 정렬이 똑같습니다).
     ② [✕]·[—] 가 실패하면 이제 이유를 가려 안내합니다(승규 님 12-17: "새로고침도 하고 껐다 켜고
        다 해봤는데도 '숨기기는 PC 위젯(앱)에서만 됩니다' 가 뜬다").
        · GET /win/state 로 런처가 살아 있는지·버전(ver)을 먼저 확인합니다.
        · 런처가 살아 있는데 구버전(109 미만)이면 "런처가 구버전(v104)입니다 — [⚙] → [런처 업데이트
          확인]" 으로 알려 줍니다(브릿지가 없어서가 아니라 런처가 옛 판이었던 경우).
        · 런처가 아예 응답하지 않으면 "PC 위젯(똑똑수첩.bat) 창에서만 됩니다" 로 알려 줍니다.
     ③ [⚙] 슬림바 설정 아래 'PC 위젯 연결' 칸 — 지금 연결된 런처 버전(또는 미연결)과
        [🔄 런처 업데이트 확인](POST /win/update, 옛 런처면 GET /update-check) 단추.
     ④ Esc·검색어 삭제로 결과 패널을 닫을 때 '내가 마지막으로 맞춰 둔 바 폭'(userWidth)으로 돌아갑니다.
        · 창 폭이 바뀌면(resize) 그 값을 재서 저장하고, 설정의 '가로 폭'과 따로 기억합니다.
        · 결과 패널을 펼칠 때도 설정 기본값(700)이 아니라 그 폭 그대로 아래로만 늘어납니다.
        · 자리(x·y)는 런처가 바 높이일 때의 자리만 기억합니다(런처 v107).
   ── v2240 · Edge 앱 창 타이틀바에 가려 한 줄 바가 안 보이던 문제 (런처 v110)
     ① 승규 님 12-17 사진: 슬림바를 켜면 Edge 가 클라이언트 맨 위에 그리는 자기 타이틀바
        (『똑똑수첩 — □ ✕』)만 남고, 우리 검색창·단추 줄은 아래로 밀려 전부 잘려 나갔습니다.
        · 이제 창 모드를 보낼 때 화면이 '내 안쪽 높이(innerH) · 창 바깥 높이(outerH) · 배율(dpr)'을
          함께 보내고, 런처는 그 차이(Edge 타이틀바 두께)만큼 창을 크게 잡은 뒤 창 영역으로
          위쪽을 잘라냅니다 — 화면에는 오직 웹 영역(한 줄 바)만 남습니다.
        · 런처가 창을 바꾼 뒤 '안쪽 높이'가 요청한 값(32·220·420)과 3px 넘게 다르면
          한 번 더 맞춥니다(화면 배율·확대가 달라도 높이가 정확해집니다).
     ② 슬림바 기본 가로 폭을 700 → 820 으로 넓혔습니다(승규 님 "긴급메시지까지 와도 되니까").
        · 이미 700 으로 저장된 기기 중 '한 번도 폭을 만지지 않은 것'(700 그대로)만 820 으로
          한 번 올립니다(wv 표식) — 580·900 처럼 직접 고른 폭은 그대로 둡니다.
*/
(function(){
  var bar = document.getElementById('hudBar');
  var toggle = document.getElementById('hudToggle');
  if(!bar || !toggle) return;

  var MODE_URL = 'http://127.0.0.1:47391/win/mode';
  var DL_KEY = 'sangteol.home.deadline';  /* 홈 발송 마감 띠와 같은 저장값(없으면 14:00) */
  var MEMO_KEY = 'sangteol.memo.v1';      /* 00 메모장과 같은 저장값 */
  var CFG_KEY = 'sangrokHudConfig';       /* v2234 — 슬림바 커스텀 값 */
  var STATE_URL = 'http://127.0.0.1:47391/win/state';   /* v2237 — 런처 연결·버전 진단 */
  var UPD_URL   = 'http://127.0.0.1:47391/win/update';  /* v2237 — 런처 업데이트 확인(POST) */
  var LVER_MIN  = 110;                    /* v2240 — 이 화면이 기대하는 런처 버전(v110: Edge 타이틀바 잘라내기) */
  var MINI_MAX_W = 440;                   /* 이보다 좁았으면 원복도 미니창으로 */
  var W_MIN = 520, W_MAX = 900, W_DEF = 820;   /* v2240 — 바 가로 폭 범위·기본값(런처와 같은 값) */
  var UW_MIN = 320, UW_MAX = 1600;             /* v2237 — 사용자가 마지막으로 맞춰 둔 바 폭 범위(재는 값) */

  /* ── 바로가기 정의 (바에 쓰는 짧은 이름 / 설정 창에 쓰는 이름) ── */
  var BTNS = [
    { id: 'qv',       em: '⚡',  tx: '퀵뷰',   name: '⚡ 퀵뷰' },
    { id: 'gs',       em: '🔍',  tx: '검색',   name: '🔍 검색' },
    { id: 'memo',     em: '📝',  tx: '메모',   name: '📝 00 메모장' },
    { id: 'calc',     em: '🧮',  tx: '계산기', name: '🧮 01 계산기' },
    { id: 'timer',    em: '⏱️',  tx: '타이머', name: '⏱️ 01 타이머' },
    { id: 'repair',   em: '💰',  tx: '수리비', name: '💰 02 예상수리비' },
    { id: 'sch',      em: '📅',  tx: '발송',   name: '📅 03 발송 스케줄' },
    { id: 'info',     em: 'ℹ️',  tx: '정보',   name: 'ℹ️ 04 유용한 정보' },
    { id: 'park',     em: '🅿️',  tx: '주차',   name: '🅿️ 06 주차할인' },
    { id: 'usimcode', em: '📱',  tx: '유심',   name: '📱 09 유심 각인' }
  ];
  var BTN_BY = {};
  /* v2240 — 폭 기본값 세대 표식. 1 = 700 시절, 2 = 820 시절(지금) */
  var CFG_WV = 2;
  var DEF = { showDl: false, showMemo: false, btns: ['qv', 'gs', 'memo'], width: W_DEF, userW: 0, start: false, wv: CFG_WV };
  /* 단추 id — data-hb 값과 마크업 id 의 짝 (BTN_BY 는 설정을 읽기 전에 먼저 채웁니다) */
  var DOM_ID = {
    qv: 'hbQv', gs: 'hbGs', memo: 'hbMemoBtn', calc: 'hbCalc', timer: 'hbTimer',
    repair: 'hbRepair', sch: 'hbSch', info: 'hbInfo', park: 'hbPark', usimcode: 'hbUsim'
  };
  (function(){ for(var bi = 0; bi < BTNS.length; bi++) BTN_BY[BTNS[bi].id] = BTNS[bi]; })();

  var elDlTx = document.getElementById('hbDlTx');
  var elLeft = document.getElementById('hbDlLeft');
  var elMemoN = document.getElementById('hbMemoN');
  var elMemoLb = document.getElementById('hbMemoLb');
  var btnRestore = document.getElementById('hbRestore');
  var elDl = document.getElementById('hbDl');
  var elMemo = document.getElementById('hbMemo');
  var elSepA = document.getElementById('hbSepA');
  var elSepB = document.getElementById('hbSepB');
  var elBtns = document.getElementById('hbBtns');

  /* v2235 — 슬림바 바로 아래 결과 패널(#hudDrop)과 창 단추([—] [✕]) */
  var drop = document.getElementById('hudDrop');
  var dropName = document.getElementById('hdName');
  var dropBody = document.getElementById('hdBody');
  var btnDropClose = document.getElementById('hdClose');
  var CP_RATES = [15, 20, 25, 30, 35];      /* 02 예상수리비와 같은 삼케플 자기부담 비율 */
  var CP_MIN = 30000;                       /* 사내 전산 규정 — 3만 원 미만은 삼케플 불가 */

  var on = false, prevMode = 'full', tick = 0, busy = false, rzT = 0;
  /* v2234 — tempOn: 바로가기·검색으로 '잠깐 펼친' 상태. Esc · [← 슬림바]면 이 바 자리로 돌아옵니다. */
  var tempOn = false;
  /* v2235 — 결과 패널 상태. dropOn 이면 바 아래에 #hudDrop 이 열려 있고 창은 아래로 늘어나 있습니다. */
  var dropOn = false, dropKind = '', dropCode = '', dropCap = '', dropRaw = '';
  var dropBase = 0, dropCp = 0, dropH = 0;
  var H_BAR = 32, H_DROP_REPAIR = 420, H_DROP_USIM = 220;
  var CFG = readCfg();
  /* v2237 — 사용자가 마지막으로 맞춰 둔 슬림바 안쪽 폭(CSS px). 설정값(CFG.width)과 따로 기억합니다.
     · 창 폭이 바뀌면(런처가 줄이거나 사용자가 맞추면) resize 에서 잼니다.
     · 결과 패널을 펼치거나 Esc 로 닫을 때 이 폭을 그대로 보내, 700 같은 기본값으로 튀지 않게 합니다. */
  var userW = CFG.userW || 0;
  var wLockT = 0;          /* 방금 우리가 창을 바꿨을 때의 되튀는 폭은 재지 않습니다 */
  var wLockRetry = 0;
  /* v2237 — 런처 상태(진단·설정 창 표시용) */
  var LAUNCH = { checked: false, ok: false, ver: 0, at: 0, mode: '', rgn: false, w32: false };
  var lverWarned = false;
  var entering = false;      /* v2240 — enter() 가 런처 확인 중복으로 두 번 돌지 않게 */
  var lastOldVer = 0;        /* v2240 — 막힌 런처 버전(진단·설정 창 표시용) */

  /* ══════════ 설정 읽기·쓰기 ══════════ */
  function num(v, lo, hi){
    v = parseInt(v, 10);
    if(!isFinite(v)) return NaN;
    return Math.max(lo, Math.min(hi, v));
  }
  function normCfg(o){
    o = (o && typeof o === 'object') ? o : {};
    var c = {
      showDl: o.showDl === true,
      showMemo: o.showMemo === true,
      btns: [],
      width: num(o.width, W_MIN, W_MAX),
      userW: num(o.userW, UW_MIN, UW_MAX),
      start: !!o.start,
      wv: num(o.wv, 0, 99)
    };
    if(!isFinite(c.width)) c.width = W_DEF;
    if(!isFinite(c.userW)) c.userW = 0;
    if(!isFinite(c.wv)) c.wv = 0;
    var arr = (Object.prototype.toString.call(o.btns) === '[object Array]') ? o.btns : null;
    var seen = {};
    if(arr){
      for(var i = 0; i < arr.length; i++){
        var id = String(arr[i] || '');
        if(BTN_BY[id] && !seen[id]){ seen[id] = 1; c.btns.push(id); }
      }
    } else {
      c.btns = DEF.btns.slice();
    }
    return c;
  }
  function readCfg(){
    var raw = null;
    try{ raw = JSON.parse(localStorage.getItem(CFG_KEY) || 'null'); }catch(e){ raw = null; }
    var c = normCfg(raw);
    /* v2240 — 기본 폭이 700 → 820 으로 넓어졌습니다(승규 님 "긴급메시지까지 와도 되니까").
       저장값이 '옛 기본값 700 그대로'면 한 번만 820 으로 올립니다.
       580·900 처럼 직접 고른 폭은 건드리지 않습니다. */
    if(raw && typeof raw === 'object' && c.wv < CFG_WV){
      if(c.width === 700) c.width = W_DEF;
      if(c.userW === 700) c.userW = W_DEF;
      c.wv = CFG_WV;
      try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){}
    }
    c.wv = CFG_WV;
    return c;
  }
  function saveCfg(){
    try{ localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); }catch(e){}
    return CFG;
  }

  /* ══════════ v2237 — 바 폭: '내가 마지막으로 맞춰 둔 폭' ══════════ */
  function hudWidth(){
    var w = Math.round(Number(userW) || 0);
    if(w >= UW_MIN && w <= UW_MAX) return w;
    return CFG.width;
  }
  function applyCfgWidth(){
    var w = hudWidth() + 'px';
    try{ bar.style.maxWidth = w; }catch(e){}
    if(drop){ try{ drop.style.maxWidth = w; }catch(e){} }
  }
  /* 지금 창의 안쪽 폭을 재서 '내 폭'으로 기억 — 설정의 가로 폭과 별도로 저장합니다 */
  function measureWidth(){
    if(!isOn()) return;
    if(wLockT && Date.now() < wLockT){
      /* 우리가 방금 창을 바꿔서 그 되튀는 폭일 수 있음 — 잠금이 끝나면 한 번만 다시 잽니다 */
      if(!wLockRetry){
        wLockRetry = 1;
        setTimeout(function(){ wLockRetry = 0; measureWidth(); }, Math.max(60, wLockT - Date.now() + 40));
      }
      return;
    }
    var w = Math.round(window.innerWidth || 0);
    if(w < UW_MIN || w > UW_MAX) return;
    if(Math.abs(w - hudWidth()) < 2) return;
    userW = w;
    CFG.userW = w;
    try{ saveCfg(); }catch(e){}
    applyCfgWidth();
    layout();
  }

  /* ══════════ 바 모양 반영 ══════════ */
  function applyCfg(){
    applyCfgWidth();
    if(elDl) elDl.hidden = !CFG.showDl;
    if(elSepA) elSepA.hidden = !CFG.showDl;
    if(elMemo) elMemo.hidden = !CFG.showMemo;
    if(elSepB) elSepB.hidden = !CFG.showMemo;
    var i, b, ix;
    for(i = 0; i < BTNS.length; i++){
      b = BTNS[i].el || byId(DOM_ID[BTNS[i].id]);
      if(!b) continue;
      ix = CFG.btns.indexOf(BTNS[i].id);
      b.hidden = (ix < 0);
      try{ b.style.order = (ix < 0) ? '' : String(ix); }catch(e){}
    }
    layout();
  }

  /* 바 폭이 좁으면 이름표를 접습니다(아이콘만) — 브라우저에서 바만 좁을 때도 같게 */
  function layout(){
    if(!bar.classList) return;
    bar.classList.remove('hb-compact');
    bar.classList.remove('hb-narrow');
    var w = isOn() ? Math.round(bar.getBoundingClientRect().width || 0) : hudWidth();
    if(!w || w < 680) bar.classList.add('hb-compact');
    if(!w || w < 560) bar.classList.add('hb-narrow');
    /* 실제로 넘치면 더 접습니다 — [⚙]·[⤢ 원복]은 언제나 보이게 */
    if(isOn()){
      var bw = bar.clientWidth || 0;
      if(bw && bar.scrollWidth > bw + 1){
        bar.classList.add('hb-compact');
        if(bar.scrollWidth > bw + 1) bar.classList.add('hb-narrow');
      }
    }
  }

  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function isOn(){ return document.body.classList.contains('hud-on'); }

  /* 지금 창이 미니창인가 — util.js 의 [미니창] 상태를 먼저 믿고, 없으면 창 폭으로 판단 */
  function isMiniNow(){
    if(window.__winMode && typeof window.__winMode.isMini === 'function'){
      try{ return !!window.__winMode.isMini(); }catch(e){}
    }
    var lb = document.querySelector('#miniBtn .lbl-mini');
    if(lb && String(lb.textContent || '').indexOf('원래크기') >= 0) return true;
    var iw = window.innerWidth || 0;
    return iw > 0 && iw <= MINI_MAX_W;
  }

  /* ── 발송 마감 — 홈 카드와 같은 규칙(주말은 발송 없음 · 14:00 기본) ── */
  function dlHM(){
    var s = '';
    try{ s = String(localStorage.getItem(DL_KEY) || ''); }catch(e){}
    var m = /^(\d{1,2}):(\d{2})$/.exec(s);
    return m ? { h: Math.min(23, +m[1]), m: Math.min(59, +m[2]) } : { h: 14, m: 0 };
  }
  function paintDl(){
    var now = new Date(), hm = dlHM();
    var shut = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hm.h, hm.m, 0);
    var wd = now.getDay(), off = (wd === 0 || wd === 6);
    var left = Math.round((shut - now) / 60000);
    var lh = Math.floor(left / 60), lm = left % 60;
    var leftTxt = lh > 0 ? lh + '시간 ' + (lm ? lm + '분 ' : '') : lm + '분 ';
    var tx, cls;
    if(off){ tx = '주말 · 발송 없음'; cls = 'calm'; }
    else if(left <= 0){ tx = '마감 완료'; cls = 'calm'; }
    else { tx = leftTxt + '남음'; cls = left <= 120 ? 'hot' : 'calm'; }
    if(elDlTx) elDlTx.textContent = '발송 마감 ' + pad2(hm.h) + ':' + pad2(hm.m);
    if(elLeft){ elLeft.textContent = tx; elLeft.className = 'hb-left ' + cls; }
    return (off ? '오늘은 발송 없는 날' : '발송 마감 ' + pad2(hm.h) + ':' + pad2(hm.m)) + ' · ' + tx;
  }

  /* ── 메모 수 — 고정(📌) 메모가 있으면 그 수, 없으면 전체 메모 수 ── */
  function memoInfo(){
    var notes = [];
    try{
      var d = JSON.parse(localStorage.getItem(MEMO_KEY) || 'null');
      if(d && d.notes && d.notes.length) notes = d.notes;
    }catch(e){}
    var pin = 0, i;
    for(i = 0; i < notes.length; i++){ if(notes[i] && notes[i].pin) pin++; }
    return { total: notes.length, pin: pin, n: pin || notes.length, pinned: pin > 0 };
  }
  function paintMemo(){
    var m = memoInfo();
    if(elMemoN) elMemoN.textContent = String(m.n);
    if(elMemoLb) elMemoLb.textContent = m.pinned ? '고정' : '메모';
    return (m.pinned ? '고정 메모 ' + m.n + '건' : '메모 ' + m.n + '건') +
      (m.pinned && m.total > m.pin ? ' (전체 ' + m.total + '건)' : '');
  }

  function paint(){
    var parts = [];
    if(CFG.showDl) parts.push(paintDl());
    if(CFG.showMemo) parts.push(paintMemo());
    bar.setAttribute('aria-label', '똑똑수첩 초슬림 한 줄 바' + (parts.length ? ' · ' + parts.join(' · ') : ''));
    bar.setAttribute('aria-hidden', isOn() ? 'false' : 'true');
    layout();
  }

  function stopTick(){ if(tick){ clearInterval(tick); tick = 0; } }
  function startTick(){ stopTick(); tick = setInterval(paintDl, 20000); }

  /* ── 런처에 창 모드 전환 요청
        hud → 창 안쪽 설정 폭 × 높이(v2235 height: 결과 패널이면 220·420, 슬림바면 32)
        full·mini → 그 모드의 원래 크기 ── */
  function askLauncher(mode, h, calib){
    return new Promise(function(resolve){
      if(!window.fetch){ resolve(null); return; }
      var ctrl = null;
      try{ if(window.AbortController) ctrl = new AbortController(); }catch(e){ ctrl = null; }
      var timer = ctrl ? setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 1800) : null;
      var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                     : { 'Content-Type': 'application/json' };
      var body = { mode: mode };
      var wantH = 0;
      if(mode === 'hud'){
        /* v2237 — 설정 기본값이 아니라 '내가 마지막으로 맞춰 둔 폭'. 런처가 받는 범위(520~900)로만 보냅니다 */
        body.width = Math.max(W_MIN, Math.min(W_MAX, hudWidth()));
        var hh = num(h, H_BAR, 640);   /* v2235 — 결과 패널 높이(32 ~ 640, 기본 32) */
        wantH = isFinite(hh) ? hh : H_BAR;
        body.height = wantH;
        /* v2240 — Edge 앱 창이 클라이언트 맨 위에 그리는 자기 타이틀바 높이를 재도록
           지금 화면의 안쪽 높이·바깥 높이·배율을 함께 보냅니다(런처 v110 이 위쪽을 잘라냅니다). */
        body.innerH = Math.round(window.innerHeight || 0);
        body.outerH = Math.round(window.outerHeight || 0);
        body.dpr = Math.round((window.devicePixelRatio || 1) * 100) / 100;
        if(calib) body.calib = 1;      /* 높이 되맞춤 요청(한 번만) */
        wLockT = Date.now() + 900;     /* 이 요청으로 바뀌는 폭은 '사용자가 맞춘 폭'으로 재지 않습니다 */
      }
      var opt = { method: 'POST', headers: hdr, body: JSON.stringify(body) };
      if(ctrl) opt.signal = ctrl.signal;
      fetch(MODE_URL, opt)
        .then(function(res){ if(timer) clearTimeout(timer); return (res && res.ok) ? res.json() : null; })
        .then(function(j){
          resolve((j && j.ok) ? j : null);
          /* v2240 — 창을 바꾼 뒤 '안쪽 높이'가 요청값과 3px 넘게 다르면 한 번 더 맞춥니다.
             (화면 배율·Edge 확대가 달라도 슬림바 32px·결과 패널 420px 이 정확해집니다) */
          if(mode === 'hud' && !calib && wantH) refitHudHeight(wantH);
        })
        .catch(function(){ if(timer) clearTimeout(timer); resolve(null); });
    });
  }

  /* v2240 — 요청한 높이와 실제 안쪽 높이가 다르면 그 비율만큼 다시 요청합니다(한 번만).
     · 런처가 창을 옮기고 나서 화면이 다시 그려질 틈을 조금 준 뒤에 잽니다.
     · 많이 어긋나면(창이 아직 안 바뀌었을 수 있음) 조금 기다렸다 다시 재고, 그래도 이상하면
       건드리지 않습니다 — 32px 짜리 창에 420px 패널을 요청하는 식으로 크게 튀지 않게. */
  function refitHudHeight(want, tries){
    tries = tries || 0;
    setTimeout(function(){
      if(!isOn()) return;
      /* 그 사이에 패널을 열거나 닫았으면 그 요청이 맞습니다 — 지난 값으로는 되맞추지 않습니다 */
      var curWant = dropOn ? dropH : H_BAR;
      if(want !== curWant) return;
      var got = Math.round(window.innerHeight || 0);
      if(!got || Math.abs(got - want) < 3) return;
      var ratio = got / want;
      if((ratio > 1.45 || ratio < 0.7) && tries < 2){ refitHudHeight(want, tries + 1); return; }
      if(ratio > 1.45 || ratio < 0.7) return;      /* 아직 창이 안 바뀐 것 같습니다 — 그대로 둡니다 */
      var h2 = Math.round(want / ratio);
      h2 = Math.max(H_BAR, Math.min(640, h2));
      if(Math.abs(h2 - want) < 2) return;          /* 이미 충분히 가깝습니다 */
      askLauncher('hud', h2, true);
    }, tries ? 350 : 200);
  }

  /* ── 켜기 — keepPrev: 잠깐 펼쳤다 돌아올 때는 '들어가기 전 모드'를 그대로 둡니다(v2235)
     v2240 — 런처 버전을 먼저 확인합니다. 옛 런처(v109 이하)는 Edge 타이틀바를 잘라내지 못해
     '타이틀바만 남은 32px 창'이 되고, 그 상태에서는 바의 단추도 누를 수 없어 되돌리기 어렵습니다.
     그래서 그때는 창을 줄이지 않고 안내만 합니다(위젯이 없으면 — 폰·브라우저 — 그대로 켭니다). ── */
  function enter(keepPrev){
    if(on || entering) return;
    entering = true;
    probeLauncher().then(function(L){
      entering = false;
      if(L.ok && L.ver && L.ver < LVER_MIN){ oldLauncherBlock(L.ver); return; }
      doEnter(keepPrev);
    });
  }

  /* v2240 — 옛 런처면 슬림바를 켜지 않고, 어떻게 올리는지 알려 줍니다 */
  function oldLauncherBlock(ver){
    toast('위젯 런처가 v' + ver + ' 이라 슬림바가 화면에 보이지 않습니다 — 트레이 아이콘 우클릭 → [업데이트 확인] 으로 v' +
      LVER_MIN + ' 으로 올린 뒤 다시 눌러 주세요', 6500);
    lastOldVer = ver;
  }

  function doEnter(keepPrev){
    if(busy || on) return;
    busy = true;
    on = true;
    tempOn = false;
    document.body.classList.remove('hud-temp');
    if(!keepPrev) prevMode = isMiniNow() ? 'mini' : 'full';
    document.body.classList.add('hud-on');
    toggle.classList.add('on');
    toggle.setAttribute('aria-pressed', 'true');
    applyCfg();
    paint();
    startTick();
    if(btnRestore){ try{ btnRestore.focus({ preventScroll: true }); }catch(e){} }
    askLauncher('hud', H_BAR).then(function(){ busy = false; layout(); measureWidth(); });
    setTimeout(function(){ busy = false; }, 400);
  }

  /* ── 바 화면만 닫기(창은 지정한 모드로 되돌림) — 영구 원복·잠깐 펼침·[미니]가 같은 길을 씀 ── */
  function leaveBar(then, mode){
    if(!on){
      if(then){ try{ then(); }catch(e){} }
      return;
    }
    on = false;
    document.body.classList.remove('hud-on');
    toggle.classList.remove('on');
    toggle.setAttribute('aria-pressed', 'false');
    stopTick();
    bar.setAttribute('aria-hidden', 'true');
    var next = then || null;
    var target = mode || prevMode;
    askLauncher(target).then(function(j){
      if(!next) return;
      if(j) setTimeout(next, 340);     /* 창이 줄었다 돌아오는 동안 기다렸다가 엽니다 */
      else next();
    });
  }

  /* ── 영구 원복 — [⤢ 원복] · 바에서 Esc · 머리 [▬ 슬림바] 다시 누르기 ── */
  function exit(){
    if(tempOn){ tempOn = false; document.body.classList.remove('hud-temp'); }
    if(dropOn) closeDrop(false);          /* v2235 — 결과 패널이 열려 있으면 함께 접습니다 */
    leaveBar(null, prevMode);
  }

  /* ── v2234 — [미니]: 바를 닫고 미니창(360×560)으로 바로 ── */
  function exitToMini(){
    if(tempOn){ tempOn = false; document.body.classList.remove('hud-temp'); }
    if(dropOn) closeDrop(false);
    leaveBar(null, 'mini');
  }

  /* ── v2236 — [□]: 바·결과 패널을 닫고 큰 창(전체 화면)으로 바로 ──
     · [⤢ 원복] 은 '들어오기 전 모드'(미니창일 수 있음) 그대로, [□] 는 언제나 큰 창입니다. */
  function exitToFull(){
    if(tempOn){ tempOn = false; document.body.classList.remove('hud-temp'); }
    if(dropOn) closeDrop(false);
    prevMode = 'full';
    leaveBar(null, 'full');
  }

  /* ── 잠깐 펼치기 — 바로가기·통합검색. 창만 펼치고, Esc/[← 슬림바]면 이 바 자리로 돌아옴 ── */
  function tempGo(fn){
    if(dropOn) closeDrop(false);          /* v2235 — 결과 패널이 열려 있으면 먼저 접습니다 */
    if(!on){ try{ fn(); }catch(e){} return; }
    tempOn = true;
    document.body.classList.add('hud-temp');
    leaveBar(function(){ try{ fn(); }catch(e){} });
  }

  /* ── 본인이 꾸민 바로 그 자리(폭·위치)로 복귀 — v2235: 들어가기 전 모드를 그대로 유지 ── */
  function backToBar(){
    if(!tempOn) return false;
    tempOn = false;
    document.body.classList.remove('hud-temp');
    if(dropOn) closeDrop(false);
    setTimeout(function(){ enter(true); }, 80);
    return true;
  }

  function byId(id){ return document.getElementById(id); }
  function clickSel(sel){
    var el = document.querySelector(sel);
    if(el){ try{ el.click(); }catch(e){} return !!el; }
    return false;
  }
  function goTab(id, sel){
    if(typeof window.goTab === 'function'){
      try{ if(window.goTab(id)) return true; }catch(e){}
    }
    return clickSel(sel || ('.tab[data-tab="' + id + '"]'));
  }

  /* 바로가기별 동작 — 전부 '잠깐 펼친 뒤' 실행됩니다(끝나면 Esc 로 바 복귀) */
  var GO = {
    qv:       function(){ var b = byId('qvTopBtn'); if(b) b.click(); },
    gs:       function(){ openGs(''); },
    memo:     function(){ goTab('memo'); },
    calc:     function(){ goTab('calc'); },
    timer:    function(){ goTab('calc'); setTimeout(function(){ clickSel('.ctab[data-csub=timer]'); }, 70); },
    repair:   function(){ goTab('repair'); },
    sch:      function(){ goTab('sch'); },
    info:     function(){ goTab('info'); },
    park:     function(){ goTab('park'); },
    usimcode: function(){ goTab('usimcode'); }
  };
  function wireBtn(id, fn){
    var b = byId(id);
    if(b) b.addEventListener('click', function(e){ e.preventDefault(); tempGo(fn); });
  }

  /* ══════════════════ v2235 · 인라인 바로 찾기 → 바 아래 결과 패널 ══════════════════
     모델명(s928 · SM-S928N · 플립6) → #hudDrop 안에 그 기종 부품별 수리비.
     유심 4글자 각인(FGCA · SIJH) → #hudDrop 안에 변환 결과 + [예상수리비 바로 보기].
     그 밖의 말 → 예전처럼 통합검색(창을 잠깐 펼침).
     · 바(#hudBar)는 그대로 — 검색해도 바가 사라지지 않습니다.
     · 숫자가 들어간 모델 패턴(s928 · S928 · SM-S928N)은 유심 각인으로 보지 않습니다. */
  function usimCodeOf(q){
    var raw = String(q || '').trim();
    var up = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if(up.length !== 4) return '';
    /* FGCA · SIJH — 첫 글자 접두어 + 뒤 세 글자가 각인 글자(A~J)일 때만 각인입니다.
       F731 처럼 이미 숫자로 친 값은 단가표에서 기종을 먼저 찾습니다(아래 runFind 순서). */
    if(!/^[A-Z][A-J]{3}$/.test(up)) return '';
    return up;
  }
  function repairList(){
    try{ return (window.__repairIndex && window.__repairIndex()) || []; }catch(e){ return []; }
  }
  function modelBy(code){
    var list = repairList(), i;
    for(i = 0; i < list.length; i++){ if(list[i] && list[i].model === code) return list[i]; }
    return null;
  }
  function findModel(q){
    var list = repairList();
    if(!list.length) return null;
    var up = String(q || '').toUpperCase().replace(/\s+/g, '');
    var key = up.replace(/^SM-?/, '').replace(/[^A-Z0-9]/g, '');
    var plain = String(q || '').replace(/\s+/g, '').toLowerCase();
    var pre = null, byName = null, i, x, suf, nm;
    for(i = 0; i < list.length; i++){
      x = list[i];
      suf = String(x.model || '').toUpperCase().replace(/^SM-/, '');
      nm = String(x.name || '').replace(/\s+/g, '').toLowerCase();
      if(suf === key) return x;
      if(!pre && key && suf.indexOf(key) === 0) pre = x;
      if(!byName && plain && nm.indexOf(plain) >= 0) byName = x;
    }
    return pre || byName;
  }
  function openRepair(m){
    goTab('repair');
    setTimeout(function(){
      if(typeof window.__repairJump === 'function'){
        try{ window.__repairJump(m.model); }catch(e){}
      }
    }, 70);
  }
  function openGs(q){
    if(typeof window.__gsOpen === 'function'){
      try{ window.__gsOpen(q || ''); return; }catch(e){}
    }
    var b = byId('gsBtn');
    if(b) b.click();
    if(!q) return;
    setTimeout(function(){
      var el = byId('gsQ');
      if(!el) return;
      el.value = q;
      try{ el.dispatchEvent(new Event('input', { bubbles: true })); }catch(e){}
    }, 120);
  }

  /* ══════════════════ v2235 · 결과 패널(#hudDrop) 그리기 ══════════════════ */
  function wonF(n){
    n = Math.round(Number(n) || 0);
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function quickOf(code, cap){
    try{ return (window.__repairQuick && window.__repairQuick(code, cap || null)) || null; }catch(e){ return null; }
  }
  /* 부품 줄 — 전면 액정(반납/미반납) · 서브 액정 · 후면커버 · 배터리 · 메인보드 · 옥타 단품 */
  function partRows(q){
    var rows = [];
    if(q.screen){
      if(q.screen.two){
        rows.push({ lb:'전면 액정', tag:'반납', amt:q.screen.ret });
        rows.push({ lb:'전면 액정', tag:'미반납', amt:q.screen.keep });
      } else rows.push({ lb:'전면 액정', tag:'', amt:q.screen.ret });
    }
    if(q.sub){
      if(q.sub.two){
        rows.push({ lb:'서브 액정', tag:'반납', amt:q.sub.ret });
        rows.push({ lb:'서브 액정', tag:'미반납', amt:q.sub.keep });
      } else rows.push({ lb:'서브 액정', tag:'', amt:q.sub.ret || q.sub.single || 0 });
    }
    if(q.back > 0) rows.push({ lb:'후면커버', tag:'', amt:q.back });
    if(q.bat > 0) rows.push({ lb:'배터리', tag:'', amt:q.bat });
    if(q.mb > 0) rows.push({ lb:'메인보드', tag:q.cap || '', amt:q.mb });
    if(q.octa > 0) rows.push({ lb:'옥타 단품', tag:'', amt:q.octa });
    return rows.filter(function(r){ return r.amt > 0; });
  }
  /* 삼케플 자기부담금 — 02 예상수리비와 같은 규칙(최소 3만 원, 3만 원 미만은 적용 불가) */
  function cpOf(base, rate){
    if(!(base > 0) || !rate) return null;
    if(base < CP_MIN) return { ok:false, own:0, net:base, note:'3만 원 미만은 삼케플 적용 불가' };
    var own = Math.max(CP_MIN, Math.round(base * rate / 100));
    return { ok:true, own:own, net:base - own, note:(base * rate / 100) < CP_MIN ? '최소 자기부담금 30,000원 적용' : '' };
  }

  function renderRepair(code, cap){
    var q = quickOf(code, cap);
    if(!q) return false;
    var rows = partRows(q);
    if(!rows.length) return false;
    dropKind = 'repair'; dropCode = q.model; dropCap = q.cap || '';
    if(!(dropBase >= 0)) dropBase = 0;
    if(dropBase >= rows.length) dropBase = 0;
    if(dropName){
      dropName.innerHTML = '<b>' + esc(q.model) + '</b> <span class="hd-sub">· ' + esc(q.name) + '</span>';
    }
    var h = '', i, r;
    /* ① 부품별 수리비 */
    h += '<div><div class="hd-h">부품별 수리비<span class="hd-hsub">· 누르면 아래 삼케플 기준</span></div>' +
         '<div class="hd-rows">';
    for(i = 0; i < rows.length; i++){
      r = rows[i];
      h += '<button class="hd-row' + (i === dropBase ? ' on' : '') + '" type="button" data-hi="' + i + '"' +
           ' aria-pressed="' + (i === dropBase ? 'true' : 'false') + '">' +
           '<span class="hd-lb">' + esc(r.lb) + '</span>' +
           (r.tag ? '<span class="hd-tag">' + esc(r.tag) + '</span>' : '') +
           '<b>' + wonF(r.amt) + '원</b></button>';
    }
    h += '</div>';
    if(q.caps && q.caps.length > 1){
      h += '<div class="hd-caps" style="margin-top:4px">';
      for(i = 0; i < q.caps.length; i++){
        h += '<button class="hd-cap' + (q.caps[i] === q.cap ? ' on' : '') + '" type="button" data-hcap="' + esc(q.caps[i]) + '">' + esc(q.caps[i]) + '</button>';
      }
      h += '</div>';
    }
    /* 함께 교체할 때 적용되는 통합 공임(02 예상수리비와 같은 계산 · 읽기용) */
    if(q.cuts && q.cuts.length){
      h += '<div class="hd-cuts"><span class="hd-cuts-lb">함께 교체</span>';
      for(i = 0; i < q.cuts.length && i < 4; i++){
        h += '<span class="hd-cut">' + esc(q.cuts[i].label) + ' <b>' + wonF(q.cuts[i].labor) + '</b></span>';
      }
      h += '</div>';
    }
    h += '</div>';
    /* ② 삼케플 계산 — 고른 부품 금액 기준 */
    var base = rows[dropBase];
    var cp = cpOf(base.amt, dropCp);
    h += '<div><div class="hd-h">삼케플 계산<span class="hd-hsub">· ' +
         esc(base.lb + (base.tag ? ' ' + base.tag : '') + ' ' + wonF(base.amt) + '원') + ' 기준</span></div>' +
         '<div class="hd-cps">';
    for(i = 0; i < CP_RATES.length; i++){
      h += '<button class="hd-cp' + (dropCp === CP_RATES[i] ? ' on' : '') + '" type="button" data-hcp="' + CP_RATES[i] + '"' +
           ' aria-pressed="' + (dropCp === CP_RATES[i] ? 'true' : 'false') + '">' + CP_RATES[i] + '%</button>';
    }
    h += '</div>';
    if(!cp) h += '<div class="hd-out">%를 누르면 자기부담금·할인 적용가가 나옵니다</div>';
    else if(!cp.ok) h += '<div class="hd-out"><span class="hd-note">' + esc(cp.note) + '</span></div>';
    else h += '<div class="hd-out">' +
              '<span class="hd-obox"><span class="hd-ok">자기부담금</span><b>' + wonF(cp.own) + '원</b></span>' +
              '<span class="hd-obox"><span class="hd-ok">할인 적용가</span><b>' + wonF(cp.net) + '원</b></span>' +
              (cp.note ? '<span class="hd-note">' + esc(cp.note) + '</span>' : '') + '</div>';
    h += '</div>';
    /* ③ 복사 · 02 탭 */
    h += '<div class="hd-foot">' +
         '<button class="hd-b hd-main" type="button" data-hd="copy">📋 안내 복사</button>' +
         '<button class="hd-b" type="button" data-hd="tab">02 탭에서 열기</button>' +
         '<span class="hd-more">Esc 로 닫기</span></div>';
    if(dropBody) dropBody.innerHTML = h;
    return true;
  }

  function renderUsim(raw, codeWanted){
    var conv = '', hits = [];
    try{ conv = (window.__usimCode && window.__usimCode.conv) ? window.__usimCode.conv(raw) : ''; }catch(e){ conv = ''; }
    if(!conv) return false;
    try{ hits = (window.__usimCode && window.__usimCode.find) ? window.__usimCode.find(raw) : []; }catch(e){ hits = []; }
    dropKind = 'usim'; dropRaw = String(raw || '');
    var code = String(codeWanted || hits[0] || '');
    if(hits.indexOf(code) < 0) code = hits[0] || '';
    dropCode = code;
    var m = code ? modelBy(code) : null;
    if(dropName){
      dropName.innerHTML = '<b>' + esc(String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '')) + '</b> → ' +
        esc(conv) + ' <span class="hd-sub">· 유심 각인</span>' +
        (hits.length ? '' : ' <span class="hd-sub">· 일치하는 기종 없음</span>');
    }
    var h = '';
    if(!hits.length){
      h += '<div class="hd-out"><span class="hd-note">' + esc(conv) + ' → 일치하는 기종이 없습니다 — 각인을 다시 확인해 주세요</span></div>';
    } else {
      h += '<div class="hd-usim"><span>' + esc(String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '')) + '</span>' +
           '<span class="ar">→</span><b>' + esc(conv) + '</b><span class="ar">·</span>' +
           '<span>' + esc(code) + '</span>' + (m ? '<span class="hd-sub">· ' + esc(m.name) + '</span>' : '') + '</div>';
      if(hits.length > 1){
        h += '<div class="hd-rows">';
        for(var i = 0; i < hits.length && i < 4; i++){
          var mm = modelBy(hits[i]);
          h += '<button class="hd-row' + (hits[i] === code ? ' on' : '') + '" type="button" data-hus="' + esc(hits[i]) + '">' +
               '<span class="hd-lb">' + esc(hits[i]) + '</span>' +
               '<span class="hd-tag">' + esc(mm ? mm.name : '') + '</span></button>';
        }
        h += '</div>';
      }
      h += '<div class="hd-foot"><button class="hd-b hd-main" type="button" data-hd="go">💰 예상수리비 바로 보기</button>' +
           '<span class="hd-more">Esc 로 닫기</span></div>';
    }
    if(dropBody) dropBody.innerHTML = h;
    return true;
  }

  /* 패널 열기 — 런처에 height 를 보내 창을 '아래로만' 늘립니다 */
  function showDrop(kind){
    if(!drop) return false;
    dropKind = kind || dropKind;
    dropH = (dropKind === 'repair') ? H_DROP_REPAIR : H_DROP_USIM;
    dropOn = true;
    document.body.classList.add('hud-open');
    if(drop){ drop.setAttribute('aria-hidden', 'false'); try{ drop.scrollTop = 0; }catch(e){} }
    askLauncher('hud', dropH);
    return true;
  }
  function closeDrop(ask){
    if(!dropOn) return false;
    dropOn = false;
    document.body.classList.remove('hud-open');
    if(drop) drop.setAttribute('aria-hidden', 'true');
    if(ask !== false) askLauncher('hud', H_BAR);   /* Esc → 내 폭·자리의 32px 슬림바로 */
    return true;
  }
  function openRepairDrop(code){
    dropBase = 0; dropCp = 0;
    if(!renderRepair(code, '')) return false;
    showDrop('repair');
    return true;
  }
  function openUsimDrop(raw){
    dropBase = 0; dropCp = 0;
    if(!renderUsim(raw, '')) return false;
    showDrop('usim');
    return true;
  }
  function openDropInTab(){
    var code = dropCode, m = code ? modelBy(code) : null;
    closeDrop(false);
    tempGo(function(){ if(m) openRepair(m); else goTab('repair'); });
  }
  /* [📋 안내 복사] — 지금 패널의 부품별 금액과 삼케플 결과를 그대로 문구로 */
  function copyGuide(){
    var q = quickOf(dropCode, dropCap);
    if(!q) return;
    var rows = partRows(q);
    if(!rows.length) return;
    if(!(dropBase >= 0) || dropBase >= rows.length) dropBase = 0;
    var base = rows[dropBase];
    var lines = ['[똑똑수첩 예상수리비]', q.name + ' (' + q.model + ')'];
    for(var i = 0; i < rows.length; i++){
      var r = rows[i];
      lines.push('· ' + r.lb + (r.tag ? ' ' + r.tag : '') + (r.lb === '메인보드' && q.cap ? ' ' + q.cap : '') +
        ' ' + wonF(r.amt) + '원');
    }
    if(dropCp){
      var cp = cpOf(base.amt, dropCp);
      if(cp && cp.ok){
        lines.push('삼케플 ' + dropCp + '% · ' + base.lb + (base.tag ? ' ' + base.tag : '') +
          ' 자기부담금 ' + wonF(cp.own) + '원 / 할인 적용가 ' + wonF(cp.net) + '원');
        if(cp.note) lines.push('※ ' + cp.note);
      } else lines.push('※ 삼케플 ' + dropCp + '% · ' + (cp ? cp.note : '적용 불가'));
    }
    lines.push('※ 삼성전자서비스 AI CS Bot 공개 단가 · 실제 수리 시 변동 가능');
    var text = lines.join('\n');
    function done(){ toast('안내 문구를 복사했습니다'); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); }catch(e){}
      document.body.removeChild(ta); done();
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, function(){ fallback(); });
    } else fallback();
  }

  if(drop){
    if(btnDropClose) btnDropClose.addEventListener('click', function(e){ e.preventDefault(); closeDrop(); });
    if(dropBody) dropBody.addEventListener('click', function(e){
      var t = e.target;
      var b = (t && t.closest) ? t.closest('button') : null;
      if(!b) return;
      var v;
      v = b.getAttribute('data-hi');
      if(v != null && v !== ''){ dropBase = parseInt(v, 10) || 0; renderRepair(dropCode, dropCap); return; }
      v = b.getAttribute('data-hcap');
      if(v != null && v !== ''){ dropCap = v; renderRepair(dropCode, v); return; }
      v = b.getAttribute('data-hcp');
      if(v != null && v !== ''){ var r = parseInt(v, 10) || 0; dropCp = (dropCp === r) ? 0 : r; renderRepair(dropCode, dropCap); return; }
      v = b.getAttribute('data-hus');
      if(v != null && v !== ''){ renderUsim(dropRaw, v); return; }
      v = b.getAttribute('data-hd');
      if(v === 'copy'){ copyGuide(); return; }
      if(v === 'go'){ if(renderRepair(dropCode, '')) showDrop('repair'); return; }
      if(v === 'tab'){ openDropInTab(); return; }
      if(v === 'close'){ closeDrop(); return; }
    });
  }

  (function initBtns(){
    var i;
    for(i = 0; i < BTNS.length; i++){
      BTNS[i].el = byId(DOM_ID[BTNS[i].id]);
      wireBtn(DOM_ID[BTNS[i].id], GO[BTNS[i].id]);
    }
  })();

  if(btnRestore) btnRestore.addEventListener('click', function(){ exit(); });
  var btnMini = document.getElementById('hbMini');
  if(btnMini) btnMini.addEventListener('click', function(e){ e.preventDefault(); exitToMini(); });

  /* ── 빈 곳 더블클릭 = 원복 ── */
  bar.addEventListener('dblclick', function(e){
    if(!isOn()) return;
    var t = e.target;
    if(t && t.closest && t.closest('button')) return;   /* 단추 위 더블클릭은 그 단추 몫 */
    exit();
  });

  /* ══════════════════ v2234 · 슬림바 커스텀 창 ══════════════════ */
  var modal = document.getElementById('hudCfgModal');
  var listEl = document.getElementById('hcList');
  var holdEl = document.getElementById('hcHold');
  var elBtnN = document.getElementById('hcBtnN');
  var elHoldN = document.getElementById('hcHoldN');
  var elW = document.getElementById('hcW');
  var elWv = document.getElementById('hcWv');
  var elShowDl = document.getElementById('hcShowDl');
  var elShowMemo = document.getElementById('hcShowMemo');
  var elStart = document.getElementById('hcStart');
  /* v2237 — 'PC 위젯 연결' 칸(런처 버전 · 업데이트 확인) */
  var elLv = document.getElementById('hcLv');
  var elLvTx = document.getElementById('hcLvTx');
  var elLvBtn = document.getElementById('hcLvBtn');
  var backToHud = false;

  function cfgOpen(){ return !!(modal && !modal.hidden); }

  function esc(tx){
    return String(tx == null ? '' : tx).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var ARR_UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14.5l6-6 6 6"/></svg>';
  var ARR_DN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>';
  var X_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function renderList(){
    if(!listEl) return;
    var html = '', i, b, n = CFG.btns.length;
    for(i = 0; i < n; i++){
      b = BTN_BY[CFG.btns[i]];
      if(!b) continue;
      html += '<div class="tm-row" data-hb="' + esc(b.id) + '" role="listitem">' +
        '<span class="tm-no">' + (i + 1) + '</span>' +
        '<span class="tm-name"><span>' + esc(b.name) + '</span></span>' +
        '<div class="tm-acts">' +
          '<button class="tm-b" type="button" data-mv="-1" aria-label="' + esc(b.name) + ' 위로"' + (i === 0 ? ' disabled' : '') + '>' + ARR_UP + '</button>' +
          '<button class="tm-b" type="button" data-mv="1" aria-label="' + esc(b.name) + ' 아래로"' + (i === n - 1 ? ' disabled' : '') + '>' + ARR_DN + '</button>' +
          '<button class="tm-b hide" type="button" data-rm="1" aria-label="' + esc(b.name) + ' 빼기">' + X_SVG + '</button>' +
        '</div></div>';
    }
    if(!n) html = '<div class="tm-hold" style="border:0"><span class="empty">바에 올린 단추가 없습니다 — 아래에서 골라 넣으세요.</span></div>';
    listEl.innerHTML = html;
    if(elBtnN) elBtnN.textContent = String(n);
  }
  function renderHold(){
    if(!holdEl) return;
    var html = '', i, b;
    for(i = 0; i < BTNS.length; i++){
      b = BTNS[i];
      if(CFG.btns.indexOf(b.id) >= 0) continue;
      html += '<button class="tm-chip" type="button" data-add="' + esc(b.id) + '">' +
        '<span class="nm">' + esc(b.name) + '</span><span class="add">+ 추가</span></button>';
    }
    if(!html) html = '<span class="empty">모든 단추가 바에 올라가 있습니다.</span>';
    holdEl.innerHTML = html;
    if(elHoldN) elHoldN.textContent = String(BTNS.length - CFG.btns.length);
  }
  function renderWidth(){
    var w = CFG.width;
    if(elW) elW.value = String(w);
    if(elWv) elWv.textContent = w + 'px';
    var pre = modal ? modal.querySelectorAll('.hc-pre') : [];
    for(var i = 0; i < pre.length; i++){
      pre[i].classList.toggle('on', String(pre[i].getAttribute('data-w')) === String(w));
    }
  }
  function renderCfg(){
    if(elShowDl) elShowDl.checked = !!CFG.showDl;
    if(elShowMemo) elShowMemo.checked = !!CFG.showMemo;
    if(elStart) elStart.checked = !!CFG.start;
    renderWidth();
    renderList();
    renderHold();
  }

  /* ── v2237 — 설정 창의 'PC 위젯 연결' 칸 ── */
  function renderLauncher(L){
    L = L || LAUNCH;
    if(!elLvTx) return;
    if(!L.checked){
      if(elLv) elLv.textContent = '확인 중';
      elLvTx.textContent = '런처 연결을 확인하는 중…';
      return;
    }
    if(!L.ok){
      if(elLv) elLv.textContent = '미연결';
      elLvTx.textContent = 'PC 위젯(똑똑수첩.bat)이 꺼져 있습니다 — 지금 창은 Edge 앱·브라우저라 창 최소화/숨기기는 안 됩니다';
      return;
    }
    if(L.ver && L.ver < LVER_MIN){
      if(elLv) elLv.textContent = 'v' + L.ver + ' 구버전';
      elLvTx.textContent = '위젯 런처 v' + L.ver + ' (구버전) — [런처 업데이트 확인]을 누르면 새 판으로 갈아탑니다';
      return;
    }
    if(elLv) elLv.textContent = 'v' + L.ver + ' 연결';
    elLvTx.textContent = '런처 v' + L.ver + ' 연결됨 · 창 최소화·숨기기 사용 가능' +
      (L.rgn ? ' · 타이틀바 잘라내기 적용' : '');
  }

  /* [🔄 런처 업데이트 확인] — 새 판이 있으면 위젯이 스스로 갈아탑니다 */
  function refreshLauncher(){
    if(!elLvBtn) return;
    if(elLvBtn.disabled) return;
    elLvBtn.disabled = true;
    elLvBtn.textContent = '확인 중…';
    function done(){
      elLvBtn.disabled = false;
      elLvBtn.textContent = '🔄 런처 업데이트 확인';
    }
    probeLauncher().then(function(L){
      renderLauncher(L);
      if(!L.ok){
        toast('PC 위젯(똑똑수첩.bat)이 켜져 있어야 런처를 업데이트할 수 있습니다', 3400);
        done();
        return;
      }
      var before = L.ver;
      postUpdateCheck().then(function(j){
        if(!j || !j.ok){
          toast('업데이트 확인을 보내지 못했습니다 — 트레이 아이콘 우클릭 → [업데이트 확인]', 3600);
          done();
          return;
        }
        /* 새 판이 있으면 위젯이 곷 새 런처로 다시 뜨며 창을 이어받습니다 — 최대 8초 지켜봅니다 */
        var tries = 0;
        (function step(){
          tries++;
          probeLauncher().then(function(L2){
            if(L2.ok && L2.ver > before){
              renderLauncher(L2);
              toast('새 런처 v' + L2.ver + ' 로 갈아탔습니다', 3200);
              done();
              return;
            }
            if(tries < 8){ setTimeout(step, 1000); return; }
            if(L.ver >= LVER_MIN) toast('이미 최신 런처(v' + L.ver + ')입니다', 2600);
            else if(j.checking) toast('새 판을 받는 중입니다 — 잠시 뒤 다시 확인해 주세요', 3400);
            else toast('새 판을 아직 찾지 못했습니다 — 트레이 아이콘 우클릭 → [업데이트 확인]', 3600);
            done();
          });
        })();
      });
    });
  }

  function openCfg(back){
    if(!modal) return;
    backToHud = !!back;
    CFG = readCfg();
    if(CFG.userW) userW = CFG.userW;
    applyCfg();
    renderCfg();
    renderLauncher(LAUNCH);
    modal.hidden = false;
    var first = modal.querySelector('#hcClose');
    if(first){ try{ first.focus({ preventScroll: true }); }catch(e){} }
    /* v2237 — 설정을 열 때마다 런처 연결·버전을 새로 확인합니다(현장 진단) */
    probeLauncher().then(function(L){ renderLauncher(L); });
  }
  function closeCfg(){
    if(!modal || modal.hidden) return;
    modal.hidden = true;
    var back = backToHud;
    backToHud = false;
    if(back && !on){ tempOn = false; document.body.classList.remove('hud-temp'); enter(); }
  }
  /* [⚙] — 바에서 열면 먼저 창을 펼치고(잠깐) 설정 창. 닫으면 다시 이 바 자리로. */
  function openCfgFromBar(){
    if(cfgOpen()) return;
    if(on) tempGo(function(){ openCfg(true); });
    else openCfg(false);
  }
  function setCfg(patch){
    if(patch.showDl !== undefined) CFG.showDl = !!patch.showDl;
    if(patch.showMemo !== undefined) CFG.showMemo = !!patch.showMemo;
    if(patch.start !== undefined) CFG.start = !!patch.start;
    if(patch.width !== undefined){
      var w = num(patch.width, W_MIN, W_MAX);
      if(isFinite(w)){
        CFG.width = w;
        CFG.userW = w;        /* v2237 — 설정에서 고른 폭이 곷 '내 폭'입니다 */
        userW = w;
      }
    }
    saveCfg();
    applyCfg();
    if(cfgOpen()) renderCfg();
    paint();
    return CFG;
  }
  function moveBtn(id, dir){
    var i = CFG.btns.indexOf(id);
    if(i < 0) return;
    var j = i + dir;
    if(j < 0 || j >= CFG.btns.length) return;
    CFG.btns.splice(i, 1);
    CFG.btns.splice(j, 0, id);
    saveCfg(); applyCfg(); renderCfg();
  }
  function addBtn(id){
    if(!BTN_BY[id] || CFG.btns.indexOf(id) >= 0) return;
    CFG.btns.push(id);
    saveCfg(); applyCfg(); renderCfg();
  }
  function rmBtn(id){
    var i = CFG.btns.indexOf(id);
    if(i < 0) return;
    CFG.btns.splice(i, 1);
    saveCfg(); applyCfg(); renderCfg();
  }

  var elGear = document.getElementById('hbCfg');
  if(elGear) elGear.addEventListener('click', function(e){ e.preventDefault(); openCfgFromBar(); });

  if(modal){
    if(listEl) listEl.addEventListener('click', function(e){
      var t = e.target;
      var row = t && t.closest ? t.closest('.tm-row') : null;
      if(!row) return;
      var id = row.getAttribute('data-hb') || '';
      var b = t.closest('button');
      if(!b) return;
      if(b.hasAttribute('data-rm')) rmBtn(id);
      else if(b.getAttribute('data-mv')) moveBtn(id, parseInt(b.getAttribute('data-mv'), 10) || 0);
    });
    if(holdEl) holdEl.addEventListener('click', function(e){
      var t = e.target;
      var chip = t && t.closest ? t.closest('.tm-chip') : null;
      if(!chip) return;
      addBtn(chip.getAttribute('data-add') || '');
    });
    if(elShowDl) elShowDl.addEventListener('change', function(){ setCfg({ showDl: elShowDl.checked }); });
    if(elShowMemo) elShowMemo.addEventListener('change', function(){ setCfg({ showMemo: elShowMemo.checked }); });
    if(elStart) elStart.addEventListener('change', function(){ setCfg({ start: elStart.checked }); });
    if(elW) elW.addEventListener('input', function(){ setCfg({ width: elW.value }); renderWidth(); });
    var pres = modal.querySelectorAll('.hc-pre');
    for(var pi = 0; pi < pres.length; pi++){
      pres[pi].addEventListener('click', function(e){
        e.preventDefault();
        setCfg({ width: this.getAttribute('data-w') });
        renderWidth();
      });
    }
    var bClose = document.getElementById('hcClose');
    var bDone = document.getElementById('hcDone');
    var bReset = document.getElementById('hcReset');
    if(bClose) bClose.addEventListener('click', closeCfg);
    if(bDone) bDone.addEventListener('click', closeCfg);
    if(elLvBtn) elLvBtn.addEventListener('click', function(e){ e.preventDefault(); refreshLauncher(); });
    if(bReset) bReset.addEventListener('click', function(){
      CFG = normCfg(DEF);
      userW = 0;
      saveCfg(); applyCfg(); renderCfg(); paint();
      toast('슬림바를 기본값으로 되돌렸습니다');
    });
    modal.addEventListener('click', function(e){ if(e.target === modal) closeCfg(); });
  }

  function toast(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    try{
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(window.__hudToastT);
      window.__hudToastT = setTimeout(function(){ t.classList.remove('show'); }, 2000);
    }catch(e){}
  }

  /* 모달이 떠 있는지 — Esc 는 모달을 먼저 닫고, 그다음에 바 복귀 */
  function isVisual(el){
    if(!el || el.hidden) return false;
    try{
      var cs = window.getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    }catch(e){ return false; }
  }
  function anyOverlayOpen(){
    /* 떠 있는 창(모달)만 — #tmrPanel 같은 화면 안 카드는 늘 켜져 있으므로 넣지 않습니다. */
    var ids = ['qvPanel', 'gsModal', 'hudCfgModal', 'tabModal', 'aboutModal', 'wifiModal', 'moreMenu'];
    for(var i = 0; i < ids.length; i++){ if(isVisual(document.getElementById(ids[i]))) return true; }
    return false;
  }

  /* ── Esc ──
     · 설정 창이 열려 있으면 설정만 닫기.
     · 바에서는 Esc = 영구 원복(예전 그대로).
     · 바로가기·검색으로 '잠깐 펼친' 상태면 모달을 먼저 닫고, 모달이 없으면 이 바 자리로 복귀.
     · window 의 캡처 단계에 둡니다. 화면 잠금(invite-gate)처럼 다른 코드가
       window 캡처에서 stopPropagation 으로 키를 막아도 같은 노드의 이 감시는 그대로 돕니다. */
  window.addEventListener('keydown', function(e){
    if(e.key !== 'Escape' && e.key !== 'Esc') return;
    if(cfgOpen()){
      e.preventDefault();
      e.stopPropagation();
      closeCfg();
      return;
    }
    /* v2235 — 결과 패널이 열려 있으면 Esc 는 '패널만' 닫고 32px 슬림바로 되돌립니다 */
    if(dropOn){
      e.preventDefault();
      e.stopPropagation();
      closeDrop();
      return;
    }
    if(isOn()){
      e.preventDefault();
      e.stopPropagation();
      exit();
      return;
    }
    if(tempOn){
      if(anyOverlayOpen()) return;    /* 열린 창은 자기 Esc 로 먼저 닫힙니다 */
      e.preventDefault();
      e.stopPropagation();
      backToBar();
    }
  }, true);

  toggle.addEventListener('click', function(e){
    e.preventDefault();
    if(on || tempOn) exit(); else enter();
  });

  /* 머리의 [← 슬림바] — 잠깐 펼친 상태에서만 보입니다 */
  var backBtn = document.getElementById('hudBackBtn');
  if(backBtn) backBtn.addEventListener('click', function(e){ e.preventDefault(); backToBar(); });

  /* ══════════ 인라인 바로 찾기 — Enter 로 실행 (v2235: 바는 그대로, 아래 패널만 펼침) ══════════ */
  var findForm = document.getElementById('hbFind');
  var findIn = document.getElementById('hudSearchInput');
  function runFind(){
    var q = findIn ? String(findIn.value || '').trim() : '';
    if(!q) return;
    if(findIn) findIn.value = '';
    /* ① 유심 각인 네 글자(FGCA · SIJH) → 패널에 변환 결과 */
    var code = usimCodeOf(q);
    if(code){ if(openUsimDrop(q)) return; }
    /* ② 모델명·기종 → 패널에 부품별 수리비(단가표를 아직 못 읽었으면 잠깐 기다림) */
    var tries = 0;
    (function step(){
      var m = findModel(q);
      if(m){ if(openRepairDrop(m.model)) return; }
      if(!repairList().length && tries++ < 10){ setTimeout(step, 200); return; }
      /* ③ 그 밖의 말 → 예전처럼 통합검색(창을 잠깐 펼침) */
      closeDrop(false);
      tempGo(function(){ openGs(q); });
    })();
  }
  if(findForm) findForm.addEventListener('submit', function(e){ e.preventDefault(); runFind(); });
  if(findIn) findIn.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){
      e.preventDefault();
      if(autoT){ clearTimeout(autoT); autoT = 0; }   /* v2236 — 기다리던 자동 찾기를 접고 바로 */
      autoLast = '';
      runFind();
    }
  });

  /* ══════════ v2236 — 타이핑만 해도 (Enter 없이) 아래 결과 패널이 따라 열립니다 ══════════
     · 250ms 동안 글이 멈추면(#hudSearchInput 의 input) 그 값을 봅니다. 한글 IME 조합 중에는 기다립니다.
     · 기종으로 '확실히' 잡힐 때(정확한 모델·이름이 그 글자로 끝남·유일한 앞자리)만 펼칩니다 —
       s9 · s92 처럼 여러 기종에 걸리는 중간 글자로 엉뚱한 기종을 띄우지 않습니다.
     · 자동으로 펼칠 때는 입력값을 지우지 않습니다(방금 친 모델명이 그대로 보임).
     · 다 지우면(백스페이스) 패널도 접혀 32px 한 줄 바로 돌아갑니다. */
  var autoT = 0, autoLast = '', autoTry = 0, comping = false;

  /* 기종으로 확실히 잡히는 것만 — runFind 의 findModel(느슨함)과 달리 '대표 기종'을 고릅니다 */
  function autoMatch(q){
    var list = repairList();
    if(!list.length) return null;
    var raw = String(q || '').trim();
    if(raw.length < 2) return null;
    var up = raw.toUpperCase().replace(/\s+/g, '');
    var key = up.replace(/^SM-?/, '').replace(/[^A-Z0-9]/g, '');
    var plain = raw.replace(/\s+/g, '').toLowerCase();
    var i, x, suf, nm, pre = [], ends = null, same = null;
    for(i = 0; i < list.length; i++){
      x = list[i];
      suf = String(x.model || '').toUpperCase().replace(/^SM-/, '');
      nm = String(x.name || '').replace(/\s+/g, '').toLowerCase();
      if(key && suf === key) return x;                     /* s928 · SM-S928N — 정확히 */
      if(nm && plain && nm === plain) same = same || x;    /* 이름 그대로 */
      /* '갤럭시 S24' 처럼 이름이 그 글자로 끝나면 대표 기종(플립6 → 갤럭시 Z 플립6) */
      if(nm && plain.length >= 2 && nm.slice(-plain.length) === plain) ends = ends || x;
      if(key.length >= 3 && suf.indexOf(key) === 0) pre.push(x);
    }
    if(same) return same;
    if(ends) return ends;
    if(pre.length === 1) return pre[0];                    /* 앞자리가 하나뿐이면 그 기종 */
    if(key.length >= 5 && pre.length) return pre[0];       /* 넉넉히 쳤으면 대표 */
    return null;
  }

  function autoRun(){
    autoT = 0;
    if(!findIn || !isOn()) return;
    var q = String(findIn.value || '').trim();
    if(!q){
      autoLast = '';
      if(dropOn) closeDrop();          /* 다 지우면 32px 한 줄 바로 */
      return;
    }
    if(q === autoLast) return;         /* 같은 글자로 다시 그리지 않음(깜빡임 방지) */
    /* 단가표를 아직 못 읽었으면 잠깐 기다렸다가 다시(앱을 켜자마자 바로 친 경우) */
    if(!repairList().length && autoTry < 8){ autoTry++; autoT = setTimeout(autoRun, 200); return; }
    var code = usimCodeOf(q);
    if(code && openUsimDrop(q)){ autoLast = q; return; }
    var m = autoMatch(q);
    if(m && openRepairDrop(m.model)){ autoLast = q; return; }
    /* 아직 기종·각인으로 안 잡히면: 열려 있던 패널은 접고, 넣던 글자는 그대로 둡니다 */
    autoLast = '';
    if(dropOn) closeDrop();
  }
  function scheduleAuto(){
    if(autoT){ clearTimeout(autoT); autoT = 0; }
    autoT = setTimeout(autoRun, 250);
  }
  if(findIn){
    findIn.addEventListener('compositionstart', function(){
      comping = true;
      if(autoT){ clearTimeout(autoT); autoT = 0; }
    });
    findIn.addEventListener('compositionend', function(){
      comping = false;
      autoTry = 0;
      scheduleAuto();
    });
    findIn.addEventListener('input', function(e){
      if(comping || (e && e.isComposing)) return;
      autoTry = 0;
      scheduleAuto();
    });
  }

  /* ══════════ v2237 — 런처가 살아 있는지·버전이 얼마인지 먼저 묻습니다 ══════════
     · GET /win/state 는 런처 v88 부터 있는 길이고, 응답의 ver 가 지금 돌고 있는 런처 버전입니다.
     · 이걸 보면 '브릿지가 없다(위젯·Edge 앱이 아니라 브라우저)' 와 '런처가 구버전'을 가릘 수 있습니다. */
  function probeLauncher(){
    return new Promise(function(resolve){
      if(!window.fetch){ LAUNCH = { checked: true, ok: false, ver: 0, at: Date.now() }; resolve(LAUNCH); return; }
      var ctrl = null;
      try{ if(window.AbortController) ctrl = new AbortController(); }catch(e){ ctrl = null; }
      var t = ctrl ? setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 1400) : null;
      var hdr = window.bridgeHeaders ? window.bridgeHeaders({}) : {};
      var opt = { method: 'GET', headers: hdr, cache: 'no-store' };
      if(ctrl) opt.signal = ctrl.signal;
      fetch(STATE_URL, opt)
        .then(function(res){ if(t) clearTimeout(t); return (res && res.ok) ? res.json() : null; })
        .then(function(j){
          if(j && j.ok){
            LAUNCH = { checked: true, ok: true, ver: parseInt(j.ver, 10) || 0, at: Date.now(),
                       mode: String(j.mode || ''), rgn: !!j.hudRgn, w32: !!j.w32 };
          } else {
            LAUNCH = { checked: true, ok: false, ver: 0, at: Date.now() };
          }
          resolve(LAUNCH);
        })
        .catch(function(){ if(t) clearTimeout(t); LAUNCH = { checked: true, ok: false, ver: 0, at: Date.now() }; resolve(LAUNCH); });
    });
  }

  /* [🔄 런처 업데이트 확인] — 새 런처가 있으면 위젯이 스스로 갈아탑니다(화면은 그대로).
     · v107+ : POST /win/update
     · v98~v106 : GET /update-check  (같습니다 — 옛 런처도 이 길은 있습니다) */
  function postUpdateCheck(){
    if(!window.fetch) return Promise.resolve(null);
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' }) : { 'Content-Type': 'application/json' };
    function once(url, opt){
      return fetch(url, opt).then(function(res){
        if(res && res.status === 404) return 'fallback';
        if(!res || !res.ok) return null;
        return res.json();
      }).catch(function(){ return null; });
    }
    return once(UPD_URL, { method: 'POST', headers: hdr, body: '{}' }).then(function(j){
      if(j === 'fallback') return once('http://127.0.0.1:47391' + '/update-check', { method: 'GET', headers: window.bridgeHeaders ? window.bridgeHeaders({}) : {} });
      return j;
    });
  }

  /* [—]·[✕] 가 실패한 이유를 가려 안내 — 거짓 '위젯에서만 됩니다' 를 없앱니다 */
  function winFail(kind, why){
    probeLauncher().then(function(L){
      if(!L.ok){
        toast('PC 위젯(똑똑수첩.bat) 창에서만 됩니다 — 지금 창은 Edge 앱/브라우저로 열려 있습니다', 3600);
        return;
      }
      if(L.ver && L.ver < LVER_MIN){
        toast('위젯 런처가 구버전(v' + L.ver + ')입니다 — [⚙] → [🔄 런처 업데이트 확인]을 눌러 주세요', 4400);
        return;
      }
      var what = (kind === 'hide') ? '숨기기' : '최소화';
      if(why === 'no-win32') toast('이 PC 는 보안 정책으로 창 제어가 막혀 ' + what + '를 할 수 없습니다', 3400);
      else if(why === 'no-window') toast('위젯이 창을 다시 찾는 중입니다 — 잠시 뒤 다시 눌러 주소', 3000);
      else toast('위젯이 ' + what + ' 요청을 받지 못했습니다 — 잠시 뒤 다시 눌러 주세요', 3000);
    });
  }

  /* ══════════ v2235 — 바 끝 [— 최소화] · [✕ 숨기기] (PC 위젯 런처 v105 전용) ══════════ */
  function winPost(path, kind){
    if(!window.fetch){ winFail(kind); return; }
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                   : { 'Content-Type': 'application/json' };
    try{
      fetch('http://127.0.0.1:47391' + path, { method: 'POST', headers: hdr, body: '{}' })
        .then(function(res){ return (res && res.ok) ? res.json() : null; })
        .then(function(j){
          if(j && j.ok){ if(j.ver) LAUNCH.ver = parseInt(j.ver, 10) || LAUNCH.ver; return; }
          winFail(kind, (j && j.why) ? String(j.why) : '');
        })
        .catch(function(){ winFail(kind); });
    }catch(e){ winFail(kind); }
  }
  var btnMin = document.getElementById('hbMin');
  var btnMax = document.getElementById('hbMax');
  var btnHide = document.getElementById('hbHide');
  /* [—] 창 내리기 — 아이콘을 더블클릭하면 다시 열립니다 */
  if(btnMin) btnMin.addEventListener('click', function(e){
    e.preventDefault();
    winPost('/win/min', 'min');
  });
  /* [□] 큰 창으로 — 슬림바·결과 패널을 닫고 전체 화면(860×760)으로 (v2236) */
  if(btnMax) btnMax.addEventListener('click', function(e){
    e.preventDefault();
    exitToFull();
  });
  /* [✕] 창 숟기기 — 바탕화면 아이콘을 더블클릭하면 그대로 돌아웁니다 */
  if(btnHide) btnHide.addEventListener('click', function(e){
    e.preventDefault();
    winPost('/win/hide', 'hide');
  });

  /* ══════════ 타이틀바 없는 슬림바 창 옮기기 — POST /win/move {dx,dy} ══════════ */
  var MOVE_URL = 'http://127.0.0.1:47391/win/move';
  var drag = null, moveTimer = 0, pendX = 0, pendY = 0;
  function moveBy(dx, dy){
    if(!window.fetch) return;
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                   : { 'Content-Type': 'application/json' };
    try{
      fetch(MOVE_URL, { method: 'POST', headers: hdr, body: JSON.stringify({ dx: dx, dy: dy }) })
        .catch(function(){});
    }catch(e){}
  }
  function flushMove(){
    moveTimer = 0;
    if(!pendX && !pendY) return;
    var dx = pendX, dy = pendY;
    pendX = 0; pendY = 0;
    moveBy(dx, dy);
  }
  function endDrag(){
    if(!drag) return;
    drag = null;
    bar.classList.remove('hb-drag');
    if(moveTimer){ clearTimeout(moveTimer); moveTimer = 0; }
    flushMove();
  }
  bar.addEventListener('pointerdown', function(e){
    if(!isOn()) return;
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    var t = e.target;
    if(t && t.closest && (t.closest('button') || t.closest('input'))) return;
    drag = { x: e.screenX, y: e.screenY };
    bar.classList.add('hb-drag');
    try{ bar.setPointerCapture(e.pointerId); }catch(err){}
  });
  bar.addEventListener('pointermove', function(e){
    if(!drag) return;
    var dx = e.screenX - drag.x, dy = e.screenY - drag.y;
    drag.x = e.screenX; drag.y = e.screenY;
    if(!dx && !dy) return;
    pendX += dx; pendY += dy;
    if(!moveTimer) moveTimer = setTimeout(flushMove, 33);
  });
  bar.addEventListener('pointerup', endDrag);
  bar.addEventListener('pointercancel', endDrag);


  /* 창 폭이 바뀌면 이름표 접기/펴기를 다시 계산(켜 둔 바는 그대로) */
  window.addEventListener('resize', function(){
    clearTimeout(rzT);
    rzT = setTimeout(function(){ if(on){ measureWidth(); layout(); } }, 150);
  });

  /* 메모·발송 마감이 다른 창에서 바뀌면 바의 숫자도 같이 */
  window.addEventListener('storage', function(e){
    if(!on) return;
    if(!e || !e.key || e.key === MEMO_KEY || e.key === DL_KEY || e.key === CFG_KEY){
      if(e && e.key === CFG_KEY){ CFG = readCfg(); if(CFG.userW) userW = CFG.userW; }
      applyCfg();
      paint();
    }
  });

  /* 설정에서 '처음부터 슬림바로 시작' 을 켜 두었으면 앱이 뜬 뒤 바로 한 줄 바 */
  applyCfg();
  paint();
  if(CFG.start){
    setTimeout(function(){ if(!on) enter(); }, 900);
  }

  /* 확인·검증용 (Playwright) · 다른 화면에서 부를 수 있게 */
  window.__hudBar = {
    state: function(){
      return {
        on: isOn(), prev: prevMode, temp: tempOn, w: Math.round(bar.getBoundingClientRect().width),
        h: Math.round(bar.getBoundingClientRect().height),
        drop: dropOn, dropKind: dropKind, dropCode: dropCode, dropH: dropH,
        cfg: { showDl: CFG.showDl, showMemo: CFG.showMemo, btns: CFG.btns.slice(),
               width: CFG.width, userW: hudWidth(), start: CFG.start },
        shown: (function(){
          var out = [], i, b;
          for(i = 0; i < BTNS.length; i++){ b = BTNS[i].el; if(b && !b.hidden && b.offsetWidth > 0) out.push(BTNS[i].id); }
          return out;
        })()
      };
    },
    cfg: function(){ return JSON.parse(JSON.stringify(CFG)); },
    setCfg: setCfg,
    openCfg: openCfgFromBar,
    closeCfg: closeCfg,
    apply: applyCfg,
    find: runFind,
    auto: autoRun,
    back: backToBar,
    mini: exitToMini,
    full: exitToFull,
    enter: enter,
    exit: exit,
    paint: paint,
    /* v2235 — 결과 패널(자동 점검용) */
    dropOpen: function(code){ return openRepairDrop(code); },
    dropUsim: function(raw){ return openUsimDrop(raw); },
    dropClose: closeDrop,
    dropState: function(){
      return { on: dropOn, kind: dropKind, code: dropCode, cap: dropCap, base: dropBase, cp: dropCp, h: dropH };
    },
    /* v2237 — 런처 진단(Playwright·현장 확인용) */
    launcher: function(L){ if(L) renderLauncher(L); return LAUNCH; },
    probe: probeLauncher,
    refresh: refreshLauncher,
    userW: function(){ return hudWidth(); }
  };
})();
