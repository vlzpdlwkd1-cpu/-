/* ══════════════════ v2234 · 초슬림 한 줄 HUD 바 + 슬림바 커스텀 ══════════════════
   머리의 [▬ 슬림바] 로 켭니다. 켜지면 body.hud-on 이 붙고, .shell 안의 화면(머리·탭·본문)은
   잠시 숨긴 채 한 줄 바(#hudBar)만 남습니다 — eZone 메뉴를 가리지 않는 높이(36px)입니다.

   · PC 위젯(런처 v118)에서는 위젯 창 자체도 '안쪽 화면'이 설정한 폭(520~1600, 기본 1100)×32 이 되게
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
     ③ 가로 폭: 520~1600px (기본 1100) — 웹 바와 PC 위젯 창 폭에 함께 반영(바 오른쪽 끝을 끌어도 됩니다)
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
   ── v2241 · 런처 v111 — 끌기는 네이티브로 · [📌] 항상 위 · 폭 960/1150 · 인라인 퀵뷰·검색·메모
     ① 승규 님 12-17 영상: 슬림바를 끌면 덜덜 떨렸습니다 — pointermove 마다 POST /win/move 를
        보내 HTTP 왕복을 기다렸기 때문입니다. 이제 바 빈 곳을 누르면 POST /win/drag-start 를
        **딱 한 번** 보내고, 그 뒤 이동은 런처(v111)가 15ms 타이머로 커서를 따라갑니다(왕복 0ms).
        · 런처가 없거나 옛 판이면(응답 ok:false·404) 예전 /win/move 방식으로 저절로 돌아갑니다.
     ② [📌 항상 위 고정] — 기본 켜짐. eZone 을 클릭해도 바가 뒤로 숨지 않습니다(POST /win/topmost).
        선택은 이 기기 localStorage(sangrokHudConfig.top)에 남고, 바에 들어갈 때마다 런처에 알려 줍니다.
     ③ 기본 가로 폭 820 → 960, 설정 슬라이더 상한 900 → 1150(런처 v111 과 같은 값).
        저장값이 '옛 기본값(700·820) 그대로'인 기기만 한 번 960 으로 올립니다(wv=3).
     ④ [⚡ 퀵뷰] · [🔍 검색] · [📝 메모] 도 큰 창·미니창으로 튕기지 않고 바 아래 #hudDrop 안에서
        바로 씁니다(높이 460). Esc 또는 [✕]면 언제나 내 폭·자리의 32px 한 줄 바로 돌아옵니다.
        · 퀵뷰: 기종 검색 → 액정/후면/배터리/메인보드 · 삼케플 · 안내 복사
        · 검색: 통합검색 입력 + 결과 목록(누르면 그 화면을 큰 창에서 엽니다)
        · 메모: 빠른 작성·저장 + 최근 메모 목록(누르면 00 메모장에서 엽니다)
     ⑤ 바의 모든 단추에 정확한 한글 title(OS 툴팁) — 32px 창 영역 밖에도 뜨고 잘리지 않습니다.
     ⑥ 맨 왼쪽 📒 똑똑수첩 배지의 왼쪽 여백 교정 · 바 위 흰 여백 0px · 파스텔 톤(불투명) 배경.
   ── v2243 · 런처 v113 — 껐다 켜기 렉 제거 · [새로고침]이면 런처까지 함께
     ① 승규 님 12-17: "초슬림 한줄바 누르고끄고 왓다갓다하면 렉걸려".
        · 원인: 켤 때마다 런처에 세 갈래 요청(확인 → 창 모드 → 항상 위)을 따로 보냈고,
          빠르게 껐다 켜면 지난 되맞춤 타이머와 늦게 온 응답이 창을 다시 건드렸습니다.
        · 이제 hudGen 세대 카운터를 두어 enter()·leaveBar() 마다 지난 요청(AbortController)·
          되맞춤(refitHudHeight)·이어 열기(leaveBar 타이머)를 즉시 취소합니다 — 마지막 것만 삽니다.
        · 런처 확인 결과는 세션 동안 기억(정상 v110+ 10분 · 구버전 8초 · 미연결 20초)해서
          두 번째 켜기부터는 묻지 않고 바로 전환합니다.
        · [📌] 항상 위는 따로 POST 하지 않고 창 모드 본문(topMost)에 함께 싣습니다 — 요청 1회.
        · 런처(v113)도 이미 바 안일 때 제목표시줄·창 영역·항상 위를 다시 걸지 않고, 맞춰 보느라
          쉬던 대기(150·140·70ms)를 25·20ms 로 줄였습니다(브릿지가 UI 스레드에서 돌기 때문).
     ② [새로고침 · 최신 버전 반영]한 번이면 런처도 함께 올라갑니다(승규 님: "껍데기만 되는 게 아니라").
        · launcher-version.json 과 지금 런처 판을 비교해 뒤처져 있으면 POST /win/update.
        · 화면을 열 때 한 번(boot) + [새로고침] 때, 세션 1회 · 10분 쿨다운(sessionStorage).
     ③ 호환용 .bat 자동 업데이트는 런처 쪽에서 그 형식(compat URL)으로 교체합니다(mini.ps1 v113).
   ── v2244 · 슬림바 검색창의 '일반 검색어'도 바 아래 패널에서 (큰 창으로 안 감)
     ① 승규 님 12-17: 검색창에 모델명(s928)·유심각인(FGCA) 말고 케어플러스·주차·방수·응대 멘트
        같은 낱말을 넣고 Enter 를 치면 바가 사라지고 큰 창(통합검색)이 펼쳐졌습니다.
        · 이제 [🔍 검색] 단추와 같은 인라인 패널(kind=search · 높이 460)이 바로 아래에 열리고,
          넣은 낱말로 결과를 그 자리에서 보여 줍니다(바·창 폭·자리는 그대로, 아래로만 늘어남).
        · Esc(또는 패널 [✕]) → 내가 맞춰 둔 폭·자리의 32px 한 줄 바로 돌아옵니다.
     ② 패널이 열린 채로 바의 찾기 칸에 이어 치는 글자도 그 패널 안에서 다시 찾습니다
        (예전엔 패널이 접혔다가 Enter 를 눌러야 다시 열렸습니다).
     ③ Esc 로 패널을 닫으면 커서가 바의 찾기 칸으로 돌아옵니다 — 사라진 입력칸이 커서를
        쥐고 있어 글자가 어디에도 안 들어가던 문제를 막았습니다.
     ④ 모델명·유심각인은 그대로(수리비 420 · 각인 220)입니다.
   ── v2247 · 부팅 슬림바 타이밍(런처 대기) · [⚙] 설정창 안전 가드
     ① 승규 님 12-18 아침 실기 사진: '처음부터 슬림바로 시작'을 켜고 위젯을 열었더니 런처(47391)가
        아직 뜨기 전에 0.9초 만에 enter() 가 돌아, 웹만 한 줄 바로 줄고 창은 380×600 그대로인
        하얀 빈 사각형이 됐습니다.
        · 이제 CFG.start 가 켜져 있으면 런처가 응답(GET /win/state ok)할 때까지 600ms 간격으로
          최대 10초(약 16회) 기다립니다.
        · 응답한 런처가 v110 미만이면 화면을 줄이지 않고 구버전 안내 + autoLauncherUpdate('boot').
        · 10초 동안 응답이 없는 폰·브라우저에서만 브라우저 전용 슬림바(doEnter)로 들어갑니다.
     ② 수동 [▬ 슬림바] 클릭 때 캐시가 '미연결(!ok)'이면 한 번 더 probeLauncher(true) 로 확인해
        방금 뜬 런처를 놓치지 않습니다(정상 v110+ 캐시 10분은 그대로).
     ③ [⚙] 설정: 창 복원(leaveBar)이 끝난 뒤에만 설정 창을 열고, 창이 아직 32px(innerHeight<360)로
        안 커졌거나 옛 런처면 슬림바 모드를 강제 해제(body.classList.remove('hud-on') · on=false)한
        뒤 설정 창을 무조건 엽니다.
   ── v2252 · 런처 v118 — 한 줄 바만 남기기(calib) · 폭 1100/1600 · 오른쪽 끝 끌어 넓히기
     ① 승규 님 12-18 사진: 슬림바를 켜면 Edge 자체 타이틀바(『똑똑수첩 — □ ✕』)만 한 줄 남고
        우리 검색창·단추 줄은 안 보였습니다. 보더리스(WS_POPUP) 뒤에도 Edge 는 클라이언트 맨 위
        34~38 CSS px 에 자기 타이틀바를 직접 그리는데, v117 런처는 그 두께를 못 재고 7px(테두리)로
        창을 32+7 로 짧게 잡았기 때문입니다.
        · 이제 바에 들어간 '뒤'(창이 바뀐 뒤) 한 번 더 POST /win/mode {calib:1} 을 보냅니다 —
          런처는 그 요청에 실린 window.outerHeight − window.innerHeight(0~48 CSS px)를 Edge 타이틀바
          두께로 채택하고, 창 높이를 '웹 높이 + 그 두께'로 다시 잡고 위를 딱 그만큼만 잘라냅니다.
          → 화면에는 오직 #hudBar 한 줄만 남습니다(2줄 금지).
     ② 기본 가로 폭 960 → 1100, 상한 1150 → 1600(screen.availWidth − 40 범위).
        · 저장값이 1050 미만이면 한 번 1100 으로 올립니다(wMigrated1100) — 예전에 585 로 맞춰 둔
          기기도 넓은 바를 바로 봅니다. 그 뒤에 일부러 1050 미만으로 줄이면 그 선택을 존중합니다.
     ③ 바 맨 오른쪽에 폭 조절 손잡이([⋮⋮] cursor:ew-resize) — 잡고 오른쪽으로 끌면 창이 그 자리에서
        넓어집니다(POST /win/resize {width, height, dpr, final} · 끄는 동안 40ms 간격).
        · 끄는 내내 창 왼쪽·위는 그대로라 바가 흔들리지 않고, 손을 떼면 그 폭이 '내 폭'으로 저장됩니다.
     ④ 극효율 정렬 — 검색창은 남는 가로 공간을 flex:1 로 다 채우고(최소 240px), 32px 한 줄에서
        단추·여백·높이를 같은 기준(22px 칩 · 8px 둥근모서리)으로 맞췄습니다. 단 1줄(nowrap) 고정.
     ⑤ 결과 패널을 Esc 로 닫으면 언제나 바의 찾기 칸에 커서가 남습니다 — 바로 다음 모델명을 칩니다.
   ── v2254 · 런처 v120 — 26px 초슬림 · 폭 840 · 계산기·주차 인라인 · 이동 손잡이
     ① 승규 님 12-18 `[#63419] 사이즈 보이지? 주차정도 선에서 폭 맞춰줘`: 기본 폭 1100 → **840**
        (min(840, max(720, 화면폭−40)) · 상한 1600 그대로). 저장값이 950 초과이거나 700 미만이면
        한 번만 840 으로 맞춥니다(wm840 표식). 그 뒤 손잡이로 늘리거나 줄이면 그 값을 지킵니다.
     ② `[#63419] 위아래폭이 너무 큰데 … 더 작게` — 바 자체를 32px → **26px** 로 줄이고(단추·칩 20px,
        글자·아이콘 한 단계 작게), 슬림바를 켤 때 #hudBar 의 실제 자리와 높이(barTop·barH)를 함께
        보내 런처(v120)가 **딱 그 띠만** 남기게 합니다 — 바 위·아래의 빈 창 여백 0px(아래 2px 안전).
     ③ `[#63419] 주차나 계산기 등 누르면 아예 창이 새로 열리는 느낌` — 🧮 계산기 · 🅿 주차 도
        ⚡퀵뷰·🔍검색·📝메모·예상수리비와 똑같이 **바 아래 #hudDrop 인라인 패널**로 바꿨습니다.
        · 🧮 계산기(320px): 숫자·연산 단추 + 키보드 입력(0-9 · + - * / . ( ) · Enter · Backspace) +
          [📋 결과 복사] + 지금 타이머 상태.
        · 🅿 주차(360px): 4자리 차량번호 조회 → 입차 차량 · 할인 상품 · 매수 · [할인 적용]까지
          창 전환 없이 이 자리에서(parking.js 의 window.__parkQuick).
     ④ `[#63435] 드래그해서 잡고 움직일곳이 애매해` — 바 맨 왼쪽에 `⋮⋮` 이동 손잡이(점 6개 · grab/
        grabbing · title `여기를 끌어 슬림바 이동`)를 두고, 예전처럼 빈 곳 어디를 잡아도 그대로 끌립니다.
   ── v2255 · 런처 v121 — 700×22px 초슬림 파스텔 블루 · 타이머 누적 · 패널 토글
     ① 승규 님 12-18 `[#63563]` — 타이머 최대 3600 → **10800초(180분)**. 도는 중·일시정지 중에
        `#hbTm` 안에 `+5m` · `+10m` 칩이 나와 누를 때마다 남은 시간에 바로 더해집니다(09:50 → +10m → 19:50).
        계산기 인라인 패널 아래 타이머 줄에도 `+5m` · `+10m` 단추를 두었습니다.
     ② 인라인 패널을 여는 단추(🧮 계산기 · 🅿 주차 · ⚡ 퀵뷰 · 🔍 검색 · 📝 메모 · 📱 유심)는
        같은 패널이 이미 열려 있으면 다시 누를 때 `closeDrop()` 으로 1줄 바로 접습니다(토글).
     ③ 기본 폭 840 → **700**(`min(700, max(620, 화면폭−40))`). 저장값 740 초과·600 미만은 한 번만
        700 으로 맞추고(wm700), 그 뒤 손잡이로 고른 폭은 지킵니다. 더블클릭 700 · 프리셋 640/700/840/1200.
        이름표 접기 기준 720 → 580 이하. 700 한 줄에서 기본 6개 단추 이름표가 잘리지 않게 조입니다.
     ④ 바 높이 26 → **22px** (단추·칩 16~17px · 상하 padding/margin 0). 런처 v121 은 띠 하한을
        16 CSS px 로 낮추고 아래 안전 여백을 +1px 만 둬 실제 창이 22~23px 급으로 얇습니다.
     ⑤ 배경은 똑똑수첩 아이콘의 **파스텔 블루**(`#E3F0FF → #CBE2FF` · 테두리 `#96C2F8`).
        검색창·타이머·단추·핀/원복/창 버튼의 대비를 파스텔 바탕에 맞춰 다시 맞췄습니다.
   ── v2256 · 런처 v122 — 얇은 슬림바(700×22px) 그대로 · '바 아래 빈 칸'만 제거
     승규 님 12-18 `[#63641] 좀 저 1, 2줄 나누지말로 한칸으로 다 담아서 작게 구현해봐 … 난 얇은
     슬림바를 원하니까` · `[#63616] 저 창이랑 좀 한몸처럼 보이게 … 저 파스텔 블루배경은 전체르루다`
     ① 바는 700×22px **한 줄 그대로**(2줄·44px 로 키우지 않았습니다). 손잡이·로고·검색창·타이머
        (+5m/+10m)·6단추·창 제어가 예전처럼 한 줄에 다 들어갑니다.
     ② 바탕(html · body · .shell)까지 파스텔 블루로 `!important` 덮음 — 바 아래·뒤로 흰색·회색이
        비치지 않습니다(app.css v2256). 위젯(창 = 22px)에서는 바 테두리도 없앱니다.
     ③ 런처 v122 — 창 영역(SetWindowRgn)을 언제나 `자른 위 + 22px(+1px)` 에서 끊고,
        0.8초 감시가 `GetWindowRgnBox` 로 실제 영역을 재어 풀렸으면 바로 다시 자릅니다.
     ④ [새로고침] 은 **쿨다운을 무시**하고 런처를 확인합니다 — v122 미만이면 `POST /win/update` 로
        그 자리에서 갈아탑니다(자동 확인은 2분 쿨다운 · 성공 전 재시도는 그대로).
*/
/* ── v2257 · 런처 v123 — 580×19px 초슬림 · F2 검색 · 첫 실행 잘림 수정 · '혼자 커짐' 자동 복구
     승규 님 12-18 실기 사진·로그 4가지:
     ① 첫 실행 글자 윗부분 잘림 — 로그 `위 크롬 54px[guess34] · 위 잘라냄 47 · 웹 inner 486/outer 573 css`.
        · enter() 뒤 calibChrome 은 창이 아직 큰 상태(inner 486)의 값을 버리고, 창이 실제로 줄어든 뒤(innerH 가
          바 높이 근처) 다시 재어 outer−inner 를 calib:1 로 보냅니다(최대 8회 · 70~240ms 간격).
        · 런처 추정값은 34 → 30 CSS px 로 보수적으로(첫 프레임부터 글자를 덜 자르게).
     ② F2 로 찾기 칸 바로 활성화 — 슬림바(hud-on)에서 F2 keydown 이면 #hudSearchInput.focus() + select().
        · 런처 v123 은 글로벌 F2 핫키를 등록해 창을 앞으로 올리고 /win/state 의 f2:true(1회 소비)를 남깁니다 —
          이 파일은 슬림바 동안 150ms 마다 /win/state 를 확인해 f2:true 면 즉시 찾기 칸에 커서를 넣습니다.
     ③ 폭 700 → 580 — `긴급메시지` 칸을 넘지 않게. W_DEF 580 · defWidth min(580, max(520, 화면폭−40)).
        저장폭이 620 초과 또는 480 미만이면 한 번만 580(wm580). 더블클릭 580 · 프리셋 540/580/700/960.
        이름표 접기 기준 480 이하 · 620 미만에서는 [미니] 접기(hb-slim).
     ④ 높이 22 → 19 — H_BAR 19 · 버튼·칩·검색창 15px · line-height 15px · 상하 여백 0.
     ⑤ '혼자 커짐' — 런처 업데이트 재시작 뒤 창만 미니 크기(376×572)로 커진 채 남는 문제.
        · 런처는 이어받은 창의 크기를 건드리지 않습니다(새 창을 띄울 때만 자리를 복원).
        · 이 파일은 슬림바 1줄 상태(!dropOn)에서 innerHeight 가 80px 이상으로 커지면( resize 또는 0.5초 감시 )
          즉시 askLauncher('hud', H_BAR, …) 로 580×19 한 줄로 되돌리고 calibChrome 으로 위 크롬을 다시 맞춥니다.
*/
/* ── v2258 · 런처 v124 — 650×19px 중간 폭 · 위쪽 흰 줄 제거 · F2 글로벌 핫키 수정
     승규 님 12-18 실기 사진(`camera-4a8aebc…jpg`)·피드백 `#63772`:
     ① 가로 폭 580 은 너무 좁고(`유심` 등 빠짐) 700 은 `긴급메시지` 를 살짝 넘음 → 딱 중간 650.
        · W_DEF 650 · defWidth = min(650, max(580, round(화면폭 × 0.45))) — 좁은 화면은 580 하한.
        · wm650: 저장폭이 680 초과 또는 610 미만이면 한 번만 650 으로 맞춤(그 뒤 손잡이 조절은 존중).
        · 더블클릭 650 · 설정 슬라이더 기본 650 · 프리셋 580/650/760/960.
        · 650 한 줄: 검색창(~115px) · 타이머(10m 20m ⏱ / +5m +10m ✕) · 단추 6개 이름표 ·
          📌 ⚙ 원복 — □ ✕ ([미니]는 680 미만 자동 숨김 = hb-slim).
     ② 바 위쪽 흰 줄(~3px) — CSS 로 html·body·.shell 맨 위까지 바의 위쪽 색(#E3F0FF)을 깔고
        .hudbar border-top:none. (런처 v124 는 위 영역을 2px 더 내려 자름)
     ③ F2 글로벌 — 런처가 F2Filter(IMessageFilter) + AttachThreadInput 으로 창을 앞으로 올리고
        /win/state f2:true 를 남기면 120ms 확인 타이머 + focus 이벤트가 찾기 칸에 커서를 넣습니다.
        (바 안 F2 keydown 은 그대로 백업) */
/* v2258 — 런처 v124 와 함께 650×19px·위 흰 줄 제거·F2 를 맞추는 판입니다. */
/* ── v2259 · 런처 v125 — 570×21px · 글씨 잘림 수정 · F2 UI 스레드 핫키 · ✕ 잔상 제거
     승규 님 12-18 실기 사진·로그 4가지:
     ① 가로 폭 650 → 570 — eZone `[모바일상록센터]…[백승규]` 줄에 딱 맞게.
        · W_DEF 570 · defWidth = min(570, max(520, round(화면폭 × 0.40))).
        · wm570: 저장폭이 600 초과 또는 500 미만이면 한 번만 570 으로 보정(그 뒤 손잡이 조절은 존중).
        · 더블클릭 570 · 설정 슬라이더 기본 570 · 프리셋 520 / 570 / 650 / 840.
        · 570 한 줄: 검색창(~95px) · 타이머(10m 20m ⏱ / +5m +10m ✕) · 단추 6개 이름표 · 📌 ⚙ 원복 — □ ✕
          ([미니]는 600px 미만 자동 숨김 = hb-slim) — 글씨 깨짐·잘림·줄바꿈·겹침 0.
     ② 높이 19 → 21px — H_BAR 21 · 단추/입력 17px · 상하 여유 2px 씩(글자가 1px 도 안 잘리게).
     ③ F2 글로벌 — 런처 v125 가 UI 스레드 F2HostForm.WndProc 에서 WM_HOTKEY 를 받아 창을 앞으로 올리고
        렌더러 자식에 SetFocus + /win/state f2:true(1회 소비) → 웹 focus 이벤트·120ms 확인이 찾기 칸에
        focus()+select(). (바 안 F2 keydown 은 그대로 백업)
     ④ 런처 v125 — Set-CalcWindowRgn 의 위 +2 컷 제거·guess30 으로 글씨 윗부분 잘림 수정,
        [✕] 숨기기는 SW_HIDE 먼저 → SetWindowRgn(redraw=false) 로 흰 여백 잔상·렉 제거. */
/* v2259 — 런처 v125 와 함께 570×21px·글씨 잘림 수정·F2 를 맞추는 판입니다. */
/* ── v2260 · 런처 v126 — 위쪽 흰 공백 0px(최소 크롬 하한) · F1 / Alt+Q 검색 핫키
     승규 님 12-18 실기 사진(`camera-e3e3f37f…jpg`)·`왜 이거대로 안나오는거야??? … 위에 공백 개많고 f2 이존인식하는데` · `[#63942] F1으로 해봐`:
     ① 위쪽 흰 공백 ~30px — WS_POPUP Edge 창은 outerHeight − innerHeight 를 7px 로 보고하지만(calib 오측)
        클라이언트 맨 위 ~25 CSS px 는 여전히 Edge 타이틀바 자리입니다. v125 의 calibChrome 이 그 7px 를
        calib:1 로 보내 런처가 위 크롬을 7px 로 덮어쓰게 했고, 그 결과 위 27~34px 을 아예 안 잘라 거대한
        위 공백이 생겼습니다.
        · hud.js calibChrome: outer − inner 가 14 CSS px 미만이면(WS_POPUP 후 측정 오류) calib 요청을 보내지
          않습니다. 런처(v126)도 calib 이 들어와도 최소 크롬 하한(25 CSS px + 테두리 · 1.10x 기준 28+7=35px)
          밑으로는 절대 내려가지 않게 클램프하고 첫 추정도 guess25(25 CSS px + 테두리)로 맞춥니다.
     ② F2 는 eZone 이 선점 → 글로벌 핫키 1순위를 F1(VK_F1 0x70 · id 9002)으로 바꾸고 보조 Alt+Q(id 9003 ·
        MOD_ALT · VK_Q 0x51)를 함께 등록합니다. 웹 keydown 도 F1(Edge 도움말 탭이 열리지 않게
        preventDefault) · Alt+Q(한글 자판이어도 e.code === 'KeyQ' 로 잡음) · F2 모두 찾기 칸 focus()+select().
        · 툴팁·설정 카드에는 `F1 (보조 Alt+Q)` 로 안내합니다(placeholder 는 570px 넘침 방지를 위해 그대로). */
/* v2260 — 런처 v126 과 함께 위쪽 흰 공백 0px · F1/Alt+Q 검색 핫키를 맞추는 판입니다. */
/* ── v2261 · 런처 v127 — eZone 포커스에서도 F1·Alt+Q 뚫기(GetAsyncKeyState 에지 폴링 + 포커스 잠금 해제) · 위 공백 0px
     승규 님 12-18 `#64024` (eZone 창을 마우스로 눌러 놓으면 F1·Alt+Q 안 먹힘) · `#64037` (바 위 ~10~14px 파스텔 공백):
     ① 런처 v127 — RegisterHotKey 가 eZone 포커스에서 안 오는 것을 뚫기 위해, 순수 Win32 GetAsyncKeyState 를
        35ms 타이머로 폴링해 안 눌림 → 눌림 에지에서만 Invoke-HudF2Hit -source 'async:F1'/'async:Alt+Q' 를
        부릅니다(키보드 훅(LL hook)은 Trellix 오탐 위험으로 절대 쓰지 않음).
        SetForegroundWindow 전후에 keybd_event(0x12) Alt 키 흉내로 포커스 전환 권한을 얻습니다.
     ② 웹 focusHudInput — focus()+select() 후 60ms 뒤 document.activeElement !== inp 이면 한 번 더
        inp.focus(); inp.select(). focus 이벤트 · 120ms /win/state 확인이 같은 함수를 부릅니다.
     ③ 위 공백 제거 — 런처 minChrome 을 30 * $sc + 테두리(1.10x 기준 33+7=40px · guess30 · 위 잘라냄 33px)로
        5px 올립니다. v126 의 25*sc(28px)는 바 위에 ~10px 파스텔 공백이 남았고 v124 38px 는 글자 위 4px 이 잘렸습니다. */
/* v2261 — 런처 v127 과 함께 eZone 위 F1·Alt+Q 관통·위 공백 0px 를 맞추는 판입니다. */
/* ── v2262 · 런처 v128 — 업데이트 재시작 슬림바 재동기화 · 항상 위 · [✕] 흰 잔상 · 파스텔 통일
     승규 님 12-18 v127 실기 사진·로그 — 업데이트 재시작 직후 ① [📌] 항상 위 '적용 False'
     ② 드래그·F1 안 됨 ③ [✕] 숨길 때 흰 사각형 잔상 · `#64144` "흰 공백 전체적으로 파스텔 톤으로":
     · 원인 — 런처가 업데이트로 다시 뜨면 $script:hudOn = $false 에서 시작합니다. 웹 페이지는 그대로
       살아 body.hud-on 이라, 런처가 모드 전환을 받을 때까지 [📌](hudTopMost) · /win/drag-start(no-hud) ·
       F1/Alt+Q 핫키(Start-HudF2Hotkey) · 창 영역(Set-CalcWindowRgn)이 전부 꺼진 상태였습니다.
     ① 120ms /win/state 확인 타이머가 슬림바(body.hud-on)인데 응답에 hud:false(런처 v128+)가 오면
        askLauncher('hud', dropOn ? dropH : H_BAR, true) 를 1회 자동 재전송합니다(1.5초 쿨다운).
        → 새 런처가 Set-CalcWindowMode('hud') 로 hudOn · Set-CalcWindowRgn · Start-HudF2Hotkey · 항상 위를 복원.
     ② 드래그(pointerdown → startNativeDrag)도 LAUNCH.hud === false 면 먼저 같은 재동기화를 기다렸다가
        /win/drag-start 를 보냅니다(중복 mousedown 없음 — pointer 이벤트 하나만 씀).
     ③ 런처 v128 — Hide-Calc 에서 Set-CalcWindowRgn -on $false (영역 원복) 제거 → DWM 흰 사각형 잔상 없음.
        Show-Calc 로 다시 열 때 hudOn 이면 영역·핫키·항상 위 재적용. 캡션·테두리 색도 #E3F0FF 파스텔. */
/* ── v2267 · 런처 v133 — 폭 940px · ⚡퀵뷰 영구 잠금 · 타이머 직접 입력 · 📌 진한 파랑
     승규 님 12-18 실기 사진(`camera-a9f8…` 696 CSS px 잘림) · 로그(`camera-3d88…` 3초 뒤 hud 복귀) · 사용자 지시 `#64551`:
     ① 기본 가로 폭 780 → **940 CSS px**(늘어난 160px 전부 검색창 flex) · 저장 폭이 920 미만이면 1회 940(wm940).
     ② ⚡퀵뷰 뒤 3초 잠금이 풀리자 자동 hud 로 되돌아가던 문제 — window.__hudUserLeft 영구 표식.
        openMiniQuickViewFromLauncher · leaveHudLocal · restore · gear 뒤에는 [▬ 슬림바](force) 없이는
        enter()·askLauncher('hud') 자동 진입이 절대 일어나지 않습니다(blockAutoHud(60000) + 영구 플래그).
        window.__qv.open() 이 아직 준비 전이면 100ms 간격으로 최대 30회 재시도해 반드시 엽니다.
     ③ ⏳ 타이머 직접 입력 — #hbTmMore(⏱) 팝오버 안에 '직접 입력(1~180분)' 칸 + [시작] · Enter.
        네이티브 바의 timerSet 액션도 받아 웹 타이머를 그 분으로 시작합니다.
     ④ 📌 항상 위 ON — 진한 파란 바탕(#2563EB→#1D4ED8) + 흰 아이콘(app.css). */
/* ── v2280 · 런처 v136 — 슬림바 수동 폭 유지 (940 덮어쓰기 방지)
     승규 님 12-21 실기 로그 — 오른쪽 끝 손잡이로 788px 로 줄였는데 [▬ 슬림바] 로 돌아오면 940 CSS px 로 다시 커짐:
     ① 런처 v136 — Set-HudNativeMode 가 winpos-hud.txt 의 저장 폭($saved.Bw)을 우선합니다. 웹의 width(기본 940)는
        설정창에서 직접 바꿨다고 명시(widthExplicit:true · userWidth:1)했거나 저장 폭이 없을 때만 적용합니다.
     ② 웹 hud.js — 런처 응답(/win/mode · /win/hud-poll · /win/hud-sync · /win/state)의 barBw(520~1400)를 받으면
        CFG.width · CFG.userW 를 그 값으로 조용히 맞춥니다(adoptLauncherBw) — 940 으로 덮어쓰지 않습니다.
     ③ postHudSync() 는 사용자가 설정창 슬라이더·프리셋·[기본값으로] 로 폭을 직접 바꿀 때만
        width · widthExplicit:true 를 싣습니다. 부팅·재연결·[▬ 슬림바] 진입 때는 폭을 보내지 않습니다.
     ④ askLauncher('hud') — 네이티브 슬림바(nativeOn)에서는 width 를 싣지 않고 런처 저장 폭을 따릅니다. */
/* ── v2283 · 런처 v137 — 슬림바 주차→유심 전환 · 슬림바 메뉴에 05 QR 안내
     12-21 동료 제보: ① "주차누르다가 유심누르면 주차사이트만 떠잇네?" ② "슬림바에서 유용한정보 추가해뒀는데 qr코드 항목도 안보여"
     ① postHudPanel — 패널 열기/닫기 POST 를 보낸 순서대로 하나씩(중간값은 마지막 것만) 보냅니다. 주차→유심을
        잇달아 누르면 한 폴 응답에 액션 둘이 와 POST 두 개가 동시에 나가 런처에서 늦게 도착한 park 이 이겨
        주차 패널로 되돌아가던 순서 뒤바뀜을 막습니다.
     ② syncFromLauncher — 방금 우리가 보낸 패널(lastPanelPosted)과 다른 kind 를 말하는 폴 응답(그 전에 만들어진 것)은
        무시합니다 — 옛 park kind 로 주차 패널이 유심 위에 다시 열리지 않게.
     ③ 슬림바 커스텀 메뉴 BTNS 에 { id:'qr', em:'🔳', tx:'QR', name:'🔳 05 QR 안내' } 추가 · DOM_ID.qr='hbQr' · GO.qr=goTab('qr') ·
        index.html #hbQr. 런처 v137 은 아래 패널 Edge 창을 여는 동안 누른 단추를 버리지 않고 마지막 클릭 패널로 엽니다. */
(function(){
  var bar = document.getElementById('hudBar');
  var toggle = document.getElementById('hudToggle');
  if(!bar || !toggle) return;

  var MODE_URL = 'http://127.0.0.1:47391/win/mode';
  var DRAG_URL = 'http://127.0.0.1:47391/win/drag-start';   /* v2241 — 네이티브 끌기(HTTP 1회) */
  var TOP_URL  = 'http://127.0.0.1:47391/win/topmost';      /* v2241 — [📌] 항상 위 */
  var DL_KEY = 'sangteol.home.deadline';  /* 홈 발송 마감 띠와 같은 저장값(없으면 14:00) */
  var MEMO_KEY = 'sangteol.memo.v1';      /* 00 메모장과 같은 저장값 */
  var CFG_KEY = 'sangrokHudConfig';       /* v2234 — 슬림바 커스텀 값 */
  var STATE_URL = 'http://127.0.0.1:47391/win/state';   /* v2237 — 런처 연결·버전 진단 */
  var UPD_URL   = 'http://127.0.0.1:47391/win/update';  /* v2237 — 런처 업데이트 확인(POST) */
  /* v2263 — 런처 v129 순수 WinForms 네이티브 슬림바(HudBarForm) 연동 */
  var POLL_URL  = 'http://127.0.0.1:47391/win/hud-poll';   /* 네이티브 바 액션(find·tab·timerAdd·gear·restore) + 상태 */
  var PANEL_URL = 'http://127.0.0.1:47391/win/hud-panel';  /* 아래 Edge 패널 열기/닫기 */
  var SYNC_URL  = 'http://127.0.0.1:47391/win/hud-sync';   /* 타이머 상태 → 런처 */
  var NATIVE_MIN = 129;                                    /* 이 런처부터 슬림바가 HudBarForm */
  var LVER_MIN  = 110;                    /* 슬림바를 켜려면 필요한 런처(v110: Edge 타이틀바 잘라내기) */
  /* v2241 — 네이티브 끌기·[📌] 항상 위는 런처 v111 부터. 그보다 옛 판이면 끌기는 예전 /win/move 로,
     [📌] 는 '런처를 올리면 쓸 수 있다'는 안내만 합니다(바 자체는 그대로 동작합니다). */
  var TOP_MIN   = 111;
  var MINI_MAX_W = 440;                   /* 이보다 좁았으면 원복도 미니창으로 */
  /* v2267 — 940px(승규 님 `#64551` "검색창 더 넓게 940 CSS px" · eZone 긴급메시지 앞까지 공간 충분) · 상한 1600 그대로 */
  var W_MIN = 520, W_MAX = 1600, W_DEF = 940;
  var UW_MIN = 320, UW_MAX = 1600;             /* v2237 — 사용자가 마지막으로 맞춰 둔 바 폭 범위(재는 값) */
  /* v2267 — 기본 폭은 화면을 보고 정합니다: 화면폭−40, 상한 940 · 하한 760. */
  function defWidth(){
    var aw = 0;
    try{ aw = Math.round(Number(window.screen && window.screen.availWidth) || 0); }catch(e){ aw = 0; }
    if(!aw) aw = 1280;
    return Math.round(Math.max(760, Math.min(940, aw - 40)));
  }
  W_DEF = defWidth();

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
    /* v2283 — 슬림바 커스텀 메뉴에 05 QR 안내가 빠져 있어 [뺀 단추]에서 고를 수 없었습니다 */
    { id: 'qr',       em: '🔳',  tx: 'QR',   name: '🔳 05 QR 안내' },
    { id: 'park',     em: '🅿️',  tx: '주차',   name: '🅿️ 06 주차할인' },
    { id: 'usimcode', em: '📱',  tx: '유심',   name: '📱 09 유심 각인' }
  ];
  var BTN_BY = {};
  /* v2241 — 폭 기본값 세대 표식. 1 = 700 시절, 2 = 820 시절, 3 = 960 시절 */
  var CFG_WV = 3;
  /* v2254 — wm840: '1100 시절' 저장값을 한 번 840 으로 맞췄다는 표식(그 뒤에는 사용자가 고른 폭을 그대로) */
  /* v2255 — wm700: '840 시절' 저장값을 한 번 700 으로 맞췄다는 표식(그 뒤에는 사용자가 고른 폭을 그대로) */
  var DEF = { showDl: false, showMemo: false, timer: true, btns: ['qv', 'gs', 'memo'], width: W_DEF, userW: 0, start: false, top: true, wv: CFG_WV, wm: true, wm840: true, wm700: true, wm580: true, wm650: true, wm570: true, wm780: true, wm940: true };
  /* 단추 id — data-hb 값과 마크업 id 의 짝 (BTN_BY 는 설정을 읽기 전에 먼저 채웁니다) */
  var DOM_ID = {
    qv: 'hbQv', gs: 'hbGs', memo: 'hbMemoBtn', calc: 'hbCalc', timer: 'hbTimer',
    repair: 'hbRepair', sch: 'hbSch', info: 'hbInfo', qr: 'hbQr', park: 'hbPark', usimcode: 'hbUsim'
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
  /* v2245 — ⏳ 초미니 타이머(검색창 오른쪽) */
  var elTm = document.getElementById('hbTm');
  var elTmRun = document.getElementById('hbTmRun');
  var elTmT = document.getElementById('hbTmT');
  var elTmEm = document.getElementById('hbTmEm');
  var elTmX = document.getElementById('hbTmX');
  var elTmMore = document.getElementById('hbTmMore');
  var elTmPre = document.getElementById('hbTmPre');
  var elTmBack = document.getElementById('hbTmBack');
  /* v2255 — ⏳ 도는 중·일시정지 중에 시간을 더하는 컴팩트 칩(+5m · +10m) */
  var elTmAdd = null;
  try{ elTmAdd = elTm ? elTm.querySelectorAll('.hb-tm-add') : null; }catch(e){ elTmAdd = null; }

  /* v2235 — 슬림바 바로 아래 결과 패널(#hudDrop)과 창 단추([—] [✕]) */
  var drop = document.getElementById('hudDrop');
  var dropName = document.getElementById('hdName');
  var dropBody = document.getElementById('hdBody');
  var btnDropClose = document.getElementById('hdClose');
  /* v2.2.102 — 슬림바 모든 패널 머리줄의 [🚩 제보](모델명 없이 자유 제보) */
  var btnFlagFree = document.getElementById('hdFlagFree');
  var CP_RATES = [15, 20, 25, 30, 35];      /* 02 예상수리비와 같은 삼케플 자기부담 비율 */
  var CP_MIN = 30000;                       /* 사내 전산 규정 — 3만 원 미만은 삼케플 불가 */
  /* v2.2.110 — 100원 절사(버림): 02 예상수리비 · 퀵 뷰와 같은 규칙 */
  function floor100(n){ return Math.floor(n / 100) * 100; }

  var on = false, prevMode = 'full', tick = 0, busy = false, rzT = 0;
  /* v2234 — tempOn: 바로가기·검색으로 '잠깐 펼친' 상태. Esc · [← 슬림바]면 이 바 자리로 돌아옵니다. */
  var tempOn = false;
  /* v2235 — 결과 패널 상태. dropOn 이면 바 아래에 #hudDrop 이 열려 있고 창은 아래로 늘어나 있습니다. */
  var dropOn = false, dropKind = '', dropCode = '', dropCap = '', dropRaw = '';
  var dropBase = 0, dropCp = 0, dropH = 0;
  /* v2275 — 슬림바 예상수리비 패널 다중 선택 — 고른 부품 행 id 배열(예: ['main:ret','bat']).
     · 같은 부품의 다른 옵션(전면 액정 반납 ↔ 미반납 · 서브 액정 반납 ↔ 미반납)은 하나만 남습니다.
     · 전면 액정 ↔ 옥타 단품은 대체 수리라 함께 고를 수 없습니다(02 예상수리비와 같은 규칙). */
  var dropSel = [];
  /* v22101 — 슬림바 [🚩 제보]의 기본 부품 = 마지막으로 누른(켠) 부품 행 id */
  var dropLastSel = '';
  var H_BAR = 21, H_DROP_REPAIR = 420, H_DROP_REPAIR_SUM = 84, H_DROP_USIM = 220;   /* v2259 — 19 → 21px (상하 2px 여유 · 글자 안 잘림) · v2275 합산 박스 84px 추가 */
  /* v2241 — 퀵뷰·통합검색·메모도 같은 패널을 펼칩니다(아래로만 460px). */
  var H_DROP_PANE = 460;
  /* v2254 — 🧮 계산기(320) · 🅿 주차(360) 인라인 패널 */
  var H_DROP_CALC = 320, H_DROP_PARK = 360;
  /* v2.2.102 — 슬림바에서 연 자유 제보 창(#rpFlagModal)이 다 들어가는 최소 높이 */
  var H_FLAG = 420;
  var flagGrew = false;
  var CFG = readCfg();
  /* v2237 — 사용자가 마지막으로 맞춰 둔 슬림바 안쪽 폭(CSS px). 설정값(CFG.width)과 따로 기억합니다.
     · 창 폭이 바뀌면(런처가 줄이거나 사용자가 맞추면) resize 에서 잼니다.
     · 결과 패널을 펼치거나 Esc 로 닫을 때 이 폭을 그대로 보내, 700 같은 기본값으로 튀지 않게 합니다. */
  var userW = CFG.userW || 0;
  /* v2280 — 설정창에서 사용자가 폭을 직접 바꿨을 때만 /win/hud-sync 에 widthExplicit:true 를 싣습니다. */
  var widthExplicitPending = false, widthExplicitAt = 0;
  var wLockT = 0;          /* 방금 우리가 창을 바꿨을 때의 되튀는 폭은 재지 않습니다 */
  var wLockRetry = 0;
  /* v2237 — 런처 상태(진단·설정 창 표시용) */
  var LAUNCH = { checked: false, ok: false, ver: 0, at: 0, mode: '', rgn: false, w32: false, top: false, hud: null };
  /* v2263 — 네이티브 슬림바(HudBarForm) 모드 상태 — 웹 #hudBar 는 숨기고 아래 Edge 패널만 표시합니다 */
  var nativeOn = false, nativePollT = 0, nativePollBusy = false, nativeTimerAt = 0, nativeSyncT = 0;
  /* v2271 — 네이티브 슬림바 아래 Edge 패널의 '탭 화면' 상태 (통합검색 결과 · 커스텀 바로가기)
     · 슬림바(HudBarForm)는 그대로 두고, 아래 패널 창 안에서 그 탭 화면을 엽니다(body.hud-panel-tab).
     · tabPanelSaved = 새 Edge 창이 다시 부팅해 /win/state 가 panelKind:'tab' 을 줄 때 되살릴 기록. */
  var tabPanelOn = false, tabPanelQ = '', tabPanelTitle = '', tabPanelSaved = null, nativeTabRestoreAt = 0;
  var TAB_PANEL_KEY = 'sangteol.hudTabPanel.v1';
  /* v2243 — 껐다 켜기 세대 카운터. enter()·leaveBar() 가 부를 때마다 1씩 올려,
     지난 세대의 되맞춤 타이머·대기 중인 HTTP 요청이 뒤늦게 창을 건드리지 않게 합니다. */
  var hudGen = 0, modeCtrl = null, refitT = 0, leaveT = 0, busyT = 0;
  /* v2251 — 슬림바가 맨 위에 보이는지 확인하는 타이머·마지막으로 되맞춘 세대 */
  var verifyT = 0, verifyDone = -1;
  /* v2252 — Edge 타이틀바 두께(calib) 요청 타이머 · 마지막으로 보낸 값 */
  var chromeT = 0, chromeLast = -1, resizeGripOn = false;
  /* v2257 — 마지막 hud 요청 시각 · '혼자 커짐' 감시 타이머 · F2 확인 타이머 */
  var lastHudAskAt = 0, hudGuardT = 0, shrinkBusy = false;
  /* v2266 — 미니↔hud 경합 차단: 전환 직후 5초 동안 어떤 경로로도 자동 askLauncher('hud') 를 보내지 않습니다. */
  var suppressAutoHudUntil = 0;
  /* v2267 — 슬림바를 직접 나갔다는 영구 표식 — [▬ 슬림바] 등 명시적 force 전에는 자동 hud 진입 0 */
  try{ if(typeof window.__hudUserLeft !== 'boolean') window.__hudUserLeft = false; }catch(e){}
  var f2Timer = 0, f2Busy = false, f2FocusBurst = 0;
  /* v2252 — 오른쪽 끝 끌어 넓히기 상태 */
  var rsDrag = null, rsT = 0, rsWant = 0, rsLast = 0;
  /* v2243 — 런처 확인(probeLauncher) 결과 캐시 — 두 번째 켜기부터는 묻지 않고 바로 전환합니다. */
  var PROBE_MS_OK = 600000, PROBE_MS_OLD = 8000, PROBE_MS_FAIL = 20000;
  var lverWarned = false;
  var entering = false;      /* v2240 — enter() 가 런처 확인 중복으로 두 번 돌지 않게 */
  var lastOldVer = 0;        /* v2240 — 막힌 런처 버전(진단·설정 창 표시용) */
  /* v2247 — CFG.start 부팅 대기: 600ms 간격 · 최대 10초(약 16회) · [⚙] 설정 창 복원 대기 */
  var BOOT_GAP_MS = 600, BOOT_WAIT_MS = 10000, BOOT_MAX_TRY = 16;
  var cfgWaitT = 0;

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
      timer: (o.timer === false) ? false : true,   /* v2245 — 초미니 타이머(기본 켜짐) */
      btns: [],
      width: num(o.width, W_MIN, W_MAX),
      /* v2286 — userW 0 = '내가 따로 맞춘 폭 없음(설정의 가로 폭 그대로)'. 예전에는 num(0, 320, 1600) 이 0 을 320 으로
         올려 버려, [기본값] 복구 뒤 설정을 다시 열거나 새로고침하면 브라우저 슬림바가 320px 로 쪼그라들었습니다. */
      userW: (o.userW === 0 || o.userW === '0') ? 0 : num(o.userW, UW_MIN, UW_MAX),
      start: !!o.start,
      top: (o.top === false) ? false : true,   /* v2241 — [📌] 기본 켜짐 */
      wv: num(o.wv, 0, 99),
      /* v2252 — 1050 미만 폭을 1100 으로 '한 번' 올렸는지(wMigrated1100). 플래그가 서면
         사용자가 그 뒤에 직접 줄인 폭은 그대로 존중합니다. */
      wm: (o.wm === true),
      /* v2254 — 840 세대 표식. 저장값이 950 초과이거나 700 미만이면 한 번 840 으로 맞춥니다. */
      wm840: (o.wm840 === true),
      /* v2255 — 700 세대 표식. 저장값이 740 초과이거나 600 미만이면 한 번 700 으로 맞춥니다. */
      wm700: (o.wm700 === true),
      /* v2257 — 580 세대 표식. 저장값이 620 초과이거나 480 미만이면 한 번 580 으로 맞춥니다. */
      wm580: (o.wm580 === true),
      /* v2258 — 650 세대 표식. 저장값이 680 초과이거나 610 미만이면 한 번 650 으로 맞춥니다. */
      wm650: (o.wm650 === true),
      /* v2259 — 570 세대 표식. 저장값이 600 초과이거나 500 미만이면 한 번 570 으로 맞춥니다. */
      wm570: (o.wm570 === true),
      /* v2265 — 런처 v131 네이티브 바 기본 폭 720 → 780(검색창 +60px). 720 저장값은 한 번 780 으로. */
      wm780: (o.wm780 === true),
      /* v2267 — 런처 v133 네이티브 바 기본 폭 780 → 940(검색창 +160px). 920 미만 저장값은 한 번 940 으로. */
      wm940: (o.wm940 === true)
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
      /* v2241 — 820 세대 기본값도 960 으로 한 번 올립니다.
         580·700 처럼 직접 고른 폭은 그대로 둡니다(옛 기본값 700만 960 으로). */
      if(c.width === 820 || c.width === 700) c.width = W_DEF;
      if(c.userW === 820 || c.userW === 700) c.userW = W_DEF;
      c.wv = CFG_WV;
      try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){}
    }
    /* v2252 — 폭을 한 번 더 넓혔습니다(960 → 1100, 상한 1600). 승규 님 12-18 `[#63145] 오른쪽으로
       폭 더 키우라고`. 예전에 585 처럼 좁혀 둔 저장값이 남아 있으면 960 으로 올려도 계속 좁게 떴습니다.
       → '1050 미만' 이면 한 번만 1100 으로 올리고 wm 표식을 세웁니다. 그 뒤에 일부러 줄인 폭은
       (wm 이 서 있어) 건드리지 않습니다. */
    /* v2254 — 기본 폭이 1100 → 840 으로 다시 좁아졌습니다(승규 님 `[#63419] 주차정도 선에서 폭 맞춰줘`).
       · 1100 세대 저장값(950 초과)과 옛 좁은 값(700 미만)은 **한 번만** 840 으로 맞춥니다(wm840).
       · 700~950 사이에서 손으로 맞춰 둔 폭은 그 선택을 그대로 지킵니다.
       · wm840 이 선 뒤에 일부러 늘리거나 줄인 폭은 두 번 다시 건드리지 않습니다. */
    if(raw && typeof raw === 'object' && !c.wm840){
      var b84 = false;
      if(isFinite(c.width) && (c.width > 950 || c.width < 700)){ c.width = W_DEF; b84 = true; }
      if(isFinite(c.userW) && c.userW > 0 && (c.userW > 950 || c.userW < 700)){ c.userW = W_DEF; b84 = true; }
      c.wm840 = true;
      try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){}
      if(b84 && window.console && console.info){
        console.info('[hud] 슬림바 폭을 840px 로 한 번 맞췄습니다(1100 세대 저장값)');
      }
    }
    /* v2255 — 기본 폭이 840 → 700 으로 좁아졌습니다(승규 님 `[#63563] 긴급메시지 안 가리게`).
       · 저장폭이 740 초과(840·1100·1200 등) 또는 600 미만이면 **한 번만** 700 으로 맞춥니다(wm700).
       · 600~740 사이에서 손으로 맞춰 둔 폭은 그 선택을 그대로 지킵니다.
       · wm700 이 선 뒤에 일부러 늘리거나 줄인 폭은 두 번 다시 건드리지 않습니다. */
    if(raw && typeof raw === 'object' && !c.wm700){
      var b70 = false;
      if(isFinite(c.width) && (c.width > 740 || c.width < 600)){ c.width = W_DEF; b70 = true; }
      if(isFinite(c.userW) && c.userW > 0 && (c.userW > 740 || c.userW < 600)){ c.userW = W_DEF; b70 = true; }
      c.wm700 = true;
      try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){}
      if(b70 && window.console && console.info){
        console.info('[hud] 슬림바 폭을 700px 로 한 번 맞췄습니다(840 세대 저장값)');
      }
    }
    /* v2257 — 기본 폭이 700 → 580 으로 좁아졌습니다(승규 님 `긴급메시지` 칸 안 넘어가게).
       · 저장폭이 620 초과(700·840 등) 또는 480 미만이면 **한 번만** 580 으로 맞춥니다(wm580).
       · 480~620 사이에서 손으로 맞춰 둔 폭은 그 선택을 그대로 지킵니다.
       · wm580 이 선 뒤에 일부러 늘리거나 줄인 폭은 두 번 다시 건드리지 않습니다. */
    if(raw && typeof raw === 'object' && !c.wm580){
      var b58 = false;
      if(isFinite(c.width) && (c.width > 620 || c.width < 480)){ c.width = W_DEF; b58 = true; }
      if(isFinite(c.userW) && c.userW > 0 && (c.userW > 620 || c.userW < 480)){ c.userW = W_DEF; b58 = true; }
      c.wm580 = true;
      try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){}
      if(b58 && window.console && console.info){
        console.info('[hud] 슬림바 폭을 580px 로 한 번 맞췄습니다(700 세대 저장값)');
      }
    }
    /* v2258 — 기본 폭이 580 → 650 으로 넓어졌습니다(승규 님 `650px` — 580 은 유심 등이 빠지고
       700 은 긴급메시지를 살짝 넘음).
       · 저장폭이 680 초과(700·960 등) 또는 610 미만(580·540 등)이면 **한 번만** 650 으로 맞춥니다(wm650).
       · 610~680 사이에서 손으로 맞춰 둔 폭은 그 선택을 그대로 지킵니다.
       · wm650 이 선 뒤에 일부러 늘리거나 줄인 폭은 두 번 다시 건드리지 않습니다. */
    if(raw && typeof raw === 'object' && !c.wm650){
      var b65 = false;
      if(isFinite(c.width) && (c.width > 680 || c.width < 610)){ c.width = W_DEF; b65 = true; }
      if(isFinite(c.userW) && c.userW > 0 && (c.userW > 680 || c.userW < 610)){ c.userW = W_DEF; b65 = true; }
      c.wm650 = true;
      try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){}
      if(b65 && window.console && console.info){
        console.info('[hud] 슬림바 폭을 650px 로 한 번 맞췄습니다(580 세대 저장값)');
      }
    }
    /* v2259 — 기본 폭이 650 → 570 으로 좁아졌습니다(승규 님 실기 사진 — 650 은 eZone `[백승규]` 끝을
       지나가고 580 이 거의 딱 맞음).
       · 저장폭이 600 초과(650·700 등) 또는 500 미만(480·500 등)이면 **한 번만** 570 으로 맞춥니다(wm570).
       · 500~600 사이에서 손으로 맞춰 둔 폭은 그 선택을 그대로 지킵니다.
       · wm570 이 선 뒤에 일부러 늘리거나 줄인 폭은 두 번 다시 건드리지 않습니다. */
    if(raw && typeof raw === 'object' && !c.wm570){
      var b57 = false;
      if(isFinite(c.width) && (c.width > 600 || c.width < 500)){ c.width = W_DEF; b57 = true; }
      if(isFinite(c.userW) && c.userW > 0 && (c.userW > 600 || c.userW < 500)){ c.userW = W_DEF; b57 = true; }
      c.wm570 = true;
      try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){}
      if(b57 && window.console && console.info){
        console.info('[hud] 슬림바 폭을 570px 로 한 번 맞췄습니다(650 세대 저장값)');
      }
    }
    c.wm = true;
    c.wm840 = true;
    c.wm700 = true;
    c.wm580 = true;
    c.wm650 = true;
    c.wm570 = true;
    /* v2265 — 네이티브 슬림바 기본 폭이 720 → 780 으로 넓어졌습니다(승규 님 `#64431` "검색창 조금만 더 넓히자").
       · v130 네이티브 바/아래 패널을 쓰며 720 으로 저장된 폭(width·userW)은 한 번만 780 으로 맞춥니다(wm780).
       · 그 밖의 값(사용자가 직접 고른 다른 폭)은 건드리지 않습니다 — wm780 이 선 뒤엔 두 번 다시 건드리지 않음. */
    if(raw && typeof raw === 'object' && !c.wm780){
      var b78 = false;
      if(c.width === 720){ c.width = 780; b78 = true; }
      if(c.userW === 720){ c.userW = 780; b78 = true; }
      c.wm780 = true;
      try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){}
      if(b78 && window.console && console.info){
        console.info('[hud] 슬림바 폭을 780px 로 한 번 맞췄습니다(720 세대 저장값)');
      }
    }
    c.wm780 = true;
    /* v2267 — 기본 폭이 780 → 940 CSS px 로 넓어졌습니다(승규 님 `#64551` "검색창 더 넓게 940 CSS px").
       · 저장 폭(width·userW)이 920 미만이면 **한 번만** 940 으로 맞춥니다(wm940).
       · 920 이상(사용자가 손잡이로 넓혀 둔 폭)은 그 선택을 그대로 지키고, wm940 이 선 뒤엔 두 번 다시 건드리지 않습니다. */
    if(raw && typeof raw === 'object' && !c.wm940){
      var b94 = false;
      if(isFinite(c.width) && c.width < 920){ c.width = 940; b94 = true; }
      if(isFinite(c.userW) && c.userW > 0 && c.userW < 920){ c.userW = 940; b94 = true; }
      c.wm940 = true;
      try{ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }catch(e){}
      if(b94 && window.console && console.info){
        console.info('[hud] 슬림바 폭을 940px 로 한 번 맞췄습니다(780 세대 저장값)');
      }
    }
    c.wm940 = true;
    c.wv = CFG_WV;
    return c;
  }
  function saveCfg(){
    try{ localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); }catch(e){}
    /* v2271 — 설정(메뉴·순서·폭)이 바뀌면 네이티브 슬림바에도 바로 반영합니다 */
    if(nativeOn) scheduleHudSync();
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
  /* v2280 — 런처가 알려 준 지금 실제 슬림바 폭(barBw · 520~1400 CSS px)을 설정에 조용히 맞춥니다.
     · 손잡이로 줄인 폭(788 등)을 웹이 940 으로 덮어쓰지 않게, 런처의 실제 폭이 기준입니다.
     · 설정창에서 직접 바꾼 폭(widthExplicit)은 반대 방향(웹 → 런처)으로 적용되고, 그 응답(force)만
       0.6초 동안 먼저 받습니다(그 사이 폴 응답의 옛 barBw 가 방금 고른 폭을 되돌리지 않게). */
  function adoptLauncherBw(j, force){
    if(!j) return false;
    var n = Math.round(Number(j.barBw) || 0);
    if(!(n >= 520 && n <= 1400)) return false;
    if(!force && (widthExplicitPending || (widthExplicitAt && (Date.now() - widthExplicitAt) < 600))) return false;
    LAUNCH.barBw = n;
    if(Math.abs(n - hudWidth()) < 1 && Math.abs(n - CFG.width) < 1 && userW === n) return false;
    userW = n; CFG.userW = n;
    CFG.width = Math.max(W_MIN, Math.min(W_MAX, n));
    try{ localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); }catch(e){}
    wLockT = Date.now() + 400;
    applyCfgWidth(); layout();
    if(window.console && console.info){ console.info('[hud] 런처 슬림바 폭 ' + n + 'px 를 설정에 맞췄습니다(barBw)'); }
    return true;
  }

  /* ══════════ 바 모양 반영 ══════════ */
  function applyCfg(){
    applyCfgWidth();
    if(elDl) elDl.hidden = !CFG.showDl;
    if(elSepA) elSepA.hidden = !CFG.showDl;
    if(elMemo) elMemo.hidden = !CFG.showMemo;
    if(elSepB) elSepB.hidden = !CFG.showMemo;
    if(elTm) elTm.hidden = !CFG.timer;
    paintTm();
    var i, b, ix;
    for(i = 0; i < BTNS.length; i++){
      b = BTNS[i].el || byId(DOM_ID[BTNS[i].id]);
      if(!b) continue;
      ix = CFG.btns.indexOf(BTNS[i].id);
      b.hidden = (ix < 0);
      try{ b.style.order = (ix < 0) ? '' : String(ix); }catch(e){}
    }
    paintTop();      /* v2241 — [📌] 상태 */
    layout();
  }

  /* 바 폭이 좁으면 이름표를 접습니다(아이콘만) — 브라우저에서 바만 좁을 때도 같게 */
  function layout(){
    if(!bar.classList) return;
    bar.classList.remove('hb-compact');
    bar.classList.remove('hb-narrow');
    bar.classList.remove('hb-tight');
    bar.classList.remove('hb-slim');
    var w = isOn() ? Math.round(bar.getBoundingClientRect().width || 0) : hudWidth();
    /* v2259 — 이름표를 접는 기준은 480 이하 그대로(570 한 줄에서도 6단추 이름표가 다 보이게).
       · hb-tight(<860): 로고 이름표 접고 [미니]·[원복] 이름표도 접어 아이콘만.
       · hb-slim(<600): 덜 급한 [미니] 단추를 자동으로 숨겨 570 한 줄(검색창 ~95px)에 다 들어가게.
       정말 넘칠 때만(아래 scrollWidth 검사) 이름표를 접습니다. */
    if(!w || w < 480) bar.classList.add('hb-compact');
    if(!w || w < 460) bar.classList.add('hb-narrow');
    /* v2252 — 좁은 바에서는 검색창 최소 폭을 줄여 오른쪽 단추가 밀리지 않게(app.css) */
    if(!w || w < 860) bar.classList.add('hb-tight');
    if(!w || w < 600) bar.classList.add('hb-slim');
    /* 실제로 넘치면 더 접습니다 — [⚙]·[⤢ 원복]은 언제나 보이게 */
    if(isOn()){
      var bw = bar.clientWidth || 0;
      var bts = elBtns || byId('hbBtns');
      function spill(){
        if(bw && bar.scrollWidth > bw + 1) return true;
        try{ if(bts && bts.scrollWidth > bts.clientWidth + 1) return true; }catch(e){}
        return false;
      }
      if(spill()){
        bar.classList.add('hb-compact');
        if(spill()) bar.classList.add('hb-narrow');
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
    paintTm();
    paintCalcTm();
    var tl = tmLabel();
    if(tl) parts.push(tl);
    bar.setAttribute('aria-label', '똑똑수첩 초슬림 한 줄 바' + (parts.length ? ' · ' + parts.join(' · ') : ''));
    bar.setAttribute('aria-hidden', isOn() ? 'false' : 'true');
    paintGrip();      /* v2252 — 런처 v118 이면 오른쪽 끝 폭 조절 손잡이를 보입니다 */
    layout();
  }

  /* ══════════ v2245 · ⏳ 초미니 타이머 (검색창 오른쪽 · 32px 한 줄 안에서만) ══════════
     · 창을 키우지 않습니다 — tempGo·런처 창 요청을 부르지 않고 바 안 칩만 바뀝니다.
     · 00:00 이 되면 소리·토스트 없이 칩이 주황으로 은은하게 깜박입니다(고객 앞에서도 티가 안 나게).
     · 상태는 이 기기(localStorage)에 남겨, 바를 접었다 켜거나 화면을 새로 열어도 이어서 돕니다. */
  var TMR_KEY = 'sangrokHudTimer.v1';
  var TM_MAX = 10800;   /* v2255 — 타이머 최대 180분(10800초) · 예전 3600(60분) 제한 해제 */
  var TMR = { state: 'idle', endAt: 0, remain: 0, total: 0 };   /* idle · run · pause · done */
  var tmTick = 0, tmPre = false;

  function tmrRead(){
    var raw = null;
    try{ raw = JSON.parse(localStorage.getItem(TMR_KEY) || 'null'); }catch(e){ raw = null; }
    if(!raw || typeof raw !== 'object') return { state: 'idle', endAt: 0, remain: 0, total: 0 };
    var st = String(raw.state || 'idle'), total = Number(raw.total) || 0;
    var remain = Number(raw.remain) || 0, endAt = Number(raw.endAt) || 0;
    if(st !== 'run' && st !== 'pause' && st !== 'done') st = 'idle';
    total = Math.max(0, Math.min(TM_MAX, total));   /* v2255 — 180분(10800초)까지 */
    remain = Math.max(0, Math.min(TM_MAX * 1000, remain));
    endAt = Math.max(0, endAt);
    if(st === 'run'){
      if(!endAt) st = 'idle';
      else if(endAt <= Date.now()){ st = 'done'; remain = 0; }
    }
    return { state: st, endAt: endAt, remain: remain, total: total };
  }
  function tmrSave(){ try{ localStorage.setItem(TMR_KEY, JSON.stringify(TMR)); }catch(e){} if(nativeOn) scheduleHudSync(); }
  function tmrLeft(){
    if(TMR.state === 'run') return Math.max(0, TMR.endAt - Date.now());
    return Math.max(0, TMR.remain || 0);
  }
  function tmrTxt(ms){
    var s = Math.ceil(Math.max(0, ms) / 1000), m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  /* 바의 aria-label 에 한 줄로 넣을 말(화면 낭독기) */
  function tmLabel(){
    if(!CFG.timer || TMR.state === 'idle') return '';
    if(TMR.state === 'done') return '타이머 완료(00:00)';
    return '타이머 ' + tmrTxt(tmrLeft()) + (TMR.state === 'pause' ? ' 남음(일시정지)' : ' 남음');
  }
  function paintTm(){
    if(!elTm) return;
    if(!CFG.timer){ elTm.hidden = true; return; }
    elTm.hidden = false;
    var live = (TMR.state === 'run' || TMR.state === 'pause' || TMR.state === 'done');
    /* 기본 칩(10m·20m)과 [⏱] 은 타이머가 돌거나 5m·30m 를 펼친 동안 숨깁니다.
       펼친 칩(#hbTmPre 안)은 감싸개를 여닫는 것으로 보이고 숨기지 않습니다. */
    var i;
    var defs = elTm.querySelectorAll('.hb-tm-def');
    for(i = 0; i < defs.length; i++) defs[i].hidden = live || tmPre;
    if(elTmMore) elTmMore.hidden = live || tmPre;
    if(elTmPre) elTmPre.hidden = (live || !tmPre);
    if(elTmRun) elTmRun.hidden = !live;
    if(elTmX) elTmX.hidden = !live;
    /* v2255 — +5m · +10m 는 돌거나 일시정지 중일 때만(완료 00:00 일 때는 숨김) */
    if(elTmAdd){
      var addOn = (TMR.state === 'run' || TMR.state === 'pause');
      for(i = 0; i < elTmAdd.length; i++) elTmAdd[i].hidden = !addOn;
    }
    if(elTmMore) elTmMore.setAttribute('aria-expanded', (tmPre && !live) ? 'true' : 'false');
    if(elTmRun){
      elTmRun.classList.toggle('pause', TMR.state === 'pause');
      elTmRun.classList.toggle('done', TMR.state === 'done');
      if(elTmEm) elTmEm.textContent = (TMR.state === 'done') ? '🔔' : (TMR.state === 'pause' ? '⏸' : '⏳');
      if(elTmT) elTmT.textContent = (TMR.state === 'done') ? '00:00' : tmrTxt(tmrLeft());
      elTmRun.setAttribute('aria-label',
        TMR.state === 'done' ? '타이머 완료 — 누르면 해제' :
        (TMR.state === 'pause' ? '타이머 ' + tmrTxt(tmrLeft()) + ' 일시정지 — 누르면 이어서' :
          '타이머 ' + tmrTxt(tmrLeft()) + ' 남음 — 누르면 일시정지'));
      elTmRun.title = (TMR.state === 'done')
        ? '타이머가 끝났습니다 — 누르면 해제'
        : (TMR.state === 'pause' ? '일시정지 — 누르면 이어서 · ✕ 는 취소'
          : '누르면 일시정지 · 우클릭(또는 ✕)은 취소');
    }
  }
  function tmStop(){ if(tmTick){ clearInterval(tmTick); tmTick = 0; } }
  /* v2254 — 계산기 패널 아래에 지금 타이머 상태를 같이 보여 줍니다 */
  function paintCalcTm(){
    if(!dropOn || dropKind !== 'calc') return;
    var el = document.getElementById('hdCalcTm');
    if(!el) return;
    var tl = (CFG.timer && TMR.state !== 'idle')
      ? ('⏳ ' + (TMR.state === 'done' ? '완료 00:00'
          : tmrTxt(tmrLeft()) + (TMR.state === 'pause' ? ' 일시정지' : ' 남음')))
      : '키보드로도 칩니다 · Enter = · Esc 닫기';
    el.textContent = tl;
    /* v2255 — 계산기 패널 아래 타이머 줄에도 +5m · +10m (도는 중·일시정지 중에만 보임) */
    var adds = null;
    try{ adds = dropBody ? dropBody.querySelectorAll('.hd-tm-add') : null; }catch(e){ adds = null; }
    if(adds){
      var showAdd = (CFG.timer && (TMR.state === 'run' || TMR.state === 'pause'));
      for(var ai = 0; ai < adds.length; ai++) adds[ai].hidden = !showAdd;
    }
  }
  function tmRun(){
    tmStop();
    tmTick = setInterval(function(){
      if(TMR.state !== 'run'){ tmStop(); return; }
      if(tmrLeft() <= 0){ finishTm(); return; }
      if(elTmT) elTmT.textContent = tmrTxt(tmrLeft());
      paintCalcTm();
    }, 250);
  }
  function finishTm(){
    TMR.state = 'done'; TMR.remain = 0; TMR.endAt = 0;
    tmrSave(); tmStop(); paintTm(); paint();
  }
  function tmBegin(sec){
    sec = parseInt(sec, 10);
    if(!isFinite(sec)) sec = 600;
    sec = Math.max(60, Math.min(TM_MAX, sec));   /* v2255 — 상한 3600 → 10800초(180분) */
    TMR = { state: 'run', endAt: Date.now() + sec * 1000, remain: sec * 1000, total: sec };
    tmPre = false; tmrSave(); paintTm(); paint(); tmRun();
    return tmState();
  }
  /* v2255 — 돌거나 일시정지 중인 타이머에 시간을 누적 추가합니다(최대 180분).
     · 예: 09:50 남았을 때 +10m → 19:50. 일시정지 중이면 남은 시간에만 더하고 그대로 멈춰 있습니다. */
  function tmAdd(sec){
    sec = parseInt(sec, 10);
    if(!isFinite(sec) || sec <= 0) return tmState();
    if(TMR.state !== 'run' && TMR.state !== 'pause') return tmState();
    var nowLeft = (TMR.state === 'run') ? Math.max(0, TMR.endAt - Date.now()) : Math.max(0, TMR.remain || 0);
    var left2 = Math.min(TM_MAX * 1000, nowLeft + sec * 1000);
    var added = left2 - nowLeft;
    if(added <= 0) return tmState();
    TMR.total = Math.min(TM_MAX, Math.round((Number(TMR.total) || 0) + added / 1000));
    TMR.remain = left2;
    if(TMR.state === 'run'){ TMR.endAt = Date.now() + left2; }
    tmrSave(); paintTm(); paint();
    if(TMR.state === 'run') tmRun();
    return tmState();
  }
  function tmPause(){
    if(TMR.state !== 'run') return tmState();
    TMR.remain = tmrLeft(); TMR.endAt = 0; TMR.state = 'pause';
    tmrSave(); tmStop(); paintTm(); paint();
    return tmState();
  }
  function tmResume(){
    if(TMR.state !== 'pause') return tmState();
    if((TMR.remain || 0) <= 0) return tmClear();
    TMR.state = 'run'; TMR.endAt = Date.now() + TMR.remain;
    tmrSave(); paintTm(); paint(); tmRun();
    return tmState();
  }
  function tmClear(){
    TMR = { state: 'idle', endAt: 0, remain: 0, total: 0 };
    tmPre = false; tmStop(); tmrSave(); paintTm(); paint();
    return tmState();
  }
  function tmState(){
    return { state: TMR.state, leftMs: tmrLeft(), total: TMR.total, endAt: TMR.endAt };
  }

  function stopTick(){ if(tick){ clearInterval(tick); tick = 0; } }
  function startTick(){ stopTick(); tick = setInterval(paintDl, 20000); }

  /* ══════════ v2263 — 런처 v129 순수 WinForms 네이티브 슬림바(HudBarForm) ══════════
     · 슬림바는 WinForms HudBarForm 이 직접 그리고, Edge 창은 아래 패널(퀵뷰·검색·메모·계산기·주차·유심)을
       열 때만 바 바로 아래에 뜹니다. 웹 #hudBar 는 body.hud-native 로 숨깁니다.
     · 네이티브 바의 단추·검색·타이머 클릭은 GET /win/hud-poll 의 acts[] 로 옵니다(120ms 폴). */
  function enableNative(j){
    if(!isOn()) return;
    nativeOn = true;
    /* v2280 — 런처가 알려 준 실제 바 폭(barBw)을 설정(CFG.width·CFG.userW)에 먼저 맞춥니다 */
    adoptLauncherBw(j);
    try{ document.body.classList.add('hud-native'); document.body.classList.remove('hud-panel'); }catch(e){}
    /* v2265 — ⚡퀵뷰 미니창에서 돌아올 때 현장 퀵 뷰 오버레이(qvPanel)가 열려 있으면 닫습니다
       (네이티브 슬림바 위를 덮지 않게). */
    try{ if(window.__qv && window.__qv.isOpen && window.__qv.isOpen()) window.__qv.close(false); }catch(e){}
    stopHudWatches();
    startNativePoll();
    nativeTimerAt = Date.now();
    postHudSync();
    /* v2264 — 부팅·재동기화 때 /win/state·/win/mode 가 panel:true, panelKind:… 를 주면
       그 즉시 body.hud-panel + 해당 #hudDrop 을 엽니다(숨겨 둔 패널이 흰 빈 창으로 남지 않게). */
    if(j && (j.panel === true || (typeof j.panelKind === 'string' && j.panelKind))) syncFromLauncher(j, false);
    if(window.console && console.info){
      console.info('[hud] 런처 v' + ((j && j.ver) || '') + ' 네이티브 슬림바(HudBarForm) 모드 — 웹 #hudBar 숨김 · 아래 Edge 패널만 표시');
    }
  }
  /* ══════════ v2264 — 런처의 panel·panelKind 를 웹 화면(#hudDrop)과 맞춥니다 ══════════
     · enableNative(부팅 · /win/mode 응답 · hud-poll) 마다 불립니다.
     · 패널용 Edge 앱을 런처가 새로 띄우면 웹은 처음부터 부팅합니다 — /win/state 가
       panel:true, panelKind:'park' 라고 답하면 바로 그 패널을 열어 빈 흰 창이 되지 않게 합니다.
     · 이 경로로 열 때는 postHudPanel 을 다시 보내지 않습니다(무한 왕복 방지). */
  var nativeRestoringPanel = false;
  /* v2285 — 부팅·재연결 때 런처 /win/state 로 방금 연 패널 { kind, at, used }. 그 패널을 열게 한 클릭 액션이
     폴 큐에 중복으로 남아 곧바로 토글(닫기)되던 문제를 한 번만 건너뛰기 위한 표식. */
  var stateRestored = null;

  /* ══════════ v2271 — 네이티브 슬림바 아래 패널의 '탭 화면' ══════════
     · 통합검색 결과를 누르거나 인라인 패널이 없는 바로가기 단추(수리비·발송·정보·QR·MBO·교육 …)를 누를 때
       미니창(360×560)으로 전환하지 않고, 네이티브 슬림바(HudBarForm)는 그대로 둔 채
       아래 Edge 패널 창 안에서 그 탭 화면을 바로 엽니다(body.hud-on.hud-native.hud-panel.hud-panel-tab).
     · 런처 v134 는 panelKind 'tab' 일 때 아래 패널 높이를 520 CSS px 로 띄웁니다(Show-HudPanel).
     · 머리줄 #hudTabBar — [← 검색으로] 검색 결과 패널로 · [✕ 닫기](Esc) 슬림바 한 줄로 복귀. */
  var NATIVE_TAB_MAP = {
    timer:    { tab: 'calc', sub: 'timer', title: '01 계산기·타이머' },
    repair:   { tab: 'repair', title: '02 예상수리비' },
    sch:      { tab: 'sch', title: '03 발송 스케줄' },
    sched:    { tab: 'sch', title: '03 발송 스케줄' },
    info:     { tab: 'info', title: '04 유용한 정보' },
    qr:       { tab: 'qr', title: '05 QR 안내' },
    park:     { tab: 'park', title: '06 주차할인' },
    mbo:      { tab: 'mbo', title: '07 개인 MBO' },
    edu:      { tab: 'edu', title: '08 업무교육자료' },
    usimcode: { tab: 'usimcode', title: '09 유심 각인' }
  };
  function nativeTabTitle(id){
    var m = NATIVE_TAB_MAP[id];
    if(m && m.title) return m.title;
    try{
      var tb = document.querySelector('.tab[data-tab="' + String(id || '').replace(/"/g, '') + '"]');
      if(tb) return String(tb.textContent || '').replace(/\s+/g, ' ').trim();
    }catch(e){}
    return String(id || '');
  }
  function nativeTabGo(id, sub){
    id = String(id || '');
    if(id === 'timer' || sub === 'timer'){ goTab('calc'); setTimeout(function(){ clickSel('.ctab[data-csub=timer]'); }, 70); return true; }
    var ok = goTab(id);
    if(sub && id === 'info' && typeof window.__infoJump === 'function'){
      setTimeout(function(){ try{ window.__infoJump(sub); }catch(e){} }, 30);
    }
    return ok;
  }
  function nativeTabSaveSpec(spec){
    tabPanelSaved = spec || null;
    try{ if(spec) sessionStorage.setItem(TAB_PANEL_KEY, JSON.stringify(spec)); else sessionStorage.removeItem(TAB_PANEL_KEY); }catch(e){}
  }
  function nativeTabClearLocal(){
    tabPanelOn = false;
    tabPanelSaved = null;
    try{ sessionStorage.removeItem(TAB_PANEL_KEY); }catch(e){}
    try{ document.body.classList.remove('hud-panel-tab'); }catch(e){}
  }
  function openNativeTabPanel(title, goFn, q, saved){
    if(!(nativeOn && isOn())) return false;
    if(hdPark) hdParkStop();   /* v2298 — 검색 패널의 주차 카드는 여기서 접습니다 */
    tabPanelOn = true;
    if(q !== undefined) tabPanelQ = String(q || '');
    tabPanelTitle = String(title || '');
    nativeTabSaveSpec(saved || null);
    /* 아래 #hudDrop 상태를 접고(창은 닫지 않음 — postHudPanel(false) 안 보냄) 탭 패널로 */
    dropOn = false;
    try{ document.body.classList.remove('hud-open'); }catch(e){}
    try{ document.body.classList.add('hud-panel'); }catch(e){}
    try{ document.body.classList.add('hud-panel-tab'); }catch(e){}
    try{ if(drop) drop.setAttribute('aria-hidden', 'true'); }catch(e){}
    paintPaneActive();
    var tt = document.getElementById('hdTabTitle');
    if(tt) tt.textContent = tabPanelTitle;
    if(!nativeRestoringPanel) postHudPanel(true, 'tab');   /* v2285 — 런처 상태로 되살리는 중에는 되쏘지 않음 */
    if(goFn){ try{ goFn(); }catch(e){} }
    return true;
  }
  /* ✕ 닫기(Esc) — 탭 화면을 닫고 아래 패널을 숨겨 슬림바 한 줄로 복귀(슬림바는 그대로) */
  function nativeTabClose(){
    if(!tabPanelOn) return false;
    nativeTabClearLocal();
    dropOn = false;
    try{ document.body.classList.remove('hud-open'); }catch(e){}
    try{ document.body.classList.remove('hud-panel'); }catch(e){}
    paintPaneActive();
    postHudPanel(false, '');
    return true;
  }
  /* ← 검색으로 — 검색 결과 패널로 돌아가기(검색어 유지) */
  function nativeTabBack(){
    if(!tabPanelOn) return false;
    var q = tabPanelQ;
    nativeTabClearLocal();
    dropOn = false;
    return openSearchDrop(q);
  }
  /* 인라인 패널이 없는 단추를 아래 패널의 탭 화면으로 엽니다(미니창 전환 0) */
  function runNativeTab(id){
    id = String(id || '');
    if(!(nativeOn && isOn())) return false;
    var m = NATIVE_TAB_MAP[id] || null;
    var title = nativeTabTitle(id);
    return openNativeTabPanel(title, function(){ nativeTabGo(id, m ? m.sub : ''); }, '', { type: 'tab', id: id, title: title });
  }
  /* v2283 — 탭 화면 안에서 다른 화면으로 이동(예: 04 유용한 정보 → 🔳 QR 안내) — 탭 화면 머리 제목과
     새 Edge 창 부팅 시 되살릴 기록도 그 화면으로 맞춥니다. 탭 화면이 아니면 아무 일도 하지 않습니다. */
  function hudTabFollow(id){
    if(!(nativeOn && isOn() && tabPanelOn)) return false;
    id = String(id || '');
    if(!NATIVE_TAB_MAP[id]) return false;
    var title = nativeTabTitle(id);
    tabPanelTitle = title;
    try{ var tt = document.getElementById('hdTabTitle'); if(tt) tt.textContent = title; }catch(e){}
    nativeTabSaveSpec({ type: 'tab', id: id, title: title });
    return true;
  }
  /* 새 Edge 창이 다시 부팅해 panelKind 'tab' 을 준 경우 — 마지막 탭 화면을 되살립니다 */
  function restoreNativeTab(){
    var spec = null;
    try{ spec = JSON.parse(sessionStorage.getItem(TAB_PANEL_KEY) || 'null'); }catch(e){ spec = null; }
    if(spec && spec.type === 'gs' && spec.it){
      return openNativeTabPanel(spec.title || '검색 결과', function(){
        try{ if(window.__gsGo) window.__gsGo(spec.it); }catch(e){}
      }, spec.q || '', spec);
    }
    if(spec && spec.type === 'tab' && spec.id){
      var m = NATIVE_TAB_MAP[spec.id] || null;
      return openNativeTabPanel(spec.title || nativeTabTitle(spec.id), function(){
        nativeTabGo(spec.id, m ? m.sub : '');
      }, '', spec);
    }
    return openSearchDrop('');
  }

  function nativeDropKindNorm(k){
    k = String(k || '').toLowerCase();
    if(k === 'gs') return 'search';
    if(k === 'usimcode') return 'usim';
    return k;
  }
  function openNativeDropKind(k){
    k = String(k || '').toLowerCase();
    if(k === 'tab') return restoreNativeTab();
    if(k === 'qv') return openQuickViewDrop();
    if(k === 'gs' || k === 'search') return openSearchDrop('');
    if(k === 'memo') return openMemoDrop();
    if(k === 'calc') return openCalcDrop();
    if(k === 'park') return openParkDrop();
    if(k === 'usim' || k === 'usimcode') return openUsimHomeDrop();
    return false;
  }
  function syncFromLauncher(j, force){
    if(!nativeOn || !isOn() || !j) return;
    var panelOn = (j.panel === true);
    var kind = String(j.panelKind || '').toLowerCase();
    if(panelOn){
      /* v2283 — 방금 우리가 패널을 닫아 open:false 를 보냈는데 그 응답(런처 반영 확인)을 받기 전에 만들어진
         폴 응답이면 아직 옛 panel:true 입니다 — 방금 닫은 패널(또는 탭 화면)을 다시 열지 않게 무시합니다. */
      if(lastPanelPosted && !lastPanelPosted.open && !lastPanelPosted.acked
         && (Date.now() - lastPanelPosted.at) < 2000) return;
      /* v2265 — panel:true 를 받는 즉시 body.hud-panel 을 붙이고(흰 빈 창 방지) 패널을 맨 위부터 엽니다. */
      try{ document.body.classList.add('hud-panel'); }catch(e){}
      /* v2271 — 탭 패널(panelKind 'tab'): 슬림바는 그대로, 아래 패널 안 탭 화면 유지 */
      if(kind === 'tab'){
        if(!tabPanelOn){
          if(nativeTabRestoreAt && Date.now() < nativeTabRestoreAt) return;
          nativeTabRestoreAt = Date.now() + 1500;
          try{ document.body.classList.add('hud-panel-tab'); }catch(e){}
          /* v2285 — 런처 상태로 탭 화면을 되살릴 때는 launcher 에 패널 종류를 되쏘지 않습니다.
             (되살릴 기록이 없는 새 창에서 restoreNativeTab 이 검색 패널로 대체하며 런처 kind 를 'search' 로
              바꿔 버려, 곧바로 도착한 단추 액션의 탭 화면이 옛 응답에 지워지던 문제) */
          nativeRestoringPanel = true;
          try{ restoreNativeTab(); }catch(e){}
          nativeRestoringPanel = false;
        }
        return;
      }
      var wantK = nativeDropKindNorm(kind);
      var curK = nativeDropKindNorm(dropKind);
      var needOpen = (!dropOn || (!!wantK && curK !== wantK));
      /* v2283 — 방금 우리가 다른 패널을 열어 런처에 보낸 직후의 폴 응답은 그 전의 옛 panelKind 일 수 있습니다.
         (주차→유심을 빠르게 누를 때 늦게 도착한 park kind 로 주차 패널이 다시 덮어쓰던 문제)
         우리가 보낸 패널과 다른 kind 를 말하면 옛 응답으로 보고 무시합니다 — 다음 폴에서 맞춰집니다. */
      if(needOpen && lastPanelPosted && lastPanelPosted.open && (Date.now() - lastPanelPosted.at) < 1200
         && nativeDropKindNorm(lastPanelPosted.kind) !== wantK){
        return;
      }
      /* 런처가 다른 패널(인라인)을 열었다 — 탭 화면 상태는 벗깁니다(v2285 — 옛 응답 무시 뒤에 해야 방금 연 탭 화면을 지우지 않음) */
      if(tabPanelOn) nativeTabClearLocal();
      if(needOpen){
        nativeRestoringPanel = true;
        var opened = false;
        try{ opened = !!openNativeDropKind(kind); }catch(e){ opened = false; }
        nativeRestoringPanel = false;
        /* v2285 — 런처 /win/state 로 방금 연 패널 — 이 창을 열게 한 단추 클릭 액션이 폴 큐에 함께 남아 있어
           같은 단추를 한 번 더 누른 것으로 처리(토글 닫기)되지 않게 표시해 둡니다(handleNativeAction). */
        if(opened && wantK) stateRestored = { kind: wantK, at: Date.now(), used: false };
      }
      try{ if(drop) drop.scrollTop = 0; }catch(e){}
      /* kind 가 'find'·'repair' 처럼 내용이 필요한 패널이면 대기 중인 find 액션이 화면을 채웁니다 */
      return;
    }
    /* 패널 닫힘 */
    /* v2271 — 방금 우리가 postHudPanel(true, …) 를 보낸 직후의 폴 응답은 아직 옛 panel:false 일 수 있습니다.
       그 응답으로 방금 연 탭 화면·패널을 닫지 않게 잠깐 무시합니다. */
    if(lastPanelPosted && lastPanelPosted.open && (Date.now() - lastPanelPosted.at) < 900) return;
    if(tabPanelOn && force !== false){
      nativeTabClearLocal();
      dropOn = false;
      try{ document.body.classList.remove('hud-open'); }catch(e){}
      try{ document.body.classList.remove('hud-panel'); }catch(e){}
    }
    if(dropOn && force !== false){
      nativeRestoringPanel = true;
      try{ closeDrop(false); }catch(e){}
      nativeRestoringPanel = false;
    }
  }
  function disableNativeLocal(){
    nativeOn = false;
    stateRestored = null;
    stopNativePoll();
    if(nativeSyncT){ clearTimeout(nativeSyncT); nativeSyncT = 0; }
    tabPanelOn = false; tabPanelSaved = null;
    try{ document.body.classList.remove('hud-panel-tab'); }catch(e){}
    try{ document.body.classList.remove('hud-native'); document.body.classList.remove('hud-panel'); }catch(e){}
  }
  /* v2266 — 미니↔hud 경합 차단 — HUD 표시 클래스 3종(hud-on·hud-native·hud-panel)을 가장 먼저 벗기고
     120ms hud-poll 타이머를 즉시 clearInterval 중단하며, suppressAutoHudUntil = Date.now() + 5000 으로
     전환 직후 5초간 어떤 경로로도 자동 askLauncher('hud') 가 나가지 않게 막습니다. */
  function autoHudBlocked(){ return !!(window.__hudUserLeft || (suppressAutoHudUntil && Date.now() < suppressAutoHudUntil)); }
  function blockAutoHud(ms){ suppressAutoHudUntil = Date.now() + (ms || 5000); return suppressAutoHudUntil; }
  /* v2267 — 사용자가 슬림바를 직접 나감(영구) + 60초 시간 차단을 함께 겁니다 */
  function userLeftHud(){ window.__hudUserLeft = true; blockAutoHud(60000); return true; }
  function dropHudNow(){
    try{ document.body.classList.remove('hud-on'); }catch(e){}
    try{ document.body.classList.remove('hud-native'); }catch(e){}
    try{ document.body.classList.remove('hud-panel'); }catch(e){}
    try{ document.body.classList.remove('hud-panel-tab'); }catch(e){}
    try{ document.documentElement.classList.remove('hud-on'); }catch(e){}
    stopNativePoll();
    tabPanelOn = false; tabPanelSaved = null;
    try{ sessionStorage.removeItem(TAB_PANEL_KEY); }catch(e){}
    nativeOn = false;
    blockAutoHud(5000);
  }
  function startNativePoll(){
    if(nativePollT) return;
    nativePollT = setInterval(pollHudNative, 120);
  }
  function stopNativePoll(){
    if(nativePollT){ clearInterval(nativePollT); nativePollT = 0; }
    nativePollBusy = false;
  }
  function pollHudNative(){
    if(!nativeOn || !isOn()){ stopNativePoll(); return; }
    if(nativePollBusy || !window.fetch) return;
    nativePollBusy = true;
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({}) : {};
    fetch(POLL_URL, { method: 'GET', headers: hdr, cache: 'no-store' })
      .then(function(res){ return (res && res.ok) ? res.json() : null; })
      .then(function(j){
        nativePollBusy = false;
        if(!j || !j.ok || !nativeOn) return;
        if(typeof j.hud === 'boolean') LAUNCH.hud = j.hud;   /* v2284 — 런처가 지금 슬림바인지 늘 최신으로(업데이트 재시작 감지) */
        adoptLauncherBw(j);   /* v2280 — barBw 로 실제 바 폭 동기화 */
        var acts = (j.acts && j.acts.length) ? j.acts : [];
        for(var i = 0; i < acts.length; i++){
          try{ handleNativeAction(acts[i]); }catch(e){}
          if(!isOn() || !nativeOn) break;
        }
        if(!nativeOn || !isOn()) return;
        if(j.timer && (Date.now() - nativeTimerAt) > 500) adoptNativeTimer(j.timer);
        /* v2264 — panel:false 면 닫고, panel:true + panelKind 면 그 패널을 엽니다(빈 흰 창 방지) */
        syncFromLauncher(j);
        if(j.hud === false && isOn()) syncLauncherHud(false);
      })
      .catch(function(){ nativePollBusy = false; });
  }
  function adoptNativeTimer(t){
    if(!t) return;
    var st = String(t.state || 'idle');
    if(st !== 'run' && st !== 'pause' && st !== 'done') st = 'idle';
    var left = Math.max(0, Number(t.left) || 0);
    var total = Math.max(0, Math.min(TM_MAX, Number(t.total) || 0));
    var myLeft = tmrLeft();
    if(st === TMR.state){
      if(st === 'idle' || st === 'done') return;
      if(total === (Number(TMR.total) || 0) && Math.abs(myLeft - left) <= 1500) return;
    }
    nativeTimerAt = Date.now();
    if(st === 'run'){ TMR = { state: 'run', endAt: Date.now() + left, remain: left, total: total }; tmRun(); }
    else if(st === 'pause'){ TMR = { state: 'pause', endAt: 0, remain: left, total: total }; tmStop(); }
    else if(st === 'done'){ TMR = { state: 'done', endAt: 0, remain: 0, total: total }; tmStop(); }
    else { TMR = { state: 'idle', endAt: 0, remain: 0, total: 0 }; tmStop(); }
    try{ localStorage.setItem(TMR_KEY, JSON.stringify(TMR)); }catch(e){}
    paintTm(); paint();
  }
  function scheduleHudSync(){
    if(!nativeOn) return;
    if(nativeSyncT){ clearTimeout(nativeSyncT); }
    nativeSyncT = setTimeout(function(){ nativeSyncT = 0; postHudSync(); }, 40);
  }
  /* v2271 — 지금 CFG.btns 순서 그대로 네이티브 슬림바에 보낼 단추 목록({ id, em, tx }) */
  function hudBtnsPayload(){
    var out = [], i, b;
    for(i = 0; i < CFG.btns.length; i++){
      b = BTN_BY[CFG.btns[i]];
      if(b) out.push({ id: String(b.id), em: String(b.em || ''), tx: String(b.tx || '') });
    }
    return out;
  }
  function postHudSync(){
    if(!nativeOn || !window.fetch) return;
    var st = TMR.state;
    var left = (st === 'run') ? Math.max(0, Math.round(TMR.endAt - Date.now())) : Math.max(0, Math.round(TMR.remain || 0));
    /* v2271 — timer 외에 btns(CFG.btns 순서대로)도 함께 보냅니다. 런처 v134 가 네이티브 슬림바의 단추로 그립니다.
       v2280 — width 는 사용자가 설정창 슬라이더·프리셋·[기본값으로]로 폭을 직접 바꿨을 때(widthExplicitPending)만
       싣습니다. 부팅·재연결·[▬ 슬림바] 진입의 기본 width(940)가 런처 winpos-hud.txt 의 수동 저장 폭(788 등)을
       덮지 않게 — 지금 실제 폭은 런처 응답의 barBw 로 웹이 맞춥니다. */
    /* v2290 — 설정창의 '⏳ 초미니 타이머' 토글(CFG.timer)을 런처 네이티브 슬림바에도 함께 보냅니다.
       런처 v139 는 timerOn:false 를 받으면 10m·20m▾ 칩을 숨기고 최소 폭을 그만큼 줄입니다(기본 true = 표시). */
    /* v2.5.3 (v25300) — 다크 모드(document.documentElement data-theme='dark')를 네이티브 슬림바(HudBarForm)에도
       알려 색을 맞춥니다. 런처 v142 가 /win/hud-sync 의 theme 을 받아 hud-theme.txt 에 기억하고 바를 다시 칠합니다. */
    var body = { timer: { state: st, left: left, total: TMR.total || 0 },
                 timerOn: (CFG.timer !== false),
                 theme: (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'),
                 btns: hudBtnsPayload() };
    if(widthExplicitPending){
      body.width = Math.round(Number(CFG.width) || hudWidth());
      body.widthExplicit = true;
      body.userWidth = 1;
      widthExplicitPending = false;
      widthExplicitAt = Date.now();
    }
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' }) : { 'Content-Type': 'application/json' };
    nativeTimerAt = Date.now();
    lastSyncPosted = { timer: body.timer, timerOn: body.timerOn, theme: body.theme, btns: body.btns, width: body.width || null,
                       widthExplicit: !!body.widthExplicit, at: Date.now() };
    try{
      fetch(SYNC_URL, { method: 'POST', headers: hdr, body: JSON.stringify(body) })
        .then(function(res){ return (res && res.ok) ? res.json() : null; })
        .then(function(j){ if(j && j.ok && typeof j.barBw === 'number') adoptLauncherBw(j, true); })
        .catch(function(){});
    }catch(e){}
  }
  /* v2283 — 아래 패널 열기/닫기 요청은 한 번에 하나씩 '보낸 순서 그대로' 보냅니다.
     · 12-21 동료 제보: "주차누르다가 유심누르면 주차사이트만 떠잇네?"
     · 주차·유심 단추를 잇달아 누르면 한 번의 폴 응답에 액션 둘이 함께 와서 showDrop('park')→showDrop('usim') 이
       곧바로 두 개의 POST 를 동시에 쏩니다. 런처는 받은 순서대로 kind 를 바꾸므로 늦게 도착한 'park' 이 이겨
       주차 패널로 되돌아갈 수 있었습니다(취소 중간값은 마지막 값 하나만 남기고, 앞 요청의 응답 뒤에 보냅니다). */
  var panelPostBusy = false, panelPostQueue = [];
  function postHudPanel(open, kind){
    if(!nativeOn || !window.fetch) return;
    var msg = { open: !!open, kind: String(kind || '') };
    lastPanelPosted = { open: msg.open, kind: msg.kind, at: Date.now(), acked: false, msg: msg };
    panelPostQueue.push(msg);
    if(panelPostQueue.length > 1) panelPostQueue = [panelPostQueue[panelPostQueue.length - 1]];
    if(panelPostBusy) return;
    panelPostBusy = true;
    (function send(){
      if(!nativeOn){ panelPostBusy = false; panelPostQueue = []; return; }
      var m = panelPostQueue.shift();
      if(!m){ panelPostBusy = false; return; }
      var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' }) : { 'Content-Type': 'application/json' };
      try{
        fetch(PANEL_URL, { method: 'POST', headers: hdr, body: JSON.stringify(m) })
          .then(function(res){ return (res && res.ok) ? res.json() : null; }, function(){ return null; })
          .then(function(){
            try{ if(lastPanelPosted && lastPanelPosted.msg === m) lastPanelPosted.acked = true; }catch(e){}
            send();
          }, function(){ send(); });
      }catch(e){ send(); }
    })();
  }
  var lastPanelPosted = null, lastSyncPosted = null;
  function nativeTimerTouch(){ nativeTimerAt = Date.now(); }
  function nativeTimerAdd(sec){
    sec = parseInt(sec, 10) || 600;
    if(TMR.state === 'run' || TMR.state === 'pause') tmAdd(sec); else tmBegin(sec);
    nativeTimerTouch();
  }
  function runNativeFind(q){
    q = String(q || '').trim();
    if(!q || !isOn()) return;
    var code = usimCodeOf(q);
    if(code){ if(openUsimDrop(q)) return; }
    var tries = 0;
    (function step(){
      if(!isOn()) return;
      var m = findModel(q);
      if(m){ if(openRepairDrop(m.model)) return; }
      if(!repairList().length && tries++ < 10){ setTimeout(step, 200); return; }
      if(openSearchDrop(q)) return;
    })();
  }
  /* v2283 — 네이티브 바의 인라인 단추를 '다시' 누를 때는 같은 패널이 실제로 열려 있을 때만 닫습니다(토글).
     · 런처의 hudPanelKind 가 옛 값으로 남아 있으면([주차]를 누르면 열리는 게 아니라 패널이 닫히던 제보)처럼
       어깋날 때가 있어, 지금 웹이 보여 주는 패널(dropKind · tabPanelOn)을 기준으로 판정합니다. */
  function nativeInlineToggle(wantK){
    if(tabPanelOn) return false;                 /* 탭 화면(04 유용한 정보 등)이면 닫지 말고 그 패널로 전환 */
    if(!dropOn || nativeDropKindNorm(dropKind) !== wantK) return false;
    closeDrop();                                 /* postHudPanel(false) → 런처 Hide-HudPanel */
    return true;
  }
  function handleNativeAction(a){
    if(!a || !a.t || !isOn()) return;
    var t = String(a.t);
    if(t === 'tab'){
      var id = String(a.id || '');
      var kd = '';
      if(id === 'qv') kd = 'qv';
      else if(id === 'gs') kd = 'search';
      else if(id === 'memo') kd = 'memo';
      else if(id === 'calc') kd = 'calc';
      else if(id === 'park') kd = 'park';
      else if(id === 'usim' || id === 'usimcode') kd = 'usim';
      /* v2285 — 새 패널창이 부팅하며 런처 /win/state(panel=true·kind)로 이미 이 패널을 열었는데,
         그 창을 열게 한 바로 그 클릭의 액션이 폴 큐에 남아 곧바로 토글(닫기)로 처리되던 문제.
         복원 직후 처음 도착한 같은 종류의 인라인 단추 액션 하나만 중복으로 보고 건너뜁니다. */
      if(stateRestored){
        var dup = (!!kd && !stateRestored.used && kd === stateRestored.kind && (Date.now() - stateRestored.at) < 2500);
        stateRestored.used = true;
        if(dup) return;
      }
      if(id === 'qv'){ if(nativeInlineToggle('qv')) return; openQuickViewDrop(); }
      else if(id === 'gs'){ if(nativeInlineToggle('search')) return; openSearchDrop(''); }
      else if(id === 'memo'){ if(nativeInlineToggle('memo')) return; openMemoDrop(); }
      else if(id === 'calc'){ if(nativeInlineToggle('calc')) return; openCalcDrop(); }
      else if(id === 'park'){ if(nativeInlineToggle('park')) return; openParkDrop(); }
      else if(id === 'usim' || id === 'usimcode'){ if(nativeInlineToggle('usim')) return; openUsimHomeDrop(); }
      /* v2271 — 설정에서 바에 올린 커스텀 단추(수리비·발송·정보·QR·MBO·교육·타이머 …)는
         미니창으로 튀지 않고 아래 패널 안에서 그 탭 화면을 엽니다 */
      else runNativeTab(id);
      return;
    }
    if(t === 'find'){ runNativeFind(String(a.q || '')); return; }
    if(t === 'timerAdd'){ nativeTimerAdd(parseInt(a.sec, 10) || 600); return; }
    /* v2267 — 네이티브 타이머 직접 입력(분) → 웹 타이머도 그 분으로 새로 시작 */
    if(t === 'timerSet'){ tmBegin(parseInt(a.sec, 10) || 600); nativeTimerTouch(); return; }
    if(t === 'timerPause'){ tmPause(); nativeTimerTouch(); return; }
    if(t === 'timerResume'){ tmResume(); nativeTimerTouch(); return; }
    if(t === 'timerReset'){ if(TMR.state !== 'idle') tmClear(); nativeTimerTouch(); return; }
    if(t === 'gear'){ nativeGear(); return; }
    if(t === 'restore'){ nativeRestore(); return; }
    /* v2265 — ⚡퀵뷰 = 미니창 + 퀵뷰 모드. 런처가 Edge 창을 이미 미니창(376×572)으로 되돌렸습니다. */
    if(t === 'miniqv'){ openMiniQuickViewFromLauncher(); return; }
  }
  /* ══════════ v2265 — ⚡퀵뷰 미니창 전환(런처 → 웹) ══════════
     · 네이티브 바 [⚡퀵뷰] 는 아래 패널이 아니라 '미니창 + 현장 퀵 뷰(qvPanel · 감열 출력 포함)' 로 전환.
     · 이미 뜬 창이면 hud-poll 액션 miniqv, X 로 닫아 새 창이면 /win/state 의 quickview:true 로 들어옵니다.
     · HUD 상태를 벗고(next=미니창 화면) 잠깐 뒤 현장 퀵 뷰 패널을 엽니다. */
  var miniQvAt = 0, qvOpenT = 0;
  /* v2267 — window.__qv.open() 이 아직 준비 전이면 100ms 간격으로 최대 30회(3초) 재시도해 반드시 엽니다. */
  function openQvReliably(){
    var tries = 0;
    if(qvOpenT){ clearTimeout(qvOpenT); qvOpenT = 0; }
    function isQvOpen(){ try{ return !!(window.__qv && window.__qv.isOpen && window.__qv.isOpen()); }catch(e){ return false; } }
    function step(){
      qvOpenT = 0;
      if(isOn()) return;                 /* 그새 슬림바로 돌아왔으면 열지 않음 */
      if(isQvOpen()) return;
      try{
        if(window.__qv && window.__qv.open){ window.__qv.open(); }
        else { var qb = document.getElementById('qvTopBtn'); if(qb) qb.click(); }
      }catch(e){}
      if(isQvOpen()) return;
      if(++tries < 30) qvOpenT = setTimeout(step, 100);
    }
    setTimeout(step, 150);
  }
  function openMiniQuickViewFromLauncher(){
    var now = Date.now();
    if(miniQvAt && (now - miniQvAt) < 800) return;
    miniQvAt = now;
    /* v2267 — 슬림바를 직접 나갔다 — 영구 표식 + 60초 차단. [▬ 슬림바](force) 전에는 자동 hud 진입 0. */
    userLeftHud();
    /* v2266 — 가장 먼저 HUD 클래스 3종 제거 · 120ms hud-poll 즉시 중단 · 자동 hud 요청 차단(미니↔hud 경합 차단) */
    try{ document.body.classList.remove('hud-on'); }catch(e){}
    try{ document.body.classList.remove('hud-native'); }catch(e){}
    try{ document.body.classList.remove('hud-panel'); }catch(e){}
    try{ document.documentElement.classList.remove('hud-on'); }catch(e){}
    stopNativePoll();
    try{ leaveHudLocal(); }catch(e){}
    prevMode = 'mini';
    openQvReliably();
  }
  function leaveHudLocal(){
    /* v2267 — 슬림바를 직접 나감 — 영구 표식(window.__hudUserLeft) + 60초 차단 */
    userLeftHud();
    /* v2266 — 가장 먼저: hud-on · hud-native · hud-panel 제거 + pollHudNative 120ms 폴 즉시 clearInterval + 5초 자동 hud 차단 */
    dropHudNow();
    blockAutoHud(60000);
    cancelHudWork();
    on = false;
    tempOn = false;
    dropOn = false;
    if(hdPark) hdParkStop();   /* v2298 */
    calibReset();
    if(rsDrag){ rsDrag = null; }
    if(bar.classList) bar.classList.remove('rs-drag');
    document.body.classList.remove('hud-open');
    document.body.classList.remove('hud-temp');
    document.body.classList.remove('hud-on');
    try{ document.documentElement.classList.remove('hud-on'); }catch(e){}
    toggle.classList.remove('on');
    toggle.setAttribute('aria-pressed', 'false');
    stopTick();
    try{ bar.setAttribute('aria-hidden', 'true'); }catch(e){}
    disableNativeLocal();
  }
  function nativeGear(){
    userLeftHud();
    leaveHudLocal();
    setTimeout(function(){
      try{ if(typeof openCfgSafe === 'function') openCfgSafe(true); else openCfgFromBar(); }catch(e){}
    }, 80);
  }
  function nativeRestore(){
    /* v2267 — restore 액션: 슬림바를 직접 나갔다는 영구 표식 + 60초 차단 */
    userLeftHud();
    /* v2266 — restore 액션: 가장 먼저 HUD 클래스 3종 제거 · 120ms 폴 즉시 중단 · 자동 hud 요청 차단 */
    try{ document.body.classList.remove('hud-on'); }catch(e){}
    try{ document.body.classList.remove('hud-native'); }catch(e){}
    try{ document.body.classList.remove('hud-panel'); }catch(e){}
    try{ document.documentElement.classList.remove('hud-on'); }catch(e){}
    stopNativePoll();
    blockAutoHud(60000);
    leaveHudLocal();
    prevMode = 'mini';
  }

  /* ── 런처에 창 모드 전환 요청
        hud → 창 안쪽 설정 폭 × 높이(v2235 height: 결과 패널이면 220·420, 슬림바면 32)
        full·mini → 그 모드의 원래 크기 ── */
  function askLauncher(mode, h, calib, tbAdj, force){
    return new Promise(function(resolve){
      if(!window.fetch){ resolve(null); return; }
      /* v2266 — 전환 직후 5초간 자동 hud 요청 금지(명시적 사용자 요청 force 만 통과) — 미니↔hud 경합 차단 */
      /* v2267 — window.__hudUserLeft 가 선 뒤에는 force 없이 절대 hud 로 돌아가지 않습니다(영구 잠금). */
      if(mode === 'hud' && !force && autoHudBlocked()){ resolve(null); return; }
      if(mode === 'hud' && force){ window.__hudUserLeft = false; suppressAutoHudUntil = 0; }   /* v2267 — [▬ 슬림바] 직접 클릭만 잠금 해제 */
      /* v2243 — 한 번에 한 요청만: 아직 응답을 기다리는 지난 창 요청은 즉시 끊습니다(마지막 것이 이깁니다) */
      if(modeCtrl){ try{ modeCtrl.abort(); }catch(e){} modeCtrl = null; }
      var gen = hudGen;
      var ctrl = null;
      try{ if(window.AbortController) ctrl = new AbortController(); }catch(e){ ctrl = null; }
      modeCtrl = ctrl;
      var timer = ctrl ? setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 1200) : null;
      var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                     : { 'Content-Type': 'application/json' };
      var body = { mode: mode };
      if(mode === 'hud' && force) body.force = true;   /* v2266 — 사용자가 직접 누른 [▬ 슬림바] 명시적 요청 */
      var wantH = 0;
      if(mode === 'hud'){
        /* v2237 — 설정 기본값이 아니라 '내가 마지막으로 맞춰 둔 폭'. 런처가 받는 범위(420~1600)로만 보냅니다.
           v2280 — 네이티브 슬림바(nativeOn)에서는 width 를 싣지 않습니다: 런처 v136 이 winpos-hud.txt 의
           저장 폭(손잡이로 줄인 788 등)을 우선하므로, 기본 940 이 그 폭을 덮어쓰지 않게 합니다. */
        if(!nativeOn) body.width = Math.max(W_MIN, Math.min(W_MAX, hudWidth()));
        var hh = num(h, H_BAR, 640);   /* v2235 — 결과 패널 높이(32 ~ 640, 기본 32) */
        wantH = isFinite(hh) ? hh : H_BAR;
        body.height = wantH;
        /* v2240 — Edge 앱 창이 클라이언트 맨 위에 그리는 자기 타이틀바 높이를 재도록
           지금 화면의 안쪽 높이·바깥 높이·배율을 함께 보냅니다(런처 v110 이 위쪽을 잘라냅니다). */
        body.innerH = Math.round(window.innerHeight || 0);
        body.outerH = Math.round(window.outerHeight || 0);
        body.dpr = Math.round((window.devicePixelRatio || 1) * 100) / 100;
        if(calib) body.calib = 1;      /* 높이 되맞춤 요청(한 번만) */
        /* v2254 — 바(#hudBar)의 실제 자리·높이를 함께 보냅니다. 런처(v120)는 클라이언트 위에서
           `Edge 타이틀바 + barTop` 만큼 잘라내고 딱 `barH`(+아래 2px 안전)만 남깁니다 —
           슬림바 위·아래에 빈 창 여백이 남지 않습니다(승규 님 `위아래폭이 너무 큰데…`). */
        var br = null;
        try{ br = bar ? bar.getBoundingClientRect() : null; }catch(e){ br = null; }
        body.barTop = br ? Math.max(0, Math.round(br.top)) : 0;
        body.barH = br ? Math.max(0, Math.round(br.height)) : H_BAR;
        /* v2252 — 창이 목표보다 짧게 나왔을 때(런처가 '테두리'를 outer 에 안 넣는 PC) 딱 한 번
           '자를 양(tb)을 이만큼 더 내려라'를 함께 보냅니다. */
        if(tbAdj) body.tbAdj = Math.round(tbAdj);
        /* v2243 — [📌] 항상 위 선택을 같은 요청에 실어 보냅니다(따로 /win/topmost 를 쏘지 않음) */
        body.topMost = (CFG.top !== false);
        wLockT = Date.now() + 900;     /* 이 요청으로 바뀌는 폭은 '사용자가 맞춘 폭'으로 재지 않습니다 */
        lastHudAskAt = Date.now();     /* v2257 — 창을 막 바꾼 직후에는 '혼자 커짐' 감시가 끼어들지 않게 */
      }
      var opt = { method: 'POST', headers: hdr, body: JSON.stringify(body) };
      if(ctrl) opt.signal = ctrl.signal;
      if(mode === 'hud') lastHudAskAt = Date.now();
      fetch(MODE_URL, opt)
        .then(function(res){ if(timer) clearTimeout(timer); return (res && res.ok) ? res.json() : null; })
        .then(function(j){
          if(modeCtrl === ctrl) modeCtrl = null;
          if(gen !== hudGen){ resolve(null); return; }   /* 그 사이 껐다 켰다 했으면 이 응답은 버립니다 */
          /* v2262 — 런처의 슬림바 상태(hudOn)를 응답 성공으로 맞춰 둡니다(재동기화 판단·드래그 가드) */
          if(j && j.ok){ LAUNCH.hud = (mode === 'hud'); if(mode === 'hud'){ LAUNCH.mode = 'hud'; LAUNCH.native = (j.native === true); LAUNCH.panel = (j.panel === true); LAUNCH.panelKind = String(j.panelKind || ''); } }
          /* v2280 — 런처가 알려 준 실제 바 폭(barBw)을 설정에 조용히 맞춥니다(940 으로 덮어쓰지 않음) */
          if(j && j.ok && mode === 'hud' && typeof j.barBw === 'number'){ adoptLauncherBw(j); }
          resolve((j && j.ok) ? j : null);
          /* v2263 — 네이티브 슬림바(HudBarForm)면 Edge 창 높이 보정(refit·calib)은 필요 없습니다(Edge 는 패널 전용) */
          if(mode === 'hud' && j && j.native === true) return;
          /* v2240 — 창을 바꾼 뒤 '안쪽 높이'가 요청값과 3px 넘게 다르면 한 번 더 맞춥니다.
             (화면 배율·Edge 확대가 달라도 슬림바 32px·결과 패널 420px 이 정확해집니다) */
          /* v2252 — 런처 v118 은 위 크롬(calib)으로 창 높이를 정확히 잡습니다. 그때는 비율로 다시
             맞추는 옛 되맞춤(refit)이 오히려 창을 줄였다 늘렸다 하므로 건너뜁니다(짧게 나오는 PC 는
             shortBarCheck 가 tbAdj 로 한 번에 바로잡습니다). 옛 런처(v110~v117)는 예전 그대로. */
          if(mode === 'hud' && !calib && wantH && !launcher118()) refitHudHeight(wantH, 0, gen);
          if(mode === 'hud' && calib) shortBarCheck(gen);
        })
        .catch(function(){
          if(timer) clearTimeout(timer);
          if(modeCtrl === ctrl) modeCtrl = null;
          resolve(null);
        });
    });
  }

  /* v2240 — 요청한 높이와 실제 안쪽 높이가 다르면 그 비율만큼 다시 요청합니다(한 번만).
     · 런처가 창을 옮기고 나서 화면이 다시 그려질 틈을 조금 준 뒤에 잽니다.
     · 많이 어긋나면(창이 아직 안 바뀌었을 수 있음) 조금 기다렸다 다시 재고, 그래도 이상하면
       건드리지 않습니다 — 32px 짜리 창에 420px 패널을 요청하는 식으로 크게 튀지 않게. */
  function refitHudHeight(want, tries, gen){
    tries = tries || 0;
    if(gen === undefined) gen = hudGen;
    if(gen !== hudGen) return;              /* v2243 — 지난 세대의 되맞춤은 예약조차 하지 않습니다 */
    if(refitT){ clearTimeout(refitT); refitT = 0; }
    refitT = setTimeout(function(){
      refitT = 0;
      if(gen !== hudGen) return;            /* 그 사이 껐다 켰다 함 — 지난 값으로 창을 건드리지 않습니다 */
      if(!isOn()) return;
      /* 그 사이에 패널을 열거나 닫았으면 그 요청이 맞습니다 — 지난 값으로는 되맞추지 않습니다 */
      var curWant = dropOn ? dropH : H_BAR;
      if(want !== curWant) return;
      var got = Math.round(window.innerHeight || 0);
      if(!got || Math.abs(got - want) < 3) return;
      var ratio = got / want;
      if((ratio > 1.45 || ratio < 0.7) && tries < 2){ refitHudHeight(want, tries + 1, gen); return; }
      if(ratio > 1.45 || ratio < 0.7) return;      /* 아직 창이 안 바뀐 것 같습니다 — 그대로 둡니다 */
      var h2 = Math.round(want / ratio);
      h2 = Math.max(H_BAR, Math.min(640, h2));
      if(Math.abs(h2 - want) < 2) return;          /* 이미 충분히 가깝습니다 */
      askLauncher('hud', h2, true);
    }, tries ? 320 : 160);
  }

  /* ── 켜기 — keepPrev: 잠깐 펼쳤다 돌아올 때는 '들어가기 전 모드'를 그대로 둡니다(v2235)
     v2240 — 런처 버전을 먼저 확인합니다. 옛 런처(v109 이하)는 Edge 타이틀바를 잘라내지 못해
     '타이틀바만 남은 32px 창'이 되고, 그 상태에서는 바의 단추도 누를 수 없어 되돌리기 어렵습니다.
     그래서 그때는 창을 줄이지 않고 안내만 합니다(위젯이 없으면 — 폰·브라우저 — 그대로 켭니다). ── */
  function enter(keepPrev, force){
    if(on || entering) return;
    /* v2267 — 사용자가 슬림바를 직접 나간 뒤(window.__hudUserLeft)에는 [▬ 슬림바] 등 명시적 force 없이는 자동 진입 금지 */
    if(window.__hudUserLeft && !force) return;
    /* v2243 — 새 세대: 지난 되맞춤·대기 중 요청·이어 열기 타이머를 모두 취소합니다 */
    var gen = cancelHudWork();
    entering = true;
    /* v2247 — 캐시가 '미연결(!ok)'이면 방금 뜬 런처를 놓치지 않게 수동 클릭 때 한 번 더 확인합니다.
       정상(v110+) 캐시는 그대로(10분) 써서 렉이 늘지 않게 합니다. */
    var probeForce = !!(LAUNCH.checked && !LAUNCH.ok);
    probeLauncher(probeForce).then(function(L){
      if(gen !== hudGen) return;       /* 확인하는 사이 껐다 켰다 했으면 이 요청은 버립니다 */
      entering = false;
      if(L.ok && ((parseInt(L.ver, 10) || 0) < LVER_MIN)){ oldLauncherBlock(L.ver || 0); return; }
      doEnter(keepPrev, gen, force);
    });
  }

  /* ══════════ v2257 — F2 찾기 칸 활성화 · 슬림바 '혼자 커짐' 자동 복구 ══════════ */
  function focusHudInput(){
    if(!findIn) return false;
    try{ findIn.focus(); }catch(e){}
    try{ findIn.select(); }catch(e){}
    /* v2261 — 포커스가 아직 안 들어왔으면(Edge 창이 막 앞으로 온 순간 focus 가 씹힘) 60ms 뒤 한 번 더 확인 */
    setTimeout(function(){
      try{
        if(!isOn()) return;
        if(document.activeElement !== findIn){ findIn.focus(); findIn.select(); }
      }catch(e){}
    }, 60);
    return true;
  }
  function focusFindInput(){
    return focusHudInput();
  }
  /* ══════════ v2262 — 업데이트 재시작 뒤 슬림바 상태 재동기화 ══════════
     · 런처가 자동 업데이트로 새 판으로 다시 뜨면 $script:hudOn = $false 에서 시작합니다.
       웹 페이지는 그대로 살아 body.hud-on 이라 [📌] 항상 위 · 드래그 · F1 핫키 · 창 영역이 전부 꺼졌습니다.
     · 120ms 확인 타이머가 /win/state 의 hud:false(런처 v128+) 를 보면 슬림바 요청(askLauncher hud + calib)을
       한 번 더 보내 새 런처의 hudOn · Set-CalcWindowRgn · Start-HudF2Hotkey · 항상 위를 즉시 되살립니다.
     · 1.5초 쿨다운 — 응답 전 반복 전송·무한 루프 방지. */
  var hudSyncAt = 0, hudSyncP = null;
  function syncLauncherHud(force){
    if(!isOn()) return Promise.resolve(false);
    if(!window.fetch) return Promise.resolve(false);
    if(autoHudBlocked()) return Promise.resolve(false);   /* v2266 — 전환 직후 5초 자동 hud 요청 금지 */
    if(hudSyncP) return hudSyncP;   /* 이미 보내는 중 — 그 응답을 기다립니다(중복 전송 0) */
    var now = Date.now();
    if(!force && hudSyncAt && (now - hudSyncAt) < 1500) return Promise.resolve(false);
    hudSyncAt = now;
    LAUNCH.hud = true;              /* 보내는 동안 되풀이하지 않게 낙관적으로 표시 */
    if(window.console && console.warn){
      console.warn('[hud] 런처 슬림바 상태(hud:false) 감지 — hud 요청을 다시 보냅니다(업데이트 재시작 재동기화)');
    }
    /* v2284 — 웹은 슬림바(on)인데 런처가 hudOn 을 잃었을 때(업데이트 재시작)는 사용자가 이미 슬림바 안에 있으므로
       force:true 로 복원합니다 — 전환 직후 3초 잠금·영구 잠금(autoHudBlocked)에 막혀 첫 클릭을 기다리던 일을 없앱니다. */
    hudSyncP = askLauncher('hud', dropOn ? dropH : H_BAR, true, undefined, true).then(function(j){
      hudSyncP = null;
      if(j && j.ok && j.native === true){ enableNative(j); }
      if(j && j.ok && window.console && console.info){
        console.info('[hud] 슬림바 재동기화 완료 — 런처 hudOn·창 영역·핫키·항상 위 복원');
      }
      return !!(j && j.ok);
    }, function(){ hudSyncP = null; return false; });
    return hudSyncP;
  }
  /* 런처 v124 가 F2 핫키를 받으면 /win/state 의 f2:true(1회 소비)를 남깁니다 — 슬림바 동안 120ms 마다 확인 */
  function pollLauncherF2(){
    if(nativeOn){ stopF2Watch(); return; }
    if(!isOn()){ stopF2Watch(); return; }
    if(f2Busy) return;
    if(!(LAUNCH.checked && LAUNCH.ok)) return;
    if(!window.fetch) return;
    f2Busy = true;
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({}) : {};
    fetch(STATE_URL, { method: 'GET', headers: hdr, cache: 'no-store' })
      .then(function(res){ return (res && res.ok) ? res.json() : null; })
      .then(function(j){
        f2Busy = false;
        if(!j) return;
        /* v2262 — 런처가 업데이트 재시작으로 hudOn 을 잃었으면(hud:false) 슬림바 상태를 즉시 재동기화 */
        if(typeof j.hud === 'boolean'){
          if(j.hud === false){ LAUNCH.hud = false; if(isOn()) syncLauncherHud(false); }
          else { LAUNCH.hud = true; }
        }
        if(j.f2 === true || j.f2 === 1 || j.f2 === 'true') focusFindInput();
      })
      .catch(function(){ f2Busy = false; });
  }
  function startF2Watch(){
    if(f2Timer) return;
    f2Timer = setInterval(pollLauncherF2, 120);
  }
  function stopF2Watch(){
    if(f2Timer){ clearInterval(f2Timer); f2Timer = 0; }
    if(f2FocusBurst){ clearTimeout(f2FocusBurst); f2FocusBurst = 0; }
    f2Busy = false;
  }
  function f2FocusCheck(){
    /* 창이 막 앞으로 오면 그 즉시 + 80ms 간격으로 몇 번 더 확인(핫키가 늦게 닿는 경우까지) */
    pollLauncherF2();
    if(f2FocusBurst){ clearTimeout(f2FocusBurst); f2FocusBurst = 0; }
    var n = 0;
    (function again(){
      if(++n > 4 || !isOn()) return;
      f2FocusBurst = setTimeout(function(){ pollLauncherF2(); again(); }, 80);
    })();
  }
  /* '혼자 커짐' — 슬림바 1줄 상태(!dropOn)에서 창 안쪽이 80px 이상으로 커지면 580×19 한 줄로 되돌립니다.
     (런처 업데이트 재시작·외부 복원으로 창만 미니 크기 376×572 로 커진 경우) */
  function hudGuardCheck(){
    if(!isOn() || tempOn || dropOn) return;
    if(autoHudBlocked()) return;            /* v2266 — 전환 직후 5초간 '혼자 커짐' 감시의 hud 요청 금지 */
    if(shrinkBusy) return;
    if(Date.now() - lastHudAskAt < 1200) return;
    var ih = Math.round(window.innerHeight || 0);
    if(ih < 80) return;
    if(!(LAUNCH.checked && LAUNCH.ok)) return;
    shrinkBusy = true;
    lastHudAskAt = Date.now();
    if(window.console && console.warn){
      console.warn('[hud] 창이 혼자 커졌습니다(innerH ' + ih + 'px) — 570×21 한 줄 슬림바로 되돌립니다');
    }
    var g = hudGen;
    var small = (ih <= H_BAR + 48);
    askLauncher('hud', H_BAR, small).then(function(){
      shrinkBusy = false;
      if(g !== hudGen || !isOn()) return;
      layout(); measureWidth();
      calibChrome(g);
    });
  }
  function startHudWatches(){
    startF2Watch();
    if(!hudGuardT) hudGuardT = setInterval(hudGuardCheck, 500);
  }
  function stopHudWatches(){
    stopF2Watch();
    if(hudGuardT){ clearInterval(hudGuardT); hudGuardT = 0; }
    shrinkBusy = false;
  }

  /* v2243 — 세대를 올리고 이전 세대가 남긴 타이머·요청을 즉시 정리합니다. */
  function cancelHudWork(){
    hudGen++;
    if(modeCtrl){ try{ modeCtrl.abort(); }catch(e){} modeCtrl = null; }
    if(refitT){ clearTimeout(refitT); refitT = 0; }
    if(verifyT){ clearTimeout(verifyT); verifyT = 0; }   /* v2251 — 지난 세대의 확인 예약도 취소 */
    if(chromeT){ clearTimeout(chromeT); chromeT = 0; }   /* v2252 — 지난 세대의 calib 예약도 취소 */
    if(rsT){ clearTimeout(rsT); rsT = 0; }               /* v2252 — 지난 세대의 폭 요청도 취소 */
    if(leaveT){ clearTimeout(leaveT); leaveT = 0; }
    if(busyT){ clearTimeout(busyT); busyT = 0; }
    stopHudWatches();                                    /* v2257 — F2 확인·혼자 커짐 감시도 멈춤 */
    busy = false;
    entering = false;
    return hudGen;
  }

  /* v2240 — 옛 런처면 슬림바를 켜지 않고, 어떻게 올리는지 알려 줍니다 */
  function oldLauncherBlock(ver){
    toast('위젯 런처가 v' + ver + ' 이라 슬림바가 화면에 보이지 않습니다 — 트레이 아이콘 우클릭 → [업데이트 확인] 으로 v' +
      LVER_MIN + ' 으로 올린 뒤 다시 눌러 주세요', 6500);
    lastOldVer = ver;
  }

  function doEnter(keepPrev, gen, force){
    if(on) return;
    if(gen !== undefined && gen !== hudGen) return;
    busy = true;
    on = true;
    tempOn = false;
    document.body.classList.remove('hud-temp');
    if(!keepPrev) prevMode = isMiniNow() ? 'mini' : 'full';
    document.body.classList.add('hud-on');
    /* v2252 — 창 바탕(html)까지 슬림바와 같은 밝은 색으로 — 창과 화면 사이 틈이 검게 보이지 않게 */
    try{ document.documentElement.classList.add('hud-on'); }catch(e){}
    toggle.classList.add('on');
    toggle.setAttribute('aria-pressed', 'true');
    applyCfg();
    paint();
    startTick();
    if(btnRestore){ try{ btnRestore.focus({ preventScroll: true }); }catch(e){} }
    var g = (gen === undefined) ? hudGen : gen;
    /* v2243 — [📌] 항상 위는 이 요청(topMost)에 함께 실려 한 번에 끝납니다 */
    askLauncher('hud', H_BAR, undefined, undefined, !!force).then(function(j){
      if(g !== hudGen) return;
      busy = false;
      /* v2263 — 런처 v129 네이티브 슬림바(HudBarForm) — 웹 #hudBar 숨김 · 아래 Edge 패널만 · hud-poll 시작 */
      if(j && j.native === true){ enableNative(j); return; }
      layout(); measureWidth();
      /* v2251 — 창이 바뀐 '뒤'에 실제로 한 줄 바가 맨 위에 보이는지 한 번 더 봅니다 */
      verifyHudBar(g);
      /* v2252 — 그리고 Edge 타이틀바 두께를 재어 런처(v118)에 알려 줍니다(정확히 그만큼만 자름) */
      calibChrome(g);
    });
    startHudWatches();                                   /* v2257 — F2 확인(150ms) · 혼자 커짐 감시(500ms) */
    if(busyT) clearTimeout(busyT);
    busyT = setTimeout(function(){ busyT = 0; busy = false; }, 400);
  }

  /* ══════════ v2251 — 슬림바가 '정말 맨 위에' 보이는지 확인 ══════════
     승규 님 12-18 로그(`위 크롬 120px[web] · 위 잘라냄 113 · 테두리 7x0`)처럼 런처가 위 크롬을
     잘못 잡으면 창 위쪽을 113px 잘라 내 #hudBar 가 통째로 사라지고 아래 엉뚱한 영역만 남았습니다.
     · 런처 v117 이 그 값을 48 CSS px 로 막지만, 옛 런처(v110~v116)나 다른 배율에서도 남지 않게
       웹에서 창이 바뀐 뒤 한 번 더 봅니다. 런처가 응답했는데도 창 안쪽이 한 줄 바보다 훨씬 크거나
       (밀려 내려간 경우), #hudBar 가 화면 안에 없다면 그 자리에서 한 번만 높이를 되맞춥니다.
     · 두 번 이상 쫓지 않습니다 — 지난 세대마다 한 번뿐입니다(깜빡임·왕복 방지). */
  function verifyHudBar(gen){
    if(gen === undefined) gen = hudGen;
    if(verifyT){ clearTimeout(verifyT); verifyT = 0; }
    verifyT = setTimeout(function(){
      verifyT = 0;
      if(gen !== hudGen || !isOn()) return;
      if(autoHudBlocked()) return;           /* v2266 — 전환 직후 5초간 자동 hud 금지 */
      if(dropOn) return;                    /* 결과 패널·퀵뷰가 열렸으면 그 높이가 정답입니다 */
      if(!document.body.classList.contains('hud-on')){
        try{ document.body.classList.add('hud-on'); }catch(e){}
      }
      var r = null;
      try{ r = bar ? bar.getBoundingClientRect() : null; }catch(e){ r = null; }
      var ih = Math.round(window.innerHeight || 0);
      var barH = Math.round(r ? r.height : 0);
      var outOfView = !r || barH < 8 || r.bottom > ih + 2 || r.top < -1;
      /* 창 안쪽이 32px 바보다 훨씬 크면 런처가 위를 잘라 바가 밀려났을 수 있습니다 */
      var tooTall = ih > H_BAR + 48;
      if(!outOfView && !tooTall) return;
      if(verifyDone === hudGen) return;
      verifyDone = hudGen;
      if(window.console && console.warn){
        console.warn('[hud] 한 줄 바가 맨 위에 보이지 않습니다 — 높이를 한 번 다시 맞춥니다',
          { barTop: r ? Math.round(r.top) : -1, barH: barH, innerH: ih });
      }
      /* v2257 — 창이 아직 바보다 훨씬 클 때(잔여값)는 그 inner/outer 를 calib 으로 보내지 않습니다 */
      askLauncher('hud', H_BAR, (ih <= H_BAR + 48));
    }, 260);
  }

  /* v2252 — 런처 v118 이상인가(calib·/win/resize 를 이해하는 판) */
  function launcher118(){
    return !!(LAUNCH.checked && LAUNCH.ok && (parseInt(LAUNCH.ver, 10) || 0) >= 118);
  }
  /* v2254 — 런처 v120 이상인가(barTop·barH 로 '바 띠'만 정확히 남기는 판) */
  function launcher120(){
    return !!(LAUNCH.checked && LAUNCH.ok && (parseInt(LAUNCH.ver, 10) || 0) >= 120);
  }

  /* ══════════ v2252 — Edge 자체 타이틀바 두께(calib) ══════════
     승규 님 12-18 사진: 슬림바를 켜면 Edge 타이틀바(『똑똑수첩 — □ ✕』)만 한 줄 남고 검색창·단추는
     사라졌습니다. 보더리스(WS_POPUP) 뒤에도 Edge 는 클라이언트 맨 위 34~38 CSS px 에 자기 타이틀바를
     직접 그리는데, v117 런처는 그 두께를 비클라이언트(7px)로만 재서 창을 32+7 로 짧게 잡았습니다.
     · 창이 '바뀐 뒤'에 재야 정확합니다 — 그때의 window.outerHeight − window.innerHeight 가 곧
       '테두리 + Edge 타이틀바'입니다(보더리스라 제목 표시줄 두께는 이미 빠져 있음).
     · 이 값을 calib:1 로 한 번 보내면 런처(v118)가 창 높이를 '웹 높이 + 그 두께'로 다시 잡고
       위를 딱 그만큼만 잘라 냅니다 — 화면에는 오직 한 줄 바만 남습니다.
     · 세대(hudGen)마다 한 번, 잰 값이 지난번과 같으면 보내지 않습니다(왕복·깜박임 방지). */
  /* v2257 — 첫 진입 잘림 수정: 첫 요청 직후에는 창이 아직 큰 상태(로그 inner 486/outer 573 css)라
     outer−inner 가 87 처럼 48 을 넘습니다. 그 값은 '창 잔여값'이므로 버리고, 창이 실제로 줄어든 뒤
     (innerHeight 가 바 높이 근처) 다시 잰 outer−inner 로 calib:1 을 보냅니다. 최대 8회(70~240ms 간격). */
  function calibChrome(gen, tries){
    if(gen === undefined) gen = hudGen;
    tries = tries || 0;
    if(autoHudBlocked()) return;          /* v2266 — 전환 직후 5초간 자동 hud 금지 */
    if(chromeT){ clearTimeout(chromeT); chromeT = 0; }
    chromeT = setTimeout(function(){
      chromeT = 0;
      if(gen !== hudGen || !isOn()) return;
      if(autoHudBlocked()) return;
      /* 런처 v118 부터 calib 을 이해합니다 — 옛 런처·브라우저에는 보내지 않습니다(錬된 요청 방지) */
      if(!(LAUNCH.checked && LAUNCH.ok && (parseInt(LAUNCH.ver, 10) || 0) >= RS_MIN_VER)) return;
      var ih = Math.round(window.innerHeight || 0);
      var oh = Math.round(window.outerHeight || 0);
      if(!ih || !oh) return;
      var wantH = dropOn ? dropH : H_BAR;
      if(ih > wantH + 48 || ih < 8){
        /* 창이 아직 바 크기로 줄지 않았습니다(큰 창 잔여값) — 잠깐 뒤 다시 잽니다 */
        if(tries < 8) calibChrome(gen, tries + 1);
        return;
      }
      var d = oh - ih;
      /* v2260 — WS_POPUP Edge 창은 outer−inner 를 7px 로 보고합니다(측정 오류). 14 CSS px 미만이면
         calib:1 을 보내지 않습니다 — 보냈다가 런처가 위 크롬을 7px 로 덮어쓰면 위쪽 흰 공백(~30px)이 생깁니다. */
      if(d < 14){ if(window.console && console.info){ console.info('[hud] outer−inner ' + d + 'px (<14) — WS_POPUP 측정 오류이므로 calib 을 보내지 않습니다'); } return; }
      if(d < 0 || d > 48) return;                   /* 잴 수 없는 값 — 그대로 둡니다 */
      if(d === chromeLast) return;                  /* 이미 이 값으로 맞췄습니다 */
      chromeLast = d;
      askLauncher('hud', wantH, true);
    }, tries ? Math.min(240, 70 + tries * 30) : 140);
  }
  /* 슬림바 밖으로 나가면 다음에 다시 재도록 */
  function calibReset(){ if(chromeT){ clearTimeout(chromeT); chromeT = 0; } chromeLast = -1; }

  /* ══════════ v2252 — 창이 목표(32px)보다 짧게 나왔을 때 한 번만 되맞춤 ══════════
     런처 v118 은 창 높이를 '웹 높이 + 위 크롬(outer−inner)'로 잡습니다. PC 에 따라 outer 가 창 테두리를
     빼고 보고하면 그만큼 창이 짧아져 한 줄 바의 아래가 잘릴 수 있습니다(7px 정도).
     · 그 경우에만(창 안쪽이 바보다 2px 넘게 짧을 때) '자를 양(tb)도 같은 만큼 내려라(tbAdj)'를 실어
       한 번 더 요청합니다 — 화면에는 정확히 32px 바가 남습니다.
     · 정상 PC 에서는 창 안쪽이 32px 그대로라 이 요청이 나가지 않습니다(왕복 0회). */
  var shortDone = -1;
  function shortBarCheck(gen){
    if(gen === undefined) gen = hudGen;
    setTimeout(function(){
      if(gen !== hudGen || !isOn() || dropOn) return;
      if(autoHudBlocked()) return;          /* v2266 — 전환 직후 5초간 자동 hud 금지 */
      var ih = Math.round(window.innerHeight || 0);
      if(!ih) return;
      var need = H_BAR - ih;
      if(Math.abs(need) < 2 || Math.abs(need) > 24) return;   /* 정상이거나 잴 수 없는 값 */
      if(shortDone === hudGen) return;
      shortDone = hudGen;
      verifyDone = hudGen;            /* verifyHudBar 가 32 로 되돌려 싸우지 않게 */
      if(window.console && console.info){ console.info('[hud] 창 안쪽이 ' + ih + 'px — 높이를 ' + need + 'px 만큼 다시 맞춥니다'); }
      askLauncher('hud', H_BAR + need, true, need);
    }, 200);
  }

  /* ══════════ v2247 — '처음부터 슬림바로 시작' 부팅 대기 ══════════
     승규 님 12-18 아침 사진: 위젯을 열자 0.9초 만에 enter() 가 돌았지만 PC 위젯(런처 47391)이
     아직 뜨기 전이라 확인이 실패(!ok)했고, 그런데도 doEnter() 가 body.hud-on 을 켜 웹만 한 줄로
     줄고 창(380×600)과 Windows 타이틀바는 그대로 남은 하얀 사각형이 됐습니다.
     · CFG.start 가 켜져 있으면 런처가 응답(L.ok)할 때까지 600ms 간격으로 최대 10초(약 16회) 기다립니다.
     · 응답한 런처가 v110 미만이면 화면을 줄이지 않고 oldLauncherBlock + autoLauncherUpdate('boot').
     · 10초 동안 전혀 응답이 없을 때(폰·브라우저)만 브라우저 전용 슬림바(doEnter)로 들어갑니다. */
  function bootStartSlimbar(){
    if(!CFG.start) return;
    /* v2285 — '처음부터 슬림바로 시작' 부팅은 어차피 slimbar 로 간다 — [지금 적용] 복귀 표식을 여기서 소비해,
       이 경로에서 표식이 소비되지 않고 남아 나중에 일반 새로고침 때 슬림바가 저절로 켜지던 일을 없앱니다. */
    readHudResume();
    var started = Date.now(), tries = 0;
    function step(){
      if(!CFG.start || isOn() || entering) return;
      tries++;
      probeLauncher(true).then(function(L){
        if(!CFG.start || isOn() || entering) return;
        if(L.ok){
          /* v2265 — 런처가 ⚡퀵뷰 → 미니창 + 퀵뷰 모드로 띄운 새 창이면 슬림바로 들어가지 않고 퀵뷰를 엽니다. */
          if(L.qv === true){ L.qv = false; openMiniQuickViewFromLauncher(); return; }
          if((parseInt(L.ver, 10) || 0) < LVER_MIN){
            oldLauncherBlock(L.ver || 0);
            try{ autoLauncherUpdate('boot'); }catch(e){}
            return;                       /* 구버전 런처 — 절대 화면을 줄이지 않습니다 */
          }
          enter();                        /* 방금 확인한 정상 런처 — 캐시로 바로 진입 */
          return;
        }
        if(tries >= BOOT_MAX_TRY || (Date.now() - started) >= BOOT_WAIT_MS){
          if(!CFG.start || isOn() || entering) return;
          var gen = cancelHudWork();
          doEnter(false, gen);            /* 폰·브라우저 전용 슬림바 */
          return;
        }
        setTimeout(step, BOOT_GAP_MS);
      });
    }
    setTimeout(step, BOOT_GAP_MS);
  }

  /* v2264 — 패널용 Edge 창이 새로 부팅했을 때: '처음부터 슬림바로 시작' 설정과 무관하게
     런처 /win/state 가 native:true · hud:true · panel:true 를 주면 바로 네이티브 패널 모드로 들어갑니다.
     (런처가 아래 패널을 열려고 새 Edge 창을 띄웠는데 웹이 일반 화면으로 뜨는 것을 막습니다.) */
  /* v2284 — [지금 적용]/새로고침으로 페이지가 새로 열리기 직전, 슬림바였다면 그 표식을 남겨 둡니다
     (sessionStorage 'sangrokHudResumeAfterReload': 'native' | 'web'). 새 페이지가 읽고 지웁니다. */
  var HUD_RESUME_KEY = 'sangrokHudResumeAfterReload';
  function readHudResume(){
    var v = '';
    try{ v = String(sessionStorage.getItem(HUD_RESUME_KEY) || ''); }catch(e){ v = ''; }
    try{ sessionStorage.removeItem(HUD_RESUME_KEY); }catch(e){}
    return v;
  }
  function bootPanelSync(){
    var bootResume = readHudResume();   /* v2285 — 어느 부팅 경로든 표식은 부팅 때 한 번만 소비·제거 */
    if(!window.fetch || isOn()) return;
    probeLauncher(true).then(function(L){
      if(isOn()) return;
      var resume = bootResume;
      if(!L || !L.ok){
        /* v2284 — 브라우저 슬림바(런처 없음)였는데 새로 열었으면 다시 슬림바로 */
        if(resume === 'web') enter(false, true);
        return;
      }
      /* v2265 — 런처가 ⚡퀵뷰 → 미니창 + 퀵뷰 모드로 띄운 새 창이면 현장 퀵 뷰 패널을 바로 엽니다. */
      if(L.qv === true){ L.qv = false; openMiniQuickViewFromLauncher(); return; }
      /* v2284 — 승규 님 12-21 "슬림바변경이 한번에 안되는 오류":
         예전에는 panel:true(아래 패널용 Edge 창)일 때만 슬림바에 붙었습니다. 그래서 [지금 적용]·새로고침·런처
         업데이트 재시작으로 페이지가 새로 열리면, 런처에는 슬림바(HudBarForm)가 그대로 떠 있는데도 새 페이지는
         그걸 모른 채(on=false) 따로 놀았습니다 → 새 페이지는 native:true · hud:true 면 panel 과 무관하게 슬림바에
         바로 다시 붙습니다(force 로 요청해 전환 잠금·영구 잠금도 함께 풉니다). */
      if(L.native === true && L.hud === true){
        if(L.hudPrev === 'mini' || L.hudPrev === 'full') prevMode = L.hudPrev;
        enter(true, true);
        return;
      }
      /* v2284 — 직전에 슬림바였는데 런처가 슬림바를 잃었으면(업데이트 직후 등) 첫 클릭을 기다리지 않고 바로 복귀 */
      if(resume){ enter(false, true); return; }
    });
  }

  /* ── 바 화면만 닫기(창은 지정한 모드로 되돌림) — 영구 원복·잠깐 펼침·[미니]가 같은 길을 씀 ── */
  function leaveBar(then, mode){
    if(!on){
      if(then){ try{ then(); }catch(e){} }
      return;
    }
    /* v2243 — 새 세대: 대기 중인 요청·되맞춤을 끊고, 이 타이머도 마지막 하나만 살아남게 합니다 */
    var gen = cancelHudWork();
    on = false;
    calibReset();                            /* v2252 — 다음에 켜면 다시 잼 */
    if(rsDrag){ rsDrag = null; }             /* v2252 — 폭 조절 중이었으면 접습니다 */
    if(bar.classList) bar.classList.remove('rs-drag');
    document.body.classList.remove('hud-on');
    try{ document.documentElement.classList.remove('hud-on'); }catch(e){}
    toggle.classList.remove('on');
    toggle.setAttribute('aria-pressed', 'false');
    stopTick();
    bar.setAttribute('aria-hidden', 'true');
    disableNativeLocal();               /* v2263 — 네이티브 슬림바 폴·표식 정리 */
    var next = then || null;
    var target = mode || prevMode;
    askLauncher(target).then(function(j){
      if(!next || gen !== hudGen) return;   /* 그새 다시 켰으면 이어 열기는 버립니다(창이 출렁이지 않게) */
      if(j){
        if(leaveT) clearTimeout(leaveT);
        /* v2243 — 런처가 창을 바꾸는 데 걸리는 시간만큼만 기다립니다(340 → 160ms) */
        leaveT = setTimeout(function(){
          leaveT = 0;
          if(gen !== hudGen) return;
          next();
        }, 160);
      } else next();
    });
  }

  /* ── 영구 원복 — [⤢ 원복] · 바에서 Esc · 머리 [▬ 슬림바] 다시 누르기 ── */
  function exit(){
    /* v2243 — 켜는 중(런처 확인 중)에 다시 누르면 켜기를 취소합니다(빠른 두 번 누름에 바로 반응) */
    if(entering){ cancelHudWork(); return; }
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
    var g = hudGen;
    setTimeout(function(){ if(g !== hudGen) return; enter(true, true); }, 80);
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

  /* 바로가기별 동작 — 탭 화면 단추는 '잠깐 펼친 뒤' 실행됩니다(끝나면 Esc 로 바 복귀).
     v2241 — ⚡퀵뷰 · 🔍검색 · 📝메모 셋은 창을 펼치지 않고 바 아래 #hudDrop 안에서 바로 씁니다. */
  var GO = {
    qv:       function(){ openQuickViewDrop(); },
    gs:       function(){ openSearchDrop(''); },
    memo:     function(){ openMemoDrop(); },
    /* v2254 — 계산기 · 주차도 창을 펼치지 않고 바 아래 #hudDrop 안에서 */
    calc:     function(){ openCalcDrop(); },
    timer:    function(){ goTab('calc'); setTimeout(function(){ clickSel('.ctab[data-csub=timer]'); }, 70); },
    repair:   function(){ goTab('repair'); },
    sch:      function(){ goTab('sch'); },
    info:     function(){ goTab('info'); },
    qr:       function(){ goTab('qr'); },     /* v2283 — 05 QR 안내 */
    park:     function(){ openParkDrop(); },
    usimcode: function(){ goTab('usimcode'); }
  };
  /* v2241 — pane = true 면 창을 펼치지 않고 아래 패널로(퀵뷰·검색·메모)
     v2254 — 계산기 · 주차도 같은 패널입니다.
     v2255 — 같은 패널이 이미 열려 있으면 단추를 한 번 더 눌러 1줄 바탕으로 접습니다(토글). */
  var PANE_BTNS = { qv: 1, gs: 1, memo: 1, calc: 1, park: 1 };
  var BTN_DROP_KIND = { qv: 'qv', gs: 'search', memo: 'memo', calc: 'calc', park: 'park', usimcode: 'usim' };
  function wireBtn(id, fn, pane, dropKindOfBtn){
    var b = byId(id);
    if(!b) return;
    b.addEventListener('click', function(e){
      e.preventDefault();
      /* v2255 — 토글: 그 단추의 인라인 패널이 이미 열려 있으면 다시 누를 때 닫기 */
      if(dropKindOfBtn && isOn() && dropOn && dropKind === dropKindOfBtn){ closeDrop(); return; }
      if(pane){ if(!isOn()) return; try{ fn(); }catch(err){} return; }
      tempGo(fn);
    });
  }

  /* ══════════════════ v2235 · 인라인 바로 찾기 → 바 아래 결과 패널 ══════════════════
     모델명(s928 · SM-S928N · 플립6) → #hudDrop 안에 그 기종 부품별 수리비.
     유심 4글자 각인(FGCA · SIJH) → #hudDrop 안에 변환 결과 + [예상수리비 바로 보기].
     그 밖의 말 → v2244 부터 같은 패널(kind=search) 안에 통합검색 결과(창을 펼치지 않음).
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
        rows.push({ key:'main', id:'main:ret', lb:'전면 액정', tag:'반납', amt:q.screen.ret });
        rows.push({ key:'main', id:'main:keep', lb:'전면 액정', tag:'미반납', amt:q.screen.keep });
      } else rows.push({ key:'main', id:'main', lb:'전면 액정', tag:'', amt:q.screen.ret });
    }
    if(q.sub){
      if(q.sub.two){
        rows.push({ key:'sub', id:'sub:ret', lb:'서브 액정', tag:'반납', amt:q.sub.ret });
        rows.push({ key:'sub', id:'sub:keep', lb:'서브 액정', tag:'미반납', amt:q.sub.keep });
      } else rows.push({ key:'sub', id:'sub', lb:'서브 액정', tag:'', amt:q.sub.ret || q.sub.single || 0 });
    }
    if(q.back > 0) rows.push({ key:'back', id:'back', lb:'후면커버', tag:'', amt:q.back });
    if(q.bat > 0) rows.push({ key:'bat', id:'bat', lb:'배터리', tag:'', amt:q.bat });
    if(q.mb > 0) rows.push({ key:'mb', id:'mb', lb:'메인보드', tag:q.cap || '', amt:q.mb });
    if(q.octa > 0) rows.push({ key:'octa', id:'octa', lb:'옥타 단품', tag:'', amt:q.octa });
    return rows.filter(function(r){ return r.amt > 0; });
  }
  /* v2275 — 지금 고른 부품 행(행 순서 그대로) */
  function repairSelRows(rows){
    var out = [], i;
    for(i = 0; i < rows.length; i++){ if(dropSel.indexOf(rows[i].id) >= 0) out.push(rows[i]); }
    return out;
  }
  /* v2275 — 고른 부품 1개 이상의 합계 — 2개 이상이면 02 예상수리비와 같은 계산(__repairComboDetail)으로
     동시 교체 공임 통합·KIT 제외를 적용합니다. 단품이면 할인 없이 그 부품 금액 그대로입니다. */
  function repairCalc(q, sel){
    var gross = 0, keys = [], i, det = null;
    for(i = 0; i < sel.length; i++){ gross += sel[i].amt; keys.push(sel[i].key); }
    if(sel.length >= 2 && window.__repairComboDetail){
      try{ det = window.__repairComboDetail(q.model, keys, q.cap || ''); }catch(e){ det = null; }
    }
    if(!det) det = { cut:0, appliedLabor:0, laborSum:0, kit:0, kitLabel:'', kitNote:'' };
    var cut = Math.max(0, Number(det.cut) || 0);
    var kit = Math.max(0, Number(det.kit) || 0);
    var labor = Math.max(0, Number(det.appliedLabor) || 0);
    if(cut > gross) cut = gross;
    if(kit > gross - cut) kit = Math.max(0, gross - cut);
    if(labor > gross - cut - kit) labor = Math.max(0, gross - cut - kit);
    return { n: sel.length, gross: gross, cut: cut, labor: labor, kit: kit,
             kitLabel: det.kitLabel || '', kitNote: det.kitNote || '',
             total: Math.max(0, gross - cut - kit) };
  }
  /* 삼케플 자기부담금 — 02 예상수리비와 같은 규칙(최소 3만 원, 3만 원 미만은 적용 불가, v2.2.110 100원 절사) */
  function cpOf(base, rate){
    if(!(base > 0) || !rate) return null;
    if(base < CP_MIN) return { ok:false, own:0, net:base, note:'3만 원 미만은 삼케플 적용 불가' };
    var own = Math.max(CP_MIN, floor100(base * rate / 100));
    return { ok:true, own:own, net:base - own, note:(base * rate / 100) < CP_MIN ? '최소 자기부담금 30,000원 적용' : '' };
  }

  /* ══════════ 시안 · 모델 핵심 스펙 1줄 띠 (data/model-specs.json · window.__modelSpec) ══════════
     · 예상수리비 패널 머리줄(모델명) 바로 아래, '부품별 수리비' 위에 한 줄로 붙습니다.
     · 스펙 표에 없는 기종은 빈 문자열 → 띠를 아예 그리지 않습니다(값을 지어내지 않음). */
  function hdSpecHtml(code){
    var s = null;
    try{ s = (window.__modelSpec && window.__modelSpec(code)) || null; }catch(e){ s = null; }
    if(!s) return '';
    var p = [];
    if(s.year) p.push('<span class="sp-y">' + esc(s.year) + '</span>');
    var wt = String(s.water || '');
    if(wt && wt !== '미지원') p.push('<span class="sp-ip">' + esc(wt) + ' 방수</span>');
    else p.push('<span class="sp-n">방수 미지원</span>');
    p.push('<span class="sp-it"><i class="sp-k">eSIM</i> ' + (s.esim ? '<b class="sp-y">지원</b>' : '<b class="sp-n">미지원</b>') + '</span>');
    p.push('<span class="sp-it"><i class="sp-k">무선충전</i> ' + (s.wireless ? '<b class="sp-y">지원</b>' : '<b class="sp-n">미지원</b>') + '</span>');
    if(s.watt) p.push('<span class="sp-w">' + esc(s.watt) + 'W</span>');
    (s.feat || []).forEach(function(f){ p.push('<span class="sp-f">' + esc(f) + '</span>'); });
    return '<div class="hd-spec" role="group" aria-label="모델 핵심 스펙"' +
      ' title="삼성전자 공식 제원 기준 · eSIM 은 국내 모델 기준">' + p.join('<span class="sp-d">·</span>') + '</div>';
  }
  function renderRepair(code, cap){
    var q = quickOf(code, cap);
    if(!q) return false;
    var rows = partRows(q);
    if(!rows.length) return false;
    var sameModel = (dropCode === q.model);
    dropKind = 'repair'; dropCode = q.model; dropCap = q.cap || '';
    /* v2.2.102 — 예상수리비 패널은 자기 [🚩 제보]가 있으므로 머리줄 자유 제보 단추는 숨김 */
    try{ if(drop) drop.classList.add('hd-ownflag'); }catch(e){}
    /* v2275 — 기종이 바뀌면 선택 초기화 · 같은 기종이면 고른 부품(행 id) 유지(용량 칩을 바꿔도 유지) */
    if(!sameModel) dropSel = [];
    var ids = [], i, r;
    for(i = 0; i < rows.length; i++){ if(dropSel.indexOf(rows[i].id) >= 0) ids.push(rows[i].id); }
    if(!ids.length) ids.push(rows[0].id);    /* 기본값: 첫 부품(전면 액정 반납) — 최소 1개는 늘 선택돼 있습니다 */
    dropSel = ids;
    /* v22101 — [🚩 제보] 기본 부품: 마지막으로 누른 부품(없으면 고른 것 중 마지막) */
    if(!dropLastSel || dropSel.indexOf(dropLastSel) < 0) dropLastSel = dropSel[dropSel.length - 1] || '';
    var sel = repairSelRows(rows);
    var calc = repairCalc(q, sel);
    var multi = sel.length >= 2;
    dropBase = rows.indexOf(sel[0]); if(dropBase < 0) dropBase = 0;
    if(dropName){
      dropName.innerHTML = '<b>' + esc(q.model) + '</b> <span class="hd-sub">· ' + esc(q.name) + '</span>';
    }
    var h = '';
    /* ⓪ 모델 핵심 스펙 1줄 띠 — 모델명 바로 아래, 부품별 수리비 위 (표에 없으면 빈 문자열) */
    h += hdSpecHtml(q.model);
    /* ① 부품별 수리비 — 여러 개 누르면 합산(같은 부품의 반납 ↔ 미반납은 하나만) */
    h += '<div><div class="hd-h">부품별 수리비<span class="hd-hsub">· 여러 개 눌러 합산 가능</span></div>' +
         '<div class="hd-rows">';
    for(i = 0; i < rows.length; i++){
      r = rows[i];
      var on = dropSel.indexOf(r.id) >= 0;
      h += '<button class="hd-row' + (on ? ' on' : '') + '" type="button" data-hi="' + i + '"' +
           ' aria-pressed="' + (on ? 'true' : 'false') + '">' +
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
    /* v2275 — 2개 이상 고르면 합산 요약 박스: 부품명 + 단순 합계 + 동시 교체 할인 + 최종 합산 금액 */
    if(multi){
      var names = [];
      for(i = 0; i < sel.length; i++) names.push(sel[i].lb + (sel[i].tag ? ' ' + sel[i].tag : ''));
      h += '<div class="hd-sum">' +
           '<div class="hd-sum-h"><span class="hd-sum-b">합산</span><span class="hd-sum-n">' + esc(names.join(' + ')) + '</span></div>' +
           '<div class="hd-sum-r"><span>단순 합계</span><b>' + wonF(calc.gross) + '원</b></div>';
      if(calc.cut > 0){
        h += '<div class="hd-sum-r hd-sum-cut"><span>동시 교체 할인' +
             (calc.labor > 0 ? ' <i>통합 공임 ' + wonF(calc.labor) + '원 적용</i>' : '') +
             '</span><b>−' + wonF(calc.cut) + '원</b></div>';
      }
      if(calc.kit > 0){
        h += '<div class="hd-sum-r hd-sum-cut"><span>' + esc(calc.kitLabel || 'KIT') + ' 제외' +
             (calc.kitNote ? ' <i>' + esc(calc.kitNote) + '</i>' : '') + '</span><b>−' + wonF(calc.kit) + '원</b></div>';
      }
      h += '<div class="hd-sum-r hd-sum-tot"><span>최종 합산 금액</span><b>' + wonF(calc.total) + '원</b></div></div>';
    }
    h += '</div>';
    /* ② 삼케플 계산 — 1개면 그 부품 금액, 2개 이상이면 최종 합산 금액 기준 */
    var cp = cpOf(calc.total, dropCp);
    var cpSub = multi ? ('최종 합산 ' + wonF(calc.total) + '원')
                      : (sel[0].lb + (sel[0].tag ? ' ' + sel[0].tag : '') + ' ' + wonF(sel[0].amt) + '원');
    h += '<div><div class="hd-h">삼케플 계산<span class="hd-hsub">· ' + esc(cpSub) + ' 기준</span></div>' +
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
    /* ③ 복사 · 🚩 제보 · 02 탭 */
    h += '<div class="hd-foot">' +
         '<button class="hd-b hd-main" type="button" data-hd="copy">📋 안내 복사</button>' +
         '<button class="hd-b hd-flagb" type="button" data-hd="flag" title="지금 부품 단가가 다르면 알려 주세요">🚩 제보</button>' +
         '<button class="hd-b" type="button" data-hd="tab">02 탭에서 열기</button>' +
         '<span class="hd-more">Esc 로 닫기</span></div>';
    if(dropBody) dropBody.innerHTML = h;
    dropH = repairDropH();
    return true;
  }
  /* v2275 — 다중 선택(합산 박스가 뜰 때)은 슬림바 아래 패널을 조금 더 길게 */
  function repairDropH(){
    return H_DROP_REPAIR + (dropSel.length >= 2 ? H_DROP_REPAIR_SUM : 0);
  }
  /* v2275 — 부품 행 누름: 이미 고른 행이면 해제(마지막 1개는 유지), 새 행이면 추가.
     같은 부품의 다른 옵션(전면 액정 반납 ↔ 미반납 · 서브 반납 ↔ 미반납)은 하나만 남기고,
     전면 액정 ↔ 옥타 단품은 대체 수리라 하나를 고르면 다른 하나가 빠집니다(02 예상수리비와 같음). */
  function toggleRepairRow(i){
    var q = quickOf(dropCode, dropCap);
    if(!q) return;
    var rows = partRows(q);
    var r = rows[i];
    if(!r) return;
    var at = dropSel.indexOf(r.id);
    if(at >= 0){
      if(dropSel.length <= 1) return;   /* 최소 1개는 남깁니다 */
      dropSel.splice(at, 1);
      if(dropLastSel === r.id) dropLastSel = dropSel[dropSel.length - 1] || '';
    } else {
      var keep = [];
      for(var k = 0; k < dropSel.length; k++){
        var x = dropSel[k], r2 = null;
        for(var j = 0; j < rows.length; j++){ if(rows[j].id === x){ r2 = rows[j]; break; } }
        if(!r2) continue;
        if(r2.key === r.key) continue;   /* 같은 부품의 다른 옵션은 교체 */
        if((r.key === 'main' && r2.key === 'octa') || (r.key === 'octa' && r2.key === 'main')) continue;
        keep.push(x);
      }
      keep.push(r.id);
      dropSel = keep;
      dropLastSel = r.id;   /* v22101 — [🚩 제보]는 방금 켠 부품을 기본으로 */
    }
    var prevH = dropH;
    renderRepair(dropCode, dropCap);
    if(dropOn && !nativeOn && dropH !== prevH) askLauncher('hud', dropH);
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

  /* v2255 — 지금 열려 있는 인라인 패널의 단추를 눌린 모양(hb-on)으로 표시 — 다시 누르면 닫힘을 알 수 있게 */
  function paintPaneActive(){
    var map = { qv: 'hbQv', search: 'hbGs', memo: 'hbMemoBtn', calc: 'hbCalc', park: 'hbPark', usim: 'hbUsim' };
    for(var k in map){
      var el = byId(map[k]);
      if(!el) continue;
      var act = !!(dropOn && dropKind === k);
      try{ el.classList.toggle('hb-on', act); }catch(e){}
      if(act) el.setAttribute('aria-expanded', 'true');
      else try{ el.removeAttribute('aria-expanded'); }catch(e){}
    }
  }
  /* 패널 열기 — 런처에 height 를 보내 창을 '아래로만' 늘립니다 */
  function showDrop(kind){
    if(!drop) return false;
    /* v2271 — 탭 화면(body.hud-panel-tab)이 열려 있었으면 벗기고 아래 패널로 돌아갑니다 */
    if(tabPanelOn){ nativeTabClearLocal(); }
    dropKind = kind || dropKind;
    /* v2298 — 통합검색 패널을 벗어나면(퀵뷰·주차·계산기…) 그 안 주차 카드의 타이머를 멈춥니다 */
    if(dropKind !== 'search' && hdPark) hdParkStop();
    /* v2.2.102 — 머리줄 [🚩 제보](모델명 없이)는 패널 자체에 제보 단추가 없는 패널에서만 보입니다
       (예상수리비 패널 · 부품이 있는 퀵뷰 패널은 자기 [🚩 제보]가 있으므로 숨김) */
    if(dropKind !== 'repair' && dropKind !== 'qv'){ try{ drop.classList.remove('hd-ownflag'); }catch(e){} }
    if(dropKind === 'repair') dropH = repairDropH();
    else if(dropKind === 'usim') dropH = H_DROP_USIM;
    else if(dropKind === 'calc') dropH = H_DROP_CALC;      /* v2254 — 🧮 계산기 320px */
    else if(dropKind === 'park') dropH = H_DROP_PARK;      /* v2254 — 🅿 주차 360px */
    else dropH = H_DROP_PANE;      /* v2241 — 퀵뷰 · 통합검색 · 메모 */
    /* v2241 — 아래 패널 안에서 쓰는 화면은 단추 줄을 내용 바로 밑에 붙입니다(허여 빈 공간 방지) */
    /* v2254 — 계산기·주차도 같은 결(text-align start · 아래 붙임)입니다. */
    try{ drop.classList.toggle('hd-pane', (dropKind === 'qv' || dropKind === 'search' || dropKind === 'memo' ||
         dropKind === 'calc' || dropKind === 'park')); }catch(e){}
    try{ drop.classList.toggle('hd-calc-on', dropKind === 'calc'); }catch(e){}   /* v2254 — 키보드 입력 받기 */
    dropOn = true;
    document.body.classList.add('hud-open');
    paintPaneActive();
    if(drop){ drop.setAttribute('aria-hidden', 'false'); try{ drop.scrollTop = 0; }catch(e){} }
    /* v2244 — 패널 안 입력칸에 커서를 넣습니다. 그리는 순간(#hudDrop 이 아직 숨은 상태)에
       넣으면 display:none 이라 무시되므로, 패널이 화면에 붙은 뒤 여기서 넣습니다.
       (검색 패널이 열리면 바로 이어 칠 수 있고, 그 상태에서 Esc 도 그대로 32px 로 돌아갑니다) */
    var firstIn = { qv: 'hdQvQ', search: 'hdGsQ', memo: 'hdMemoTx', park: 'hdPkPlate' }[dropKind];
    if(firstIn){
      var f = document.getElementById(firstIn);
      if(f){
        try{ f.focus({ preventScroll: true }); }catch(e){}
        var fl = String(f.value || '').length;
        try{ f.setSelectionRange(fl, fl); }catch(e){}
      }
    }
    /* v2263 — 네이티브 슬림바면 Edge 창은 이미 바 아래 패널 창으로 떠 있습니다(웹이 꽉 채움) */
    if(nativeOn){
      document.body.classList.add('hud-panel');
      if(!nativeRestoringPanel) postHudPanel(true, dropKind);   /* v2264 — 런처 상태로 맞추는 중엔 되쏘지 않음 */
      return true;
    }
    askLauncher('hud', dropH);
    return true;
  }
  function closeDrop(ask){
    if(!dropOn) return false;
    dropOn = false;
    if(hdPark) hdParkStop();                                   /* v2298 — 통합검색 안 주차 카드 타이머 멈춤 */
    if(PK.elTick){ clearTimeout(PK.elTick); PK.elTick = 0; }   /* v2281 — 주차 경과 시간 갱신 멈춤 */
    document.body.classList.remove('hud-open');
    paintPaneActive();
    try{ if(drop) drop.classList.remove('hd-calc-on'); }catch(e){}   /* v2254 — 계산기 키보드 입력 끄기 */
    if(drop){
      /* v2244 — 패널 안 입력칸(#hdGsQ · #hdQvQ · 메모)에 커서가 있던 채로 닫으면
         사라진 칸이 커서를 쥐고 있어 이어 치는 글자가 어디에도 안 들어갑니다.
         커서를 바의 찾기 칸으로 돌려 놓습니다(Esc 한 번으로 그대로 다시 칠 수 있게). */
      var ae = null;
      try{ ae = document.activeElement; }catch(e){ ae = null; }
      var inDrop = false;
      try{ inDrop = !!(ae && drop.contains(ae)); }catch(e){ inDrop = false; }
      drop.setAttribute('aria-hidden', 'true');
      if(inDrop){
        try{ if(ae.blur) ae.blur(); }catch(e){}
      }
      /* v2252 — 어디에 커서가 있었든, 패널이 닫히면 바의 찾기 칸으로 돌려 둡니다.
         (연속 조회: Esc → 바로 다음 모델명을 침 · 승규 님 `누가봐도 극효울적으로`) */
      if(findIn && isOn()){ try{ findIn.focus({ preventScroll: true }); }catch(e){} }
    }
    if(nativeOn){
      document.body.classList.remove('hud-panel');
      if(!nativeRestoringPanel && ask !== false) postHudPanel(false, '');   /* v2263 — 자연스럽게 아래 Edge 패널만 숨김 */
    } else if(ask !== false) askLauncher('hud', H_BAR);   /* Esc → 내 폭·자리의 32px 슬림바로 */
    return true;
  }
  function openRepairDrop(code){
    dropBase = 0; dropCp = 0; dropSel = []; dropLastSel = '';
    if(!renderRepair(code, '')) return false;
    showDrop('repair');
    return true;
  }
  function openUsimDrop(raw){
    dropBase = 0; dropCp = 0; dropSel = []; dropLastSel = '';
    if(!renderUsim(raw, '')) return false;
    showDrop('usim');
    return true;
  }
  /* v2263 — 네이티브 슬림바 [📱 유심] → 4글자 각인 입력 첫 화면 */
  function renderUsimHome(){
    dropBase = 0; dropCp = 0; dropSel = []; dropLastSel = ''; dropCode = ''; dropRaw = '';
    if(dropName) dropName.innerHTML = '<b>유심 각인</b> <span class="hd-sub">· 유심에 찍힌 4글자를 넣으세요</span>';
    if(dropBody){
      dropBody.innerHTML = '<div class="hd-q"><input class="hd-q-in" id="hdUsimQ" type="search" autocomplete="off" spellcheck="false" placeholder="유심 4글자 각인 — 예: FGCA" aria-label="유심 각인 4글자"></div>' +
        '<div class="hd-tip">유심에 찍힌 네 글자(FGCA · SIJH 등)를 넣으면 기종 코드로 바꿔 드립니다.</div>' +
        '<div class="hd-foot"><span class="hd-more">Esc 로 닫기</span></div>';
    }
    var u = document.getElementById('hdUsimQ');
    if(u){
      u.addEventListener('input', function(){
        var v = String(u.value || '').trim();
        if(v.length >= 4 && usimCodeOf(v)){ try{ openUsimDrop(v); }catch(e){} }
      });
      u.addEventListener('keydown', function(e){
        if(e.key === 'Enter'){
          e.preventDefault();
          var v = String(u.value || '').trim();
          if(v){ var c = usimCodeOf(v); if(c) openUsimDrop(v); }
        }
      });
      try{ u.focus({ preventScroll: true }); }catch(e){}
    }
    return true;
  }
  function openUsimHomeDrop(){
    if(!isOn()) return false;
    renderUsimHome();
    showDrop('usim');
    return true;
  }

  /* ══════════════════ v2241 · 바 아래 패널 3종 — 퀵뷰 · 통합검색 · 메모 ══════════════════
     · 예전에는 [⚡ 퀵뷰]·[🔍 검색]·[📝 메모] 를 누르면 큰 창/미니창으로 전환됐습니다.
       이제 바(#hudBar)는 그대로 두고 바로 아래 #hudDrop(높이 460) 안에서 바로 씁니다.
     · Esc · [✕] — 언제나 내가 마지막으로 맞춰 둔 폭·자리의 32px 한 줄 바로 돌아갑니다. */
  var qvModel = '', qvCap = '', qvBase = 0, qvCp = 0;
  var gsRows = [], gsT = 0, paneT = 0;

  function searchModels(q){
    var list = repairList(), k = String(q || '').toLowerCase().replace(/\s+/g, ''), out = [], i, x, hay;
    if(!k) return out;
    for(i = 0; i < list.length && out.length < 6; i++){
      x = list[i];
      hay = (String(x.name || '') + ' ' + String(x.model || '')).toLowerCase().replace(/\s+/g, '');
      if(hay.indexOf(k) >= 0) out.push(x);
    }
    return out;
  }

  function qvPick(code){
    var m = modelBy(code) || (repairList()[0] || null);
    qvModel = m ? String(m.model) : '';
    qvCap = '';
    qvBase = 0;
    qvCp = 0;
  }

  function renderQuickView(keepQ){
    dropKind = 'qv';
    var list = repairList();
    if(!list.length){
      if(dropName) dropName.innerHTML = '<b>현장 퀵 뷰</b>';
      if(dropBody) dropBody.innerHTML = '<div class="hd-empty">단가표를 아직 읽지 못했습니다 — 02 예상수리비를 한 번 열고 다시 눌러 주세요.</div>';
      try{ if(drop) drop.classList.remove('hd-ownflag'); }catch(e){}
      return true;
    }
    if(!qvModel || !modelBy(qvModel)){
      var last = '';
      try{ last = (window.__repairSelected && window.__repairSelected()) || ''; }catch(e){ last = ''; }
      qvPick(last);
    }
    if(qvBase !== dropBase) dropBase = qvBase;
    dropCp = qvCp;
    dropCode = qvModel;
    dropCap = qvCap;
    var q = quickOf(qvModel, qvCap);
    var m = modelBy(qvModel);
    var rows = q ? partRows(q) : [];
    if(!(qvBase >= 0) || qvBase >= rows.length){ qvBase = 0; dropBase = 0; }
    if(dropName) dropName.innerHTML = '<b>현장 퀵 뷰</b> <span class="hd-sub">· 기종 검색 → 액정/후면/배터리/메인보드</span>';
    var h = '<div class="hd-q"><input class="hd-q-in" id="hdQvQ" type="search" autocomplete="off" spellcheck="false"' +
            ' placeholder="기종 검색 — s928 · 플립6 · S24 울트라" aria-label="기종 검색" value="' +
            (keepQ ? esc(keepQ) : '') + '"></div>';
    if(keepQ){
      var rs = searchModels(keepQ), i2;
      h += '<div class="hd-list">';
      if(!rs.length){
        h += '<div class="hd-tip">일치하는 기종이 없습니다 — 모델 코드(G991)나 이름(S21)으로 적어 보세요</div>';
      } else {
        for(i2 = 0; i2 < rs.length; i2++){
          h += '<button class="hd-li' + (rs[i2].model === qvModel ? ' on' : '') + '" type="button" data-qv="' + esc(rs[i2].model) + '">' +
               '<b>' + esc(rs[i2].model) + '</b><span class="hd-li-t">' + esc(rs[i2].name) + '</span></button>';
        }
      }
      h += '</div>';
    }
    if(q && rows.length){
      h += '<div class="hd-sel"><span class="hd-sel-t">' + esc(m ? m.name : '') + '</span> <b>' + esc(q.model) + '</b>' +
           '<span class="hd-sel-s">· 누른 부품으로 삼케플 계산</span></div>';
      h += '<div class="hd-rows">';
      for(var r = 0; r < rows.length; r++){
        h += '<button class="hd-row' + (r === qvBase ? ' on' : '') + '" type="button" data-qh="' + r + '">' +
             '<span class="hd-lb">' + esc(rows[r].lb) + '</span>' +
             (rows[r].tag ? '<span class="hd-tag">' + esc(rows[r].tag) + '</span>' : '') +
             '<b>' + wonF(rows[r].amt) + '원</b></button>';
      }
      h += '</div>';
      if(q.caps && q.caps.length > 1){
        h += '<div class="hd-caps">';
        for(var c = 0; c < q.caps.length; c++){
          h += '<button class="hd-cap' + (q.caps[c] === qvCap ? ' on' : '') + '" type="button" data-qcap="' + esc(q.caps[c]) + '">' + esc(q.caps[c]) + '</button>';
        }
        h += '</div>';
      }
      var base = rows[qvBase], cp = cpOf(base.amt, qvCp);
      h += '<div class="hd-h">삼케플 계산<span class="hd-hsub">· ' +
           esc(base.lb + (base.tag ? ' ' + base.tag : '') + ' ' + wonF(base.amt) + '원') + ' 기준</span></div><div class="hd-cps">';
      for(var p = 0; p < CP_RATES.length; p++){
        h += '<button class="hd-cp' + (qvCp === CP_RATES[p] ? ' on' : '') + '" type="button" data-qcp="' + CP_RATES[p] + '">' + CP_RATES[p] + '%</button>';
      }
      h += '</div>';
      if(!cp) h += '<div class="hd-out">%를 누르면 자기부담금·할인 적용가가 나옵니다</div>';
      else if(!cp.ok) h += '<div class="hd-out"><span class="hd-note">' + esc(cp.note) + '</span></div>';
      else h += '<div class="hd-out"><span class="hd-obox"><span class="hd-ok">자기부담금</span><b>' + wonF(cp.own) + '원</b></span>' +
                '<span class="hd-obox"><span class="hd-ok">할인 적용가</span><b>' + wonF(cp.net) + '원</b></span>' +
                (cp.note ? '<span class="hd-note">' + esc(cp.note) + '</span>' : '') + '</div>';
      h += '<div class="hd-foot"><button class="hd-b hd-main" type="button" data-qhd="copy">📋 안내 복사</button>' +
           '<button class="hd-b hd-flagb" type="button" data-qhd="flag" title="지금 부품 단가가 다르면 알려 주세요">🚩 제보</button>' +
           '<button class="hd-b" type="button" data-qhd="tab">02 탭에서 열기</button>' +
           '<span class="hd-more">Esc 로 닫기</span></div>';
    } else {
      h += '<div class="hd-empty">기종을 검색해 고르면 액정 · 후면 · 배터리 · 메인보드 수리비가 바로 나옵니다.</div>';
    }
    if(dropBody) dropBody.innerHTML = h;
    /* v2.2.102 — 퀵뷰에 부품 줄이 있으면 자기 [🚩 제보]가 있으니 머리줄 자유 제보는 숨김(없으면 보임) */
    try{ if(drop) drop.classList.toggle('hd-ownflag', !!(q && rows.length)); }catch(e){}
    wirePaneInputs();
    return true;
  }

  /* ── v2298 · 슬림바 통합검색 안 주차할인 카드 (4자리 차량번호 2206 · 7769) ──
     승규 님 12-23 제보 사진: 슬림바 통합검색에 2206 을 넣었더니 “찾은 것이 없습니다”.
     · Ctrl+K 통합 커맨드 창의 4자리 차량번호 인라인 카드를 그대로 빌려 씁니다
       (search.js makeParkCard ↔ window.__gsParkCard · 같은 __parkQuick.state/search/apply).
       입차 사진 · 차량번호 전체 · 입차 시각 · 경과 시간 · [1시간 등록]/[2시간 등록] 이 그대로 나오고
       누르면 그 자리에서 실제 할인 등록(1매)까지 합니다.
     · 카드만 #hdParkCard 안에 다시 그리고, 입력칸(#hdGsQ)/바 찾기 칸은 건드리지 않습니다(v2244 구조 유지).
     · 다른 검색어는 그대로 — 주차 카드가 없을 때만 예전과 같은 결과 목록입니다. */
  var hdPark = null;

  function hdParkStop(){
    if(!hdPark) return;
    var a = hdPark.ans;
    hdPark = null;
    if(a && a.stop){ try{ a.stop(); }catch(e){} }
  }
  function hdParkPaint(a){
    var el = document.getElementById('hdParkCard');
    if(el) el.innerHTML = a.html();
  }
  function hdParkKick(){
    if(hdPark && hdPark.ans && !hdPark.started){
      hdPark.started = true;
      try{ hdPark.ans.start(); }catch(e){}
    }
  }
  /* [06 주차할인 탭 열기 →] — 네이티브 슬림바면 아래 탭 패널 안에서, 브라우저면 잠깐 창을 펼쳐 06 탭으로 */
  function hdParkOpenTab(pl){
    function go(){
      goTab('park');
      setTimeout(function(){
        try{
          var st = (window.__parkQuick && typeof window.__parkQuick.state === 'function')
                   ? window.__parkQuick.state() : null;
          if(st && st.config && st.login && window.__parkQuick && typeof window.__parkQuick.search === 'function'){
            window.__parkQuick.search(pl);
          }
        }catch(e){}
      }, 120);
    }
    hdParkStop();
    if(nativeOn && isOn()){
      openNativeTabPanel('06 주차할인', go);
    } else {
      tempGo(go);
    }
  }
  /* 4자리 차량번호면 카드 HTML(과 #hdParkCard)을 준비하고, 아니면 이전 카드를 멈춥니다 */
  function hdParkRows(q){
    var plate = '';
    try{ plate = (window.__gsParkPlate && window.__gsParkPlate(q)) || ''; }catch(e){ plate = ''; }
    if(!plate){ hdParkStop(); return ''; }
    if(hdPark && hdPark.plate === plate && hdPark.ans){
      return '<div class="hd-park" id="hdParkCard">' + hdPark.ans.html() + '</div>';
    }
    hdParkStop();
    var ans = null;
    try{
      ans = window.__gsParkCard(q, {
        paint: function(a){ hdParkPaint(a); },
        isCur: function(a){ return !!(hdPark && hdPark.ans === a); },
        toast: function(msg){ try{ toast(msg); }catch(e){} },
        openTab: function(pl2){ hdParkOpenTab(pl2); },
        noKbd: true
      });
    }catch(e){ ans = null; }
    if(!ans) return '';
    hdPark = { plate: plate, ans: ans, started: false };
    return '<div class="hd-park" id="hdParkCard">' + ans.html() + '</div>';
  }

  /* ── 통합검색 (검색엔진은 js/search.js 를 그대로 씀) ── */
  /* v2244 — 결과 목록 HTML 만 따로 만듭니다. 입력칸을 통째로 다시 그리면
     한글을 조합하던 중에 칸이 사라져 글자·커서가 끊깁니다. */
  function searchRowsHtml(s){
    var q = String(s || '');
    gsRows = [];
    if(q.trim()){
      try{ gsRows = (window.__gsFind && window.__gsFind(q)) || []; }catch(e){ gsRows = []; }
    }
    var h = '';
    /* v2298 — 4자리 차량번호(2206 · 7769)면 주차 인라인 카드를 맨 먼저 (없으면 지금까지와 같은 화면) */
    var pkHtml = hdParkRows(q);
    if(pkHtml) h += pkHtml;
    if(!q.trim()) h += '<div class="hd-tip">찾고 싶은 말을 넣으세요 — 결과를 누르면 그 화면을 큰 창에서 바로 엽니다.</div>';
    else if(!gsRows.length){
      if(!pkHtml) h += '<div class="hd-tip">“' + esc(q) + '” 로는 찾은 것이 없습니다 — 다른 말로 다시 적어 보세요.</div>';
    }
    else{
      for(var i = 0; i < gsRows.length && i < 12; i++){
        var it = gsRows[i];
        var bd = '';
        try{ bd = (window.__gsBadge && window.__gsBadge(it).text) || ''; }catch(e){ bd = ''; }
        h += '<button class="hd-li" type="button" data-gsi="' + i + '">' +
             (bd ? '<span class="hd-badge">' + esc(bd) + '</span>' : '') +
             '<span class="hd-li-t">' + esc(it.label || '') + '</span>' +
             '<span class="hd-li-s">' + esc(it.stext || '') + '</span></button>';
      }
    }
    return h;
  }
  function renderSearch(q){
    var s = String(q || '');
    /* v2244 — 이미 검색 패널이 열려 있으면 결과 목록만 새로 그립니다(입력칸은 그대로) */
    var live = !!(dropOn && dropKind === 'search' && byId('hdGsQ') && byId('hdGsRes'));
    dropKind = 'search';
    dropCode = '';
    if(dropName) dropName.innerHTML = '<b>통합검색</b> <span class="hd-sub">· 수리비 · 차량번호 · 교육자료 · 정보 · 메모 · 탭</span>';
    if(live){
      var in0 = byId('hdGsQ'), res0 = byId('hdGsRes');
      /* 바의 찾기 칸에서 이어 친 경우 — 패널 검색칸에도 같은 낱말을 보여 줍니다(칸은 그대로 둡니다) */
      if(in0 && String(in0.value || '') !== s) in0.value = s;
      if(res0){
        res0.innerHTML = searchRowsHtml(s);
        try{ res0.classList.toggle('hd-list-park', !!hdPark); }catch(e){}
        hdParkKick();     /* v2298 — 새 카드면 그릴 자리에 붙은 뒤 조회 시작 */
      }
      return true;
    }
    var h = '<div class="hd-q"><input class="hd-q-in" id="hdGsQ" type="search" autocomplete="off" spellcheck="false"' +
            ' placeholder="배터리 · 충전 · 주차 · 수리모드 · 메모 …" aria-label="통합검색" value="' + esc(s) + '">' +
            '<button class="hd-q-b" type="button" data-shd="go">검색</button></div>';
    var rowsHtml = searchRowsHtml(s);
    h += '<div class="hd-list' + (hdPark ? ' hd-list-park' : '') + '" id="hdGsRes">' + rowsHtml + '</div>' +
         '<div class="hd-foot"><span class="hd-more">' +
         (hdPark ? '카드 단추를 누르면 바로 할인 등록 · Esc 로 닫기' : '결과를 누르면 큰 창에서 열립니다 · Esc 로 닫기') +
         '</span></div>';
    if(dropBody) dropBody.innerHTML = h;
    wirePaneInputs();
    hdParkKick();
    return true;
  }

  /* ── 메모장 빠른 작성 — 00 메모장과 같은 저장값(sangteol.memo.v1)에 바로 저장 ── */
  function renderMemo(){
    dropKind = 'memo';
    dropCode = '';
    var notes = [];
    try{ notes = (window.__memoQuick && window.__memoQuick.list(6)) || []; }catch(e){ notes = []; }
    if(dropName) dropName.innerHTML = '<b>메모</b> <span class="hd-sub">· 빠른 작성 · 저장 · 최근 메모</span>';
    var h = '<textarea class="hd-memo-tx" id="hdMemoTx" rows="4" placeholder="여기에 적고 [저장] — 00 메모장의 똑똑수첩 폴더에 바로 저장됩니다" aria-label="빠른 메모"></textarea>' +
            '<div class="hd-foot"><button class="hd-b hd-main" type="button" data-mhd="add">저장</button>' +
            '<button class="hd-b" type="button" data-mhd="tab">00 메모장에서 열기</button>' +
            '<span class="hd-more">Esc 로 닫기</span></div>';
    h += '<div class="hd-h">최근 메모<span class="hd-hsub">· 누르면 00 메모장에서 엽니다</span></div>';
    h += '<div class="hd-list" id="hdMemoList">';
    if(!notes.length) h += '<div class="hd-tip">아직 메모가 없습니다 — 위에 적고 [저장]을 누르세요.</div>';
    for(var i = 0; i < notes.length; i++){
      var n = notes[i];
      var tt = String(n.title || '').trim() || String(n.body || '').trim().split('\n')[0] || '(제목 없음)';
      var sub = String(n.body || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      h += '<button class="hd-row hd-row-memo" type="button" data-mid="' + esc(n.id) + '">' +
           '<span class="hd-lb">' + (n.pin ? '📌 ' : '') + esc(tt) + '</span>' +
           '<span class="hd-sub">' + esc(sub || '—') + '</span></button>';
    }
    h += '</div>';
    if(dropBody) dropBody.innerHTML = h;
    wirePaneInputs();
    return true;
  }

  /* 패널 안 입력창 리스너 — innerHTML 로 매번 새로 그리므로 그릴 때마다 붙입니다 */
  function wirePaneInputs(){
    var qv = byId('hdQvQ');
    if(qv){
      qv.addEventListener('input', function(){
        clearTimeout(paneT);
        var v = String(qv.value || '');
        paneT = setTimeout(function(){ if(dropKind === 'qv') renderQuickView(v); }, 200);
      });
      try{ qv.focus({ preventScroll: true }); }catch(e){}
      var l = String(qv.value || '').length;
      try{ qv.setSelectionRange(l, l); }catch(e){}
    }
    var gs = byId('hdGsQ');
    if(gs){
      gs.addEventListener('input', function(e){
        /* v2244 — 한글 조합 중에는 그리지 않고, 결과 목록(#hdGsRes)만 새로 그립니다
           (입력칸을 다시 그리면 조합 중인 글자가 끊깁니다) */
        if(e && e.isComposing) return;
        clearTimeout(paneT);
        var v = String(gs.value || '');
        paneT = setTimeout(function(){
          if(dropKind !== 'search') return;
          var res = byId('hdGsRes');
          if(res){
            res.innerHTML = searchRowsHtml(v);
            try{ res.classList.toggle('hd-list-park', !!hdPark); }catch(e){}
            hdParkKick();    /* v2298 — 4자리 차량번호면 그 자리에서 입차 조회 시작 */
          }
        }, 220);
      });
      gs.addEventListener('keydown', function(e){
        if(e.key === 'Enter'){ e.preventDefault(); renderSearch(String(gs.value || '')); }
      });
      try{ gs.focus({ preventScroll: true }); }catch(e){}
      var l2 = String(gs.value || '').length;
      try{ gs.setSelectionRange(l2, l2); }catch(e){}
    }
    var tx = byId('hdMemoTx');
    if(tx){ try{ tx.focus({ preventScroll: true }); }catch(e){} }
  }

  function openQuickViewDrop(){
    if(!isOn()) return false;
    if(!qvModel) qvPick('');
    if(!renderQuickView('')) return false;
    showDrop('qv');
    return true;
  }
  function openSearchDrop(q){
    if(!isOn()) return false;
    if(!renderSearch(q || '')) return false;
    showDrop('search');
    return true;
  }
  function openMemoDrop(){
    if(!isOn()) return false;
    if(!renderMemo()) return false;
    showDrop('memo');
    return true;
  }

  /* ══════════════════ v2254 · 🧮 인라인 계산기 (바 아래 320px) ══════════════════
     승규 님 12-18 `[#63419] 계산기 등 누르면 아예 창이 새로 열리는 느낌인데 … 수리비처럼 다 똑같이`.
     · 창을 펼치지 않습니다 — 바는 26px 그대로, 아래 #hudDrop 만 320px 로 열렸다가 Esc 로 닫힙니다.
     · 숫자·연산 단추 + 키보드(0-9 · + - * / . ( ) · Enter = · Backspace) + [📋 결과 복사].
     · 사칙연산·괄호·퍼센트를 직접 계산합니다(eval 없음 — 이 파일 안 작은 파서).
     · 맨 아래에 지금 타이머 상태를 같이 보여 줍니다. */
  var CALC = { src: '', last: '', eq: false, err: '' };

  function calcEval(src){
    var s = String(src || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
    if(!s) return null;
    var i = 0;
    function bad(){ throw new Error('syntax'); }
    function expr(){
      var v = term(), t;
      while(i < s.length && (s.charAt(i) === '+' || s.charAt(i) === '-')){ t = s.charAt(i++); var r = term(); v = (t === '+') ? v + r : v - r; }
      return v;
    }
    function term(){
      var v = unary(), t;
      while(i < s.length && (s.charAt(i) === '*' || s.charAt(i) === '/')){
        t = s.charAt(i++); var r = unary();
        if(t === '/' && r === 0) throw new Error('div0');
        v = (t === '*') ? v * r : v / r;
      }
      return v;
    }
    function unary(){
      var sign = 1;
      while(i < s.length && (s.charAt(i) === '-' || s.charAt(i) === '+')){ if(s.charAt(i) === '-') sign = -sign; i++; }
      return sign * atom();
    }
    function atom(){
      var c = s.charAt(i);
      if(c === '('){ i++; var v = expr(); if(s.charAt(i) !== ')') bad(); i++; return v; }
      var st = i;
      while(i < s.length && /[0-9.]/.test(s.charAt(i))) i++;
      if(st === i) bad();
      var n = parseFloat(s.slice(st, i));
      if(!isFinite(n)) bad();
      if(s.charAt(i) === '%'){ i++; n = n / 100; }
      return n;
    }
    var v = expr();
    if(i !== s.length) bad();
    if(!isFinite(v)) throw new Error('err');
    return v;
  }
  function calcFmt(n){
    if(n === null || n === undefined || !isFinite(n)) return '';
    var r = Math.round(n * 1e10) / 1e10;
    var s = String(r);
    if(s.indexOf('e') >= 0) return s;
    var neg = s.charAt(0) === '-';
    if(neg) s = s.slice(1);
    var p = s.split('.');
    p[0] = (p[0] || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + p.join('.');
  }
  function calcShow(txt){
    return String(txt || '').replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−').replace(/\(/g, ' (').replace(/\)/g, ') ');
  }
  function calcValue(){
    if(CALC.eq) return CALC.last;
    try{ var v = calcEval(CALC.src); return (v === null) ? '' : calcFmt(v); }catch(e){ return ''; }
  }
  function calcPress(k){
    k = String(k || '');
    if(!k) return;
    if(k === 'ac'){ CALC = { src: '', last: '', eq: false, err: '' }; }
    else if(k === 'back'){ CALC.src = CALC.src.slice(0, -1); CALC.eq = false; CALC.err = ''; }
    else if(k === 'eq'){
      try{
        var v = calcEval(CALC.src);
        if(v === null){ renderCalc(); return; }
        CALC.last = calcFmt(v); CALC.src = String(Math.round(v * 1e10) / 1e10); CALC.eq = true; CALC.err = '';
      }catch(e){
        CALC.err = (e && e.message === 'div0') ? '0 으로 나눌 수 없습니다' : '식을 확인해 주세요';
      }
    }
    else if(k === 'pm'){
      if(CALC.eq && CALC.src){ CALC.src = String(-(parseFloat(CALC.src) || 0)); CALC.last = calcFmt(parseFloat(CALC.src)); }
      else CALC.src = CALC.src ? ('-' + CALC.src) : '-';
    }
    else if(/^[0-9.]$/.test(k) || k === '(' || k === ')' || k === '%'){
      if(CALC.eq && (/^[0-9.]$/.test(k) || k === '(')){ CALC.src = ''; CALC.eq = false; }
      else CALC.eq = false;
      CALC.src += k; CALC.err = '';
    }
    else if(/^[+\-*/]$/.test(k)){
      CALC.eq = false;
      var lastCh = CALC.src.slice(-1);
      if(/[+\-*/]/.test(lastCh)) CALC.src = CALC.src.slice(0, -1) + k;
      else if(CALC.src) CALC.src += k;
      CALC.err = '';
    }
    renderCalc();
  }
  function calcCopy(){
    var v = (CALC.eq ? CALC.last : calcValue());
    if(!v){ toast('복사할 결과가 없습니다 — 먼저 계산해 주세요'); return; }
    function done(){ toast('계산 결과 ' + v + ' 를 복사했습니다'); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = v; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); }catch(e){}
      document.body.removeChild(ta); done();
    }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function(){ fallback(); });
    else fallback();
  }
  var CALC_KEYS = [
    ['ac', 'C', 'fn'], ['back', '⌫', 'fn'], ['%', '%', 'soft'], ['/', '÷', 'op'],
    ['7', '7', ''], ['8', '8', ''], ['9', '9', ''], ['*', '×', 'op'],
    ['4', '4', ''], ['5', '5', ''], ['6', '6', ''], ['-', '−', 'op'],
    ['1', '1', ''], ['2', '2', ''], ['3', '3', ''], ['+', '+', 'op'],
    ['pm', '±', 'soft'], ['0', '0', ''], ['.', '.', ''], ['eq', '=', 'eq']
  ];
  function renderCalc(){
    if(!dropBody) return;
    dropKind = 'calc';
    dropCode = '';
    if(dropName) dropName.innerHTML = '<b>계산기</b> <span class="hd-sub">· 숫자·연산 · 키보드 입력 · 결과 복사</span>';
    var val = CALC.eq ? CALC.last : calcValue();
    var h = '<div class="hd-calc">' +
      '<div class="hd-calc-scr">' +
        '<div class="hd-calc-ex" id="hdCalcEx">' + (esc(calcShow(CALC.src)) || '0') + '</div>' +
        '<div class="hd-calc-val" id="hdCalcVal">' + (esc(val) || '0') + '</div>' +
      '</div>' +
      (CALC.err ? '<div class="hd-calc-err">' + esc(CALC.err) + '</div>' : '') +
      '<div class="hd-calc-pad">';
    for(var i = 0; i < CALC_KEYS.length; i++){
      var k = CALC_KEYS[i];
      h += '<button class="hd-ck' + (k[2] ? ' ' + k[2] : '') + '" type="button" data-ck="' + esc(k[0]) + '"' +
           ' aria-label="' + esc(k[1]) + '">' + esc(k[1]) + '</button>';
    }
    h += '</div>';
    var tl = (CFG.timer && TMR.state !== 'idle')
      ? ('⏳ ' + (TMR.state === 'done' ? '완료 00:00' : tmrTxt(tmrLeft()) + (TMR.state === 'pause' ? ' 일시정지' : ' 남음')))
      : '키보드로도 칩니다 · Enter = · Esc 닫기';
    var addHid = (TMR.state === 'run' || TMR.state === 'pause') ? '' : ' hidden';
    h += '<div class="hd-foot"><button class="hd-b hd-main" type="button" data-chd="copy">📋 결과 복사</button>' +
         '<button class="hd-b hd-tm-add" type="button" data-tadd="300" title="타이머에 5분 더하기"' + addHid + '>+5m</button>' +
         '<button class="hd-b hd-tm-add" type="button" data-tadd="600" title="타이머에 10분 더하기"' + addHid + '>+10m</button>' +
         '<span class="hd-more" id="hdCalcTm">' + esc(tl) + '</span></div>' +
      '</div>';
    dropBody.innerHTML = h;
    paintCalcTm();
    return true;
  }
  function openCalcDrop(){
    if(!isOn()) return false;
    renderCalc();
    showDrop('calc');
    return true;
  }

  /* ══════════════════ v2254 · 🅿 인라인 주차할인 (바 아래 360px) ══════════════════
     승규 님 12-18 `[#63419] 주차도 수리비처럼` — 06 탭으로 넘어가지 않고 여기서:
       ① 4자리 차량번호 → 입차 중인 차량 ② 할인 상품(남은 매수) ③ 매수 ④ [할인 적용]
     · v2277 (승규 님 12-21 `그냥 한번누르면 적용하게 해주고 전에입력되었던 건은 등록완료하면 안나오게해줘`):
       [할인 적용]은 **한 번 누르면 바로** 적용됩니다(예전의 '정말 적용' 두 번 누르기 없음).
     · v2279 (승규 님 12-21 `밑에 그래도 차번호 나오고 등록된거 유지되는게 나을듯. 내가말한건 저 검색창에
       전에 등록한 차번호가 계속 떠잇음`): 비우는 것은 **검색창(PK.plate) 한 곳**뿐입니다.
       적용을 마치거나 패널을 새로 열어도 검색창은 빈값으로 시작하고, 아래쪽 입차 차량 카드·
       '✓ 적용 완료' 표시·할인권 적용 내역·성공 안내는 parking.js 의 S.vehicles·S.lastApply·S.history
       그대로 남아 계속 보입니다(새 차량번호를 조회하면 새 차량 결과로 바뀝니다).
       실패·오류 때는 검색창·차량 카드를 모두 그대로 두어 바로 다시 시도할 수 있습니다.
     · 로그인·설정을 아직 안 했으면 06 탭으로 가는 단추만 보여 줍니다(아이디·비밀번호는 여기서 받지 않음).
     · 알림이·토큰 등 실제 처리는 js/parking.js 가 그대로 합니다(window.__parkQuick). */
  var PK = { st: null, plate: '', sel: {}, cnt: {}, poll: 0, msg: '', kind: '', busy: false, wait: 0, elTick: 0 };
  /* v2281 — 경과 시간('1시간 10분 경과')이 카드에 머무는 동안 저절로 늘어나게 30초마다 다시 그립니다 */
  function pkElapsedTick(){
    if(PK.elTick){ clearTimeout(PK.elTick); PK.elTick = 0; }
    if(!dropOn || dropKind !== 'park') return;
    PK.elTick = setTimeout(function(){
      PK.elTick = 0;
      if(!dropOn || dropKind !== 'park' || PK.busy) return;
      repaintPark();
    }, 30000);
  }
  /* v2279 — 패널을 새로 열 때 비우는 것은 검색창(PK.plate)뿐입니다.
     v2277 의 api.reset() 은 차량 카드·적용 내역까지 지워 버려 더 이상 부르지 않습니다. */
  function pkClearInputs(){
    PK.plate = ''; PK.sel = {}; PK.cnt = {}; PK.busy = false;
  }

  function pkApi(){ return window.__parkQuick || null; }
  /* v2279 — 뒤늦게 도착한 상태(할인 재조회·적용 내역)로 다시 그릴 때, 사용자가 검색창에
     다음 차량번호를 치고 있으면 초점과 커서를 그대로 돌려줍니다 */
  function repaintPark(){
    if(!dropOn || dropKind !== 'park') return;
    var ae = document.activeElement;
    var inIn = !!(ae && ae.id === 'hdPkPlate' && dropBody && dropBody.contains(ae));
    var pos = inIn ? String(ae.value || '').length : 0;
    renderPark();
    if(inIn){
      try{
        var el = byId('hdPkPlate');
        if(el){ el.focus(); try{ el.setSelectionRange(pos, pos); }catch(e){} }
      }catch(e){}
    }
  }
  function pkRefresh(){ try{ PK.st = pkApi() ? pkApi().state() : null; }catch(e){ PK.st = null; } return PK.st; }
  function pkPlate(){ return String(PK.plate || '').replace(/\D/g, '').slice(0, 4); }
  /* v22117 — 슬림바 주차 카드 한 줄 상태: 입차 N분 경과 · 2시간 등록됨 / 미등록
     (parking.js 의 pkVehicles 가 v.elapsed·v.reg·v.regDone 으로 넘겨줍니다) */
  function hdParkStatus(v){
    if(!v) return '';
    var el = String(v.elapsed || '');
    var rg = String(v.reg || '미등록');
    return '<div class="hd-pk-line">' +
      (el ? '<span class="hd-pk-el">' + esc(el) + '</span> <span class="hd-pk-sep" aria-hidden="true">·</span> ' : '') +
      '<span class="hd-pk-reg' + (v.regDone ? ' on' : '') + '">' + esc(rg) + '</span>' +
    '</div>';
  }
  function renderPark(){
    if(!dropBody) return;
    dropKind = 'park';
    dropCode = '';
    var S = pkRefresh() || {};
    if(dropName) dropName.innerHTML = '<b>주차할인</b> <span class="hd-sub">· 4자리 조회 · 할인권 적용</span>';
    var h = '';
    if(!S || !S.config){
      h += '<div class="hd-empty">주차 콘솔 설정을 서버에서 받아오는 중입니다 — 초대코드 인증이 끝나면 바로 쓸 수 있습니다.</div>' +
           '<div class="hd-foot"><button class="hd-b hd-main" type="button" data-ptab="1">06 주차할인 탭에서 열기</button>' +
           '<span class="hd-more">Esc 닫기</span></div>';
      dropBody.innerHTML = h;
      return true;
    }
    if(!S.login){
      h += '<div class="hd-empty">06 주차할인 탭에서 한 번만 로그인해 두면, 그다음부터는 여기서 바로 조회·적용합니다.</div>' +
           '<div class="hd-foot"><button class="hd-b hd-main" type="button" data-ptab="1">06 주차할인 탭에서 로그인</button>' +
           '<span class="hd-more">Esc 닫기</span></div>';
      dropBody.innerHTML = h;
      return true;
    }
    h += '<div class="hd-pk-top"><span class="hd-pk-store">' + esc(S.store || '내 매장') + '</span>' +
         (S.credit ? '<span class="hd-pk-credit">' + esc(String(S.credit).replace(/^.*?크레딧\s*/, '')) + '</span>' : '') +
         '<button class="hd-b hd-pk-tab" type="button" data-ptab="1">06 탭</button></div>';
    h += '<form class="hd-q" id="hdPkForm" autocomplete="off">' +
         '<input class="hd-q-in" id="hdPkPlate" type="text" inputmode="numeric" maxlength="4" spellcheck="false"' +
         ' placeholder="차량번호 4자리" aria-label="차량번호 4자리" value="' + esc(pkPlate()) + '">' +
         '<button class="hd-q-b" type="button" data-pkgo="1">조회</button></form>';
    var msg = PK.msg || S.msg || '';
    var kind = PK.kind || S.kind || '';
    if(msg) h += '<div class="hd-pk-msg' + (kind ? ' ' + esc(kind) : '') + '">' + esc(msg) + '</div>';
    var vs = S.vehicles || [], ds = S.discounts || [];
    if(!vs.length){
      h += '<div class="hd-empty">' + (S.lastQuery ? '입차 중인 차량이 없습니다 — 번호를 다시 확인해 주세요.'
           : '4자리 차량번호를 넣으면 입차 중인 차량과 할인권이 나옵니다.') + '</div>';
    } else {
      for(var vi = 0; vi < vs.length && vi < 2; vi++){
        var v = vs[vi], vid = String(v.id);
        if(!PK.sel[vid] && ds.length) PK.sel[vid] = String(ds[0].id);
        if(!PK.cnt[vid]) PK.cnt[vid] = 1;
        /* v2279 — 이 차량의 적용 완료 표시·적용 내역(방금 적용한 S.lastApply 포함)을 카드에 남깁니다 */
        var hist = (S.history && S.history[vid]) ? S.history[vid] : [];
        var la = (S.lastApply && String(S.lastApply.vid) === vid) ? S.lastApply : null;
        var laShown = false, applied = !!la, hi;
        for(hi = 0; hi < hist.length; hi++){
          if(String(hist[hi].state) !== 'CANCEL') applied = true;
          if(la && String(hist[hi].name) === String(la.name) && String(hist[hi].time) === String(la.at)) laShown = true;
        }
        /* v2281 — 미니창(06 주차할인) 카드처럼 차종·입차 시각·입차 사진을 보여 줍니다.
           v22117 — 경과 시간은 아래 한 줄 상태(입차 N분 경과 · 2시간 등록됨)로 옮겼습니다.
           · 아래 줄: 입차 사진(있으면) · '입차 2026.12.21 (월) 09:23' · '차종 …'(데이터에 있을 때만)
           · 값이 없는 항목은 빈 값·NaN 없이 줄째 조용히 생략 */
        var inTx = String(v.inText || '');
        var ctTx = String(v.carType || '');
        var imgTx = String(v.img || '');
        h += '<div class="hd-pk-v' + (applied ? ' done' : '') + '">' +
          '<div class="hd-pk-vh"><b>' + esc(v.plate) + '</b><span class="hd-pk-tag">' + esc(v.type) + '</span>' +
          (applied ? '<span class="hd-pk-done">✓ 적용 완료</span>' : '') + '</div>';
        if(inTx || ctTx || imgTx){
          h += '<div class="hd-pk-meta">' +
            (imgTx ? '<img class="hd-pk-img" src="' + esc(imgTx) + '" alt="입차 사진" loading="lazy" onerror="this.style.display=\'none\'">' : '') +
            ((inTx || ctTx) ? '<div class="hd-pk-minfo">' +
              (inTx ? '<span class="hd-pk-in">입차 <b>' + esc(inTx) + '</b></span>' : '') +
              (ctTx ? '<span class="hd-pk-ct">차종 <b>' + esc(ctTx) + '</b></span>' : '') +
            '</div>' : '') +
          '</div>';
        }
        /* v22117 — 입차 정보 바로 아래에 한 줄 상태(입차 N분 경과 · 2시간 등록됨) */
        h += hdParkStatus(v);
        if(!ds.length){
          h += '<div class="hd-tip">할인 상품을 불러오지 못했습니다 — 06 탭의 [다시 불러오기]를 눌러 주세요.</div>';
        } else {
          h += '<div class="hd-pk-items">';
          for(var di = 0; di < ds.length && di < 4; di++){
            var d = ds[di], on = String(PK.sel[vid]) === String(d.id);
            h += '<button class="hd-pk-chip' + (on ? ' on' : '') + '" type="button" data-pki="' + esc(d.id) + '" data-pkv="' + esc(vid) + '"' +
                 ' aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(d.name) +
                 '<span class="u">' + esc(d.unit || '') + '</span><span class="r">' + esc(d.remain || '') + '</span></button>';
          }
          h += '</div>';
          h += '<div class="hd-pk-go">' +
            '<span class="hd-pk-qty"><button type="button" data-pkc="-1" data-pkv="' + esc(vid) + '" aria-label="줄이기">−</button>' +
            '<b>' + esc(String(PK.cnt[vid] || 1)) + '</b>' +
            '<button type="button" data-pkc="1" data-pkv="' + esc(vid) + '" aria-label="늘리기">+</button></span>' +
            '<button class="hd-b hd-main" type="button" data-pkapply="1" data-pkv="' + esc(vid) + '"' +
            (PK.busy ? ' disabled' : '') + '>' +
            (PK.busy ? '적용 중…' : '할인 적용') + '</button>' +
            '<span class="hd-more">' + (PK.busy ? '처리 중…' : 'Esc 닫기') + '</span></div>';
        }
        if(la || hist.length){
          h += '<div class="hd-pk-hist">';
          if(la && !laShown){
            h += '<div class="hd-pk-hrow"><span class="hd-pk-st done">적용 완료</span>' +
                 '<span class="hd-pk-hn">' + esc(la.name) + (la.unit ? '(' + esc(la.unit) + ')' : '') +
                 ' ×' + esc(String(la.count || 1)) + '</span>' +
                 '<span class="hd-pk-ht">' + esc(la.at) + '</span></div>';
          }
          for(hi = 0; hi < hist.length && hi < 3; hi++){
            var hr = hist[hi], stc = String(hr.state || '');
            var stl = stc === 'FINISH' ? '사용완료' : (stc === 'WAIT' ? '미사용' : (stc === 'CANCEL' ? '적용 취소' : (stc || '적용')));
            h += '<div class="hd-pk-hrow"><span class="hd-pk-st ' + esc(stc) + '">' + esc(stl) + '</span>' +
                 '<span class="hd-pk-hn">' + esc(hr.name) + ' ×' + esc(String(hr.count || 1)) + '</span>' +
                 '<span class="hd-pk-ht">' + esc(hr.time) + '</span></div>';
          }
          h += '</div>';
        }
        h += '</div>';
      }
    }
    if(!msg) h += '<div class="hd-foot"><span class="hd-more">실제 매장 할인권이 차감됩니다 · Esc 로 닫기</span></div>';
    dropBody.innerHTML = h;
    pkElapsedTick();       /* v2281 — 경과 시간 30초마다 갱신 */
    return true;
  }
  function openParkDrop(){
    if(!isOn()) return false;
    PK.msg = ''; PK.kind = '';
    /* v2279 — 새로 열 때 검색창(PK.plate)만 비웁니다 — 아래 차량 카드·적용 내역은 그대로 남습니다 */
    pkClearInputs();
    renderPark();
    showDrop('park');
    /* 이미 로그인돼 있으면 할인 상품을 새로 받아 오고, 부팅 중이면 조금 기다렸다 다시 그립니다 */
    var api = pkApi();
    if(api){
      try{ api.open(); }catch(e){}
      pkWait(0);
    }
    return true;
  }
  function pkWait(n){
    if(PK.poll){ clearTimeout(PK.poll); PK.poll = 0; }
    PK.poll = setTimeout(function(){
      PK.poll = 0;
      if(!dropOn || dropKind !== 'park') return;
      /* v2281 — 패널을 연 직후 자동 갱신이 검색창에 치던 글자를 끊지 않게 repaintPark(초점·커서 보존) */
      repaintPark();
      var S2 = PK.st || {};
      if(n < 6 && !(S2.login && (S2.discounts || []).length)) pkWait(n + 1);
      else if(n < 2) pkWait(n + 1);
    }, 600);
  }
  function pkSearch(){
    var api = pkApi();
    if(!api) return;
    var plate = pkPlate();
    if(plate.length !== 4){ PK.msg = '4자리 차량번호를 넣어 주세요'; PK.kind = 'err'; renderPark(); return; }
    PK.msg = '조회 중…'; PK.kind = '';
    renderPark();
    api.search(plate).then(function(n){
      if(!dropOn || dropKind !== 'park') return;
      PK.msg = (n ? (n + '대를 찾았습니다') : '입차 중인 차량이 없습니다'); PK.kind = n ? 'ok' : 'err';
      repaintPark();      /* v2281 — 조회 결과가 오는 사이 다음 번호를 치고 있어도 초점·커서 유지 */
    }).catch(function(){});
  }
  function pkApply(vid){
    var api = pkApi();
    if(!api || PK.busy) return;
    var itemId = PK.sel[vid];
    if(!itemId){ PK.msg = '할인 상품을 먼저 고르세요'; PK.kind = 'err'; renderPark(); return; }
    /* v2277 — 한 번 누르면 바로 적용합니다(예전의 '정말 적용' 두 번째 누르기 없음) */
    PK.busy = true;
    PK.msg = '적용 중…'; PK.kind = '';
    renderPark();
    api.apply(vid, itemId, PK.cnt[vid] || 1, '').then(function(x){
      /* v2277 — 한 번 누름 → 바로 적용(위).
         v2279 — 성공하면 **검색창(PK.plate)만** 비웁니다. 아래 차량 카드·적용 완료 내역·성공 안내는
         parking.js 의 S.vehicles·S.lastApply·S.history 에 그대로 남아 계속 보입니다.
         06 탭의 검색창(#pkPlate)도 clearPlate() 로 비우되 차량 목록·적용 내역은 유지됩니다. */
      PK.plate = ''; PK.cnt = {}; PK.busy = false;
      if(typeof api.clearPlate === 'function'){ try{ api.clearPlate(); }catch(e){} }
      /* 남은 매수·크레딧을 다시 읽어 옵니다 */
      try{
        var op = api.open();
        if(op && op.then) op.then(function(){ repaintPark(); }, function(){});
      }catch(e){}
      if(!dropOn || dropKind !== 'park') return;
      PK.msg = (x && x.msg) || '할인권을 적용했습니다.'; PK.kind = 'ok';
      renderPark();
      /* 비워진 검색창에 바로 다음 차량번호를 칠 수 있게 초점을 줍니다 */
      setTimeout(function(){
        if(!dropOn || dropKind !== 'park') return;
        try{ var el = byId('hdPkPlate'); if(el) el.focus(); }catch(e){}
      }, 30);
    }).catch(function(e){
      /* 실패·오류 때는 입력을 지우지 않습니다 — 다시 치지 않고 그대로 다시 시도 */
      PK.busy = false;
      if(!dropOn || dropKind !== 'park') return;
      PK.msg = (e && (e.parkMsg || e.message)) || '적용하지 못했습니다'; PK.kind = 'err';
      renderPark();
    });
  }
  function openDropInTab(){
    var code = dropCode, m = code ? modelBy(code) : null;
    /* v2271 — 네이티브 슬림바면 미니창으로 튀지 않고 아래 패널 안에서 02 탭을 엽니다 */
    if(nativeOn && isOn()){
      openNativeTabPanel('02 예상수리비', function(){ if(m) openRepair(m); else goTab('repair'); });
      return;
    }
    closeDrop(false);
    tempGo(function(){ if(m) openRepair(m); else goTab('repair'); });
  }

  /* v2241 — 통합검색 결과 하나를 큰 창에서 엽니다(같은 통합검색 엔진·같은 이동 규칙).
     · Esc 나 머리의 [← 슬림바] 를 누르면 내 폭·자리의 32px 바로 돌아옵니다.
     · v2271 — 네이티브 슬림바에서는 미니창으로 가지 않고, 슬림바는 그대로 둔 채
       아래 Edge 패널 안에서 그 탭/내용(예: 04 유용한 정보 > 초기화 증빙서류)을 바로 엽니다. */
  function openSearchItem(it){
    if(!it) return;
    if(nativeOn && isOn()){
      var q = '';
      try{ var qi = byId('hdGsQ'); q = qi ? String(qi.value || '') : ''; }catch(e){ q = ''; }
      var title = String(it.label || '').trim() || '검색 결과';
      if(openNativeTabPanel(title, function(){
        try{ if(window.__gsGo) window.__gsGo(it); }catch(e){}
      }, q, { type: 'gs', it: it, q: q, title: title })) return;
    }
    tempGo(function(){
      try{ if(window.__gsGo) window.__gsGo(it); }catch(e){}
    });
  }

  /* v2241 — 빠른 메모 저장 — 00 메모장과 같은 저장값·같은 폴더(똑똑수첩) */
  function saveQuickMemo(){
    var tx = byId('hdMemoTx');
    var text = tx ? String(tx.value || '').trim() : '';
    if(!text){ toast('메모에 적을 내용을 먼저 넣어 주세요'); if(tx){ try{ tx.focus(); }catch(e){} } return; }
    var ok = false;
    try{ ok = !!(window.__memoQuick && window.__memoQuick.add(text)); }catch(e){ ok = false; }
    if(ok){
      toast('메모를 저장했습니다 — 00 메모장에서 그대로 볼 수 있습니다');
      try{ paintMemo(); paint(); }catch(e){}
    } else toast('저장하지 못했습니다 — 00 메모장에서 다시 시도해 주세요');
    renderMemo();
  }

  function openMemoTab(id){
    if(nativeOn && isOn()){
      openNativeTabPanel('00 메모장', function(){
        goTab('memo');
        if(id) setTimeout(function(){ try{ if(window.__memoJump) window.__memoJump(id, false); }catch(e){} }, 90);
      });
      return;
    }
    tempGo(function(){
      goTab('memo');
      if(id) setTimeout(function(){ try{ if(window.__memoJump) window.__memoJump(id, false); }catch(e){} }, 90);
    });
  }
  /* [📋 안내 복사] — 지금 패널의 부품별 금액과 삼케플 결과를 그대로 문구로.
     v2275 — 슬림바 예상수리비 패널에서 2개 이상 골랐으면 고른 부품·단순 합계·동시 교체 할인·최종 합산 금액을,
     1개면 기존처럼 이 기종 부품별 금액 전체와 그 부품 기준 삼케플을 적습니다. */
  function copyGuide(){
    var q = quickOf(dropCode, dropCap);
    if(!q) return;
    var rows = partRows(q);
    if(!rows.length) return;
    var isRepair = (dropKind === 'repair');
    var sel, calc, i, r;
    if(isRepair){
      sel = repairSelRows(rows);
      if(!sel.length){ dropSel = [rows[0].id]; sel = repairSelRows(rows); }
      calc = repairCalc(q, sel);
    } else {
      if(!(dropBase >= 0) || dropBase >= rows.length) dropBase = 0;
      sel = [rows[dropBase]];
      calc = { n: 1, gross: sel[0].amt, cut: 0, labor: 0, kit: 0, total: sel[0].amt };
    }
    var base = sel[0];
    var multi = isRepair && sel.length >= 2;
    var lines = ['[똑똑수첩 예상수리비]', q.name + ' (' + q.model + ')'];
    if(multi){
      for(i = 0; i < sel.length; i++){
        r = sel[i];
        lines.push('· ' + r.lb + (r.tag ? ' ' + r.tag : '') + ' ' + wonF(r.amt) + '원');
      }
      lines.push('· 단순 합계 ' + wonF(calc.gross) + '원');
      if(calc.cut > 0 && calc.labor > 0){
        lines.push('· 동시 교체 통합 공임 +' + wonF(calc.labor) + '원 적용 (−' + wonF(calc.cut) + '원 · 부품 ' +
          wonF(calc.total - calc.labor) + '원 + 공임 ' + wonF(calc.labor) + '원)');
      } else if(calc.cut > 0){
        lines.push('· 동시 교체 공임 할인: −' + wonF(calc.cut) + '원');
      }
      if(calc.kit > 0){
        lines.push('· ' + (calc.kitLabel || 'KIT') + ' −' + wonF(calc.kit) + '원 제외 (' + (calc.kitNote || '동시 교체') + ')');
      }
      lines.push('= 최종 합산 ' + wonF(calc.total) + '원');
    } else {
      for(i = 0; i < rows.length; i++){
        r = rows[i];
        lines.push('· ' + r.lb + (r.tag ? ' ' + r.tag : '') + ' ' + wonF(r.amt) + '원');
      }
    }
    if(dropCp){
      var cp = cpOf(calc.total, dropCp);
      if(cp && cp.ok){
        if(multi){
          lines.push('삼케플 ' + dropCp + '% · 최종 합산 ' + wonF(calc.total) +
            '원 기준 자기부담금 ' + wonF(cp.own) + '원 / 할인 적용가 ' + wonF(cp.net) + '원');
        } else {
          lines.push('삼케플 ' + dropCp + '% · ' + base.lb + (base.tag ? ' ' + base.tag : '') +
            ' 자기부담금 ' + wonF(cp.own) + '원 / 할인 적용가 ' + wonF(cp.net) + '원');
        }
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

  /* v22101 — 슬림바(HUD) [🚩 제보]: 지금 패널에서 보고 있는 기종·부품(마지막으로 누른 부품)을 그대로 채워
     기존 🚩 단가 제보 창(#rpFlagModal · repair.js __priceReport.flag)을 엽니다. 02 화면 상태는 건드리지 않습니다. */
  function dropFlagTarget(){
    var isQv = (dropKind === 'qv');
    var q = quickOf(dropCode, (isQv ? qvCap : dropCap) || '');
    if(!q) return null;
    var rows = partRows(q);
    if(!rows.length) return null;
    var row = null, i;
    if(isQv){
      var bi = (qvBase >= 0 && qvBase < rows.length) ? qvBase : 0;
      row = rows[bi];
    } else {
      if(dropLastSel){
        for(i = 0; i < rows.length; i++){
          if(rows[i].id === dropLastSel && dropSel.indexOf(rows[i].id) >= 0){ row = rows[i]; break; }
        }
      }
      if(!row){
        var sel = repairSelRows(rows);
        row = sel[0] || rows[0];
      }
    }
    return row ? { q: q, row: row } : null;
  }
  function openDropFlag(){
    var t = dropFlagTarget();
    if(!t){ toast('기종을 먼저 찾아 주세요'); return; }
    var rep = window.__priceReport;
    if(!(rep && rep.flag)){ toast('단가표를 불러오는 중입니다 · 잠시 뒤 다시 눌러 주세요'); return; }
    var r = t.row;
    var ret = !/:keep$/.test(r.id);   /* 'main:keep' · 'sub:keep' = 미반납가, 나머지는 반납가 */
    var ok = rep.flag(t.q.model, r.key, { cap: t.q.cap || '', ret: ret });
    if(!ok) toast('이 부품은 지금 금액이 없어 제보 창을 열 수 없습니다');
  }

  /* v2.2.102 — 슬림바 어느 패널에서든 [🚩 제보]: 모델을 고르지 않았어도(일반 검색·메모·계산기·주차·유심)
     모델명 없이 자유 제보 창(repair.js __priceReport.free)을 열어 memo 한 줄이면 보낼 수 있게 합니다. */
  function openFreeFlag(){
    var rep = window.__priceReport;
    if(!(rep && rep.free)){ toast('잠시 뒤 다시 눌러 주세요'); return; }
    if(!rep.free()){ toast('제보 창을 열지 못했습니다'); return; }
    /* 비네이티브 슬림바에서 짧은 패널(계산기 320·주차 360·유심 220)도 제보 창이 다 보이게 잠시 420px */
    if(!nativeOn && dropOn && dropH < H_FLAG){ flagGrew = true; askLauncher('hud', H_FLAG); }
  }
  /* 제보 창이 닫히면(repair.js repFlagClose) 잠시 키운 패널 높이를 원래대로 */
  window.__hudFlagClosed = function(){
    if(!flagGrew) return;
    flagGrew = false;
    if(!nativeOn && dropOn) askLauncher('hud', dropH);
  };

  if(drop){
    if(btnDropClose) btnDropClose.addEventListener('click', function(e){ e.preventDefault(); closeDrop(); });
    if(btnFlagFree) btnFlagFree.addEventListener('click', function(e){ e.preventDefault(); openFreeFlag(); });
    if(dropBody) dropBody.addEventListener('click', function(e){
      var t = e.target;
      var b = (t && t.closest) ? t.closest('button') : null;
      if(!b) return;
      /* v2298 — 슬림바 통합검색 안 주차 카드(4자리 차량번호) — Ctrl+K 카드와 같은 단추들 */
      var pga = b.getAttribute('data-gs-park');
      if(pga){
        if(hdPark && hdPark.ans){
          if(pga === 'apply' && hdPark.ans.applyItem){
            hdPark.ans.applyItem(b.getAttribute('data-vid') || '', b.getAttribute('data-item') || '',
                                 b.getAttribute('data-label') || '');
          } else if(pga === 'retry' && hdPark.ans.retry){
            hdPark.ans.retry();
          }
        }
        return;
      }
      if(b.getAttribute('data-gs-act') === 'open' && hdPark && hdPark.ans && hdPark.ans.open){
        hdPark.ans.open();
        return;
      }
      var v;
      v = b.getAttribute('data-hi');
      if(v != null && v !== ''){ toggleRepairRow(parseInt(v, 10) || 0); return; }
      v = b.getAttribute('data-hcap');
      if(v != null && v !== ''){ dropCap = v; renderRepair(dropCode, v); return; }
      v = b.getAttribute('data-hcp');
      if(v != null && v !== ''){ var r = parseInt(v, 10) || 0; dropCp = (dropCp === r) ? 0 : r; renderRepair(dropCode, dropCap); return; }
      v = b.getAttribute('data-hus');
      if(v != null && v !== ''){ renderUsim(dropRaw, v); return; }
      v = b.getAttribute('data-hd');
      if(v === 'copy'){ copyGuide(); return; }
      if(v === 'flag'){ openDropFlag(); return; }
      if(v === 'go'){ if(renderRepair(dropCode, '')) showDrop('repair'); return; }
      if(v === 'tab'){ openDropInTab(); return; }
      if(v === 'close'){ closeDrop(); return; }
      /* v2241 — 퀵뷰 패널 */
      v = b.getAttribute('data-qv');
      if(v != null && v !== ''){ qvPick(v); renderQuickView(''); return; }
      v = b.getAttribute('data-qh');
      if(v != null && v !== ''){ qvBase = parseInt(v, 10) || 0; dropBase = qvBase; renderQuickView(''); return; }
      v = b.getAttribute('data-qcap');
      if(v != null && v !== ''){ qvCap = v; renderQuickView(''); return; }
      v = b.getAttribute('data-qcp');
      if(v != null && v !== ''){ var qr = parseInt(v, 10) || 0; qvCp = (qvCp === qr) ? 0 : qr; renderQuickView(''); return; }
      v = b.getAttribute('data-qhd');
      if(v === 'copy'){ copyGuide(); return; }
      if(v === 'flag'){ openDropFlag(); return; }
      if(v === 'tab'){ openDropInTab(); return; }
      /* v2241 — 통합검색 결과 — 누르면 그 화면을 큰 창에서 엽니다 */
      v = b.getAttribute('data-gsi');
      if(v != null && v !== ''){
        var gi = parseInt(v, 10) || 0, git = gsRows[gi];
        if(git){ openSearchItem(git); }
        return;
      }
      v = b.getAttribute('data-shd');
      if(v === 'go'){ var gq = byId('hdGsQ'); renderSearch(gq ? gq.value : ''); return; }
      /* v2241 — 메모 패널 */
      v = b.getAttribute('data-mhd');
      if(v === 'add'){ saveQuickMemo(); return; }
      if(v === 'tab'){ openMemoTab(''); return; }
      v = b.getAttribute('data-mid');
      if(v != null && v !== ''){ openMemoTab(v); return; }
      /* v2254 — 🧮 인라인 계산기 */
      v = b.getAttribute('data-ck');
      if(v != null && v !== ''){ calcPress(v); return; }
      v = b.getAttribute('data-chd');
      if(v === 'copy'){ calcCopy(); return; }
      /* v2255 — 타이머 +5m · +10m (계산기 패널 아래 줄) */
      v = b.getAttribute('data-tadd');
      if(v != null && v !== ''){ tmAdd(v); return; }
      /* v2254 — 🅿 인라인 주차할인 */
      v = b.getAttribute('data-ptab');
      if(v === '1'){
        if(nativeOn && isOn()){ openNativeTabPanel('06 주차할인', function(){ goTab('park'); }); return; }
        tempGo(function(){ goTab('park'); }); return;
      }
      v = b.getAttribute('data-pkgo');
      if(v === '1'){ pkSearch(); return; }
      v = b.getAttribute('data-pki');
      if(v != null && v !== ''){
        var pkv = b.getAttribute('data-pkv') || '';
        if(pkv && !PK.busy){
          PK.sel[pkv] = v; PK.msg = ''; PK.kind = ''; renderPark();
        }
        return;
      }
      v = b.getAttribute('data-pkc');
      if(v != null && v !== ''){
        var pkv2 = b.getAttribute('data-pkv') || '';
        if(pkv2 && !PK.busy){
          var n2 = (PK.cnt[pkv2] || 1) + (parseInt(v, 10) || 0);
          n2 = Math.max(1, Math.min(20, n2));
          PK.cnt[pkv2] = n2;
          renderPark();
        }
        return;
      }
      v = b.getAttribute('data-pkapply');
      if(v === '1'){ pkApply(b.getAttribute('data-pkv') || ''); return; }
    });
    /* v2254 — 🅿 주차 패널의 4자리 입력(넣는 순간 조회 · Enter 조회) */
    /* v2277 — '정말 적용' 두 번 누르기(PK.arm) 제거: data-pkapply 첫 누름에 바로 적용 */
    if(dropBody) dropBody.addEventListener('input', function(e){
      var t = e.target;
      if(!t || t.id !== 'hdPkPlate') return;
      var v = String(t.value || '').replace(/\D/g, '').slice(0, 4);
      if(v !== t.value) t.value = v;
      PK.plate = v;
      if(v.length === 4 && !PK.st_busy){ PK.st_busy = 1; pkSearch(); setTimeout(function(){ PK.st_busy = 0; }, 700); }
    });
    if(dropBody) dropBody.addEventListener('keydown', function(e){
      var t = e.target;
      if(!t) return;
      if(t.id === 'hdPkPlate' && e.key === 'Enter'){ e.preventDefault(); e.stopPropagation(); pkSearch(); }
    });
    /* v2279 — parking.js 가 적용 내역(loadHistory)을 받아 오면 슬림바 주차 패널을 다시 그립니다 */
    window.addEventListener('parkquick:state', function(){
      repaintPark();
      /* v2298 — 통합검색 안 주차 카드도 같은 상태 이벤트로 다시 그립니다 */
      if(hdPark && hdPark.ans && hdPark.ans.refresh){ try{ hdPark.ans.refresh(); }catch(e){} }
    });
  }

  (function initBtns(){
    var i;
    for(i = 0; i < BTNS.length; i++){
      BTNS[i].el = byId(DOM_ID[BTNS[i].id]);
      wireBtn(DOM_ID[BTNS[i].id], GO[BTNS[i].id], !!PANE_BTNS[BTNS[i].id], BTN_DROP_KIND[BTNS[i].id] || '');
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
    if(t && t.closest && t.closest('.hb-move')) return; /* v2254 — 이동 손잡이 더블클릭은 원복이 아닙니다 */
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
  var elTimer = document.getElementById('hcTimer');   /* v2245 — ⏳ 초미니 타이머 */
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
    hudWarnFull(false);     /* v2286 — 설정을 다시 그리면(열기·초기화·폭 변경·빼기) '바 길이가 꽉 찼어요' 경고도 지웁니다 */
    if(elShowDl) elShowDl.checked = !!CFG.showDl;
    if(elShowMemo) elShowMemo.checked = !!CFG.showMemo;
    if(elTimer) elTimer.checked = !!CFG.timer;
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
    var v118 = (parseInt(L.ver, 10) || 0) >= 118;
    elLvTx.textContent = '런처 v' + L.ver + ' 연결됨 · 창 최소화·숨기기 사용 가능' +
      (L.rgn ? ' · 타이틀바 잘라내기 적용' : '') +
      /* v2252 — v118 부터만 슬림바가 '한 줄'로 정확히 보입니다(Edge 타이틀바 실측). */
      (v118 ? ' · 슬림바 한 줄 · 오른쪽 끝을 끌어 폭 조절'
            : ' · 슬림바를 한 줄로 보려면 v118 로 올려 주세요([🔄 런처 업데이트 확인])');
    paintGrip();      /* v2252 — 버전을 확인할 때마다 폭 조절 손잡이를 다시 판단 */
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
    probeLauncher(true).then(function(L){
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
          probeLauncher(true).then(function(L2){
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
    /* v2247 — hud-on 이 남아 있으면 .shell 자식 숨김 규칙에 걸려 이 모달도 안 보입니다 — 먼저 벗깁니다 */
    if(document.body.classList.contains('hud-on')) forceHudOff();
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
    probeLauncher(true).then(function(L){ renderLauncher(L); });
  }
  function closeCfg(){
    if(!modal || modal.hidden) return;
    modal.hidden = true;
    var back = backToHud;
    backToHud = false;
    if(back && !on){ tempOn = false; document.body.classList.remove('hud-temp'); enter(true, true); }
  }
  /* v2247 — 슬림바 모드를 즉시 벗깁니다(설정 모달이 .shell 숨김 규칙에 가려지지 않게) */
  function forceHudOff(){
    on = false;
    tempOn = false;
    disableNativeLocal();               /* v2263 — 네이티브 슬림바 폴·표식 정리 */
    if(dropOn){
      dropOn = false;
      document.body.classList.remove('hud-open');
      if(drop){ try{ drop.setAttribute('aria-hidden', 'true'); }catch(e){} }
    }
    document.body.classList.remove('hud-on');
    document.body.classList.remove('hud-temp');
    document.body.classList.remove('hud-open');
    try{ document.documentElement.classList.remove('hud-on'); }catch(e){}
    try{ toggle.classList.remove('on'); toggle.setAttribute('aria-pressed', 'false'); }catch(e){}
    stopTick();
    try{ bar.setAttribute('aria-hidden', 'true'); }catch(e){}
  }
  function hudLauncherOld(){
    return !!(LAUNCH.checked && LAUNCH.ok && ((parseInt(LAUNCH.ver, 10) || 0) < LVER_MIN));
  }
  /* v2247 — [⚙] 설정 창 안전 통로.
     · leaveBar 가 끝난 뒤(window 가 복원될 시간을 준 뒤) 창 안쪽 높이가 360px 이상이면 연다.
     · 런처가 구버전이거나 700ms 가 지나도 창이 안 커졌으면(innerHeight<360) 슬림바 모드를 강제로
       벗기고(body.classList.remove('hud-on') · on=false) 한 번 더 창 복원을 부탁한 뒤 연다.
     · 그래도 모달은 무조건 열립니다(설정을 못 여는 일이 없게). */
  function openCfgSafe(back){
    if(cfgOpen()) return;
    if(cfgWaitT){ clearTimeout(cfgWaitT); cfgWaitT = 0; }
    var started = Date.now(), tries = 0;
    function go(){
      cfgWaitT = 0;
      if(cfgOpen()) return;
      var ih = Math.round(window.innerHeight || 0);
      var hudOn = document.body.classList.contains('hud-on');
      if(ih >= 360 && !hudOn){ openCfg(back); return; }
      var waited = Date.now() - started;
      if(hudLauncherOld() || ih >= 360 || waited >= 700 || tries >= 8){
        forceHudOff();
        try{ askLauncher(prevMode || 'full'); }catch(e){}
        openCfg(back);
        return;
      }
      tries++;
      cfgWaitT = setTimeout(go, 90);
    }
    go();
  }
  /* [⚙] — 바에서 열면 먼저 창을 펼치고(잠깐) 설정 창. 닫으면 다시 이 바 자리로.
     v2247 — on 또는 tempOn 이면 반드시 창 복원(leaveBar)이 실제로 끝난 다음에 연다. */
  function openCfgFromBar(){
    if(cfgOpen()) return;
    if(on || tempOn || document.body.classList.contains('hud-on')){
      tempGo(function(){ openCfgSafe(true); });
      return;
    }
    openCfg(false);
  }
  function setCfg(patch){
    if(patch.showDl !== undefined) CFG.showDl = !!patch.showDl;
    if(patch.showMemo !== undefined) CFG.showMemo = !!patch.showMemo;
    if(patch.timer !== undefined) CFG.timer = !!patch.timer;   /* v2245 — 초미니 타이머 켜기/끄기 */
    if(patch.start !== undefined) CFG.start = !!patch.start;
    if(patch.width !== undefined){
      var w = num(patch.width, W_MIN, W_MAX);
      if(isFinite(w)){
        CFG.width = w;
        CFG.userW = w;        /* v2237 — 설정에서 고른 폭이 곧 '내 폭'입니다 */
        userW = w;
        widthExplicitPending = true;   /* v2280 — 설정창에서 직접 바꾼 폭 — 런처에만 명시적으로 전달 */
      }
      hudWarnFull(false);     /* v2271 — 폭을 바꾸면 경고를 지우고 다시 판단 */
    }
    saveCfg();
    applyCfg();
    if(cfgOpen()) renderCfg();
    paint();
    /* v2271 — 네이티브 슬림바에도 폭·단추 설정을 바로 반영 */
    if(nativeOn) postHudSync();
    return CFG;
  }
  function addBtn(id){
    if(!BTN_BY[id] || CFG.btns.indexOf(id) >= 0) return;
    /* v2271 — 지금 바 가로 폭(CFG.width) 안에 자리가 없으면 추가를 막고 명확히 안내 */
    if(!hudBtnFits(id)){
      var msg = '바 길이가 꽉 찼어요! 기존 메뉴를 하나 빼거나 아래 \'바 가로 폭\'을 넓혀 주세요.';
      hudWarnFull(true);
      toast(msg, 3600);
      return;
    }
    hudWarnFull(false);
    CFG.btns.push(id);
    saveCfg(); applyCfg(); renderCfg();
    /* v2271 — 바가 바로 갱신되게(네이티브 슬림바면 /win/hud-sync 지금 전송) */
    if(nativeOn) postHudSync();
  }
  function rmBtn(id){
    var i = CFG.btns.indexOf(id);
    if(i < 0) return;
    CFG.btns.splice(i, 1);
    hudWarnFull(false);
    saveCfg(); applyCfg(); renderCfg();
    if(nativeOn) postHudSync();
  }
  function moveBtn(id, dir){
    var i = CFG.btns.indexOf(id);
    if(i < 0) return;
    var j = i + dir;
    if(j < 0 || j >= CFG.btns.length) return;
    CFG.btns.splice(i, 1);
    CFG.btns.splice(j, 0, id);
    saveCfg(); applyCfg(); renderCfg();
    if(nativeOn) postHudSync();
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
    if(elTimer) elTimer.addEventListener('change', function(){ setCfg({ timer: elTimer.checked }); });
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
      widthExplicitPending = true;   /* v2280 — 기본값으로 되돌림도 설정창에서 직접 바꾼 폭 */
      saveCfg(); applyCfg(); renderCfg(); paint();
      if(nativeOn) postHudSync();
      toast('슬림바를 기본값으로 되돌렸습니다');
    });
    modal.addEventListener('click', function(e){ if(e.target === modal) closeCfg(); });
  }

  function toast(msg, ms){
    var t = document.getElementById('toast');
    if(!t) return;
    try{
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(window.__hudToastT);
      window.__hudToastT = setTimeout(function(){ t.classList.remove('show'); }, Math.max(1200, Number(ms) || 2000));
    }catch(e){}
  }

  /* v2271 — 탭 화면 머리줄 단추들: [← 검색으로] · [✕ 닫기] */
  var hdTabBack = document.getElementById('hdTabBack');
  var hdTabClose = document.getElementById('hdTabClose');
  if(hdTabBack) hdTabBack.addEventListener('click', function(e){ e.preventDefault(); nativeTabBack(); });
  if(hdTabClose) hdTabClose.addEventListener('click', function(e){ e.preventDefault(); nativeTabClose(); });

  /* ══════════ v2271 — 슬림바 커스텀 메뉴 폭 검사 ══════════
     · 지금 CFG.width 안에 [손잡이 · 로고 · 검색창 최소 약 110px · 타이머 두 칸 · 단추들 · 우측 고정 아이콘 5개 · 폭 손잡이]가
       다 들어가는지 어림합니다. 자리가 없으면 [+ 추가]를 막고 안내 문구를 보여 줍니다.
     · 어림 기준은 미니.ps1 Get-HudBarLayout 실측 방식(이모지 약 15 + 글자 10.6×n + 여백 10 + 간격 2)입니다. */
  var HUD_BASE_W = 350, HUD_BTN_MIN = 27, HUD_BTN_CH = 10.6, HUD_BTN_GAP = 2;
  function hudBtnNeedW(list){
    var need = HUD_BASE_W, i, b;
    for(i = 0; i < list.length; i++){
      b = BTN_BY[list[i]];
      if(!b) continue;
      need += HUD_BTN_MIN + Math.ceil(String(b.tx || '').length * HUD_BTN_CH) + HUD_BTN_GAP;
    }
    return Math.ceil(need);
  }
  function hudBtnFits(id){
    if(!BTN_BY[id] || CFG.btns.indexOf(id) >= 0) return true;
    return hudBtnNeedW(CFG.btns.concat([id])) <= (Number(CFG.width) || W_DEF);
  }
  function hudWarnFull(show){
    var el = document.getElementById('hcWarn');
    if(!el) return;
    try{ el.hidden = !show; }catch(e){}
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
    /* v22101 — 슬림바에서 연 제보 창(🚩 제보 · ✍️ 제보하기)도 Esc 는 그 창이 먼저 닫습니다 */
    var ids = ['qvPanel', 'gsModal', 'hudCfgModal', 'tabModal', 'aboutModal', 'wifiModal', 'moreMenu',
               'rpFlagModal', 'rpRepModal'];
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
    /* v2271 — 네이티브 슬림바 아래 패널의 탭 화면(Esc) — 닫고 슬림바 한 줄로 복귀.
       탭 화면 안에 모달(검색 카드·탭 순서 창 등)이 떠 있으면 그 창의 Esc 를 먼저 살립니다. */
    if(tabPanelOn){
      if(anyOverlayOpen()) return;
      e.preventDefault();
      e.stopPropagation();
      nativeTabClose();
      return;
    }
    /* v2235 — 결과 패널이 열려 있으면 Esc 는 '패널만' 닫고 32px 슬림바로 되돌립니다 */
    if(dropOn){
      if(anyOverlayOpen()) return;   /* v22101 — 제보 창이 떠 있으면 그 창의 Esc 가 먼저 닫습니다 */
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

  var toggleBusy = false;   /* v2284 — [▬ 슬림바] 클릭 시 런처 상태 확인 중복 방지 */
  toggle.addEventListener('click', function(e){
    e.preventDefault();
    /* v2266 — 사용자가 직접 누른 [▬ 슬림바] — 전환 직후 3초 잠금도 force:true 로 통과합니다. */
    if(!(on || tempOn)){ enter(false, true); return; }
    /* v2284 — 승규 님 12-21 "슬림바변경이 한번에 안되는 오류" (로그: [지금 적용]/업데이트 재시작 뒤 첫 클릭이
       exit() → POST /win/mode {mode:'mini'} 로 빠져 mini 창만 다시 놓였습니다):
       · 로컬(on·tempOn)이 슬림바라 해도 런처가 지금 슬림바가 아니면(업데이트 재시작·페이지 새로 열림 등으로
         상태가 어긋남) exit 가 아니라 '슬림바로 들어가기(force)'를 합니다 — 첫 클릭에 바로 슬림바.
       · 로컬 상태만 믿지 않고 /win/state 로 런처 상태를 한 번 새로 확인한 뒤 결정합니다. */
    if(toggleBusy) return;
    toggleBusy = true;
    probeLauncher(true).then(function(L){
      toggleBusy = false;
      if(L && L.ok && L.hud === false){
        /* 런처는 슬림바가 아닙니다 — 낡은 로컬 상태를 벗기고 첫 클릭으로 바로 슬림바로 들어갑니다 */
        try{ cancelHudWork(); }catch(err){}
        try{ forceHudOff(); }catch(err){}
        on = false; tempOn = false; entering = false;
        prevMode = isMiniNow() ? 'mini' : 'full';
        enter(false, true);
        return;
      }
      exit();
    });
  });

  /* ══════════ v2254 — 🧮 인라인 계산기 키보드 입력 ══════════
     숫자·연산·괄호·Enter(=)·Backspace 를 그대로 받습니다. 바의 찾기 칸에 커서가 있을 때는
     그 칸의 글자 입력을 빼앗지 않습니다(검색 중 오타 방지). */
  window.addEventListener('keydown', function(e){
    if(!dropOn || dropKind !== 'calc') return;
    if(cfgOpen()) return;
    var ae = null;
    try{ ae = document.activeElement; }catch(err){ ae = null; }
    if(ae && (ae.id === 'hudSearchInput' || ae.tagName === 'TEXTAREA')) return;
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if(k === 'Enter' || k === '='){ e.preventDefault(); calcPress('eq'); return; }
    if(k === 'Backspace'){ e.preventDefault(); calcPress('back'); return; }
    if(k === 'Delete' || k === 'c' || k === 'C'){ e.preventDefault(); calcPress('ac'); return; }
    if(/^[0-9.()+\-*/%]$/.test(k)){ e.preventDefault(); calcPress(k); return; }
  }, false);

  /* ══════════ v2257 — F2 로 찾기 칸 바로 활성화 · v2260 — F1(1순위) / Alt+Q(보조) · F2 유지 ══════════
     · 슬림바(hud-on) 상태에서 F1 · Alt+Q(또는 F2)를 누르면 preventDefault 후 찾기 칸(#hudSearchInput)에
       focus() + select() — 바로 모델명을 칩니다.
     · F1 은 Edge 기본 도움말 탭이 열리지 않도록 반드시 preventDefault 합니다.
     · Alt+Q 는 한글 자판에서도 e.code === 'KeyQ'(keyCode 81) 로 물리 키를 잡습니다.
     · 다른 창(eZone 등)에서 누른 F1/Alt+Q 는 런처 v126(F2HostForm.WndProc WM_HOTKEY · UI 스레드 핸들)의
       글로벌 핫키가 창을 앞으로 올리고 /win/state 의 f2:true 를 남깁니다 — window focus 이벤트와
       120ms 확인 타이머가 그걸 읽어 같은 일을 합니다. */
  window.addEventListener('keydown', function(e){
    if(!e) return;
    var k = e.key || '';
    var isF1 = (k === 'F1' || e.keyCode === 112);
    var isF2 = (k === 'F2' || e.keyCode === 113);
    var isAltQ = !!e.altKey && !e.ctrlKey && !e.metaKey &&
                 (e.code === 'KeyQ' || e.keyCode === 81 || k === 'q' || k === 'Q' || k === 'ㅂ' || k === 'ㅃ');
    if(!isF1 && !isAltQ && !isF2) return;
    if(!isOn()) return;
    e.preventDefault();
    try{ e.stopPropagation(); }catch(err){}
    focusFindInput();
  }, true);
  window.addEventListener('focus', function(){ if(isOn()) f2FocusCheck(); });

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
      /* ③ 그 밖의 말 → 바는 그대로 두고 아래 패널에 통합검색 결과 (v2244)
         · 예전(v2243까지)에는 큰 창을 잠깐 펼쳤습니다(openGs) — 승규 님 12-17: "일반 검색어도
           슬림바 그대로 아래에서 보고 싶다". 이제 [🔍 검색] 단추와 같은 인라인 검색 패널을 씁니다.
         · 바에 켜져 있지 않으면(폰·브라우저의 다른 길) 예전처럼 통합검색 창을 펼칩니다. */
      if(openSearchDrop(q)) return;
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
    /* v2244 — 통합검색 패널이 열려 있으면 바에 이어 치는 글자도 그 패널 안에서 다시 찾습니다
       (예전에는 패널이 접혀 32px 로 줄었다가 Enter 를 눌러야 다시 열렸습니다) */
    if(dropOn && dropKind === 'search'){ autoLast = q; renderSearch(q); return; }
    /* v2298 — 4자리 차량번호(2206 · 7769 · 차량 2206) → Ctrl+K 와 같은 주차 인라인 카드 (Enter 없이 바로) */
    var pkPlateNow = '';
    try{ pkPlateNow = (window.__gsParkPlate && window.__gsParkPlate(q)) || ''; }catch(e2){ pkPlateNow = ''; }
    if(pkPlateNow && openSearchDrop(q)){ autoLast = q; return; }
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
  /* ══════════ v2265 — 구버전 런처(v115 미만) 안내 배너 ══════════
     · 평문 내장형(v115) 이전 런처(v88 등)는 자동 업데이트가 안 됩니다 — 한 번만 다시 받아 실행하라고 알려 줍니다.
     · 조건: 런처 브리지(/win/state)가 응답(L.ok)하고 launcherVer < 115 인 PC 위젯에서만 표시.
       v115 이상 최신 런처 · 일반 브라우저(브리지 없음)에게는 절대 보이지 않습니다.
     · [닫기] 는 그날 동안만 숨김(localStorage 'sangteol.oldLvBanner.v1' = YYYY-MM-DD). */
  var OLD_LV_MAX = 115;
  var OLD_LV_KEY = 'sangteol.oldLvBanner.v1';
  function oldLvDayStr(){
    var d = new Date();
    function p2(n){ return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  }
  function oldLvDismissed(){
    try{ return localStorage.getItem(OLD_LV_KEY) === oldLvDayStr(); }catch(e){ return false; }
  }
  function maybeOldLauncherBanner(L){
    var el = document.getElementById('oldLvBar');
    if(!el) return;
    var lv = parseInt((L && L.ver) || 0, 10) || 0;
    var ok = !!(L && L.ok && lv > 0 && lv < OLD_LV_MAX);
    if(!ok || oldLvDismissed()){
      try{ el.hidden = true; }catch(e){}
      return;
    }
    var bd = document.getElementById('oldLvBadge');
    if(bd) bd.textContent = '구버전 v' + lv;
    try{ el.hidden = false; }catch(e){}
  }
  (function initOldLvBanner(){
    var el = document.getElementById('oldLvBar');
    var cl = document.getElementById('oldLvClose');
    if(cl) cl.addEventListener('click', function(e){
      e.preventDefault();
      try{ localStorage.setItem(OLD_LV_KEY, oldLvDayStr()); }catch(err){}
      try{ if(el) el.hidden = true; }catch(err){}
    });
  })();

  function probeLauncher(force){
    return new Promise(function(resolve){
      /* v2243 — 한 번 확인한 결과는 세션 동안 기억합니다. 두 번째 켜기부터는 묻지 않고
         바로 전환합니다(껐다 켤 때마다 1.4초를 기다리던 렉 제거).
         · 런처가 정상(v110+)이면 길게(10분) — 그 사이 런처가 갱신되면 버전이 더 높아질 뿐입니다.
         · 구버전이면 짧게(8초) — 업데이트로 갈아탄 뒤 곧바로 다시 봅니다.
         · 런처가 없으면(폰·브라우저) 20초 — 연결 거부를 매번 기다리지 않습니다.
         force=true(설정 창·새로고침·업데이트 확인)는 언제나 새로 묻습니다. */
      if(!force && LAUNCH.checked){
        var age = Date.now() - (LAUNCH.at || 0);
        if(LAUNCH.ok && LAUNCH.ver >= LVER_MIN && age < PROBE_MS_OK) return resolve(LAUNCH);
        if(LAUNCH.ok && age < PROBE_MS_OLD) return resolve(LAUNCH);
        if(!LAUNCH.ok && age < PROBE_MS_FAIL) return resolve(LAUNCH);
      }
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
                       mode: String(j.mode || ''), rgn: !!j.hudRgn, w32: !!j.w32, top: !!j.topmost,
                       hud: (typeof j.hud === 'boolean') ? j.hud : null,
                       native: (j.native === true), panel: (j.panel === true),
                       panelKind: String(j.panelKind || ''),
                       hudPrev: String(j.hudPrev || ''),
                       barBw: (typeof j.barBw === 'number') ? j.barBw : 0,
                       qv: (j.quickview === true) };
            /* v2280 — 슬림바 실제 폭(barBw)을 웹 설정에 맞춥니다 — 손으로 줄인 폭이 다음 진입에서도 유지되게 */
            try{ if(LAUNCH.barBw >= 520 && LAUNCH.barBw <= 1400) adoptLauncherBw(LAUNCH); }catch(e){}
          } else {
            LAUNCH = { checked: true, ok: false, ver: 0, at: Date.now() };
          }
          /* v2265 — 구버전 런처(v115 미만)에만 상단 '구버전 vNN · 바로 받기' 배너를 띄웁니다. */
          try{ maybeOldLauncherBanner(LAUNCH); }catch(e){}
          resolve(LAUNCH);
        })
        .catch(function(){
          if(t) clearTimeout(t);
          LAUNCH = { checked: true, ok: false, ver: 0, at: Date.now() };
          try{ maybeOldLauncherBanner(LAUNCH); }catch(e){}
          resolve(LAUNCH);
        });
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
      LAUNCH.at = 0;                       /* v2243 — 새 판을 받으면 버전을 다시 묻습니다 */
      return j;
    });
  }

  /* ══════════ v2243 — [새로고침] 한 번에 런처까지 함께 업데이트 ══════════
     · 승규 님(12-17): "새로고침하면 껍데기만 되는 게 아니라 런처까지 같이 업데이트돼야지".
     · 웹이 launcher-version.json(공개 매니페스트)을 읽어 지금 돌고 있는 런처 버전과 비교하고,
       뒤처져 있으면 POST /win/update 로 런처도 백그라운드로 올립니다(화면은 그대로).
     · 무한 반복 방지: 한 세션에서 한 번(성공적으로 보냈을 때) + 10분 쿨다운 + 성공 전 재시도.
       · 이미 최신이면 아무 것도 하지 않습니다.
       · 폰·브라우저(런처 없음)에서는 조용히 넘어갑니다. */
  var UPD_GUARD = 'sangrokLauncherUpdAt';
  function updGuardOk(ms){
    try{
      var t = parseInt(sessionStorage.getItem(UPD_GUARD) || '0', 10) || 0;
      return !(t && Date.now() - t < ms);
    }catch(e){ return true; }
  }
  function updGuardMark(){ try{ sessionStorage.setItem(UPD_GUARD, String(Date.now())); }catch(e){} }
  function latestLauncherVer(){
    if(!window.fetch) return Promise.resolve(0);
    return fetch('./launcher-version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ return (r && r.ok) ? r.json() : null; })
      .then(function(j){ return j ? (parseInt(j.version, 10) || 0) : 0; })
      .catch(function(){ return 0; });
  }
  /* why — 'reload'([새로고침]) · 'boot'(화면을 열 때 자동 확인)
     v2256 — 승규 님 12-18 `[#63641]` 이후: **사람이 [새로고침] 을 눌렀을 때는 쿨다운을 무시**합니다.
     · 예전에는 10분 쿨다운 때문에 방금 부팅하며 한 번 확인한 뒤 누른 새로고침이 런처를 건너뛰었습니다.
       → 런처가 v122 미만이면 그 자리에서 바로 POST /win/update 로 갈아탑니다(사람이 누른 한 번뿐).
     · 자동(boot) 확인은 2분 쿨다운 — 부팅· 새로고침이 겹쳐도 요청이 쌓이지 않습니다. */
  function autoLauncherUpdate(why){
    if(!window.fetch) return Promise.resolve(false);
    var manual = (why === 'reload');
    if(!manual && !updGuardOk(2 * 60 * 1000)) return Promise.resolve(false);
    return probeLauncher(true).then(function(L){
      if(!L.ok || !L.ver) return false;            /* 위젯이 꺼져 있으면 할 일이 없습니다 */
      return latestLauncherVer().then(function(v){
        if(!v || v <= L.ver){                        /* 이미 최신 */
          if(manual) updGuardMark();
          return false;
        }
        updGuardMark();
        LAUNCH.at = 0;
        if(manual || why === 'boot'){
          toast('웹과 함께 런처도 v' + L.ver + ' → v' + v + ' 로 올립니다', manual ? 4000 : 3200);
        }
        return postUpdateCheck().then(function(j){ return !!(j && j.ok); });
      });
    }).catch(function(){ return false; });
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

  /* ══════════ v2241 — [📌] 항상 위 고정 (런처 v111 · POST /win/topmost) ══════════
     · 기본 켜짐. eZone 을 클릭해도 32px 바가 뒤로 숨지 않습니다.
     · 선택은 이 기기(sangrokHudConfig.top)에 남고, 바에 들어갈 때마다 런처에 알려 줍니다. */
  var btnTop = document.getElementById('hbTop');
  function topWanted(){ return CFG.top !== false; }
  function paintTop(){
    if(!btnTop) return;
    var on = topWanted();
    btnTop.classList.toggle('on', on);
    btnTop.setAttribute('aria-pressed', on ? 'true' : 'false');
    btnTop.title = on
      ? '항상 위 고정 — 켜짐 (eZone 을 눌러도 슬림바가 뒤로 가지 않습니다 · 눌러서 끄기)'
      : '항상 위 고정 — 꺼짐 (누르면 eZone 을 눌러도 뒤로 가지 않게 고정합니다)';
  }
  function postTopmost(on){
    if(!window.fetch) return;
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                   : { 'Content-Type': 'application/json' };
    try{
      fetch(TOP_URL, { method: 'POST', headers: hdr, body: JSON.stringify({ on: !!on }) })
        .then(function(res){ return (res && res.ok) ? res.json() : null; })
        .then(function(j){ if(j && typeof j.topmost === 'boolean') LAUNCH.top = j.topmost; })
        .catch(function(){});
    }catch(e){}
  }
  if(btnTop) btnTop.addEventListener('click', function(e){
    e.preventDefault();
    /* 옛 런처면 /win/topmost 가 없습니다 — 선택은 저장해 두고, 새 런처로 갈아타면 그대로 적용됩니다 */
    if(LAUNCH.checked && LAUNCH.ok && LAUNCH.ver && LAUNCH.ver < TOP_MIN){
      toast('항상 위 고정은 런처 v' + TOP_MIN + ' 부터입니다 — [⚙] → [🔄 런처 업데이트 확인]으로 올려 주세요', 4200);
    }
    CFG.top = !topWanted();
    try{ saveCfg(); }catch(err){}
    paintTop();
    postTopmost(CFG.top);
    if(topWanted()) toast('슬림바를 항상 위에 고정했습니다');
    else toast('항상 위 고정을 껐습니다');
  });

  /* ══════════ 타이틀바 없는 슬림바 창 옮기기 ══════════
     v2241 — 바 빈 곳을 누르면 런처에 POST /win/drag-start 를 **한 번만** 보냅니다.
     그 뒤 이동은 런처(v111)가 15ms 타이머로 커서를 따라가므로 HTTP 왕복이 0ms 입니다.
     · 런처가 없거나 옛 판이면(404 · ok:false) 잠시 뒤 예전 /win/move 방식으로 돌아갑니다. */
  var MOVE_URL = 'http://127.0.0.1:47391/win/move';
  var drag = null, moveTimer = 0, pendX = 0, pendY = 0, nativeState = 'idle';
  /* nativeState — idle | pending(끌기 시작 요청 중) | ok(런처가 옮기는 중) | fail(옛 런처·없음) */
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
    if(nativeState === 'ok' || nativeState === 'pending') return;  /* 런처 몫 — 실패하면 그때 보냅니다 */
    var dx = pendX, dy = pendY;
    pendX = 0; pendY = 0;
    moveBy(dx, dy);
  }
  function startNativeDrag(){
    if(!window.fetch){ return; }
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                   : { 'Content-Type': 'application/json' };
    nativeState = 'pending';           /* 낙관적 — 보통 20ms 안에 응답합니다 */
    function sendDragStart(retried){
      if(!drag){ nativeState = 'idle'; return; }
      try{
        fetch(DRAG_URL, { method: 'POST', headers: hdr, body: '{}' })
          .then(function(res){ return (res && res.ok) ? res.json() : null; })
          .then(function(j){
            if(j && j.ok){ nativeState = 'ok'; pendX = 0; pendY = 0; return; }
            /* v2262 — 런처가 'no-hud' 로 거절하면(업데이트 재시작으로 hudOn 이 풀림) 슬림바를 재동기화하고
               한 번만 다시 끌기를 보냅니다. */
            if(j && j.why === 'no-hud' && !retried && isOn()){
              LAUNCH.hud = false;
              syncLauncherHud(true).then(function(){ sendDragStart(true); }, function(){ sendDragStart(true); });
              return;
            }
            nativeState = 'fail';
            flushMove();
          })
          .catch(function(){
            nativeState = 'fail';
            flushMove();
          });
      }catch(e){ nativeState = 'fail'; }
    }
    /* v2262 — 런처가 업데이트 재시작으로 hudOn 을 잃었으면(hud:false) 또는 재동기화가 진행 중이면
       먼저 슬림바를 재동기화한 뒤 /win/drag-start 를 보냅니다. 예전에는 'no-hud' 로 거절당해
       끌기가 통째로 안 됐습니다. */
    if(isOn() && (LAUNCH.hud === false || hudSyncP)){
      var pDrag = (LAUNCH.hud === false) ? syncLauncherHud(true) : hudSyncP;
      pDrag.then(function(){ sendDragStart(false); }, function(){ sendDragStart(false); });
    } else {
      sendDragStart(false);
    }
  }
  function endDrag(){
    if(!drag) return;
    drag = null;
    bar.classList.remove('hb-drag');
    if(moveTimer){ clearTimeout(moveTimer); moveTimer = 0; }
    if(nativeState === 'ok'){ pendX = 0; pendY = 0; }
    else if(nativeState === 'fail') flushMove();
    /* pending 이면 응답이 올 때 스스로 끝냅니다 — 성공하면 버리고, 실패하면 그동안 움직인 만큼 보냅니다 */
    if(nativeState !== 'pending') nativeState = 'idle';
  }
  /* v2262 — #hudBar(빈 곳 · .hb-drag 포함) pointerdown 한 곳에서만 끌기를 시작합니다(mousedown 리스너 없음 —
     중복/유실 0). startNativeDrag 가 LAUNCH.hud === false 면 먼저 hud 재동기화를 거칩니다. */
  bar.addEventListener('pointerdown', function(e){
    if(!isOn()) return;
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    var t = e.target;
    if(t && t.closest && (t.closest('button') || t.closest('input'))) return;
    drag = { x: e.screenX, y: e.screenY };
    pendX = 0; pendY = 0;
    bar.classList.add('hb-drag');
    try{ bar.setPointerCapture(e.pointerId); }catch(err){}
    startNativeDrag();
  });
  bar.addEventListener('pointermove', function(e){
    if(!drag) return;
    var dx = e.screenX - drag.x, dy = e.screenY - drag.y;
    drag.x = e.screenX; drag.y = e.screenY;
    if(!dx && !dy) return;
    /* v2241 — 네이티브 끌기 중에는 보내지 않지만, 런처가 못 받았을 때를 대비해 누적은 해 둡니다 */
    pendX += dx; pendY += dy;
    if(!moveTimer) moveTimer = setTimeout(flushMove, 33);
  });
  bar.addEventListener('pointerup', endDrag);
  bar.addEventListener('pointercancel', endDrag);
  /* 창 밖에서 손을 떼도 끌기 상태가 남지 않게 (포인터 캡처가 풀리는 경우 대비) */
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  /* v2254 — 이동 손잡이(⋮⋮)는 키보드로도 조금씩 움직입니다(방향키 10px · Shift 40px) —
     승규 님 `[#63435] 잡고 움직일곳이 애매해` 에 대한 두 번째 길입니다. */
  var elMove = document.getElementById('hbMove');
  if(elMove) elMove.addEventListener('keydown', function(e){
    var dx = 0, dy = 0;
    if(e.key === 'ArrowLeft') dx = -10;
    else if(e.key === 'ArrowRight') dx = 10;
    else if(e.key === 'ArrowUp') dy = -8;
    else if(e.key === 'ArrowDown') dy = 8;
    else return;
    e.preventDefault();
    if(e.shiftKey){ dx *= 4; dy *= 4; }
    moveBy(dx, dy);
  });

  /* ══════════ v2252 — 바 오른쪽 끝을 끌어 폭 넓히기 (런처 v118 · POST /win/resize) ══════════
     승규 님 12-18 `[#63145] 오른쪽으로 폭 더 키우라고` — 설정 슬라이더를 열지 않고, 바 끝을 잡아
     그 자리에서 넓힙니다. 런처는 창 왼쪽·위를 그대로 두고 폭만 바꾸므로 바가 흔들리지 않습니다.
     · 끄는 동안 40ms 간격으로 '원하는 안쪽 폭(CSS px)'만 보냅니다(가벼운 요청 1개).
     · 손을 떼면 final:1 — 런처가 화면에 맞춰 자른 실제 폭(ok.w)을 '내 폭'으로 저장합니다.
     · 더블클릭 = 기본 폭(1100)으로. 브라우저·옛 런처에서는 이 손잡이를 숨깁니다. */
  var RS_URL = 'http://127.0.0.1:47391/win/resize';
  var RS_MIN_VER = 118;
  var elGrip = document.getElementById('hbGrip');
  function resizeAvailable(){
    return !!(LAUNCH.ok && (parseInt(LAUNCH.ver, 10) || 0) >= RS_MIN_VER);
  }
  /* 폭 조절 손잡이를 보일지 — 런처 v118 이 연결돼 있을 때만(눌러도 안 되는 단추는 감춥니다) */
  function paintGrip(){
    if(!elGrip) return;
    var can = resizeAvailable();
    elGrip.hidden = !can;
    if(elGrip.classList) elGrip.classList.toggle('hb-grip-on', can);
    if(bar.classList) bar.classList.toggle('hb-resizable', can);
  }
  function postResize(w, final, done){
    if(!window.fetch){ if(done) done(null); return; }
    var hdr = window.bridgeHeaders ? window.bridgeHeaders({ 'Content-Type': 'application/json' })
                                   : { 'Content-Type': 'application/json' };
    var body = {
      width: Math.round(w),
      height: (dropOn ? dropH : H_BAR),
      dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
      final: final ? 1 : 0
    };
    try{
      fetch(RS_URL, { method: 'POST', headers: hdr, body: JSON.stringify(body) })
        .then(function(res){ return (res && res.ok) ? res.json() : null; })
        .then(function(j){ if(done) done(j); })
        .catch(function(){ if(done) done(null); });
    }catch(e){ if(done) done(null); }
  }
  /* 런처가 실제로 맞춘 폭을 '내 폭'으로 저장(설정의 가로 폭도 같이) */
  function adoptWidth(w){
    var n = Math.round(Number(w) || 0);
    if(!(n >= UW_MIN && n <= UW_MAX)) return;
    userW = n; CFG.userW = n;
    CFG.width = Math.max(W_MIN, Math.min(W_MAX, n));
    try{ saveCfg(); }catch(e){}
    wLockT = 0;
    applyCfgWidth(); layout();
  }
  function rsStart(e){
    if(!isOn() || !resizeAvailable()) return;
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    try{ e.preventDefault(); }catch(err){}
    try{ e.stopPropagation(); }catch(err){}
    var w0 = Math.round(window.innerWidth || 0);
    if(!(w0 >= UW_MIN)) w0 = hudWidth();
    rsDrag = { x0: e.screenX, w0: w0, w: w0 };
    rsWant = w0; rsLast = w0;
    bar.classList.add('rs-drag');
    try{ if(elGrip && elGrip.setPointerCapture) elGrip.setPointerCapture(e.pointerId); }catch(err){}
  }
  function rsMove(e){
    if(!rsDrag) return;
    try{ e.preventDefault(); }catch(err){}
    var w = Math.round(rsDrag.w0 + (e.screenX - rsDrag.x0));
    if(w < W_MIN) w = W_MIN;
    if(w > W_MAX) w = W_MAX;
    rsDrag.w = w;
    rsWant = w;
    if(rsT) return;
    rsT = setTimeout(function(){
      rsT = 0;
      var v = rsWant;
      if(v === rsLast) return;        /* 같은 폭을 또 보내지 않습니다 */
      rsLast = v;
      postResize(v, false, null);
    }, 40);
  }
  function rsEnd(e){
    if(!rsDrag) return;
    var w = rsDrag.w;
    var moved = (w !== rsDrag.w0);
    rsDrag = null;
    bar.classList.remove('rs-drag');
    if(rsT){ clearTimeout(rsT); rsT = 0; }
    rsLast = -1;
    if(!moved){ return; }            /* 누르기만 하고 안 끌었으면 창을 건드리지 않습니다 */
    postResize(w, true, function(j){
      if(j && j.ok && j.w){ adoptWidth(j.w); }
      else if(!j && window.console && console.warn){ console.warn('[hud] 폭 조절 응답이 없습니다 — 런처 v118 이상이 필요합니다'); }
    });
  }
  if(elGrip){
    elGrip.addEventListener('pointerdown', rsStart);
    elGrip.addEventListener('pointermove', rsMove);
    elGrip.addEventListener('pointerup', rsEnd);
    elGrip.addEventListener('pointercancel', rsEnd);
    /* 더블클릭 — 기본 폭(1100)으로 바로 */
    elGrip.addEventListener('dblclick', function(e){
      e.preventDefault(); e.stopPropagation();
      if(!isOn() || !resizeAvailable()) return;
      postResize(W_DEF, true, function(j){ if(j && j.ok && j.w) adoptWidth(j.w); });
    });
  }


  /* ══════════ v2245 · ⏳ 초미니 타이머 입력 ══════════
     · 30px 바 안의 단추라 pointerdown 드래그에는 걸리지 않습니다(bar 리스너가 button 을 먼저 걸러 냄).
     · 시작·일시정지·취소 모두 창을 건드리지 않습니다 — 32px 한 줄 그대로. */
  (function bindTimer(){
    if(!elTm) return;
    var chips = elTm.querySelectorAll('.hb-tm-chip[data-tm]'), i;
    for(i = 0; i < chips.length; i++){
      chips[i].addEventListener('click', function(e){
        e.preventDefault(); e.stopPropagation();
        tmBegin(this.getAttribute('data-tm'));
      });
    }
    if(elTmMore) elTmMore.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      tmPre = !tmPre; paintTm(); layout();
    });
    if(elTmBack) elTmBack.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      tmPre = false; paintTm(); layout();
    });
    if(elTmRun) elTmRun.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      if(TMR.state === 'done') tmClear();
      else if(TMR.state === 'run') tmPause();
      else if(TMR.state === 'pause') tmResume();
      layout();
    });
    /* 우클릭 = 취소(짧은 클릭은 일시정지라, 바로 지우고 싶을 때) */
    if(elTmRun) elTmRun.addEventListener('contextmenu', function(e){
      e.preventDefault(); e.stopPropagation(); tmClear(); layout();
    });
    if(elTmX) elTmX.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation(); tmClear(); layout();
    });
    /* v2255 — +5m · +10m 칩: 도는 중·일시정지 중에 누르면 남은 시간에 누적 추가 */
    if(elTmAdd){
      for(i = 0; i < elTmAdd.length; i++){
        elTmAdd[i].addEventListener('click', function(e){
          e.preventDefault(); e.stopPropagation();
          tmAdd(this.getAttribute('data-tadd'));
        });
      }
    }
    /* v2267 — 직접 입력(분 1~180): #hbTmMore 팝오버 안의 숫자 칸 + [시작] · Enter */
    var tmMin = document.getElementById('hbTmMin');
    var tmGo = document.getElementById('hbTmGo');
    function startCustomMin(){
      if(!tmMin) return;
      var v = parseInt(String(tmMin.value || '').replace(/[^\d]/g, ''), 10);
      if(!isFinite(v) || v < 1) v = 1;
      if(v > 180) v = 180;
      tmMin.value = String(v);
      tmBegin(v * 60);
      try{ tmMin.blur(); }catch(e){}
      layout();
    }
    if(tmGo) tmGo.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      startCustomMin();
    });
    if(tmMin){
      tmMin.addEventListener('click', function(e){ e.stopPropagation(); });
      tmMin.addEventListener('keydown', function(e){
        if(e.key === 'Enter' || e.keyCode === 13){ e.preventDefault(); e.stopPropagation(); startCustomMin(); }
        else if(e.key === 'Escape' || e.keyCode === 27){ e.preventDefault(); e.stopPropagation(); tmPre = false; paintTm(); layout(); }
      });
      tmMin.addEventListener('input', function(){
        var raw = String(tmMin.value || '').replace(/[^\d]/g, '').slice(0, 3);
        if(raw !== tmMin.value) tmMin.value = raw;
      });
    }
  })();

  /* 창 폭이 바뀌면 이름표 접기/펴기를 다시 계산(켜 둔 바는 그대로)
     v2257 — 높이가 혼자 커진 경우(런처 재시작·외부 복원)에는 그 자리에서 580×19 한 줄로 되돌립니다 */
  window.addEventListener('resize', function(){
    clearTimeout(rzT);
    rzT = setTimeout(function(){
      if(!on) return;
      /* v2265 — 네이티브 슬림바 폭은 HudBarForm 이 조절(winpos-hud.txt)합니다.
         아래 Edge 패널 폭(780 등)을 '내 폭'으로 덮어쓰지 않게 measureWidth·혼자커짐 감시는 네이티브 밖에서만. */
      if(!nativeOn){ hudGuardCheck(); measureWidth(); layout(); return; }
      layout();
    }, 150);
  });

  /* 메모·발송 마감이 다른 창에서 바뀌면 바의 숫자도 같이 */
  window.addEventListener('storage', function(e){
    if(!on) return;
    if(!e || !e.key || e.key === MEMO_KEY || e.key === DL_KEY || e.key === CFG_KEY){
      if(e && e.key === CFG_KEY){ CFG = readCfg(); if(CFG.userW) userW = CFG.userW; }
      applyCfg();
      paint();
      /* v2271 — 다른 창에서 바꾼 메뉴·폭도 네이티브 슬림바에 반영 */
      if(e && e.key === CFG_KEY && nativeOn) scheduleHudSync();
    }
  });

  /* v2245 — 화면을 새로 열어도 돌던 타이머는 이어서 돕니다(끝난 것은 완료 표시로 남김) */
  TMR = tmrRead();
  if(TMR.state === 'run') tmRun();

  /* 설정에서 '처음부터 슬림바로 시작' 을 켜 두었으면 런처가 응답할 때까지 기다렸다가 한 줄 바(v2247) */
  applyCfg();
  paint();
  if(CFG.start) bootStartSlimbar(); else bootPanelSync();
  /* v2243 — 화면을 열면 한 번, 런처가 뒤처져 있으면 웹과 함께 조용히 올립니다(세션 1회 · 10분 쿨다운) */
  setTimeout(function(){ try{ autoLauncherUpdate('boot'); }catch(e){} }, 2600);

  /* 확인·검증용 (Playwright) · 다른 화면에서 부를 수 있게 */
  window.__hudBar = {
    state: function(){
      return {
        on: isOn(), prev: prevMode, temp: tempOn, w: Math.round(bar.getBoundingClientRect().width),
        h: Math.round(bar.getBoundingClientRect().height),
        drop: dropOn, dropKind: dropKind, dropCode: dropCode, dropH: dropH,
        cfg: { showDl: CFG.showDl, showMemo: CFG.showMemo, timer: CFG.timer, btns: CFG.btns.slice(),
               width: CFG.width, userW: hudWidth(), start: CFG.start, top: topWanted() },
        shown: (function(){
          var out = [], i, b;
          for(i = 0; i < BTNS.length; i++){ b = BTNS[i].el; if(b && !b.hidden && b.offsetWidth > 0) out.push(BTNS[i].id); }
          return out;
        })()
      };
    },
    cfg: function(){ return JSON.parse(JSON.stringify(CFG)); },
    setCfg: setCfg,
    /* v2245 — ⏳ 초미니 타이머 (확인·검증용) */
    timer: tmState,
    timerStart: tmBegin,
    timerPause: tmPause,
    timerResume: tmResume,
    timerClear: tmClear,
    timerAdd: tmAdd,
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
    dropQv: openQuickViewDrop,
    dropGs: openSearchDrop,
    dropMemo: openMemoDrop,
    /* v2254 — 계산기 · 주차 인라인 패널(확인·검증용) */
    dropCalc: openCalcDrop,
    dropPark: openParkDrop,
    calc: function(){ return { src: CALC.src, eq: !!CALC.eq, last: CALC.last, val: calcValue(), err: CALC.err }; },
    calcPress: calcPress,
    bar: function(){
      var r = null;
      try{ r = bar.getBoundingClientRect(); }catch(e){ r = null; }
      return r ? { top: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width) } : null;
    },
    topmost: function(){ return { want: topWanted(), launcher: (LAUNCH && LAUNCH.top) ? true : false, ver: LAUNCH.ver || 0 }; },
    setTop: function(on){ CFG.top = !!on; saveCfg(); paintTop(); postTopmost(CFG.top); return topWanted(); },
    dropClose: closeDrop,
    dropState: function(){
      return { on: dropOn, kind: dropKind, code: dropCode, cap: dropCap, base: dropBase, sel: dropSel.slice(), cp: dropCp, h: dropH };
    },
    /* v2237 — 런처 진단(Playwright·현장 확인용) */
    launcher: function(L){ if(L) renderLauncher(L); return LAUNCH; },
    probe: probeLauncher,
    refresh: refreshLauncher,
    /* v2243 — [새로고침]·부팅 때 런처도 함께 올리기(util.js 가 부릅니다) */
    autoUpdate: autoLauncherUpdate,
    postUpdate: postUpdateCheck,
    latestVer: latestLauncherVer,
    userW: function(){ return hudWidth(); },
    /* v2252 — 폭 조절(확인·검증용) · Edge 타이틀바 두께(calib) 진단 */
    resize: function(w, final){ return postResize(w, final !== false, function(j){ if(j && j.ok && j.w) adoptWidth(j.w); }); },
    grip: function(){ return { shown: !!(elGrip && !elGrip.hidden), can: resizeAvailable(), ver: (LAUNCH && LAUNCH.ver) || 0 }; },
    calib: function(){ return { last: chromeLast, inner: Math.round(window.innerHeight || 0), outer: Math.round(window.outerHeight || 0) }; },
    /* v2257 — F2 찾기 칸 활성화 · 혼자 커짐 감시(확인·검증용) */
    focusFind: focusFindInput,
    guard: hudGuardCheck,
    f2: function(){ return { timer: !!f2Timer, guard: !!hudGuardT, busy: !!f2Busy, shrinkBusy: !!shrinkBusy,
      active: (function(){ try{ return document.activeElement ? document.activeElement.id : ''; }catch(e){ return ''; } })() }; },
    /* v2263 — 네이티브 슬림바(HudBarForm) 확인·검증용 */
    native: function(){ return { on: nativeOn, poll: !!nativePollT, cls: document.body.className,
      timerAt: nativeTimerAt, panelPosted: lastPanelPosted, syncPosted: lastSyncPosted,
      suppressUntil: suppressAutoHudUntil, suppressed: autoHudBlocked(),
      userLeft: !!window.__hudUserLeft }; },
    nativeAction: handleNativeAction,
    panelSync: syncFromLauncher,
    usimHome: openUsimHomeDrop,
    /* v2271 — 아래 패널의 탭 화면(통합검색 결과 · 커스텀 단추) · 커스텀 메뉴 폭 검사(확인·검증용) */
    tabPanel: function(){ return { on: !!tabPanelOn, title: tabPanelTitle, q: tabPanelQ, saved: tabPanelSaved };
    },
    /* v2283 — 아래 패널 탭 화면 안에서 다른 화면으로 옮겨 갔을 때(예: 04 유용한 정보 → 🔳 QR 안내) 머리 제목·복원 기록을 그 화면으로 */
    tabFollow: function(id){ return hudTabFollow(id); },
    runNativeTab: runNativeTab,
    tabBack: nativeTabBack,
    tabClose: nativeTabClose,
    postHudSync: postHudSync,
    adoptBw: adoptLauncherBw,
    btnsPayload: hudBtnsPayload,
    btnNeedW: hudBtnNeedW,
    btnFits: hudBtnFits,
    /* v2265 — ⚡퀵뷰 미니창 전환 · 구버전 배너 확인용 */
    miniQv: openMiniQuickViewFromLauncher,
    oldLvBanner: maybeOldLauncherBanner
  };
})();
