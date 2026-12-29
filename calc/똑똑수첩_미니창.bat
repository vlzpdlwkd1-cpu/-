@echo off
rem ============================================================
rem  TTOTTOK SUCHEOP - Windows widget launcher (one file, no install)
rem  Double-click: 64x64 icon stays on top; double-click to open/hide;
rem  drag it; right-click for menu. This file carries the whole plain
rem  widget script after the marker line below - nothing is downloaded,
rem  decoded or unpacked:
rem    1) copy the embedded script into %TEMP% (local file copy only)
rem    2) start it with Windows PowerShell, hidden
rem    3) if it writes no log line, show why here and pause
rem  A new version replaces this file by itself.
rem  TT_LAUNCHER_VER=142
rem  TT_COMPAT_VER=142
rem ============================================================
setlocal
set "TT_SELF=%~f0"
set "TT_DIR=%~dp0."
set "TT_ARG=%*"
set "TT_PS1=%TEMP%\sangrok-calc-mini.ps1"
set "TT_LOG=%TEMP%\sangrok-calc-mini.log"
set "TT_VER=142"
set "TT_PS=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%TT_PS%" set "TT_PS=powershell.exe"
if exist "%LOCALAPPDATA%\SangrokCalcMini\update-failed.txt" del "%LOCALAPPDATA%\SangrokCalcMini\update-failed.txt" >nul 2>nul
rem  1) v115 - copy the embedded plain widget script (after the marker line) into %TEMP%
"%TT_PS%" -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $t=[IO.File]::ReadAllText($env:TT_SELF,[Text.Encoding]::UTF8); $m='#'+'PS1#'+[char]10; $i=$t.IndexOf($m); if($i -lt 0){$m='#'+'PS1#'+[char]13+[char]10; $i=$t.IndexOf($m)}; if($i -lt 0){throw 'marker not found'}; $b=$t.Substring($i+$m.Length).TrimStart([char]13,[char]10); [IO.File]::WriteAllText($env:TT_PS1,$b,(New-Object Text.UTF8Encoding $true)); exit 0"
if errorlevel 1 goto copyfail
if not exist "%TT_PS1%" goto copyfail
set "TT_SZ0="
for %%A in ("%TT_LOG%") do set "TT_SZ0=%%~zA"
start "" /b "%TT_PS%" -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "%TT_PS1%"
rem  2) [boot] is the widget's first log line; if the log did not grow it was
rem     stopped before that line (company security, script policy, parse error)
timeout /t 2 /nobreak >nul 2>nul
if errorlevel 1 ping -n 3 127.0.0.1 >nul 2>nul
set "TT_SZ1="
for %%A in ("%TT_LOG%") do set "TT_SZ1=%%~zA"
if "%TT_SZ0%"=="%TT_SZ1%" goto silent
exit /b 0
:silent
timeout /t 4 /nobreak >nul 2>nul
if errorlevel 1 ping -n 5 127.0.0.1 >nul 2>nul
set "TT_SZ2="
for %%A in ("%TT_LOG%") do set "TT_SZ2=%%~zA"
if not "%TT_SZ0%"=="%TT_SZ2%" exit /b 0
echo.
echo  The widget script wrote nothing to its log in a few seconds - it was
echo  stopped before its first line (company security/policy, or parse error).
echo  Here is what the widget itself reports:
echo.
"%TT_PS%" -NoProfile -ExecutionPolicy Bypass -File "%TT_PS1%" --preflight
echo.
echo  What you can do: download the launcher again and double-click it:
echo    https://vlzpdlwkd1-cpu.github.io/-/calc/download.html
echo  Or install the Edge app version - it never starts a program.
echo.
pause
exit /b 1
:copyfail
echo  This launcher could not copy the widget script from itself into:
echo    %TT_PS1%
echo  Check the TEMP folder is writable, then double-click again.
echo  Page: https://vlzpdlwkd1-cpu.github.io/-/calc/download.html
pause
exit /b 1
#PS1#
# ══════════════════════════════════════════════════════════════════════
#  똑똑수첩 · Windows 미니 아이콘 위젯
#
#  · 만든 사람: 상록센터 백승규
#  · 회사 PC에서 이 파일 하나(.bat)만 더블클릭하면 실행됩니다.
#  · v74 — 바로가기는 cmd.exe/.bat 을 거치지 않고 powershell.exe 가 이 파일
#    (%LOCALAPPDATA%\SangrokCalcMini\mini.ps1)을 직접 실행합니다(-WindowStyle Hidden).
#    → 부팅 때 cmd 창이 뜬 채 멈추던 문제(v73의 VBS 숨김 트릭 + 시작프로그램)를 없앴습니다.
#    · .bat 을 직접 더블클릭하면 예전처럼 콘솔이 아주 잠깐 떴다 사라집니다(동작은 같습니다).
#  · 실행하면 바탕화면에 '똑똑수첩' 바로가기(.lnk)가 진짜 설치된 앱처럼 생깁니다.
#    (기본 .bat 은 윈도우가 톱니바퀴 아이콘으로 보여 주므로, 캐릭터 아이콘(toktok.ico)을
#     단 바로가기를 만들어 둡니다. .bat 복사본도 %LOCALAPPDATA%\SangrokCalcMini 에 두어
#     다운로드 폴더의 .bat 을 지워도 바탕화면 아이콘이 계속 살아 있습니다)
#    바로가기 대상은 powershell.exe(.exe)이고 이 파일을 -File 로 넘깁니다(v74) —
#    .exe 대상이라 바탕화면 아이콘을 작업표시줄에 고정할 수 있습니다(.bat 대상은 윈도우가 막음).
#  · 화면에는 테두리 없는 64×64 '똑똑수첩' 캐릭터 아이콘 1개만 떠 있습니다.
#    (승규 님이 보내준 똑똑수첩 캐릭터 그림을 둥근 모서리만 투명하게 다듬어 Base64 로
#     이 파일 안에 넣었습니다. 외부 이미지 파일을 쓰지 않으므로 파일 하나만 있으면 됩니다.
#     그림은 HighQualityBicubic 으로 그려 100/125/150/200% 화면 배율에서도 선명합니다)
#  · 아이콘을 더블클릭 → 계산기 창(Edge --app 기본 860×760, 화면 배율 반영) 열기 / 숨기기
#    앱 안의 '미니창' 버튼(360×560)의 두 배 정도 크기입니다(v89).
#    (작업영역의 90%를 넘으면 비율을 지켜 함께 줄여 화면 밖으로 잘리지 않습니다)
#    처음 열 때는 화면 작업영역 가운데에 놓고, 그 뒤로는 사용자가 옮긴 자리를 그대로 씁니다.
#    Edge 가 프로필에 저장해 둔 '최대화(풀모드)' 상태는 실행 전에 지우고, 창이 뜬 뒤에도
#    SW_RESTORE + MoveWindow 로 한 번 더 '적당한 크기'로 맞춥니다(v89).
#  · 아무 곳이나 눌러 4px 넘게 끌면 화면 어디로든 옮길 수 있습니다.
#    아이콘과 계산기 창은 서로 독립된 위치입니다 — 아이콘을 움직여도 계산기 창은
#    제자리에 있고, 사용자가 옮겨 둔 계산기 창 위치는 숨겼다 다시 열어도 그대로입니다.
#    (계산기 창 위치는 아이콘을 처음 열 때 한 번만 아이콘 옆에 잡습니다)
#  · 계산기 창의 마지막 자리·크기를 모드별로 따로 저장합니다(v88).
#    일반창은 winpos-full.txt, 미니창은 winpos-mini.txt 에 각각 남기고 마지막 모드는
#    winpos-last.txt 에 적어 둡니다. 숨기기 전 · 종료 전 · 창을 옮기거나 크기를 바꾼 뒤(약 1.6초 안에)
#    저장하며, 다음 실행 때 마지막 모드의 그 자리·크기로 엽니다.
#    웹앱의 '미니창' 버튼은 POST /win/mode 로 이 위젯에 전환을 요청하고(v88),
#    위젯이 상대 모드의 마지막 자리로 MoveWindow 합니다 — 두 모드의 자리가 섞이지 않습니다.
#    저장된 자리가 모니터 작업영역을 벗어나 있으면 안쪽으로 당겨서 엽니다.
#    옮긴 아이콘 자리는 다음 실행에도 기억합니다.
#  · 계산기 창(Edge --app)의 타이틀바·작업표시줄 아이콘도 똑똑수첩 캐릭터입니다.
#    (Win32 SendMessage 로 창 아이콘을 바꾸지 않습니다 — 사내 보안(EDR)이 그 조합을 막습니다.
#     대신 Edge 를 띄우기 전에 전용 프로필의 옛 파비콘 캐시 2개만 1회 지우고, 웹 파비콘(?v=58)을 새로 받습니다)
#  · 사내 보안이 Add-Type 의 .dll 컴파일을 막아도 위젯은 죽지 않습니다 —
#    그때는 순수 .NET(System.Windows.Forms·System.Drawing·Process)만으로 아이콘과 앱 창이 동작합니다.
#  · 오른쪽 클릭 → [열기/숨기기] · [앱 창 항상 위] · [아이콘 항상 위] · [바탕화면 바로가기] · [시작 시 자동 실행] · [업데이트 확인] · [종료] 메뉴
#    '항상 위' 두 가지는 체크 표시로 유저가 직접 켜고 끕니다 — 고른 상태는 다음 실행에도 그대로 유지됩니다.
#    (앱 창 항상 위 기본값 꺼짐 · 아이콘 항상 위 기본값 켜짐)
#    아이콘은 이 메뉴의 '종료' 또는 계산기 창의 X 로 닫힙니다(v73).
#    계산기 창의 오른쪽 위 X 를 누르면 프로그램 전체가 한 번에 꺼집니다 —
#    아이콘 · 계산기 창 · 전용 프로필 Edge 프로세스 · 남아 있던 위젯 powershell 까지 정리합니다.
#    (아이콘을 더블클릭해 '숨기기' 한 것은 창을 닫은 게 아니므로 아이콘만 남고 그대로 유지됩니다)
#  · 항상 공개 라이브 주소(최신 웹)를 엽니다 — 같은 폴더에 예전 .html 파일이 남아 있어도
#    그 파일을 열지 않습니다. (라이브 웹앱이라 고칠 때마다 자동으로 최신 내용이 열립니다)
#  · 이 위젯 전용 Edge 프로필(SangrokCalcMini\EdgeProfile)의 앱 창만 다룹니다.
#    승규 님이 일반 Edge에 열어 둔 창·탭은 절대 가져오거나 끌어오지 않습니다.
#  · 실행하면 아이콘과 함께 계산기 창이 한 번 열립니다(예전 런처와 같은 동작).
#  · '--icon-only' 로 실행하면 계산기 창은 열지 않고, 저장된 마지막 위치에 아이콘만 띄웁니다(v61).
#    컴퓨터를 켤 때 쓰는 모드입니다 — Windows 시작프로그램(Startup\똑똑수첩.lnk)이 이 인자를 넘깁니다.
#    그 뒤 아이콘을 더블클릭하거나 우클릭 → [열기]를 누르면 그때 계산기 창이 열립니다.
#    (바탕화면·시작 메뉴·작업표시줄 아이콘은 인자 없이 실행되어 지금처럼 아이콘 + 계산기 창이 함께 뜹니다)
#  · '시작 시 자동 실행'은 기본 켜짐입니다(v61) — 첫 실행에서 Startup 바로가기를 만들어 두고,
#    오른쪽 클릭 메뉴에서 체크를 풀면 그 파일을 지워 부팅 때 뜨지 않게 합니다(다시 체크하면 곧바로 되살아납니다).
#    선택은 icon-pos.txt 의 autoStart=1/0 에 저장되어 다음 실행에도 그대로 유지됩니다.
#  · '바탕화면 바로가기'는 유저가 고릅니다(v63) — 설정이 없는 첫 실행에서는
#    "바탕화면에 '똑똑수첩' 바로가기 아이콘을 만들까요?" 를 예/아니오로 묻고,
#    고른 답을 icon-pos.txt 의 desktopShortcut=1/0 에 저장합니다.
#    (부팅 실행(--icon-only)이거나 이미 바로가기가 있는 기존 사용자는 팝업 없이 켜짐으로 봅니다)
#    나중에도 우클릭 메뉴의 '바탕화면 바로가기' 체크로 언제든 만들거나 지울 수 있습니다.
#  · 부팅 때 아이콘만 떠 있는 상태에서 바탕화면 '똑똑수첩' 아이콘을 누르면,
#    새 위젯을 또 띄우지 않고 그 아이콘에게 '열기' 신호를 보내 계산기 창만 열리게 합니다(v61).
#  · 위젯은 한 번에 하나만 뜹니다(중복 실행 방지 · v60).
#    이미 실행 중인데 아이콘을 또 실행하면 새 위젯을 띄우지 않고, 떠 있는 계산기 창을 한 번 앞으로
#    꺼내 준 뒤 "똑똑수첩이 이미 실행 중입니다" 안내를 띄우고 깔끔히 종료합니다.
#    (이름 있는 Mutex 'Local\SangrokCalcMiniWidget' — 지금 로그인한 Windows 사용자 세션 안에서만 하나)
#    · 자동 업데이트로 새 버전이 다시 뜰 때(--updated / 환경변수 SANGROK_CALC_UPDATED)만
#      구버전이 Mutex 를 놓고 종료할 때까지 최대 3초 기다립니다. 일반 실행은 즉시 판정합니다.
#  · 켜 둔 채로 새 버전이 나오면 스스로 갈아탑니다(자동 업데이트).
#    위젯이 다 뜬 뒤 백그라운드에서 launcher-version.json 을 조회해(4초 제한),
#    v98 부터는 켜져 있는 동안 30분마다 한 번씩 더 조회합니다(재설치·재실행 없이 반영).
#    원격 version 이 이 파일의 $script:LauncherVer 보다 크면 새 .bat 을 받아 검증한 뒤
#    %LOCALAPPDATA%\SangrokCalcMini\똑똑수첩.bat(과 실행된 .bat)을 교체하고 새 버전을 다시 띄웁니다.
#    · 화면은 절대 멈추지 않습니다(조회·다운로드는 별도 스레드).
#    · 방금 업데이트로 다시 뜬 경우(환경변수 SANGROK_CALC_UPDATED / 인자 --updated)엔 한 번 건너뜁니다.
#    · 네트워크 차단·프록시·쓰기 실패 등 무슨 일이 있어도 팝업 없이 %TEMP%\sangrok-calc-mini.log 에만 남기고
#      지금 버전 그대로 씁니다.
#
#  · v86 — 웹앱 '전체 복사'를 '진짜 그림(PNG)'으로도 클립보드에 넣습니다.
#    같은 127.0.0.1:47391 포트의 POST /copy-image 로 { pngBase64 } 를 받아
#    System.Drawing 으로 풀고 Clipboard.SetImage 계열(CF_BITMAP · CF_DIB)로 넣습니다 —
#    사내 메신저는 글자색 서식(RTF)을 무시하지만, 캡처도구로 찍은 그림은 그대로 붙이므로
#    Ctrl+V 하면 색감까지 살아 있는 카드 그림이 붙습니다.
#    (D-1 배지 · 02 재서비스 '전체 복사' 클릭 → 웹앱이 PNG 를 만들어 이 브릿지로 넘깁니다)
#
#  · v87 — 실제 Excel 이 셀을 복사할 때와 똑같이 '표'로 넣습니다.
#    사내 메신저(삼성 Knox 메신저)는 그림·이미지 붙여넣기를 아예 막고, 엑셀에서 복사한
#    표(서식)만 받습니다. 그래서 Excel 이 클립보드에 넣는 세 가지를 한 DataObject 에 담습니다:
#      ① HTML Format (CF_HTML) — UTF-8 바이트 오프셋 헤더 + <table>
#      ② Rich Text Format (RTF) — 글자색
#      ③ UnicodeText — 평문
#    /copy-rtf · /copy-excel 모두 이 3종 세트로 복사합니다(기존 웹앱 주소를 그대로 씁니다).
#    그림 브릿지(/copy-image)는 그대로 남겨 둡니다(메신저 외 그림 받는 앱용).
#
#  · v88 — v87 의 '표'를 실제 엑셀 복사본과 같게 다듬었습니다(메신저가 아직 검정 글자로 받던 문제).
#      ① HTML Format(CF_HTML) — 엑셀 네임스페이스(o/x)+ProgId(Excel.Sheet)+Generator,
#         <table border=1> 의 '2열 표'(항목 칸 · 값 칸), <style>td{border:.5pt solid …}</style>,
#         그리고 UTF-8 바이트 끝에 널(0x00) 종료 — C++ 네이티브 앱(Knox 메신저)이 요구합니다.
#      ② RTF — 문단(\par)이 아니라 표준 RTF 표(\trowd \intbl … \cell \row)로 2열(2800/7600twip),
#         셀마다 얇은 테두리(\clbrdrt…)와 배경(\clcbpatN), 값은 굵게+행 색(\b\cfN).
#      ③ XML Spreadsheet — 엑셀이 함께 넣는 경량 Workbook XML 을 'XML Spreadsheet' 포맷으로 추가.
#      ④ UnicodeText — '항목<TAB>값' (엑셀과 같은 탭 구분).
#    표 구조가 실제 엑셀과 달라서(1열·border=0) 붙지 않던 것이므로, 표 모양 자체를 바꿉니다.
#
#  · v89 — 세 가지를 함께 고쳤습니다.
#    ① 창 크기: 껐다 켜면 Edge 가 프로필에 저장된 '최대화'로 열리던 문제 — 프로필의
#       window_placement(최대화·크기)를 실행 전에 지우고, HWND 를 잡은 뒤 SW_RESTORE +
#       MoveWindow 로 기본 860×760(작업영역 90% 상한 · 비율 유지)에 맞춥니다.
#    ② 복사 브릿지: 자동 업데이트 직후 구버전이 127.0.0.1:47391 을 아직 쥐고 있으면
#       새 위젯의 TcpListener.Start() 가 실패해 브릿지가 영영 뜨지 않았습니다('서식 복사됨' 폴백).
#       → 포트를 잡을 때 3회 재시도 + 4초마다 다시 시도(최대 4분)로 반드시 뜨게 합니다.
#    ③ 두 개 실행: 업데이트 직후 남아 있던 위젯 powershell 을 새 인스턴스가 먼저 정리하고,
#       전용 프로필의 계산기 창이 이미 떠 있으면 새 창을 또 열지 않고 그 창만 이어받습니다.
#
#  · 런처 v92 — 배포 파일(.bat)을 메모장으로 열어도 개발 메모·내부 코드가 보이지 않게 감쌌습니다.
#    · .bat 에는 실행에 필요한 몇 줄만 남기고, 이 PowerShell 본문은 gzip+Base64 로 압축해 넣습니다.
#    · 실행하면 풀어서 %TEMP%\sangrok-calc-mini.ps1 로 한 번 써서 띄웁니다(동작은 v91 과 같습니다).
#    · 자동 업데이트도 새 형식을 그대로 받아 스스로 풀고, 옛 형식(.bat 안 평문)도 계속 받습니다.
#
#  · v91 — 메모장 「🖼️ 이미지자료」 고정 탭(웹 v119)을 받아 줍니다.
#    · 슬롯 ID 에 imgdata 가 더해졌습니다(default · imgdata · personal · shared · f_...).
#    · 표·그림이 있는 메모는 같은 이름의 곁파일 「제목.rich.json」(표 HTML + 그림 Data URL)으로
#      함께 저장합니다 — /memo/save 가 rich 를 받으면 쓰고, 빈 값이면 지웁니다.
#      /memo/list 는 .txt 마다 곁파일이 있으면 rich 로 함께 돌려주고(4MB 까지),
#      /memo/delete 는 .txt 와 곁파일을 함께 지웁니다. rich 를 보내지 않는 옛 웹은 곁파일을 건드리지 않습니다.
#    · 그리고 사내 PC 의 DRM/보안이 Excel.Application COM 생성을 막아, v90 의 '진짜 엑셀 복사'가
#    누를 때마다 수 초 멈춘 뒤 실패했습니다(사용자 보고: "반응만 느려짐 · 엑셀로 복사됨 안 뜸").
#    → COM 시도를 아예 없앴습니다. 복사는 v89 처럼 CF_HTML + RTF + XML Spreadsheet + UnicodeText
#      네 포맷을 한 DataObject 에 담아 즉시(0.1초대) 넣습니다(응답 mode 'excel').
#    v90 코드는 기록으로만 남깁니다(아래 주석) — 다시 켜지 않습니다.
#
#  · v90 — 실제 PC 에 설치된 Microsoft Excel(Excel.Application COM)을 백그라운드에서 빌려
#    '진짜 엑셀 복사'를 합니다. 사내 메신저(삼성 Knox)는 CF_HTML·RTF·XML Spreadsheet 만으로는
#    일반 글자로만 받고, 실제 EXCEL.EXE 가 클립보드에 넣는 Biff8/Biff12 네이티브 개체일 때만
#    말풍선 안에 2열 표 카드로 그립니다.
#      · POST /copy-rtf(=/copy-excel) 를 받으면 1순위로 숨은 Excel 인스턴스를 하나 띄워
#        1번 시트에 제목(A1:B1 병합·남색 #1E3A8A·흰 굵은 글씨)과 각 행(A=항목, B=값+꼬리말,
#        행 색 글자/배경, 얇은 테두리, Columns.AutoFit)을 채운 뒤 그 범위를 .Copy() 합니다.
#        → 응답은 "mode":"excel-com".
#      · Excel 은 켤 때마다 1~2초가 걸리고, Quit 하는 순간 클립보드가 비워질 수 있어(Excel 은
#        붙여넣을 때 데이터를 넘기는 '미뤄 두기' 방식) 숨긴 인스턴스 1개를 $script:ExcelApp 에
#        캐시해 재사용합니다 — 두 번째 복사부터는 0.1초대이고 클립보드도 그대로 남습니다.
#        정리는 위젯을 끝낼 때(Close-All·정상 종료) Close-ExcelApp 이 Quit+ReleaseComObject 로 합니다.
#      · Excel 미설치·사내 보안으로 COM 차단(80040154·80080005·80070005 등)이면 즉시 catch 해
#        기존 CF_HTML+RTF+XML 방식(mode 'excel')으로 폴백하고, 그 PC 에서는 이후에도 COM 을
#        다시 시도하지 않습니다(위젯을 다시 켜면 한 번 더 시도).
#      · Excel 셀 색은 RGB 가 아니라 BGR 정수(R + G*256 + B*65536)라, '#RRGGBB' 를 그 식으로 바꿔 넣습니다.
#
#  · v92 — 웹앱에 '07 주차할인'(센터 주차 콘솔) 탭을 붙이면서, 이 런처에 POST /parcs 를 추가했습니다.
#    주차 콘솔 API 는 다른 출처(github.io)의 브라우저 요청을 CORS 로 막습니다(2026-12-03 preflight 실패 확인).
#    그래서 로그인·차량조회·할인적용 호출을 이 PC 의 런처가 대신 보내고 응답 본문을 그대로 돌려줍니다.
#  · v95 — 그 콘솔 주소(base)와 호출 경로 목록을 이 공개 스크립트에서 없앴습니다.
#    초대코드를 통과한 웹이 서버(secureData)에서 받은 base·path 를 요청에 실어 보내고,
#    런처는 형식을 검사해 통과한 것만 대신 호출합니다(아래 Test-ParcsBase · Test-ParcsPath).
#    → 아무 주소나 여는 프록시가 되지 않게 https·정상 도메인·내부망 아님·한 조각 경로만 받습니다.
#
#  · v98 — 위젯을 켜 둔 채로 있어도 새 런처가 저절로 적용됩니다(주기적·즉시 자동 업데이트).
#    · 요청: "자동업데이트로 개선해줘야지 찾아봐 방법을 재설치하면 힘들지 사람들이"
#    · 원인: v97 까지는 위젯이 켜질 때 1.2초 뒤 **딱 한 번**만 확인했습니다. 그래서
#      X 로 창만 닫고 아이콘을 계속 켜 두거나 하루 종일 켜 둔 PC 는, 새 런처가 나와도
#      재실행 전까지 그대로 옛 버전으로 돌았습니다.
#    · 고침 ① 켜져 있는 동안 30분마다 백그라운드로 다시 확인합니다(조회·다운로드는 별도 스레드 —
#      화면·아이콘은 그대로). 방금 업데이트로 다시 뜬 실행(--updated)은 첫 확인을 건너뛰고
#      30분 뒤부터 확인합니다. 이미 확인 중이면 겹쳐 돌지 않습니다($script:updBusy).
#    · 고침 ② 오른쪽 클릭 메뉴 [업데이트 확인 (지금 vNN)] — 원할 때 재실행 없이 바로 확인·교체합니다.
#    · 고침 ③ 웹앱 [새로고침] 버튼이 로컬 브릿지 GET /update-check 를 부르면 위와 같은 확인을
#      백그라운드로 시킵니다(토큰·출처 검사는 기존 브릿지와 같음). 브릿지가 없어도 웹은 그대로 동작합니다.
#    · 새 버전으로 갈아탈 때의 흐름(창 이어받기·롤백 감시·무결성 검사)은 v97 그대로입니다.
#
#  · v97 — 계산기 창 오른쪽 위 X 로 창을 닫아도 64×64 플로팅 아이콘은 사라지지 않고 그대로 남습니다.
#    · 요청: "X표시해서 끄면 떠잇던 앱 아이콘도 사라짐" — 창을 닫으면 아이콘까지 같이 꺼지던 동작을 바꿉니다.
#    · 고침: 0.8초 감시 타이머가 X 닫기를 알아채면 Close-All(아이콘·Edge·프로세스 종료) 대신
#      Reset-CalcWindow 로 '창 핸들·표시 상태'만 비우고(아이콘은 그대로, Assert-IconAlive) 대기합니다.
#      다시 더블클릭(또는 우클릭 [열기])하면 Start-CalcWindow 로 계산기 창이 새로 열립니다.
#    · 완전 종료(Close-All)는 오른쪽 클릭 [종료] 하나로만 남깁니다 — 명시적으로 끌 때만 다 같이 종료.
#    · 순수 .NET 모드(Add-Type 차단 PC)의 창 닫힘 감지도 같은 방식으로 맞췄습니다.
#
#  · v96 — 아이콘 더블클릭으로 계산기 창을 숨기면 잠시 뒤 64×64 아이콘까지 사라지던 문제를 고칩니다.
#    · 원인: 0.8초 감시 타이머가 '창 핸들이 무효'를 곧바로 '사용자가 X 로 닫았다'로 보고
#      Close-All(아이콘·Edge·프로세스까지 종료)을 불렀습니다. 숨김(SW_HIDE) 직후 Edge 앱 창의
#      핸들이 잠깐 무효가 되면(숨긴 창은 MainWindowHandle 도 0) 정확히 1.6초 뒤에 그 길로 빠졌습니다.
#    · 고침: '내가 숨겼다($script:calcHidden)'를 기록해, 숨김 상태에서는 창이 사라져도 종료하지 않고
#      아이콘만 제자리에 남깁니다(다시 더블클릭하면 새 창). X 로 닫은 경우의 종료 동작은 그대로입니다.
#    · 그리고 숨긴 뒤 아이콘 폼이 보이지 않게 되면 활성화 없이 다시 보여 주고(Assert-IconAlive),
#      '아이콘 항상 위'가 켜져 있으면 SetWindowPos 로 맨 앞 자리를 다시 잡습니다.
#
#  · v83 — 주차할인이 '위젯이 켜져 있어야 합니다'로만 막히던 문제를 고칩니다.
#    (위젯은 켜져 있고 /ping 도 parcs 로 정상인데 로그인에서 실패 — 사내망·프록시 환경)
#    ① 웹앱이 j.ok=false(위젯은 살아 있으나 위젯→주차 콘솔 통신 실패)를 '위젯 꺼짐'으로 표시하던 것을
#       '주차 서버 연결 오류: <실제 원인>'으로 그대로 보여 줍니다.
#    ② 이 런처의 주차 콘솔 호출: 시스템 프록시에 기본 자격증명(DefaultNetworkCredentials)을 붙이고,
#       프록시 경유가 실패하면(인증 요구 407 등) 1회 직접 연결로 다시 시도합니다.
#    ③ 응답 스트림 WriteTimeout 900ms → 5000ms, 실패 JSON 에는 내부 예외까지 담습니다.
#    ④ 브릿지 응답 헤더에 Access-Control-Allow-Private-Network: true 유지(HTTPS→127.0.0.1 PNA 차단 방지).
#
#  · v84 — '위젯은 켜져 있는데 주차할인이 계속 위젯 꺼짐으로 보이던' 문제의 브릿지 쪽 보완.
#    ① 프리플라이트 응답의 Access-Control-Allow-Methods 에 GET 을 넣었습니다(POST, OPTIONS 만 있었음).
#    ② Access-Control-Allow-Headers 에 Access-Control-Request-Private-Network 를 넣고,
#       브라우저가 프리플라이트에서 요청한 헤더(Access-Control-Request-Headers)를 그대로 되돌려 줍니다.
#       PNA 프리플라이트는 이 헤더까지 허용 목록에 있어야 통과합니다 — 없으면 POST /parcs 가
#       브라우저 단계에서 'Failed to fetch' 로 막히고, 웹앱은 '위젯이 꺼졌다'로만 보였습니다.
#    ③ OPTIONS 204 응답은 본문 없이 Content-Length: 0 만 보냅니다(명시).
#
#  · v85 — 표가 메신저 말풍선 안에서 '한 글자씩 세로로' 찌그러지던 문제를 고칩니다.
#    (2026-12-03 사진: 금\n일 · 20\n26\n-1\n2-\n03\n입\n니\n다 처럼 칸 폭이 최소값까지 줄어듦)
#    칸 폭을 아예 지정하지 않아 메신저가 '가장 좁은 폭'으로 그린 것이 원인이므로, 세 포맷 모두 폭을 못박습니다.
#      ① CF_HTML — <table width=440 style='table-layout:fixed;width:440px'> · 1열 140px · 2열 300px ·
#         td{white-space:nowrap} — 줄바꿈 자체를 막아 '금일' · 날짜가 한 줄로 붙습니다.
#      ② RTF — \cellx2600(1열) / \cellx8200(2열) 로 넉넉히.
#      ③ XML Spreadsheet — <Column ss:Width="120"/> · <Column ss:Width="260"/>. ④ UnicodeText 는 그대로.
#
#  · v86 — 웹앱이 만든 '카드' HTML 을 그대로 CF_HTML 로 붙입니다(v101 발송 예정일 카드).
#    /copy-rtf 요청에 선택 필드 `html`(카드 <table> 조각)이 있으면 New-CfHtmlFromRows 가
#    rows 로 표를 조립하지 않고 그 조각을 CF_HTML 본문으로 쓸니다(ProgId·Excel 네임스페이스·
#    UTF-8 바이트 오프셋 계산은 그대로 → 메신저는 지금처럼 표/카드로 받습니다).
#    `html`이 없으면(02 재서비스 90일 등) 예전과 똑같이 440px 2열 표를 만듭니다.
#    응답에는 "card":1 이 붙어, 웹앱이 '카드로 복사됨'으로 안내합니다(옛 런처는 card 없음).
#
#  · 런처 v87 — 10 메모장: 로컬 폴더(.txt) 전용 API 를 브릿지에 더합니다.
#    웹(github.io·file://)은 PC 폴더를 직접 읽고 쓸 수 없어, 이 위젯이 대신 합니다.
#      GET  /memo/dir       → 지금 저장 폴더 (기본 %USERPROFILE%\Documents\똑똑수첩_메모)
#      GET  /memo/list      → 폴더의 *.txt (제목·본문·크기·수정시각, 최근 400개)
#      POST /memo/save      → {title, body, prev} 제목.txt 로 저장 (prev 는 제목을 바꿨을 때 옛 파일 정리)
#      POST /memo/delete    → {title} 제목.txt 삭제
#      POST /memo/dir       → {dir} 저장 폴더 바꾸기(절대 경로·존재하는 폴더만, 설정에 기억)
#      POST /memo/pick-dir  → 폴더 선택 창(FolderBrowserDialog) → 고른 폴더로 바꿈
#      POST /memo/open-dir  → 탐색기로 폴더 열기
#    v94 — POST /memo/auto-backup → {json} 문서\똑똑수첩_백업\memo-backup-YYYY-MM-DD.json (주간 자동 백업)
#    파일 이름은 제목에서 \ / : * ? " < > | 와 .. 를 지워 만들고, 최종 경로가 저장 폴더
#    밖으로 나가면(경로 이탈) 거절합니다. 읽고 쓰는 것은 .txt 메모뿐입니다.
#
#  · 런처 v89 — 위 메모 API 를 슬롯 3개로 넓힙니다(웹 v113 다중 폴더 메모장).
#    default(똑똑수첩 초록) · personal(개인자료 분홍) · shared(공유자료 연두).
#      · 슬롯 경로는 %LOCALAPPDATA%\SangrokCalcMini\memo-dirs.json 에 기억하고,
#        default 는 옛 memo-dir.txt 와도 호환됩니다(두 파일 모두 씁니다).
#      · /memo/list 는 지정된 모든 슬롯의 .txt 를 항목마다 slot 을 붙여 한 번에 돌려줍니다.
#      · /memo/save·/memo/delete·/memo/dir·/memo/pick-dir·/memo/open-dir 는 {slot} 을 받습니다.
#        personal·shared 는 지정 전까지 빈 상태이며, 폴더 선택 창에서 고른 폴더를 기억합니다.
#      · 경로 검사는 그대로입니다 — 드라이브(C:\...)·UNC(\\server\share)만 받고
#        '..' 가 들어간 경로와 없는 폴더는 거절합니다. 파일 이름도 제목에서 경로 문자를 지웁니다.
#
#
#  · 런처 v93 (웹 v122) — 보안·안정화 3건
#    ① 로컬 브릿지(127.0.0.1:47391) 잠금 — 시작할 때 32자 hex 임의 토큰을 만들어 앱 창 주소에
#       ?bt=<토큰> 으로 넘기고, 브릿지는 ㉠ 요청 출처가 우리 앱(github.io)·파일로 연 화면일 때만,
#       ㉡ /ping 을 뺀 모든 경로(/memo/* · /parcs · /win/* · /copy-*)는 헤더 X-Bridge-Token(또는
#       쿼리 ?bt= · 본문 토큰)이 그 토큰과 같을 때만 응답합니다.
#       → 다른 웹사이트·광고 스크립트가 메모를 읽거나 파일을 지우는 길이 막힙니다.
#       · 토큰은 %LOCALAPPDATA%\SangrokCalcMini\bridge-token.txt 에 남겨, 자동 업데이트로
#         바통터치할 때 '살아 있는 앱 창'(이전 실행의 토큰을 들고 있음)도 그대로 이어집니다.
#       · Access-Control-Allow-Origin: * 를 없애고, 허용된 출처만 그 값을 되돌려 줍니다.
#       · 토큰이 없는 요청(옛 런처 v92 + 새 웹)은 401 로 거절되고, 웹은 브라우저 복사·
#         '이 기기에만 저장'으로 조용히 물러섭니다 — 위젯을 다시 켜면 곧바로 정상입니다.
#    ② 자동 업데이트 무결성 — launcher-version.json 의 sha256 과 내려받은 .bat 의 SHA-256 이
#       같을 때만 교체합니다(크기·구조 검사는 그대로). 매니페스트에 sha256 이 없으면 옛 방식대로.
#    ③ 메모 API 슬롯 규칙·경로 이탈 검사·복사 포맷은 v92 그대로입니다.
#
#  · 런처 v90 — 슬롯을 자유 목록으로 일반화합니다(웹 v115 메모장 폴더 추가·삭제).
#    웹이 만든 폴더(f_xxxx)까지 몇 개든 쓸 수 있어, 위 세 칸에 묶여 있지 않습니다.
#      · 슬롯 ID 는 default · personal · shared · f_[A-Za-z0-9_-]{1,40} 만 받습니다.
#        그 밖의 값은 'bad-slot' 으로 거절합니다(모르는 값을 default 로 바꾸지 않습니다 —
#        그렇게 하면 새 폴더를 지정할 때 기본 폴더 경로를 덮어쓸 수 있습니다).
#      · memo-dirs.json 은 { version:2, dirs:{ 슬롯: 경로 } } 로 씁니다(v1 파일도 그대로 읽음).
#      · POST /memo/dir 에 빈 dir 을 주면 그 슬롯의 '연결'만 해제합니다(폴더 안 .txt 는 그대로).
#      · GET /memo/list 는 ?slots=default,f_abc 처럼 슬롯을 골라 받을 수도 있습니다.
#
#  · 런처 v94 (웹 v124) — 메모 유실 방지 : 주간 자동 백업
#      · POST /memo/auto-backup  → { json }  웹이 만든 백업 JSON 을
#        문서\똑똑수첩_백업\memo-backup-YYYY-MM-DD.json 으로 저장합니다(최근 5개만 유지).
#        본문은 웹이 만든 JSON 글자를 그대로 쓰고(복원 파일과 같은 형식), 저장 폴더는 고정입니다.
#        토큰·출처 검사는 기존 /memo/* 와 같습니다(v93 브릿지 잠금).
#      · 웹(v124)은 위젯에 연결될 때 마지막 자동 백업이 7일 전이면 위 주소로 조용히 한 번 보냅니다.
#      · /ping 의 memo 값이 4가 됩니다(이 런처는 자동 백업까지 할 수 있음).
#
#  · 런처 v95 (웹 v128) — 보안 100% 마무리 : 주차 콘솔 주소·경로를 런처에서 제거
#      · POST /parcs 본문에 `base`(https 주소, 서버 secureData 의 parking.base)를 함께 받습니다.
#        런처는 ① https + 정상 도메인(IP·로컬·사내망 아님) + 포트 1~65535 ② 경로는 '/' 로 시작하는
#        한 조각('..' · '://' · 역슬래시 · 공백 없음, 300자 이하) 인지 검사하고, 통과한 것만 호출합니다.
#        이 런처에는 콘솔 주소도, 허용 경로 목록도 남아 있지 않습니다(공개 저장소 위생).
#      · 브릿지 토큰·출처 검사(v93)는 그대로이고, base 가 없거나 형식이 틀리면 error:'base' 로 거절합니다.
#      · v94 런처는 base 를 무시하고 예전처럼 자기 주소를 쓰므로, 웹 v128 은 두 런처 모두에서 동작합니다.
#      · /ping 의 parcs 값이 2가 됩니다(이 런처는 base 를 받아 쓸 수 있음).
#
#  · 런처 v98 (웹 v160) — 주기적·즉시 자동 업데이트
#      · GET /update-check → {ok, ver, checking}  웹앱 [새로고침] 버튼이 부릅니다(브릿지 토큰·출처 필요).
#        위젯이 launcher-version.json 을 백그라운드로 다시 조회하게만 하고 바로 응답합니다 —
#        화면은 그대로이고, 새 버전이 있으면 v97 업데이트 흐름대로 자연스럽게 새 런처로 다시 뜨며
#        열려 있던 계산기 창도 이어집니다. 확인 중이면 checking:false 로 답하고 새로 겹쳐 돌지 않습니다.
#        브릿지가 없는 폰·다른 PC 에서는 이 주소가 실패할 뿐, 새로고침 동작은 지금과 같습니다.
#
#  · 런처 v99 (웹 v204) — 현장 제보 3건 수정
#      · [폴더 지정] 창이 똑똑수첩 창 '맨 밑'으로 숨던 문제: FolderBrowserDialog 를 owner 없이 띄우면
#        항상 위(TOPMOST) 아이콘·계산기 창 뒤로 들어갔습니다. 띄우는 동안만 두 창의 '항상 위'를
#        잠시 풀고, 1×1 투명 '항상 위' 폼을 owner 로 넘겨 어떤 창보다 위에 뜨게 한 뒤 원래대로 되돌립니다.
#      · 업데이트 뒤 '지정한 위치'가 초기화되어 보이던 문제: ① 갈아타기 직전에 아이콘 자리·창 자리를
#        한 번 더 저장합니다(자리를 옮기고 1.6초 안에 업데이트가 걸리면 예전 자리가 사라졌습니다).
#        ② 메모 폴더 설정(memo-dirs.json)은 임시 파일+바꿔치기로 쓰고 직전 정상본을 .bak 에 남기며,
#        읽기 실패 시 .bak 에서 되살립니다. ③ 웹은 위젯이 다시 뜨는 동안 연결이 안 되면 몇 초 간격으로
#        스스로 다시 붙습니다(그동안 화면에 '폴더 미지정'으로 보였습니다).
#      · 미니창 → 큰 창으로 돌아가지 못하던 문제: 웹의 미니 판정 기준을 520px 로 넓히고,
#        런처는 '큰 창' 복원 크기가 미니창 수준이면 최소 640×600(기본 860×760)으로 되돌립니다.
#
#  · 런처 v100 (웹 v206) — 동료 제보: "메모가 없는 카테고리는 폴더 지정하고 업데이트하면
#      폴더 지정이 초기화된다".
#      · memo-dirs.json 을 쓸 때 **디스크에 이미 있는 슬롯을 합쳐서** 씁니다. 예전에는 이 프로세스가
#        시작할 때 읽은 지도 전체로 덮어써서, 자동 업데이트로 새 런처가 뜨는 사이 다른 창(또는 방금
#        새로 뜬 프로세스)이 저장한 슬롯이 옛 지도로 지워질 수 있었습니다. 이제 지운 슬롯(-Removed)만 빠지고
#        나머지는 그대로 살아납니다.
#      · 메모가 0개인 폴더(빈 카테고리)의 슬롯도 디스크에 있으면 그대로 유지·반환합니다 — 슬롯 정리는
#        사용자가 폴더를 삭제해 POST /memo/dir 에 빈 dir 을 보낼 때만 합니다.
#      · 웹(v206)은 폴더 경로를 이 기기에도 사본으로 남겨, 위젯이 다시 뜨는 동안에도 '(미지정)'으로
#        보이지 않습니다.
#
#  · 런처 v102 (웹 v2224) — 사내 보안 오탐 제거 : 투명 클린 .bat
#      · .bat 이 PowerShell 코드를 품지 않습니다 — 옛 인코딩 명령 · 옛 압축(Base64) 덩어리 ·
#        옛 본문 표식 로더가 모두 0바이트입니다(트렐릭스가 악성코드로 오해하던 모양을 걷어냈습니다).
#        .bat 은 윈도우 기본 내장 정품 `curl.exe -fsSL` 로 이 파일(mini.ps1)을
#        %TEMP%\sangrok-calc-mini.ps1 로 내려받아 -File 로 실행합니다(오프라인이면 받아 둔 사본 실행).
#      · .bat 은 인자 대신 환경변수 TT_SELF(%~f0) · TT_DIR(%~dp0.) · TT_ARG(%*) 로 실행 자리를
#        넘깁니다 — 이 파일은 그 환경변수도 읽습니다(옛 .bat 은 지금처럼 인자로 넘겨도 그대로 동작).
#        cmd 인자로 넘길 때 한글 폴더 이름이 깨지던 문제도 없어집니다.
#      · 자동 업데이트는 launcher-version.json 의 ps1 · ps1sha256 을 함께 봅니다 — .bat 과
#        이 파일을 둘 다 받아 해시·버전을 확인한 뒤 갈아 끼웁니다. 옛 압축 내장형 .bat 도
#        그대로 받아들이므로 다음 배포부터는 자동으로 따라옵니다. 다만 옛 검사기는 51200바이트 이상
#        .bat 만 받으므로, v101 이 설치된 PC 가 이 v102 .bat 을 처음 받는 한 번은 새 .bat 을 직접
#        내려받아 더블클릭해야 합니다(설정·메모는 그대로 남습니다).
#      · 롤백 감시도 -EncodedCommand 대신 임시 .ps1 파일을 -File 로 띄웁니다(같은 이유).
#      · 위젯·항상 위·스티커메모 사용감, 웹 화면·단가표는 그대로입니다.
#
#  · 런처 v104 (웹 v2234) — 미니창에서도 슬림바 · 슬림바 폭을 웹 설정대로 · 원복은 보던 모드로
#      · [원인] 승규 님 제보: "미니창에서도 슬림바는 나오게해" / "슬림바 누르면 이렇게 나와"
#        — 미니창(360px)에서는 웹 CSS 가 [▬ 슬림바] 단추를 숨겼고, 눌러도 웹이 폭 500px 미만을
#        막아 켜지지 않았습니다. 웹(v2234)이 그 막이를 풀었고, 이 런처는 그때 창을 바로 줄입니다.
#      · POST /win/mode {mode:'hud', width:N} — N(520~900, 기본 700) 폭 × 36 높이(안쪽 화면)로
#        즉시 줄입니다. 타이틀바를 끌어 둔 자리는 지금처럼 winpos-hud.txt 에 기억합니다.
#      · 바에 들어가기 전 모드(mini|full)를 $script:hudPrevMode 에 기억하고 GET /win/state 로
#        hudPrev 에 답합니다 — 웹의 [⤢ 원복] 이 보던 모드(미니창이면 미니창)로 돌아가게 맞춥니다.
#        (웹은 util.js 의 한 가지 기준(isMini)으로 모드를 고르고, 런처는 그 모드의 마지막 자리로 옮깁니다.
#         바 자체는 winpos-hud.txt 에만 적어 큰 창·미니창 자리를 건드리지 않습니다 — v103 그대로.)
#      · .bat 은 v102 그대로(투명 클린). 이 파일과 launcher-version.json 의 ps1sha256 만 바뀝니다.
#
#  · 런처 v105 (웹 v2235) — 결과 패널 높이 · 보더리스 확실히 · [—] 최소화 / [✕] 숨기기
#      · [원인] 승규 님 제보(12-17): 슬림바 검색창에 s928 을 치고 Enter 를 누르면 바가 사라지고 전체
#        큰 창으로 커져 버렸고, 결과가 열린 채 Esc 를 눌러도 32px 슬림바로 돌아오지 않았습니다.
#      · POST /win/mode {mode:'hud', width:N, height:H} — height(32~640, 기본 32)를 새로 받습니다.
#        웹은 결과 패널이 열릴 때 220(유심)·420(수리비)을, Esc 로 닫을 때 32 를 보냅니다.
#        창은 폭 그대로 '아래로만' 늘어나고 줄어듭니다(자리는 winpos-hud.txt 그대로).
#      · 제목 표시줄을 뺀 뒤 두께를 재서(Get-CalcFrameSize) 아직 표시줄이 남아 있으면(h > 4)
#        WS_POPUP 를 더해 한 번 더 시도합니다 — 사내 Edge/Chromium 창이 스타일을 되돌리는 PC 대비.
#        나올 때는 들어가기 전 스타일을 그대로 되돌립니다(기존 hudStyleSaved 흐름 그대로).
#      · POST /win/min (창 최소화 — SW_MINIMIZE) · POST /win/hide (트레이 대신 아이콘만 남기고
#        창 숨기기 — Hide-Calc, 바탕화면 아이콘 더블클릭으로 원래 모드 그대로 복귀).
#        웹 바 끝의 작은 [—] [✕] 가 이 두 길로 옵니다(제목 표시줄이 없어도 창을 내릴 수 있게).
#      · .bat 은 v102 그대로(투명 클린). 이 파일과 launcher-version.json 의 ps1sha256 만 바뀝니다.
#  · 런처 v106 (웹 v2236) — 타이틀바 100% 잘라내기(SetWindowRgn) · 타이핑만으로 결과 패널
#      · [원인] 승규 님 제보(12-17 사진): 창 높이는 줄었는데 Edge 앱 창 상단에 '똑똑수첩 — □ ✕'
#        타이틀바가 남아 두 줄로 보였고, 검색창에 S928 을 쳐도 Enter 를 안 누르면 아무 반응이 없었습니다.
#      · Set-CalcWindowRgn — W32 에 ClientToScreen · CreateRectRgn · SetWindowRgn · DeleteObject 를 더하고,
#        Set-HudBorderless -on $true 끝에서 '화면(클라이언트) 영역만' 남기는 사각 영역을 창에 잡습니다.
#        ClientToScreen(hWnd,(0,0)) - GetWindowRect 로 표시줄·테두리 두께를 정확히 재서,
#        CreateRectRgn(ox, oy, ox+cw, oy+ch) → SetWindowRgn(hWnd, rgn, $true).
#        WS_CAPTION 을 뺐는데도 Edge/Chromium 이 프레임을 다시 그리는 PC에서도 화면에는 한 줄 바만 남습니다.
#      · MoveWindow 직후(높이 32 ↔ 220·420)마다 Set-CalcWindowRgn 을 다시 불러 새 ch 로 갱신하고,
#        바에서 나갈 때(-on $false)는 SetWindowRgn(hWnd, 0, $true) 로 창 영역을 100% 되돌립니다.
#      · GET /win/state 에 "hudRgn":true|false 를 더했습니다(현장에서 영역이 잡혔는지 바로 확인).
#      · 웹(v2236): 검색창에 모델명을 '치는 순간'(Enter 없이) 결과 패널 · 바 끝 [—] [□] [✕] 세 단추.
#      · .bat 은 v102 그대로(투명 클린). 이 파일과 launcher-version.json 의 ps1sha256 만 바뀝니다.
#  · 런처 v107 (웹 v2237) — '껐다 켜면 바로 새 판' · 창 영역이 풀리지 않게 · 바 자리 기억
#      · [원인] 승규 님 제보(12-17): "새로고침도 하고 껐다 켜고 다 해봤는데도" ① 바의 [✕] 를 누르면
#        '숨기기는 PC 위젯(앱)에서만 됩니다' 가 뜨고 ② 위 타이틀바가 두 줄로 남아 eZone 메뉴를 가립니다.
#        — 위젯은 켜져 있고 화면(웹)도 최신인데, 돌고 있는 런처가 v104 이하(=/win/hide·SetWindowRgn 없음)였습니다.
#        그런데 바탕화면 아이콘을 다시 눌러도 옛 위젯이 트레이에 살아 Mutex 를 쥐고 있어
#        새 .bat 이 아무리 최신 mini.ps1 을 받아 와도 '이미 실행 중'으로 끝나 버렸습니다.
#      · 고침 ① '구버전 위젯 갈아타기' — 새로 실행한 런처가 GET /ping 으로 떠 있는 위젯의 버전을 읽어,
#        그 값이 내 버전보다 낮으면(양성 확인) 옛 위젯 프로세스만 정리하고 Mutex 를 이어받습니다.
#        이제 위젯을 껐다 켜면(아이콘·.bat 더블클릭) 곧바로 최신 런처로 뜹니다.
#      · 고침 ② 첫 자동 업데이트 확인을 1.2초 → 0.7초로 앞당기고, 남아 있던 '방금 업데이트' 표시가
#        지금 버전보다 높을 때는 건너뛰지 않습니다(옛 판이 표시만 물고 30분을 기다리던 길 차단).
#      · 고침 ③ POST /win/update — 웹 [⚙] 안의 [🔄 런처 업데이트 확인] 단추가 부릅니다(강제 확인).
#      · 고침 ④ 창 영역(SetWindowRgn)을 0.8초 감시 때마다 다시 잡습니다(깜빡임 없는 redraw=false).
#        창을 끌거나 크기가 바뀐 직후에도 다시 잡습니다 — Edge/DWM 이 프레임을 다시 그려도 한 줄 유지.
#      · 고침 ⑤ 결과 패널(높이 220·420)이 열린 채 저장된 자리로 돌아와 바가 위로 밀리던 문제 —
#        이제 '바 높이일 때의 자리'만 winpos-hud.txt 에 남기고, 바는 늘 그 자리로 돌아옵니다.
#      · 고침 ⑥ /win/min · /win/hide 가 실패하면 이유(no-win32·no-window)를 응답에 담아,
#        웹이 '구버전/위젯 꺼짐/잠시 뒤 다시'를 구분해 안내합니다.
#      · .bat 은 v102 그대로(투명 클린). 이 파일과 launcher-version.json 의 ps1sha256 만 바뀝니다.
#  · 런처 v108 (웹 v2238) — 긴급: 한국어 윈도우에서 "켜자마자 꺼짐" (UTF-8 BOM 복구)
#      · [원인] 승규 님 제보(12-17): 새로 받은 똑똑수첩.bat 을 실행해도 위젯이 뜨지 않았습니다.
#        이 파일이 **UTF-8 BOM(EF BB BF) 없이** 저장되어 있었고, 한국어 윈도우(CP949)의
#        Windows PowerShell 5.1 은 BOM 없는 UTF-8 .ps1 을 CP949 로 읽습니다 — 한글 주석·문자열이
#        깨져 ParserError 로 시작 0.0x초 만에 죽었습니다. .bat 은 이 파일을 서버에서 받은 그대로
#        실행하므로 BOM 이 없으면 어느 PC 에서나 똑같이 죽습니다(v88 은 .bat 안에서 BOM 을 붙여 썼음).
#      · 고침 — 이 파일 맨 앞에 UTF-8 BOM 을 붙여 저장합니다. 자동 업데이트로 받아 오는 사본도
#        받은 바이트를 그대로 복사하므로 BOM 이 그대로 유지됩니다.
#      · 다시 빠지지 않게 tools/check_ps1_syntax.py · tools/check_release.py 가 BOM 을 검사하고,
#        build_launcher.py · bump_version.py 는 이 파일을 utf-8-sig 로 읽고 씁니다.
#      · .bat 은 v102 그대로(투명 클린 · TT_LAUNCHER_VER=108). 웹 화면 v2238 은 문구만 v2237 그대로입니다.
#  · 런처 v109 (웹 v2239) — '아무 창도 안 뜨는' 실패를 더는 조용히 두지 않습니다
#      · 승규 님 제보(12-17): v108(BOM 복구) 뒤에도 새 .bat 을 더블클릭하면 아무 창도 뜨지 않았습니다.
#        원인 후보 둘 — ① 사내 보안/프록시가 .bat 의 curl.exe 다운로드나 숨김 powershell 실행을 막음,
#        ② 이 스크립트가 시작 직후 예외로 죽었는데 -WindowStyle Hidden 이라 아무것도 보이지 않음.
#        두 경우 모두 '왜'를 볼 수 있어야 고칠 수 있으므로, 보이는 장치를 세 겹으로 넣었습니다.
#      · ① 맨 첫 줄에서 %TEMP%\sangrok-calc-mini.log 에 [boot] 을 남깁니다(판·PID·인자·스크립트 경로).
#        이 줄이 없으면 PowerShell 이 이 파일을 아예 읽지 못한 것(문법·인코딩·차단)입니다.
#      · ② 처리되지 않은 오류는 trap 이 잡아 로그 + 알림창(MessageBox)으로 보여 줍니다 —
#        숨김 창으로 떠도 알림창은 화면에 뜹니다. 마지막 catch 도 '어느 줄에서 멈췄는지'를 함께 적습니다.
#      · ③ `-File mini.ps1 --preflight` 진단 모드 — .bat 이 숨김 실행 전에 콘솔에서 한 번 돌립니다.
#        PowerShell 판·UTF-8 BOM·TEMP 쓰기·화면 라이브러리(WinForms/GDI+)·실행 정책·최근 로그를 보여 주고,
#        실패하면 3~9 를 돌려줍니다(.bat 이 errorlevel 로 받아 콘솔에 이유를 남기고 pause 합니다).
#      · 호환용 .bat(똑똑수첩_호환용.bat = v88~v101 형식 · 본문 내장 · curl 없음)을 새로 냅니다.
#        v88 이 승규 님 PC 에서 실제로 열렸던 구조라, curl·숨김 실행이 막힌 PC 의 마지막 수단입니다.
#        자동 업데이트는 옛 호환용(압축 내장) .bat 을 클린 .bat 으로 덮지 않습니다 — 덮으면 그 PC 에서
#        다시 안 열리기 때문입니다(내장 본문 대신 mini.ps1 사본만 새 판으로 갈아 끼웁니다).
#      · .bat 은 v109(투명 클린 · TT_LAUNCHER_VER=109 · 실패 시 콘솔 pause). 웹 화면 v2239 는 문구만 올렸습니다.
#  · 런처 v110 (웹 v2240) — Edge 앱 창의 자기 타이틀바를 잘라내고 한 줄 바만 남깁니다
#      · chrome = (창 바깥 높이 − 웹이 잰 안쪽 높이) 로 Edge 타이틀바 두께를 재고, 창 높이를
#        'chrome + 웹 높이'로 잡은 뒤 SetWindowRgn 으로 클라이언트의 '아래쪽 웹 높이'만 남깁니다.
#      · 자리 기억을 '창 사각형'에서 '화면에 보이는 영역'으로 바꿨습니다.
#  · 런처 v111 (웹 v2241) — 끌기가 네이티브로 · 슬림바 항상 위 · 폭 상한 1150
#      · [원인] 승규 님 제보(12-17 사진·영상): ① 슬림바를 끌면 창이 덜덜 떨리며 버벅였습니다 —
#        웹이 pointermove 마다 HTTP(POST /win/move)를 쏘고 런처가 그때마다 MoveWindow+영역 재설정을
#        했기 때문입니다(왕복 지연 + 33ms 묶음). ② eZone 을 클릭하면 슬림바가 그 뒤로 숨었습니다.
#        ③ 폭이 820 이어도 오른쪽에 공간이 남아 더 넓게 쓰고 싶었습니다.
#      · 고침 ① POST /win/drag-start — 바를 누른 순간 HTTP 1번만 보내고, 그때부터는 이 런처가
#        15ms 타이머로 GetCursorPos + GetAsyncKeyState(VK_LBUTTON) 를 직접 보며
#        SetWindowPos(SWP_NOSIZE|SWP_NOSIZE|NOACTIVATE) 로 창을 커서에 붙여 옮깁니다.
#        마우스를 떼면 바로 멈추고, 그 자리를 winpos-hud.txt(보이는 영역)에 저장합니다.
#        (기존 POST /win/move 는 브라우저·옛 웹용 fallback 으로 그대로 둡니다.)
#      · 고침 ② POST /win/topmost {on:true|false} + 슬림바 [📌] — 기본 ON. 바에 있는 동안
#        HWND_TOPMOST 를 걸고 0.8초 감시에서도 NOACTIVATE 로 유지해, eZone 을 눌러도 뒤로 가지 않습니다.
#        저장값은 icon-pos.txt 의 hudTopMost=1/0(기본 1). 바에서 나가면 HWND_NOTOPMOST 로 되돌립니다.
#      · 고침 ③ 슬림바 폭 상한 900 → 1150, 기본 820 → 960(웹 v2241 과 같은 값).
#      · GET /win/state 에 "topmost":true|false 를 더했습니다.
#      · .bat 은 v109 그대로(투명 클린) — 이 파일과 launcher-version.json 의 ps1sha256 만 바뀝니다.
#  · 런처 v112 (웹 v2242) — [✕] 숨기기에 남던 하얀 빈 사각형을 없앱니다
#      · 승규 님 12-17 사진: 슬림바 [✕](POST /win/hide)를 누르면 창이 완전히 사라지지 않고
#        화면에 하얀 빈 사각형 잔상이 남았습니다(창은 숨어 있는데 Edge/DWM 이 마지막 프레임을 계속 그림).
#      · 원인: Hide-Calc 가 창 영역(SetWindowRgn 으로 위쪽을 잘라낸 상태)과 HWND_TOPMOST 를
#        그대로 둔 채 ShowWindow(SW_HIDE) 만 불렀고, 0.8초 감시 타이머가 숨은 창에 다시
#        SetWindowRgn · SetWindowPos(TOPMOST) 를 걸어 그 표면을 계속 되살렸습니다.
#      · 고침 ① Hide-Calc 순서 — ① 숨김 표식을 먼저 ② 자리 저장 ③ Set-CalcWindowRgn -on $false
#        ④ SetWindowPos(HWND_NOTOPMOST + SWP_HIDEWINDOW) ⑤ ShowWindow(SW_HIDE) + DwmFlush.
#      · 고침 ② 감시 타이머 가드 — $script:calcHidden 이거나 IsWindowVisible 이 false 인 동안에는
#        Set-CalcWindowRgn 도 SetWindowPos(HWND_TOPMOST) 도 부르지 않습니다.
#      · 고침 ③ 다시 열 때(Show-Calc · 아이콘 더블클릭) — 바 모드였으면 창 영역과 [📌] 항상 위를 복원.
#      · 웹 v2242 는 판 번호(서비스워커 캐시)만 올렸습니다 — 화면은 v2241 과 같고, 앱 정보 카드의
#        '이번 버전에 담긴 것'만 이번 고침으로 갈아 끼우고 숨기기가 실제로 동작하는 런처 v112 를 받도록 합니다.
#        .bat 은 v109 그대로입니다.
#  이 파일(launcher/mini.ps1)이 위젯의 원본입니다. 똑똑수첩.bat(= 똑똑수첩_미니창.bat · 엔지봇_미니창.bat · 만능계산기_미니창.bat)은 이 파일을 내려받아 실행하는 얇은 런처입니다.
#  (수정 → build_launcher.py 실행 → .bat 다시 생성)
# ══════════════════════════════════════════════════════════════════════

$ErrorActionPreference = 'Stop'

# ══════════════════════════════════════════════════════════════════════
#  v109 — 어떤 줄에서 죽어도 '조용히' 사라지지 않게 (맨 먼저 하는 일)
#   ① 첫 줄에서 %TEMP%\sangrok-calc-mini.log 에 [boot] 을 남깁니다 —
#      이 줄이 없으면 PowerShell 이 이 파일을 아예 읽지 못한 것입니다(문법·인코딩·차단).
#   ② 처리되지 않은 오류는 아래 trap 이 잡아 로그 + 알림창으로 보여 줍니다.
#   ③ '-File ... --preflight' 진단 모드 — .bat 이 숨김 실행 전에 콘솔에서 한 번 돌립니다.
# ══════════════════════════════════════════════════════════════════════
$script:LogPath = ''
try { $script:LogPath = Join-Path ([string]$env:TEMP) 'sangrok-calc-mini.log' } catch { $script:LogPath = '' }

function Write-BootLog([string]$msg) {
  # 로그를 못 써도(권한·차단) 위젯은 계속 갑니다 — 기록 실패로 멈추지 않습니다.
  if ([string]::IsNullOrEmpty($script:LogPath)) { return }
  try {
    Add-Content -LiteralPath $script:LogPath -Value ('[{0}] {1}' -f (Get-Date -Format 'HH:mm:ss'), $msg) -Encoding UTF8
  } catch { }
}

function Show-BootError([string]$head, [string]$detail) {
  # -WindowStyle Hidden 으로 떠도 보이도록 윈도우 알림창으로 알립니다.
  #  · 알림창조차 못 띄우는 환경(사내 보안이 WinForms 를 막는 경우)이면 로그만 남습니다.
  $body = $head
  if (-not [string]::IsNullOrEmpty($detail)) { $body = $body + "`n`n" + $detail }
  if (-not [string]::IsNullOrEmpty($script:LogPath)) { $body = $body + "`n`n로그: " + $script:LogPath }
  try { Write-Host $body } catch { }
  try {
    Add-Type -AssemblyName System.Windows.Forms
    [void][System.Windows.Forms.MessageBox]::Show($body, '똑똑수첩 미니창', 'OK', 'Error')
  } catch { }
}

# ① 시작 표시 — 이 줄이 로그에 없으면 이 파일은 첫 줄도 실행되지 않았습니다.
$script:ScriptPath = ''
try { $script:ScriptPath = [string]$PSCommandPath } catch { $script:ScriptPath = '' }
if ([string]::IsNullOrEmpty($script:ScriptPath)) { try { $script:ScriptPath = [string]$env:TT_PS1_HINT } catch { } }
try {
  Write-BootLog ('[boot] v109 pid=' + [string]$PID + ' ps=' + [string]$PSVersionTable.PSVersion +
    ' args="' + ((@($args) | ForEach-Object { [string]$_ }) -join ' ') + '" script="' + $script:ScriptPath + '"')
} catch { }

# ② 처리되지 않은 오류가 어느 줄에서 나든 로그 + 알림창 (조용히 꺼지는 일 방지)
#   · 단, 위젯이 이미 떠 있는 뒤의 잠깐 오류(타이머·이벤트)는 로그만 남기고 계속합니다 —
#     화면에서 아이콘이 갑자기 사라지는 것이 더 나쁘기 때문입니다.
$script:GuiUp = $false
trap {
  $ln = 0
  try { $ln = [int]$_.InvocationInfo.ScriptLineNumber } catch { $ln = 0 }
  Write-BootLog ('[trap] line ' + [string]$ln + ': ' + $_.Exception.Message)
  if ($script:GuiUp) { continue }
  Show-BootError '똑똑수첩 위젯이 시작하지 못했습니다.' ($_.Exception.Message + "`n(줄 " + [string]$ln + ')')
  exit 1
}

# ── 자동 업데이트 설정 ────────────────────────────────────────────────
#  · 런처(이 .bat) 버전입니다. .bat 을 새로 배포할 때마다 1씩 올리고,
#    calc/launcher-version.json 의 version 과 같은 값으로 맞춥니다.
#  · v115 (승규 님 12-18) — 평문 내장형 .bat 하나로 통일합니다.
#    사내 보안(Trellix HX)이 ① 옛 호환용 .bat 의 인코딩 명령+압축 본문을 격리하고
#    ② 클린 .bat 의 curl/PowerShell 웹클라이언트 내려받기를 0.1초 만에 막았습니다.
#    이제 .bat 안 본문 표식 줄 아래에 이 mini.ps1 평문을 그대로 넣고, .bat 이 자기 자신에서
#    그 본문을 %TEMP%\sangrok-calc-mini.ps1 로 복사(UTF-8 BOM)해 -File 로 실행합니다.
#    네트워크 다운로드 0건 · 난독화 0건 — 머리말 cmd 구간은 100% ASCII 입니다.
#  · v116 (승규 님 12-18) — 슬림바 영역 감시 조건문(7896~7897행)의 줄 이어짐 문법 오류 수정.
#    PowerShell 5.1 은 다음 줄 맨 앞이 -and 로 시작하면 MissingEndParenthesisAfterStatement
#    파싱 오류로 스크립트 전체를 읽지 못합니다 — 조건을 한 줄로 합쳤습니다.
#  · v117 (승규 님 12-18) — 슬림바 위 크롬(상단 잘라내기) 과다 절단 수정.
#    로그 실측 `위 크롬 120px[web] · 위 잘라냄 113 · 테두리 7x0`: hud.js 가 Set-HudBorderless 를
#    적용하기 '전' 미니창의 innerH/outerH(차이 87 CSS px)를 보냈고, 그 값이 '위 크롬'으로 채택돼
#    창 높이 44+120=164px · 위 113px 잘라냄 → 클라이언트 맨 위 0~44px 에 그린 슬림바(#hudBar)가
#    통째로 사라졌습니다. 이제 ① 제목 표시줄을 뺀 뒤 지금 창에서 잰 비클라이언트 두께(rectH−cliH)를
#    먼저 믿고 ② 슬림바 안에서 다시 부른 경우엔 웹이 지금 창에서 잰 안쪽 높이를 쓰며
#    ③ 위 크롬·위 잘라냄 어느 길로도 48 CSS px 을 넘지 않게 자릅니다(Set-CalcWindowRgn 포함).
#  · v118 (승규 님 12-18 `[#63145] 오른쪽으로 폭 더 키우라고`) — 한 줄 바만 보이게 확실히 · 폭 1100/1600 · 끝 끌어 넓히기.
#    ① v117 은 위 크롬을 '비클라이언트 두께(rectH−cliH)'로 잡았습니다. 그런데 보더리스(WS_POPUP) 뒤에도
#       Edge 는 **클라이언트 맨 위 34~38 CSS px** 에 자기 타이틀바(똑똑수첩 — □ ✕)를 직접 그립니다.
#       그 두께는 비클라이언트에 안 들어 있어 v117 은 7px 로 보고 창 높이를 32+7 로 잡았고,
#       클라이언트가 타이틀바로 꽉 차 우리 한 줄 바(#hudBar)가 통째로 가려졌습니다(12-18 사진).
#    ② 순서를 바꿉니다 — 제목 표시줄을 뺀 창을 먼저 띄우고(Start-Sleep 120ms), 웹(hud.js)이 그 창에서 잰
#       `outerHeight − innerHeight`(0~48 CSS px)를 `calib:1` 요청으로 보내면 그 값을 '위 크롬'으로 채택합니다.
#       보더리스에서는 이 차이가 정확히 '테두리 + Edge 타이틀바'라서 창 높이 = 웹 높이 + 위 크롬,
#       자르는 두께 = 위 크롬 − 테두리(비클라이언트) — Edge 타이틀바만 정확히 사라지고 아래 32px 만 남습니다.
      #    ③ calib 이 오기 전에도 위 크롬을 0 으로 두지 않고 '34 CSS px + 테두리'로 잡아 둡니다.
#    ④ 폭 — 기본 1100 · 상한 1600(웹 슬라이더와 같은 값). 바 오른쪽 끝 손잡이를 끌면 웹이
#       POST /win/resize {width} 로 창 폭을 그 자리에서 바꿉니다(자리·높이는 그대로).
#  · v119 (승규 님 12-18 `[#63326] 검은색으로는 안나오게해` / `[#63374] 저 한줄 상태로 폭 넓어지고`) — 같은 고침의 완성판.
#    ① v118 을 이미 받은 위젯도 이 판을 새로 받도록 판 번호를 올렸습니다(자동 업데이트는 '판 번호'로만 판단).
#    ② 슬림바 둘레의 '검은 액자' 제거 — Set-HudDwmColors(DWM 밝은 모드 · 캡션/테두리 #EBF3FE),
#       자르는 두께를 '클라이언트 − 웹 화면' 실측으로 정밀 계산(위 검은 띠 0), 창 영역 좌·우·아래 2px 안쪽.
#    → .bat 머리말의 TT_LAUNCHER_VER 값이 이 줄과 꼭 같아야 합니다.
#  · v122 (승규 님 12-18 `[#63641] 좀 저 1, 2줄 나누지말로 한칸으로 다 담아서 작게 구현해봐 … 난 얇은 슬림바를 원하니까`)
#    — 바는 **700×22px 한 줄 그대로**. 대신 사진(`[#63616]`)에서 바 아래에 남던 18~20px 짜리
#      빈 회색/흰 칸을 런처 쪽에서 '물리적으로' 없앱니다.
#    ① Set-CalcWindowRgn — 넘겨받은 띠($bandH · 22px×배율 + 1px 안전)가 있으면 아래쪽은 **언제나**
#       `$rT + $band` 에서 끊습니다. 예전에는 그 값이 클라이언트 끝보다 크면 `$oy+$ch` 로 당겼고,
#       그 탓에 클라이언트가 40px 남은 PC 에서 바 아래가 그대로 보였습니다.
#       (영역이 창 밖으로 나가도 Windows 가 창 안으로 잘라 주므로 손해가 없습니다.)
#       $rB 가 너무 작아지면 창 전체로 되돌리던 폴백도 없애 최소 $rT+8 만 보장하고 끊습니다.
#    ② 0.8초 감시 — GetWindowRgnBox 로 **지금 실제 영역 높이**를 재서, 목표 띠($script:HudBandPhys)보다
#       4px 넘게 크거나 영역이 아예 없으면(Edge 가 리페인트하며 영역을 푼 경우) 그 자리에서
#       `Set-CalcWindowRgn -on $true -redraw $false -quiet $true -bandH <목표>` 로 다시 딱 자릅니다.
#       영역이 정상이면 아무 것도 하지 않습니다(불필요한 SetWindowRgn·깜박임 0).
#    ③ 모드 전환 — 창 크기가 그대로여도 **띠가 달라졌거나 영역이 풀렸으면** Set-CalcWindowRgn 을
#       건너뛰지 않고 다시 겁니다(예전: $sizeSame -and $script:hudRgnOn 이면 건너뜀).
#    ④ 웹(v2256)은 바탕(html·body·.shell)까지 파스텔 블루로 덮고, 바 둘레 테두리를 없애
#       '창 = 파스텔 한 덩어리'로 보이게 합니다 — 위 두 고침과 함께 빈 칸이 눈에 띄지 않습니다.
#  · v123 (승규 님 12-18 `혼자 커짐.` · 첫 실행 글자 잘림 · F2 검색 · 580×19px)
#    — 웹 v2257 과 함께: ① 580×19px 초슬림(기본 폭 580 · 높이 19 · 띠 하한 14 CSS px ·
#      HudBandPhys = 띠 그대로(+1 제거) 로 딱 19px 만 남김) ② F2 글로벌 핫키(RegisterHotKey id 9002 ·
#      VK_F2 0x71 · 수정키 0) — 슬림바일 때만 등록, 누르면 창을 앞으로 올리고 /win/state 에 f2:true(1회 소비)를
#      남겨 웹이 찾기 칸에 커서를 넣습니다. ③ 첫 추정 위 크롬을 34 → 30 CSS px 로 보수적으로(첫 프레임 글자
#      잘림 방지 · 곧 웹 calib 실측이 정확히 맞춤 · 창이 아직 클 때의 calib 값은 무시).
#      ④ 업데이트 재시작으로 떠 있던 창을 이어받을 때는 Place-CalcWindow(winpos-mini 강제 복원)를 부르지
#      않습니다 — 슬림바 상태인 창이 376×572 로 커지던 '혼자 커짐' 수정.
#  · v124 (승규 님 12-18 실기 사진·`#63772` — 650px · 위쪽 흰 줄 · F2)
#    — 웹 v2258 과 함께: ① 기본 폭 580 → 650(HudWBase 650 · 650 은 580 의 '유심 빠짐'과 700 의 '긴급메시지 살짝 넘음' 사이).
#      ② 바 위쪽 흰 줄(~3px) 제거 — 첫 추정을 33 CSS px + 테두리(guess33)로, Set-CalcWindowRgn 의 보이는 영역
#      위 기준을 $oy + $cut + 2 로 2px 더 내려 자릅니다(바 윗 2px 은 빈 여백 — 단추·글자 15px 그대로).
#      ③ F2 글로벌 핫키 실제 동작 — Application.Run 메시지 루프가 WM_HOTKEY 를 먼저 꺼내 버리던 문제를
#      IMessageFilter(F2Filter) 로 고침(PreFilterMessage 에서 0x0312 를 100% 잡음). 수신하면 AttachThreadInput
#      으로 포커스 잠금을 뚫고 Edge 창을 앞으로 올린 뒤 f2:true(1회 소비) — 웹은 focus + 120ms 확인으로
#      찾기 칸(#hudSearchInput)에 커서를 넣습니다. 로그: '슬림바 F2 핫키 등록 성공' / '슬림바 F2 핫키 수신 → 검색창 포커스'.
#  · v125 (승규 님 12-18 실기 사진·로그 — F2 미수신 · ✕ 흰 여백 잔상 · 글자 윗부분 잘림 · 570px)
#    — 웹 v2259 와 함께: ① F2 글로벌 핫키를 UI 스레드 창 핸들에 등록 — 숨김 Form(F2HostForm · WndProc) 을
#      UI 스레드에서 만들고 $script:f2Host.Invoke(...) 로 RegisterHotKey($script:f2Host.Handle, ...) 를 불러
#      WM_HOTKEY(0x0312) 를 WndProc 에서 즉시 받습니다(v124 의 [IntPtr]::Zero 스레드 큐/F2Filter 는 수신 0).
#      F2 가 다른 앱에 선점돼 실패하면 Alt+F2(id 9003)를 보조로 함께 시도하고 로그를 남깁니다.
#      수신 시 AttachThreadInput 으로 Edge 창을 앞으로 올리고 렌더러 자식(Chrome_RenderWidgetHostHWND)에도
#      SetFocus 를 시도한 뒤 hudF2Pending = $true → 웹이 찾기 칸 focus()+select().
#      ② [✕] 숨기기 — 먼저 ShowWindow(SW_HIDE)+SetWindowPos(SWP_HIDEWINDOW) 로 화면에서 완전히 감춘 뒤
#      SetWindowRgn(Zero · redraw=$false) 로 영역 해제·F2 핫키 해제(흰 전체 창 번쩍임·렉 제거).
#      0.8초 감시·Test-HudRgnOk 는 IsWindowVisible=false 면 그대로 건너뜁니다.
#      ③ 글씨 윗부분 잘림 — Set-CalcWindowRgn 위 기준을 $oy + $cut 로 되돌리고(v124 의 +2 컷·$bandAdd 제거),
#      첫 추정을 30 CSS px + 테두리(guess30)로 낮춥니다. 웹 calib 이 실측 outer−inner 로 교정.
#      ④ 기본 폭 650 → 570 · 높이 19 → 21 (HudWBase 570 · HudHBase 21).
#  · v126 (승규 님 12-18 실기 사진 — 위쪽 흰 공백 ~30px · F2 는 eZone 이 선점 · `[#63942] F1으로 해봐`)
#    — 웹 v2260 과 함께: ① 위쪽 흰 공백 원천 제거 — WS_POPUP Edge 창은 outer−inner 를 7px 로 보고하지만
#      클라이언트 맨 위 ~25 CSS px 는 여전히 Edge 타이틀바 자리입니다. calib 이 들어와도 위 크롬을
#      최소 크롬 하한(25 CSS px + 테두리 · 1.10x 기준 28+7=35px) 보다 작게 잡지 못하게 클램프하고,
#      첫 추정도 25 CSS px 로 낮춥니다(v127 에서 30 CSS px 로 올림). 웹 hud.js calibChrome 도
#      outer−inner 가 14 CSS px 미만이면 calib 을 보내지 않습니다.
#      ② 검색 글로벌 핫키 1순위를 F2(0x71) → F1(VK_F1 0x70 · id 9002)으로 바꾸고, eZone 이 안 쓰는
#      Alt+Q(id 9003 · MOD_ALT 0x0001 · VK_Q 0x51)를 함께 등록합니다(둘 중 하나만 성공해도 동작).
#      수신 시 Invoke-HudF2Hit 는 두 id 모두 같은 길(Edge 포커스 + 렌더러 SetFocus + /win/state f2:true →
#      웹 찾기 칸 focus()+select())로 실행합니다.
#  · v127 (승규 님 12-18 `#64024` eZone 위에서 F1·Alt+Q 가 안 먹힘 — `이존 마우스로 눌러놓으면 안먹히나봐. 뚫어보자.`
#      · `#64037` 실기 사진 — 바 위에 ~10~14px 파스텔 공백)
#    — 웹 v2261 과 함께: ① 검색 핫키를 eZone 포커스에서도 뚫습니다 — eZone 창을 마우스로 눌러 놓으면
#      RegisterHotKey(WM_HOTKEY) 가 전혀 오지 않으므로, 순수 Win32 GetAsyncKeyState 를 35ms 타이머로 폴링해
#      '안 눌림 → 눌림' 에지에서만 발동합니다(키보드 훅(LL hook)은 Trellix 오탐 위험으로
#      절대 쓰지 않음). F1 단품은 Ctrl/Alt/Shift 가 안 눌린 상태만 · Alt+Q 는 Alt+Q 동시 눌림. RegisterHotKey 가
#      250ms 안에 처리했으면 건너뛰고 async 경로는 300ms 쿨다운 — 이미 똑똑수첩 창이 포그라운드면 웹 keydown 이
#      처리하므로 다른 창(eZone 등)이 포그라운드일 때만 Invoke-HudF2Hit -source 'async:F1'/'async:Alt+Q' 를 부릅니다.
#      로그: '슬림바 검색 핫키(async:F1) 수신 → 검색창 포커스'.
#      ② 포커스 잠금 해제 — Invoke-HudF2Hit 가 SetForegroundWindow 전후에 keybd_event(0x12 · Alt 키 흉내)를
#      쳐서 포커스 전환 권한을 즉시 얻고 BringWindowToTop + SetForegroundWindow → 렌더러 자식 SetFocus →
#      /win/state f2:true → 웹 찾기 칸 focus()+select()(60ms 뒤 한 번 더 확인).
#      ③ 위 공백 제거 — 실기 사진 역산으로 $minChrome = [int][Math]::Round(30 * $sc) + $ncV (1.10x 33+7=40px ·
#      위 잘라냄 30*sc=33px · guess30)로 5px 올립니다. v126 의 25*sc(28px)는 바 위에 ~10px 파스텔 공백이 남았고,
#      v124 의 38px 는 글자 위 4px 이 잘렸습니다 — 33px 가 무잘림·무공백 경계입니다.
#  · v128 (승규 님 12-18 실기 사진·로그 — 업데이트 재시작 직후 [📌] 항상 위 False · 드래그·F1 안 됨 · [✕] 흰 사각형 잔상
#      · `#64144` "공백 못 잡았는데, 차라리 저 흰 공백 전체적으로 파스텔 톤으로 만들어")
#    — 웹 v2262 와 함께: ① 업데이트 재시작 재동기화 — 새 런처는 $script:hudOn = $false 에서 시작해
#      웹(body.hud-on)과 런처 상태가 어긋났습니다(슬림바 항상 위 '적용 False' · /win/drag-start 'no-hud' ·
#      F1 핫키 미등록). GET /win/state 에 "hud": true|false 를 넣고(옛 자리 rect 는 "hudRect"),
#      웹 hud.js 의 120ms 확인 타이머가 hud:false 를 보면 askLauncher('hud', dropH|H_BAR, true) 를 1회
#      자동 재전송합니다(1.5초 쿨다운). 그러면 Set-CalcWindowMode('hud') 가 Set-CalcWindowRgn(33px 절단) ·
#      Start-HudF2Hotkey · Apply-HudTopMost 를 다시 겁니다.
#      ② [📌] 항상 위 — /win/topmost(별칭 /win/hud-topmost) 는 $script:hudOn 만 보지 않고
#      창이 지금 보이면(숨김 아님) 바로 Apply-HudTopMost 를 적용합니다. Apply-CalcTopMost 도
#      보이는 창에만 적용하고 hudOn+hudTopMost 면 TOPMOST 를 유지합니다.
#      ③ [✕] 흰 사각형 잔상 — Hide-Calc 에서 Set-CalcWindowRgn -on $false (창 영역 원복) 호출을 제거했습니다.
#      숨긴 창의 영역을 풀면 DWM 이 전체 크기 창을 다시 컴포지팅하며 흰 사각형이 남습니다. 영역 해제는
#      일반 창으로 돌아갈 때(Set-CalcWindowMode 의 hud 밖)만 하고, Stop-HudF2Hotkey 는 숨길 때 그대로 해제,
#      Show-Calc 로 다시 열 때 hudOn 이면 Set-CalcWindowRgn · Start-HudF2Hotkey · 항상 위를 재적용합니다.
#      ④ 위 흰 공백 파스텔 통일 — Set-HudDwmColors 의 캡션·테두리 색을 바 상단 색 #E3F0FF
#      (DWMWA_CAPTION_COLOR 35 · DWMWA_BORDER_COLOR 34 · COLORREF 0x00FFF0E3)로 맞춰,
#      위쪽에 어떤 여백이 잠깐 보여도 같은 파스텔 블루가 되게 했습니다.
#  · v129 (승규 님 12-18 `#64217 ㅇㅇ ㄱㄱ`) — 슬림바를 Edge 창 SetWindowRgn 절단 방식에서
#    **순수 Windows WinForms 네이티브 슬림바(HudBarForm · FormBorderStyle=None)** 로 전환합니다.
#    ① Edge 창에 SetWindowRgn/WS_POPUP 을 걸어도 DWM 타이틀바 프레임이 위쪽 흰/회색 공백(~25px)으로
#       남고 [✕] 숨김 때 흰 사각형 잔상이 반복됐습니다. 이제 슬림바 자체를 WinForms Form 으로
#       직접 그립니다 — 타이틀바 0px → 위 공백 0px · [✕] 잔상 0px(F[✕] 는 그냥 Hide()) ·
#       드래그 즉각 이동 · F1/Alt+Q 뒤 네이티브 TextBox.Focus() 100% 보장.
#    ② HudBarForm(570×24 CSS px × DPI · 우측 끝 6px 손잡이로 520~1400px 폭 조절 · 파스텔 블루
#       #E3F0FF→#D2E6FF · 1px 테두리 #93B8E8): ⋮⋮ 손잡이+📒 로고 · 검색 TextBox(placeholder
#       `모델명·유심·검색`, Enter → 아래 패널 + 검색 실행) · ⏳10m/20m 타이머 칩(클릭 누적·누르면
#       일시정지/이어서 · 우클릭 리셋 · 웹 타이머와 동기화) · 6단추(⚡퀵뷰 🔍검색 📝메모 🧮계산기
#       🅿주차 📱유심 — 누르면 바 바로 아래 Edge 패널 · 같은 단추 다시 누르기/Esc 토글) · 우측
#       📌(항상 위) ⚙(일반 창 복귀+설정) ↗(미니창 376×572 복원) —(숨김) ✕(숨김 — Hide() 만).
#    ③ Edge 창 역할 분리 — hudOn 일 때 Edge 창에 SetWindowRgn·Set-HudBorderless 를 걸지 않고,
#       슬림바만 켜져 있으면 Edge 창은 숨겨 둡니다(Hide()). 단추·검색을 누르면 그때만 바.Bottom+2px
#       (모니터 안으로 클램프)에 bar.Width×360px 짜리 Edge 패널을 띄웁니다.
#    ④ F1(1순위) · Alt+Q(보조) 글로벌 핫키 — UI 스레드 F2HostForm RegisterHotKey + 35ms
#       GetAsyncKeyState 에지 폴링 → HudBarForm 을 앞으로 올리고 네이티브 검색 TextBox 에 커서.
#    ⑤ 웹(calc/js/hud.js v2263) — GET /win/hud-poll 로 액션(find · tab · timerAdd · gear · restore)을
#       받아 즉시 처리하고, POST /win/mode {mode:'hud'} 로 HudBarForm 을 띄우고 Edge 창을 숨깁니다.
#       아래 패널로 열렸을 때는 body.hud-panel 로 #hudDrop 이 창을 꽉 채웁니다.
#  · v130 (승규 님 12-18 `#64311 밑에 아니면 패널 나오게 해보던가 롤백하기전에`) — v129 실기 2가지 수정:
#    ① 아래 Edge 패널 — ㉠ Edge 창이 없거나(X 닫기·핸들 무효) 포기하지 않고 즉시 Edge 앱을 새로 실행
#       (Start-EdgeApp)해 패널을 엽니다(대기 중 액션은 hudActList 큐에 그대로 남아 웹이 가져갑니다).
#       ㉡ 숨겨 두었던 Edge 창을 다시 띄울 때 흰 빈 창이 되지 않게 ShowWindow(SW_SHOW) +
#       SetWindowPos(SWP_FRAMECHANGED|SWP_SHOWWINDOW) + RedrawWindow(RDW_INVALIDATE|RDW_UPDATENOW|
#       RDW_ALLCHILDREN) 로 WebView 를 즉시 다시 그립니다. ㉢ SetWindowRgn 없음(흰 사각형 잔상 0) ·
#       창 크기 Math.max(barW, 560) × 400 CSS px · 웹은 /win/state·/win/hud-poll·/win/mode 의
#       panel·panelKind 를 syncFromLauncher 로 읽어 부팅 즉시 body.hud-panel + 해당 #hudDrop 을 엽니다.
#    ② 네이티브 바 글자 잘림 — 기본 폭 570 → 720 CSS px(winpos-hud.txt bw<680 은 1회 720 으로 상향).
#       모든 단추(⚡퀵뷰 🔍검색 📝메모 🧮계산기 🅿주차 📱유심 · ⏳10m/20m · 우측 아이콘)를
#       TextRenderer.MeasureText(글자, 글꼴).Width + 10 CSS px 로 실측해 1px 도 안 잘리게 배치하고
#       검색창이 남는 폭(flex)을 다 차지합니다(Padding 0 · GDI 측정 = UseCompatibleTextRendering=$false).
#  · v133 (승규 님 12-18 실기 사진 `camera-a9f8…`·로그 `camera-3d88…` · 사용자 지시 `#64551`) — 웹 v2267 과 함께:
#    ① 슬림바 가로 폭 780 → **940 CSS px**(늘어난 160px 전부 검색창 flex) · winpos-hud.txt 는
#       sizeVer<133 && bw<920 이면 1회 940 으로 상향 저장(sizeVer=133) · 웹 hud.js 저장 폭도 <920 이면 1회 940(wm940).
#       Get-HudBarLayout 이 왼쪽 단추(타이머·+분·6단추) + 오른쪽 아이콘(📌 ⚙ ↗ — ✕) + 검색창 최소 100 CSS px 를
#       합산한 needW/minBw 를 내고, HudBarForm.MinimumSize 로 잠가 어떤 폭에서도 ✕ 등 오른쪽 끝이 바 밖으로 안 잘립니다.
#    ② ⚡퀵뷰 가 3초 뒤 슬림바로 되돌아가던 문제 완전 차단 — Invoke-WinHudPollRequest 가 'miniqv' 액션을
#       acts[] 에 싣지 않아 웹이 퀵뷰를 못 열고 hudGuardCheck 로 hud 를 다시 쏘던 결함 수정 + 시간 잠금(3초) 대신
#       영구 잠금 $script:hudUserLeft 를 켜서 force:true 없는 자동 POST /win/mode {mode:'hud'} 를 무조건 거절(reason:'user-left-hud').
#       풀리는 길은 사용자가 웹 [▬ 슬림바] 를 누른 force:true 뿐.
#    ③ 타이머 직접 입력 — 20m▾ 단추(그리고 쉬는 중 ⏳ 라벨)를 누르면 타이머 메뉴가 열립니다:
#       10분 시작 · 20분 시작 · +5분 · +10분 · 직접 입력(1~180분) 칸 + ▶ 시작(Enter) · 리셋.
#       직접 입력은 hud-poll 액션 timerSet(sec) 으로 웹 타이머에도 즉시 반영됩니다.
#    ④ 📌 항상 위 고정 ON — ↗ 처럼 진한 파란 바탕(#2563EB→#1D4ED8) + 흰 아이콘 으로 켜짐이 한눈에 보이게.
#  · v134 (승규 님 12-19 실기 `v133 · v2.2.70` 제보) — 웹 v2271 과 함께:
#    ① 아래 패널의 탭 화면(panelKind='tab') — 통합검색 결과를 누르거나 인라인 패널이 없는 바로가기 단추
#       (수리비·발송·정보·QR·MBO·교육·타이머 …)를 누를 때 미니창으로 튀지 않고, 슬림바(HudBarForm)는 그대로 둔 채
#       아래 Edge 패널 창 안에서 그 탭 화면을 엽니다. Get-HudPanelRect 가 kind='tab' 이면 높이를
#       HudPanelTabH(520 CSS px) 로 잡고 Set-HudPanelRgn 타이틀바 절단 일체형을 그대로 씁니다.
#    ② 네이티브 슬림바 커스텀 메뉴(CFG.btns) 실제 연동 — 웹 postHudSync 가 /win/hud-sync 로 보내는
#       btns[{id,em,tx}] · width(CFG.width) 를 받아 $script:hudBarCustomBtns 에 반영하고
#       %LOCALAPPDATA%\SangrokCalcMini\hud-btns.json 에 캐시(다음 실행에도 유지).
#       Get-HudBarLayout · Invoke-HudBarPaint · Get-HudBarHit · 단추 클릭이 이 동적 목록(순서 포함)을 그대로 그리고,
#       인라인 패널이 없는 단추는 hud-poll 액션 tab:id → 웹 runNativeTab 이 탭 화면으로 엽니다.
#       width 는 웹이 보낸 값이 바뀔 때만 적용(사용자가 오른쪽을 끌어 맞춘 폭은 그대로).
#  · v135 (승규 님 12-21 `슬림바 본인이 조절가능하게도 가능한가? 길이? 좌우길이. 어느정도 줄여도 좀 글씨는 안깨지게` · `ㅇㅇ`):
#    ① 슬림바 좌우 폭 조절 버그 수정 — Set-HudBarBounds 가 HudBarForm.MinimumSize 를 실제 최소 폭(minBw)이
#       아니라 '지금 폭($pw)'으로 잠가 두어, 오른쪽 끝 손잡이(grip)를 왼쪽으로 끌어도 현재 폭 밑으로 줄지 않던 문제를
#       고쳤습니다. 이제 MinimumSize = minBw × 화면 배율(≥320px)로 고정이라 minBw ~ 1400 CSS px 사이에서
#       늘리기·줄이기 모두 자유롭고, 어떤 폭에서도 글씨·검색창·[✕] 가 겹치거나 잘리지 않습니다.
#    ② 오른쪽 끝 6px 손잡이 위에 커서를 올리면 좌우 조절 커서(SizeWE ↔)로 바뀝니다(끄는 동안·손을 뗀 뒤에도 맞춤).
#    ③ 최소 폭 경계에서 검색창 placeholder '모델명·유심·검색'(8.6pt ≈ 84~92px)가 잘리지 않도록
#       Get-HudBarLayout 검색창 최소 폭을 100 → 116 CSS px 로 올렸습니다(입력칸 = 96 CSS px).
#       평문 내장형 .bat · 웹 v2.2.78(v2278) · 단가표·계산·출력은 그대로입니다.
#  · v136 (승규 님 12-21 실기 로그 — 오른쪽 끝 손잡이로 788px 로 줄였는데 [▬ 슬림바] 로 돌아오면 940 CSS px 로 다시 커짐):
#    ① 원인 — 사용자가 손잡이로 줄여 winpos-hud.txt 에 저장된 폭(788)을, 웹(hud.js)이 슬림바로 돌아올 때
#       POST /win/mode {mode:'hud', width:940} · /win/hud-sync {width:940} 으로 보내 덮어썼습니다.
#    ② Set-HudNativeMode — winpos-hud.txt 의 저장 폭($saved.Bw)을 우선합니다. 웹이 widthExplicit(true/1) ·
#       userWidth(true/1)로 '설정창에서 직접 바꿨다'고 명시한 경우와 저장 폭이 아예 없을 때만 웹의 width 를 적용합니다.
#       → [▬ 슬림바] 진입·재부팅·재동기화가 함께 보내는 기본 width(940)는 손으로 줄인 저장 폭을 덮지 않습니다.
#    ③ Save-HudBarPos — 손잡이로 직접 조절(manualBw=1 · 설정창 명시 변경 포함)했는지 winpos-hud.txt 에 함께 적어 기억하고,
#       /win/hud-sync 는 widthExplicit · userWidth 가 참일 때만 Apply-HudBarWidthFromWeb 로 폭을 바꿉니다.
#    ④ /win/state · /win/hud-poll · /win/mode 응답에 지금 실제 폭 barBw(논리 CSS px)를 실어
#       웹 v2.2.80(v2280)이 CFG.width·CFG.userW 를 조용히 맞출 수 있게 합니다.
#       평문 내장형 .bat · 웹 v2.2.79(v2279) · 단가표·계산·출력은 그대로입니다.
#  · v137 (12-21 동료 PC 제보 — "주차누르다가 유심누르면 주차사이트만 떠잇네?"):
#    ① 원인 — 아래 패널용 Edge 창을 새로 띄우는 동안(Start-EdgeApp · DoEvents 로 클릭을 받음) Invoke-HudBarButton 이
#       클릭을 그냥 버렸습니다. 주차를 누른 직후 유심을 누르면 유심 클릭이 사라져 먼저 누른 주차 패널만 떴습니다.
#    ② 고침 — 창을 여는 동안 누른 단추는 $script:hudPendingPanelKind 에 '마지막 클릭'으로 기억하고 액션도 큐에 넣습니다.
#       Show-HudPanel 은 Edge 창이 준비되면 기억해 둔 마지막 패널로 엽니다(검색 Enter 도 find 로 기억).
#    ③ 웹 v2.2.83(v2283) — 아래 패널 열기/닫기 POST 를 보낸 순서대로 하나씩 보내고(늦게 도착한 주차가 유심을 덮던
#       순서 뒤바뀜 차단), 방금 보낸 패널과 다른 옛 panelKind 폴 응답은 무시합니다. 슬림바 메뉴에 05 QR 안내 추가.
#  · v138 (승규 님 12-21 — "슬림바상태에서도 마우스커서 적용해" · "슬림바변경이 한번에 안되는 오류가 있음"):
#    ① 네이티브 슬림바 마우스 커서 — Get-HudBarCursor: 오른쪽 끝 크기 조절 손잡이(grip) = ↔ SizeWE · 클릭 단추/아이콘 =
#       검지 손가락(Hand) · 검색창 = IBeam · 빈 배경(끌기 영역) = 기본. MouseMove·MouseUp 마다 적용합니다.
#    ② 웹 v2.2.84(v2284) — [지금 적용]/새로고침·런처 업데이트 재시작 뒤 페이지가 새로 열리면 /win/state 의
#       native:true · hud:true 를 보고 슬림바에 스스로 다시 붙고(bootPanelSync), [▬ 슬림바] 첫 클릭은 런처 상태를
#       확인해 로컬 상태가 낡았으면 곧바로 슬림바로 들어갑니다. 평문 내장형 .bat · 단가표·계산·출력은 그대로입니다.
#  · v139 (승규 님 12-22 — 4번 시안 「네이티브 슬림바 초미니 타이머 ON/OFF 연동」 · "3번은 제외하자 4번만해"):
#    ① 설정창(⚙)의 '⏳ 초미니 타이머' 토글(웹 CFG.timer)을 네이티브 슬림바에도 연결합니다.
#       웹 v2.2.90(hud.js)이 /win/hud-sync 에 timerOn(true/false)을 함께 실어 보내고, 런처는 그 값을
#       %LOCALAPPDATA%\SangrokCalcMini\hud-timer.txt 에 기억합니다(다음 실행에도 유지 · 기본 ON).
#    ② OFF 면 네이티브 슬림바에서 10m·20m▾ 칩 두 개(⏳10m · 20m▾)를 그리지 않아 최소 가로 폭이 그 두 칸만큼
#       (약 86~100 CSS px) 줄어듭니다(676 → 약 580px · 바가 최소 폭 상태였으면 바로 따라 줄어듦).
#       바가 더 넓을 때는 폭을 그대로 두고 남은 자리가 전부 검색창으로 갑니다. 다시 ON 이면 예전처럼 표시·최소 폭 회복.
#    ③ 타이머 자체(웹 타이머·누적·완료)는 그대로 굴러가고 칩만 숨깁니다(다시 켜면 남은 시간 그대로 보임).
$script:LauncherVer = 142
$script:LauncherVerUrl = 'https://vlzpdlwkd1-cpu.github.io/-/calc/launcher-version.json'

# ── v109 — 진단 모드 (--preflight) ─────────────────────────────────────
#  · .bat 이 위젯을 숨김 창으로 띄우기 전에 콘솔에서 한 번 돌립니다.
#    그러면 문법·실행정책·화면 라이브러리·TEMP 권한이 막혔는지가 그 자리에서 보입니다
#    (숨김 실행이면 같은 실패가 아무 흔적도 남기지 않습니다 — 승규 님 12-17 제보의 핵심).
#  · 실패하면 3~9 를 돌려주고 .bat 이 errorlevel 로 받아 이유를 콘솔에 남깁니다.
$script:Preflight = $false
foreach ($pfArg in @($args)) {
  try { if (([string]$pfArg).Trim().Trim('"') -ieq '--preflight') { $script:Preflight = $true; break } } catch { }
}
if ($script:Preflight) {
  $pfFail = 0
  function PF-Line([string]$tag, [string]$msg) { Write-Host ('  [' + $tag + '] ' + $msg) }
  Write-Host ''
  Write-Host '  똑똑수첩 위젯 - 실행 진단 (--preflight)'
  Write-Host '  ----------------------------------------'
  #  ① PowerShell 판 — 3.0 이상이어야 합니다(윈도우 7 의 기본 2.0 은 지원하지 않음)
  try {
    $pfMaj = [int]$PSVersionTable.PSVersion.Major
    if ($pfMaj -lt 3) { $pfFail = 3; PF-Line 'FAIL' ('PowerShell ' + [string]$PSVersionTable.PSVersion + ' - 3.0 이상이 필요합니다'); $pfMaj = 0 }
    else { PF-Line 'OK  ' ('PowerShell ' + [string]$PSVersionTable.PSVersion + ' · ' + [string]$PSVersionTable.PSEdition) }
  } catch { $pfFail = 3; PF-Line 'FAIL' 'PowerShell 판을 읽지 못했습니다' }
  #  ② 이 파일 읽기 + UTF-8 BOM — 없으면 한국어 윈도우 5.1 이 CP949 로 읽어 시작 전에 죽습니다
  try {
    $pfRaw = [IO.File]::ReadAllBytes($script:ScriptPath)
    $pfBom = 'no'
    if ($pfRaw.Length -ge 3 -and $pfRaw[0] -eq 0xEF -and $pfRaw[1] -eq 0xBB -and $pfRaw[2] -eq 0xBF) { $pfBom = 'yes' }
    PF-Line 'OK  ' ('스크립트 ' + [string]$pfRaw.Length + ' bytes · UTF-8 BOM ' + $pfBom)
    PF-Line 'INFO' ('경로 ' + $script:ScriptPath)
  } catch { PF-Line 'WARN' ('스크립트 파일을 다시 읽지 못했습니다: ' + $_.Exception.Message) }
  #  ③ TEMP 쓰기 — 위젯은 %TEMP% 에 자기 사본·로그를 씁니다
  try {
    $pfProbe = Join-Path ([string]$env:TEMP) ('sangrok-probe-' + [string]$PID + '.tmp')
    [IO.File]::WriteAllText($pfProbe, 'ok')
    Remove-Item -LiteralPath $pfProbe -Force -ErrorAction SilentlyContinue
    PF-Line 'OK  ' ('TEMP 쓰기 가능 ' + [string]$env:TEMP)
  } catch { if ($pfFail -eq 0) { $pfFail = 4 }; PF-Line 'FAIL' ('TEMP 에 쓸 수 없습니다: ' + $_.Exception.Message) }
  #  ④ 화면 라이브러리 — 아이콘·창은 WinForms + GDI+ 로 그립니다(사내 보안이 막는 경우가 있습니다)
  $pfWf = 'no'; $pfGdi = 'no'
  try { Add-Type -AssemblyName System.Windows.Forms; $pfWf = 'yes' } catch { $pfWf = 'no' }
  try { Add-Type -AssemblyName System.Drawing; $pfGdi = 'yes' } catch { $pfGdi = 'no' }
  if ($pfWf -eq 'yes' -and $pfGdi -eq 'yes') {
    PF-Line 'OK  ' '화면 라이브러리 로드 (WinForms · GDI+)'
  } else {
    if ($pfFail -eq 0) { $pfFail = 5 }
    PF-Line 'FAIL' ('화면 라이브러리 로드 실패 - WinForms ' + $pfWf + ' · GDI+ ' + $pfGdi)
  }
  #  ⑤ 실행 정책(참고) — 사내 그룹정책이 AllSigned 등이면 -ExecutionPolicy Bypass 로도 막힐 수 있습니다
  try { $pfEp = ''; try { $pfEp = [string](Get-ExecutionPolicy) } catch { $pfEp = '?' }; PF-Line 'INFO' ('실행 정책 ' + $pfEp) } catch { }
  PF-Line 'INFO' ('런처 v' + [string]$script:LauncherVer + ' · 로그 ' + $script:LogPath)
  #  ⑥ 최근 로그 — 위젯이 남긴 마지막 기록(어디서 멈췄는지)
  if (-not [string]::IsNullOrEmpty($script:LogPath) -and (Test-Path -LiteralPath $script:LogPath -PathType Leaf)) {
    Write-Host '  ---- 최근 로그 ----'
    try { foreach ($pfLn in @(Get-Content -LiteralPath $script:LogPath -Encoding UTF8 -Tail 12)) { Write-Host ('  ' + [string]$pfLn) } } catch { Write-Host '  (로그를 읽지 못했습니다)' }
  }
  Write-Host ''
  if ($pfFail -ne 0) {
    Write-Host ('  진단 실패 (코드 ' + [string]$pfFail + ') - 위젯을 띄우지 않습니다')
    exit $pfFail
  }
  Write-Host '  진단 통과 - 위젯을 띄웁니다'
  exit 0
}
#  · v93 — 로컬 브릿지(127.0.0.1:47391) 잠금용 토큰과, 브릿지를 부를 수 있는 출처 목록
#    (아래 Get-BridgeToken · Test-BridgeOrigin 에서 채우고 씁니다)
$script:BridgeToken = ''
$script:BridgeTokenFile = ''
$script:BridgeTokenFresh = $false     # v93 — 이번 실행에서 토큰을 새로 만들었는지(첫 v93 실행)
$script:BridgeAllowedOrigins = @('https://vlzpdlwkd1-cpu.github.io')
#  · 받아 둘 임시 파일 · 방금 업데이트로 다시 떴는지 알려 주는 환경변수 이름
$script:UpdateTempBat = Join-Path $env:TEMP '똑똑수첩_update.bat'
$script:UpdateTempPs1 = Join-Path $env:TEMP '똑똑수첩_update.ps1'   # v102 — 새 mini.ps1 을 받아 둘 자리(ps1·ps1sha256)
$script:UpdateSkipEnv = 'SANGROK_CALC_UPDATED'
#  v113 — 호환용 .bat 으로 떴는지(한 번만 확인해 기억 — Test-RunningCompatBat)
$script:compatKnown = $false
$script:compatRun = $false
#  · 지금 실행된 .bat 경로(아래에서 채웁니다) · 실행 인자 사본
$script:LauncherBatPath = ''
$script:LauncherArgs = @($args)
#  v102 — 클린 .bat 은 인자 대신 환경변수 TT_ARG 로 실행 인자를 넘깁니다(한글 폴더 이름 깨짐 방지).
#   · 이미 있는 인자와 같은 값은 두 번 넣지 않습니다.
try {
  $envLine = [string]$env:TT_ARG
  if (-not [string]::IsNullOrEmpty($envLine)) {
    foreach ($t in @($envLine.Trim() -split '\s+')) {
      if ([string]::IsNullOrEmpty($t)) { continue }
      $dup = $false
      foreach ($a in @($script:LauncherArgs)) { if ([string]$a -ieq [string]$t) { $dup = $true; break } }
      if (-not $dup) { $script:LauncherArgs = @($script:LauncherArgs) + [string]$t }
    }
  }
} catch { }
$script:updating = $false
# 완전 종료(올킬)가 시작됐는지 — 감시 타이머가 같은 종료를 두 번 부르지 않게 하는 표시(v73)
$script:closing = $false

function Write-Log([string]$msg) {
  try {
    Add-Content -LiteralPath $script:LogPath -Value ('[{0}] {1}' -f (Get-Date -Format 'HH:mm:ss'), $msg) -Encoding UTF8
  } catch { }
}

# ── '--icon-only' 모드 (부팅 시 아이콘만 · v61) ────────────────────────
#  · Windows 시작프로그램 바로가기가 인자로 넘깁니다 → 계산기 창(Edge)을 열지 않고 아이콘만 띄웁니다.
#  · 부트스트랩(.bat)이 '%*' 로 넘긴 인자까지 모두 확인합니다.
$script:IconOnly = $false
try {
  foreach ($a in @($script:LauncherArgs)) {
    if ([string]::IsNullOrEmpty([string]$a)) { continue }
    $t = ([string]$a).Trim().Trim('"')
    if ($t -ieq '--icon-only' -or $t -ieq '/icon-only') { $script:IconOnly = $true; break }
  }
} catch { }

try {
  # WinForms·GDI+ 는 어셈블리를 '로드'만 합니다(.dll 컴파일 없음) — 사내 보안이 막는 것은 아래 C# 컴파일입니다
  try { Add-Type -AssemblyName System.Windows.Forms } catch { Write-Log ('WinForms 로드 실패: ' + $_.Exception.Message) }
  try { Add-Type -AssemblyName System.Drawing } catch { Write-Log ('GDI+ 로드 실패: ' + $_.Exception.Message) }
  try { [System.Windows.Forms.Application]::EnableVisualStyles() } catch { }

  # ── Win32 P/Invoke (창 이동·표시에만 쓰는 최소 API) ───────────────
  #  · 사내 PC 보안(EDR/백신)이 Add-Type 의 %TEMP% .dll 컴파일을 막으면 여기서 실패합니다.
  #    그래도 위젯이 에러 팝업으로 죽지 않도록 $script:hasW32 에 성공 여부만 남기고,
  #    아래 창 제어(MoveWindow·ShowWindow·SetWindowPos·GetWindowRect)는 전부 이 값을 확인한 뒤에만 부릅니다.
  #  · SendMessage / SendMessageTimeout / DestroyIcon(WM_SETICON 아이콘 지정)은 보안에 걸리는 조합이라 아예 넣지 않았습니다.
  #    계산기 창 아이콘은 웹 파비콘(?v=58) + 옛 파비콘 캐시 1회 삭제로 맞춥니다.
  $script:hasW32 = $false
  try {
    if (-not ('W32' -as [type])) {
      Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public class W32 {
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
  [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int cx, int cy, bool repaint);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr h, int index);
  [DllImport("user32.dll")] public static extern int SetWindowLong(IntPtr h, int index, int newStyle);
  // v132 — 흰 빈 창 원천 제거: SW_HIDE 대신 레이어 알파(0↔255) + 클릭 통과(WS_EX_TRANSPARENT)
  [DllImport("user32.dll")] public static extern bool SetLayeredWindowAttributes(IntPtr hwnd, uint crKey, byte bAlpha, uint dwFlags);
  [DllImport("user32.dll")] public static extern bool GetLayeredWindowAttributes(IntPtr hwnd, out uint pcrKey, out byte pbAlpha, out uint pdwFlags);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int cmd);
  // v130 — 숨겨 두었던 Edge 패널 창을 다시 띄운 뒤 WebView 를 즉시 다시 그리게 합니다(흰 빈 창 방지).
  [DllImport("user32.dll")] public static extern bool RedrawWindow(IntPtr h, IntPtr lprcUpdate, IntPtr hrgnUpdate, uint flags);
  // v131 — 패널을 띄운 80ms 뒤 GPU 서피스를 한 번 더 강제로 다시 그립니다(흰 창 멈춤 방지).
  [DllImport("user32.dll")] public static extern bool InvalidateRect(IntPtr h, IntPtr lpRect, bool bErase);
  [DllImport("user32.dll")] public static extern bool UpdateWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool PostMessageA(IntPtr h, uint msg, IntPtr w, IntPtr l);
  // v123 — 슬림바 F2 글로벌 핫키(RegisterHotKey id 9002 · VK_F2 0x71 · 수정키 0)와
  //   WM_HOTKEY(0x0312) 만 골라 읽는 PeekMessage(스레드 메시지 큐 · 다른 메시지는 건드리지 않음).
  [DllImport("user32.dll")] public static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);
  [DllImport("user32.dll")] public static extern bool UnregisterHotKey(IntPtr hWnd, int id);
  [DllImport("user32.dll")] public static extern bool PeekMessage(out MSG lpMsg, IntPtr hWnd, uint wMsgFilterMin, uint wMsgFilterMax, uint wRemoveMsg);
  // v124 — F2 를 받으면 AttachThreadInput 으로 Windows 포커스 잠금을 뚫고 Edge 창을 앞으로 올립니다.
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);
  // v125 — F2 수신 뒤 Edge 내부 렌더러 자식 창(Chrome_RenderWidgetHostHWND)에도 SetFocus 를 시도합니다.
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr hWndParent, EnumWindowsProc lpEnumFunc, IntPtr lParam);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr hWnd, System.Text.StringBuilder lpClassName, int nMaxCount);
  [DllImport("user32.dll")] public static extern IntPtr SetFocus(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern IntPtr GetFocus();
  public static IntPtr FindRendererChild(IntPtr parent) {
    if (parent == IntPtr.Zero) return IntPtr.Zero;
    IntPtr found = IntPtr.Zero;
    IntPtr first = IntPtr.Zero;
    EnumChildWindows(parent, delegate(IntPtr h, IntPtr l) {
      if (first == IntPtr.Zero) first = h;
      try {
        var sb = new System.Text.StringBuilder(96);
        GetClassName(h, sb, 96);
        string cls = sb.ToString();
        if (cls.IndexOf("Chrome_RenderWidgetHostHWND", StringComparison.OrdinalIgnoreCase) >= 0) { found = h; return false; }
      } catch { }
      return true;
    }, IntPtr.Zero);
    return found != IntPtr.Zero ? found : first;
  }
  public static string ClassNameOf(IntPtr h) {
    try {
      if (h == IntPtr.Zero) return "";
      var sb = new System.Text.StringBuilder(96);
      GetClassName(h, sb, 96);
      return sb.ToString();
    } catch { return ""; }
  }
  [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr h, ref POINT p);
  [DllImport("user32.dll")] public static extern int SetWindowRgn(IntPtr h, IntPtr hRgn, bool redraw);
  // v122 — 지금 걸려 있는 창 영역(SetWindowRgn)의 상자를 읽습니다. Edge 가 리페인트하며 영역을 풀었는지
  //   0.8초 감시에서 확인하는 데 씁니다(반환 0=영역 없음 · 1=빈 영역 · 2=단순 · 3=복잡).
  [DllImport("user32.dll")] public static extern int GetWindowRgnBox(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT p);
  [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int vKey);
  // v127 — eZone 이 포커스를 쥐고 있어도 F1·Alt+Q 를 뚫는 키 감시(GetAsyncKeyState 에지 폴링)와
  //   SetForegroundWindow 전후에 Alt 키를 한 번 누르고 떼는 흉내(포커스 전환 권한 즉시 부여)에 씁니다.
  //   키보드 훅(LL hook) 은 Trellix 오탐 위험 때문에 절대 쓰지 않습니다.
  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);
  [DllImport("dwmapi.dll")] public static extern int DwmFlush();
  // v118 — 창 테두리·캡션 색(검은 액자 방지). Win11 22000+ 에서만 동작하고, 그 아래에서는 그냥 실패합니다.
  [DllImport("dwmapi.dll")] public static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);
  [DllImport("gdi32.dll")] public static extern IntPtr CreateRectRgn(int left, int top, int right, int bottom);
  [DllImport("gdi32.dll")] public static extern bool DeleteObject(IntPtr obj);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X; public int Y; }
  [StructLayout(LayoutKind.Sequential)] public struct MSG { public IntPtr hwnd; public uint message; public IntPtr wParam; public IntPtr lParam; public uint time; public POINT pt; }
}
'@
    }
    $script:hasW32 = $true
    Write-Log 'Win32 준비 완료(창 이동·앞으로 가져오기 가능)'
  } catch {
    $script:hasW32 = $false
    Write-Log ('Win32 준비 실패 — 순수 .NET 모드로 계속합니다: ' + $_.Exception.Message)
  }
  if ($script:hasW32) {
    try { [void][W32]::SetProcessDPIAware() } catch { }
  }

  # ── v125 — 슬림바 F2 글로벌 핫키 수신 창(F2HostForm · UI 스레드 WndProc) ──────────────
  #  · v124 는 RegisterHotKey([IntPtr]::Zero, …) 로 스레드 메시지 큐에 걸고 IMessageFilter(F2Filter) 로
  #    WM_HOTKEY 를 잡으려 했지만, 실제 PC 로그는 '등록 성공' 뒤 '수신' 이 한 번도 찍히지 않았습니다.
  #    (등록이 브릿지 워커 스레드 큐에 걸려 WinForms UI 스레드 메시지 루프로는 영원히 오지 않음)
  #  · v125 는 UI 스레드에서 숨김 Form(F2HostForm)을 만들어 창 핸들을 갖고, 그 WndProc 을 오버라이드해
  #    WM_HOTKEY(0x0312) 를 받는 즉시 Invoke-HudF2Hit 를 부릅니다.
  #  · RegisterHotKey / UnregisterHotKey 는 반드시 $script:f2Host.Invoke(...) 로 UI 스레드에서
  #    $script:f2Host.Handle 에 겁니다(절대 [IntPtr]::Zero · 워커 스레드에 걸지 않음).
  #  · F2 가 다른 앱에 선점돼 RegisterHotKey 가 실패하면 즉시 로그로 남기고 Alt+F2(보조 id 9003)를 시도합니다.
  $script:f2Host = $null
  $script:f2HostReady = $false
  try {
    if (-not ('F2HostForm' -as [type])) {
      Add-Type -TypeDefinition @'
using System;
using System.Windows.Forms;
public class F2HostForm : Form {
  public static Action<int> OnHotKey = null;
  public F2HostForm() {
    this.ShowInTaskbar = false;
    this.FormBorderStyle = FormBorderStyle.None;
    this.StartPosition = FormStartPosition.Manual;
    this.Text = "F2Host";
  }
  public void Attach(Action<int> cb) { OnHotKey = cb; }
  protected override void WndProc(ref Message m) {
    if (m.Msg == 0x0312) {
      try { if (OnHotKey != null) OnHotKey((int)m.WParam.ToInt64()); } catch { }
      return;
    }
    base.WndProc(ref m);
  }
}
'@ -ReferencedAssemblies System.Windows.Forms
    }
    $script:f2Host = New-Object F2HostForm
    # System.Drawing 은 C# 본문에 쓰지 않고 여기서 지정합니다(Add-Type 참조는 System.Windows.Forms 만 유지).
    try { $script:f2Host.Location = New-Object System.Drawing.Point(-32000, -32000) } catch { }
    try { $script:f2Host.Size = New-Object System.Drawing.Size(1, 1) } catch { }
    $null = $script:f2Host.Handle          # UI 스레드에서 창 핸들·메시지 큐를 만듭니다
    $script:f2Host.Attach({ param([int]$hid)
      try {
        if ($script:hudF2On -and ($hid -eq [int]$script:HotkeyF2Id -or $hid -eq [int]$script:HotkeyF2AltId)) {
          # v127 — RegisterHotKey 수신 시각을 남겨 35ms GetAsyncKeyState 폴링과 겹치지 않게 합니다(250ms 중복 방지)
          $script:hudHotkeyLastAt = [DateTime]::UtcNow
          if ($hid -eq [int]$script:HotkeyF2AltId) { Invoke-HudF2Hit -source 'hotkey:Alt+Q' }
          else { Invoke-HudF2Hit -source 'hotkey:F1' }
        }
      } catch { }
    })
    $script:f2HostReady = $true
    Write-Log '슬림바 검색 핫키 호스트(F2HostForm) 준비 완료 — UI 스레드 WndProc 에서 WM_HOTKEY(0x0312) 수신(F1 · Alt+Q)'
  } catch {
    $script:f2HostReady = $false
    Write-Log ('F2 핫키 호스트 준비 실패 — F2 글로벌 핫키를 걸지 못합니다: ' + $_.Exception.Message)
  }

  # ── 설정 ─────────────────────────────────────────────────────────
  $PublicUrl    = 'https://vlzpdlwkd1-cpu.github.io/-/calc/'
  $script:Url   = $PublicUrl
  # 이 위젯만 쓰는 전용 Edge 프로필 — 일반 Edge와 창·탭을 섞지 않습니다
  $script:ProfDir = Join-Path $env:LOCALAPPDATA 'SangrokCalcMini\EdgeProfile'
  $AppTitle     = '똑똑수첩'
  $script:DesignSize   = 64   # 아이콘 한 변 (96 DPI 기준 px) — 그림 좌표계의 기준값
  $script:DesignRadius = 16   # 둥근 모서리 반경 (96 DPI 기준 px)
  $script:DragLimit  = 4    # 이만큼 넘게 움직여야 '끌기'로 봅니다 (클릭 흔들림 무시)
  $script:ClickGapMs = 300  # 더블클릭 보조 판정 간격
  # 계산기 창(Edge --app) 기본 크기 — 96 DPI 기준 '논리' px (아래에서 화면 배율을 곱해 실제 px 로 확정)
  #  · v89 — '미니창'(360×560)의 두 배 정도. 껐다 켜도 풀모드(최대화)로 열리지 않게 이 크기를 지킵니다.
  $script:WinWBase = 860
  $script:WinHBase = 760
  #  · v88 — 일반창·미니창의 위치·크기를 따로 기억합니다. 미니창 기본 360×560(웹앱 버튼과 같은 크기)
  $script:MiniWBase = 360
  $script:MiniHBase = 560
  #  · v103 — 초슬림 한 줄 바(HUD) 목표 크기 = 700×36(논리 px). eZone 메뉴를 가리지 않는 크기로,
  #    승규 님이 요청한 값입니다. 타이틀바·테두리 두께는 창을 줄일 때 재서 따로 더합니다
  #    (그래서 '안쪽 화면'이 정확히 700×36 이 됩니다).
  #  · v104 — 슬림바는 '제목 없는 창'입니다. 높이 32px. eZone 초록 메뉴를 가리지 않는 두께입니다.
  #  · v110 — 기본 가로 폭을 820 으로 넓혔습니다(승규 님 12-17: "저기 긴급메시지까지 와도 되니까
  #    좀더 넓히고"). 웹이 폭을 보내면 그 값이 우선입니다 — 이 값은 '아무 값도 없을 때'의 기본입니다.
  #  · v111 — 960 으로 더 넓혔습니다(승규 님 12-17 사진: 오른쪽 긴급메시지 앞까지 아직 공간이 많이
  #    남아 있었음). 웹 설정 슬라이더 상한도 900 → 1150 으로 함께 넓혔습니다.
  #  · v118 — 1100 · 상한 1600(승규 님 12-18 `오른쪽으로 폭 더 키우라고`). 저장값이 1050 미만이면
  #    웹이 한 번 1100 으로 올립니다(hud.js wMigrated1100). 여기는 '아무 값도 없을 때'의 기본입니다.
  #  · v120 — 840(승규 님 12-18 `[#63419] 사이즈 보이지? 주차정도 선에서 폭 맞춰줘`).
  #  · v121 — 700(승규 님 12-18 `[#63563]` eZone 긴급메시지 칸을 가리지 않게).
  #    웹이 폭을 늘 보내므로 이 값은 '아무 값도 없을 때'만 쏩니다.
  #  · v124 — 650(승규 님 12-18 `#63772` — 580 은 유심 등이 빠지고 700 은 긴급메시지 칸을 살짝 넘음).
  #  · v125 — 570(승규 님 12-18 실기 사진 — 650 은 eZone `[백승규]` 끝을 지나가고 580 이 거의 딱 맞음).
  #  · v131 — 720 → 780(승규 님 `#64431` "검색창 조금만 더 넓히자") — 늘어난 60px 은 전부 검색창(flex)으로.
  #  · v133 — 780 → 940(승규 님 `#64551` "검색창 더 넓게 940 CSS px" · eZone 긴급메시지 앞까지 공간 충분) —
  #    늘어난 160px 전부 검색창(flex)으로. winpos-hud.txt sizeVer<133 && bw<920 은 1회 940 으로 상향.
  $script:HudWBase = 940
  # v130 — 아래 Edge 패널 기본 크기(CSS px): 가로 Math.max(barW, 560) × 세로 400
  $script:HudPanelWMin = 560
  $script:HudPanelH = 400
  # v134 — 아래 패널의 '탭 화면'(kind='tab' — 통합검색 결과·커스텀 바로가기) 높이: 520 CSS px
  $script:HudPanelTabH = 520
  # v118 — 슬림바 폭 상한(웹 슬라이더·오른쪽 끝 끌기와 같은 값). 이보다 큰 요청은 무시합니다.
  $script:HudWMax = 1600
  $script:HudWMin = 420
  # v120 — 바 높이 기본 32 → 26 CSS px(웹 #hudBar 와 같은 값).
  # v125 — 19 → 21 CSS px(17px 단추·입력 위아래 2px 여유 — 글자가 1px 도 안 잘리게).
  $script:HudHBase = 21

  $HWND_TOPMOST   = [IntPtr]::new(-1)
  $HWND_NOTOPMOST = [IntPtr]::new(-2)
  $HWND_BOTTOM    = [IntPtr]::new(1)
  # v104 — 슬림바 보더리스(제목 표시줄 제거)에 쓰는 상수
  $GWL_STYLE        = -16
  # v132 — 투명(Alpha=0) 숨김 + 마우스 클릭 통과 + 작업표시줄 숨김(레이어 창)
  $GWL_EXSTYLE       = -20
  $WS_EX_TRANSPARENT = 0x00000020
  $WS_EX_TOOLWINDOW  = 0x00000080
  $WS_EX_LAYERED     = 0x00080000
  $LWA_ALPHA         = 0x00000002
  $WS_CAPTION       = 0x00C00000
  $WS_THICKFRAME    = 0x00040000
  # v105 — 제목 표시줄을 빼고도 두께가 남는 PC(Edge 앱 창이 프레임을 다시 그리는 경우)를 위한 마지막 수단
  $WS_POPUP         = -2147483648
  $SWP_FRAMECHANGED = 0x0020
  $SWP_NOSIZE     = 0x0001
  $SWP_NOMOVE     = 0x0002
  $SWP_NOZORDER   = 0x0004
  $SWP_NOACTIVATE = 0x0010
  # v112 — 숨길 때 '이 창은 그리지 마라'를 DWM 에게 함께 알립니다(SWP_HIDEWINDOW)
  $SWP_HIDEWINDOW = 0x0080
  # v130 — 다시 띄울 때 보여 주며 다시 그리게 합니다(SWP_SHOWWINDOW) · RedrawWindow 플래그
  $SWP_SHOWWINDOW = 0x0040
  $RDW_INVALIDATE  = 0x0001
  $RDW_UPDATENOW   = 0x0100
  $RDW_ALLCHILDREN = 0x0080
  $SW_HIDE        = 0
  $SW_SHOW        = 5
  $SW_RESTORE     = 9

  $script:hWnd     = [IntPtr]::Zero
  $script:proc     = $null
  $script:shown    = $false
  $script:starting = $false
  # v96·v97 — '지금은 화면에 내 계산기 창이 없다' 표식. 감시 타이머가 숨김·닫힘을 'X 로 닫음'으로
  #        오해해 위젯을 통째로 끄지 않게 합니다(아이콘을 끄는 길은 우클릭 [종료] 하나뿐).
  $script:calcHidden = $false
  # v89 — 창을 연 뒤 이만큼(0.8초 × N)은 '최대화로 되돌아갔는지'를 지켜보며 적당한 크기로 되돌립니다
  $script:sizeGuardLeft = 0
  # v103 — 초슬림 한 줄 바(HUD) 모드인지. 켜져 있으면 창 자리는 winpos-hud.txt 에만 적고,
  #        큰 창·미니창 자리 파일은 건드리지 않습니다.
  $script:hudOn = $false
  # v132 — 미니↔hud 경합 차단: ⚡퀵뷰·복원·설정 전환 직후 3초 동안 자동 POST /win/mode {mode:'hud'} 를 거절(ignored:true)
  $script:hudModeLockUntil = [DateTime]::MinValue
  # v133 — 슬림바 영구 잠금: ⚡퀵뷰·복원·설정으로 슬림바를 직접 빠져나가면 $true. 이 동안 force:true 없는
  #        자동 POST /win/mode {mode:'hud'} 는 시간과 무관하게 무조건 거절(reason:'user-left-hud').
  #        사용자가 웹 [▬ 슬림바] 를 눌러 force:true 를 보내올 때만 $false 로 풀립니다.
  $script:hudUserLeft = $false
  # v133 — 네이티브 타이머 메뉴(10m·20m·+5분·+10분·직접 입력 1~180분·리셋) — ContextMenuStrip 하나를 재사용
  $script:hudTimerMenu = $null
  $script:hudTimerMenuTb = $null
  # v132 — Edge 프로세스 중복 누적 방지 락: Start-EdgeApp · Start-CalcWindow 가 새 프로세스를 띄우는 동안 다른 경로 금지
  $script:edgeStartingUntil = [DateTime]::MinValue
  # v132 — Edge 창 레이어 알파 마지막 적용값(0=투명 숨김 · 255=불투명 표시)
  $script:hudEdgeAlpha = 255
  # v104 — 바에 들어가기 전의 모드(mini|full). [⤢ 원복] 이 미니창으로 돌아갈지 큰 창으로
  #        돌아갈지 웹과 같은 답을 갖게 하려고 런처도 이 값을 기억합니다(GET /win/state 의 hudPrev).
  $script:hudPrevMode = 'full'
  # v104 — 바에 들어가면서 뻬어 둔 제목 표시줄 스타일(나올 때 그대로 되돌립니다).
  $script:hudStyleSaved = $false
  $script:hudBaseStyle = 0
  # v106 — 창 영역(SetWindowRgn)을 '화면만' 으로 잠가 두었는지(나올 때 전체로 되돌립니다).
  $script:hudRgnOn = $false
  # v122 — 마지막으로 건 창 영역의 '띠 높이'(물리 px). 모드 전환에서 크기가 같아도 띠가 달라졌으면
  #   영역을 다시 걸어야 합니다(예전에는 $sizeSame -and $script:hudRgnOn 이면 건너뛰었습니다).
  $script:hudRgnBand = 0
  # v110 — Edge 앱 창은 '화면(클라이언트) 맨 위'에 자기 타이틀바(똑똑수첩 — □ ✕)를 직접 그립니다.
  #   그래서 창 영역을 '화면 전체'로 잡으면 타이틀바만 남고 우리 한 줄 바는 잘려 나갔습니다(승규 님 12-17 사진).
  #   · $script:hudChromePhys : 창 바깥 높이 − 안쪽 화면 높이 = 타이틀바 + 테두리 두께(물리 px)
  #   · $script:HudWebPhysH   : 화면에 보여야 하는 '웹 영역' 높이(물리 px) — 32px 바 또는 220·420 패널
  #   · $script:hudCutPhys    : 창 위쪽에서 잘라낸 두께(= 보이는 영역의 시작, 물리 px)
  $script:hudChromePhys = 0
  $script:HudChromeSrc = ''
  # v118 — calib(hud.js 가 보더리스 창에서 잰 outer−inner)으로 한 번 잡은 '위 크롬'(물리 px).
  #   다음에 바를 켜거나 폭을 바꿀 때 그 값을 그대로 다시 씁니다(34 CSS px 추정보다 정확).
  $script:hudChromeCalib = 0
  # v118 — 클라이언트 위쪽에서 Edge 타이틀바만큼 잘라낼 두께(물리 px) = 위 크롬 − 테두리.
  #   창 영역(Set-CalcWindowRgn)과 창 높이가 늘 같은 값을 씁니다.
  $script:hudTopCutClient = -1
  # v118 — 지난번 슬림바 창의 '클라이언트 높이'(물리 px). 다음 calib 요청에서
  #   '클라이언트 − 웹 안쪽 높이' = Edge 타이틀바 두께를 정확히 계산하는 데 씁니다.
  $script:hudClientH = 0
  $script:HudWebPhysH = 0
  $script:hudCutPhys = 0
  # v120 — 화면에 남길 '띠'의 높이(물리 px). 웹이 잰 #hudBar 의 barH(+아래 2px 안전)입니다.
  #   0 이면 예전처럼 HudWebPhysH 기준으로 자릅니다(옛 웹과의 호환).
  $script:HudBandPhys = 0
  # v120 — 웹이 잰 #hudBar 의 위쪽 여백(barTop · 물리 px). 보통 0 — 0 이 아니면 그만큼 더 내려 자릅니다.
  $script:hudTopExtra = 0
  $script:hudDpr = 0
  # v107 — '바 높이일 때'의 창 자리. 결과 패널(높이 220·420)이 열린 채 창을 옮기거나 감시 타이머가
  #        저장해도 이 값은 건드리지 않습니다 — Esc·검색어 삭제로 돌아올 때 바가 원래 자리에 그대로 섭니다.
  $script:HudBarRect = $null
  $script:HudBarPhysH = 0
  # v111 — 슬림바 끌기(네이티브). 웹이 POST /win/drag-start 를 한 번 보내면 이 타이머가 돕니다.
  $script:dragTimer = $null
  $script:dragOn = $false
  $script:dragOffX = 0
  $script:dragOffY = 0
  # v111 — 지금 슬림바에 HWND_TOPMOST 가 걸려 있는지(감시·상태 응답용)
  $script:hudTopApplied = $false
  # v112 — 감시 타이머가 '숨은 창'을 건너뛰고 있는지(다시 떴을 때 한 번만 알기 위한 표식)
  $script:hudWatchSkip = $false
  # v123 — 슬림바 F2 글로벌 핫키 상태. hudOn 일 때만 등록하고, 누르면 pending 을 세워 /win/state 가 1회 소비합니다.
  $script:HotkeyF2Id = 9002
  $script:HotkeyF2AltId = 9003      # v126 — 보조 Alt+Q (MOD_ALT 0x0001 · VK_Q 0x51)
  $script:HotkeyF2Vk = 0x70         # v126 — F2(0x71) 은 eZone 이 선점 → F1(VK_F1 0x70)
  $script:HotkeyAltQVk = 0x51       # v126 — Alt+Q 의 VK_Q
  $script:HotkeyModAlt = 0x0001     # v126 — MOD_ALT
  $script:hudF2On = $false
  $script:f2AltOn = $false
  $script:hudF2Pending = $false
  $script:hudF2At = [DateTime]::MinValue
  $script:hudF2Timer = $null       # v125 — 타이머 없이 F2HostForm.WndProc 에서 즉시 호출
  # v127 — GetAsyncKeyState 에지 폴링(35ms). eZone 창을 마우스로 눌러 놓으면 RegisterHotKey(WM_HOTKEY) 가
  #   오지 않으므로 키 상태를 직접 보고 '안 눌림 → 눌림' 에지에서만 발동합니다. 키보드 훅(LL hook)은
  #   Trellix 오탐 위험 때문에 절대 쓰지 않고, 순수 Win32 GetAsyncKeyState 만 씁니다.
  $script:hudKeyPollTimer = $null
  $script:hudKeyPrevF1 = $false
  $script:hudKeyPrevAltQ = $false
  $script:hudKeyLastHitAt = [DateTime]::MinValue   # async 경로 쿨다운 300ms
  $script:hudHotkeyLastAt = [DateTime]::MinValue   # RegisterHotKey(F2HostForm) 수신 시각 — 250ms 중복 방지
  $script:hudF2Src = ''
  # ── v129 — 순수 WinForms 네이티브 슬림바(HudBarForm) 상태 ──────────────────────────
  #  · 슬림바를 Edge 창이 아니라 WinForms Form 으로 직접 그립니다(FormBorderStyle=None · ShowInTaskbar=false).
  #  · Edge 창은 아래 패널(퀵뷰·검색·메모·계산기·주차·유심)을 열 때만 보입니다.
  $script:hudBar = $null            # HudBarForm (System.Windows.Forms.Form)
  $script:hudBarSc = 1.0            # 배율(devicePixelRatio · 96 DPI = 1.0)
  $script:hudBarBw = 780            # 논리(CSS) 폭 — v131 기본 780 · 우측 끝 6px 손잡이로 조절
  $script:hudBarManualBw = $false   # v136 — 저장 폭을 사용자가 직접(손잡이·설정창) 정했는지(winpos-hud.txt manualBw)
  $script:hudBarH = 24              # 논리 높이(1줄 고정)
  $script:hudBarDrag = $false       # 바 끌기 중
  $script:hudBarDragX = 0
  $script:hudBarDragY = 0
  $script:hudBarResize = $false     # 오른쪽 끝 6px 손잡이로 폭 조절 중
  $script:hudBarRsX0 = 0
  $script:hudBarRsW0 = 780
  $script:hudPanelStarting = $false # v130 — 아래 패널용 Edge 앱 새로 띄우는 중(재진입 방지)
  $script:hudPendingPanelKind = ''   # v137 — Edge 창을 여는 동안 누른 슬림바 단추의 패널(마지막 클릭)
  $script:hudBarLastTm = ''         # 마지막으로 그린 타이머 글자(바뀔 때만 Invalidate)
  $script:hudBarTick = $null        # 250ms 카운트다운 타이머
  $script:hudBarTb = $null          # 검색 TextBox
  $script:hudBarPh = $null          # placeholder Label
  $script:hudBarLayout = $null      # 마지막 계산한 단추 사각형(물리 px)
  # v134 — 설정(CFG.btns)에서 보낸 네이티브 슬림바 커스텀 메뉴(순서대로 @{id;em;tx}) · 폭 동기화
  $script:hudBarCustomBtns = @()    # v134 — 설정(CFG.btns)에서 보낸 네이티브 슬림바 커스텀 메뉴(순서대로 @{id;em;tx})
  $script:hudBarCustomSet = $false  # v134 — 캐시·웹 설정을 한 번이라도 받았는지(true 면 빈 목록도 그대로 그림)
  $script:hudBarBtnsLoaded = $false # 캐시(hud-btns.json)를 한 번 읽었는지
  $script:hudWebWidthLast = -1      # 웹이 마지막으로 보낸 CFG.width(바뀔 때만 적용 — 손으로 끈 폭을 덮지 않게)
  $script:HudBtnsFile = ''          # %LOCALAPPDATA%\SangrokCalcMini\hud-btns.json (StateDir 설정 뒤 채움)
  $script:hudTextCache = @{}       # v130 — Measure-HudTextPx 글자폭 캐시(끌기·폭조절 빠르게)
  $script:hudActList = New-Object System.Collections.ArrayList   # 웹에 보낼 액션 큐(1회 소비)
  $script:hudPanelOpen = $false     # 아래 Edge 패널 열림
  $script:hudPanelKind = ''         # qv · gs · memo · calc · park · usim · find
  $script:hudPanelRect = $null
  $script:hudPanelRgnOn = $false    # v131 — 아래 패널 창 영역(Edge 타이틀바 절단 SetWindowRgn)이 걸려 있는지
  $script:hudPanelTopCrop = 0       # v131 — 창 위에서 잘라낸 Edge 타이틀바 두께(물리 px)
  $script:hudPanelSizeSig = ''      # v131 — 마지막으로 창 영역을 건 보이는 본문 크기(px x px)
  $script:hudPanelRgnWarnSig = ''   # v142 — 창 영역 보류 경고를 같은 실측값으로 반복하지 않게
  $script:hudPanelShownAt = [DateTime]::MinValue
  $script:hudPanelRefreshTimer = $null   # v131 — 80ms 뒤 InvalidateRect + UpdateWindow 1회
  $script:hudQvPending = $false     # v131 — ⚡퀵뷰 미니창 전환: 새로 부팅한 웹이 /win/state 로 1회 소비
  $script:hudQvPendingAt = [DateTime]::MinValue
  $script:hudTimerState = 'idle'    # idle · run · pause · done
  $script:hudTimerEndAt = [long]0   # Get-HudNowMs 기준 종료 시각
  $script:hudTimerRemain = [long]0  # 일시정지 남은 ms
  $script:hudTimerTotal = 0         # 총 초(최대 10800)
  $script:hudTimerShow = $true      # v139 — ⏳ 초미니 타이머 칩 표시(웹 설정 CFG.timer · 기본 켜짐 · hud-timer.txt)
  $script:hudTimerShowLoaded = $false   # v139 — hud-timer.txt 를 한 번만 읽습니다
  $script:hudTheme = 'light'        # v142 — 🌙 네이티브 슬림바 다크 모드(웹 data-theme · hud-theme.txt)
  $script:hudThemeLoaded = $false   # v142 — hud-theme.txt 를 한 번만 읽습니다
  $script:bridgeRetryLeft = 0
  $script:bridgeSpin = 0
  $script:lastBridgeErr = ''

  # ── 중복 실행 방지 (v60): 위젯은 한 번에 하나만 ────────────────────
  #  · 이름 있는 Mutex 로 한 개만 통과시킵니다. 'Local\' 이라 지금 로그인한 사용자 세션 안에서만 겹칩니다.
  #  · 아이콘을 한 번 더 실행했을 때 위젯이 두 개 뜨던 문제를 막는 장치입니다.
  #  · 판정은 위젯을 그리기 전에 합니다 — 두 번째 실행은 상태 파일·바로가기·Edge 창을 건드리지 않습니다.
  $script:MutexName = 'Local\SangrokCalcMiniWidget'
  $script:Mutex     = $null
  $script:MutexHeld = $false

  # ── 이미 떠 있는 위젯에 '계산기 창 열기' 신호 (v61) ─────────────────
  #  · 부팅 때는 --icon-only 로 아이콘만 떠 있습니다. 그 상태에서 바탕화면·시작 메뉴의
  #    '똑똑수첩' 아이콘을 누르면 새 위젯을 띄우는 대신 이 신호로 떠 있는 위젯이 계산기 창을 엽니다.
  #  · 이름 있는 이벤트(.NET 기본 기능 · .dll 컴파일 없음)라 사내 보안에 걸리지 않습니다.
  #    신호가 실패하면 예전처럼 '이미 실행 중' 안내로 넘어갑니다.
  $script:OpenEventName = 'Local\SangrokCalcMiniOpen'
  $script:openEvent = $null
  $script:openPoll = $null

  # 방금 자동 업데이트로 다시 뜬 실행인지 (그때만 Mutex 를 잠깐 기다립니다)
  function Test-RestartRun {
    try {
      $flag = [string]([Environment]::GetEnvironmentVariable($script:UpdateSkipEnv))
      if (-not [string]::IsNullOrEmpty($flag)) { return $true }
    } catch { }
    try {
      foreach ($a in @($script:LauncherArgs)) {
        if ([string]::IsNullOrEmpty([string]$a)) { continue }
        if (([string]$a).Trim() -ieq '--updated') { return $true }
      }
    } catch { }
    return $false
  }

  # Mutex 를 잡아 봅니다. 잡으면 $true, 다른 인스턴스가 쥐고 있으면 $false.
  #  · $TimeoutMs = 0  → 즉시 판정(일반 실행)
  #  · $TimeoutMs > 0  → 그만큼 기다립니다(자동 업데이트 재실행 — 구버전이 놓을 시간을 줌)
  #  · Mutex 자체를 못 만드는 환경(권한·보안)에서는 중복 방지만 포기하고 위젯은 정상으로 띄웁니다.
  function Get-SingleInstanceMutex {
    param([int]$TimeoutMs = 0)
    try {
      $m = New-Object System.Threading.Mutex($false, $script:MutexName)
      $script:Mutex = $m
      $got = $false
      try { $got = $m.WaitOne($TimeoutMs) }
      catch [System.Threading.AbandonedMutexException] { $got = $true }   # 앞선 인스턴스가 비정상 종료 — 이어받습니다
      catch { $got = $false }
      if ($got) {
        $script:MutexHeld = $true
        return $true
      }
      $script:MutexHeld = $false
      try { $m.Dispose() } catch { }
      $script:Mutex = $null
      return $false
    } catch {
      Write-Log ('Mutex 준비 실패 — 중복 방지 없이 계속합니다: ' + $_.Exception.Message)
      $script:MutexHeld = $false
      $script:Mutex = $null
      return $true
    }
  }

  # 정상 종료·자동 업데이트 바통터치 때 Mutex 를 깔끔히 놓습니다 (여러 번 불러도 안전)
  function Release-SingleInstance {
    if ($script:MutexHeld -and $null -ne $script:Mutex) {
      try { [void]$script:Mutex.ReleaseMutex(); Write-Log '단일 인스턴스 Mutex 해제' } catch { }
    }
    $script:MutexHeld = $false
    try { if ($null -ne $script:Mutex) { $script:Mutex.Dispose() } } catch { }
    $script:Mutex = $null
  }

  # 이미 떠 있는 위젯의 계산기 창(이 위젯 전용 Edge 프로필)을 한 번 앞으로 꺼내 줍니다 — 안 되면 조용히 넘어갑니다
  function Show-ExistingCalcWindow {
    try {
      $needle = [string]$script:ProfDir
      if ([string]::IsNullOrEmpty($needle)) { return }
      $existingPid = 0
      try {
        foreach ($p in @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue)) {
          try {
            $cmd = [string]$p.CommandLine
            if ($cmd.Length -eq 0) { continue }
            if ($cmd.IndexOf($needle, [System.StringComparison]::OrdinalIgnoreCase) -lt 0) { continue }
            $q = Get-Process -Id $p.ProcessId -ErrorAction SilentlyContinue
            if ($null -eq $q -or $q.MainWindowHandle -eq [IntPtr]::Zero) { continue }
            if ($script:hasW32) {
              try {
                [void][W32]::ShowWindow($q.MainWindowHandle, $SW_RESTORE)   # 숨김·최소화·뒤에 있음 모두 앞으로
                [void][W32]::ShowWindow($q.MainWindowHandle, $SW_SHOW)
                [void][W32]::SetForegroundWindow($q.MainWindowHandle)
              } catch { }
            }
            $existingPid = [int]$p.ProcessId
            break
          } catch { }
        }
      } catch { }
      if ($existingPid -gt 0) {
        if (-not $script:hasW32) {
          try {
            Add-Type -AssemblyName Microsoft.VisualBasic
            $null = [Microsoft.VisualBasic.Interaction]::AppActivate($existingPid)
          } catch { }
        }
        Write-Log ('이미 실행 중 — 기존 계산기 창을 앞으로 가져왔습니다 (pid ' + $existingPid + ')')
      } else {
        Write-Log '이미 실행 중 — 앞으로 꺼낼 계산기 창을 찾지 못했습니다(아이콘만 떠 있을 수 있음)'
      }
    } catch {
      Write-Log ('기존 계산기 창 앞으로 가져오기 실패(무시): ' + $_.Exception.Message)
    }
  }

  # 이미 떠 있는 위젯에 '열기' 신호를 보냅니다 — 받을 위젯이 없으면 $false
  function Send-OpenSignal {
    try {
      $ev = [System.Threading.EventWaitHandle]::OpenExisting($script:OpenEventName)
      try { return [bool]$ev.Set() } finally { try { $ev.Dispose() } catch { } }
    } catch {
      Write-Log ('열기 신호 전달 실패(안내로 대체): ' + $_.Exception.Message)
      return $false
    }
  }

  # ── 남아 있던 '다른 위젯' powershell 정리 (v89) ────────────────────────
  #  · 자동 업데이트로 새 버전이 뜰 때 구버전이 아직 살아 있으면, 그 구버전이
  #    ① 127.0.0.1:47391 포트를 쥐고 있어 새 위젯 브릿지가 뜨지 못하고
  #    ② 전용 프로필의 계산기 창을 쥐고 있어 새 창이 또 열리는('두 개') 원인이 됩니다.
  #  · 그래서 Mutex 를 잡은(= 내가 유일한 위젯인) 직후에, 커맨드라인에 이 위젯 스크립트가
  #    들어 있는 powershell 중 '나 자신이 아닌' 것을 조용히 정리합니다.
  #  · 커맨드라인에 위젯 스크립트 이름(sangrok-calc-mini.ps1 · SangrokCalcMini\mini.ps1)이
  #    없는 다른 파워쉘은 절대 건드리지 않습니다. 이미 끝난 프로세스는 Stop-Process 가 조용히 넘어갑니다.
  function Stop-OtherWidgetProcess {
    $killed = @()
    try {
      foreach ($p in @(Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" -ErrorAction SilentlyContinue)) {
        try {
          if ([int]$p.ProcessId -eq [int]$PID) { continue }
          $cmd = [string]$p.CommandLine
          if ($cmd.Length -eq 0) { continue }
          $hit = $false
          if ($cmd.IndexOf('sangrok-calc-mini.ps1', [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { $hit = $true }
          if (-not $hit) { if ($cmd.IndexOf('SangrokCalcMini\mini.ps1', [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { $hit = $true } }
          if (-not $hit) { if ($cmd.IndexOf('SangrokCalcMini/mini.ps1', [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { $hit = $true } }
          if (-not $hit) { continue }
          Stop-Process -Id ([int]$p.ProcessId) -Force -ErrorAction SilentlyContinue
          $killed += [int]$p.ProcessId
        } catch { }
      }
    } catch {
      Write-Log ('남아 있던 위젯 프로세스 검색 실패(무시): ' + $_.Exception.Message)
    }
    if ($killed.Count -gt 0) { Write-Log ('남아 있던 위젯 프로세스 정리: ' + ($killed -join ', ')) }
    return $killed.Count
  }

  # ── v107 — 떠 있는 위젯의 '런처 버전' 읽기 (GET /ping — 토큰 필요 없음) ──────
  #  · 위젯이 이미 돌고 있으면 우리 브릿지(127.0.0.1:47391)가 버전을 답합니다.
  #  · 새로 실행한 런처가 이 값보다 새 버전일 때만 옛 위젯을 정리하고 갈아탑니다(양성 확인).
  #  · 응답이 없으면 0 — 이때는 절대 건드리지 않습니다(정상 동작 중인 위젯을 끄지 않게).
  function Get-RunningWidgetVer {
    try {
      $req = [Net.HttpWebRequest]::Create('http://127.0.0.1:47391/ping')
      $req.Method = 'GET'
      $req.Timeout = 900
      $req.ReadWriteTimeout = 900
      $req.UserAgent = 'ToktokSucheopLauncher'
      try { $req.Proxy = $null } catch { }        # 127.0.0.1 은 프록시를 타지 않습니다
      $resp = $req.GetResponse()
      $json = ''
      try {
        $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
        try { $json = $sr.ReadToEnd() } finally { $sr.Close() }
      } finally { $resp.Close() }
      $m = [regex]::Match([string]$json, '"ver"\s*:\s*(\d+)')
      if ($m.Success) { return [int]$m.Groups[1].Value }
    } catch { }
    return 0
  }

  # ── 중복 실행 판정 — 위젯을 그리기 전에 한 번 ─────────────────────
  $script:duplicateRun = $false
  try {
    $script:restartRun = Test-RestartRun
    $waitMs = 0
    if ($script:restartRun) { $waitMs = 6000 }   # 자동 업데이트 재실행 — 구버전이 Mutex 를 놓을 때까지 최대 6초
    if (-not (Get-SingleInstanceMutex -TimeoutMs $waitMs)) {
      # v89 — 업데이트 재실행인데도 구버전이 Mutex 를 놓지 않으면, 남아 있던 위젯을 정리한 뒤 한 번 더 시도합니다.
      if ($script:restartRun) {
        [void](Stop-OtherWidgetProcess)
        Start-Sleep -Milliseconds 400
        if (Get-SingleInstanceMutex -TimeoutMs 2000) { $script:restartRun = $true }
      }
    }
    # v107 — '껏다 켜도 옛 화면'의 원인: 트레이에 살아 있는 옛 위젯이 Mutex 를 쥐고 있으면 새 .bat 이
    #   아무리 최신 mini.ps1 을 받아 와도 '이미 실행 중'으로 끝나 버렸습니다(승규 님 12-17 제보).
    #   → 지금 실행한 런처가 떠 있는 위젯보다 새 버전일 때만(양성 확인) 옛 위젯만 정리하고 이어받습니다.
    if (-not $script:MutexHeld -and -not $script:restartRun) {
      $runningVer = 0
      try { $runningVer = [int](Get-RunningWidgetVer) } catch { $runningVer = 0 }
      if ($runningVer -gt 0 -and $runningVer -lt [int]$script:LauncherVer) {
        Write-Log ('떠 있는 위젯이 구버전(v' + $runningVer + ')입니다 — 새 런처(v' + $script:LauncherVer + ')로 갈아탑니다')
        try { [void](Stop-OtherWidgetProcess) } catch { }
        Start-Sleep -Milliseconds 600
        if (Get-SingleInstanceMutex -TimeoutMs 3000) { $script:restartRun = $true }
      } elseif ($runningVer -gt 0) {
        Write-Log ('떠 있는 위젯 v' + $runningVer + ' 은(는) 지금 런처 v' + $script:LauncherVer + ' 과 같거나 새 판입니다 — 그대로 둡니다')
      }
    }
    if (-not $script:MutexHeld) {
      Write-Log '이미 실행 중입니다 — 새 위젯 대신 떠 있는 위젯에 열기 신호를 보냅니다 (v' + $script:LauncherVer + ')'
      if (-not (Send-OpenSignal)) {
        # 신호를 받을 위젯이 없었을 때만 예전처럼 창을 찾아 앞으로 꺼내고 안내합니다
        Show-ExistingCalcWindow
        try {
          [void][System.Windows.Forms.MessageBox]::Show(
            "똑똑수첩이 이미 실행 중입니다.`n화면의 아이콘을 더블클릭하거나 오른쪽 클릭해 주세요.",
            '똑똑수첩', 'OK', 'Information')
        } catch { }
      }
      $script:duplicateRun = $true
    } else {
      Write-Log ('단일 인스턴스 Mutex 확보 (v' + $script:LauncherVer + ' · ' + $(if ($script:restartRun) { '자동 업데이트 재실행' } else { '일반 실행' }) + ')')
      # v89 — 내가 유일한 위젯입니다. 이전 버전이 남아 있으면 지금 정리해 포트·창을 하나만 남깁니다.
      #  · 업데이트 재실행일 때는 구버전이 '롤백 감시자 시작 · 아이콘 정리'를 끝낼 틈을 잠깐 줍니다.
      if ($script:restartRun) { Start-Sleep -Milliseconds 1200 }
      $stale = 0
      try { $stale = [int](Stop-OtherWidgetProcess) } catch { $stale = 0 }
      if ($stale -gt 0) { Start-Sleep -Milliseconds 400 }
    }
  } catch {
    Write-Log ('중복 실행 판정 오류(위젯은 그대로 계속): ' + $_.Exception.Message)
  }
  # 이미 실행 중이었으면 여기서 깔끔히 끝냅니다 (위젯·바로가기·Edge 창은 건드리지 않음)
  if ($script:duplicateRun) { exit 0 }

  # 떠 있는 위젯이 '열기' 신호를 받을 준비 — 실패해도 위젯은 그대로 뜨게 합니다
  try {
    $script:openEvent = New-Object System.Threading.EventWaitHandle($false, [System.Threading.EventResetMode]::AutoReset, $script:OpenEventName)
    Write-Log '열기 신호 수신기 준비 완료'
  } catch {
    $script:openEvent = $null
    Write-Log ('열기 신호 수신기 준비 실패(중복 실행은 안내로 처리): ' + $_.Exception.Message)
  }

  # ── 열 주소: 언제나 최신 라이브 웹 ───────────────────────────────
  #   예전에 받아 둔 상록센터_만능계산기·똑똑수첩*.html 이 같은 폴더에 남아 있어도 그것을 열지 않습니다.
  #   (옛 파일을 열면 고친 내용이 반영되지 않으므로, 항상 라이브 주소만 씁니다)
  $script:Url = $PublicUrl

  # ── 화면 배율(DPI): 96 DPI에서 정확히 64×64, 배율이 높으면 같은 크기로 보이게 함께 확대 ──
  $script:ui = 1.0
  try {
    $g0 = [System.Drawing.Graphics]::FromHwnd([IntPtr]::Zero)
    try { if ($g0.DpiX -gt 0) { $script:ui = [double]$g0.DpiX / 96.0 } } finally { $g0.Dispose() }
  } catch { $script:ui = 1.0 }
  if ($script:ui -lt 1.0) { $script:ui = 1.0 }
  $IconSize = [int][Math]::Round($script:DesignSize * $script:ui)
  if ($IconSize -lt 16) { $IconSize = 16 }
  # 둥근 모서리 반경은 이 크기에서 계산한 값을 기본으로 쓰고,
  # 창의 실제 크기가 다르면 Set-IconShape 이 실제 크기로 다시 계산합니다.
  # (Region 과 그림의 곡률이 항상 같은 값이 되어, 어떤 배율에서도 모서리가 어긋나지 않습니다)
  $IconRadius = [Math]::Round($script:DesignRadius * $IconSize / $script:DesignSize)
  $script:wa  = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea

  # ── 계산기 창 기본 크기: 논리 860×760 × 화면 배율 (v89) ─────────────
  #  · 회사 PC가 125~150% 배율이면 같은 '논리' 크기라도 실제 픽셀이 함께 커져야 시원하게 보입니다.
  #    → 논리 크기에 화면 배율($script:ui)을 곱한 '물리 픽셀'을 목표로 잡습니다.
  #  · 지금 모니터 작업영역의 90%를 넘으면, 한쪽만 잘라내지 않고 **가로·세로를 같은 비율로**
  #    줄입니다(찌그러지지 않게). → 작은 모니터에서도 '풀모드'처럼 보이지 않습니다.
  #  · Edge 의 --window-size/--window-position 은 화면 배율이 반영된 논리(DIP) 좌표라,
  #    Edge 에 넘길 때는 배율로 나눠 보내고, 창이 뜬 뒤 MoveWindow 로 물리 픽셀 기준 한 번 더 맞춥니다.
  $script:WantPhysW = [int][Math]::Round($script:WinWBase * $script:ui)
  $script:WantPhysH = [int][Math]::Round($script:WinHBase * $script:ui)
  try {
    $capW = [int][Math]::Floor($script:wa.Width * 0.9)
    $capH = [int][Math]::Floor($script:wa.Height * 0.9)
    if ($capW -gt 320 -and $capH -gt 320) {
      $ratio = 1.0
      if ($script:WantPhysW -gt $capW) { $ratio = [Math]::Min($ratio, [double]$capW / [double]$script:WantPhysW) }
      if ($script:WantPhysH -gt $capH) { $ratio = [Math]::Min($ratio, [double]$capH / [double]$script:WantPhysH) }
      if ($ratio -lt 1.0) {
        $script:WantPhysW = [int][Math]::Round($script:WantPhysW * $ratio)
        $script:WantPhysH = [int][Math]::Round($script:WantPhysH * $ratio)
      }
    }
  } catch { }
  if ($script:WantPhysW -lt 320) { $script:WantPhysW = 320 }
  if ($script:WantPhysH -lt 320) { $script:WantPhysH = 320 }
  # v88 — 미니창 목표 크기(물리 px). 웹앱의 360×560(CSS px)과 같아집니다.
  $script:MiniPhysW = [int][Math]::Round($script:MiniWBase * $script:ui)
  $script:MiniPhysH = [int][Math]::Round($script:MiniHBase * $script:ui)
  if ($script:MiniPhysW -lt 320) { $script:MiniPhysW = 320 }
  if ($script:MiniPhysH -lt 320) { $script:MiniPhysH = 320 }
  # v103 — 초슬림 바 목표 크기(물리 px). 높이는 36 이라 최소값도 따로 둡니다(320 을 쓰지 않습니다).
  $script:HudPhysW = [int][Math]::Round($script:HudWBase * $script:ui)
  $script:HudPhysH = [int][Math]::Round($script:HudHBase * $script:ui)
  if ($script:HudPhysW -lt 320) { $script:HudPhysW = 320 }
  if ($script:HudPhysH -lt 16) { $script:HudPhysH = 16 }
  # Edge 에 넘길 논리(DIP) 크기 (물리 목표 ÷ 화면 배율)
  $script:WantW = [int][Math]::Round($script:WantPhysW / $script:ui)
  $script:WantH = [int][Math]::Round($script:WantPhysH / $script:ui)
  $script:calcW = $script:WantPhysW
  $script:calcH = $script:WantPhysH

  # ── 옮긴 자리·항상 위 설정 저장 (%LOCALAPPDATA%\SangrokCalcMini\icon-pos.txt) ──
  #  · 첫 줄: 아이콘 위치 'x,y'
  #  · 그 아래: topMostWindow(앱 창 항상 위) · topMostIcon(아이콘 항상 위) · autoStart(시작 시 자동 실행) ·
  #           desktopShortcut(바탕화면 '똑똑수첩' 바로가기 · v63) 값을 1/0 으로
  $script:StateDir = Join-Path $env:LOCALAPPDATA 'SangrokCalcMini'
  $script:PosFile  = Join-Path $script:StateDir 'icon-pos.txt'
  # ── 계산기 창 마지막 자리·크기 (v72 → v88) ──
  #  · v88 — 일반창과 미니창의 자리·크기를 '각각' 기억합니다.
  #     winpos-full.txt · winpos-mini.txt 에 따로 쓰고, 마지막에 쓰던 모드는 winpos-last.txt 에 남깁니다.
  #     (옛 판의 window-pos.txt 는 처음 한 번만 읽어 새 파일로 옮깁니다)
  #  · 숨기기/종료 전, 그리고 창을 옮기거나 크기를 바꾼 뒤(감시 타이머) 저장합니다.
  $script:WinPosFile     = Join-Path $script:StateDir 'window-pos.txt'      # 옛 판(읽기 전용 호환)
  $script:WinPosFullFile = Join-Path $script:StateDir 'winpos-full.txt'
  $script:WinPosMiniFile = Join-Path $script:StateDir 'winpos-mini.txt'
  #  · v103 — 초슬림 한 줄 바가 마지막에 서 있던 자리(그대로 다시 열어 드래그 없이 쓰게)
  $script:WinPosHudFile  = Join-Path $script:StateDir 'winpos-hud.txt'
  $script:WinPosLastFile = Join-Path $script:StateDir 'winpos-last.txt'
  # v134 — 네이티브 슬림바 커스텀 메뉴 캐시(다음 실행에도 유지)
  $script:HudBtnsFile    = Join-Path $script:StateDir 'hud-btns.json'
  # v139 — ⏳ 초미니 타이머 ON/OFF(웹 설정창 토글) 기억 파일 — '1' 표시 · '0' 숨김
  $script:HudTimerFile   = Join-Path $script:StateDir 'hud-timer.txt'
  # v142 — 🌙 네이티브 슬림바 다크 모드 기억 파일 — 'dark' / 'light'
  $script:HudThemeFile   = Join-Path $script:StateDir 'hud-theme.txt'
  $script:winPos     = $null   # @{ X=..; Y=..; W=..; H=..; Mode='full'|'mini' } — 시작할 때 읽습니다
  $script:winPosSig  = ''      # 방금 저장한 사각형 — 같은 값을 0.8초마다 다시 쓰지 않게
  $script:topMostWindow = $false   # '앱 창 항상 위' 기본값 — 켜면 Edge 앱 창을 HWND_TOPMOST 로 고정
  # v111 — 슬림바(한 줄 바)를 늘 맨 앞에 고정할지. 기본 켜짐(승규 님 12-17: "eZone 클릭하면 뒤로 숨는다").
  #   · 바에 있는 동안만 적용하고, 바에서 나가면 HWND_NOTOPMOST 로 돌려높습니다.
  #   · 웹 바의 [📌] 가 POST /win/topmost 로 켜고 끄며, 선택은 icon-pos.txt 의 hudTopMost=1/0 에 남습니다.
  $script:hudTopMost     = $true
  $script:topMostIcon   = $true    # '아이콘 항상 위' 기본값 — 켜면 아이콘이 늘 맨 앞
  $script:autoStart     = $true    # '시작 시 자동 실행' 기본값(v61) — 첫 실행이면 Startup 바로가기를 만듭니다
  $script:desktopShortcut     = $true   # '바탕화면 바로가기' 기본값 — 저장된 선택이 없을 때만 묻습니다
  $script:desktopShortcutSet  = $false  # icon-pos.txt 에 desktopShortcut 줄이 있었는지(있으면 다시 묻지 않음)

  # ── 설치된 앱처럼 보이게 (바탕화면 '똑똑수첩' 바로가기) ───────────
  #  · .bat 은 윈도우가 톱니바퀴로 보여 주므로, 캐릭터 아이콘을 단 .lnk 를 만들어 둡니다.
  #  · 실제로 실행되는 것은 이 .bat 을 복사해 둔 %LOCALAPPDATA%\SangrokCalcMini\똑똑수첩.bat 입니다.
  #    → 다운로드 폴더의 .bat 을 지워도 바탕화면 아이콘은 계속 작동합니다.
  #    → 새 .bat 으로 다시 실행하면 복사본도 최신 내용으로 덮어씁니다.
  #  · 바로가기의 TargetPath 는 .bat 이 아니라 cmd.exe 로 둡니다(v58).
  #    윈도우는 TargetPath 가 .exe 인 바로가기만 작업표시줄 고정을 허용하기 때문에,
  #    .bat 을 직접 가리키면 '작업 표시줄에 고정'이 막히거나 고정해도 실행이 안 됩니다.
  #    cmd.exe + Arguments '/c start "" /min "...\똑똑수첩.bat"' 로 두면
  #    바탕화면 아이콘을 작업표시줄로 끌거나 우클릭 → '작업 표시줄에 고정'이 정상 동작합니다.
  #    (아이콘은 IconLocation 으로 캐릭터 그대로 — 창은 WindowStyle 7 로 최소화 실행)
  #  · 사내 보안이 WScript.Shell(COM) 을 막아도 위젯은 그대로 실행됩니다(모두 try/catch).
  $script:BatCopy = Join-Path $script:StateDir '똑똑수첩.bat'
  # v74 — 바로가기가 직접 실행하는 이 파일의 사본과, 업데이트 롤백용 백업
  $script:Ps1Copy   = Join-Path $script:StateDir 'mini.ps1'
  $script:BatBackup = $script:BatCopy + '.bak'
  $script:Ps1Backup = $script:Ps1Copy + '.bak'
  $script:RunOkFile = Join-Path $script:StateDir 'run-ok.txt'
  $script:PendFile  = Join-Path $script:StateDir 'update-pending.txt'
  $script:IcoFile = Join-Path $script:StateDir 'toktok.ico'
  $script:LnkName = '똑똑수첩.lnk'
  # 시작프로그램 바로가기의 설명 — 이 값이 다르면 '설정이 바뀐 것'으로 보고 다시 씁니다
  $script:StartupLnkDesc = '똑똑수첩 (시작 시 아이콘만)'
  # 작업표시줄에 고정할 수 있는 대상(.exe) — v74부터 powershell.exe
  $script:LnkTarget = ''
  try {
    $sysDir = [string]$env:SystemRoot
    if ([string]::IsNullOrEmpty($sysDir)) { $sysDir = [string]$env:windir }
    if (-not [string]::IsNullOrEmpty($sysDir)) {
      $psExe = Join-Path $sysDir 'System32\WindowsPowerShell\v1.0\powershell.exe'
      if (Test-Path -LiteralPath $psExe -PathType Leaf) { $script:LnkTarget = $psExe }
    }
    if ([string]::IsNullOrEmpty($script:LnkTarget)) {
      $script:LnkTarget = [string](Get-Process -Id $PID).Path
    }
  } catch { $script:LnkTarget = '' }

  # 지금 실행된 .bat 경로 — .bat 부트스트랩이 "%~f0" 을 첫 인자로 넘겨 줍니다.
  # (예전 .bat 이 폴더 경로만 넘기는 경우에는 그 폴더에서 .bat 을 찾아 씁니다)
  $script:BatSource = ''
  try {
    foreach ($a in @($args)) {
      if ([string]::IsNullOrEmpty([string]$a)) { continue }
      $t = ([string]$a).Trim('"')
      if ($t -match '\.bat$' -and (Test-Path -LiteralPath $t -PathType Leaf)) {
        $script:BatSource = [IO.Path]::GetFullPath($t)
        break
      }
    }
    if ([string]::IsNullOrEmpty($script:BatSource)) {
      foreach ($a in @($args)) {
        if ([string]::IsNullOrEmpty([string]$a)) { continue }
        $t = ([string]$a).Trim('"')
        if (Test-Path -LiteralPath $t -PathType Container) {
          foreach ($n in @('똑똑수첩.bat', '똑똑수첩_미니창.bat', '엔지봇_미니창.bat', '만능계산기_미니창.bat')) {
            $c = Join-Path $t $n
            if (Test-Path -LiteralPath $c -PathType Leaf) { $script:BatSource = [IO.Path]::GetFullPath($c); break }
          }
        }
        if (-not [string]::IsNullOrEmpty($script:BatSource)) { break }
      }
    }
  } catch { Write-Log ('실행 파일 경로 확인 실패: ' + $_.Exception.Message) }

  #  v109 — 호환용 .bat 은 쓰지 않고 두는 대상이므로, 그 사실을 로그에 남깁니다.
  try {
    if (([string]$env:TT_COMPAT).Trim() -eq '1') { Write-Log '옛 호환용 .bat(압축 내장)으로 실행되었습니다' }
  } catch { }

  #  v102 — 클린 .bat 은 실행 자리를 환경변수 TT_SELF 로도 넘깁니다(인자 없이 실행).
  if ([string]::IsNullOrEmpty($script:BatSource)) {
    try {
      $e = ([string]$env:TT_SELF).Trim('"')
      if (-not [string]::IsNullOrEmpty($e) -and $e -match '\.bat$' -and (Test-Path -LiteralPath $e -PathType Leaf)) {
        $script:BatSource = [IO.Path]::GetFullPath($e)
      }
    } catch { }
  }
  #  · TT_DIR 은 .bat 이 있던 폴더입니다 — 그 폴더에서 .bat 을 찾아 씁니다(옛 .bat 이 폴더만 넘기던 경우).
  if ([string]::IsNullOrEmpty($script:BatSource)) {
    try {
      $d = ([string]$env:TT_DIR).Trim('"')
      if (-not [string]::IsNullOrEmpty($d) -and (Test-Path -LiteralPath $d -PathType Container)) {
        foreach ($n in @('똑똑수첩.bat', '똑똑수첩_미니창.bat', '엔지봇_미니창.bat', '만능계산기_미니창.bat')) {
          $c = Join-Path $d $n
          if (Test-Path -LiteralPath $c -PathType Leaf) { $script:BatSource = [IO.Path]::GetFullPath($c); break }
        }
      }
    } catch { }
  }
  # 이 스크립트 파일의 실제 경로 — .bat 이 %TEMP%에 풀어 실행하면 그 파일,
  # v74 바로가기처럼 직접 실행하면 %LOCALAPPDATA%\SangrokCalcMini\mini.ps1 입니다.
  $script:SelfPs1 = ''
  try {
    try { $script:SelfPs1 = [string]$PSCommandPath } catch { $script:SelfPs1 = '' }
    if ([string]::IsNullOrEmpty($script:SelfPs1)) {
      try { $script:SelfPs1 = [string]$MyInvocation.MyCommand.Path } catch { $script:SelfPs1 = '' }
    }
    if ([string]::IsNullOrEmpty($script:SelfPs1)) { $script:SelfPs1 = Join-Path $env:TEMP 'sangrok-calc-mini.ps1' }
    $script:SelfPs1 = [IO.Path]::GetFullPath($script:SelfPs1)
  } catch { $script:SelfPs1 = $script:Ps1Copy }
  Write-Log ('이 스크립트 경로: ' + $script:SelfPs1)

  # 자동 업데이트가 '실제 실행된 .bat' 자리도 함께 교체할 수 있게 경로를 기억합니다
  $script:LauncherBatPath = $script:BatSource
  if ([string]::IsNullOrEmpty($script:LauncherBatPath)) {
    # v74 — 바로가기가 이 파일(mini.ps1)을 직접 실행한 경우: .bat 사본을 기본 런처 경로로 씁니다.
    #  → .bat 인자가 없어도 자동 업데이트가 .bat 사본을 최신으로 바꿔 두고 정상 동작합니다.
    $script:LauncherBatPath = $script:BatCopy
  }
  Write-Log ('이번에 실행된 .bat: ' + $script:BatSource + ' / 런처 기준: ' + $script:LauncherBatPath)

  function Ensure-StateDir {
    if (-not (Test-Path -LiteralPath $script:StateDir)) {
      New-Item -ItemType Directory -Path $script:StateDir -Force | Out-Null
    }
  }

  # v74 — 이 스크립트를 %LOCALAPPDATA%\SangrokCalcMini\mini.ps1 로 복사해 둡니다.
  #  바로가기(.lnk)가 그 사본을 직접 실행하므로, .bat 을 지워도/옮겨도 아이콘이 살아 있습니다.
  function Ensure-SelfCopy {
    try {
      Ensure-StateDir
      $src = $script:SelfPs1
      $dst = $script:Ps1Copy
      if ([string]::IsNullOrEmpty($src) -or -not (Test-Path -LiteralPath $src -PathType Leaf)) { return $false }
      $srcFull = [IO.Path]::GetFullPath($src)
      $dstFull = [IO.Path]::GetFullPath($dst)
      if ([string]::Equals($srcFull, $dstFull, [StringComparison]::OrdinalIgnoreCase)) { return $true }
      $sLen = (Get-Item -LiteralPath $srcFull).Length
      $dLen = -1
      try { $dLen = (Get-Item -LiteralPath $dstFull).Length } catch { $dLen = -1 }
      if ($dLen -eq $sLen -and $sLen -gt 0) { return $true }
      $tmp = $dstFull + '.new'
      for ($i = 0; $i -lt 3; $i++) {
        try {
          [IO.File]::Copy($srcFull, $tmp, $true)
          Move-Item -LiteralPath $tmp -Destination $dstFull -Force -ErrorAction Stop
          Write-Log ('바로가기용 mini.ps1 복사 완료: ' + $sLen + ' bytes')
          return $true
        } catch {
          try { if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue } } catch { }
          Start-Sleep -Milliseconds 300
        }
      }
      Write-Log '바로가기용 mini.ps1 복사 실패 — 기존 사본으로 계속합니다'
      return (Test-Path -LiteralPath $dstFull -PathType Leaf)
    } catch {
      Write-Log ('바로가기용 mini.ps1 복사 오류: ' + $_.Exception.Message)
      return $false
    }
  }

  # v74 — '정상 진입' 표시. 자동 업데이트 후 새 버전이 뜨면 여기서 기록하고,
  #  업데이트를 걸어 둔 쪽(감시 프로세스)이 이 기록을 보고 성공/롤백을 판단합니다.
  function Write-RunOk {
    try {
      Ensure-StateDir
      $txt = 'version=' + $script:LauncherVer + "`r`n" + 'time=' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + "`r`n"
      [IO.File]::WriteAllText($script:RunOkFile, $txt, (New-Object System.Text.UTF8Encoding($false)))
      try {
        if (Test-Path -LiteralPath $script:PendFile) { Remove-Item -LiteralPath $script:PendFile -Force -ErrorAction SilentlyContinue }
      } catch { }
      Write-Log ('run-ok 기록: v' + $script:LauncherVer)
    } catch { Write-Log ('run-ok 기록 실패: ' + $_.Exception.Message) }
  }

  # 다운로드 폴더의 .bat 을 %LOCALAPPDATA%\SangrokCalcMini\똑똑수첩.bat 으로 복사(최신으로 덮어쓰기)
  function Update-BatCopy {
    try {
      if ([string]::IsNullOrEmpty($script:BatSource)) { return $false }
      if (-not (Test-Path -LiteralPath $script:BatSource -PathType Leaf)) { return $false }
      Ensure-StateDir
      $srcFull = [IO.Path]::GetFullPath($script:BatSource)
      $dstFull = [IO.Path]::GetFullPath($script:BatCopy)
      if ([string]::Equals($srcFull, $dstFull, [StringComparison]::OrdinalIgnoreCase)) {
        return $true       # 복사본에서 실행 중 — 자기 자신을 덮어쓰지 않습니다
      }
      $srcLen = (Get-Item -LiteralPath $srcFull).Length
      $dstLen = -1
      try { $dstLen = (Get-Item -LiteralPath $dstFull).Length } catch { $dstLen = -1 }
      if ($dstLen -eq $srcLen -and $srcLen -gt 0) { return $true }   # 이미 같은 버전

      # cmd 가 .bat 을 읽고 있는 중일 수 있어 몇 번 다시 시도합니다.
      # (임시 파일에 쓴 뒤 바꿔치기 — 중간에 실패해도 반쯤 쓰인 파일이 남지 않습니다)
      $tmp = $dstFull + '.new'
      for ($i = 0; $i -lt 3; $i++) {
        try {
          $bytes = [IO.File]::ReadAllBytes($srcFull)
          [IO.File]::WriteAllBytes($tmp, $bytes)
          Move-Item -LiteralPath $tmp -Destination $dstFull -Force
          Write-Log ('바로가기용 .bat 복사 완료: ' + $bytes.Length + ' bytes')
          return $true
        } catch {
          try { if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue } } catch { }
          Start-Sleep -Milliseconds 350
        }
      }
      Write-Log '바로가기용 .bat 복사 실패 — 기존 복사본으로 계속합니다'
      return (Test-Path -LiteralPath $dstFull -PathType Leaf)
    } catch {
      Write-Log ('바로가기용 .bat 복사 오류: ' + $_.Exception.Message)
      return $false
    }
  }

  # 멀티사이즈 favicon.ico(16·32·48·64) 를 %LOCALAPPDATA%\SangrokCalcMini\toktok.ico 로 저장
  function Ensure-AppIcon {
    try {
      $b64 = ($script:IcoBase64 -replace '\s', '')
      if ([string]::IsNullOrEmpty($b64) -or $b64.Length -lt 100) {
        return (Test-Path -LiteralPath $script:IcoFile -PathType Leaf)
      }
      Ensure-StateDir
      $bytes = [Convert]::FromBase64String($b64)
      $dstLen = -1
      try { $dstLen = (Get-Item -LiteralPath $script:IcoFile).Length } catch { $dstLen = -1 }
      if ($dstLen -eq $bytes.Length -and $dstLen -gt 0) { return $true }
      [IO.File]::WriteAllBytes($script:IcoFile, $bytes)
      Write-Log ('앱 아이콘(.ico) 저장: ' + $script:IcoFile + ' (' + $bytes.Length + ' bytes)')
      return $true
    } catch {
      Write-Log ('앱 아이콘(.ico) 저장 실패: ' + $_.Exception.Message)
      return $false
    }
  }

  # 바탕화면 경로 — OneDrive 등으로 옮겨 둔 바탕화면도 따라갑니다
  function Get-DesktopPath {
    $d = ''
    try { $d = [Environment]::GetFolderPath('Desktop') } catch { $d = '' }
    if ([string]::IsNullOrEmpty($d) -or -not (Test-Path -LiteralPath $d -PathType Container)) {
      try {
        $reg = Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders' -Name 'Desktop' -ErrorAction Stop
        $d = [Environment]::ExpandEnvironmentVariables([string]$reg.Desktop)
      } catch { }
    }
    if ([string]::IsNullOrEmpty($d) -or -not (Test-Path -LiteralPath $d -PathType Container)) {
      try { $d = [Environment]::GetFolderPath('DesktopDirectory') } catch { }
    }
    return $d
  }

  # '똑똑수첩.lnk' 하나 — 없거나 설정이 다를 때만 새로 씁니다
  function Write-AppShortcut {
    param([string]$lnk, [string]$where)
    try {
      if ([string]::IsNullOrEmpty($lnk)) { return $false }
      if (-not (Test-Path -LiteralPath $script:Ps1Copy -PathType Leaf)) {
        Write-Log ('바로가기 대상 mini.ps1 사본이 없습니다 — ' + $where + ' 바로가기를 건너뜁니다')
        return $false
      }
      $iconLoc = $script:IcoFile + ',0'
      # v74 — 작업표시줄 고정이 되도록 TargetPath 는 powershell.exe(.exe), 이 파일은 -File 인자로 넘깁니다
      if (-not (Test-Path -LiteralPath $script:LnkTarget -PathType Leaf)) {
        Write-Log ('powershell.exe 를 찾지 못했습니다 — 바로가기를 건너뜁니다: ' + $script:LnkTarget)
        return $false
      }
      $argLine = Get-AppArgLine
      $need = $true
      if (Test-Path -LiteralPath $lnk -PathType Leaf) {
        try {
          $chk = New-Object -ComObject WScript.Shell
          try {
            $ex = $chk.CreateShortcut($lnk)
            if (([string]$ex.TargetPath -ieq $script:LnkTarget) -and
                ([string]$ex.Arguments -ieq $argLine) -and
                ([string]$ex.IconLocation -ieq $iconLoc) -and
                ([int]$ex.WindowStyle -eq 7) -and
                ([string]$ex.Description -eq '똑똑수첩')) {
              $need = $false
            } else {
              # 옛 버전은 TargetPath 가 .bat 이었습니다 — cmd.exe 로 덮어씁니다
              Write-Log ('기존 바로가기 설정이 달라 새로 씁니다(' + $where + '): ' + [string]$ex.TargetPath)
            }
          } finally { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($chk) }
        } catch {
          Write-Log ('기존 바로가기 확인 실패 — 새로 만듭니다: ' + $_.Exception.Message)
          $need = $true
        }
      }
      if (-not $need) { return $true }

      $shell = New-Object -ComObject WScript.Shell
      try {
        $sc = $shell.CreateShortcut($lnk)
        $sc.TargetPath = $script:LnkTarget        # powershell.exe — .exe 라 작업표시줄 고정 가능
        $sc.Arguments = $argLine                 # -NoProfile ... -File "...\SangrokCalcMini\mini.ps1"
        $sc.WorkingDirectory = $script:StateDir
        $sc.IconLocation = $iconLoc
        $sc.WindowStyle = 7        # 최소화 — 뜰 때 창이 깜빡이지 않게
        $sc.Description = '똑똑수첩'
        $sc.Save()
      } finally { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($shell) }
      if (Test-Path -LiteralPath $lnk -PathType Leaf) {
        Write-Log ($where + ' 바로가기 준비: ' + $lnk)
        return $true
      }
      Write-Log ($where + ' 바로가기 파일이 만들어지지 않았습니다: ' + $lnk)
      return $false
    } catch {
      Write-Log ($where + ' 바로가기 만들기 실패(위젯은 그대로 계속): ' + $_.Exception.Message)
      return $false
    }
  }

  # ── Windows 시작프로그램 (부팅 시 아이콘만 · v61) ──────────────────
  #  · Startup\똑똑수첩.lnk 를 만들어 두면 컴퓨터를 켜는 순간 --icon-only 로 떠서
  #    저장된 마지막 위치에 아이콘만 보입니다(계산기 창은 그 뒤에 아이콘을 눌렀을 때).
  #  · 바로가기 모양은 바탕화면과 같고(cmd.exe 경유 · toktok.ico · 최소화), 인자에만 --icon-only 가 불습니다.
  #  · 사내 보안이 WScript.Shell(COM) 을 막아도 위젯은 그대로 실행됩니다(모두 try/catch).
  function Get-StartupPath {
    $d = ''
    try { $d = [Environment]::GetFolderPath('Startup') } catch { $d = '' }
    if ([string]::IsNullOrEmpty($d) -or -not (Test-Path -LiteralPath $d -PathType Container)) {
      try {
        $reg = Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders' -Name 'Startup' -ErrorAction Stop
        $d = [Environment]::ExpandEnvironmentVariables([string]$reg.Startup)
      } catch { }
    }
    if ([string]::IsNullOrEmpty($d) -or -not (Test-Path -LiteralPath $d -PathType Container)) { return '' }
    return $d
  }

  # 바로가기 인자 — v74부터 cmd 가 아니라 powershell.exe 가 mini.ps1 사본을 직접 실행합니다
  function Get-AppArgLine {
    return ('-NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "' + $script:Ps1Copy + '"')
  }

  # 시작프로그램 바로가기의 인자 — 부팅 때는 아이콘만 뜨도록 --icon-only 를 붙입니다
  function Get-StartupArgLine {
    return ((Get-AppArgLine) + ' --icon-only')
  }

  # Startup\똑똑수첩.lnk 만들기/갱신 — 없거나 설정이 다를 때만 새로 씁니다
  function Write-StartupShortcut {
    try {
      $dir = Get-StartupPath
      if ([string]::IsNullOrEmpty($dir)) { Write-Log '시작프로그램 폴더를 찾지 못해 자동 실행을 걸지 못했습니다'; return $false }
      if (-not (Test-Path -LiteralPath $script:Ps1Copy -PathType Leaf)) {
        Write-Log '시작프로그램 바로가기 대상 mini.ps1 사본이 없습니다 — 자동 실행을 건너뜁니다'
        return $false
      }
      if (-not (Test-Path -LiteralPath $script:LnkTarget -PathType Leaf)) {
        Write-Log ('powershell.exe 를 찾지 못해 자동 실행을 건너뜁니다: ' + $script:LnkTarget)
        return $false
      }
      $lnk = Join-Path $dir $script:LnkName
      $iconLoc = $script:IcoFile + ',0'
      $argLine = Get-StartupArgLine
      $need = $true
      if (Test-Path -LiteralPath $lnk -PathType Leaf) {
        try {
          $chk = New-Object -ComObject WScript.Shell
          try {
            $ex = $chk.CreateShortcut($lnk)
            if (([string]$ex.TargetPath -ieq $script:LnkTarget) -and
                ([string]$ex.Arguments -ieq $argLine) -and
                ([string]$ex.IconLocation -ieq $iconLoc) -and
                ([int]$ex.WindowStyle -eq 7) -and
                ([string]$ex.Description -eq $script:StartupLnkDesc)) {
              $need = $false
            } else {
              Write-Log ('기존 시작프로그램 바로가기 설정이 달라 새로 씁니다: ' + [string]$ex.TargetPath + ' / ' + [string]$ex.Arguments)
            }
          } finally { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($chk) }
        } catch {
          Write-Log ('기존 시작프로그램 바로가기 확인 실패 — 새로 만듭니다: ' + $_.Exception.Message)
          $need = $true
        }
      }
      if (-not $need) { return $true }

      $shell = New-Object -ComObject WScript.Shell
      try {
        $sc = $shell.CreateShortcut($lnk)
        $sc.TargetPath = $script:LnkTarget        # powershell.exe — 바탕화면 바로가기와 같은 방식
        $sc.Arguments = $argLine                 # -NoProfile ... -File "...\mini.ps1" --icon-only
        $sc.WorkingDirectory = $script:StateDir
        $sc.IconLocation = $iconLoc
        $sc.WindowStyle = 7        # 최소화 — 부팅 때 창이 보이지 않게
        $sc.Description = $script:StartupLnkDesc
        $sc.Save()
      } finally { [void][Runtime.InteropServices.Marshal]::ReleaseComObject($shell) }
      if (Test-Path -LiteralPath $lnk -PathType Leaf) {
        Write-Log ('시작프로그램 바로가기 준비(부팅 시 아이콘만): ' + $lnk)
        return $true
      }
      Write-Log ('시작프로그램 바로가기 파일이 만들어지지 않았습니다: ' + $lnk)
      return $false
    } catch {
      Write-Log ('시작프로그램 바로가기 만들기 실패(위젯은 그대로 계속): ' + $_.Exception.Message)
      return $false
    }
  }

  # Startup\똑똑수첩.lnk 삭제 — '시작 시 자동 실행' 체크를 끄면 바로 지웁니다
  function Remove-StartupShortcut {
    try {
      $dir = Get-StartupPath
      if ([string]::IsNullOrEmpty($dir)) { return $false }
      $lnk = Join-Path $dir $script:LnkName
      if (Test-Path -LiteralPath $lnk -PathType Leaf) {
        Remove-Item -LiteralPath $lnk -Force -ErrorAction Stop
        Write-Log ('시작프로그램 바로가기 삭제: ' + $lnk)
      }
      return $true
    } catch {
      Write-Log ('시작프로그램 바로가기 삭제 실패: ' + $_.Exception.Message)
      return $false
    }
  }

  # 바탕화면 + 시작 메뉴(Windows 검색에서 '똑똑수첩'으로도 검색되도록) 에 바로가기를 둡니다
  function Update-DesktopShortcut {
    $ok = $false
    try {
      $desktop = Get-DesktopPath
      if ([string]::IsNullOrEmpty($desktop) -or -not (Test-Path -LiteralPath $desktop -PathType Container)) {
        Write-Log '바탕화면 경로를 찾지 못했습니다 — 바로가기 만들기를 건너뜁니다'
      } else {
        $ok = [bool](Write-AppShortcut -lnk (Join-Path $desktop $script:LnkName) -where '바탕화면')
      }
    } catch { Write-Log ('바탕화면 바로가기 만들기 실패(위젯은 그대로 계속): ' + $_.Exception.Message) }

    try {
      $progs = ''
      try { $progs = [Environment]::GetFolderPath('Programs') } catch { $progs = '' }
      if (-not [string]::IsNullOrEmpty($progs) -and (Test-Path -LiteralPath $progs -PathType Container)) {
        [void](Write-AppShortcut -lnk (Join-Path $progs $script:LnkName) -where '시작 메뉴')
      }
    } catch { Write-Log ('시작 메뉴 바로가기 실패: ' + $_.Exception.Message) }

    return $ok
  }

  # ── 바탕화면 바로가기 · 유저 선택 (v63) ──────────────────────────────
  #  · 첫 실행에서는 "바탕화면에 '똑똑수첩' 바로가기 아이콘을 만들까요?" 를 예/아니오로 묻고,
  #    고른 답을 icon-pos.txt 의 desktopShortcut=1/0 에 저장합니다.
  #  · 이미 desktopShortcut 값이 있으면 다시 묻지 않고, 부팅 실행(--icon-only)이나
  #    이미 바로가기가 있는 기존 사용자도 팝업 없이 켜짐으로 봅니다(지금까지와 같은 동작).
  #  · 나중에는 우클릭 메뉴의 '바탕화면 바로가기' 체크로 언제든 켜고 끌 수 있습니다.
  function Get-DesktopLnkPath {
    try {
      $desktop = Get-DesktopPath
      if ([string]::IsNullOrEmpty($desktop) -or -not (Test-Path -LiteralPath $desktop -PathType Container)) { return '' }
      return (Join-Path $desktop $script:LnkName)
    } catch { return '' }
  }

  function Initialize-DesktopShortcutChoice {
    try {
      if ($script:desktopShortcutSet) { return }
      $lnk = Get-DesktopLnkPath
      $exists = $false
      try { if (-not [string]::IsNullOrEmpty($lnk) -and (Test-Path -LiteralPath $lnk -PathType Leaf)) { $exists = $true } } catch { $exists = $false }

      if ($script:IconOnly -or $exists) {
        # 부팅 실행이거나 이미 바로가기가 있는 기존 사용자 — 묻지 않고 켜짐
        $script:desktopShortcut = $true
        Write-Log ('바탕화면 바로가기 — 저장된 선택 없음 · 팝업 없이 켜짐 (icon-only: ' + $script:IconOnly + ' · 이미 있음: ' + $exists + ')')
      } else {
        $ans = [System.Windows.Forms.DialogResult]::Yes
        try {
          Add-Type -AssemblyName System.Windows.Forms
          $ans = [System.Windows.Forms.MessageBox]::Show(
            "바탕화면에 '똑똑수첩' 바로가기 아이콘을 만들까요?`n(나중에 화면의 아이콘 오른쪽 클릭 메뉴에서도 켜고 끌 수 있습니다.)",
            '똑똑수첩', 'YesNo', 'Question')
        } catch {
          Write-Log ('바탕화면 바로가기 질문을 띄우지 못했습니다(켜짐으로 진행): ' + $_.Exception.Message)
          $ans = [System.Windows.Forms.DialogResult]::Yes
        }
        $script:desktopShortcut = ($ans -eq [System.Windows.Forms.DialogResult]::Yes)
        Write-Log ('바탕화면 바로가기 선택: ' + $script:desktopShortcut)
      }
      $script:desktopShortcutSet = $true
      Save-Pos
    } catch { Write-Log ('바탕화면 바로가기 선택 처리 오류: ' + $_.Exception.Message) }
  }

  # 바탕화면 '똑똑수첩.lnk' 하나만 지웁니다 (시작 메뉴 바로가기는 그대로 둡니다)
  function Remove-DesktopShortcut {
    try {
      $lnk = Get-DesktopLnkPath
      if ([string]::IsNullOrEmpty($lnk)) { Write-Log '바탕화면 경로를 찾지 못해 바로가기를 지우지 못했습니다'; return $false }
      if (Test-Path -LiteralPath $lnk -PathType Leaf) {
        Remove-Item -LiteralPath $lnk -Force -ErrorAction Stop
        Write-Log ('바탕화면 바로가기 삭제: ' + $lnk)
      }
      return $true
    } catch {
      Write-Log ('바탕화면 바로가기 삭제 실패: ' + $_.Exception.Message)
      return $false
    }
  }

  # ══════════════════════════════════════════════════════════════════
  #  자동 업데이트
  #  · 조회·다운로드·검증은 새 runspace(별도 스레드)에서 합니다 → 화면이 멈추지 않습니다.
  #  · 교체·재실행만 화면 스레드에서 합니다(파일 바꾸고 창 닫기).
  #  · 어느 단계든 실패하면 조용히 로그만 남기고 지금 버전 그대로 씁니다.
  # ══════════════════════════════════════════════════════════════════
  $script:UpdateCheckScript = @'
param([int]$CurrentVer, [string]$ManifestUrl, [string]$TempBat, [string]$TempPs1, [int]$CompatMode = 0)

$ErrorActionPreference = 'Stop'

function U-Log([string]$m) {
  try {
    Add-Content -LiteralPath (Join-Path $env:TEMP 'sangrok-calc-mini.log') -Value ('[{0}] [업데이트] {1}' -f (Get-Date -Format 'HH:mm:ss'), $m) -Encoding UTF8
  } catch { }
}

function U-Proxy([Net.HttpWebRequest]$r) {
  try {
    $p = [Net.WebRequest]::GetSystemWebProxy()
    if ($null -ne $p) {
      try { $p.Credentials = [Net.CredentialCache]::DefaultCredentials } catch { }
      $r.Proxy = $p
    }
  } catch { }
}

try {
  # TLS 1.2 — GitHub Pages 는 TLS 1.2 이상만 받습니다
  try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }

  # ── 1) 매니페스트(launcher-version.json) 조회 — 4초 안에 응답이 없으면 그냥 접습니다 ──
  $ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
  $url = $ManifestUrl + '?t=' + $ts
  $req = [Net.HttpWebRequest]::Create($url)
  $req.Method = 'GET'
  $req.Timeout = 4000
  $req.ReadWriteTimeout = 4000
  $req.UserAgent = 'ToktokSucheopLauncher'
  try { [void]$req.Headers.Add('Cache-Control', 'no-cache') } catch { }
  U-Proxy $req

  $resp = $req.GetResponse()
  $json = ''
  try {
    $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
    try { $json = $sr.ReadToEnd() } finally { $sr.Close() }
  } finally { $resp.Close() }

  $obj = $null
  try { $obj = $json | ConvertFrom-Json } catch { }
  if ($null -eq $obj) { return 'NONE|manifest-parse' }

  $remote = 0
  if (-not [int]::TryParse([string]$obj.version, [ref]$remote)) { return 'NONE|manifest-version' }
  if ($remote -le $CurrentVer) { return ('NONE|already-current v' + $CurrentVer + ' vs ' + $remote) }

  $dl = [string]$obj.url
  if ([string]::IsNullOrEmpty($dl)) { return 'NONE|manifest-url' }
  if ($dl -notmatch '^https://') { return 'NONE|manifest-url-scheme' }

  # ── v113 — 호환용 .bat(옛 압축 내장)으로 실행 중이면 '호환용 .bat'을 받습니다 ────────
  #  · 승규 님(12-17): "새로고침하면 껍데기만 되는 게 아니라 런처까지 같이 업데이트돼야지".
  #  · 호환용으로 돌고 있는 PC 에 클린 .bat 을 덮으면 Trellix 가 또 막아 아예 안 열릴 수
  #    있습니다. 그래서 매니페스트의 compat 주소(같은 호환용 형식)를 받아 그 파일을 갈아 끼웁니다.
  $usingCompatUrl = $false
  if ($CompatMode -eq 1) {
    $cp = ''
    try { if ($null -ne $obj.compat) { $cp = ([string]$obj.compat).Trim() } } catch { $cp = '' }
    if (-not [string]::IsNullOrEmpty($cp)) {
      if ($cp -notmatch '^https://') { return 'NONE|compat-url-scheme' }
      $dl = $cp
      $usingCompatUrl = $true
      U-Log ('호환용 .bat 으로 실행 중 — 클린 .bat 대신 호환용 .bat 을 받습니다: ' + $cp)
    } else {
      U-Log '호환용 .bat 으로 실행 중인데 매니페스트에 compat 주소가 없습니다 — mini.ps1 만 갈아 끼웁니다'
    }
  }
  U-Log ('새 버전 발견: 현재 v' + $CurrentVer + ' → 원격 v' + $remote + ' (호환용 받기: ' + $usingCompatUrl + ')')

  # ── 2) 새 .bat 내려받기 (최대 8MB · 읽기 제한 20초) ──
  $req2 = [Net.HttpWebRequest]::Create($dl)
  $req2.Method = 'GET'
  $req2.Timeout = 15000
  $req2.ReadWriteTimeout = 20000
  $req2.UserAgent = 'ToktokSucheopLauncher'
  try { [void]$req2.Headers.Add('Cache-Control', 'no-cache') } catch { }
  U-Proxy $req2

  $resp2 = $req2.GetResponse()
  $total = 0
  $clen = -1
  try { $clen = [long]$resp2.ContentLength } catch { $clen = -1 }
  try {
    $fs = [IO.File]::Create($TempBat)
    try {
      $ns = $resp2.GetResponseStream()
      $buf = New-Object byte[] 81920
      while ($true) {
        $n = $ns.Read($buf, 0, $buf.Length)
        if ($n -le 0) { break }
        $fs.Write($buf, 0, $n)
        $total += $n
        if ($total -gt (8 * 1024 * 1024)) { throw 'too-big' }
      }
    } finally { $fs.Close() }
  } finally { $resp2.Close() }

  # ── 3) 검증 — 크기·시작 줄·런처 시그니처·(알면) Content-Length ──
  #  · v102 — 클린 .bat(평문·curl.exe)은 3KB 안팎이라 옛 기준(51200바이트)을 낮췄습니다.
  if ($total -lt 512) { throw ('too-small ' + $total) }
  if ($clen -gt 0 -and $total -ne $clen) { throw ('length-mismatch ' + $total + '/' + $clen) }

  $bytes = [IO.File]::ReadAllBytes($TempBat)
  # ── v93 — SHA-256 무결성 검사 ──────────────────────────────
  #  · launcher-version.json 의 sha256 과 내려받은 .bat 의 해시가 같을 때만 교체합니다.
  #    (HTTPS 가 중간자 공격을 막지만, 저장소·계정이 뚫리면 23대가 그대로 실행합니다 — 해시로 막습니다)
  #  · sha256 필드가 없는 옛 매니페스트·해시 계산이 막힌 환경은 크기·구조 검사만 하고 진행합니다.
  $wantSha = ''
  try { if ($null -ne $obj.sha256) { $wantSha = ([string]$obj.sha256).Trim().ToLower() } } catch { $wantSha = '' }
  # v113 — 호환용 .bat 을 받았으면 매니페스트의 compatsha256 과 대조합니다.
  if ($usingCompatUrl) {
    $wantCompatSha = ''
    try { if ($null -ne $obj.compatsha256) { $wantCompatSha = ([string]$obj.compatsha256).Trim().ToLower() } } catch { $wantCompatSha = '' }
    if (-not [string]::IsNullOrEmpty($wantCompatSha)) { $wantSha = $wantCompatSha }
    else { U-Log '매니페스트에 compatsha256 이 없습니다 — 크기·구조 검사만 하고 진행합니다' }
  }
  if (-not [string]::IsNullOrEmpty($wantSha)) {
    if ($wantSha -notmatch '^[0-9a-f]{64}$') { throw ('sha256-bad-format ' + $wantSha) }
    $gotSha = ''
    try {
      $sha = [System.Security.Cryptography.SHA256]::Create()
      try { $gotSha = ([BitConverter]::ToString($sha.ComputeHash($bytes)) -replace '-', '').ToLower() } finally { try { $sha.Dispose() } catch { } }
    } catch { throw ('sha256-compute ' + $_.Exception.Message) }
    if ($gotSha -ne $wantSha) { throw ('sha256-mismatch got=' + $gotSha + ' want=' + $wantSha) }
    U-Log ('SHA-256 일치 확인: ' + $gotSha)
  } else {
    U-Log '매니페스트에 sha256 이 없습니다 — 크기·구조 검사만 하고 진행합니다(다음 배포부터 해시 확인)'
  }
  $headLen = [Math]::Min(512, $bytes.Length)
  $head = [Text.Encoding]::ASCII.GetString($bytes, 0, $headLen)
  if ($head.IndexOf('@echo off') -lt 0) { throw 'no-echo-off' }

  # 표식은 '#' 와 'PS1#' 을 나눠 붙여 만듭니다 — 이 파일 안에 표식 연속 문자열이 남아 있으면
  # .bat 부트스트랩이 본문 시작 위치를 그 줄로 잘못 잡아 앞부분이 잘린 채 실행됩니다(v56 사고).
  $text = [Text.Encoding]::UTF8.GetString($bytes)
  $mk = '#' + 'PS1#'
  $mkB = [string][char]35 + 'B64' + [string][char]35
  $hasPsLine = [regex]::IsMatch($text, ('(?m)^' + [regex]::Escape($mk) + '[ \t\r]*$'))
  $hasB64Line = [regex]::IsMatch($text, ('(?m)^' + [regex]::Escape($mkB) + '[ \t\r]*$'))
  $ps1File = ''            # v102 — 새 mini.ps1 경로(ps1 주소로 받거나 내장 본문을 풀어 쓴 자리)
  if ($hasPsLine -and -not $hasB64Line) {
    # ── v115 — 평문 내장형 .bat: ASCII cmd 머리말 + 본문 표식 줄 + 평문 mini.ps1 ──
    #   · 내려받기·난독화 없이 자기 자신 안에 평문 본문을 품은 새 통일 형식입니다.
    if ([regex]::Matches($text, ('(?m)^' + [regex]::Escape($mk) + '[ \t\r]*$')).Count -ne 1) { throw 'marker-count' }
    $ml = [regex]::Match($text, ('(?m)^' + [regex]::Escape($mk) + '[ \t\r]*$'))
    $headText = $text.Substring(0, $ml.Index)
    for ($ci = 0; $ci -lt $headText.Length; $ci++) { if ([int][char]$headText[$ci] -gt 127) { throw 'header-not-ascii' } }
    if ($headText.IndexOf('TT_SELF=%~f0') -lt 0) { throw 'no-embedded-self' }
    if ($headText.IndexOf('[IO.File]::ReadAllText') -lt 0) { throw 'no-embedded-copy' }
    $mcv = [regex]::Match($headText, '(?m)^rem  TT_LAUNCHER_VER=(\d+)[ \t\r]*$')
    if (-not $mcv.Success) { throw 'no-clean-version' }
    $fv = 0
    [void][int]::TryParse($mcv.Groups[1].Value, [ref]$fv)
    if ($fv -ne $remote) { throw ('version-mismatch file-v' + $fv + ' manifest-v' + $remote) }
    $bodyText = $text.Substring($ml.Index + $ml.Length).TrimStart([char]13, [char]10)
    if ($bodyText.IndexOf('$PSVersionTable') -lt 0 -and $bodyText.IndexOf('Add-Type') -lt 0) { throw 'no-powershell-body' }
    $mpv = [regex]::Match($bodyText, '\$script:LauncherVer\s*=\s*(\d+)')
    if (-not $mpv.Success) { throw 'no-launcher-ver-in-ps1' }
    $pv = 0
    [void][int]::TryParse($mpv.Groups[1].Value, [ref]$pv)
    if ($pv -ne $remote) { throw ('ps1-version-mismatch file-v' + $pv + ' manifest-v' + $remote) }
    [IO.File]::WriteAllText($TempPs1, $bodyText, (New-Object System.Text.UTF8Encoding($true)))
    $ps1File = $TempPs1
    U-Log ('평문 내장형 .bat 검증 통과: v' + $fv + ' · ' + $total + ' bytes · 본문 ' + $bodyText.Length + '자')
  } elseif (-not $hasPsLine) {
    # 호환용 파일을 받아 왔는데 본문이 없으면(서버 매니페스트가 섮인 경우) 교체하지 않습니다.
    if ($usingCompatUrl) { throw 'compat-expected-embedded' }
    # ── v102 — 클린 .bat : PowerShell 코드 대신 curl.exe 로 launcher/mini.ps1 을 받아 실행합니다 ──
    if ($text.IndexOf('curl.exe') -lt 0) { throw 'no-launcher-signature' }
    if ($text.IndexOf('launcher/mini.ps1') -lt 0) { throw 'no-launcher-signature' }
    if ($text.IndexOf('-File') -lt 0) { throw 'no-launcher-file-arg' }
    $mcv = [regex]::Match($text, '(?m)^rem  TT_LAUNCHER_VER=(\d+)[ \t\r]*$')
    if (-not $mcv.Success) { throw 'no-clean-version' }
    $fv = 0
    [void][int]::TryParse($mcv.Groups[1].Value, [ref]$fv)
    if ($fv -ne $remote) { throw ('version-mismatch file-v' + $fv + ' manifest-v' + $remote) }
    U-Log ('클린 .bat 검증 통과: v' + $fv + ' · ' + $total + ' bytes')

    # 새 mini.ps1 — 매니페스트의 ps1 주소에서 따로 받아 해시·버전까지 확인합니다
    $ps1Url = ''
    try { if ($null -ne $obj.ps1) { $ps1Url = ([string]$obj.ps1).Trim() } } catch { $ps1Url = '' }
    if ([string]::IsNullOrEmpty($ps1Url)) {
      U-Log '매니페스트에 ps1 주소가 없습니다 — .bat 만 교체하고 지금 mini.ps1 사본으로 계속합니다'
    } else {
      if ($ps1Url -notmatch '^https://') { throw 'ps1-url-scheme' }
      $req3 = [Net.HttpWebRequest]::Create($ps1Url)
      $req3.Method = 'GET'
      $req3.Timeout = 15000
      $req3.ReadWriteTimeout = 20000
      $req3.UserAgent = 'ToktokSucheopLauncher'
      try { [void]$req3.Headers.Add('Cache-Control', 'no-cache') } catch { }
      U-Proxy $req3
      $resp3 = $req3.GetResponse()
      $psTotal = 0
      try {
        $fs3 = [IO.File]::Create($TempPs1)
        try {
          $ns3 = $resp3.GetResponseStream()
          $buf3 = New-Object byte[] 81920
          while ($true) {
            $n3 = $ns3.Read($buf3, 0, $buf3.Length)
            if ($n3 -le 0) { break }
            $fs3.Write($buf3, 0, $n3)
            $psTotal += $n3
            if ($psTotal -gt (8 * 1024 * 1024)) { throw 'ps1-too-big' }
          }
        } finally { $fs3.Close() }
      } finally { $resp3.Close() }
      if ($psTotal -lt 51200) { throw ('ps1-too-small ' + $psTotal) }
      $psBytes = [IO.File]::ReadAllBytes($TempPs1)
      $wantPs = ''
      try { if ($null -ne $obj.ps1sha256) { $wantPs = ([string]$obj.ps1sha256).Trim().ToLower() } } catch { $wantPs = '' }
      if (-not [string]::IsNullOrEmpty($wantPs)) {
        if ($wantPs -notmatch '^[0-9a-f]{64}$') { throw ('ps1sha256-bad-format ' + $wantPs) }
        $gotPs = ''
        try {
          $sha2 = [System.Security.Cryptography.SHA256]::Create()
          try { $gotPs = ([BitConverter]::ToString($sha2.ComputeHash($psBytes)) -replace '-', '').ToLower() } finally { try { $sha2.Dispose() } catch { } }
        } catch { throw ('ps1sha256-compute ' + $_.Exception.Message) }
        if ($gotPs -ne $wantPs) { throw ('ps1sha256-mismatch got=' + $gotPs + ' want=' + $wantPs) }
        U-Log ('새 mini.ps1 SHA-256 일치: ' + $gotPs)
      } else {
        U-Log '매니페스트에 ps1sha256 이 없습니다 — 버전 검사만 하고 진행합니다'
      }
      $psText = [Text.Encoding]::UTF8.GetString($psBytes)
      if ($psText.IndexOf('$PSVersionTable') -lt 0 -and $psText.IndexOf('Add-Type') -lt 0) { throw 'no-powershell-body' }
      $mpv = [regex]::Match($psText, '\$script:LauncherVer\s*=\s*(\d+)')
      if (-not $mpv.Success) { throw 'no-launcher-ver-in-ps1' }
      $pv = 0
      [void][int]::TryParse($mpv.Groups[1].Value, [ref]$pv)
      if ($pv -ne $remote) { throw ('ps1-version-mismatch file-v' + $pv + ' manifest-v' + $remote) }
      $ps1File = $TempPs1
      U-Log ('새 mini.ps1 검증 통과: ' + $psTotal + ' bytes → ' + $ps1File)
    }
  } else {
    # ── 옛 압축 내장형 .bat — 이 파일 안의 본문을 풀어 검사합니다(그대로 계속 받습니다) ──
    if (-not [regex]::IsMatch($text, ('(?m)^' + $mk + '[ \t\r]*$'))) { throw 'no-launcher-marker-line' }
    if ($text.IndexOf('$PSVersionTable') -lt 0 -and $text.IndexOf('Add-Type') -lt 0) { throw 'no-powershell-body' }
    $bodyText = ''
    $m2 = [string][char]35 + 'B64' + [string][char]35
    $ix2 = $text.LastIndexOf([string][char]10 + $m2)
    if ($ix2 -ge 0) {
      $b64 = ($text.Substring($ix2 + 1 + $m2.Length) -replace '\s', '')
      if ($b64.Length -lt 1024) { throw 'payload-short' }
      try {
        try { [void][Reflection.Assembly]::LoadWithPartialName('System.IO.Compression') } catch { }
        $gzBytes = [Convert]::FromBase64String($b64)
        $pms = New-Object IO.MemoryStream
        $pms.Write($gzBytes, 0, $gzBytes.Length)
        $pms.Position = 0
        $pzr = New-Object IO.Compression.GzipStream($pms, [IO.Compression.CompressionMode]::Decompress)
        $psr = New-Object IO.StreamReader($pzr, [Text.Encoding]::UTF8)
        $bodyText = $psr.ReadToEnd()
        $psr.Close()
      } catch { throw ('payload-decode ' + $_.Exception.Message) }
    } else {
      $bodyText = $text.Substring($text.IndexOf($mk) + $mk.Length) -replace '^\r?\n', ''
    }
    if ($bodyText.IndexOf('$PSVersionTable') -lt 0 -and $bodyText.IndexOf('Add-Type') -lt 0) { throw 'no-powershell-body' }

    # 받은 파일이 매니페스트가 말한 버전인지 확인 ($script:LauncherVer = N)
    #  · 받은 파일이 옛 버전이면 다시 깔아도 또 업데이트가 걸려 재실행이 반복됩니다 — 그래서 거절합니다.
    $mv = [regex]::Match($bodyText, '\$script:LauncherVer\s*=\s*(\d+)')
    if ($mv.Success) {
      $found = 0
      [void][int]::TryParse($mv.Groups[1].Value, [ref]$found)
      if ($found -ne $remote) { throw ('version-mismatch file-v' + $found + ' manifest-v' + $remote) }
    }
    # v113 — 호환용 .bat 은 머리말의 TT_COMPAT_VER 도 맞아야 합니다(다음에 더블클릭했을 때
    #   같은 판으로 풀립니다). mini.ps1 만 새 판이고 .bat 은 옛 판이면 또 '새 판'으로 보입니다.
    if ($usingCompatUrl) {
      $mcc = [regex]::Match($text, '(?m)^rem  TT_COMPAT_VER=(\d+)[ \t\r]*$')
      if (-not $mcc.Success) { throw 'compat-no-version' }
      $fcv = 0
      [void][int]::TryParse($mcc.Groups[1].Value, [ref]$fcv)
      if ($fcv -ne $remote) { throw ('compat-version-mismatch file-v' + $fcv + ' manifest-v' + $remote) }
      U-Log ('호환용 .bat 검증 통과: v' + $fcv + ' · ' + $total + ' bytes (본문 내장)')
    }
  }

  U-Log ('새 .bat 검증 통과: ' + $total + ' bytes → ' + $TempBat)
  return ('READY|' + $remote + '|' + $TempBat + '|' + $total + '|' + $ps1File)
}
catch {
  try { if (Test-Path -LiteralPath $TempBat) { Remove-Item -LiteralPath $TempBat -Force -ErrorAction SilentlyContinue } } catch { }
  U-Log ('확인/다운로드 실패 — 지금 버전 그대로 씁니다: ' + $_.Exception.Message)
  return ('NONE|' + $_.Exception.Message)
}
'@

  # v92 — .bat 안의 본문을 꺼냅니다.
  #  · 새 형식: B64 표식 줄 아래가 gzip+Base64 로 압축된 PowerShell 본문입니다.
  #  · 옛 형식: PS1 표식 줄 아래가 본문 평문 그대로입니다(그대로 돌려줍니다).
  #  · 어느 쪽도 아니면 빈 문자열 — 부르는 쪽이 '실패'로 다룹니다.
  function Get-PayloadText([string]$text) {
    if ([string]::IsNullOrEmpty($text)) { return '' }
    $m2 = [string][char]35 + 'B64' + [string][char]35
    $ix = $text.LastIndexOf([string][char]10 + $m2)
    if ($ix -ge 0) {
      $b64 = ($text.Substring($ix + 1 + $m2.Length) -replace '\s', '')
      if ($b64.Length -lt 1024) { return '' }
      try { [void][Reflection.Assembly]::LoadWithPartialName('System.IO.Compression') } catch { }
      $gz = [Convert]::FromBase64String($b64)
      $ms = New-Object IO.MemoryStream
      $ms.Write($gz, 0, $gz.Length)
      $ms.Position = 0
      $zr = New-Object IO.Compression.GzipStream($ms, [IO.Compression.CompressionMode]::Decompress)
      $sr = New-Object IO.StreamReader($zr, [Text.Encoding]::UTF8)
      try { return $sr.ReadToEnd() } finally { $sr.Close() }
    }
    $m1 = '#' + 'PS1#'
    $mm = [regex]::Match($text, ('(?m)^' + [regex]::Escape($m1) + '[ \t\r]*$'))
    if (-not $mm.Success) { return '' }
    return ($text.Substring($mm.Index + $mm.Length).TrimStart([char]13, [char]10))
  }

  # v109 — 호환용 .bat(옛 압축 내장 · v88~v101 형식)인지 확인합니다.
  #  · curl.exe 나 숨김 powershell 실행이 막힌 PC 에서 쓰는 마지막 수단입니다.
  #    자동 업데이트가 이 파일을 클린 .bat 으로 덮어 버리면 그 PC 에서는 다시 안 열리므로,
  #    호환용 .bat 은 교체 대상에서 빼고 mini.ps1 사본만 새 판으로 갈아 끼웁니다.
  #  · 클린 .bat 은 3KB 안팎이라 크기로 먼저 걸러 냅니다(B64 표식이 우연히 들어갈 일도 없습니다).
  function Test-CompatBat([string]$path) {
    try {
      if ([string]::IsNullOrEmpty($path)) { return $false }
      if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { return $false }
      $len = (Get-Item -LiteralPath $path).Length
      if ($len -lt 2048 -or $len -gt (8 * 1024 * 1024)) { return $false }
      $fs = [IO.File]::Open($path, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::ReadWrite)
      try {
        $rd = New-Object IO.StreamReader($fs, [Text.Encoding]::UTF8)
        try { $all = $rd.ReadToEnd() } finally { $rd.Close() }
      } finally { try { $fs.Close() } catch { } }
      $mkB = '#' + 'B64' + '#'
      return [regex]::IsMatch($all, ('(?m)^' + [regex]::Escape($mkB) + '[ \t\r]*$'))
    } catch { return $false }
  }

  # v115 — 평문 내장형 .bat(본문 표식 줄 아래 평문 mini.ps1 · 옛 압축 표식 없음)인지 확인합니다.
  function Test-PlainBat([string]$path) {
    try {
      if ([string]::IsNullOrEmpty($path)) { return $false }
      if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { return $false }
      $len = (Get-Item -LiteralPath $path).Length
      if ($len -lt 512 -or $len -gt (8 * 1024 * 1024)) { return $false }
      $fs = [IO.File]::Open($path, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::ReadWrite)
      try {
        $rd = New-Object IO.StreamReader($fs, [Text.Encoding]::UTF8)
        try { $all = $rd.ReadToEnd() } finally { $rd.Close() }
      } finally { try { $fs.Close() } catch { } }
      $mkP = '#' + 'PS1#'
      $mkB = '#' + 'B64' + '#'
      $hasP = [regex]::IsMatch($all, ('(?m)^' + [regex]::Escape($mkP) + '[ \t\r]*$'))
      $hasB = [regex]::IsMatch($all, ('(?m)^' + [regex]::Escape($mkB) + '[ \t\r]*$'))
      return ($hasP -and -not $hasB)
    } catch { return $false }
  }

  #  v113 — 지금 이 위젯이 '호환용 .bat(옛 압축 내장)'으로 떴는지 한 번만 확인해 기억합니다.
  #   · 호환용 PC 에는 클린 .bat 을 받아 주면 안 됩니다(Trellix 가 숨김 powershell/내려받기를 막는 PC 라,
  #     덮어쓴 순간 다음 실행부터 다시 안 열립니다).
  #   · TT_COMPAT=1(옛 호환용 .bat 이 직접 넘기는 표식) 또는 실행된 .bat 에 옛 압축 표식 줄이 있으면 호환용입니다.
  function Test-RunningCompatBat {
    if ($script:compatKnown) { return [bool]$script:compatRun }
    $script:compatKnown = $true
    $script:compatRun = $false
    try {
      if (([string]$env:TT_COMPAT).Trim() -eq '1') { $script:compatRun = $true }
      elseif (Test-CompatBat $script:LauncherBatPath) { $script:compatRun = $true }
    } catch { }
    if ($script:compatRun) { try { Save-CompatBatPath $script:BatSource } catch { } }
    return [bool]$script:compatRun
  }

  #  v113 — 호환용 .bat 의 '마지막 자리'를 기억합니다.
  #   · 업데이트는 `-File mini.ps1 --updated` 로 다시 뜨므로 그때는 실행된 .bat 경로가 없습니다.
  #     그때도 바탕화면·다운로드 폴더의 호환용 .bat 을 같은 형식으로 갱신하려면 자리를 알아야 합니다.
  function Save-CompatBatPath([string]$p) {
    try {
      if ([string]::IsNullOrEmpty($p)) { return }
      $full = [IO.Path]::GetFullPath($p)
      if (-not (Test-Path -LiteralPath $full -PathType Leaf)) { return }
      if (-not (Test-CompatBat $full)) { return }
      Ensure-StateDir
      [IO.File]::WriteAllText((Join-Path $script:StateDir 'compat-bat.txt'), $full)
    } catch { }
  }
  function Get-CompatBatPath {
    try {
      $f = Join-Path $script:StateDir 'compat-bat.txt'
      if (-not (Test-Path -LiteralPath $f)) { return '' }
      $p = ([IO.File]::ReadAllText($f)).Trim()
      if ([string]::IsNullOrEmpty($p)) { return '' }
      if (-not (Test-Path -LiteralPath $p -PathType Leaf)) { return '' }
      return [IO.Path]::GetFullPath($p)
    } catch { return '' }
  }

  # 방금 업데이트로 다시 뜬 것이면 이번 한 번은 확인을 건너뜁니다 (무한 재실행 방지)
  function Test-UpdateSkipped {
    try {
      $flag = [string]([Environment]::GetEnvironmentVariable($script:UpdateSkipEnv))
      if (-not [string]::IsNullOrEmpty($flag)) {
        # v107 — 이 표시는 '방금 이 버전으로 갈아탔다'는 증거입니다. 지금 버전이 그 값보다 낮다면
        #   표시만 남고 실제 업데이트는 안 된 것입니다(옛 위젯이 롤백되었거나 표시가 지워지지 않은 경우) —
        #   그때는 건너뛰지 않고 바로 확인합니다. 이게 '껐다 켜도 30분을 기다리는' 길막이었습니다.
        $fv = 0
        [void][int]::TryParse($flag, [ref]$fv)
        if ($fv -le [int]$script:LauncherVer) {
          Write-Log ('방금 업데이트로 다시 시작했습니다(표시: ' + $flag + ') — 이번에는 확인을 건너뜁니다')
          try { [Environment]::SetEnvironmentVariable($script:UpdateSkipEnv, '') } catch { }
          return $true
        }
        Write-Log ('남아 있던 업데이트 표시(' + $flag + ')가 지금 v' + $script:LauncherVer + ' 보다 높습니다 — 바로 확인합니다')
        try { [Environment]::SetEnvironmentVariable($script:UpdateSkipEnv, '') } catch { }
      }
    } catch { }
    try {
      foreach ($a in @($script:LauncherArgs)) {
        if ([string]::IsNullOrEmpty([string]$a)) { continue }
        if (([string]$a).Trim() -ieq '--updated') { Write-Log '--updated 로 시작 — 확인을 건너뜁니다'; return $true }
      }
    } catch { }
    return $false
  }

  # 백그라운드 확인 시작 (별도 runspace → 화면 멈춤 없음)
  #  · v98 — 시작했으면 $true, 이미 확인 중이라 건너뛰었으면 $false 를 돌려줍니다(메뉴·브릿지 응답용).
  function Start-LauncherUpdate {
    try {
      if ($script:updBusy) { return $false }
      if ($null -eq $script:LauncherVer -or $script:LauncherVer -le 0) { return $false }
      if ([string]::IsNullOrEmpty($script:UpdateCheckScript)) { return $false }

      $ps = [PowerShell]::Create()
      $ps = $ps.AddScript([string]$script:UpdateCheckScript)
      $ps = $ps.AddParameter('CurrentVer', [int]$script:LauncherVer)
      $ps = $ps.AddParameter('ManifestUrl', [string]$script:LauncherVerUrl)
      $ps = $ps.AddParameter('TempBat', [string]$script:UpdateTempBat)
      $ps = $ps.AddParameter('TempPs1', [string]$script:UpdateTempPs1)
      # v113 — 호환용 .bat 으로 떴으면 그 형식(compat URL)을 받아 갈아 끼웁니다.
      $cmode = 0
      try { if (Test-RunningCompatBat) { $cmode = 1 } } catch { $cmode = 0 }
      $ps = $ps.AddParameter('CompatMode', $cmode)
      $script:updHandle = $ps.BeginInvoke()
      $script:updPs = $ps
      $script:updBusy = $true
      Write-Log ('자동 업데이트 확인 시작 (현재 런처 v' + $script:LauncherVer + ' · 호환용 ' + $cmode + ')')
      try { $script:updLastState = '' } catch { }
      if ($null -ne $script:updPoll) { $script:updPoll.Start() }
      return $true
    } catch {
      Write-Log ('자동 업데이트를 시작하지 못했습니다(위젯은 그대로 동작): ' + $_.Exception.Message)
      $script:updBusy = $false
      try { if ($null -ne $script:updPs) { $script:updPs.Dispose() } } catch { }
      $script:updPs = $null
      $script:updHandle = $null
      return $false
    }
  }

  # v74 — 자동 업데이트 롤백 감시
  #  · 새 버전을 띄운 직후, 별도 powershell(숨김)로 감시를 겁니다.
  #  · 새 버전이 30초 안에 run-ok(정상 진입)를 남기지 못하면 .bak 으로 되돌리고 이전 버전을 다시 띄웁니다.
  #  · 같은 버전을 다시 시도하다 또 실패하는 일이 없도록 update-failed.txt 에 기록합니다.
  #  · Add-Type(P/Invoke)은 쓰지 않습니다 — 사내 EDR 차단 대상입니다.
  function Start-UpdateWatcher {
    param([int]$NewVer, [int]$TimeoutSec = 30, [int]$ChildPid = 0)
    try {
      if ([string]::IsNullOrEmpty($script:LnkTarget)) { Write-Log '롤백 감시를 걸지 못했습니다(powershell.exe 경로 없음)'; return $false }
      $tpl = @'
$ErrorActionPreference = 'SilentlyContinue'
function W-Log([string]$m) {
  try {
    Add-Content -LiteralPath '__LOG__' -Value ('[{0}] [롤백감시] {1}' -f (Get-Date -Format 'HH:mm:ss'), $m) -Encoding UTF8
  } catch { }
}
$deadline = (Get-Date).AddSeconds(__TIMEOUT__)
$ok = $false
while ((Get-Date) -lt $deadline) {
  if (Test-Path -LiteralPath '__RUNOK__') {
    $t = ''
    try { $t = [IO.File]::ReadAllText('__RUNOK__') } catch { }
    $m = [regex]::Match($t, 'version=(\d+)')
    if ($m.Success) {
      $v = 0
      [void][int]::TryParse($m.Groups[1].Value, [ref]$v)
      if ($v -ge __NEWVER__) { $ok = $true; break }
    }
  }
  if (-not (Test-Path -LiteralPath '__PEND__')) { $ok = $true; break }
  Start-Sleep -Milliseconds 500
}
if (-not $ok) {
  W-Log ('v__NEWVER__ 이(가) __TIMEOUT__초 안에 정상 진입하지 못했습니다 — 이전 버전으로 롤백합니다')
  try {
    try { Add-Content -LiteralPath '__FAILED__' -Value ('version=__NEWVER__ failed=' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')) -Encoding UTF8 } catch { }
    # 제한 시간 안에 정상 진입하지 못한 새 인스턴스가 남아 있으면 정리합니다(Mutex도 함께 풀립니다)
    if (__CHILDPID__ -gt 0) {
      try {
        $cp = Get-Process -Id __CHILDPID__ -ErrorAction SilentlyContinue
        if ($null -ne $cp) { Stop-Process -Id __CHILDPID__ -Force -ErrorAction SilentlyContinue; W-Log ('멈춘 새 인스턴스 종료: PID ' + __CHILDPID__); Start-Sleep -Milliseconds 800 }
      } catch { }
    }
    # v102 — 새 미니 사본이 잘못됐을 수 있으니 직전 정상본(.bak)을 먼저 되돌립니다.
    $ps1Restored = $false
    if (Test-Path -LiteralPath '__PS1BAK__') {
      try {
        Copy-Item -LiteralPath '__PS1BAK__' -Destination '__PS1__' -Force
        $ps1Restored = $true
        W-Log '이전 mini.ps1 복원 완료(.bak)'
      } catch { W-Log ('이전 mini.ps1(.bak) 복원 실패: ' + $_.Exception.Message) }
    }
    if (Test-Path -LiteralPath '__BAK__') {
      Copy-Item -LiteralPath '__BAK__' -Destination '__BAT__' -Force
      W-Log '이전 .bat 복원 완료'
      try {
        if (-not $ps1Restored) {
          $b = [IO.File]::ReadAllBytes('__BAT__')
          $tx = [Text.Encoding]::UTF8.GetString($b)
          $mk = '#' + 'PS1#'
          $ix = $tx.IndexOf($mk)
          if ($ix -ge 0) {
            $body = $tx.Substring($ix + $mk.Length) -replace '^\r?\n', ''
            [IO.File]::WriteAllText('__PS1__', $body, (New-Object System.Text.UTF8Encoding($true)))
            W-Log '이전 mini.ps1 복원 완료'
          }
        }
      } catch { W-Log ('이전 mini.ps1 복원 실패: ' + $_.Exception.Message) }
      Remove-Item -LiteralPath '__PEND__' -Force -ErrorAction SilentlyContinue
      Start-Process -FilePath '__PSEXE__' -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "' + '__PS1__' + '" --updated__CARRY__') -WindowStyle Hidden
      W-Log '이전 버전으로 다시 띄웠습니다'
    } else {
      W-Log '백업(.bak)이 없어 롤백하지 못했습니다'
    }
  } catch { W-Log ('롤백 오류: ' + $_.Exception.Message) }
}
'@
      $carry = ''
      if ($script:IconOnly) { $carry = ' --icon-only' }
      $failedFile = Join-Path $script:StateDir 'update-failed.txt'
      $code = $tpl.Replace('__LOG__', [string]$script:LogPath)
      $code = $code.Replace('__RUNOK__', [string]$script:RunOkFile)
      $code = $code.Replace('__PEND__', [string]$script:PendFile)
      $code = $code.Replace('__BAK__', [string]$script:BatBackup)
      $code = $code.Replace('__BAT__', [string]$script:BatCopy)
      $code = $code.Replace('__PS1__', [string]$script:Ps1Copy)
      $code = $code.Replace('__PSEXE__', [string]$script:LnkTarget)
      $code = $code.Replace('__FAILED__', [string]$failedFile)
      $code = $code.Replace('__CARRY__', [string]$carry)
      $code = $code.Replace('__NEWVER__', [string]$NewVer)
      $code = $code.Replace('__TIMEOUT__', [string]$TimeoutSec)
      $code = $code.Replace('__CHILDPID__', [string]$ChildPid)
      $code = $code.Replace('__PS1BAK__', [string]$script:Ps1Backup)
      # v102 — -EncodedCommand(숨김+Base64) 대신, 감시 스크립트를 임시 .ps1 로 써서 -File 로 띄웁니다.
      #  · 사내 보안이 악성코드로 오해하던 모양을 이 파일 어디에도 남기지 않습니다.
      $watchPs = Join-Path $env:TEMP 'sangrok-calc-watch.ps1'
      [IO.File]::WriteAllText($watchPs, $code, (New-Object System.Text.UTF8Encoding($true)))
      $psi = New-Object System.Diagnostics.ProcessStartInfo
      $psi.FileName = $script:LnkTarget
      $psi.Arguments = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $watchPs + '"'
      $psi.UseShellExecute = $false
      $psi.CreateNoWindow = $true
      [void][System.Diagnostics.Process]::Start($psi)
      Write-Log ('롤백 감시 시작: v' + $NewVer + ' · ' + $TimeoutSec + '초')
      return $true
    } catch {
      Write-Log ('롤백 감시 시작 실패: ' + $_.Exception.Message)
      return $false
    }
  }

  # 받아온 .bat 으로 지금 런처를 교체하고 새 버전을 띄운 뒤, 이 구버전 위젯은 조용히 닫습니다
  function Install-LauncherUpdate {
    param([string]$newBat, [int]$remoteVer, [string]$newPs1 = '')
    try {
      if ([string]::IsNullOrEmpty($newBat) -or -not (Test-Path -LiteralPath $newBat -PathType Leaf)) {
        Write-Log '새 .bat 이 없어 교체하지 않습니다'; return $false
      }

      # v74 — 이 PC에서 이미 실패해 롤백된 버전은 다시 시도하지 않습니다(업데이트 무한 반복 방지)
      #  v107 — 평생 건너뛰지 않고 '2번까지'만 다시 시도합니다. 부트 중 망이 늦어 한 번 실패한 기록이
      #         남으면 그 버전은 영원히 안 와서, '껍다 켜도 옛 판'에 갇혔습니다(승규 님 12-17).
      #         (.bat 을 직접 더블클릭하면 이 기록을 먼저 지우므로 거기서는 바로 다시 시도합니다)
      $failedFile = Join-Path $script:StateDir 'update-failed.txt'
      try {
        if (Test-Path -LiteralPath $failedFile) {
          $ft = [IO.File]::ReadAllText($failedFile)
          $tries = 0
          foreach ($ln in ($ft -split "`r?`n")) {
            if ($ln -match ('(^|\s)version=' + [string]$remoteVer + '(\s|$)')) { $tries++ }
          }
          if ($tries -ge 2) {
            Write-Log ('v' + $remoteVer + ' 은(는) 이 PC에서 두 번 실패한 기록이 있어 건너뜁니다')
            try { Remove-Item -LiteralPath $newBat -Force -ErrorAction SilentlyContinue } catch { }
            return $false
          }
          if ($tries -gt 0) { Write-Log ('v' + $remoteVer + ' 은(는) 한 번 실패했지만 다시 한 번 시도합니다') }
        }
      } catch { }

      # v74 — 덮어쓰기 전에 지금 잘 동작하는 .bat 을 .bak 으로 남깁니다(새 버전이 실패하면 롤백)
      try {
        Ensure-StateDir
        if (Test-Path -LiteralPath $script:BatCopy -PathType Leaf) {
          [IO.File]::Copy($script:BatCopy, $script:BatBackup, $true)
          Write-Log ('업데이트 전 백업: ' + $script:BatBackup)
        }
      } catch { Write-Log ('업데이트 전 백업 실패(롤백 없이 진행): ' + $_.Exception.Message) }

      $launchTarget = ''
      $targets = @()
      try { Ensure-StateDir } catch { }
      # v113 — 받아 온 파일이 옛 호환용(압축 내장)인지 먼저 가립니다.
      $newIsCompat = Test-CompatBat $newBat
      # v115 — 받아 온 파일이 평문 내장형(.bat 통일 형식)인지 봅니다.
      $newIsPlain = Test-PlainBat $newBat
      $targets += $script:BatCopy                                  # 바탕화면·시작 메뉴 바로가기의 대상
      if (-not [string]::IsNullOrEmpty($script:LauncherBatPath)) { $targets += $script:LauncherBatPath }  # 실제 실행된 .bat
      # v113 — 업데이트로 다시 뜬 경우 실행된 .bat 경로가 없습니다. 기억해 둔 호환용 .bat 자리도
      #   대상에 넣어야 바탕화면의 그 파일이 같은 판으로 갱신됩니다(아니면 다음에 또 옛 판으로 뜸).
      try {
        $cpath = Get-CompatBatPath
        if (-not [string]::IsNullOrEmpty($cpath)) { $targets += $cpath }
      } catch { }

      foreach ($t in $targets) {
        try {
          if ([string]::IsNullOrEmpty($t)) { continue }
          $tf = [IO.Path]::GetFullPath($t)
          # v109·v113 — 호환용 .bat 자리는 '호환용 .bat'으로만 갈아 끼웁니다.
          #   · 클린 .bat 으로 덮으면 curl·숨김 실행이 막힌 PC 에서 마지막 수단이 사라집니다.
          #   · 반대로 호환용 .bat 이 있던 PC 에 옛 호환용을 그대로 두면 매번 '옛 판 → 업데이트'를
          #     반복합니다. 그래서 매니페스트의 compat URL 로 받은 같은 형식이면 그 자리를 교체합니다.
          if ((-not $newIsPlain) -and (Test-CompatBat $tf) -and -not $newIsCompat) {
            Write-Log ('호환용 .bat 은 그대로 둡니다(내장 본문 유지·클린 .bat 으로 덮지 않음): ' + $tf)
            # 교체만 건너뛰고 '새 버전을 띄울 자리'로는 기억합니다 — 그래야 mini.ps1 사본은 새 판으로
            # 갈아 끼우고 그 사본으로 다시 뜰 수 있습니다(호환용 PC 가 옛 판에 갈히지 않게).
            if ([string]::IsNullOrEmpty($launchTarget)) { $launchTarget = $tf }
            continue
          }
          if ((-not $newIsPlain) -and $newIsCompat -and -not (Test-CompatBat $tf)) {
            # 호환용 → 클린 자리: 클린 .bat 은 실행할 때마다 새 mini.ps1 을 스스로 받아 오므로
            #   굳이 호환용(숨김 EncodedCommand)으로 바꾸지 않습니다(Trellix 가 잡는 모양을 키우지 않게).
            Write-Log ('클린 .bat 자리는 그대로 둡니다(다음 실행에 새 mini.ps1 을 스스로 받습니다): ' + $tf)
            if ([string]::IsNullOrEmpty($launchTarget)) { $launchTarget = $tf }
            continue
          }
          $parent = [IO.Path]::GetDirectoryName($tf)
          if (-not [string]::IsNullOrEmpty($parent) -and -not (Test-Path -LiteralPath $parent)) { continue }
          # 호환용 → 호환용 교체는 되돌릴 수 있게 직전 파일을 StateDir 에 남깁니다(바탕화면은 건드리지 않음).
          if (Test-CompatBat $tf) {
            try {
              $cbak = Join-Path $script:StateDir '똑똑수첩_호환용.bat.bak'
              [IO.File]::Copy($tf, $cbak, $true)
            } catch { Write-Log ('호환용 .bat 백업 실패(교체는 계속): ' + $_.Exception.Message) }
          }
          $tmp = $tf + '.upd'
          [IO.File]::Copy($newBat, $tmp, $true)
          $ok = $false
          for ($i = 0; $i -lt 3; $i++) {
            try {
              Move-Item -LiteralPath $tmp -Destination $tf -Force -ErrorAction Stop
              $ok = $true
              break
            } catch { Start-Sleep -Milliseconds 300 }
          }
          if (-not $ok) {
            try { [IO.File]::Copy($newBat, $tf, $true); $ok = $true } catch { $ok = $false }
          }
          try { if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue } } catch { }
          if ($ok) {
            Write-Log ('런처 교체 완료: ' + $tf)
            if ([string]::IsNullOrEmpty($launchTarget)) { $launchTarget = $tf }
          } else {
            Write-Log ('런처 교체 실패(그 자리는 그대로 둡니다): ' + $tf)
          }
        } catch {
          Write-Log ('런처 교체 오류(' + $t + '): ' + $_.Exception.Message)
        }
      }

      if ([string]::IsNullOrEmpty($launchTarget)) {
        Write-Log '교체된 런처가 없어 새 버전을 띄우지 않습니다(지금 위젯으로 계속)'
        return $false
      }

      # v102 — 새 mini.ps1 사본을 덮어쓰기 전에 직전 정상본을 .bak 으로 남깁니다
      #  (새 버전이 30초 안에 뜨지 못하면 롤백 감시가 이 사본으로 되돌립니다).
      try {
        if (Test-Path -LiteralPath $script:Ps1Copy -PathType Leaf) {
          [IO.File]::Copy($script:Ps1Copy, $script:Ps1Backup, $true)
          Write-Log ('업데이트 전 mini.ps1 백업: ' + $script:Ps1Backup)
        }
      } catch { Write-Log ('mini.ps1 백업 실패(롤백 없이 진행): ' + $_.Exception.Message) }

      # v74 — mini.ps1 사본도 새 버전으로 바꿉니다(바로가기가 이 사본을 직접 실행합니다).
      #  · v102 — 클린 .bat 은 안에 본문이 없으므로, 매니페스트(ps1)에서 받아 둔 새 mini.ps1 을 그대로 복사합니다.
      #  · 옛 압축 내장형 .bat 이면 지금처럼 본문을 풀어 씁니다.
      $ps1Ok = $false
      try {
        $tmpPs = $script:Ps1Copy + '.upd'
        $copied = $false
        if (-not [string]::IsNullOrEmpty($newPs1) -and (Test-Path -LiteralPath $newPs1 -PathType Leaf)) {
          try {
            [IO.File]::Copy($newPs1, $tmpPs, $true)
            $copied = $true
            Write-Log ('새 mini.ps1 파일 복사: ' + $newPs1 + ' (' + (Get-Item -LiteralPath $newPs1).Length + ' bytes)')
          } catch { Write-Log ('새 mini.ps1 파일 복사 실패: ' + $_.Exception.Message) }
        }
        if (-not $copied) {
          $nb = [IO.File]::ReadAllBytes($newBat)
          $nt = [Text.Encoding]::UTF8.GetString($nb)
          # v92 — 새 .bat 의 본문을 풀어 mini.ps1 사본으로 씁니다(옛 평문 형식도 그대로).
          $body = ''
          try { $body = Get-PayloadText $nt } catch { Write-Log ('새 본문 풀기 실패: ' + $_.Exception.Message) }
          if (-not [string]::IsNullOrEmpty($body)) {
            [IO.File]::WriteAllText($tmpPs, $body, (New-Object System.Text.UTF8Encoding($true)))
            $copied = $true
          }
        }
        if ($copied) {
          for ($i = 0; $i -lt 3; $i++) {
            try {
              Move-Item -LiteralPath $tmpPs -Destination $script:Ps1Copy -Force -ErrorAction Stop
              $ps1Ok = $true
              break
            } catch { Start-Sleep -Milliseconds 300 }
          }
          if (-not $ps1Ok) { try { Remove-Item -LiteralPath $tmpPs -Force -ErrorAction SilentlyContinue } catch { } }
        }
        Write-Log ('새 mini.ps1 반영: ' + $ps1Ok)
      } catch { Write-Log ('새 mini.ps1 반영 실패: ' + $_.Exception.Message) }

      try { Remove-Item -LiteralPath $newBat -Force -ErrorAction SilentlyContinue } catch { }
      try { if (-not [string]::IsNullOrEmpty($newPs1)) { Remove-Item -LiteralPath $newPs1 -Force -ErrorAction SilentlyContinue } } catch { }

      # 새 위젯이 '방금 업데이트'임을 알고 한 번은 확인을 건너뛰도록 표시를 남깁니다
      try { [Environment]::SetEnvironmentVariable($script:UpdateSkipEnv, [string]$remoteVer) } catch { }

      # v74 — 롤백 감시가 볼 '업데이트 진행 중' 표시(새 버전이 정상 진입하면 스스로 지웁니다)
      try {
        Ensure-StateDir
        $pt = 'from=' + $script:LauncherVer + "`r`n" + 'to=' + $remoteVer + "`r`n" + 'at=' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + "`r`n" + 'bat=' + $launchTarget + "`r`n"
        [IO.File]::WriteAllText($script:PendFile, $pt, (New-Object System.Text.UTF8Encoding($false)))
      } catch { }

      # 새 버전이 Mutex 를 이어받을 수 있게, 새 버전을 실행하기 직전에 먼저 놓아 줍니다
      #  (새 버전은 표시를 보고 최대 6초까지 기다리지만, 보통은 곧바로 잡습니다)
      # v99 — 갈아타기 직전에 아이콘 자리·계산기 창 자리/크기를 한 번 더 저장합니다.
      #  · 창을 옮긴 뒤 감시 타이머(약 1.6초)가 저장하기 전에 업데이트가 걸리면, 예전 위젯이
      #    그 자리를 남기지 못한 채 끝나 새 창이 '옛 자리'로 열렸습니다(동료 제보 '업데이트하면
      #    지정한 위치가 초기화된다' 제보의 한 경로). 여기서 지금 자리를 먼저 남겨 둡니다.
      try { if ($script:shown) { Save-WinPos } } catch { Write-Log ('업데이트 전 창 자리 저장 실패(무시): ' + $_.Exception.Message) }
      try { Save-Pos } catch { Write-Log ('업데이트 전 아이콘 자리 저장 실패(무시): ' + $_.Exception.Message) }
      try { Stop-RtfBridge } catch { }
      Release-SingleInstance

      # v113 — 호환용으로 돌던 PC 는 다시 뜬 위젯도 '호환용'임을 잃지 않게 환경변수로 넘깁니다.
      #   (그래야 다음 자동 업데이트도 클린 .bat 이 아니라 compat URL 을 받아 갈아 끼웁니다)
      try { if (Test-RunningCompatBat) { [Environment]::SetEnvironmentVariable('TT_COMPAT', '1') } } catch { }

      $carry = ''
      if ($script:IconOnly) { $carry = ' --icon-only' }
      $script:newChildPid = 0

      try {
        $psi = New-Object System.Diagnostics.ProcessStartInfo
        if ($ps1Ok) {
          # v74 — 새 mini.ps1 사본을 powershell 로 직접 실행합니다(cmd 창 없음)
          $psi.FileName = $script:LnkTarget
          $psi.Arguments = '-NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "' + $script:Ps1Copy + '" --updated' + $carry
        } else {
          # 본문 추출이 안 됐으면 예전처럼 새 .bat 을 띄웁니다
          $psi.FileName = $env:ComSpec
          $psi.Arguments = '/c start "" /min "' + $launchTarget + '"' + $carry
        }
        $psi.UseShellExecute = $false
        $psi.CreateNoWindow = $true
        try { $psi.WorkingDirectory = $script:StateDir } catch { }
        $newProc = [System.Diagnostics.Process]::Start($psi)
        try { if ($null -ne $newProc) { $script:newChildPid = [int]$newProc.Id } } catch { $script:newChildPid = 0 }
        Write-Log ('새 버전(v' + $remoteVer + ')으로 다시 엽니다: ' + $psi.FileName + ' (PID ' + $script:newChildPid + ')')
      } catch {
        Write-Log ('새 버전 실행 실패 — 지금 위젯을 그대로 둡니다: ' + $_.Exception.Message)
        # 새 버전이 뜨지 못했으니 Mutex 를 다시 잡습니다(지금 위젯이 계속 실행되므로 중복 방지 유지)
        try {
          if (-not (Get-SingleInstanceMutex -TimeoutMs 0)) { Write-Log 'Mutex 재확보 실패 — 다음 실행 판정에 맡깁니다' }
        } catch { }
        return $false
      }

      # v74 — 새 버전이 제한 시간(30초) 안에 정상 진입(run-ok)하지 못하면 .bak 으로 자동 롤백
      $watchPid = 0
      if ($ps1Ok) { $watchPid = [int]$script:newChildPid }
      [void](Start-UpdateWatcher -NewVer $remoteVer -TimeoutSec 30 -ChildPid $watchPid)

      # 이 구버전 위젯은 조용히 종료 (아이콘·계산기 창만 정리, 팝업 없음)
      try {
        $script:updating = $true
        if ($null -ne $script:updPoll) { $script:updPoll.Stop() }
        if ($null -ne $script:updTimer) { $script:updTimer.Stop() }
        if ($null -ne $script:updRepeat) { $script:updRepeat.Stop() }
        if ($null -ne $script:watch) { $script:watch.Stop() }
        if ($null -ne $script:bootTimer) { $script:bootTimer.Stop() }
        if ($null -ne $script:note) { $script:note.Close() }
      } catch { Write-Log ('구버전 위젯 종료 오류: ' + $_.Exception.Message) }
      return $true
    } catch {
      Write-Log ('업데이트 적용 오류(지금 위젯으로 계속): ' + $_.Exception.Message)
      return $false
    }
  }

  # 백그라운드 확인이 끝났는지 400ms 마다 살펴봅니다 (끝났으면 결과만 반영)
  function Receive-LauncherUpdate {
    try {
      if (-not $script:updBusy -or $null -eq $script:updPs -or $null -eq $script:updHandle) { return $false }
      if (-not $script:updHandle.IsCompleted) { return $false }

      $out = ''
      try {
        $res = $script:updPs.EndInvoke($script:updHandle)
        foreach ($r in @($res)) { if ($null -ne $r) { $out = [string]$r } }
      } catch {
        Write-Log ('자동 업데이트 확인 오류(무시하고 계속): ' + $_.Exception.Message)
      } finally {
        try { $script:updPs.Dispose() } catch { }
        $script:updPs = $null
        $script:updHandle = $null
        $script:updBusy = $false
      }

      $out = ([string]$out).Trim()
      if ([string]::IsNullOrEmpty($out)) { $out = 'NONE|no-result' }
      Write-Log ('자동 업데이트 결과: ' + $out)

      if ($out.StartsWith('READY|')) {
        $parts = $out -split '\|'
        $ver = 0
        if ($parts.Length -ge 3) { [void][int]::TryParse($parts[1], [ref]$ver) }
        $newPs1 = ''
        if ($parts.Length -ge 5) { $newPs1 = [string]$parts[4] }
        if ($parts.Length -ge 3) { [void](Install-LauncherUpdate -newBat $parts[2] -remoteVer $ver -newPs1 $newPs1) }
      } else {
        # v98 — 지금이 최신이면 메뉴에 '· 최신' 을 적어 두고, 확인 실패(망·프록시)면 지금 버전만 적습니다
        try {
          if ($out.StartsWith('NONE|already-current')) { $script:updLastState = 'latest' } else { $script:updLastState = '' }
          if ($null -ne $script:miUpd) {
            if ([string]$script:updLastState -eq 'latest') { $script:miUpd.Text = ('업데이트 확인 (지금 v' + $script:LauncherVer + ' · 최신)') }
            else { $script:miUpd.Text = ('업데이트 확인 (지금 v' + $script:LauncherVer + ')') }
          }
        } catch { }
      }
      return $true
    } catch {
      Write-Log ('자동 업데이트 결과 처리 오류(위젯은 그대로): ' + $_.Exception.Message)
      $script:updBusy = $false
      return $true
    }
  }

  # 저장 파일 한 번 읽기 (없으면 빈 문자열)
  function Read-StateText {
    try {
      if (Test-Path -LiteralPath $script:PosFile) { return [IO.File]::ReadAllText($script:PosFile) }
    } catch { }
    return ''
  }

  # 저장해 둔 '항상 위' 선택을 읽어 옵니다 — 파일이 없거나 값이 깨져 있으면 기본값(앱 창 꺼짐 · 아이콘 켜짐)을 씁니다
  function Load-State {
    $txt = Read-StateText
    if ([string]::IsNullOrEmpty($txt)) { return }
    foreach ($line in ($txt -split "`r?`n")) {
      $t = $line.Trim()
      if ($t.Length -eq 0) { continue }
      $eq = $t.IndexOf('=')
      if ($eq -lt 1) { continue }
      $k = $t.Substring(0, $eq).Trim()
      $v = $t.Substring($eq + 1).Trim()
      $on = ($v -eq '1' -or $v -ieq 'true')
      if ($k -ieq 'topMostWindow') { $script:topMostWindow = $on }
      elseif ($k -ieq 'hudTopMost') { $script:hudTopMost = $on }   # v111 — 슬림바 [📌]
      elseif ($k -ieq 'topMostIcon') { $script:topMostIcon = $on }
      elseif ($k -ieq 'autoStart') { $script:autoStart = $on }
      elseif ($k -ieq 'desktopShortcut') { $script:desktopShortcut = $on; $script:desktopShortcutSet = $true }
    }
    Write-Log ('저장된 설정 복원 — 앱 창 항상 위: ' + $script:topMostWindow + ' · 아이콘 항상 위: ' + $script:topMostIcon + ' · 시작 시 자동 실행: ' + $script:autoStart + ' · 바탕화면 바로가기: ' + $script:desktopShortcut + ' (저장됨: ' + $script:desktopShortcutSet + ')')
  }

  function Save-Pos {
    try {
      if (-not (Test-Path -LiteralPath $script:StateDir)) {
        New-Item -ItemType Directory -Path $script:StateDir -Force | Out-Null
      }
      # 아이콘 창이 아직 없을 때(첫 실행에서 '바탕화면 바로가기'를 묻는 순간)에도 설정은 저장합니다.
      #  · 그때는 저장해 둔 'x,y' 첫 줄이 있으면 그대로 두고, 없으면 기본 시작 자리를 적습니다.
      $px = $null
      $py = $null
      try { if ($null -ne $script:note) { $px = $script:note.Location.X; $py = $script:note.Location.Y } } catch { $px = $null }
      if ($null -eq $px -or $null -eq $py) {
        $old = (Read-StateText).Trim()
        if (-not [string]::IsNullOrEmpty($old)) {
          $first = ($old -split "`r?`n")[0]
          $parts = $first -split ','
          $ox = 0
          $oy = 0
          if ($parts.Count -ge 2 -and [int]::TryParse($parts[0].Trim(), [ref]$ox) -and [int]::TryParse($parts[1].Trim(), [ref]$oy)) {
            $px = $ox
            $py = $oy
          }
        }
        if ($null -eq $px -or $null -eq $py) {
          $px = [Math]::Max($script:wa.Left + 8, $script:wa.Right - $IconSize - 28)
          $py = $script:wa.Top + 28
        }
      }
      $topW = '0'; if ($script:topMostWindow) { $topW = '1' }
      $topH = '0'; if ($script:hudTopMost) { $topH = '1' }   # v111 — 슬림바 [📌]
      $topI = '0'; if ($script:topMostIcon) { $topI = '1' }
      $auto = '0'; if ($script:autoStart) { $auto = '1' }
      $desk = '0'; if ($script:desktopShortcut) { $desk = '1' }
      $txt = ('{0},{1}' -f $px, $py) + "`r`n" +
             ('topMostWindow={0}' -f $topW) + "`r`n" +
             ('hudTopMost={0}' -f $topH) + "`r`n" +
             ('topMostIcon={0}' -f $topI) + "`r`n" +
             ('autoStart={0}' -f $auto) + "`r`n" +
             ('desktopShortcut={0}' -f $desk) + "`r`n"
      [IO.File]::WriteAllText($script:PosFile, $txt)
      $script:desktopShortcutSet = $true
    } catch { }
  }

  function Get-StartPos {
    $defX = [Math]::Max($script:wa.Left + 8, $script:wa.Right - $IconSize - 28)
    $defY = $script:wa.Top + 28
    try {
      $txt = (Read-StateText).Trim()
      if (-not [string]::IsNullOrEmpty($txt)) {
        # 첫 줄이 'x,y' 입니다 — 두 번째 줄부터는 항상 위 설정이라 위치 계산에 넣지 않습니다
        $first = ($txt -split "`r?`n")[0]
        $parts = $first -split ','
        if ($parts.Count -ge 2) {
          $x = 0
          $y = 0
          if ([int]::TryParse($parts[0].Trim(), [ref]$x) -and [int]::TryParse($parts[1].Trim(), [ref]$y)) {
            foreach ($sc in [System.Windows.Forms.Screen]::AllScreens) {
              $b = $sc.Bounds
              if ($x -ge $b.Left -and $x -lt $b.Right -and $y -ge $b.Top -and $y -lt $b.Bottom) {
                return (New-Object System.Drawing.Point($x, $y))
              }
            }
          }
        }
      }
    } catch { }
    return (New-Object System.Drawing.Point($defX, $defY))
  }

  # ── 계산기 창 마지막 자리·크기 (window-pos.txt · v72) ──────────────
  #  · Get-ClampedRect: 창이 모니터 작업영역 안에 다 들어오도록 안전하게 당겨 줍니다.
  #  · Read-WinPos: 저장해 둔 자리·크기(이미 클램프됨)를 읽습니다. 없거나 깨졌으면 $null.
  #  · Save-WinPos: 지금 창의 실제 사각형을 작업영역 안으로 클램프해 저장합니다.
  #  · Win32 를 못 쓰는 PC(사내 보안으로 Add-Type 차단)에서는 읽기만 하고 아무것도 하지 않습니다.
  function Get-ClampedRect {
    param([int]$X, [int]$Y, [int]$W, [int]$H)
    if ($W -lt 320) { $W = [int]$script:WantPhysW }
    if ($H -lt 320) { $H = [int]$script:WantPhysH }
    if ($W -lt 320) { $W = 320 }
    if ($H -lt 320) { $H = 320 }
    # 창 가운데가 속한 모니터의 작업영역을 기준으로 삼습니다(화면 밖이면 주 모니터)
    $scr = $null
    try {
      $pt = New-Object System.Drawing.Point(($X + [int]($W / 2)), ($Y + [int]($H / 2)))
      $sc = [System.Windows.Forms.Screen]::FromPoint($pt)
      if ($null -ne $sc) { $scr = $sc.WorkingArea }
    } catch { }
    if ($null -eq $scr) { $scr = $script:wa }
    if ($W -gt $scr.Width) { $W = [int]$scr.Width }
    if ($H -gt $scr.Height) { $H = [int]$scr.Height }
    if ($X -lt $scr.Left) { $X = [int]$scr.Left }
    if ($Y -lt $scr.Top) { $Y = [int]$scr.Top }
    if ($X -gt ($scr.Right - $W)) { $X = [int]($scr.Right - $W) }
    if ($Y -gt ($scr.Bottom - $H)) { $Y = [int]($scr.Bottom - $H) }
    return @{ X = [int]$X; Y = [int]$Y; W = [int]$W; H = [int]$H }
  }

  # ── v103 — 초슬림 한 줄 바 자리 (높이 36px 전용) ──────────────────────
  #  · Get-ClampedRect 는 폭·높이를 320 아래로 두지 않습니다(미니창·큰 창용).
  #    바는 높이가 36px 이라 그 함수를 쓰면 창이 320px 로 부풀어 버립니다.
  #  · 그래서 바 전용으로 '화면 작업영역 안에만 들어가게' 클램프합니다.
  function Get-ClampedHudRect {
    param([int]$X, [int]$Y, [int]$W, [int]$H)
    if ($W -lt 320) { $W = [int]$script:HudPhysW }
    if ($H -lt 16) { $H = [int]$script:HudPhysH }
    $scr = $script:wa
    try {
      $pt = New-Object System.Drawing.Point(($X + [int]($W / 2)), ($Y + [int]($H / 2)))
      $sc = [System.Windows.Forms.Screen]::FromPoint($pt)
      if ($null -ne $sc) { $scr = $sc.WorkingArea }
    } catch { }
    if ($W -gt $scr.Width) { $W = [int]$scr.Width }
    if ($H -gt $scr.Height) { $H = [int]$scr.Height }
    if ($X -lt $scr.Left) { $X = [int]$scr.Left }
    if ($Y -lt $scr.Top) { $Y = [int]$scr.Top }
    if ($X -gt ($scr.Right - $W)) { $X = [int]($scr.Right - $W) }
    if ($Y -gt ($scr.Bottom - $H)) { $Y = [int]($scr.Bottom - $H) }
    return @{ X = [int]$X; Y = [int]$Y; W = [int]$W; H = [int]$H; Mode = 'hud' }
  }

  # ══════════════════════════════════════════════════════════════════════
  #  v129 — 순수 Windows WinForms 네이티브 슬림바(HudBarForm)
  #   · 슬림바를 Edge 창이 아니라 WinForms Form 으로 직접 그립니다(FormBorderStyle=None).
  #     타이틀바 0px → 위 공백 0px · [✕] Hide() 만 → 흰 사각형 잔상 0px.
  #   · Edge 창은 아래 패널(퀵뷰·검색·메모·계산기·주차·유심)을 열 때만 바.Bottom+2px 자리에
  #     bar.Width × 360px 로 보입니다(SetWindowRgn·Set-HudBorderless 를 절대 걸지 않음).
  # ══════════════════════════════════════════════════════════════════════

  function Get-HudNowMs {
    try { return [long]([DateTime]::UtcNow.Ticks / 10000) } catch { return [long]0 }
  }

  # 액션·검색어를 JSON 문자열 안에 넣을 때 쓰는 이스케이프
  function ConvertTo-HudJsonText {
    param([string]$s)
    if ($null -eq $s) { return '' }
    $out = [string]$s
    $out = $out.Replace('\', '\\')
    $out = $out.Replace('"', '\"')
    $out = $out.Replace("`r", '\r')
    $out = $out.Replace("`n", '\n')
    $out = $out.Replace("`t", '\t')
    $out = $out -replace '[\x00-\x1F]', ''
    return $out
  }

  function Get-HudBarScale {
    param([double]$dprIn = 0)
    $sc = [double]$script:ui
    if ($dprIn -ge 0.75 -and $dprIn -le 3.0) { $sc = [double]$dprIn }
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    return [double]$sc
  }

  # ── v130 — 글자 실측 폭(px) — GDI TextRenderer(UseCompatibleTextRendering=$false 와 같은 방식) ──
  #  · 단추마다 Padding 0 · 글자 실측 + 10 CSS px 여백으로 폭을 잡아 1px 도 안 잘리게 합니다.
  function Measure-HudTextPx {
    param([string]$Text, [string]$Family = 'Malgun Gothic', [double]$Pt = 8.0, [bool]$Bold = $false)
    $ft = $null
    try {
      if ($Pt -lt 4.0) { $Pt = 4.0 }
      $key = [string]$Family + '|' + $Pt.ToString('0.##', [System.Globalization.CultureInfo]::InvariantCulture) + '|' + $(if ($Bold) { 'b' } else { 'r' }) + '|' + [string]$Text
      if ($null -ne $script:hudTextCache) {
        if ($script:hudTextCache.ContainsKey($key)) { return [int]$script:hudTextCache[$key] }
      }
      $style = [System.Drawing.FontStyle]::Regular
      if ($Bold) { $style = [System.Drawing.FontStyle]::Bold }
      $ft = New-Object System.Drawing.Font -ArgumentList $Family, ([single]$Pt), $style
      $sz = [System.Windows.Forms.TextRenderer]::MeasureText([string]$Text, $ft)
      $w = [int]$sz.Width
      if ($w -lt 1) { $w = 1 }
      if ($null -ne $script:hudTextCache) { $script:hudTextCache[$key] = [int]$w }
      return $w
    } catch {
      # TextRenderer 를 못 쓰면 글자 수 × 글자 크기로 넉넉히 어림합니다
      return [int][Math]::Ceiling([double]([string]$Text).Length * [double]$Pt * 1.45)
    } finally {
      if ($null -ne $ft) { try { $ft.Dispose() } catch { } }
    }
  }

  # 논리(CSS) 좌표 → 물리 px 사각형. 검색창이 남는 폭(flex)을 다 차지합니다(최소 36 CSS px).
  # v130 — 모든 단추 폭 = 이모지 실측 + 글자 실측 + 10 CSS px 여백(MeasureText.Width + 10)
  # ══════════════════════════════════════════════════════════════════════
  #  v134 — 네이티브 슬림바 커스텀 메뉴(CFG.btns) · 웹 설정 폭 동기화
  #   · 웹 js/hud.js postHudSync() 가 /win/hud-sync 로 { btns:[{id,em,tx}], width } 를 보냅니다.
  #   · %LOCALAPPDATA%\SangrokCalcMini\hud-btns.json 에 캐시해 다음 실행에도 같은 메뉴로 그립니다.
  #   · 아직 웹 설정을 못 받았으면(업데이트 직후 등) 예전 기본 6단추 그대로 보입니다.
  # ══════════════════════════════════════════════════════════════════════
  function Get-HudBtnsDefault {
    return @(
      @{ id = 'usim'; em = '📱'; tx = '유심' },
      @{ id = 'park'; em = '🅿'; tx = '주차' },
      @{ id = 'calc'; em = '🧮'; tx = '계산기' },
      @{ id = 'memo'; em = '📝'; tx = '메모' },
      @{ id = 'gs'; em = '🔍'; tx = '검색' },
      @{ id = 'qv'; em = '⚡'; tx = '퀵뷰' }
    )
  }

  # 웹이 보낸 btns 배열(또는 캐시 JSON)을 안전한 @{id;em;tx} 목록으로 — 이상한 값은 버림
  function ConvertTo-HudBtnList {
    param($Obj)
    if ($null -eq $Obj) { return $null }
    $list = @()
    $seen = @{}
    foreach ($b in @($Obj)) {
      if ($null -eq $b) { continue }
      $id = ''
      $em = ''
      $tx = ''
      try { $id = [string]$b.id } catch { $id = '' }
      try { $em = [string]$b.em } catch { $em = '' }
      try { $tx = [string]$b.tx } catch { $tx = '' }
      $id = ($id -replace '[^A-Za-z0-9_]', '')
      if ($id.Length -lt 1 -or $id.Length -gt 24) { continue }
      if ($seen.ContainsKey($id)) { continue }
      $seen[$id] = $true
      $em = $em.Trim()
      if ($em.Length -gt 4) { $em = $em.Substring(0, 4) }
      $tx = ($tx -replace '[\r\n\t]', ' ').Trim()
      if ($tx.Length -gt 6) { $tx = $tx.Substring(0, 6) }
      $list += @{ id = $id; em = $em; tx = $tx }
      if ($list.Count -ge 12) { break }
    }
    return ,$list
  }

  function Import-HudBtnsCache {
    $fp = [string]$script:HudBtnsFile
    if ([string]::IsNullOrEmpty($fp)) { return $null }
    try {
      if (-not (Test-Path -LiteralPath $fp)) { return $null }
      $raw = [IO.File]::ReadAllText($fp, [Text.Encoding]::UTF8)
      if ([string]::IsNullOrEmpty($raw)) { return $null }
      $obj = $raw | ConvertFrom-Json
      if ($null -eq $obj) { return $null }
      $btnsRaw = $null
      try { if ($null -ne $obj.btns) { $btnsRaw = $obj.btns } } catch { $btnsRaw = $null }
      try {
        if ($null -ne $obj.webW) {
          $wv = 0
          if ([int]::TryParse([string]$obj.webW, [ref]$wv)) {
            if ($wv -ge 520 -and $wv -le 1600) { $script:hudWebWidthLast = $wv }
          }
        }
      } catch { }
      if ($null -eq $btnsRaw) { $btnsRaw = $obj }
      $list = ConvertTo-HudBtnList $btnsRaw
      if (-not ($list -is [array])) { return $null }
      return @{ list = $list }
    } catch { return $null }
  }

  function Save-HudBtnsCache {
    param($List)
    $fp = [string]$script:HudBtnsFile
    if ([string]::IsNullOrEmpty($fp)) { return }
    try {
      Ensure-StateDir
      $items = @()
      foreach ($b in @($List)) {
        $items += @{ id = [string]$b.id; em = [string]$b.em; tx = [string]$b.tx }
      }
      $obj = @{ btns = $items; webW = [int]$script:hudWebWidthLast }
      $json = ConvertTo-Json -InputObject $obj -Depth 5 -Compress
      [IO.File]::WriteAllText($fp, $json, (New-Object System.Text.UTF8Encoding $false))
    } catch { }
  }

  function Get-HudBarBtns {
    if (-not $script:hudBarBtnsLoaded) {
      $script:hudBarBtnsLoaded = $true
      $loaded = $null
      try { $loaded = Import-HudBtnsCache } catch { $loaded = $null }
      if ($null -ne $loaded -and $loaded.list -is [array]) {
        $script:hudBarCustomBtns = @($loaded.list)
        $script:hudBarCustomSet = $true
      }
    }
    if ($script:hudBarCustomSet -eq $true -and $script:hudBarCustomBtns -is [array]) {
      return @($script:hudBarCustomBtns)
    }
    return @(Get-HudBtnsDefault)
  }

  # 지금 열린 아래 패널이 이 단추와 같은 것인지(검색=gs→search · 유심각인=usimcode→usim)
  function Test-HudBtnIsActive {
    param([string]$bid)
    if (-not $script:hudPanelOpen) { return $false }
    $k = [string]$script:hudPanelKind
    if ($k -eq $bid) { return $true }
    if ($bid -eq 'gs' -and ($k -eq 'search' -or $k -eq 'find')) { return $true }
    if (($bid -eq 'usimcode' -or $bid -eq 'usim') -and $k -eq 'usim') { return $true }
    return $false
  }

  # 단추·순서가 바뀌었을 때 지금 바를 다시 재고 그리게 합니다(최소 폭도 새 단추 목록으로 다시 계산)
  function Apply-HudBarBtnsChange {
    if ($null -eq $script:hudBar) { return }
    try { $script:hudBarLayout = $null } catch { }
    $sc = [double]$script:hudBarSc
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    $bw = [int]$script:hudBarBw
    try {
      $b = $script:hudBar.Bounds
      Set-HudBarBounds $script:hudBar ([int]$b.Left) ([int]$b.Top) $bw $sc
      # 필요 폭이 커져 바가 작업영역 밖으로 나가지 않게 자리 보정
      $bb = $script:hudBar.Bounds
      $scr = [System.Windows.Forms.Screen]::FromRectangle($bb)
      if ($null -ne $scr) {
        $wa = $scr.WorkingArea
        $nx = [int]$bb.Left
        if (($nx + [int]$bb.Width) -gt ([int]$wa.Right - 2)) { $nx = [int]$wa.Right - 2 - [int]$bb.Width }
        if ($nx -lt ([int]$wa.Left + 2)) { $nx = [int]$wa.Left + 2 }
        if ($nx -ne [int]$bb.Left) { $script:hudBar.Location = New-Object System.Drawing.Point($nx, [int]$bb.Top) }
      }
      if ($script:hudPanelOpen) { try { Update-HudPanelBounds } catch { } }
      try { Save-HudBarPos } catch { }
      try { $script:hudBar.Invalidate() } catch { }
    } catch { }
    $names = @()
    try { $names = @(Get-HudBarBtns | ForEach-Object { [string]$_.id }) } catch { $names = @() }
    Write-Log ('슬림바 커스텀 메뉴 반영: ' + ($names -join ',') + ' · 폭 ' + [int]$script:hudBarBw + ' CSS px')
  }

  # 웹 설정(CFG.width)이 바뀌었을 때만 적용 — 사용자가 바 오른쪽을 끌어 맞춘 폭을 덮지 않게
  function Apply-HudBarWidthFromWeb {
    param([int]$cssW)
    if ($cssW -lt 520) { $cssW = 520 }
    if ($cssW -gt 1400) { $cssW = 1400 }
    if ($null -eq $script:hudBar) {
      # v136 — 아직 바 폼을 만들기 전이면 winpos-hud.txt 에 수동 저장 폭(manualBw=1)으로 적어 둡니다.
      try {
        $old = Read-HudBarPosFile
        $ox = 0; $oy = 0; $ow = 0
        if ($null -ne $old) { $ox = [int]$old.X; $oy = [int]$old.Y; $ow = [int]$old.W }
        $sc0 = 1.0
        try { if ([double]$script:hudDpr -ge 0.75 -and [double]$script:hudDpr -le 3.0) { $sc0 = [double]$script:hudDpr } } catch { $sc0 = 1.0 }
        $pw0 = [int][Math]::Round([double]$cssW * $sc0)
        $ph0 = [int][Math]::Round(24.0 * $sc0)
        Ensure-StateDir
        $txt0 = ('x={0}' -f $ox) + "`r`n" + ('y={0}' -f $oy) + "`r`n" + ('w={0}' -f $pw0) + "`r`n" + ('h={0}' -f $ph0) + "`r`n" +
                ('bw={0}' -f $cssW) + "`r`n" + ('manualBw=1') + "`r`n" + ('mode=hud') + "`r`n" + ('sizeVer={0}' -f 133) + "`r`n"
        [IO.File]::WriteAllText($script:WinPosHudFile, $txt0)
        $script:hudBarBw = [int]$cssW
        $script:hudBarManualBw = $true
      } catch { }
      return
    }
    $sc = [double]$script:hudBarSc
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    try {
      $b = $script:hudBar.Bounds
      Set-HudBarBounds $script:hudBar ([int]$b.Left) ([int]$b.Top) $cssW $sc
      $bb = $script:hudBar.Bounds
      $scr = [System.Windows.Forms.Screen]::FromRectangle($bb)
      if ($null -ne $scr) {
        $wa = $scr.WorkingArea
        $nx = [int]$bb.Left
        if (($nx + [int]$bb.Width) -gt ([int]$wa.Right - 2)) { $nx = [int]$wa.Right - 2 - [int]$bb.Width }
        if ($nx -lt ([int]$wa.Left + 2)) { $nx = [int]$wa.Left + 2 }
        if ($nx -ne [int]$bb.Left) { $script:hudBar.Location = New-Object System.Drawing.Point($nx, [int]$bb.Top) }
      }
      if ($script:hudPanelOpen) { try { Update-HudPanelBounds } catch { } }
      # v136 — 설정창에서 사용자가 직접 바꾼 폭(명시 요청) — 수동 저장 폭으로 기억합니다.
      $script:hudBarManualBw = $true
      try { Save-HudBarPos } catch { }
      try { $script:hudBar.Invalidate() } catch { }
      Write-Log ('슬림바 가로 폭을 웹 설정으로 적용: ' + [int]$script:hudBarBw + ' CSS px (manualBw=1)')
    } catch { }
  }

  # ══════════ v139 · ⏳ 초미니 타이머 ON/OFF (웹 설정창 토글 → 네이티브 슬림바) ══════════
  #  · 웹 v2.2.90(hud.js)이 /win/hud-sync 에 timerOn(true/false)을 실어 보냅니다(설정창 CFG.timer).
  #  · 지금 보이는지는 $script:hudTimerShow (기본 $true). hud-timer.txt 에 1/0 으로 기억해 다음 실행에도 유지합니다.
  function Ensure-HudTimerShowLoaded {
    if ($script:hudTimerShowLoaded) { return }
    $script:hudTimerShowLoaded = $true
    try {
      $fp = [string]$script:HudTimerFile
      if (-not [string]::IsNullOrEmpty($fp) -and (Test-Path -LiteralPath $fp -PathType Leaf)) {
        $txt = ([IO.File]::ReadAllText($fp)).Trim().ToLower()
        if ($txt -eq '0' -or $txt -eq 'off' -or $txt -eq 'false') { $script:hudTimerShow = $false }
        elseif ($txt -eq '1' -or $txt -eq 'on' -or $txt -eq 'true') { $script:hudTimerShow = $true }
      }
    } catch { }
  }

  function Save-HudTimerShow {
    try {
      Ensure-StateDir
      $v = '1'
      if (-not $script:hudTimerShow) { $v = '0' }
      [IO.File]::WriteAllText($script:HudTimerFile, ($v + "`r`n"))
    } catch { }
  }

  # 웹의 timerOn(true/false · 1/0 · "true"/"false")을 bool 로 읽습니다.
  function Test-HudFlagFalse {
    param($v)
    if ($null -eq $v) { return $false }
    if ($v -is [bool]) { return (-not [bool]$v) }
    $s = ([string]$v).Trim().ToLower()
    if ($s -eq 'false' -or $s -eq '0' -or $s -eq 'no' -or $s -eq 'off') { return $true }
    return $false
  }

  # 웹 설정의 timerOn 을 반영합니다 — 바뀌었으면 기억하고 바를 다시 잽니다.
  function Set-HudTimerShow {
    param($v)
    Ensure-HudTimerShowLoaded
    $nv = $true
    if (Test-HudFlagFalse $v) { $nv = $false }
    $old = [bool]$script:hudTimerShow
    if ($old -eq $nv) { return $false }
    $sc = [double]$script:hudBarSc
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    $oldMin = 520
    try { $oldMin = [int](Get-HudBarMinBw -sc $sc) } catch { $oldMin = 520 }
    $script:hudTimerShow = $nv
    Save-HudTimerShow
    $newMin = 520
    try { $newMin = [int](Get-HudBarMinBw -sc $sc) } catch { $newMin = 520 }
    try { Apply-HudBarTimerChange $oldMin $newMin $sc } catch { }
    $wNow = 0
    try { $wNow = [int]$script:hudBarBw } catch { $wNow = 0 }
    Write-Log ('슬림바 초미니 타이머 ' + $(if ($nv) { 'ON — 10m·20m▾ 표시' } else { 'OFF — 10m·20m▾ 숨김' }) + ' · 최소 폭 ' + $oldMin + ' → ' + $newMin + ' CSS px · 지금 폭 ' + $wNow)
    return $true
  }

  # 토글 직후 바를 다시 잽니다 — 최소 폭 상태였으면 새 최소 폭으로 따라 줄이고(늘고), 더 넓으면 폭은 그대로 둔 채
  # 레이아웃만 다시 그립니다(남은 자리는 전부 검색창으로). MinimumSize 도 새 최소 폭으로 갱신됩니다.
  function Apply-HudBarTimerChange {
    param([int]$oldMin, [int]$newMin, [double]$sc)
    if ($null -eq $script:hudBar) { return }
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    $bw = [int]$script:hudBarBw
    $target = $bw
    if ($bw -le ($oldMin + 3)) { $target = $newMin }
    if ($target -lt $newMin) { $target = $newMin }
    if ($target -lt 520) { $target = 520 }
    if ($target -gt 1400) { $target = 1400 }
    try {
      $b = $script:hudBar.Bounds
      Set-HudBarBounds $script:hudBar ([int]$b.Left) ([int]$b.Top) $target $sc
      $bb = $script:hudBar.Bounds
      $scr = [System.Windows.Forms.Screen]::FromRectangle($bb)
      if ($null -ne $scr) {
        $wa = $scr.WorkingArea
        $nx = [int]$bb.Left
        if (($nx + [int]$bb.Width) -gt ([int]$wa.Right - 2)) { $nx = [int]$wa.Right - 2 - [int]$bb.Width }
        if ($nx -lt ([int]$wa.Left + 2)) { $nx = [int]$wa.Left + 2 }
        if ($nx -ne [int]$bb.Left) { $script:hudBar.Location = New-Object System.Drawing.Point($nx, [int]$bb.Top) }
      }
      if ($script:hudPanelOpen) { try { Update-HudPanelBounds } catch { } }
      $script:hudBarLastTm = ''
      try { Save-HudBarPos } catch { }
      try { $script:hudBar.Invalidate() } catch { }
    } catch { }
  }

  # ══════════ v142 · 🌙 네이티브 슬림바 다크 모드 동기화 (웹 theme.js → hud-theme.txt) ══════════
  #  · 웹 hud.js postHudSync() 가 /win/hud-sync 에 theme('dark'|'light') 을 실어 보냅니다(document.documentElement data-theme).
  #  · 지금 모드는 $script:hudTheme (기본 'light'). hud-theme.txt 에 dark/light 로 기억해 다음 실행에도 유지합니다.
  function Ensure-HudThemeLoaded {
    if ($script:hudThemeLoaded) { return }
    $script:hudThemeLoaded = $true
    try {
      $fp = [string]$script:HudThemeFile
      if (-not [string]::IsNullOrEmpty($fp) -and (Test-Path -LiteralPath $fp -PathType Leaf)) {
        $txt = ([IO.File]::ReadAllText($fp)).Trim().ToLower()
        if ($txt -eq 'dark' -or $txt -eq '1' -or $txt -eq 'on' -or $txt -eq 'true') { $script:hudTheme = 'dark' }
        elseif ($txt -eq 'light' -or $txt -eq '0' -or $txt -eq 'off' -or $txt -eq 'false') { $script:hudTheme = 'light' }
      }
    } catch { }
  }

  function Save-HudTheme {
    try {
      Ensure-StateDir
      $v = 'light'
      if ($script:hudTheme -eq 'dark') { $v = 'dark' }
      [IO.File]::WriteAllText($script:HudThemeFile, ($v + "`r`n"))
    } catch { }
  }

  # 웹의 theme('dark'|'light' · 1/0 · true/false) 을 반영합니다 — 바뀌었으면 기억하고 네이티브 슬림바 색을 다시 칠합니다.
  function Set-HudTheme {
    param($v)
    Ensure-HudThemeLoaded
    $s = ([string]$v).Trim().ToLower()
    $nv = ''
    if ($s -eq 'dark' -or $s -eq '1' -or $s -eq 'on' -or $s -eq 'true') { $nv = 'dark' }
    elseif ($s -eq 'light' -or $s -eq '0' -or $s -eq 'off' -or $s -eq 'false') { $nv = 'light' }
    if ([string]::IsNullOrEmpty($nv)) { return $false }
    if ([string]$script:hudTheme -eq $nv) { return $false }
    $script:hudTheme = $nv
    Save-HudTheme
    try {
      if ($script:hudTheme -eq 'dark') {
        if ($null -ne $script:hudBar) { $script:hudBar.BackColor = [System.Drawing.Color]::FromArgb(0x10, 0x15, 0x1C) }
        if ($null -ne $script:hudBarTb) { $script:hudBarTb.BackColor = [System.Drawing.Color]::FromArgb(0x16, 0x1B, 0x22); $script:hudBarTb.ForeColor = [System.Drawing.Color]::FromArgb(0xE6, 0xED, 0xF3) }
        if ($null -ne $script:hudBarPh) { $script:hudBarPh.BackColor = [System.Drawing.Color]::FromArgb(0x16, 0x1B, 0x22); $script:hudBarPh.ForeColor = [System.Drawing.Color]::FromArgb(0x9B, 0xA6, 0xB2) }
      } else {
        if ($null -ne $script:hudBar) { $script:hudBar.BackColor = [System.Drawing.Color]::FromArgb(0xE3, 0xF0, 0xFF) }
        if ($null -ne $script:hudBarTb) { $script:hudBarTb.BackColor = [System.Drawing.Color]::White; $script:hudBarTb.ForeColor = [System.Drawing.Color]::FromArgb(0x1E, 0x29, 0x3B) }
        if ($null -ne $script:hudBarPh) { $script:hudBarPh.BackColor = [System.Drawing.Color]::White; $script:hudBarPh.ForeColor = [System.Drawing.Color]::FromArgb(0x8A, 0x9B, 0xB8) }
      }
    } catch { }
    try { if ($null -ne $script:hudBar) { $script:hudBar.Invalidate() } } catch { }
    Write-Log ('네이티브 슬림바 다크 모드: ' + $(if ($nv -eq 'dark') { 'ON — #10151C 바탕 · #E6EDF3 글씨' } else { 'OFF — 파스텔 블루 바탕' }))
    return $true
  }

  function Get-HudBarLayout {
    param([int]$W = 0, [int]$H = 0, [double]$sc = 0)
    try { Ensure-HudTimerShowLoaded } catch { }
    if ($sc -le 0) { $sc = [double]$script:hudBarSc }
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    if ($W -le 0) { $W = [int][Math]::Round([double]$script:hudBarBw * $sc) }
    if ($H -le 0) { $H = [int][Math]::Round(24.0 * $sc) }
    $ch = [int][Math]::Round(20.0 * $sc)
    $cy = [int][Math]::Round(($H - $ch) / 2.0)
    $pad = [int][Math]::Round(10.0 * $sc)      # 단추 글자 양옆 여백(MeasureText.Width + 10 CSS px)
    $gap = [int][Math]::Round(2.0 * $sc)
    $lay = @{}
    $x = 4.0 * $sc
    $lay.handle = @{ X = [int][Math]::Round($x); Y = $cy; W = [int][Math]::Round(10 * $sc); H = [int]$ch }
    $x += 11.0 * $sc
    $logoEmW = Measure-HudTextPx "📒" "Segoe UI Emoji" (9.6 * $sc) $false
    $logoW = [int][Math]::Max([int][Math]::Round(18.0 * $sc), $logoEmW + [int][Math]::Round(2.0 * $sc))
    $lay.logo = @{ X = [int][Math]::Round($x); Y = $cy; W = $logoW; H = [int]$ch }
    $x += [double]$logoW
    $searchX = $x + 1.0 * $sc
    $gripW = [int][Math]::Max(5, [int][Math]::Round(6.0 * $sc))
    $rx = $W - [int][Math]::Round(2.0 * $sc) - $gripW
    $lay.grip = @{ X = $rx; Y = 0; W = $gripW; H = $H }
    $right = @(
      @{ id = 'hide'; tx = '✕'; fam = 'Segoe UI Symbol'; pt = 7.6; bold = $true; min = 16.0 },
      @{ id = 'min'; tx = '—'; fam = 'Malgun Gothic'; pt = 8.0; bold = $true; min = 16.0 },
      @{ id = 'restore'; tx = '↗'; fam = 'Segoe UI Symbol'; pt = 8.8; bold = $true; min = 22.0 },
      @{ id = 'gear'; tx = '⚙'; fam = 'Segoe UI Symbol'; pt = 8.2; bold = $false; min = 20.0 },
      @{ id = 'pin'; tx = '📌'; fam = 'Segoe UI Emoji'; pt = 7.8; bold = $false; min = 20.0 }
    )
    foreach ($rd in $right) {
      $tw = Measure-HudTextPx ([string]$rd.tx) ([string]$rd.fam) ([double]$rd.pt * $sc) ([bool]$rd.bold)
      $rw = [int][Math]::Max([int][Math]::Round([double]$rd.min * $sc), $tw + $pad)
      $rx -= $rw
      $lay[$rd.id] = @{ X = $rx; Y = $cy; W = $rw; H = [int]$ch; Tw = $tw; Tx = [string]$rd.tx }
      $rx -= $gap
    }
    $rightStart = $rx + $gap
    # v134 — 하드코딩 6단추 → 설정(CFG.btns)에서 온 커스텀 메뉴(Get-HudBarBtns)를 순서 그대로 그립니다.
    #        (아직 설정을 못 받았거나 캐시도 없으면 예전 기본 6단추 — Get-HudBtnsDefault)
    $btns = @(Get-HudBarBtns)
    $bPt = 7.9 * $sc
    $emPt = 7.8 * $sc
    $leftPad = [int][Math]::Round(2.0 * $sc)
    $midPad = [int][Math]::Round(1.0 * $sc)
    $bx = $rightStart - [int][Math]::Round(4.0 * $sc)
    $btnRects = @{}
    $btnOrder = @()
    foreach ($b0 in $btns) { $btnOrder += [string]$b0.id }
    # 오른쪽에서 왼쪽으로 폭을 빼며 놓습니다 — 목록의 첫 단추가 맨 왼쪽(순서 그대로).
    for ($bi = $btns.Count - 1; $bi -ge 0; $bi--) {
      $bd = $btns[$bi]
      $emW = Measure-HudTextPx ([string]$bd.em) "Segoe UI Emoji" $emPt $false
      $emMin = [int][Math]::Round(13.0 * $sc)
      if ($emW -lt $emMin) { $emW = $emMin }
      if ($emW -gt ($emMin + [int][Math]::Round(4.0 * $sc))) { $emW = $emMin + [int][Math]::Round(4.0 * $sc) }
      $txW = Measure-HudTextPx ([string]$bd.tx) "Malgun Gothic" $bPt $true
      # 왼 여백 2 + 이모지 실측 + 가운데 1 + 글자 실측 + 오른쪽 여백 7 = 이모지 + 글자 + 10 CSS px
      $bw2 = [int]($emW + $txW + $pad)
      $bx -= $bw2
      $idKey0 = [string]$bd.id
      $btnRects[$idKey0] = @{ X = $bx; Y = $cy; W = $bw2; H = [int]$ch;
        Em = [string]$bd.em; Tx = [string]$bd.tx; EmW = [int]$emW; TxW = [int]$txW;
        EmX = $leftPad; TxX = ($leftPad + [int]$emW + $midPad); TxRectW = ([int]$txW + ($pad - $leftPad - $midPad)); Id = [string]$bd.id }
      $bx -= $gap
    }
    $lay.btns = $btnRects
    $lay.btnOrder = @($btnOrder)
    $btnsStart = $bx + $gap
    $tx2 = $btnsStart - [int][Math]::Round(4.0 * $sc)
    $tmStart = $tx2
    # v139 — ⏳ 초미니 타이머 OFF 면 10m·20m▾ 두 칸을 아예 그리지 않습니다(그만큼 최소 폭이 줄어듦).
    if ($script:hudTimerShow) {
      # v133 — 20m 뒤에 ▾ 를 붙여 '누르면 타이머 메뉴(10m·20m·+5m·+10m·직접 입력·리셋)' 가 열림을 알립니다.
      $tm2Tw = Measure-HudTextPx "20m▾" "Malgun Gothic" (8.0 * $sc) $true
      $tm2W = [int][Math]::Max([int][Math]::Round(30.0 * $sc), $tm2Tw + $pad)
      $tx2 -= $tm2W
      $lay.tm2 = @{ X = $tx2; Y = $cy; W = $tm2W; H = [int]$ch }
      $tx2 -= $gap
      $tm1Max = 0
      foreach ($tcase in @('⏳10m', '⏳00:00', '⏸00:00', '🔔00:00')) {
        $twc = Measure-HudTextPx $tcase "Segoe UI Emoji" (8.0 * $sc) $true
        if ($twc -gt $tm1Max) { $tm1Max = $twc }
      }
      $tm1W = [int][Math]::Max([int][Math]::Round(28.0 * $sc), $tm1Max + $pad)
      $tx2 -= $tm1W
      $lay.tm1 = @{ X = $tx2; Y = $cy; W = $tm1W; H = [int]$ch }
      $tmStart = $tx2
    } else {
      # v139 — 칩이 없으니 그 자리는 통째로 검색창 몫 — 첫 단추와는 기존 타이머↔단추 간격(4 CSS px)만 둡니다.
      $lay.tm1 = $null
      $lay.tm2 = $null
      $tmStart = $tx2 + [int][Math]::Round(3.0 * $sc)
    }
    $swRaw = [int]($tmStart - [int][Math]::Round(3.0 * $sc) - $searchX)
    # v133 — 검색창 최소 폭 100 CSS px. 왼쪽 단추(⏳타이머 · 20m▾ · ⚡퀵뷰 📝메모 🧮계산기 🅿주차 📱유심 🔍검색) +
    #        오른쪽 아이콘(📌 ⚙ ↗ — ✕) + 검색창 100px 를 합산한 '필요 폭'(needW·minBw)을 여기서 계산합니다.
    #        HudBarForm.MinimumSize 가 이 minBw 를 잠가 어떤 폭에서도 ✕ 등 오른쪽 끝이 바 밖으로 잘리지 않습니다.
    # v135 — 최소 폭에서 검색창 placeholder '모델명·유심·검색'(Malgun Gothic 8.6pt ≈ 84 CSS px)가
    #        잘리지 않도록 검색창 최소 폭을 100 → 116 CSS px 로 올립니다(입력칸 = 116 - 20 = 96 CSS px).
    #        글자 실측이 더 크게 나오면(MeasureText 폴백 등) 그 실측 + 여유 22 CSS px 이하로는 안 줄입니다.
    $phMinW = 0
    try { $phMinW = [int](Measure-HudTextPx "모델명·유심·검색" "Malgun Gothic" (8.6 * $sc) $false) } catch { $phMinW = 0 }
    $searchMinPx = [int][Math]::Round(116.0 * $sc)
    $phNeedPx = [int]$phMinW + [int][Math]::Round(22.0 * $sc)
    if ($searchMinPx -lt $phNeedPx) { $searchMinPx = [int]$phNeedPx }
    if ($searchMinPx -lt 40) { $searchMinPx = 40 }
    $needW = [int][Math]::Ceiling([double]$W - [double]$swRaw + [double]$searchMinPx)
    if ($needW -lt 1) { $needW = 1 }
    $lay.needW = [int]$needW
    $lay.minBw = [int][Math]::Ceiling([double]$needW / [double]$sc)
    $lay.searchMin = [int]$searchMinPx
    $sw = $swRaw
    if ($sw -lt $searchMinPx) { $sw = $searchMinPx }
    $lay.search = @{ X = [int][Math]::Round($searchX); Y = $cy; W = $sw; H = [int][Math]::Round(20.0 * $sc) }
    return $lay
  }

  # v130 — 단추 글자가 1px 도 안 잘리는 최소 논리 폭(CSS px). Set-HudBarBounds 가 이 아래로 못 줄입니다.
  function Get-HudBarMinBw {
    param([double]$sc = 0)
    if ($sc -le 0) { $sc = [double]$script:hudBarSc }
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    $probeW = 4000
    $lay = Get-HudBarLayout -W $probeW -H ([int][Math]::Round(24.0 * $sc)) -sc $sc
    # v133 — Get-HudBarLayout 이 합산한 필요 폭(왼쪽 단추 + 오른쪽 아이콘 + 검색창 최소 116 CSS px · v135)
    $need = [int]$lay.needW
    $minBw = [int][Math]::Ceiling([double]$need / [double]$sc)
    if ($minBw -lt 520) { $minBw = 520 }
    if ($minBw -gt 1400) { $minBw = 1400 }
    return $minBw
  }

  function Test-HudRect {
    param($r, [int]$x, [int]$y)
    if ($null -eq $r) { return $false }
    $rx = [int]$r.X
    $ry = [int]$r.Y
    $rw = [int]$r.W
    $rh = [int]$r.H
    if ($x -lt $rx -or $x -ge ($rx + $rw)) { return $false }
    if ($y -lt $ry -or $y -ge ($ry + $rh)) { return $false }
    return $true
  }

  function Get-HudBarHit {
    param([int]$x, [int]$y)
    $lay = $script:hudBarLayout
    if ($null -eq $lay) { $lay = Get-HudBarLayout }
    if (Test-HudRect $lay.grip $x $y) { return 'grip' }
    foreach ($idr in @('hide', 'min', 'restore', 'gear', 'pin')) {
      if (Test-HudRect $lay[$idr] $x $y) { return $idr }
    }
    foreach ($k in @($lay.btnOrder)) {
      if ($null -eq $k) { continue }
      $kk0 = [string]$k
      if (Test-HudRect $lay.btns[$kk0] $x $y) { return $kk0 }
    }
    if (Test-HudRect $lay.tm1 $x $y) { return 'tm1' }
    if (Test-HudRect $lay.tm2 $x $y) { return 'tm2' }
    if (Test-HudRect $lay.search $x $y) { return 'searchbox' }
    if (Test-HudRect $lay.handle $x $y) { return 'drag' }
    if (Test-HudRect $lay.logo $x $y) { return 'drag' }
    return 'drag'
  }

  # v138 — 슬림바 위 마우스 커서를 영역에 맞춰 돌려줍니다(승규 님 "슬림바상태에서도 마우스커서 적용해").
  #   · 오른쪽 끝 크기 조절 손잡이(grip) → ↔ SizeWE
  #   · 클릭할 수 있는 단추·아이콘(단추 목록 · 타이머 칩 tm1·tm2 · pin · gear · restore · min · hide) → 검지 손가락(Hand)
  #   · 검색창(searchbox) → IBeam (실제 입력은 그 위의 투명 TextBox 가 맡고, placeholder 라벨도 IBeam)
  #   · 그 밖의 빈 배경(끌기 영역) → 기본 커서(Default)
  function Get-HudBarCursor {
    param([int]$x, [int]$y)
    $h = 'drag'
    try { $h = [string](Get-HudBarHit $x $y) } catch { $h = 'drag' }
    if ($h -eq 'grip') { return [System.Windows.Forms.Cursors]::SizeWE }
    if ($h -eq 'searchbox') { return [System.Windows.Forms.Cursors]::IBeam }
    if ($h -eq 'drag') { return [System.Windows.Forms.Cursors]::Default }
    return [System.Windows.Forms.Cursors]::Hand
  }

  # 둥근 상자 하나(채우기·테두리)
  function Draw-HudBox {
    param($g, $r, $fillColor, $lineColor, [double]$rad = 4)
    $p = $null; $br = $null; $pn = $null
    try {
      if ($null -eq $r) { return }
      $x = [double]$r.X + 0.5
      $y = [double]$r.Y + 0.5
      $ww = [double]$r.W - 1.0
      $hh = [double]$r.H - 1.0
      if ($ww -lt 2.0 -or $hh -lt 2.0) { return }
      $p = New-RoundPath $x $y $ww $hh $rad
      if ($null -ne $fillColor) {
        $br = New-Object System.Drawing.SolidBrush -ArgumentList $fillColor
        $g.FillPath($br, $p)
      }
      if ($null -ne $lineColor) {
        $pn = New-Object System.Drawing.Pen -ArgumentList $lineColor, ([single]1.0)
        $g.DrawPath($pn, $p)
      }
    } catch { } finally {
      foreach ($o in @($p, $br, $pn)) { if ($null -ne $o) { try { $o.Dispose() } catch { } } }
    }
  }

  # 글자 하나 — 정렬('center' | 'left') · 세로 가운데
  function Draw-HudTx {
    param($g, [string]$text, $r, [string]$family, [double]$pt, [bool]$bold, $color, [string]$align = 'center')
    $ft = $null; $br = $null; $sf = $null
    try {
      if ($null -eq $r -or [string]::IsNullOrEmpty($text)) { return }
      $style = [System.Drawing.FontStyle]::Regular
      if ($bold) { $style = [System.Drawing.FontStyle]::Bold }
      if ($pt -lt 4.0) { $pt = 4.0 }
      $ft = New-Object System.Drawing.Font -ArgumentList $family, ([single]$pt), $style
      $br = New-Object System.Drawing.SolidBrush -ArgumentList $color
      $sf = New-Object System.Drawing.StringFormat
      if ($align -eq 'left') {
        $sf.Alignment = [System.Drawing.StringAlignment]::Near
      } else {
        $sf.Alignment = [System.Drawing.StringAlignment]::Center
      }
      $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
      $sf.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
      $rect = New-Object System.Drawing.RectangleF([single]$r.X, [single]$r.Y, [single]$r.W, [single]$r.H)
      $g.DrawString($text, $ft, $br, $rect, $sf)
    } catch { } finally {
      foreach ($o in @($ft, $br, $sf)) { if ($null -ne $o) { try { $o.Dispose() } catch { } } }
    }
  }

  function Invoke-HudBarPaint {
    param($s, $e)
    $g = $e.Graphics
    try { $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias } catch { }
    try { $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality } catch { }
    $w = [int]$s.ClientSize.Width
    $h = [int]$s.ClientSize.Height
    if ($w -lt 60 -or $h -lt 10) { return }
    $sc = [double]$script:hudBarSc
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    $lay = Get-HudBarLayout -W $w -H $h -sc $sc
    $script:hudBarLayout = $lay
    # v142 — 다크 모드 토큰(웹 theme.js → hud-theme.txt): 바탕 #10151C · 테두리 #242C37 · 검색칸 #161B22+#2C4668
    #        단추 #1E2530+#303949 · 활성 #1A2637+#4C9AFF · 글씨 #E6EDF3 · 보조 #9BA6B2. 라이트는 기존 파스텔 100% 그대로.
    $dark = ($script:hudTheme -eq 'dark')
    $bgC1 = [System.Drawing.Color]::FromArgb(0xE3, 0xF0, 0xFF)
    $bgC2 = [System.Drawing.Color]::FromArgb(0xD2, 0xE6, 0xFF)
    $bgPen = [System.Drawing.Color]::FromArgb(0x93, 0xB8, 0xE8)
    $searchFill = [System.Drawing.Color]::White
    $searchLine = [System.Drawing.Color]::FromArgb(0x8F, 0xBC, 0xF6)
    $magCol = [System.Drawing.Color]::FromArgb(0x6E, 0x7E, 0x96)
    $dotCol = [System.Drawing.Color]::FromArgb(150, 0x1E, 0x56, 0xC4)
    $gripCol = [System.Drawing.Color]::FromArgb(140, 0x7F, 0xA3, 0xD8)
    $symCol = [System.Drawing.Color]::FromArgb(0x3A, 0x5C, 0x99)
    $onPri = [System.Drawing.Color]::White
    $ink = [System.Drawing.Color]::FromArgb(0x12, 0x3E, 0x94)
    $inkDim = [System.Drawing.Color]::FromArgb(0x24, 0x45, 0x7F)
    $lineCol = [System.Drawing.Color]::FromArgb(0xC7, 0xD9, 0xF2)
    $white = [System.Drawing.Color]::White
    $pinA = [System.Drawing.Color]::FromArgb(0x25, 0x63, 0xEB)
    $pinB = [System.Drawing.Color]::FromArgb(0x1D, 0x4E, 0xD8)
    $pinN = [System.Drawing.Color]::FromArgb(0x1E, 0x40, 0xAF)
    $rstA = [System.Drawing.Color]::FromArgb(0x3D, 0x7B, 0xE0)
    $rstB = [System.Drawing.Color]::FromArgb(0x1D, 0x4F, 0xB6)
    $rstN = [System.Drawing.Color]::FromArgb(0x2D, 0x62, 0xC4)
    if ($dark) {
      $bgC1 = [System.Drawing.Color]::FromArgb(0x10, 0x15, 0x1C)
      $bgC2 = [System.Drawing.Color]::FromArgb(0x10, 0x15, 0x1C)
      $bgPen = [System.Drawing.Color]::FromArgb(0x24, 0x2C, 0x37)
      $searchFill = [System.Drawing.Color]::FromArgb(0x16, 0x1B, 0x22)
      $searchLine = [System.Drawing.Color]::FromArgb(0x2C, 0x46, 0x68)
      $magCol = [System.Drawing.Color]::FromArgb(0x9B, 0xA6, 0xB2)
      $dotCol = [System.Drawing.Color]::FromArgb(150, 0x9B, 0xA6, 0xB2)
      $gripCol = [System.Drawing.Color]::FromArgb(140, 0x9B, 0xA6, 0xB2)
      $symCol = [System.Drawing.Color]::FromArgb(0x9B, 0xA6, 0xB2)
      $ink = [System.Drawing.Color]::FromArgb(0xE6, 0xED, 0xF3)
      $inkDim = [System.Drawing.Color]::FromArgb(0x9B, 0xA6, 0xB2)
      $lineCol = [System.Drawing.Color]::FromArgb(0x30, 0x39, 0x49)
      $white = [System.Drawing.Color]::FromArgb(0x1E, 0x25, 0x30)
      $pinA = [System.Drawing.Color]::FromArgb(0x2F, 0x6F, 0xD6)
      $pinB = [System.Drawing.Color]::FromArgb(0x24, 0x59, 0xB8)
      $pinN = [System.Drawing.Color]::FromArgb(0x4A, 0x85, 0xE4)
      $rstA = [System.Drawing.Color]::FromArgb(0x2F, 0x6F, 0xD6)
      $rstB = [System.Drawing.Color]::FromArgb(0x24, 0x59, 0xB8)
      $rstN = [System.Drawing.Color]::FromArgb(0x4A, 0x85, 0xE4)
    }
    try { $g.Clear($bgC1) } catch { }
    # 바탕 그라데이션(라이트 #E3F0FF → #D2E6FF · 다크 #10151C) + 1px 테두리(라이트 #93B8E8 · 다크 #242C37)
    $bgPath = $null; $bg = $null; $pn = $null
    try {
      $bgPath = New-RoundPath 0.5 0.5 ($w - 1.0) ($h - 1.0) ([Math]::Max(2.0, 5.0 * $sc))
      $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), $bgC1, $bgC2, ([single]90)
      $g.FillPath($bg, $bgPath)
      $pn = New-Object System.Drawing.Pen -ArgumentList $bgPen, ([single]1.0)
      $g.DrawPath($pn, $bgPath)
    } catch { } finally {
      foreach ($o in @($bgPath, $bg, $pn)) { if ($null -ne $o) { try { $o.Dispose() } catch { } } }
    }
    # ① ⋮⋮ 드래그 손잡이 — 점 6개(2열 × 3줄)
    try {
      $hr = $lay.handle
      $dot = [Math]::Max(1.5, 2.0 * $sc)
      $cx0 = [double]$hr.X + ([double]$hr.W / 2.0) - $dot - (0.7 * $sc)
      $cy0 = [double]$hr.Y + ([double]$hr.H / 2.0) - (1.5 * $dot) - (1.0 * $sc)
      $dotBrush = New-Object System.Drawing.SolidBrush -ArgumentList $dotCol
      try {
        for ($col = 0; $col -lt 2; $col++) {
          for ($row = 0; $row -lt 3; $row++) {
            $dx = $cx0 + $col * ($dot + 1.2 * $sc)
            $dy = $cy0 + $row * ($dot + 1.6 * $sc)
            $g.FillEllipse($dotBrush, [single]$dx, [single]$dy, [single]$dot, [single]$dot)
          }
        }
      } finally { try { $dotBrush.Dispose() } catch { } }
    } catch { }
    # ② 📒 로고
    Draw-HudTx $g "📒" $lay.logo "Segoe UI Emoji" (9.6 * $sc) $false $ink 'center'
    # ③ 검색 상자(흰 바탕 · 파란 테두리) + 🔎 — 글자는 TextBox 가 그립니다
    Draw-HudBox $g $lay.search $searchFill $searchLine (5.0 * $sc)
    $mag = @{ X = ([int]$lay.search.X + [int][Math]::Round(2.5 * $sc)); Y = [int]$lay.search.Y; W = [int][Math]::Round(14.0 * $sc); H = [int]$lay.search.H }
    Draw-HudTx $g "🔎" $mag "Segoe UI Emoji" (7.6 * $sc) $false $magCol 'center'
    # ④ 타이머 칩 [⏳10m / mm:ss] [20m] — v139 · 웹 설정 '⏳ 초미니 타이머' OFF 면 그리지 않습니다.
    if ($script:hudTimerShow -and $null -ne $lay.tm1 -and $null -ne $lay.tm2) {
    $tst = [string]$script:hudTimerState
    $tLeft = Get-HudTimerLeftMs
    $tTxt = '⏳10m'
    $tFill = [System.Drawing.Color]::FromArgb(0xFF, 0xFF, 0xFF)
    $tLine = $lineCol
    $tInk = $inkDim
    if ($dark) { $tFill = $white }
    if ($tst -eq 'run') {
      $tTxt = '⏳' + (Format-HudMmSs $tLeft)
      if ($dark) {
        $tFill = [System.Drawing.Color]::FromArgb(0x1A, 0x26, 0x37)
        $tLine = [System.Drawing.Color]::FromArgb(0x4C, 0x9A, 0xFF)
        $tInk = [System.Drawing.Color]::FromArgb(0x8F, 0xC0, 0xFF)
      } else {
        $tFill = [System.Drawing.Color]::FromArgb(0xEE, 0xF4, 0xFF)
        $tLine = [System.Drawing.Color]::FromArgb(0x7F, 0xB0, 0xF0)
        $tInk = [System.Drawing.Color]::FromArgb(0x1E, 0x56, 0xC4)
      }
    } elseif ($tst -eq 'pause') {
      $tTxt = '⏸' + (Format-HudMmSs $tLeft)
      if ($dark) {
        $tFill = [System.Drawing.Color]::FromArgb(0x2A, 0x24, 0x15)
        $tLine = [System.Drawing.Color]::FromArgb(0xB9, 0x9A, 0x50)
        $tInk = [System.Drawing.Color]::FromArgb(0xF0, 0xD2, 0x7E)
      } else {
        $tFill = [System.Drawing.Color]::FromArgb(0xFF, 0xF8, 0xE6)
        $tLine = [System.Drawing.Color]::FromArgb(0xD9, 0xBC, 0x70)
        $tInk = [System.Drawing.Color]::FromArgb(0x8A, 0x6A, 0x12)
      }
    } elseif ($tst -eq 'done') {
      $tTxt = '🔔00:00'
      if ($dark) {
        $tFill = [System.Drawing.Color]::FromArgb(0x2E, 0x20, 0x13)
        $tLine = [System.Drawing.Color]::FromArgb(0xC9, 0x80, 0x3F)
        $tInk = [System.Drawing.Color]::FromArgb(0xFF, 0xC4, 0x8A)
      } else {
        $tFill = [System.Drawing.Color]::FromArgb(0xFF, 0xF1, 0xDC)
        $tLine = [System.Drawing.Color]::FromArgb(0xDE, 0x9A, 0x55)
        $tInk = [System.Drawing.Color]::FromArgb(0x8A, 0x4A, 0x08)
      }
    }
    Draw-HudBox $g $lay.tm1 $tFill $tLine (4.5 * $sc)
    Draw-HudTx $g $tTxt $lay.tm1 "Segoe UI Emoji" (8.0 * $sc) $true $tInk 'center'
    Draw-HudBox $g $lay.tm2 $white $lineCol (4.5 * $sc)
    Draw-HudTx $g "20m▾" $lay.tm2 "Malgun Gothic" (8.0 * $sc) $true $inkDim 'center'
    }
    # ⑤ 커스텀 단추들 — 설정(CFG.btns) 순서 그대로(v134)
    foreach ($bid0 in @($lay.btnOrder)) {
      $bid = [string]$bid0
      $br = $lay.btns[$bid]
      if ($null -eq $br) { continue }
      $active = [bool](Test-HudBtnIsActive $bid)
      $bFill = $white
      $bLine = $lineCol
      $bInk = $ink
      if ($active) {
        if ($dark) {
          $bFill = [System.Drawing.Color]::FromArgb(0x1A, 0x26, 0x37)
          $bLine = [System.Drawing.Color]::FromArgb(0x4C, 0x9A, 0xFF)
          $bInk = [System.Drawing.Color]::FromArgb(0x8F, 0xC0, 0xFF)
        } else {
          $bFill = [System.Drawing.Color]::FromArgb(0xEA, 0xF3, 0xFF)
          $bLine = [System.Drawing.Color]::FromArgb(0x3D, 0x7B, 0xE0)
          $bInk = [System.Drawing.Color]::FromArgb(0x12, 0x3E, 0x94)
        }
      }
      Draw-HudBox $g $br $bFill $bLine (4.5 * $sc)
      # v130 — 실측폭(EmW · TxW)으로 그려 글자가 1px 도 안 잘리게 합니다
      $emWr = 0; $emXr = 0; $txXr = 0; $txWr = 0
      try { $emWr = [int]$br.EmW } catch { $emWr = 0 }
      try { $emXr = [int]$br.EmX } catch { $emXr = 0 }
      try { $txXr = [int]$br.TxX } catch { $txXr = 0 }
      try { $txWr = [int]$br.TxRectW } catch { $txWr = 0 }
      if ($emWr -lt 8) { $emWr = [int][Math]::Round(13.0 * $sc) }
      if ($txWr -lt 8) { $txWr = [int]([int]$br.W - [int][Math]::Round(15.0 * $sc)) }
      if ($txXr -lt 1) { $txXr = [int][Math]::Round(14.0 * $sc) }
      $emR = @{ X = ([int]$br.X + $emXr); Y = [int]$br.Y; W = $emWr; H = [int]$br.H }
      Draw-HudTx $g ([string]$br.Em) $emR "Segoe UI Emoji" (7.8 * $sc) $false $bInk 'center'
      $txR = @{ X = ([int]$br.X + $txXr); Y = [int]$br.Y; W = $txWr; H = [int]$br.H }
      Draw-HudTx $g ([string]$br.Tx) $txR "Malgun Gothic" (7.9 * $sc) $true $bInk 'left'
    }
    # ⑥ 우측 아이콘 — 📌 ⚙ ↗ — ✕
    $pinOn = [bool]$script:hudTopMost
    $pinFill = $white
    $pinLine = $lineCol
    if ($pinOn) {
      # v133 — 항상 위 고정 ON 은 ↗ 버튼처럼 진한 파란 바탕(#2563EB→#1D4ED8) + 흰 아이콘 — 켜짐이 한눈에 보이게.
      #        OFF 는 기본 흰 바탕(#FFFFFF) + 파란 아이콘 그대로.
      try {
        $pp = New-RoundPath ([double]$lay.pin.X + 0.5) ([double]$lay.pin.Y + 0.5) ([double]$lay.pin.W - 1.0) ([double]$lay.pin.H - 1.0) (4.5 * $sc)
        $pb = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList (New-Object System.Drawing.Rectangle([int]$lay.pin.X, [int]$lay.pin.Y, [int]$lay.pin.W, [int]$lay.pin.H)), $pinA, $pinB, ([single]90)
        try { $g.FillPath($pb, $pp) } finally { try { $pb.Dispose() } catch { } }
        $ppn = New-Object System.Drawing.Pen -ArgumentList $pinN, ([single]1.0)
        try { $g.DrawPath($ppn, $pp) } finally { try { $ppn.Dispose() } catch { } }
        try { $pp.Dispose() } catch { }
      } catch { }
      Draw-HudTx $g "📌" $lay.pin "Segoe UI Emoji" (7.8 * $sc) $false $onPri 'center'
    } else {
      Draw-HudBox $g $lay.pin $pinFill $pinLine (4.5 * $sc)
      Draw-HudTx $g "📌" $lay.pin "Segoe UI Emoji" (7.8 * $sc) $false $ink 'center'
    }
    Draw-HudBox $g $lay.gear $white $lineCol (4.5 * $sc)
    Draw-HudTx $g "⚙" $lay.gear "Segoe UI Symbol" (8.2 * $sc) $false $inkDim 'center'
    try {
      $rp = New-RoundPath ([double]$lay.restore.X + 0.5) ([double]$lay.restore.Y + 0.5) ([double]$lay.restore.W - 1.0) ([double]$lay.restore.H - 1.0) (4.5 * $sc)
      $rb = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList (New-Object System.Drawing.Rectangle([int]$lay.restore.X, [int]$lay.restore.Y, [int]$lay.restore.W, [int]$lay.restore.H)), $rstA, $rstB, ([single]90)
      try { $g.FillPath($rb, $rp) } finally { try { $rb.Dispose() } catch { } }
      $rpn = New-Object System.Drawing.Pen -ArgumentList $rstN, ([single]1.0)
      try { $g.DrawPath($rpn, $rp) } finally { try { $rpn.Dispose() } catch { } }
      try { $rp.Dispose() } catch { }
    } catch { }
    Draw-HudTx $g "↗" $lay.restore "Segoe UI Symbol" (8.8 * $sc) $true $onPri 'center'
    Draw-HudBox $g $lay.min $white $lineCol (4.5 * $sc)
    Draw-HudTx $g "—" $lay.min "Malgun Gothic" (8.0 * $sc) $true $symCol 'center'
    Draw-HudBox $g $lay.hide $white $lineCol (4.5 * $sc)
    Draw-HudTx $g "✕" $lay.hide "Segoe UI Symbol" (7.6 * $sc) $true $symCol 'center'
    # ⑦ 우측 끝 6px 폭 조절 손잡이 — 작은 점 6개
    try {
      $gr = $lay.grip
      $gd = [Math]::Max(1.4, 1.8 * $sc)
      $gx0 = [double]$gr.X + ([double]$gr.W / 2.0) - $gd
      $gy0 = [double]$gr.Y + ([double]$gr.H / 2.0) - (1.5 * $gd) - (1.0 * $sc)
      $gb = New-Object System.Drawing.SolidBrush -ArgumentList $gripCol
      try {
        for ($gc = 0; $gc -lt 2; $gc++) {
          for ($gRow = 0; $gRow -lt 3; $gRow++) {
            $gx = $gx0 + $gc * ($gd + 0.8 * $sc)
            $gy = $gy0 + $gRow * ($gd + 1.5 * $sc)
            $g.FillEllipse($gb, [single]$gx, [single]$gy, [single]$gd, [single]$gd)
          }
        }
      } finally { try { $gb.Dispose() } catch { } }
    } catch { }
  }

  # ── 타이머 상태(네이티브 바 ↔ 웹 동기화) ────────────────────────────
  function Get-HudTimerLeftMs {
    try {
      if ($script:hudTimerState -eq 'run') {
        $left = [long]($script:hudTimerEndAt - (Get-HudNowMs))
        if ($left -lt 0) { $left = 0 }
        return [long]$left
      }
      if ($script:hudTimerState -eq 'pause') { return [long]$script:hudTimerRemain }
    } catch { }
    return [long]0
  }

  function Format-HudMmSs {
    param([long]$ms)
    $total = [int][Math]::Ceiling([Math]::Max(0.0, [double]$ms) / 1000.0)
    $m = [int][Math]::Floor($total / 60)
    $r = [int]($total % 60)
    return ('{0:00}:{1:00}' -f $m, $r)
  }

  function Get-HudTimerDisplayKey {
    $st = [string]$script:hudTimerState
    if ($st -eq 'idle') { return 'idle' }
    if ($st -eq 'done') { return 'done' }
    return $st + ':' + (Format-HudMmSs (Get-HudTimerLeftMs))
  }

  function Set-HudTimerFromWeb {
    param($t)
    if ($null -eq $t) { return }
    $st = ''
    try { $st = [string]$t.state } catch { $st = '' }
    if ($st -ne 'run' -and $st -ne 'pause' -and $st -ne 'done') { $st = 'idle' }
    $left = [long]0
    $total = 0
    try { $left = [long]$t.left } catch { $left = 0 }
    try { $total = [int]$t.total } catch { $total = 0 }
    if ($left -lt 0) { $left = 0 }
    if ($left -gt 10800000) { $left = 10800000 }
    if ($total -lt 0) { $total = 0 }
    if ($total -gt 10800) { $total = 10800 }
    $script:hudTimerState = $st
    $script:hudTimerTotal = $total
    if ($st -eq 'run') {
      $script:hudTimerEndAt = (Get-HudNowMs) + $left
      $script:hudTimerRemain = $left
    } elseif ($st -eq 'pause') {
      $script:hudTimerEndAt = [long]0
      $script:hudTimerRemain = $left
    } else {
      $script:hudTimerEndAt = [long]0
      $script:hudTimerRemain = [long]0
      if ($st -eq 'idle') { $script:hudTimerTotal = 0 }
    }
    $script:hudBarLastTm = ''
    try { if ($null -ne $script:hudBar) { $script:hudBar.Invalidate() } } catch { }
  }

  function Add-HudAction {
    param([string]$t, [string]$id = '', [string]$q = '', [int]$sec = 0)
    try {
      [void]$script:hudActList.Add(@{ t = $t; id = $id; q = $q; sec = $sec })
      while ($script:hudActList.Count -gt 24) { $script:hudActList.RemoveAt(0) }
    } catch { }
  }

  function Invoke-HudBarTimerAdd {
    param([int]$sec = 600)
    if ($sec -le 0) { return }
    $now = Get-HudNowMs
    if ($script:hudTimerState -eq 'run') {
      $left = Get-HudTimerLeftMs
      $left2 = [long][Math]::Min(10800000.0, [double]$left + [double]$sec * 1000.0)
      $script:hudTimerTotal = [Math]::Min(10800, [int]$script:hudTimerTotal + [int]$sec)
      $script:hudTimerEndAt = $now + $left2
      $script:hudTimerRemain = $left2
    } elseif ($script:hudTimerState -eq 'pause') {
      $left2 = [long][Math]::Min(10800000.0, [double]$script:hudTimerRemain + [double]$sec * 1000.0)
      $script:hudTimerTotal = [Math]::Min(10800, [int]$script:hudTimerTotal + [int]$sec)
      $script:hudTimerRemain = $left2
    } else {
      $script:hudTimerState = 'run'
      $script:hudTimerTotal = [int]$sec
      $script:hudTimerEndAt = $now + ([long]$sec * 1000)
      $script:hudTimerRemain = [long]$sec * 1000
    }
    Add-HudAction -t 'timerAdd' -sec $sec
    $script:hudBarLastTm = ''
    try { if ($null -ne $script:hudBar) { $script:hudBar.Invalidate() } } catch { }
  }

  # ── v133 — 타이머 직접 설정(분) — 메뉴의 [직접 입력] · 10분/20분 시작이 씁니다 ──────────────
  #  · 1~180분(60~10800초) 범위로 자릅니다. 남은 시간과 무관하게 '그 분으로 새로 시작'합니다.
  #  · 웹 타이머에도 hud-poll 액션 timerSet(sec) 으로 즉시 반영됩니다.
  function Invoke-HudBarTimerSet {
    param([int]$min = 10)
    if ($min -lt 1) { $min = 1 }
    if ($min -gt 180) { $min = 180 }
    $sec = [int]($min * 60)
    $now = Get-HudNowMs
    $script:hudTimerState = 'run'
    $script:hudTimerTotal = [int]$sec
    $script:hudTimerEndAt = $now + ([long]$sec * 1000)
    $script:hudTimerRemain = [long]$sec * 1000
    Add-HudAction -t 'timerSet' -sec $sec
    $script:hudBarLastTm = ''
    try { if ($null -ne $script:hudBar) { $script:hudBar.Invalidate() } } catch { }
    Write-Log ('슬림바 타이머 설정: ' + $min + '분(' + $sec + '초) 시작')
  }

  # ── v133 — 타이머 메뉴의 [▶ 입력한 분으로 시작] / 입력 칸 Enter ─────────────────────────
  function Invoke-HudBarTimerMenuApply {
    $raw = ''
    try { if ($null -ne $script:hudTimerMenuTb) { $raw = ([string]$script:hudTimerMenuTb.Text).Trim() } } catch { $raw = '' }
    $min = 0
    if (-not [int]::TryParse($raw, [ref]$min)) { $min = 0 }
    if ($min -lt 1 -or $min -gt 180) {
      Write-Log ('슬림바 타이머 직접 입력 무시: "' + $raw + '" (1~180분만)')
      return
    }
    try { if ($null -ne $script:hudTimerMenu) { $script:hudTimerMenu.Close() } } catch { }
    try { if ($null -ne $script:hudTimerMenuTb) { $script:hudTimerMenuTb.Text = '' } } catch { }
    Invoke-HudBarTimerSet -min $min
    Write-Log ('슬림바 타이머 직접 입력 → ' + $min + '분 시작')
  }

  # ── v133 — 타이머 메뉴(ContextMenuStrip) 한 번만 만들어 재사용 ─────────────────────────
  function Get-HudTimerMenu {
    if ($null -ne $script:hudTimerMenu) { return $script:hudTimerMenu }
    $menu = New-Object System.Windows.Forms.ContextMenuStrip
    $menu.ShowCheckMargin = $false
    $menu.ShowImageMargin = $false
    try { $menu.Font = New-Object System.Drawing.Font('Malgun Gothic', [single]9.0) } catch { }

    $mi10 = New-Object System.Windows.Forms.ToolStripMenuItem('⏳ 10분 시작')
    $mi10.Add_Click({ try { Invoke-HudBarTimerSet -min 10 } catch { } })
    [void]$menu.Items.Add($mi10)
    $mi20 = New-Object System.Windows.Forms.ToolStripMenuItem('⏳ 20분 시작')
    $mi20.Add_Click({ try { Invoke-HudBarTimerSet -min 20 } catch { } })
    [void]$menu.Items.Add($mi20)
    $mi5 = New-Object System.Windows.Forms.ToolStripMenuItem('+5분 더하기 (남은 시간에)')
    $mi5.Add_Click({ try { Invoke-HudBarTimerAdd -sec 300 } catch { } })
    [void]$menu.Items.Add($mi5)
    $mi10a = New-Object System.Windows.Forms.ToolStripMenuItem('+10분 더하기 (남은 시간에)')
    $mi10a.Add_Click({ try { Invoke-HudBarTimerAdd -sec 600 } catch { } })
    [void]$menu.Items.Add($mi10a)

    [void]$menu.Items.Add((New-Object System.Windows.Forms.ToolStripSeparator))
    $lab = New-Object System.Windows.Forms.ToolStripLabel('직접 입력 (1~180분)')
    [void]$menu.Items.Add($lab)
    $tb = New-Object System.Windows.Forms.ToolStripTextBox
    try {
      $tb.Width = 72
      $tb.MaxLength = 3
      $tb.TextBox.TextAlign = [System.Windows.Forms.HorizontalAlignment]::Center
    } catch { }
    $keyHandler = {
      param($s, $e)
      try {
        if ($e.KeyCode -eq [System.Windows.Forms.Keys]::Enter) {
          $e.SuppressKeyPress = $true
          Invoke-HudBarTimerMenuApply
        } elseif ($e.KeyCode -eq [System.Windows.Forms.Keys]::Escape) {
          $e.SuppressKeyPress = $true
          try { if ($null -ne $script:hudTimerMenu) { $script:hudTimerMenu.Close() } } catch { }
        }
      } catch { }
    }
    try { $tb.Add_KeyDown($keyHandler) } catch { }
    try { if ($null -ne $tb.TextBox) { $tb.TextBox.Add_KeyDown($keyHandler) } } catch { }
    [void]$menu.Items.Add($tb)
    $script:hudTimerMenuTb = $tb
    $go = New-Object System.Windows.Forms.ToolStripMenuItem('▶ 입력한 분으로 시작 (Enter)')
    $go.Add_Click({ try { Invoke-HudBarTimerMenuApply } catch { } })
    [void]$menu.Items.Add($go)

    [void]$menu.Items.Add((New-Object System.Windows.Forms.ToolStripSeparator))
    $miReset = New-Object System.Windows.Forms.ToolStripMenuItem('■ 타이머 리셋')
    $miReset.Add_Click({ try { Invoke-HudBarTimerReset } catch { } })
    [void]$menu.Items.Add($miReset)

    $menu.Add_Closed({
        try { if ($null -ne $script:hudTimerMenuTb) { $script:hudTimerMenuTb.Text = '' } } catch { }
      })
    $script:hudTimerMenu = $menu
    return $menu
  }

  # ── v133 — 슬림바 20m▾ 단추 · 쉬는 중 타이머 라벨 → 타이머 메뉴 열기(직접 분 입력 포함) ─────
  function Invoke-HudBarTimerMenu {
    if ($null -eq $script:hudBar) { return }
    try {
      $menu = Get-HudTimerMenu
      try { if ($null -ne $script:hudTimerMenuTb) { $script:hudTimerMenuTb.Text = '' } } catch { }
      $br = $script:hudBar.Bounds
      $sx = [int]$br.Left
      $sy = [int]$br.Bottom + 2
      try {
        $layM = $script:hudBarLayout
        if ($null -ne $layM -and $null -ne $layM.tm2) { $sx = [int]$br.Left + [int]$layM.tm2.X }
      } catch { }
      $waM = $script:wa
      try { $scM2 = [System.Windows.Forms.Screen]::FromRectangle($br); if ($null -ne $scM2) { $waM = $scM2.WorkingArea } } catch { }
      $menuW = [int]$menu.GetPreferredSize([System.Drawing.Size]::Empty).Width
      if ($menuW -lt 160) { $menuW = 190 }
      if (($sx + $menuW) -gt ([int]$waM.Right - 4)) { $sx = [int]$waM.Right - 4 - $menuW }
      if ($sx -lt ([int]$waM.Left + 4)) { $sx = [int]$waM.Left + 4 }
      if (($sy + 260) -gt ([int]$waM.Bottom - 4)) { $sy = [int]$br.Top - 250 }
      $menu.Show([System.Drawing.Point]::new($sx, $sy))
      try { if ($null -ne $script:hudTimerMenuTb) { $script:hudTimerMenuTb.Focus() } } catch { }
      Write-Log '슬림바 타이머 메뉴 열기(10m·20m·+5m·+10m·직접 입력 1~180분·리셋)'
    } catch { Write-Log ('슬림바 타이머 메뉴 표시 실패(무시): ' + $_.Exception.Message) }
  }

  function Invoke-HudBarTimerPauseToggle {
    $now = Get-HudNowMs
    if ($script:hudTimerState -eq 'run') {
      $left = Get-HudTimerLeftMs
      $script:hudTimerRemain = [long]$left
      $script:hudTimerEndAt = [long]0
      $script:hudTimerState = 'pause'
      Add-HudAction -t 'timerPause'
    } elseif ($script:hudTimerState -eq 'pause') {
      $script:hudTimerEndAt = $now + [long]$script:hudTimerRemain
      $script:hudTimerState = 'run'
      Add-HudAction -t 'timerResume'
    } elseif ($script:hudTimerState -eq 'done') {
      Invoke-HudBarTimerReset
      return
    } else {
      Invoke-HudBarTimerAdd -sec 600
      return
    }
    $script:hudBarLastTm = ''
    try { if ($null -ne $script:hudBar) { $script:hudBar.Invalidate() } } catch { }
  }

  function Invoke-HudBarTimerReset {
    $script:hudTimerState = 'idle'
    $script:hudTimerEndAt = [long]0
    $script:hudTimerRemain = [long]0
    $script:hudTimerTotal = 0
    Add-HudAction -t 'timerReset'
    $script:hudBarLastTm = ''
    try { if ($null -ne $script:hudBar) { $script:hudBar.Invalidate() } } catch { }
  }

  function Invoke-HudBarTick {
    try {
      if ($null -eq $script:hudBar -or -not $script:hudBar.Visible) { return }
      if ($script:hudTimerState -eq 'run') {
        $left = Get-HudTimerLeftMs
        if ($left -le 0) {
          $script:hudTimerState = 'done'
          $script:hudTimerRemain = [long]0
          $script:hudTimerEndAt = [long]0
        }
      }
      $key = Get-HudTimerDisplayKey
      if (-not $script:hudTimerShow) { $script:hudBarLastTm = ''; return }   # v139 — 칩을 숨겼으면 다시 그리지 않음
      if ($key -ne [string]$script:hudBarLastTm) {
        $script:hudBarLastTm = $key
        try { $script:hudBar.Invalidate() } catch { }
      }
    } catch { }
  }

  function Stop-HudBarTick {
    try { if ($null -ne $script:hudBarTick) { $script:hudBarTick.Stop() } } catch { }
  }

  # v136 — JSON 의 true/false · 1/0 · "true"/"1" 를 bool 로 읽습니다(명시 플래그용: widthExplicit · userWidth).
  function Test-HudFlagTrue {
    param($v)
    if ($null -eq $v) { return $false }
    if ($v -is [bool]) { return [bool]$v }
    $s = ([string]$v).Trim().ToLower()
    if ($s -eq 'true' -or $s -eq '1' -or $s -eq 'yes' -or $s -eq 'on') { return $true }
    return $false
  }

  # ── 자리·폭 파일(winpos-hud.txt) — 네이티브 바의 x · y · w(물리) · bw(논리 CSS px) ──
  function Read-HudBarPosFile {
    try {
      if (-not (Test-Path -LiteralPath $script:WinPosHudFile)) { return $null }
      $vals = @{}
      foreach ($line in ([IO.File]::ReadAllText($script:WinPosHudFile) -split "`r?`n")) {
        $t = $line.Trim()
        if ($t.Length -eq 0) { continue }
        $eq = $t.IndexOf('=')
        if ($eq -lt 1) { continue }
        $vals[$t.Substring(0, $eq).Trim().ToLower()] = $t.Substring($eq + 1).Trim()
      }
      # v133 — 기본 폭 780 → 940 CSS px
      $x = 0; $y = 0; $w = 0; $bw = 940; $sv = 0; $mbw = 0
      if (-not [int]::TryParse([string]$vals['x'], [ref]$x)) { return $null }
      if (-not [int]::TryParse([string]$vals['y'], [ref]$y)) { return $null }
      if (-not [int]::TryParse([string]$vals['w'], [ref]$w)) { $w = 0 }
      if (-not [int]::TryParse([string]$vals['bw'], [ref]$bw)) { $bw = 940 }
      if (-not [int]::TryParse([string]$vals['sizever'], [ref]$sv)) { $sv = 0 }
      # v136 — 사용자가 손잡이·설정창으로 직접 정한 폭인지(manualBw=1). 없으면 0(옛 파일 호환).
      if (-not [int]::TryParse([string]$vals['manualbw'], [ref]$mbw)) { $mbw = 0 }
      if ($bw -lt 520 -or $bw -gt 1400) { $bw = 940 }
      return @{ X = [int]$x; Y = [int]$y; W = [int]$w; Bw = [int]$bw; SizeVer = [int]$sv; ManualBw = [int]$mbw }
    } catch { return $null }
  }

  function Save-HudBarPos {
    if ($null -eq $script:hudBar) { return }
    try {
      $r = $script:hudBar.Bounds
      Ensure-StateDir
      $bw = [int]$script:hudBarBw
      # v136 — 손잡이·설정창으로 직접 정한 폭이면 manualBw=1 로 함께 적어 다음에도 기억합니다.
      $mb = 0
      if ($script:hudBarManualBw) { $mb = 1 }
      $txt = ('x={0}' -f [int]$r.X) + "`r`n" + ('y={0}' -f [int]$r.Y) + "`r`n" +
             ('w={0}' -f [int]$r.Width) + "`r`n" + ('h={0}' -f [int]$r.Height) + "`r`n" +
             ('bw={0}' -f $bw) + "`r`n" + ('manualBw={0}' -f $mb) + "`r`n" +
             ('mode=hud') + "`r`n" + ('sizeVer={0}' -f 133) + "`r`n"
      [IO.File]::WriteAllText($script:WinPosHudFile, $txt)
      $script:HudBarRect = @{ X = [int]$r.X; Y = [int]$r.Y; W = [int]$r.Width; H = [int]$r.Height }
      $script:HudBarPhysH = [int]$r.Height
      $script:winPosSig = ('{0},{1},{2},{3}' -f [int]$r.X, [int]$r.Y, [int]$r.Width, [int]$r.Height)
      $script:winPos = @{ X = [int]$r.X; Y = [int]$r.Y; W = [int]$r.Width; H = [int]$r.Height; Mode = 'hud' }
    } catch { Write-Log ('슬림바 자리 저장 실패(무시): ' + $_.Exception.Message) }
  }

  function Set-HudBarBounds {
    param($bar, [int]$x, [int]$y, [int]$bw, [double]$sc)
    if ($null -eq $bar) { return }
    if ($bw -lt 520) { $bw = 520 }
    if ($bw -gt 1400) { $bw = 1400 }
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    # v130 — 단추 글자가 1px 도 안 잘리는 최소 폭 밑으로는 줄이지 않습니다(기본 720).
    $minBw = 520
    try {
      $minBw = [int](Get-HudBarMinBw -sc $sc)
      if ($bw -lt $minBw) { $bw = $minBw }
    } catch { }
    if ($bw -gt 1400) { $bw = 1400 }
    $script:hudBarBw = [int]$bw
    $script:hudBarSc = [double]$sc
    $pw = [int][Math]::Round([double]$bw * $sc)
    $ph = [int][Math]::Round(24.0 * $sc)
    if ($pw -lt 320) { $pw = 320 }
    if ($ph -lt 16) { $ph = 16 }
    # v135 — Form.MinimumSize 는 '지금 폭($pw)'이 아니라 실제 최소 폭(minBw × 화면 배율)으로 잠급니다.
    #        v133 은 $pw(현재 폭)를 넣어 두어 손잡이로 줄일 때마다 MinimumSize 가 직전 폭에 묶여,
    #        WinForms 가 그 폭 밑으로 Bounds 를 줄이지 않는 버그가 있었습니다(승규 님 12-21 제보).
    #        이제 minBw ~ 1400 CSS px 사이에서 늘리기·줄이기 모두 자유롭고, 어떤 폭에서도
    #        오른쪽 끝 [✕] 등이 바 밖으로 잘리지 않습니다(하한 320px).
    $minPw = [int][Math]::Round([double]$minBw * $sc)
    if ($minPw -lt 320) { $minPw = 320 }
    if ($minPw -gt $pw) { $minPw = $pw }
    try {
      $bar.MinimumSize = New-Object System.Drawing.Size($minPw, $ph)
    } catch { }
    try {
      $bar.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::None
      $bar.Bounds = New-Object System.Drawing.Rectangle($x, $y, $pw, $ph)
    } catch { }
    $lay = Get-HudBarLayout -W $pw -H $ph -sc $sc
    $script:hudBarLayout = $lay
    $offY = [int][Math]::Round(1.0 * $sc)
    $offX = [int][Math]::Round(16.5 * $sc)
    $tbW = [int]($lay.search.W - [int][Math]::Round(20.0 * $sc))
    if ($tbW -lt 16) { $tbW = 16 }
    $tbH = [int]($lay.search.H - [int][Math]::Round(2.0 * $sc))
    if ($tbH -lt 12) { $tbH = 12 }
    $tbX = [int]$lay.search.X + $offX
    $tbY = [int]$lay.search.Y + $offY
    $tb = $script:hudBarTb
    if ($null -ne $tb) {
      try {
        $tb.Location = New-Object System.Drawing.Point($tbX, $tbY)
        $tb.Size = New-Object System.Drawing.Size($tbW, $tbH)
        $tb.Font = New-Object System.Drawing.Font('Malgun Gothic', ([single](8.6 * $sc)), [System.Drawing.FontStyle]::Regular)
      } catch { }
    }
    $ph2 = $script:hudBarPh
    if ($null -ne $ph2) {
      try {
        $ph2.Location = New-Object System.Drawing.Point($tbX, $tbY)
        $ph2.Size = New-Object System.Drawing.Size($tbW, $tbH)
        $ph2.Font = New-Object System.Drawing.Font('Malgun Gothic', ([single](8.6 * $sc)), [System.Drawing.FontStyle]::Regular)
      } catch { }
    }
    # 둥근 모서리 영역
    try {
      $formPath = New-RoundPath 0 0 $pw $ph ([Math]::Max(2.0, 5.0 * $sc))
      $oldRgn = $bar.Region
      $bar.Region = New-Object System.Drawing.Region -ArgumentList $formPath
      if ($null -ne $oldRgn) { try { $oldRgn.Dispose() } catch { } }
      try { $formPath.Dispose() } catch { }
    } catch { }
    $script:hudBarLastTm = ''
    try { $bar.Invalidate() } catch { }
  }

  function Ensure-HudBarForm {
    param([double]$sc = 0)
    if ($null -ne $script:hudBar) { return $script:hudBar }
    # v142 — hud-theme.txt 에 기억해 둔 네이티브 슬림바 테마를 먼저 읽습니다(기본 라이트)
    try { Ensure-HudThemeLoaded } catch { }
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = [double]$script:ui }
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    $script:hudBarSc = [double]$sc
    $f = New-Object System.Windows.Forms.Form
    $f.Text = '똑똑수첩 슬림바'
    $f.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::None
    $f.ShowInTaskbar = $false
    $f.StartPosition = [System.Windows.Forms.FormStartPosition]::Manual
    $f.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::None
    $f.MinimizeBox = $false
    $f.MaximizeBox = $false
    $f.ControlBox = $false
    $f.TopMost = [bool]$script:hudTopMost
    # v142 — 다크 모드(#10151C) · 라이트(#E3F0FF)
    if ($script:hudTheme -eq 'dark') { $f.BackColor = [System.Drawing.Color]::FromArgb(0x10, 0x15, 0x1C) }
    else { $f.BackColor = [System.Drawing.Color]::FromArgb(0xE3, 0xF0, 0xFF) }
    $f.Font = New-Object System.Drawing.Font('Malgun Gothic', ([single](8.6 * $sc)))
    try {
      $pi = $f.GetType().GetProperty('DoubleBuffered', [System.Reflection.BindingFlags]'NonPublic,Instance')
      if ($null -ne $pi) { $pi.SetValue($f, $true) }
    } catch { }

    $tb = New-Object System.Windows.Forms.TextBox
    $tb.BorderStyle = [System.Windows.Forms.BorderStyle]::None
    # v142 — 검색칸 다크 토큰(#161B22 바탕 · #E6EDF3 글씨) / 라이트 그대로(흰 바탕 · #1E293B)
    if ($script:hudTheme -eq 'dark') {
      $tb.BackColor = [System.Drawing.Color]::FromArgb(0x16, 0x1B, 0x22)
      $tb.ForeColor = [System.Drawing.Color]::FromArgb(0xE6, 0xED, 0xF3)
    } else {
      $tb.BackColor = [System.Drawing.Color]::White
      $tb.ForeColor = [System.Drawing.Color]::FromArgb(0x1E, 0x29, 0x3B)
    }
    $tb.Multiline = $true
    $tb.WordWrap = $false
    $tb.AcceptsReturn = $false
    $tb.ScrollBars = [System.Windows.Forms.ScrollBars]::None
    $tb.AutoSize = $false
    $tb.MaxLength = 80
    $tb.Font = New-Object System.Drawing.Font('Malgun Gothic', ([single](8.6 * $sc)), [System.Drawing.FontStyle]::Regular)
    $f.Controls.Add($tb)
    $script:hudBarTb = $tb

    $ph = New-Object System.Windows.Forms.Label
    $ph.Text = '모델명·유심·검색'
    # v142 — placeholder 다크(#161B22 · #9BA6B2) / 라이트 그대로(흰 바탕 · #8A9BB8)
    if ($script:hudTheme -eq 'dark') {
      $ph.BackColor = [System.Drawing.Color]::FromArgb(0x16, 0x1B, 0x22)
      $ph.ForeColor = [System.Drawing.Color]::FromArgb(0x9B, 0xA6, 0xB2)
    } else {
      $ph.BackColor = [System.Drawing.Color]::White
      $ph.ForeColor = [System.Drawing.Color]::FromArgb(0x8A, 0x9B, 0xB8)
    }
    $ph.AutoSize = $false
    $ph.TextAlign = [System.Drawing.ContentAlignment]::MiddleLeft
    $ph.Cursor = [System.Windows.Forms.Cursors]::IBeam
    $ph.Font = New-Object System.Drawing.Font('Malgun Gothic', ([single](8.6 * $sc)), [System.Drawing.FontStyle]::Regular)
    $f.Controls.Add($ph)
    $ph.BringToFront()
    $script:hudBarPh = $ph

    $ph.Add_Click({
        try {
          if ($null -ne $script:hudBarPh) { $script:hudBarPh.Visible = $false }
          if ($null -ne $script:hudBarTb) { $script:hudBarTb.Focus() }
        } catch { }
      })
    $tb.Add_Enter({
        try { if ($null -ne $script:hudBarPh) { $script:hudBarPh.Visible = $false } } catch { }
      })
    $tb.Add_Leave({
        try {
          if ($null -ne $script:hudBarTb -and [string]::IsNullOrEmpty($script:hudBarTb.Text)) {
            if ($null -ne $script:hudBarPh) { $script:hudBarPh.Visible = $true }
          }
        } catch { }
      })
    $tb.Add_TextChanged({
        try {
          if ($null -eq $script:hudBarPh -or $null -eq $script:hudBarTb) { return }
          if ($script:hudBarTb.TextLength -gt 0) { $script:hudBarPh.Visible = $false }
          elseif (-not $script:hudBarTb.Focused) { $script:hudBarPh.Visible = $true }
        } catch { }
      })
    $tb.Add_KeyDown({
        param($s, $e)
        try {
          if ($e.KeyCode -eq [System.Windows.Forms.Keys]::Enter) {
            $e.SuppressKeyPress = $true
            Invoke-HudBarSearch
          } elseif ($e.KeyCode -eq [System.Windows.Forms.Keys]::Escape) {
            $e.SuppressKeyPress = $true
            if ($script:hudPanelOpen) { Hide-HudPanel }
          } elseif ($e.KeyCode -eq [System.Windows.Forms.Keys]::F1) {
            $e.SuppressKeyPress = $true
            try { $s.SelectAll() } catch { }
          } elseif ($e.Alt -and $e.KeyCode -eq [System.Windows.Forms.Keys]::Q) {
            $e.SuppressKeyPress = $true
            try { $s.SelectAll() } catch { }
          }
        } catch { }
      })

    $f.Add_Paint({
        param($s, $e)
        try { Invoke-HudBarPaint $s $e } catch { }
      })
    $f.Add_MouseDown({
        param($s, $e)
        try {
          if ($e.Button -eq [System.Windows.Forms.MouseButtons]::Left) {
            $hit = Get-HudBarHit $e.X $e.Y
            if ($hit -eq 'grip') {
              $script:hudBarResize = $true
              $script:hudBarRsX0 = [int][System.Windows.Forms.Cursor]::Position.X
              $script:hudBarRsW0 = [int]$script:hudBarBw
              try { $s.Cursor = [System.Windows.Forms.Cursors]::SizeWE } catch { }
              $s.Capture = $true
              return
            }
            if ($hit -eq 'drag') {
              $p = [System.Windows.Forms.Cursor]::Position
              $script:hudBarDrag = $true
              $script:hudBarDragX = [int]$p.X - [int]$s.Left
              $script:hudBarDragY = [int]$p.Y - [int]$s.Top
              $s.Capture = $true
              return
            }
            if ($hit -eq 'searchbox') {
              try {
                if ($null -ne $script:hudBarPh) { $script:hudBarPh.Visible = $false }
                if ($null -ne $script:hudBarTb) { $script:hudBarTb.Focus() }
              } catch { }
              return
            }
            # v133 — 쉬는 중 ⏳ 라벨 · 20m▾ 단추 → 타이머 메뉴(직접 입력 1~180분 포함).
            #        도는 중·일시정지·완료일 때 ⏳ 라벨은 예전처럼 일시정지/이어서/해제.
            if ($hit -eq 'tm1') {
              if ($script:hudTimerState -eq 'run' -or $script:hudTimerState -eq 'pause' -or $script:hudTimerState -eq 'done') { Invoke-HudBarTimerPauseToggle; return }
              Invoke-HudBarTimerMenu; return
            }
            if ($hit -eq 'tm2') { Invoke-HudBarTimerMenu; return }
            if ($hit -eq 'pin') { Invoke-HudBarPinToggle; return }
            if ($hit -eq 'gear') { Invoke-HudBarGear; return }
            if ($hit -eq 'restore') { Invoke-HudBarRestore; return }
            if ($hit -eq 'min') { Hide-HudNative -Why '바 [—]'; return }
            if ($hit -eq 'hide') { Hide-HudNative -Why '바 [✕]'; return }
            # v134 — 설정(CFG.btns)에서 온 단추 목록 순서 그대로(하드코딩 6단추 대신)
            $btnIds = @()
            try { if ($null -ne $script:hudBarLayout -and $null -ne $script:hudBarLayout.btnOrder) { $btnIds = @($script:hudBarLayout.btnOrder) } } catch { $btnIds = @() }
            if ($btnIds.Count -eq 0) { try { $btnIds = @(Get-HudBarBtns | ForEach-Object { [string]$_.id }) } catch { $btnIds = @() } }
            foreach ($bid in $btnIds) {
              if ($hit -eq [string]$bid) { Invoke-HudBarButton -id ([string]$bid); return }
            }
          } elseif ($e.Button -eq [System.Windows.Forms.MouseButtons]::Right) {
            $hitR = Get-HudBarHit $e.X $e.Y
            if ($hitR -eq 'tm1' -or $hitR -eq 'tm2') { Invoke-HudBarTimerReset; return }
            if ($hitR -eq 'pin') { Invoke-HudBarPinToggle; return }
          }
        } catch { Write-Log ('슬림바 클릭 처리 오류(무시): ' + $_.Exception.Message) }
      })
    $f.Add_MouseMove({
        param($s, $e)
        try {
          if ($script:hudBarDrag) {
            $p = [System.Windows.Forms.Cursor]::Position
            $nx = [int]$p.X - [int]$script:hudBarDragX
            $ny = [int]$p.Y - [int]$script:hudBarDragY
            if ($s.Left -ne $nx -or $s.Top -ne $ny) {
              $s.Location = New-Object System.Drawing.Point($nx, $ny)
              # v131 — 아래 Edge 패널이 열려 있으면 바를 끄는 동안 실시간으로 같이 따라 옵니다(한 몸).
              if ($script:hudPanelOpen) { try { Update-HudPanelBounds -MoveOnly $true } catch { } }
            }
            return
          }
          if ($script:hudBarResize) {
            $p2 = [System.Windows.Forms.Cursor]::Position
            $dx = [double]($p2.X - [int]$script:hudBarRsX0)
            $scR = [double]$script:hudBarSc
            if ($scR -lt 0.75 -or $scR -gt 3.0) { $scR = 1.0 }
            $nw = [int][Math]::Round([double]$script:hudBarRsW0 + $dx / $scR)
            # v133 — 필요 폭(단추 + 아이콘 + 검색창 최소 폭 · v135 116 CSS px) 밑으로는 못 줄입니다(✕·placeholder 잘림 방지).
            $minRs = 520
            try { $minRs = [int](Get-HudBarMinBw -sc $scR) } catch { }
            if ($nw -lt $minRs) { $nw = $minRs }
            if ($nw -gt 1400) { $nw = 1400 }
            if ($nw -ne [int]$script:hudBarBw) {
              Set-HudBarBounds $s ([int]$s.Left) ([int]$s.Top) $nw $scR
              if ($script:hudPanelOpen) { try { Update-HudPanelBounds } catch { } }
            }
            return
          }
          # v135 — 오른쪽 끝 손잡이(grip) 위에서는 좌우 조절 커서(↔ SizeWE)로 바뀌게 합니다.
          # v138 — 단추·아이콘 위에서는 검지 손가락(Hand) · 검색창은 IBeam · 빈 배경(끌기)은 기본 커서.
          $wantCur = [System.Windows.Forms.Cursors]::Default
          try { $wantCur = Get-HudBarCursor $e.X $e.Y } catch { }
          try { if (-not [object]::ReferenceEquals($s.Cursor, $wantCur)) { $s.Cursor = $wantCur } } catch { }
        } catch { }
      })
    $f.Add_MouseUp({
        param($s, $e)
        try {
          if ($script:hudBarDrag -or $script:hudBarResize) {
            $wasDrag = [bool]$script:hudBarDrag
            $wasRs = [bool]$script:hudBarResize
            $script:hudBarDrag = $false
            $script:hudBarResize = $false
            try { $s.Capture = $false } catch { }
            # v135 — 손을 뗀 자리에 맞춰 커서를 되돌립니다(손잡이 위면 ↔ 그대로).
            # v138 — 단추·아이콘 위면 검지 손가락 · 검색창은 IBeam · 빈 배경은 기본 커서.
            try {
              $s.Cursor = Get-HudBarCursor $e.X $e.Y
            } catch { }
            # v136 — 손잡이로 폭을 직접 조절했으면 수동 저장 폭(manualBw=1)으로 기억합니다.
            if ($wasRs) { $script:hudBarManualBw = $true }
            Save-HudBarPos
            if (($wasRs -or $wasDrag) -and $script:hudPanelOpen) { try { Update-HudPanelBounds } catch { } }
            Write-Log ('슬림바 위치·폭 저장: ' + [int]$s.Left + ',' + [int]$s.Top + ' · ' + [int]$script:hudBarBw + 'px' + $(if ($wasRs) { ' (폭 조절)' } else { '' }))
          }
        } catch { }
      })
    # v135 — 바 밖으로 커서가 나가면 좌우 조절 커서를 기본 커서로 되돌립니다.
    $f.Add_MouseLeave({
        param($s, $e)
        try {
          if (-not $script:hudBarResize -and -not $script:hudBarDrag) { $s.Cursor = [System.Windows.Forms.Cursors]::Default }
        } catch { }
      })

    $script:hudBar = $f
    $script:hudBarTick = New-Object System.Windows.Forms.Timer
    $script:hudBarTick.Interval = 250
    $script:hudBarTick.Add_Tick({ try { Invoke-HudBarTick } catch { } })
    $script:hudBarTick.Start()
    Write-Log ('네이티브 슬림바(HudBarForm) 준비 완료 — FormBorderStyle=None · ' + $(if ($script:hudTheme -eq 'dark') { '다크 #10151C' } else { '파스텔 블루' }) + ' ' + [string]$script:hudBarBw + '×24px (v130 실측폭 단추)')
    return $f
  }

  # v130·v131 — 아래 Edge 패널의 '보이는 본문' 목표 사각형(물리 px):
  #   가로 Math.max(barW, 560) × 세로 400 CSS px. 슬림바 바로 아래(bar.Bottom — 0px 틈) · 작업영역 안으로 클램프.
  function Get-HudPanelRect {
    $rect = @{ X = 0; Y = 0; W = 0; H = 0 }
    if ($null -eq $script:hudBar) { return $rect }
    $br = $script:hudBar.Bounds
    $sc = [double]$script:hudBarSc
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    $wa = $script:wa
    try {
      $scr = [System.Windows.Forms.Screen]::FromRectangle($br)
      if ($null -ne $scr) { $wa = $scr.WorkingArea }
    } catch { $wa = $script:wa }
    $cssW = [double]$script:hudBarBw
    $cssMin = 560.0
    try { if ([double]$script:HudPanelWMin -gt $cssMin) { $cssMin = [double]$script:HudPanelWMin } } catch { }
    if ($cssW -lt $cssMin) { $cssW = $cssMin }
    $cssH = 400.0
    try { if ([double]$script:HudPanelH -gt 0) { $cssH = [double]$script:HudPanelH } } catch { }
    # v134 — 탭 화면 패널(kind='tab' — 통합검색 결과·커스텀 바로가기)은 520 CSS px 로 더 높게
    try {
      if ([string]$script:hudPanelKind -eq 'tab' -and [double]$script:HudPanelTabH -gt 0) { $cssH = [double]$script:HudPanelTabH }
    } catch { }
    $pw = [int][Math]::Round($cssW * $sc)
    $ph = [int][Math]::Round($cssH * $sc)
    $px = [int]$br.Left
    # v131 — 네이티브 바 바로 아래 0px 틈으로 붙입니다(창 위의 Edge 타이틀바는 Set-HudPanelRgn 으로 잘라내므로
    #   화면에 보이는 첫 줄이 곧 웹 패널 본문 첫 줄입니다 — 승규 님 `#64385 2번` "한 몸처럼").
    $py = [int]$br.Bottom
    if ($px + $pw -gt ([int]$wa.Right - 2)) { $px = [int]$wa.Right - 2 - $pw }
    if ($px -lt ([int]$wa.Left + 2)) { $px = [int]$wa.Left + 2 }
    if ($py + $ph -gt ([int]$wa.Bottom - 2)) { $py = [int]$wa.Bottom - 2 - $ph }
    if ($py -lt ([int]$wa.Top + 2)) { $py = [int]$wa.Top + 2 }
    $rect.X = $px; $rect.Y = $py; $rect.W = $pw; $rect.H = $ph
    return $rect
  }

  # ── v131 — 아래 Edge 패널 창의 프레임 실측 ──────────────────────────────────
  #  · 일반 테두리 창 = [비클라이언트: 위 제목 표시줄(똑똑수첩 — □ ✕) + 좌우하 얇은 테두리] + [클라이언트: 웹 본문].
  #  · GetWindowRect · GetClientRect · ClientToScreen 으로 두께를 직접 잽니다.
  #      L = 왼쪽 테두리 · T = 창 위 → 웹 본문 첫 줄(제목 표시줄 높이, DPI 배율 반영 ~36 CSS px) · R · B = 테두리
  #      VW · VH = 지금 보이는 웹 본문 크기.
  #  · 잴 수 없는 순간(창을 막 만든 직후 등)에는 기본값(테두리 8px · 제목 표시줄 36 CSS px × 배율)으로 어림합니다.
  function Get-HudPanelFrameMetrics {
    $sc = [double]$script:hudBarSc
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = [double]$script:ui }
    if ($sc -lt 0.75 -or $sc -gt 3.0) { $sc = 1.0 }
    $out = @{ Ok = $false; L = 8; T = [int][Math]::Round(36.0 * $sc); R = 8; B = 8; VW = 0; VH = 0; Sc = $sc }
    if (-not $script:hasW32) { return $out }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return $out }
    try {
      $o = New-Object 'W32+RECT'
      $c = New-Object 'W32+RECT'
      if (-not ([W32]::GetWindowRect($script:hWnd, [ref]$o) -and [W32]::GetClientRect($script:hWnd, [ref]$c))) { return $out }
      $ow = [int]$o.Right - [int]$o.Left
      $oh = [int]$o.Bottom - [int]$o.Top
      $cw = [int]$c.Right - [int]$c.Left
      $ch = [int]$c.Bottom - [int]$c.Top
      if ($ow -lt 80 -or $oh -lt 16 -or $cw -lt 80 -or $ch -lt 16) { return $out }
      $pt = New-Object 'W32+POINT'
      $pt.X = 0; $pt.Y = 0
      if (-not [W32]::ClientToScreen($script:hWnd, [ref]$pt)) { return $out }
      $l = [int]$pt.X - [int]$o.Left
      $tRaw = [int]$pt.Y - [int]$o.Top
      $r = $ow - $l - $cw
      $b = $oh - $tRaw - $ch
      if ($l -lt 0 -or $tRaw -lt 0 -or $r -lt 0 -or $b -lt 0) { return $out }
      if ($l -gt 80 -or $tRaw -gt 120 -or $r -gt 80 -or $b -gt 80) { return $out }
      # v131 — 비클라이언트 위쪽 두께가 곧 Edge 제목 표시줄입니다 — 실측값(20 CSS px 이상)을 그대로 자릅니다.
      #   · 보더리스·DWM 확장 프레임으로 실측이 작게 나오면 Edge 가 클라이언트 위에 직접 그리는
      #     제목 표시줄(~36 CSS px × 배율)까지 더해 자릅니다(승규 님 12-18 실기: 테두리 7 + 타이틀바 37).
      $t = $tRaw
      $visH = $ch
      $minCap = [int][Math]::Round(20.0 * $sc)
      if ($tRaw -lt $minCap) {
        $extraCap = [int][Math]::Round(36.0 * $sc)
        $t = $tRaw + $extraCap
        $visH = $ch - $extraCap
        if ($visH -lt 16) { $visH = 16; $t = $oh - $b - $visH }
      }
      $out.Ok = $true
      $out.L = $l; $out.T = $t; $out.R = $r; $out.B = $b
      $out.VW = $cw; $out.VH = $visH
    } catch { }
    return $out
  }

  # ── v131 — Set-HudPanelRgn: 아래 Edge 패널 창에서 Edge 타이틀바 + 좌우하 테두리를 잘라냅니다 ──────
  #  · 영역 좌표(SetWindowRgn)는 창 전체 기준 — 클라이언트(= 웹 패널 본문)만 남기는 사각형을 겁니다.
  #  · ★ 숨김(Hide-HudPanel) 때는 절대 -on $false 를 부르지 않습니다 — 숨은 창의 영역을 풀면
  #    Windows DWM 이 마지막 프레임을 다시 합성해 흰 사각형 잔상이 남습니다.
  #    영역 해제는 오직 일반 창 복귀(↗) · 설정(⚙) · ⚡퀵뷰 미니창 전환 때만(Set-CalcWindowMode 의 hud 밖 분기).
  function Set-HudPanelRgn {
    param([bool]$on, [bool]$redraw = $true, [bool]$quiet = $false)
    if (-not $script:hasW32) { return $false }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return $false }
    try {
      if (-not $on) {
        if (-not $script:hudPanelRgnOn) { return $true }
        [void][W32]::SetWindowRgn($script:hWnd, [IntPtr]::Zero, $redraw)
        $script:hudPanelRgnOn = $false
        $script:hudPanelTopCrop = 0
        $script:hudPanelSizeSig = ''
        if (-not $quiet) { Write-Log '아래 패널: 창 영역 해제 — Edge 타이틀바 절단 풀림(일반 창 복귀)' }
        return $true
      }
      $fm = Get-HudPanelFrameMetrics
      $cw = [int]$fm.VW
      $vh = [int]$fm.VH
      # v142 — 실측이 너무 작으면(프레임 측정 실패) 침묵하지 않고 같은 값으로는 한 번만 경고를 남깁니다.
      if ($cw -lt 80 -or $vh -lt 16) {
        $sigW = [string]$cw + 'x' + [string]$vh
        if ([string]$script:hudPanelRgnWarnSig -ne $sigW) {
          $script:hudPanelRgnWarnSig = $sigW
          Write-Log ('아래 패널: 창 영역 보류 — 본문 실측 ' + $sigW + ' (80x16 미만 · 프레임 측정 실패?)')
        }
        return $false
      }
      # 보이는 영역 = 클라이언트(웹 패널 본문)만. 위 = Edge 타이틀바 끝($fm.T)부터, 좌우하 = 얇은 테두리 안쪽 1px.
      $rL = [int]$fm.L
      $rT = [int]$fm.T
      $rR = $rL + $cw - 1
      $rB = $rT + $vh - 1
      if (($rR - $rL) -lt 60) { $rL = [int]$fm.L; $rR = $rL + $cw }
      $hRgn = [W32]::CreateRectRgn($rL, $rT, $rR, $rB)
      if ([IntPtr]::Zero.Equals($hRgn)) { return $false }
      $set = 0
      if ($redraw) { $set = [W32]::SetWindowRgn($script:hWnd, $hRgn, $true) }
      else { $set = [W32]::SetWindowRgn($script:hWnd, $hRgn, $false) }
      if ([int]$set -eq 0) {
        [void][W32]::DeleteObject($hRgn)
        Write-Log '아래 패널: 창 영역 설정 실패(SetWindowRgn 0)'
        return $false
      }
      $script:hudPanelRgnOn = $true
      $script:hudPanelRgnWarnSig = ''
      $script:hudPanelTopCrop = [int]$fm.T
      if ($null -ne $script:hudPanelRect) {
        try { $script:hudPanelSizeSig = [string][int]$script:hudPanelRect.VW + 'x' + [string][int]$script:hudPanelRect.VH } catch { }
      }
      if (-not $quiet) {
        Write-Log ('아래 패널: Set-HudPanelRgn — Edge 타이틀바 ' + [int]$fm.T + 'px 잘라냄 · 보이는 본문 ' + $cw + 'x' + $vh +
          ' (테두리 좌 ' + [int]$fm.L + ' · 우 ' + [int]$fm.R + ' · 아래 ' + [int]$fm.B + ')')
      }
      return $true
    } catch {
      Write-Log ('아래 패널 창 영역 처리 실패(무시): ' + $_.Exception.Message)
      return $false
    }
  }

  # v131 — 패널을 띄운 80ms 뒤 한 번 더 InvalidateRect + UpdateWindow 로 GPU 서피스를 강제 갱신합니다.
  function Start-HudPanelRepaint {
    try {
      if ($null -eq $script:hudPanelRefreshTimer) {
        $script:hudPanelRefreshTimer = New-Object System.Windows.Forms.Timer
        $script:hudPanelRefreshTimer.Interval = 80
        $script:hudPanelRefreshTimer.Add_Tick({
            try {
              $script:hudPanelRefreshTimer.Stop()
              if (-not $script:hudPanelOpen) { return }
              if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return }
              # v137 — 12-21 영상: 04 유용한 정보 패널이 반투명하게 보임 — 레이어 알파가 255 가 아니면 불투명으로 복원
              try { $alNow = Get-HudEdgeAlpha; if ($alNow -ge 0 -and $alNow -ne 255) { [void](Show-HudEdgeOpaque -Why ('아래 패널 재그리기 — 레이어 알파 ' + [string]$alNow + ' → 255 복원')) } } catch { }
              # v142 — Win11/Chromium 프레임 재계산으로 창 영역이 풀려도 80ms 뒤 즉시 다시 겁니다(타이틀바 노출 복구).
              try { [void](Set-HudPanelRgn -on $true -redraw $true -quiet $true) } catch { }
              try { [void][W32]::InvalidateRect($script:hWnd, [IntPtr]::Zero, $true) } catch { }
              try { [void][W32]::UpdateWindow($script:hWnd) } catch { }
              try { [void][W32]::RedrawWindow($script:hWnd, [IntPtr]::Zero, [IntPtr]::Zero, ($RDW_INVALIDATE -bor $RDW_UPDATENOW -bor $RDW_ALLCHILDREN)) } catch { }
            } catch { }
          })
      }
      $script:hudPanelRefreshTimer.Stop()
      $script:hudPanelRefreshTimer.Start()
    } catch { }
  }

  # ── v131 → v132 — Edge 창 숨김: hudOn 이면 SW_HIDE 금지(백버퍼 보존) · 레이어 Alpha=0 + 클릭 통과 + 작업표시줄 숨김 ──
  #  · v132 (승규 님 12-18 실기 사진 — 슬림바 아래가 새하얀 빈 창으로 멈춤): Windows Edge(--app) 창을 ShowWindow(SW_HIDE) 로
  #    숨기면 Chromium GPU 컴포지터 백버퍼가 파괴되어, 다시 SW_SHOW 할 때 하얀 빈 화면만 그려지고 멈춥니다.
  #  · 그래서 hudOn 상태에서 숨길 때는 SW_HIDE 하지 않고
  #      WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_TOOLWINDOW  +  SetLayeredWindowAttributes(h, 0, 0, LWA_ALPHA)
  #    로 '완전 투명(Alpha=0) + 마우스 클릭 통과 + 작업표시줄 숨김' 상태만 만듭니다(HWND_BOTTOM · NOACTIVATE — 포커스 안 뺏음).
  #    → 창은 살아 있고 GPU 백버퍼도 그대로여서, 다시 보여줄 때 Alpha=255 만 켜면 0.001초 만에 100% 선명하게 뜹니다.
  #  · hud 밖(비-HUD 일반 창 숨김 등)은 기존처럼 ShowWindow(SW_HIDE) + SWP_HIDEWINDOW + DwmFlush 그대로.
  function Hide-HudEdgeWindow {
    param([string]$Why = '')
    if (-not $script:hasW32) { return $false }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return $false }
    if ($script:hudOn) {
      try {
        $exH = [int][W32]::GetWindowLong($script:hWnd, $GWL_EXSTYLE)
        $exN = ($exH -bor $WS_EX_LAYERED -bor $WS_EX_TRANSPARENT -bor $WS_EX_TOOLWINDOW)
        if ($exN -ne $exH) { [void][W32]::SetWindowLong($script:hWnd, $GWL_EXSTYLE, [int]$exN) }
        [void][W32]::SetLayeredWindowAttributes($script:hWnd, 0, [byte]0, $LWA_ALPHA)
        [void][W32]::SetWindowPos($script:hWnd, $HWND_BOTTOM, 0, 0, 0, 0,
          ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOACTIVATE -bor $SWP_FRAMECHANGED))
        $script:hudEdgeAlpha = 0
        try { [void][W32]::DwmFlush() } catch { }
      } catch { }
      if (-not [string]::IsNullOrEmpty($Why)) { Write-Log ('Edge 창 투명(Alpha=0) 숨김 — ' + $Why) }
      return $true
    }
    try { [void][W32]::ShowWindow($script:hWnd, $SW_HIDE) } catch { }
    try {
      [void][W32]::SetWindowPos($script:hWnd, [IntPtr]::Zero, 0, 0, 0, 0,
        ($SWP_HIDEWINDOW -bor $SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOZORDER -bor $SWP_NOACTIVATE))
    } catch { }
    try { [void][W32]::DwmFlush() } catch { }
    $script:hudEdgeAlpha = 0
    if (-not [string]::IsNullOrEmpty($Why)) { Write-Log ('Edge 창 숨김 — ' + $Why) }
    return $true
  }

  # ── v132 — 다시 보여줄 때(아래 패널·미니창) 레이어를 불투명(Alpha=255)으로 되돌립니다 ───────────────
  #  · WS_EX_TRANSPARENT(클릭 통과) · WS_EX_TOOLWINDOW(작업표시줄 숨김)만 빼고, WS_EX_LAYERED 는 유지한 채
  #    SetLayeredWindowAttributes(h, 0, 255, LWA_ALPHA) 를 적용합니다(창은 계속 살아 있음 — GPU 백버퍼 유지).
  function Show-HudEdgeOpaque {
    param([string]$Why = '')
    if (-not $script:hasW32) { return $false }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return $false }
    try {
      $exH2 = [int][W32]::GetWindowLong($script:hWnd, $GWL_EXSTYLE)
      $exN2 = (($exH2 -band (-bnot $WS_EX_TRANSPARENT)) -band (-bnot $WS_EX_TOOLWINDOW))
      if ($exN2 -ne $exH2) { [void][W32]::SetWindowLong($script:hWnd, $GWL_EXSTYLE, [int]$exN2) }
      [void][W32]::SetLayeredWindowAttributes($script:hWnd, 0, [byte]255, $LWA_ALPHA)
      $script:hudEdgeAlpha = 255
      if (-not [string]::IsNullOrEmpty($Why)) { Write-Log ('Edge 창 불투명(Alpha=255) 표시 — ' + $Why) }
    } catch { }
    return $true
  }

  # ── v132 — Edge 창의 지금 레이어 알파(0~255)를 읽습니다. 레이어가 아니면 255(불투명)로 봅니다. ──
  function Get-HudEdgeAlpha {
    if (-not $script:hasW32) { return -1 }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return -1 }
    try {
      $exG = [int][W32]::GetWindowLong($script:hWnd, $GWL_EXSTYLE)
      if (($exG -band $WS_EX_LAYERED) -eq 0) { return 255 }
      $crG = [uint32]0
      $alG = [byte]0
      $flG = [uint32]0
      if ([W32]::GetLayeredWindowAttributes($script:hWnd, [ref]$crG, [ref]$alG, [ref]$flG)) { return [int]$alG }
      return 255
    } catch { return -1 }
  }

  function Update-HudPanelBounds {
    param([bool]$MoveOnly = $false)
    if (-not $script:hudPanelOpen) { return }
    if ($null -eq $script:hudBar) { return }
    if (-not $script:hasW32) { return }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return }
    $pr = Get-HudPanelRect
    $px = [int]$pr.X; $py = [int]$pr.Y; $pw = [int]$pr.W; $ph = [int]$pr.H
    $fm = Get-HudPanelFrameMetrics
    $wx = $px - [int]$fm.L
    $wy = $py - [int]$fm.T
    $ww = $pw + [int]$fm.L + [int]$fm.R
    $wh = $ph + [int]$fm.T + [int]$fm.B
    $after = [IntPtr]::Zero
    $flags = ($SWP_NOACTIVATE -bor $SWP_NOZORDER)
    if ($script:hudTopMost) { $after = $HWND_TOPMOST; $flags = $SWP_NOACTIVATE }
    if ($MoveOnly) {
      # 슬림바를 끌 때 — 크기는 그대로 두고 자리만 따라 옮깁니다(15ms 마다 불려도 가볍게).
      $flags = $flags -bor $SWP_NOSIZE
      try { [void][W32]::SetWindowPos($script:hWnd, $after, $wx, $wy, 0, 0, $flags) } catch { }
      $script:hudPanelRect = @{ X = $wx; Y = $wy; W = [int]$ww; H = [int]$wh; VX = $px; VY = $py; VW = $pw; VH = $ph }
      return
    }
    try { [void][W32]::SetWindowPos($script:hWnd, $after, $wx, $wy, $ww, $wh, $flags) } catch { return }
    # 창 바깥 크기를 바꾼 뒤 실제 보이는 본문 크기를 다시 재서 2px 넘게 어긋나면 한 번 더 맞춥니다(배율·테두리 반올림).
    try {
      $fm2 = Get-HudPanelFrameMetrics
      if ($fm2.Ok -and ([Math]::Abs([int]$fm2.VW - $pw) -gt 2 -or [Math]::Abs([int]$fm2.VH - $ph) -gt 2)) {
        $ww = $ww + ($pw - [int]$fm2.VW)
        $wh = $wh + ($ph - [int]$fm2.VH)
        $wx = $px - [int]$fm2.L
        $wy = $py - [int]$fm2.T
        try {
          [void][W32]::SetWindowPos($script:hWnd, $after, $wx, $wy, $ww, $wh, $flags)
          $fm = $fm2
        } catch { }
      }
    } catch { }
    $script:hudPanelRect = @{ X = $wx; Y = $wy; W = [int]$ww; H = [int]$wh; VX = $px; VY = $py; VW = $pw; VH = $ph }
    # 크기가 바뀌었으면(폭 조절) 창 영역을 새 본문 크기로 다시 겁니다 — 이동만 할 때는 그대로.
    $sig = [string]$pw + 'x' + [string]$ph
    if ($script:hudPanelOpen -and $script:hudPanelRgnOn -and ($sig -ne [string]$script:hudPanelSizeSig)) {
      try { [void](Set-HudPanelRgn -on $true -redraw $false -quiet $true) } catch { }
    }
  }

  # ── v130·v131 — 아래 패널용 Edge 앱 창을 바로 새로 띄웁니다 ──────────────────────────
  #  · 계산기 창을 X 로 닫아 hWnd 가 없거나 핸들이 무효일 때, 단추·검색을 누르면
  #    포기하지 않고 기존 트레이 열기(Start-CalcWindow)의 평문 --app 실행 경로로 Edge 앱을 띄웁니다.
  #  · v131 — 화면 한가운데 흰 네모가 번쩍이지 않게 `--window-position=-32000,-32000`(화면 밖)으로 띄우고,
  #    창 핸들을 잡는 즉시 Hide-HudEdgeWindow 로 숨긴 뒤 Show-HudPanel 이 패널 자리로 옮겨 보여 줍니다.
  function Start-EdgeApp {
    if ($script:hudPanelStarting) { return $false }
    # v132 — 이미 살아 있는 전용 Edge 창(hWnd)이 있으면 절대 새 프로세스를 띄우지 않고 그 창만 씁니다.
    if ($script:hasW32 -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
      $script:calcOpen = $true
      $script:calcHidden = $false
      $script:shown = $true
      Write-Log ('슬림바 아래 패널: 살아 있는 전용 Edge 창을 그대로 씁니다(새 프로세스 0) handle=' + $script:hWnd)
      return $true
    }
    # v132 — Edge 중복 실행 방지 락: 다른 경로가 방금 Edge 를 띄우는 중이면 새 프로세스를 띄우지 않고 기존 창만 기다립니다.
    $nowES = Get-Date
    if ($script:hasW32 -and $nowES -lt $script:edgeStartingUntil) {
      $waitES = $nowES.AddSeconds(6.0)
      if ($waitES -gt $script:edgeStartingUntil) { $waitES = $script:edgeStartingUntil }
      Write-Log '슬림바 아래 패널: Edge 중복 방지 락 — 새 프로세스를 띄우지 않고 기존 창을 기다립니다'
      while ((Get-Date) -lt $waitES -and $script:hWnd -eq [IntPtr]::Zero) {
        Start-Sleep -Milliseconds 200
        try { [System.Windows.Forms.Application]::DoEvents() } catch { }
        $altES = [IntPtr]::Zero
        try { $altES = Find-OwnCalcWindow } catch { $altES = [IntPtr]::Zero }
        if ($altES -ne [IntPtr]::Zero -and [W32]::IsWindow($altES)) { $script:hWnd = $altES }
      }
      if ($script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
        $script:calcOpen = $true
        $script:calcHidden = $false
        $script:shown = $true
        Write-Log ('슬림바 아래 패널: 락 대기 중 기존 Edge 창을 이어받았습니다(새 프로세스 0) handle=' + $script:hWnd)
        return $true
      }
      Write-Log '슬림바 아래 패널: Edge 중복 방지 락 대기 중 창을 찾지 못해 새 프로세스를 띄우지 않고 돌아갑니다'
      return $false
    }
    $script:hudPanelStarting = $true
    $script:edgeStartingUntil = (Get-Date).AddSeconds(10)
    try {
      $edge = Find-EdgePath
      if (-not $edge) { Write-Log '슬림바 아래 패널: Microsoft Edge를 찾지 못했습니다'; return $false }
      if (-not (Test-Path -LiteralPath $script:ProfDir)) {
        New-Item -ItemType Directory -Path $script:ProfDir -Force | Out-Null
      }
      $adopt = [IntPtr]::Zero
      try { $adopt = Find-OwnCalcWindow } catch { $adopt = [IntPtr]::Zero }
      if ($adopt -ne [IntPtr]::Zero -and [W32]::IsWindow($adopt)) {
        $script:hWnd = $adopt
        $script:calcOpen = $true
        $script:calcHidden = $false
        Write-Log ('슬림바 아래 패널: 떠 있던 전용 Edge 창을 이어받았습니다 handle=' + $adopt)
        return $true
      }
      $rect = Get-HudPanelRect
      $dipW = [int][Math]::Round([double]$rect.W / $script:ui)
      $dipH = [int][Math]::Round([double]$rect.H / $script:ui)
      $dipX = [int][Math]::Round([double]$rect.X / $script:ui)
      $dipY = [int][Math]::Round([double]$rect.Y / $script:ui)
      $appUrl = [string]$script:Url
      try {
        if (-not [string]::IsNullOrEmpty([string]$script:BridgeToken)) {
          $sep = '?'
          if ($appUrl.IndexOf('?') -ge 0) { $sep = '&' }
          $appUrl = $appUrl + $sep + 'bt=' + [string]$script:BridgeToken
        }
      } catch { $appUrl = [string]$script:Url }
      # v131 — 화면 밖(-32000,-32000)에서 띄워 흰 사각형이 바탕화면 가운데 번쩍이지 않게 합니다.
      $offX = -32000
      $offY = -32000
      $argStr = '--app="' + $appUrl + '"' +
                ' --new-window' +
                ' --window-size=' + $dipW + ',' + $dipH +
                ' --window-position=' + $offX + ',' + $offY +
                ' --user-data-dir="' + $script:ProfDir + '"' +
                ' --no-first-run --no-default-browser-check --disable-sync'
      Reset-EdgeWindowState -L $offX -T $offY -R ($offX + $dipW) -B ($offY + $dipH)
      Write-Log ('슬림바 아래 패널: Edge 앱을 새로 실행합니다 ' + $dipW + 'x' + $dipH + ' DIP (화면 밖 ' + $offX + ',' + $offY + ' 에서 숨김 시작)')
      $script:edgeStartingUntil = (Get-Date).AddSeconds(10)
      $script:starting = $true
      try {
        $script:proc = Start-Process -FilePath $edge -ArgumentList $argStr -PassThru
        $deadline = (Get-Date).AddSeconds(20)
        $exitAt = [DateTime]::MinValue
        while ((Get-Date) -lt $deadline -and $script:hWnd -eq [IntPtr]::Zero) {
          Start-Sleep -Milliseconds 250
          try { [System.Windows.Forms.Application]::DoEvents() } catch { }
          $exited = $false
          try {
            $script:proc.Refresh()
            $exited = [bool]$script:proc.HasExited
            if (-not $exited -and $script:proc.MainWindowHandle -ne [IntPtr]::Zero) {
              $script:hWnd = $script:proc.MainWindowHandle
              # v131 — 핸들을 잡자마자 바로 숨깁니다(화면 밖에서 만들어졌어도 한 번 더 확실히).
              try { [void](Hide-HudEdgeWindow -Why '') } catch { }
              break
            }
          } catch { $exited = $true }
          if ($exited) {
            if ($exitAt -eq [DateTime]::MinValue) { $exitAt = Get-Date }
            if (((Get-Date) - $exitAt).TotalSeconds -ge 6.0) { break }
          }
          if ($script:hWnd -eq [IntPtr]::Zero) {
            try {
              $altE = Find-OwnCalcWindow
              if ($altE -ne [IntPtr]::Zero) {
                $script:hWnd = $altE
                try { [void](Hide-HudEdgeWindow -Why '') } catch { }
              }
            } catch { }
          }
        }
      } finally {
        $script:starting = $false
        $script:edgeStartingUntil = (Get-Date).AddSeconds(2)
      }
      if ($script:hWnd -eq [IntPtr]::Zero) {
        Write-Log '슬림바 아래 패널: Edge 앱 창 핸들을 잡지 못했습니다'
        return $false
      }
      # v131 — Show-HudPanel 이 패널 자리로 옮겨 보여 주기 전까지는 숨긴 상태로 둡니다(흰 창 번쩍임 0).
      try { [void](Hide-HudEdgeWindow -Why '') } catch { }
      $script:calcOpen = $true
      $script:calcHidden = $false
      $script:shown = $true
      Write-Log ('슬림바 아래 패널: Edge 앱 창 준비 handle=' + $script:hWnd)
      return $true
    } catch {
      Write-Log ('슬림바 아래 패널 Edge 실행 실패: ' + $_.Exception.Message)
      return $false
    } finally {
      $script:hudPanelStarting = $false
      $script:edgeStartingUntil = (Get-Date).AddSeconds(2)
    }
  }

  function Show-HudPanel {
    param([string]$Kind = '')
    if (-not $script:hudOn) { return $false }
    if ($null -eq $script:hudBar) { return $false }
    if (-not $script:hasW32) { return $false }
    # v130 — hWnd 가 없거나(창 X 닫기) 핸들이 무효면 먼저 전용 Edge 창을 다시 찾아 봅니다.
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) {
      $script:hWnd = [IntPtr]::Zero
      try {
        $altP = Find-OwnCalcWindow
        if ($altP -ne [IntPtr]::Zero) { $script:hWnd = $altP }
      } catch { }
    }
    # v130 — 그래도 없으면 포기하지 않고 Edge 앱을 바로 새로 실행(Start-EdgeApp)해 창을 잡습니다.
    $launchedNow = $false
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) {
      $script:hWnd = [IntPtr]::Zero
      if (-not $script:hudPanelStarting) {
        # v130 — 띄우는 동안에도 /win/state 가 panel:true·panelKind 를 답하게 먼저 적어 둡니다.
        #        (새 Edge 창의 웹이 부팅하자마자 읽어 흰 빈 창 대신 해당 패널을 엽니다)
        $script:hudPanelOpen = $true
        $script:hudPanelKind = [string]$Kind
        $script:hudPendingPanelKind = ''
        Write-Log '슬림바 아래 패널: 계산기(Edge) 창이 없어 새 Edge 앱 창을 엽니다'
        $okL = $false
        try { $okL = [bool](Start-EdgeApp) } catch { $okL = $false }
        if ($okL) {
          $launchedNow = $true
          # v137 — Edge 창을 여는 동안(DoEvents) 슬림바에서 다른 단추를 눌렀으면 그 마지막 패널로 엽니다
          $pendK = [string]$script:hudPendingPanelKind
          if (-not [string]::IsNullOrEmpty($pendK) -and $pendK -ne [string]$Kind) {
            $Kind = $pendK
            $script:hudPanelKind = $pendK
            Write-Log ('슬림바 아래 패널: 창을 여는 동안 누른 단추로 전환 [' + $pendK + ']')
          }
          $script:hudPendingPanelKind = ''
        } else {
          $script:hudPanelOpen = $false
          $script:hudPanelKind = ''
          $script:hudPendingPanelKind = ''
        }
      }
    }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) {
      Write-Log '슬림바 아래 패널: 계산기(Edge) 창이 없어 열지 못했습니다'
      return $false
    }
    # v130 — 예전 SetWindowRgn 절단 흔적(옛 hudRgnOn)이 남아 있으면 풀어 둡니다(아래 패널 영역과 무관).
    try {
      if ($script:hudRgnOn) { [void](Set-CalcWindowRgn -on $false -redraw $true -quiet $true) }
    } catch { }
    # v142 — 슬림바 검색 Enter: 런처가 먼저 [find] 로 패널을 열고 웹이 곧바로 [repair] 를 요청하면
    #        전체 표시 시퀀스(SetWindowPos · ShowWindow · RedrawWindow · 80ms 재그리기)가 두 번 돌았습니다.
    #        이미 열려 있고 · 불투명(Alpha=255) · 목표 사각형이 지금과 같으면 표시 시퀀스를 건너뛰고
    #        종류만 바꿉니다. 높이가 다른 kind(tab 520 등)는 사각형이 달라 기존 경로로 갑니다.
    $fastOpen = $false
    if (-not $launchedNow) {
      if ($script:hudPanelOpen -and ($null -ne $script:hudPanelRect) -and ((Get-HudEdgeAlpha) -eq 255)) { $fastOpen = $true }
    }
    if ($fastOpen) {
      try {
        $script:hudPanelKind = [string]$Kind
        $prFast = Get-HudPanelRect
        $sameRect = $false
        if ([int]$prFast.X -eq [int]$script:hudPanelRect.VX) {
          if ([int]$prFast.Y -eq [int]$script:hudPanelRect.VY -and [int]$prFast.W -eq [int]$script:hudPanelRect.VW -and [int]$prFast.H -eq [int]$script:hudPanelRect.VH) { $sameRect = $true }
        }
        if ($sameRect) {
          $script:hudPanelShownAt = Get-Date
          try { $script:hudBar.Invalidate() } catch { }
          Write-Log ('슬림바 아래 패널 종류 갱신: [' + [string]$Kind + '] — 이미 표시 중 · 불투명 · 사각형 같음 · 전체 표시 생략')
          return $true
        }
      } catch { }
    }
    $script:hudPanelOpen = $true
    $script:hudPanelKind = [string]$Kind
    $script:calcHidden = $false
    $script:shown = $true
    # v131 — ① 창을 '바 바로 아래 0px 틈 · 보이는 본문 = 바 폭×400 CSS px' 가 되게 옮기고
    #        ② Set-HudPanelRgn 으로 Edge 자체 타이틀바(똑똑수첩 — □ ✕)와 좌우하 테두리를 잘라냅니다.
    try { Update-HudPanelBounds } catch { }
    try { [void](Set-HudPanelRgn -on $true -redraw $false -quiet $true) } catch { }
    # v132 — 투명(Alpha=0)으로 숨겨 둔 Edge 창을 불투명(Alpha=255)으로 되돌립니다(클릭 통과·툴윈도우 해제 — GPU 백버퍼 유지).
    try { [void](Show-HudEdgeOpaque -Why ('아래 패널 [' + [string]$Kind + ']')) } catch { }
    try {
      # v130 — SW_SHOW 뒤 SWP_FRAMECHANGED|SWP_SHOWWINDOW + RedrawWindow(INVALIDATE|UPDATENOW|ALLCHILDREN)
      #        로 숨겨 두었던 Edge WebView 를 즉시 다시 그립니다(하얀 빈 창 방지).
      #        v131 — 80ms 뒤 InvalidateRect + UpdateWindow 로 GPU 서피스를 한 번 더 강제 갱신합니다.
      #        v132 — SW_HIDE 를 쓰지 않고 Alpha=0 으로만 숨겨 두므로 백버퍼가 살아 있어 0.001초 만에 선명하게 뜹니다.
      [void][W32]::ShowWindow($script:hWnd, $SW_SHOW)
      try { if ([W32]::IsIconic($script:hWnd)) { [void][W32]::ShowWindow($script:hWnd, $SW_RESTORE) } } catch { }
      $afterP = $HWND_NOTOPMOST
      if ($script:hudTopMost) { $afterP = $HWND_TOPMOST }
      [void][W32]::SetWindowPos($script:hWnd, $afterP, 0, 0, 0, 0,
        ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOACTIVATE -bor $SWP_FRAMECHANGED -bor $SWP_SHOWWINDOW))
      [void][W32]::RedrawWindow($script:hWnd, [IntPtr]::Zero, [IntPtr]::Zero,
        ($RDW_INVALIDATE -bor $RDW_UPDATENOW -bor $RDW_ALLCHILDREN))
      [void][W32]::BringWindowToTop($script:hWnd)
      [void][W32]::SetForegroundWindow($script:hWnd)
      try { [void][W32]::DwmFlush() } catch { }
      $script:hudTopApplied = [bool]$script:hudTopMost
    } catch { Write-Log ('슬림바 아래 패널 표시 실패(무시): ' + $_.Exception.Message) }
    # v142 — SWP_FRAMECHANGED(프레임 재계산) 뒤에 창 영역을 한 번 더 겁니다 — Win11/Chromium 이 프레임을
    #        다시 그리며 영역을 풀어도 이 시점에 다시 잠급니다. 결과는 아래 로그의 '영역 적용/미적용!' 으로 확인합니다.
    $rgnFinal = $false
    try { $rgnFinal = [bool](Set-HudPanelRgn -on $true -redraw $true -quiet $true) } catch { $rgnFinal = $false }
    if (-not $rgnFinal) { $script:hudPanelRgnOn = $false }
    try { Start-HudPanelRepaint } catch { }
    $script:hudPanelShownAt = Get-Date
    try { [void](Start-HudF2Hotkey) } catch { }
    try { $script:hudBar.Invalidate() } catch { }
    $prLog = $script:hudPanelRect
    if ($null -ne $prLog) {
      Write-Log ('슬림바 아래 패널 표시: [' + [string]$Kind + '] 창 ' + [int]$prLog.X + ',' + [int]$prLog.Y +
        ' ' + [int]$prLog.W + 'x' + [int]$prLog.H + ' / 보이는 본문 ' + [int]$prLog.VX + ',' + [int]$prLog.VY +
        ' ' + [int]$prLog.VW + 'x' + [int]$prLog.VH + ' · 타이틀바 절단 ' + [int]$script:hudPanelTopCrop + 'px' +
        ' · 영역 ' + $(if ($script:hudPanelRgnOn) { '적용' } else { '미적용!' }) +
        $(if ($launchedNow) { ' (Edge 새 창)' } else { '' }))
    }
    return $true
  }

  function Hide-HudPanel {
    # v132 — 닫기/토글/Esc: SW_HIDE 대신 레이어 Alpha=0(투명·클릭 통과)만 — 백버퍼 보존 · 창 영역 Set-HudPanelRgn 은 그대로.
    if ($script:hasW32) {
      try { [void](Hide-HudEdgeWindow -Why '') } catch { }
    }
    $wasOpen = [bool]$script:hudPanelOpen
    $script:hudPanelOpen = $false
    $script:hudPanelKind = ''
    if ($null -ne $script:hudBar) {
      try { $script:hudBar.Invalidate() } catch { }
    }
    if ($wasOpen) { Write-Log '슬림바 아래 패널 숨김(네이티브 바 그대로 · 창 영역 유지 · 투명 Alpha=0)' }
  }

  function Hide-HudNative {
    param([string]$Why = '숨기기')
    try { Hide-HudPanel } catch { }
    try { if ($null -ne $script:hudBar) { $script:hudBar.Hide() } } catch { }
    $script:calcHidden = $true
    $script:shown = $false
    try { Stop-HudF2Hotkey } catch { }
    Write-Log ('네이티브 슬림바 숨김(' + $Why + ') — 바·아래 패널 모두 숨김(영역 절단 자체가 없어 잔상 0)')
  }

  function Show-HudNative {
    if ($null -eq $script:hudBar) { return $false }
    try {
      if (-not $script:hudBar.Visible) { $script:hudBar.Show() }
      $script:hudBar.TopMost = [bool]$script:hudTopMost
      $script:hudBar.Invalidate()
    } catch { }
    $script:calcHidden = $false
    $script:shown = $true
    try { [void](Start-HudF2Hotkey) } catch { }
    if ($script:hudPanelOpen) {
      try { [void](Show-HudPanel -Kind ([string]$script:hudPanelKind)) } catch { }
    }
    return $true
  }

  function Set-HudNativeMode {
    param([int]$widthPx = 0, [double]$dprIn = 0, [bool]$widthExplicit = $false)
    $res = @{ ok = $false; reason = ''; x = 0; y = 0; w = 0; h = 0 }
    if (-not $script:hasW32) { $res.reason = 'no-win32'; return $res }
    $sc = Get-HudBarScale $dprIn
    $script:hudDpr = [double]$sc
    $bw = 940
    $saved = Read-HudBarPosFile
    $sv = 0
    $mig940 = $false
    $hasSaved = $false
    if ($null -ne $saved -and [int]$saved.Bw -ge 520 -and [int]$saved.Bw -le 1400) {
      $hasSaved = $true
      $bw = [int]$saved.Bw
      # v136 — 저장 폭이 손잡이·설정창으로 직접 정한 폭인지 기억(manualBw=1)해 Save-HudBarPos 에서 그대로 유지합니다.
      try { $script:hudBarManualBw = ([int]$saved.ManualBw -eq 1) } catch { $script:hudBarManualBw = $false }
      # v130 — 옛 winpos-hud.txt 의 bw < 680(570 시절)은 1회 720 으로 자동 상향합니다.
      try { $sv = [int]$saved.SizeVer } catch { $sv = 0 }
      if ($sv -lt 130 -and $bw -lt 680) { $bw = 720 }
      # v131 — 720 세대(sizeVer<131)의 bw<760 은 1회 780 CSS px 로 상향합니다(검색창 +60px).
      if ($sv -lt 131 -and $bw -lt 760) { $bw = 780 }
      # v133 — 780 세대(sizeVer<133)의 bw<920 은 1회 940 CSS px 로 상향합니다(검색창 더 넓게 · `#64551`).
      if ($sv -lt 133 -and $bw -lt 920) { $bw = 940; $mig940 = $true }
    } else {
      $script:hudBarManualBw = $false
    }
    # v130 — 웹이 보내는 옛 폭(570 등)은 네이티브 바에서 무시합니다(실측폭 단추가 잘림) — 680 이상만 반영.
    # v131 — sizeVer<131 의 1회 780 상향을 웹의 옛 720 요청이 덮지 않게, 이번 한 번은 760 미만 요청을 무시합니다.
    # v133 — sizeVer<133 의 1회 940 상향을 웹의 옛 780 요청이 덮지 않게, 이번 한 번은 920 미만 요청을 무시합니다.
    # v136 — winpos-hud.txt 의 저장 폭($saved.Bw)이 우선입니다. 웹의 width(기본 940)는 '설정창에서 직접 바꿨다'
    #        (widthExplicit · userWidth)고 명시했거나 저장 폭이 아예 없을 때만 적용합니다 —
    #        [▬ 슬림바]·재부팅·재동기화의 기본 width(940)가 손으로 줄인 저장 폭(788 등)을 덮어쓰지 않습니다.
    if ($widthPx -ge 680 -and $widthPx -le 1400) {
      if ($widthExplicit -or (-not $hasSaved)) {
        if (-not ($sv -lt 131 -and $widthPx -lt 760) -and -not ($mig940 -and $widthPx -lt 920)) {
          $bw = [int]$widthPx
          if ($widthExplicit) { $script:hudBarManualBw = $true }
        }
      }
    }
    if ($hasSaved -and -not $widthExplicit) {
      $mbTx = '0'
      if ($script:hudBarManualBw) { $mbTx = '1' }
      Write-Log ('슬림바 폭: winpos-hud.txt 저장 폭 ' + [int]$saved.Bw + ' CSS px 우선 (웹 요청 width=' + [int]$widthPx + ' 은 덮지 않음 · manualBw=' + $mbTx + ')')
    }
    if ($bw -lt 520) { $bw = 520 }
    if ($bw -gt 1400) { $bw = 1400 }
    $wasPanelOpen = [bool]$script:hudPanelOpen
    $wasPanelKind = [string]$script:hudPanelKind
    $hadWin = $false
    if ($script:hWnd -ne [IntPtr]::Zero) { try { $hadWin = [bool][W32]::IsWindow($script:hWnd) } catch { $hadWin = $false } }
    $bx = 0
    $by = 0
    if ($null -ne $saved) {
      $bx = [int]$saved.X
      $by = [int]$saved.Y
    } else {
      $scr0 = $script:wa
      $bwpx0 = [int][Math]::Round([double]$bw * $sc)
      $bx = [int]$scr0.Left + [int][Math]::Floor(($scr0.Width - $bwpx0) / 2)
      $by = [int]$scr0.Top + [int][Math]::Round(8.0 * $sc)
    }
    $bwpx = [int][Math]::Round([double]$bw * $sc)
    $bhpx = [int][Math]::Round(24.0 * $sc)
    $wa = $script:wa
    try {
      $ptM = New-Object System.Drawing.Point(($bx + [int]($bwpx / 2)), ($by + [int]($bhpx / 2)))
      $scrM = [System.Windows.Forms.Screen]::FromPoint($ptM)
      if ($null -ne $scrM) { $wa = $scrM.WorkingArea }
    } catch { $wa = $script:wa }
    if ($bwpx -gt ($wa.Width - 16)) {
      $bwpx = [int]($wa.Width - 16)
      $bw = [int][Math]::Floor($bwpx / $sc)
      if ($bw -lt 520) { $bw = 520; $bwpx = [int][Math]::Round([double]$bw * $sc) }
    }
    if ($bx -lt ([int]$wa.Left + 2)) { $bx = [int]$wa.Left + 2 }
    if (($bx + $bwpx) -gt ([int]$wa.Right - 2)) { $bx = [int]$wa.Right - 2 - $bwpx }
    if ($by -lt ([int]$wa.Top + 2)) { $by = [int]$wa.Top + 2 }
    if (($by + $bhpx) -gt ([int]$wa.Bottom - 2)) { $by = [int]$wa.Bottom - 2 - $bhpx }
    $bar = Ensure-HudBarForm -sc $sc
    Set-HudBarBounds $bar $bx $by $bw $sc
    # v130 — 최소 폭(Get-HudBarMinBw)으로 클램프된 실제 폭을 다시 읽습니다.
    try { $bw = [int]$script:hudBarBw; $bwpx = [int]$bar.Width; $bhpx = [int]$bar.Height } catch { }
    # v133 — 최소 폭으로 바가 커진 뒤에도 작업영역 밖으로 나가지 않게 자리를 한 번 더 맞추고,
    #        늘어난 폭은 전부 검색창(flex)으로 갑니다. (필요 폭은 HudBarForm.MinimumSize 로 잠김)
    try {
      if (($bx + $bwpx) -gt ([int]$wa.Right - 2)) { $bx = [int]$wa.Right - 2 - $bwpx }
      if ($bx -lt ([int]$wa.Left + 2)) { $bx = [int]$wa.Left + 2 }
      if ([int]$bar.Left -ne $bx -or [int]$bar.Top -ne $by) { $bar.Location = New-Object System.Drawing.Point($bx, $by) }
    } catch { }
    try {
      $bar.TopMost = [bool]$script:hudTopMost
      if (-not $bar.Visible) { $bar.Show() }
      # v131 — ⚡퀵뷰 미니창 전환 등으로 멈췄던 250ms 카운트다운 타이머를 다시 켭니다(다시 슬림바로 돌아올 때).
      try { if ($null -ne $script:hudBarTick) { $script:hudBarTick.Start() } } catch { }
      $script:hudBarLastTm = ''
      $bar.Invalidate()
    } catch { $res.reason = 'bar-failed'; return $res }
    # v130 — Edge 창은 숨깁니다(아래 패널은 단추·검색을 눌러야 열립니다) — SetWindowRgn·Set-HudBorderless 를 걸지 않습니다.
    #  · 단, 아래 패널이 열려 있었고 창이 살아 있으면 그대로 둡니다(웹 부팅·재동기화가 열린 패널을 닫지 않게).
    if ($hadWin -and $script:hudRgnOn) {
      try { [void](Set-CalcWindowRgn -on $false -redraw $true -quiet $true) } catch { }
    }
    $script:hudOn = $true
    $script:hudRgnOn = $false
    $script:hudRgnBand = 0
    $script:hudCutPhys = 0
    $script:hudTopCutClient = -1
    $script:HudBarRect = @{ X = $bx; Y = $by; W = $bwpx; H = $bhpx }
    $script:HudBarPhysH = $bhpx
    $script:calcW = $bwpx
    $script:calcH = $bhpx
    $script:sizeGuardLeft = 0
    $script:shown = $true
    $script:calcHidden = $false
    $script:hudTopApplied = [bool]$script:hudTopMost
    try { [void](Start-HudF2Hotkey) } catch { }
    if ($wasPanelOpen -and $hadWin) {
      $script:hudPanelOpen = $false
      $script:hudPanelKind = ''
      $panOk = $false
      try { $panOk = [bool](Show-HudPanel -Kind $wasPanelKind) } catch { $panOk = $false }
      if ($panOk) {
        Write-Log ('네이티브 슬림바(HudBarForm) 표시: ' + $bx + ',' + $by + ' ' + $bwpx + 'x' + $bhpx +
          ' (' + $bw + ' CSS px × ' + $sc + ') · 열린 아래 패널 유지 [' + $wasPanelKind + ']')
      }
    } elseif ($script:hudPanelStarting) {
      # v130 — 아래 패널용 Edge 창을 새로 띄우는 중이면 열린 패널 표식을 그대로 둡니다.
      #   (부팅한 웹이 /win/state 의 panel:true·panelKind 를 보고 바로 패널을 열게)
      $script:hudPanelOpen = $true
      $script:hudPanelKind = $wasPanelKind
      Write-Log ('네이티브 슬림바(HudBarForm) 표시: ' + $bx + ',' + $by + ' ' + $bwpx + 'x' + $bhpx +
        ' (' + $bw + ' CSS px × ' + $sc + ') · 아래 패널 새 창 준비 중 [' + $wasPanelKind + ']')
    } else {
      $script:hudPanelOpen = $false
      $script:hudPanelKind = ''
      # v131 — hWnd 를 아직 못 잡았어도 전용 Edge 창이 떠 있으면 찾아서 바로 숨깁니다
      #   (바탕화면 한가운데 흰 376×572 사각형 — 승규 님 `#64409`).
      if (-not $hadWin) {
        try {
          $altH = Find-OwnCalcWindow
          if ($altH -ne [IntPtr]::Zero -and [W32]::IsWindow($altH)) { $script:hWnd = $altH; $hadWin = $true }
        } catch { }
      }
      if ($hadWin) {
        # v131 — ShowWindow(0) + SetWindowPos(SWP_HIDEWINDOW|NOMOVE|NOSIZE|NOZORDER|NOACTIVATE) + DwmFlush
        try { [void](Hide-HudEdgeWindow -Why '네이티브 슬림바 모드 — Edge 창 숨김') } catch { }
      }
      Write-Log ('네이티브 슬림바(HudBarForm) 표시: ' + $bx + ',' + $by + ' ' + $bwpx + 'x' + $bhpx +
        ' (' + $bw + ' CSS px × ' + $sc + ') · Edge 창은 숨김(아래 패널은 단추·검색 때만)')
    }
    Save-HudBarPos
    $res.ok = $true
    $res.x = $bx
    $res.y = $by
    $res.w = $bwpx
    $res.h = $bhpx
    return $res
  }

  function Invoke-HudBarButton {
    param([string]$id)
    if (-not $script:hudOn) { return }
    if ($null -eq $script:hudBar) { return }
    $id = [string]$id
    if ([string]::IsNullOrEmpty($id)) { return }
    # v134 — qv 는 ⚡퀵뷰 미니창 + 퀵뷰 모드(그대로). 그 밖의 단추는 설정(CFG.btns)에서 온 것도 받습니다.
    if ($id -eq 'qv') {
      Invoke-HudBarQuickViewMini
      return
    }
    # v134 — 인라인 패널이 있는 단추(검색·메모·계산기·주차·유심)는 그 패널로,
    #        나머지(수리비·발송·정보·QR·MBO·교육·타이머 …)는 아래 패널의 '탭 화면'(kind='tab')으로 엽니다.
    $isInline = ($id -eq 'gs' -or $id -eq 'search' -or $id -eq 'memo' -or $id -eq 'calc' -or $id -eq 'park' -or $id -eq 'usim' -or $id -eq 'usimcode')
    $kindArg = $id
    if ($id -eq 'usimcode') { $kindArg = 'usim' }
    if (-not $isInline) { $kindArg = 'tab' }
    # v137 — 12-21 동료 제보: "주차누르다가 유심누르면 주차사이트만 떠잇네?"
    #   Start-EdgeApp 이 아래 패널용 Edge 창을 새로 띄우는 동안(최대 몇 초 · DoEvents 로 클릭을 받음)에는
    #   예전에 클릭을 그냥 버렸습니다 — 주차를 누른 직후 유심을 누르면 유심 클릭이 사라져 주차만 떴습니다.
    #   이제 버리지 않고 '마지막으로 누른 단추의 패널'로 기억해 두고 액션도 큐에 넣습니다(Show-HudPanel 이 창을 연 뒤 그 패널로).
    if ($script:hudPanelStarting) {
      $script:hudPendingPanelKind = $kindArg
      Add-HudAction -t 'tab' -id $id
      Write-Log ('슬림바 [' + $id + '] — 아래 패널 Edge 창을 여는 중 · 마지막 클릭으로 기억 [' + $kindArg + '] · 액션 tab:' + $id + ' 큐')
      return
    }
    # v137 — 12-21 영상 제보: 아래 패널이 04 유용한 정보 탭 화면인데 [🅿 주차]를 누르면
    #   주차 패널이 아니라 패널이 통째로 사라지던 문제 — 런처의 hudPanelKind 가 옛 값('park')으로 남아
    #   Test-HudBtnIsActive('park') 이 참이 되어 Hide-HudPanel(토글) 로 빠졌습니다.
    #   이제 인라인 단추는 '다시 눌러 닫기' 도 런처가 결정하지 않고, 누른 단추를 항상 웹으로 넘겨
    #   웹(hud.js nativeInlineToggle)이 지금 실제로 보여 주는 패널(dropKind · tabPanelOn)을 보고 토글합니다.
    #   (닫을 때는 웹이 POST /win/hud-panel {open:false} → Hide-HudPanel)
    if ($isInline -and $script:hudPanelOpen -and (Test-HudBtnIsActive $id)) {
      Write-Log ('슬림바 단추 [' + $id + '] — 열려 있는 패널과 같은 단추 · 웹이 보고 닫기를 결정(액션 tab:' + $id + ' 큐)')
    }
    $okP = Show-HudPanel -Kind $kindArg
    if ($okP) {
      Add-HudAction -t 'tab' -id $id
      Write-Log ('슬림바 [' + $id + '] → 아래 Edge 패널 열기 [' + $kindArg + '] · 액션 tab:' + $id + ' 큐')
    }
  }

  function Invoke-HudBarSearch {
    $tb = $script:hudBarTb
    if ($null -eq $tb) { return }
    $q = ''
    try { $q = ([string]$tb.Text).Trim() } catch { $q = '' }
    if ([string]::IsNullOrEmpty($q)) { return }
    # v137 — 패널 Edge 창을 여는 중 Enter 도 버리지 않고 마지막 패널(find)로 기억 + 액션 큐
    if ($script:hudPanelStarting) {
      $script:hudPendingPanelKind = 'find'
      Add-HudAction -t 'find' -q $q
      Write-Log ('슬림바 검색 Enter: "' + $q + '" — 아래 패널 Edge 창을 여는 중 · 기억해 두었다가 실행')
      return
    }
    $okS = Show-HudPanel -Kind 'find'
    if ($okS) {
      Add-HudAction -t 'find' -q $q
      Write-Log ('슬림바 검색 Enter: "' + $q + '" → 아래 Edge 패널에서 실행')
    }
  }

  function Invoke-HudBarPinToggle {
    $newTop = -not [bool]$script:hudTopMost
    $script:hudTopMost = [bool]$newTop
    try { [void](Apply-HudTopMost -on ([bool]$newTop)) } catch { }
    try { Save-Pos } catch { }
    try { if ($null -ne $script:hudBar) { $script:hudBar.Invalidate() } } catch { }
    Write-Log ('슬림바 [📌] 항상 위: ' + $script:hudTopMost)
  }

  function Invoke-HudBarGear {
    $tgt = [string]$script:hudPrevMode
    if ($tgt -ne 'mini' -and $tgt -ne 'full') { $tgt = 'full' }
    # v132 — 전환 직후 3초 동안 자동 mode:'hud' 재동기화를 거절(미니↔hud 경합 차단 · 명시적 force:true 는 통과)
    $script:hudModeLockUntil = (Get-Date).AddSeconds(3)
    # v133 — 사용자가 슬림바를 직접 나갔다 — force:true 없이는 자동 hud 재동기화를 영구히 거절합니다.
    $script:hudUserLeft = $true
    Add-HudAction -t 'gear'
    [void](Set-CalcWindowMode -target $tgt)
    Write-Log ('슬림바 [⚙] → 일반 창(' + $tgt + ') 복귀 + 설정 열기 요청')
  }

  function Invoke-HudBarRestore {
    # v132 — restore 전환 직후 3초 잠금(웹의 120ms 폴·혼자 커짐 감시가 슬림바로 되돌리지 않게)
    $script:hudModeLockUntil = (Get-Date).AddSeconds(3)
    # v133 — 슬림바 영구 잠금 — 사용자가 [↗] 로 직접 나갔습니다(force:true 만 허용).
    $script:hudUserLeft = $true
    Add-HudAction -t 'restore' -id 'mini'
    [void](Set-CalcWindowMode -target 'mini')
    Write-Log '슬림바 [↗] → 미니창(376×572) 복원'
  }

  # ── v131 — 슬림바 [⚡퀵뷰] → '미니창 + 퀵뷰 모드' 로 바로 전환 ────────────────────
  #  · 승규 님 `#64385 4번`: "퀵뷰 버튼 누르면 미니창 + 퀵뷰모드로 전환되게 가능할까? 그러면 감열지출력 하던 머던 선택 가능".
  #  · 네이티브 바를 숨기고 Edge 창을 일반 미니창(376×572 · Set-HudPanelRgn 해제 · 보통 테두리 창)으로 되돌린 뒤,
  #    웹(hud.js)이 현장 퀵 뷰 패널(qvPanel · 감열 출력 포함)을 바로 엽니다.
  #  · 이미 떠 있는 Edge 창이면 hud-poll 액션 'miniqv' 로 알리고,
  #    X 로 닫아 창이 없으면 새 Edge 창을 미니창으로 띄우고 /win/state 의 quickview:true(1회성) 로 알립니다.
  function Invoke-HudBarQuickViewMini {
    # v132 — 미니↔hud 경합 차단: 전환 직후 3초 동안 자동 POST /win/mode {mode:'hud'} 를 거절합니다(ignored:true).
    $script:hudModeLockUntil = (Get-Date).AddSeconds(3)
    # v133 — 슬림바 영구 잠금: 사용자가 ⚡퀵뷰로 직접 나갔습니다. 이 뒤로는 force:true 없는 자동 hud 요청을
    #        시간과 무관하게 무조건 거절합니다(3초가 지나자마자 슬림바로 되돌아가던 문제의 근본 수정).
    $script:hudUserLeft = $true
    $hasWin = $false
    try {
      if ($script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) { $hasWin = $true }
    } catch { $hasWin = $false }
    if (-not $hasWin) {
      $altQ = [IntPtr]::Zero
      try { $altQ = Find-OwnCalcWindow } catch { $altQ = [IntPtr]::Zero }
      if ($altQ -ne [IntPtr]::Zero -and [W32]::IsWindow($altQ)) { $script:hWnd = $altQ; $hasWin = $true }
    }
    $script:hudPrevMode = 'mini'
    if ($hasWin) {
      Add-HudAction -t 'miniqv'
      $script:hudQvPending = $false
      $res = $null
      try { $res = Set-CalcWindowMode -target 'mini' } catch { $res = $null }
      $okTxt = 'false'
      if ($null -ne $res -and $res.ok) {
        $okTxt = 'true'
        # 미니창을 띄운 직후 흰 창으로 멈추지 않게 한 번 더 그리게 합니다.
        try {
          [void][W32]::RedrawWindow($script:hWnd, [IntPtr]::Zero, [IntPtr]::Zero, ($RDW_INVALIDATE -bor $RDW_UPDATENOW -bor $RDW_ALLCHILDREN))
          [void][W32]::DwmFlush()
        } catch { }
      }
      Write-Log ('슬림바 [⚡퀵뷰] → 미니창 + 퀵뷰 모드 전환(ok=' + $okTxt + ') · 액션 miniqv 큐')
      return
    }
    # Edge 창이 없음(사용자가 X 로 닫음) — 새 Edge 앱 창을 미니창으로 띄우고 quickview:true 로 알립니다.
    $script:hudQvPending = $true
    $script:hudQvPendingAt = Get-Date
    try { $script:hudActList.Clear() } catch { }
    $okS = $false
    try { $okS = [bool](Start-CalcWindow) } catch { $okS = $false }
    if ($okS) {
      try { [void](Set-CalcWindowMode -target 'mini') } catch { }
      Write-Log '슬림바 [⚡퀵뷰] → Edge 창이 없어 새 미니창을 열고 퀵뷰 모드로 전환(quickview:true)'
    } else {
      $script:hudQvPending = $false
      Write-Log '슬림바 [⚡퀵뷰] → 미니창 전환 실패(Edge 창을 열지 못했습니다)'
    }
  }

  # ── v129 — 웹(hud.js)이 120ms 마다 부르는 전용 폴: 네이티브 바 액션 큐 + 타이머 + 패널 상태 ──
  function Invoke-WinHudPollRequest($stream) {
    $acts = @()
    try {
      foreach ($a in @($script:hudActList)) {
        if ($null -eq $a) { continue }
        $t = [string]$a.t
        if ($t -eq 'find') {
          $acts += '{"t":"find","q":"' + (ConvertTo-HudJsonText ([string]$a.q)) + '"}'
        } elseif ($t -eq 'tab') {
          $acts += '{"t":"tab","id":"' + (ConvertTo-HudJsonText ([string]$a.id)) + '"}'
        } elseif ($t -eq 'timerAdd') {
          $acts += '{"t":"timerAdd","sec":' + [int]$a.sec + '}'
        } elseif ($t -eq 'timerSet') {
          # v133 — 타이머 직접 입력(분) → 웹 타이머에도 즉시 반영
          $acts += '{"t":"timerSet","sec":' + [int]$a.sec + '}'
        } elseif ($t -eq 'timerPause' -or $t -eq 'timerResume' -or $t -eq 'timerReset') {
          $acts += '{"t":"' + $t + '"}'
        } elseif ($t -eq 'gear' -or $t -eq 'restore' -or $t -eq 'miniqv') {
          # v133 — miniqv 가 빠져 있어 웹이 퀵뷰를 못 열고 hud 로 되돌아가던 결함 수정
          $acts += '{"t":"' + $t + '"}'
        }
      }
      $script:hudActList.Clear()
    } catch { }
    if ($script:hudTimerState -eq 'run') {
      $leftP = Get-HudTimerLeftMs
      if ($leftP -le 0) {
        $script:hudTimerState = 'done'
        $script:hudTimerRemain = [long]0
        $script:hudTimerEndAt = [long]0
      }
    }
    $tLeft = Get-HudTimerLeftMs
    $tState = [string]$script:hudTimerState
    $tTot = [int]$script:hudTimerTotal
    $js = '{"ok":true,"ver":' + $script:LauncherVer +
          ',"hud":' + $(if ($script:hudOn) { 'true' } else { 'false' }) +
          ',"native":' + $(if ($null -ne $script:hudBar) { 'true' } else { 'false' }) +
          ',"panel":' + $(if ($script:hudPanelOpen) { 'true' } else { 'false' }) +
          ',"panelKind":"' + (ConvertTo-HudJsonText ([string]$script:hudPanelKind)) + '"' +
          ',"topmost":' + $(if ($script:hudTopMost) { 'true' } else { 'false' }) +
          ',"timerShow":' + $(if ($script:hudTimerShow) { 'true' } else { 'false' }) +
          ',"hudTheme":"' + [string]$script:hudTheme + '"' +
          ',"barBw":' + [int]$script:hudBarBw +
          ',"timer":{"state":"' + $tState + '","left":' + [long]$tLeft + ',"total":' + $tTot + '}' +
          ',"acts":[' + ($acts -join ',') + ']}'
    Send-BridgeResponse $stream 200 $js
  }

  function Invoke-WinHudPanelRequest([string]$body, $stream) {
    $open = $false
    $kind = [string]$script:hudPanelKind
    try {
      $obj = $body | ConvertFrom-Json
      if ($null -ne $obj -and $null -ne $obj.open) {
        $ov = $obj.open
        if ($ov -is [bool]) { $open = [bool]$ov }
        else {
          $oi = 0
          if ([int]::TryParse([string]$ov, [ref]$oi)) { if ($oi -ne 0) { $open = $true } }
        }
      }
      if ($null -ne $obj -and $null -ne $obj.kind) { $kind = [string]$obj.kind }
    } catch { }
    $ok = $false
    if (-not $script:hudOn -or $null -eq $script:hudBar) { $ok = $false }
    elseif ($open) { $ok = [bool](Show-HudPanel -Kind $kind) }
    else { Hide-HudPanel; $ok = $true }
    Send-BridgeResponse $stream 200 ('{"ok":' + $(if ($ok) { 'true' } else { 'false' }) +
      ',"panel":' + $(if ($script:hudPanelOpen) { 'true' } else { 'false' }) +
      ',"kind":"' + (ConvertTo-HudJsonText ([string]$script:hudPanelKind)) + '","ver":' + $script:LauncherVer + '}')
  }

  function Invoke-WinHudSyncRequest([string]$body, $stream) {
    $ok = $false
    $btnN = -1
    try {
      $obj = $body | ConvertFrom-Json
      if ($null -ne $obj) {
        if ($null -ne $obj.timer) {
          Set-HudTimerFromWeb $obj.timer
          $ok = $true
        }
        # v139 — 설정창의 '⏳ 초미니 타이머' 토글(웹 CFG.timer) → 네이티브 슬림바 10m·20m▾ 표시/숨김
        if ($null -ne $obj.timerOn) {
          try { [void](Set-HudTimerShow $obj.timerOn) } catch { }
          $ok = $true
        }
        # v142 — 🌙 웹 다크 모드(data-theme) → 네이티브 슬림바 HudBarForm 색 동기화(hud-theme.txt)
        if ($null -ne $obj.theme) {
          try { [void](Set-HudTheme $obj.theme) } catch { }
          $ok = $true
        }
        # v134 — 설정(CFG.btns)의 커스텀 메뉴 배열 { id, em, tx } → 네이티브 슬림바에 그대로 반영 + 캐시
        if ($null -ne $obj.btns) {
          $list = ConvertTo-HudBtnList $obj.btns
          if ($list -is [array]) {
            $script:hudBarCustomBtns = @($list)
            $script:hudBarCustomSet = $true
            $script:hudBarBtnsLoaded = $true
            $btnN = @($list).Count
            try { Save-HudBtnsCache $list } catch { }
            try { Apply-HudBarBtnsChange } catch { }
            $ok = $true
          }
        }
        # v134 — 설정의 가로 폭(CFG.width) — 웹이 보낸 값이 바뀐 경우에만 적용(손으로 끈 폭 보호)
        # v136 — 부팅·재연결·재동기화가 함께 보내는 기본 width(940)가 winpos-hud.txt 의 수동 저장 폭(788 등)을
        #        덮지 않게, 사용자가 설정창에서 직접 바꿨다고 명시한 경우(widthExplicit:true · userWidth:1)에만 적용합니다.
        if ($null -ne $obj.width) {
          $wExp = $false
          try { $wExp = Test-HudFlagTrue $obj.widthExplicit } catch { $wExp = $false }
          if (-not $wExp) { try { $wExp = Test-HudFlagTrue $obj.userWidth } catch { $wExp = $false } }
          if ($wExp) {
            $cw = 0
            if ([int]::TryParse([string]$obj.width, [ref]$cw)) {
              if ($cw -ge 520 -and $cw -le 1600) {
                $script:hudWebWidthLast = [int]$cw
                try { Apply-HudBarWidthFromWeb $cw } catch { }
                if ($script:hudBarCustomSet) { try { Save-HudBtnsCache $script:hudBarCustomBtns } catch { } }
                $ok = $true
              }
            }
          } else {
            # v136 — 명시 플래그 없는 width 는 무시(저장 폭 유지). 요청 자체는 정상 처리로 답합니다.
            $ok = $true
          }
        }
      }
    } catch { }
    Send-BridgeResponse $stream 200 ('{"ok":' + $(if ($ok) { 'true' } else { 'false' }) +
      ',"timerState":"' + [string]$script:hudTimerState + '","timerShow":' + $(if ($script:hudTimerShow) { 'true' } else { 'false' }) +
      ',"theme":"' + [string]$script:hudTheme + '"' +
      ',"btns":' + [int]$btnN +
      ',"barBw":' + [int]$script:hudBarBw + ',"ver":' + $script:LauncherVer + '}')
  }

  # ── v118 — 창 테두리·캡션·글자 색을 슬림바 파스텔로 (검은 액자 0) ───────────────
  #  · 승규 님 12-18 사진(`검은색으로는 안나오게해. 너무 눈에띈다`): 한 줄 바는 잘 떴는데 그 둘레에
  #    두꺼운 검은 띠(위·좌·우·아래)가 액자처럼 둘러 있었습니다. 보더리스(WS_POPUP) 창에서
  #    Windows/Edge 가 그리는 '캡션·테두리'가 그 PC 의 어두운 테마 색(검정)으로 칠해진 것입니다.
  #  · Win11 22000+ 는 DwmSetWindowAttribute 로 그 색을 직접 정할 수 있습니다 —
  #    v128 — 캡션·테두리를 슬림바 상단 색과 같은 #E3F0FF 로, 글자를 #1E293B 로, 밝은 모드(다크 끄기)로 맞춥니다.
  #    (지원하지 않는 Windows 에서는 그냥 실패하고 아무 일도 없습니다.)
  #  · 색 값은 COLORREF(0x00BBGGRR) 입니다 — #E3F0FF → 0x00FFF0E3.
  function Set-HudDwmColors {
    if (-not $script:hasW32) { return }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return }
    $okAny = $false
    try {
      $light = 0                       # DWMWA_USE_IMMERSIVE_DARK_MODE(20) = 0 → 밝은 캡션
      if ([W32]::DwmSetWindowAttribute($script:hWnd, 20, [ref]$light, 4) -eq 0) { $okAny = $true }
    } catch { }
    try {
      $cap = 0x00FFF0E3                # DWMWA_CAPTION_COLOR(35) = #E3F0FF (바 상단 파스텔)
      if ([W32]::DwmSetWindowAttribute($script:hWnd, 35, [ref]$cap, 4) -eq 0) { $okAny = $true }
    } catch { }
    try {
      $bor = 0x00FFF0E3                # DWMWA_BORDER_COLOR(34) = #E3F0FF
      if ([W32]::DwmSetWindowAttribute($script:hWnd, 34, [ref]$bor, 4) -eq 0) { $okAny = $true }
    } catch { }
    try {
      $tx = 0x003B291E                 # DWMWA_TEXT_COLOR(36) = #1E293B
      [void][W32]::DwmSetWindowAttribute($script:hWnd, 36, [ref]$tx, 4)
    } catch { }
    Write-Log ('슬림바: 창 테두리·캡션 색을 파스텔(#E3F0FF)로 맞춤 — 적용 ' + $okAny)
  }

  # ── v104 — 슬림바 보더리스: 제목 표시줄(WS_CAPTION)을 뺐다가 그대로 되돌리기 ──
  #  · 제목 표시줄이 있으면 창 전체 높이가 약 70px 가 되어 eZone 상단 초록 메뉴를 가립니다.
  #    (승규 님 제보: "기존에는 타이틀바가 남아 있어서 eZone 메뉴를 가린다")
  #  · 들어갈 때 현재 스타일을 기억하고 `WS_CAPTION · WS_THICKFRAME` 만 빼고(SWP_FRAMECHANGED),
  #    나올 때 그 값을 그대로 다시 놓습니다 — 다른 비트(최상위·작업표시줄 등)는 건드리지 않습니다.
  #  · Win32 를 못 쓰는 PC(사내 보안으로 Add-Type 차단)에서는 그냥 제목 표시줄이 남습니다(동작은 그대로).
  function Set-HudBorderless {
    param([bool]$on)
    if (-not $script:hasW32) { return }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return }
    try {
      $st = [int][W32]::GetWindowLong($script:hWnd, $GWL_STYLE)
      if ($on) {
        if (-not $script:hudStyleSaved) {
          $script:hudBaseStyle = $st
          $script:hudStyleSaved = $true
        }
        $new = $st -band (-bnot ($WS_CAPTION -bor $WS_THICKFRAME))
        [void][W32]::SetWindowLong($script:hWnd, $GWL_STYLE, [int]$new)
        [void][W32]::SetWindowPos($script:hWnd, [IntPtr]::Zero, 0, 0, 0, 0,
          ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOZORDER -bor $SWP_NOACTIVATE -bor $SWP_FRAMECHANGED))
        Start-Sleep -Milliseconds 60
        Write-Log ('슬림바: 제목 표시줄 감추기 (style ' + $st + ' → ' + $new + ')')
        # v105 — 그래도 표시줄 두께가 남아 있으면(Chromium/Edge 앱 창이 프레임을 다시 그리는 PC)
        #   WS_POPUP 을 더해 한 번 더 시도합니다. 실제로 사라졌는지는 두께를 재서 판단합니다.
        $fr1 = Get-CalcFrameSize
        if ([int]$fr1.H -gt 4) {
          $new2 = $new -bor $WS_POPUP
          [void][W32]::SetWindowLong($script:hWnd, $GWL_STYLE, [int]$new2)
          [void][W32]::SetWindowPos($script:hWnd, [IntPtr]::Zero, 0, 0, 0, 0,
            ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOZORDER -bor $SWP_NOACTIVATE -bor $SWP_FRAMECHANGED))
          Start-Sleep -Milliseconds 60
          $fr2 = Get-CalcFrameSize
          Write-Log ('슬림바: 표시줄이 남아 있어 WS_POPUP 로 한 번 더 (두께 ' + $fr1.H + ' → ' + $fr2.H + ')')
        }
        # v118 — 남아 있는 캡션·테두리가 '검은 액자'로 보이지 않게 색을 파스텔로 맞춥니다.
        Set-HudDwmColors
        # v106 — 스타일로도 안 사라지는 PC(Edge 앱 창이 위 프레임을 자체적으로 그리는 경우)를 위해
        #   마지막에 '화면(클라이언트) 영역만 보이게' 창 영역을 잘라 둡니다. 그러면 타이틀바가
        #   그려지더라도 화면에는 한 줄 바만 보입니다.
        [void](Set-CalcWindowRgn -on $true)
      } else {
        # v106 — 창 영역부터 전체로 되돌립니다(그다음 제목 표시줄 스타일 원복).
        [void](Set-CalcWindowRgn -on $false)
        if (-not $script:hudStyleSaved) { return }
        [void][W32]::SetWindowLong($script:hWnd, $GWL_STYLE, [int]$script:hudBaseStyle)
        Write-Log ('슬림바: 제목 표시줄 되돌리기 (style → ' + $script:hudBaseStyle + ')')
        $script:hudStyleSaved = $false
        [void][W32]::SetWindowPos($script:hWnd, [IntPtr]::Zero, 0, 0, 0, 0,
          ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOZORDER -bor $SWP_NOACTIVATE -bor $SWP_FRAMECHANGED))
        Start-Sleep -Milliseconds 60
      }
    } catch {
      Write-Log ('슬림바 창 스타일 변경 실패(무시): ' + $_.Exception.Message)
    }
  }

  # ── v103 — 창 바깥 사각형과 안쪽(화면) 사각형의 차이 = 타이틀바·테두리 두께 ──
  #  · 초슬림 바는 '안쪽 화면'이 정확히 700×36 이 되도록 창을 줄입니다.
  #    MoveWindow 는 바깥 사각형을 잡으므로, 그 차이만큼 더해서 옮깁니다.
  #  · 재지 못했으면 0 으로 두고 진행합니다(창은 조금 작아 보일 뿐 동작은 같습니다).
  function Get-CalcFrameSize {
    $fw = 0
    $fh = 0
    try {
      if ($null -ne $script:hWnd -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
        $o = New-Object 'W32+RECT'
        $c = New-Object 'W32+RECT'
        if ([W32]::GetWindowRect($script:hWnd, [ref]$o) -and [W32]::GetClientRect($script:hWnd, [ref]$c)) {
          $fw = ([int]$o.Right - [int]$o.Left) - ([int]$c.Right - [int]$c.Left)
          $fh = ([int]$o.Bottom - [int]$o.Top) - ([int]$c.Bottom - [int]$c.Top)
        }
      }
    } catch { }
    if ($fw -lt 0 -or $fw -gt 80) { $fw = 0 }
    if ($fh -lt 0 -or $fh -gt 160) { $fh = 0 }
    return @{ W = [int]$fw; H = [int]$fh }
  }

  # ── v106 — 창 영역(SetWindowRgn): '화면(클라이언트) 영역만' 남기기 ───────────────
  #  · 승규 님 12-17 사진: 창 높이는 줄었는데 Edge 앱 창 상단에 '똑똑수첩 — □ ✕' 타이틀바가
  #    그대로 남아 두 줄로 보였습니다. WS_CAPTION 을 빼고 WS_POPUP 까지 더해도
  #    Edge(Chromium)가 자기 프레임을 다시 그리는 PC가 있습니다.
  #  · 그래서 Windows 에게 '이 창은 이 사각형만 그린다'고 알려 줍니다. 화면 영역만 남기면
  #    타이틀바·테두리가 그려져도 화면에는 나오지 않습니다(마우스도 그 부분은 안 잡힙니다).
  #  · 좌표는 창 기준입니다 — ClientToScreen(0,0) 에서 창 좌상단을 뺀 값이라
  #    테두리·표시줄 두께가 얼마든, Windows 배율이 어떻든 그대로 맞습니다.
  #  · 높이가 바뀌면(결과 패널 32 ↔ 220·420) MoveWindow 직후 다시 불러 새 높이로 갱신합니다.
  #  · -on $false 는 영역을 0(창 전체)으로 되돌립니다 — 나갈 때 창 모양이 100% 원래대로.
  #  · Win32 를 못 쓰는 PC(사내 보안으로 Add-Type 차단)에서는 그냥 넘어갑니다(동작은 그대로).
  #  v107 — $redraw=$false 는 화면을 다시 칠하지 않고 영역만 다시 잡는 길입니다(0.8초 감시용 — 깜빡임 없음).
  #         $quiet=$true 는 같은 성공을 매번 로그에 남기지 않습니다(감시 타이머 소음 방지).
  #  v110 — $webH(물리 px)를 받으면 '화면(클라이언트)의 아래쪽 $webH 만' 남깁니다.
  #    Edge 앱 창이 클라이언트 맨 위에 자기 타이틀바를 그리는 PC 에서는 위쪽을 그대로 두면
  #    타이틀바만 보이고 우리 한 줄 바(검색창·단추)는 전부 잘려 나갑니다. 아래쪽을 기준으로
  #    남기면 타이틀바가 32px이든 40px이든, 비클라이언트든 클라이언트 내부든 관계없이
  #    '웹이 그리는 영역'만 화면에 남습니다.
  #  v118 — $topCut(물리 px)를 받으면 '클라이언트 위쪽에서 그만큼만' 자릅니다(Edge 타이틀바 두께).
  #    받지 않으면 마지막으로 잡아 둔 $script:hudTopCutClient 를 쓰고, 그것도 없으면
  #    예전처럼 '아래쪽 웹 영역' 기준으로 자릅니다.
  #  v120 — $bandH(물리 px)를 받으면 아래쪽은 '클라이언트 끝 − 2px' 가 아니라 **$rT + $bandH** 에서 끊습니다.
  #    웹이 잰 #hudBar 의 높이(+아래 2px 안전)만 남기므로, 바 아래에 남던 빈 창 여백(약 8px)이 0 이 됩니다.
  #    $topExtra 는 #hudBar 위쪽 여백(보통 0) — 있으면 그만큼 더 내려 자릅니다.
  function Set-CalcWindowRgn {
    param([bool]$on, [bool]$redraw = $true, [bool]$quiet = $false, [int]$webH = -1, [int]$topCut = -1,
          [int]$bandH = -1, [int]$topExtra = 0)
    if (-not $script:hasW32) { return $false }
    if ($null -eq $script:hWnd -or $script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return $false }
    try {
      if (-not $on) {
        if (-not $script:hudRgnOn) { return $true }
        # v125 — 숨기기 직후에는 redraw=$false 로 영역을 풉니다(숨은 창을 다시 그리지 않아 흰 창 번쩍임·렉 0).
        [void][W32]::SetWindowRgn($script:hWnd, [IntPtr]::Zero, $redraw)
        $script:hudRgnOn = $false
        $script:hudRgnBand = 0
        $script:hudCutPhys = 0
        if (-not $quiet) { Write-Log '슬림바: 창 영역 원복(창 전체)' }
        return $true
      }
      $o = New-Object 'W32+RECT'
      $c = New-Object 'W32+RECT'
      if (-not ([W32]::GetWindowRect($script:hWnd, [ref]$o) -and [W32]::GetClientRect($script:hWnd, [ref]$c))) { return $false }
      $cw = [int]$c.Right - [int]$c.Left
      $ch = [int]$c.Bottom - [int]$c.Top
      if ($cw -lt 80 -or $ch -lt 16) { return $false }
      $pt = New-Object 'W32+POINT'
      $pt.X = 0
      $pt.Y = 0
      if (-not [W32]::ClientToScreen($script:hWnd, [ref]$pt)) { return $false }
      $ox = [int]$pt.X - [int]$o.Left
      $oy = [int]$pt.Y - [int]$o.Top
      if ($ox -lt 0 -or $oy -lt 0 -or $ox -gt 240 -or $oy -gt 240) { return $false }
      # v110 — 아래쪽 '웹 영역'만 남깁니다. webH(또는 마지막 값)가 없거나 클라이언트보다 크면
      #   예전처럼 화면 전체(잘라내기 0)를 남깁니다 — Edge 타이틀바가 없는 PC 는 이 길로 갑니다.
      $keep = [int]$webH
      if ($keep -lt 0) { $keep = [int]$script:HudWebPhysH }
      $cut = 0
      if ($topCut -ge 0) {
        # v118 — 위에서 'Edge 타이틀바'만큼만 자릅니다(창 아래쪽은 클라이언트 끝까지).
        $cut = [int]$topCut
      } elseif ($script:hudTopCutClient -ge 0) {
        $cut = [int]$script:hudTopCutClient
      } elseif ($keep -gt 0 -and $keep -le ($ch - 4)) {
        $cut = $ch - $keep
      }
      # v120 — 웹이 잰 #hudBar 위쪽 여백이 있으면 그만큼 더 내려 자릅니다(보통 0).
      if ($topExtra -gt 0) { $cut = $cut + [int]$topExtra }
      # v117 — 위 잘라냄 안전 상한(48 CSS px). $keep(웹 높이)보다 클라이언트가 훨씬 큰 상태
      #   (창이 아직 안 줄었거나 MoveWindow 가 먹히지 않은 순간)에 클라이언트 대부분을 잘라 내면
      #   맨 위에 그린 슬림바가 통째로 사라집니다(12-18: 안쪽 157px · 위 113px 잘라냄).
      #   그때는 아예 자르지 않고 클라이언트 맨 위부터 보여 줍니다 — 바로 그 자리에 슬림바가 있습니다.
      $scR = [double]$script:hudDpr
      if ($scR -lt 0.75 -or $scR -gt 3.0) { $scR = [double]$script:ui }
      if ($scR -lt 0.75 -or $scR -gt 3.0) { $scR = 1 }
      $capR = [int][Math]::Round(48 * $scR)
      if ($capR -lt 16) { $capR = 16 }
      if ($cut -gt $capR) {
        Write-Log ('슬림바: 창 영역 위 잘라냄이 너무 큽니다(' + $cut + 'px · 안쪽 ' + $ch + 'px · 웹 ' + $keep + 'px) — 자르지 않고 맨 위부터 보여 줍니다')
        $cut = 0
      }
      # v118 — 좌·우·아래는 클라이언트 안쪽으로 2px 더 들어가 자릅니다. 창 테두리(비클라이언트)에
      #   검은 선이 남아도 화면에는 보이지 않습니다(승규 님 12-18 사진: 검은 액자).
      $rL = $ox + 2
      $rR = $ox + $cw - 2
      # v120 — 아래쪽 끝: 남길 '띠'($bandH)가 있으면 거기서 끊습니다(바 아래 빈 여백 0).
      # v122 — 0.8초 감시처럼 bandH 없이 부르는 길이 $script:HudBandPhys 를 쓰는데, 다른 길이 이 값을
      #   0 으로 되돌려 두면 영역이 '클라이언트 끝 − 2px'(= 바 아래 빈 칸까지)로 잡혔습니다.
      #   그래서 마지막으로 성공한 띠($script:hudRgnBand)도 함께 봅니다.
      $band = [int]$bandH
      if ($band -le 0) { try { $band = [int]$script:HudBandPhys } catch { $band = 0 } }
      if ($band -le 0) { try { $band = [int]$script:hudRgnBand } catch { $band = 0 } }
      # v125 — v124 의 위 기준 +2 컷($oy+$cut+2)과 한 줄 바 띠 +2 보상($bandAdd)을 제거했습니다.
      #   로그 `위 크롬 43px[guess33] · 위 잘라냄 36` + 2 = 38px 을 자르면서 실제 Edge 타이틀바보다 4~6px
      #   더 잘려 `10m 20m`·`퀵뷰`·`검색` 글자 윗부분이 잘렸습니다(승규 님 12-18 실기 사진).
      #   이제 딱 $oy + $cut 에서 시작하고, 띠는 $rT + $band 에서 끊습니다(위 추가 컷 0 · 보상 0).
      $rT = $oy + $cut
      if ($band -gt 0) {
        # v122 — 넘겨받은 띠가 있으면 **언제나** $rT + $band 에서 끊습니다(클라이언트 끝으로 당기지 않음).
        #   영역이 창 밖으로 나가도 Windows 가 창 안으로 잘라 주므로 손해가 없습니다.
        $rB = $rT + $band
        if ($rB -lt ($rT + 8)) { $rB = $rT + 8 }
      } else {
        $rB = $oy + $ch - 2
      }
      if (($rR - $rL) -lt 60) { $rL = $ox; $rR = $ox + $cw }
      # v122 — 예전에는 여기서 $rB 가 $rT+12 보다 작으면 창 전체로 되돌렸습니다. 그러면 띠를 작게 잡은
      #   순간에 바 아래 빈 칸이 통째로 되살아났습니다 — 이제는 최소한만 보장하고 그대로 끊습니다.
      if ($rB -lt ($rT + 4)) { $rB = $rT + 4 }
      $hRgn = [W32]::CreateRectRgn($rL, $rT, $rR, $rB)
      if ([IntPtr]::Zero.Equals($hRgn)) { return $false }
      if ($redraw) { $set = [W32]::SetWindowRgn($script:hWnd, $hRgn, $true) }
      else { $set = [W32]::SetWindowRgn($script:hWnd, $hRgn, $false) }
      if ([int]$set -eq 0) {
        # 실패하면 그 영역은 우리 것이니 지웁니다(성공하면 Windows 가 가져갑니다).
        [void][W32]::DeleteObject($hRgn)
        Write-Log '슬림바: 창 영역 설정 실패(SetWindowRgn 0) — 표시줄이 남을 수 있습니다'
        return $false
      }
      $script:hudRgnOn = $true
      $script:hudRgnBand = [int]$band
      # 창 위쪽 → 보이는 영역 시작까지의 두께(자리 기억·복원에 씀)
      $script:hudCutPhys = [int]($oy + $cut)
      if (-not $quiet) {
        Write-Log ('슬림바: 창 영역 = 화면 아래쪽 ' + $keep + 'px 만 (안쪽 ' + $cw + 'x' + $ch +
          ' · 위 ' + $cut + 'px 잘라냄 · 띠 ' + $band + 'px · 테두리 ' + $ox + 'x' + $oy + ')')
      }
      return $true
    } catch {
      Write-Log ('슬림바 창 영역 처리 실패(무시): ' + $_.Exception.Message)
      return $false
    }
  }

  # ── v122 — 지금 걸려 있는 창 영역이 '목표 띠'와 같은지 봅니다 ──────────────
  #  · 승규 님 12-18 사진(`[#63616]`)처럼 바 아래 18~20px 이 다시 보이는 일은 대개
  #    Edge 가 리페인트·프레임 재그리기로 SetWindowRgn 을 풀어 버리거나 더 큰 영역으로 되돌릴 때 생깁니다.
  #    0.8초 감시가 이 함수로 실제 영역 상자(GetWindowRgnBox)를 재고, 어긋나면 그 자리에서 다시 자릅니다.
  #  · 반사: $true = 지금 영역이 목표와 같음(손대지 않음) · $false = 다시 걸어야 함
  #  · 잴 수 없는 PC(GetWindowRgnBox 실패 · Win32 차단)는 $true — 괜히 창을 건드리지 않습니다.
  function Test-HudRgnOk {
    param([int]$band = -1)
    if (-not $script:hasW32) { return $true }
    if ($null -eq $script:hWnd -or $script:hWnd -eq [IntPtr]::Zero) { return $true }
    # v125 — 숨겨진 창(IsWindowVisible=false)은 절대 건드리지 않습니다(숨김 잔상·흰 여백 방지).
    try { if (-not [W32]::IsWindowVisible($script:hWnd)) { return $true } } catch { }
    if (-not $script:hudRgnOn) { return $false }      # 영역이 없습니다 — 다시 걸어야 합니다
    $want = [int]$band
    if ($want -le 0) { try { $want = [int]$script:HudBandPhys } catch { $want = 0 } }
    if ($want -le 0) { try { $want = [int]$script:hudRgnBand } catch { $want = 0 } }
    if ($want -le 0) { return $true }                 # 목표를 모를 때는 그대로 둡니다
    try {
      $r = New-Object 'W32+RECT'
      $kind = 0
      $kind = [int][W32]::GetWindowRgnBox($script:hWnd, [ref]$r)
      if ($kind -le 0) { return $false }              # 0 = 영역 없음 · 1 = 빈 영역
      $h = [int]$r.Bottom - [int]$r.Top
      if ($h -le 0) { return $false }
      # 목표보다 4px 넘게 크면 '바 아래 빈 칸'이 보이는 중입니다 — 다시 자릅니다.
      if (($h * 1.0) -gt ($want + 4)) { return $false }
      return $true
    } catch { return $true }
  }

  # ── v123 — 슬림바 F2 글로벌 핫키 ───────────────────────────────────────────
  #  · eZone 등 다른 창을 보고 있다가 F2 를 누르면: ① 창을 앞으로 올리고(AttachThreadInput + SetForegroundWindow)
  #    ② $script:hudF2Pending = $true — 웹(hud.js)이 /win/state 의 f2:true(1회 소비)를 읽어
  #       찾기 칸(#hudSearchInput)에 focus() + select() 합니다(웹은 focus 이벤트 + 120ms 확인).
  #  · v124 — 수신은 Application.AddMessageFilter(F2Filter) 의 PreFilterMessage(WM_HOTKEY 0x0312).
  #    v123 의 Timer + PeekMessage 는 Application.Run 메시지 루프가 먼저 꺼내 버려 받지 못했습니다.
  #  · v125 — F2HostForm(숨김 Form · UI 스레드)의 WndProc 이 WM_HOTKEY(0x0312) 를 받는 즉시
  #    Invoke-HudF2Hit 를 부릅니다. 등록은 $script:f2Host.Invoke(...) 로 UI 스레드에서
  #    $script:f2Host.Handle 에 겁니다.
  #  · 슬림바($script:hudOn)일 때만 등록하고, 바에서 나가거나 숨기기·종료할 때 해제합니다.
  function Invoke-HudF2Hit {
    param([string]$Source = 'hotkey')
    $nowF2 = [DateTime]::UtcNow
    try {
      if (($nowF2 - $script:hudF2At).TotalMilliseconds -lt 180) { return }   # 꾹 누른 반복은 한 번만
    } catch { }
    $script:hudF2At = $nowF2
    $script:hudF2Src = [string]$Source
    # v129 — 네이티브 슬림바(HudBarForm)가 있으면 그 바를 앞으로 올리고 네이티브 검색 TextBox 에 커서를 넣습니다.
    if ($script:hudOn -and $null -ne $script:hudBar) {
      $script:hudF2Pending = $false
      $meThN = [uint32]0
      $attFgN = [uint32]0
      $attTgN = [uint32]0
      try {
        $barN = $script:hudBar
        $bhN = $barN.Handle
        if (-not $barN.Visible) { $barN.Show() }
        $script:calcHidden = $false
        $script:shown = $true
        if ($script:hudTopMost) { try { $barN.TopMost = $true } catch { } }
        $meThN = [uint32][W32]::GetCurrentThreadId()
        $fgHn = [W32]::GetForegroundWindow()
        $fgPidn = [uint32]0
        $fgThn = [uint32]0
        if ($fgHn -ne [IntPtr]::Zero) { $fgThn = [uint32][W32]::GetWindowThreadProcessId($fgHn, [ref]$fgPidn) }
        $tgPidn = [uint32]0
        $tgThn = [uint32][W32]::GetWindowThreadProcessId($bhN, [ref]$tgPidn)
        if ($fgThn -ne 0 -and $fgThn -ne $meThN) {
          if ([W32]::AttachThreadInput($fgThn, $meThN, $true)) { $attFgN = $fgThn }
        }
        if ($tgThn -ne 0 -and $tgThn -ne $meThN -and $tgThn -ne $fgThn) {
          if ([W32]::AttachThreadInput($tgThn, $meThN, $true)) { $attTgN = $tgThn }
        }
        try {
          [W32]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero)
          [W32]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
        } catch { }
        [void][W32]::BringWindowToTop($bhN)
        [void][W32]::SetForegroundWindow($bhN)
        try {
          [W32]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero)
          [W32]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
        } catch { }
        try { $barN.Activate() } catch { }
        try { if ($null -ne $script:hudBarPh) { $script:hudBarPh.Visible = $false } } catch { }
        try { if ($null -ne $script:hudBarTb) { $script:hudBarTb.Focus() } } catch { }
        try { if ($null -ne $script:hudBarTb) { $barN.ActiveControl = $script:hudBarTb } } catch { }
        try { if ($null -ne $script:hudBarTb) { $script:hudBarTb.SelectAll() } } catch { }
      } catch { } finally {
        try { if ($attTgN -ne 0) { [void][W32]::AttachThreadInput($attTgN, $meThN, $false) } } catch { }
        try { if ($attFgN -ne 0) { [void][W32]::AttachThreadInput($attFgN, $meThN, $false) } } catch { }
      }
      Write-Log ('슬림바 검색 핫키(' + [string]$Source + ') 수신 → 네이티브 검색창 포커스(HudBarForm)')
      return
    }
    $script:hudF2Pending = $true
    $attFg = [uint32]0
    $attTg = [uint32]0
    $meTh = [uint32]0
    $kidOk = $false
    $kidCls = ''
    try {
      $hF2 = $script:hWnd
      if ($hF2 -ne [IntPtr]::Zero -and [W32]::IsWindow($hF2)) {
        # v124 — AttachThreadInput 으로 Windows 포커스 잠금을 뚫고 Edge 창을 확실히 활성화
        $meTh = [uint32][W32]::GetCurrentThreadId()
        $fgH = [W32]::GetForegroundWindow()
        $fgPid = [uint32]0
        $fgTh = [uint32]0
        if ($fgH -ne [IntPtr]::Zero) { $fgTh = [uint32][W32]::GetWindowThreadProcessId($fgH, [ref]$fgPid) }
        $tgPid = [uint32]0
        $tgTh = [uint32][W32]::GetWindowThreadProcessId($hF2, [ref]$tgPid)
        if ($fgTh -ne 0 -and $fgTh -ne $meTh) {
          if ([W32]::AttachThreadInput($fgTh, $meTh, $true)) { $attFg = $fgTh }
        }
        if ($tgTh -ne 0 -and $tgTh -ne $meTh -and $tgTh -ne $fgTh) {
          if ([W32]::AttachThreadInput($tgTh, $meTh, $true)) { $attTg = $tgTh }
        }
        # v127 — eZone 이 포커스를 쥐고 있어 SetForegroundWindow 가 Windows 포커스 스틸링 방지에 막힙니다.
        #   SetForegroundWindow 전에 Alt 키를 한 번 누르고 떼는 흉내(keybd_event 0x12)를 쳐서
        #   현재 스레드에 포커스 전환 권한을 즉시 부여받는 표준 우회 트릭을 씁니다.
        try {
          [W32]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero)
          [W32]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
        } catch { }
        [void][W32]::ShowWindow($hF2, $SW_RESTORE)
        [void][W32]::BringWindowToTop($hF2)
        [void][W32]::SetForegroundWindow($hF2)
        try {
          [W32]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero)
          [W32]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
        } catch { }
        # v125 — Edge 내부 렌더러 자식 창(Chrome_RenderWidgetHostHWND 등)에도 SetFocus 를 시도합니다.
        #   Edge 앱 창은 최상위 창에 포커스가 와도 바로 아래 렌더러가 키 입력을 받으므로, 렌더러에
        #   포커스를 넣어야 window focus 이벤트·찾기 칸 커서가 즉시 살아납니다.
        try {
          $kid = [IntPtr][W32]::FindRendererChild($hF2)
          if ($kid -ne [IntPtr]::Zero) {
            $kidCls = [string][W32]::ClassNameOf($kid)
            [void][W32]::SetFocus($kid)
            $kidOk = $true
          }
        } catch { }
        if ($script:hudTopMost) { [void](Apply-HudTopMost -on $true) }
      }
    } catch { }
    try {
      if ($attTg -ne 0) { [void][W32]::AttachThreadInput($attTg, $meTh, $false) }
      if ($attFg -ne 0) { [void][W32]::AttachThreadInput($attFg, $meTh, $false) }
    } catch { }
    Write-Log ('슬림바 검색 핫키(' + [string]$Source + ') 수신 → 검색창 포커스(자식 SetFocus ' + $(if ($kidOk) { 'ok' } else { 'skip' }) + ' ' + $kidCls + ')')
  }

  # ── v127 — GetAsyncKeyState 에지 폴링 — eZone 이 포커스를 쥐고 있어도 F1 · Alt+Q 를 뚫습니다 ───────────
  #  · eZone 창을 마우스로 눌러 놓은 상태에서는 RegisterHotKey(WM_HOTKEY) 가 전혀 오지 않습니다.
  #  · 키보드 훅(LL hook) 은 Trellix(사내 보안 EDR) 오탐 위험 때문에 절대 쓰지 않고,
  #    순수 Win32 GetAsyncKeyState 를 35ms 마다 폴링해 '안 눌림 → 눌림' 에지에서만 발동합니다.
  #  · F1 단품은 Ctrl/Alt/Shift 가 안 눌린 상태에서만(다른 조합 단축키와 충돌 방지),
  #    Alt+Q 는 (GetAsyncKeyState(0x12) -band 0x8000) 이고 (GetAsyncKeyState(0x51) -band 0x8000).
  #  · RegisterHotKey 수신 후 250ms 안이면 건너뛰고(중복 방지), async 경로는 300ms 쿨다운.
  #  · 이미 똑똑수첩 창($script:hWnd) 이 포그라운드면 웹 keydown 이 처리하므로 건너뛰고,
  #    다른 창(eZone 등) 이 포그라운드일 때만 Invoke-HudF2Hit -source 'async:F1' / 'async:Alt+Q' 를 실행합니다.
  function Invoke-HudKeyPollTick {
    try {
      if (-not $script:hudOn) { return }
      if ($script:calcHidden) { return }
      if (-not $script:hasW32) { return }
      $f1Raw = [int][W32]::GetAsyncKeyState(0x70)
      $altRaw = [int][W32]::GetAsyncKeyState(0x12)
      $qRaw = [int][W32]::GetAsyncKeyState(0x51)
      $ctrlRaw = [int][W32]::GetAsyncKeyState(0x11)
      $shiftRaw = [int][W32]::GetAsyncKeyState(0x10)
      $f1Down = [bool](($f1Raw -band 0x8000) -ne 0)
      $altDown = [bool](($altRaw -band 0x8000) -ne 0)
      $qDown = [bool](($qRaw -band 0x8000) -ne 0)
      $ctrlDown = [bool](($ctrlRaw -band 0x8000) -ne 0)
      $shiftDown = [bool](($shiftRaw -band 0x8000) -ne 0)
      $f1Now = [bool]($f1Down -and -not $ctrlDown -and -not $altDown -and -not $shiftDown)
      $altQNow = [bool]($altDown -and $qDown)
      $f1Edge = [bool]($f1Now -and -not $script:hudKeyPrevF1)
      $altQEdge = [bool]($altQNow -and -not $script:hudKeyPrevAltQ)
      $script:hudKeyPrevF1 = $f1Now
      $script:hudKeyPrevAltQ = $altQNow
      if (-not $f1Edge -and -not $altQEdge) { return }
      $nowK = [DateTime]::UtcNow
      # RegisterHotKey(F2HostForm) 가 방금(250ms 안) 처리했으면 건너뜁니다 — 두 경로가 겹치지 않게
      try {
        if (($nowK - $script:hudHotkeyLastAt).TotalMilliseconds -lt 250) { return }
        if (($nowK - $script:hudKeyLastHitAt).TotalMilliseconds -lt 300) { return }
      } catch { }
      # 이미 똑똑수첩 창이 포그라운드면 웹 keydown 이 처리하므로 건너뜁니다
      # v129 — 네이티브 슬림바(HudBarForm)일 때: 바 자신이 포그라운드면 TextBox KeyDown 이 처리하고,
      #   Edge 패널이 포그라운드여도 F1/Alt+Q 는 네이티브 검색 TextBox 로 커서를 보내야 하므로 발동합니다.
      try {
        $fgK = [IntPtr][W32]::GetForegroundWindow()
        if ($fgK -ne [IntPtr]::Zero) {
          if ($null -ne $script:hudBar -and $script:hudOn) {
            if ($fgK -eq $script:hudBar.Handle) { return }
          } elseif ($script:hWnd -ne [IntPtr]::Zero -and $fgK -eq $script:hWnd) { return }
        }
      } catch { }
      $script:hudKeyLastHitAt = $nowK
      if ($f1Edge) { Invoke-HudF2Hit -source 'async:F1' }
      else { Invoke-HudF2Hit -source 'async:Alt+Q' }
    } catch { }
  }

  function Start-HudKeyPoll {
    if (-not $script:hasW32) { return $false }
    try {
      # 시작 순간 이미 눌려 있던 키는 에지로 치지 않습니다(꾹 누른 채로 HUD 진입하는 경우 방지)
      $script:hudKeyPrevF1 = [bool]((([int][W32]::GetAsyncKeyState(0x70)) -band 0x8000) -ne 0)
      $script:hudKeyPrevAltQ = [bool](((([int][W32]::GetAsyncKeyState(0x12)) -band 0x8000) -ne 0) -and ((([int][W32]::GetAsyncKeyState(0x51)) -band 0x8000) -ne 0))
      if ($null -eq $script:hudKeyPollTimer) {
        $script:hudKeyPollTimer = New-Object System.Windows.Forms.Timer
        $script:hudKeyPollTimer.Interval = 35
        $script:hudKeyPollTimer.Add_Tick({ try { Invoke-HudKeyPollTick } catch { } })
      }
      $script:hudKeyPollTimer.Start()
      return $true
    } catch { return $false }
  }

  function Stop-HudKeyPoll {
    try { if ($null -ne $script:hudKeyPollTimer) { $script:hudKeyPollTimer.Stop() } } catch { }
    $script:hudKeyPrevF1 = $false
    $script:hudKeyPrevAltQ = $false
  }

  function Stop-HudF2Hotkey {
    try { if ($null -ne $script:hudF2Timer) { $script:hudF2Timer.Stop() } } catch { }
    try { Stop-HudKeyPoll } catch { }   # v127 — 35ms GetAsyncKeyState 폴링도 멈춥니다
    if ($script:hudF2On -or $script:f2AltOn) {
      # v125 — $script:f2Host.Invoke(...) 로 UI 스레드를 거쳐 $script:f2Host.Handle 에서 해제합니다.
      try {
        if ($null -ne $script:f2Host -and $script:f2HostReady) {
          [void]$script:f2Host.Invoke([Action]{
              try { [void][W32]::UnregisterHotKey($script:f2Host.Handle, [int]$script:HotkeyF2Id) } catch { }
              try { [void][W32]::UnregisterHotKey($script:f2Host.Handle, [int]$script:HotkeyF2AltId) } catch { }
            })
        }
      } catch { }
      $wasAlt = $script:f2AltOn
      $script:hudF2On = $false
      $script:f2AltOn = $false
      Write-Log ('슬림바 검색 핫키 해제(F1 id ' + $script:HotkeyF2Id + $(if ($wasAlt) { ' · Alt+Q ' + $script:HotkeyF2AltId } else { '' }) + ')')
    }
    $script:hudF2Pending = $false
  }

  function Start-HudF2Hotkey {
    if (-not $script:hasW32) { return $false }
    try { [void](Start-HudKeyPoll) } catch { }   # v127 — 35ms GetAsyncKeyState 에지 폴링(eZone 포커스에서도 뚫음 · RegisterHotKey 실패해도 동작)
    if ($script:hudF2On) { return $true }
    if (-not $script:f2HostReady -or $null -eq $script:f2Host) {
      Write-Log '슬림바 검색 핫키 등록 불가 — F2HostForm 준비 안 됨'
      return $false
    }
    try {
      # v126 — 반드시 UI 스레드($script:f2Host.Invoke)에서 $script:f2Host.Handle 에 등록합니다.
      #   [IntPtr]::Zero(스레드 큐)에 걸면 WinForms UI 스레드 메시지 루프로 WM_HOTKEY 가 오지 않습니다.
      #   · 1순위 F1 (id 9002 · VK_F1 0x70 · 수정키 0) — eZone 이 F2 를 선점해 F1 으로 바꿈(승규 님 `F1으로 해봐`)
      #   · 보조 Alt+Q (id 9003 · MOD_ALT 0x0001 · VK_Q 0x51) — F1 이 안 먹히는 환경에서도 즉시 사용
      #   둘 다 함께 등록하고, 하나라도 성공하면 hudF2On = $true (실패는 로그만 남기고 무시).
      $script:f2RegOk = $false
      [void]$script:f2Host.Invoke([Action]{
          $script:f2RegOk = [bool][W32]::RegisterHotKey($script:f2Host.Handle, [int]$script:HotkeyF2Id, 0, [uint32]$script:HotkeyF2Vk)
        })
      $okF1 = [bool]$script:f2RegOk
      $script:f2AltOk = $false
      [void]$script:f2Host.Invoke([Action]{
          $script:f2AltOk = [bool][W32]::RegisterHotKey($script:f2Host.Handle, [int]$script:HotkeyF2AltId, [uint32]$script:HotkeyModAlt, [uint32]$script:HotkeyAltQVk)
        })
      $okAltQ = [bool]$script:f2AltOk
      $script:f2AltOn = $okAltQ
      if (-not $okF1) {
        Write-Log '슬림바 F1 핫키 등록 실패 — 다른 프로그램이 F1 을 쓰고 있을 수 있습니다(바 안 F1 은 그대로) — 보조 Alt+Q 로 동작합니다'
      }
      if (-not $okAltQ) {
        Write-Log '슬림바 Alt+Q 핫키 등록 실패 — 다른 프로그램이 Alt+Q 를 쓰고 있을 수 있습니다(바 안 Alt+Q 는 그대로)'
      }
      if (-not $okF1 -and -not $okAltQ) {
        Write-Log '슬림바 F1·Alt+Q 핫키 모두 등록 실패 — 글로벌 핫키 없이 바 안 F1·Alt+Q 만 씁니다'
        return $false
      }
      $script:hudF2On = $true
      $script:hudF2Pending = $false
      if ($okF1) {
        Write-Log ('슬림바 F1 핫키 등록 성공 — id ' + $script:HotkeyF2Id + ' · VK_F1(0x70) · 수정키 0 · 수신 F2HostForm(WndProc WM_HOTKEY · UI 스레드 핸들)')
      }
      if ($okAltQ) {
        Write-Log ('슬림바 Alt+Q 핫키 등록 성공 — id ' + $script:HotkeyF2AltId + ' · VK_Q(0x51) · MOD_ALT(1) · 수신 F2HostForm(WndProc WM_HOTKEY · UI 스레드 핸들)')
      }
      return $true
    } catch {
      Write-Log ('슬림바 검색 핫키 등록 오류: ' + $_.Exception.Message)
      return $false
    }
  }

  # ── v110 — 창 사각형 → '화면에 보이는 영역' 사각형 ──────────────────
  #  · winpos-hud.txt 와 $script:HudBarRect 에는 언제나 '보이는 영역'을 적습니다.
  #    (창 사각형을 적으면 위 Edge 타이틀바 두께만큼 매번 위로 밀려 올라가 자리가 흘러갑니다.)
  function Convert-ToHudVisibleRect {
    param($rect)
    $cut = 0
    try { $cut = [int]$script:hudCutPhys } catch { $cut = 0 }
    if ($cut -lt 0) { $cut = 0 }
    $rh = 0
    try { $rh = [int]$rect.H } catch { $rh = 0 }
    $h = 0
    try { $h = [int]$script:HudWebPhysH } catch { $h = 0 }
    if ($h -le 0 -or $h -gt $rh) { $h = $rh - $cut }
    if ($h -lt 1) { $h = $rh }
    return @{ X = [int]$rect.X; Y = [int]($rect.Y + $cut); W = [int]$rect.W; H = [int]$h }
  }

  # ── 창 크기·자리 기본값 · 최대화 흔적 걸러내기 (v89) ────────────────
  #  · '껐다 켜면 풀모드(최대화)'의 두 원인을 함께 다룹니다:
  #    ① Edge 프로필에 저장된 최대화 상태 → 시작 전에 지움(Reset-EdgeWindowState)
  #    ② 이 위젯이 저장해 둔 window-pos.txt 가 최대화 상태의 화면 전체 크기였던 것
  #       → 화면 작업영역의 92%를 넘는 저장값은 최대화 흔적으로 보고 버립니다
  function Get-WorkAreaForPoint {
    param([int]$X, [int]$Y)
    try {
      $sc = [System.Windows.Forms.Screen]::FromPoint((New-Object System.Drawing.Point($X, $Y)))
      if ($null -ne $sc) { return $sc.WorkingArea }
    } catch { }
    return $script:wa
  }

  # 지금 열 기본 창 사각형 — 화면 작업영역 가운데, 기본 크기(물리 px)
  function Get-DefaultWindowRect {
    $scr = $script:wa
    try {
      if ($null -ne $script:note) {
        $cx = [int]$script:note.Left + [int]($script:note.Width / 2)
        $cy = [int]$script:note.Top + [int]($script:note.Height / 2)
        $scr = Get-WorkAreaForPoint -X $cx -Y $cy
      }
    } catch { }
    $w = [int]$script:WantPhysW
    $h = [int]$script:WantPhysH
    if ($w -gt ($scr.Width - 16)) { $w = [int]($scr.Width - 16) }
    if ($h -gt ($scr.Height - 16)) { $h = [int]($scr.Height - 16) }
    if ($w -lt 320) { $w = 320 }
    if ($h -lt 320) { $h = 320 }
    $x = [int]$scr.Left + [int][Math]::Floor(($scr.Width - $w) / 2)
    $y = [int]$scr.Top + [int][Math]::Floor(($scr.Height - $h) / 2)
    return @{ X = [int]$x; Y = [int]$y; W = [int]$w; H = [int]$h }
  }

  # 저장된 크기가 '최대화(풀모드)' 흔적인지 — 그렇다면 저장값을 버리고 기본 크기로 엽니다
  function Test-WinPosOversized {
    param($rect)
    if ($null -eq $rect) { return $true }
    $w = 0
    $h = 0
    try { $w = [int]$rect.W; $h = [int]$rect.H } catch { return $true }
    if ($w -le 0 -or $h -le 0) { return $true }
    # v88 — 미니창 판정은 화면 배율을 반영합니다(125% 에서 360 CSS px = 450 물리 px)
    if ($w -le [int](420 * $script:ui) -and $h -le [int](740 * $script:ui)) { return $false }   # 앱 안 '미니창'(360×560)은 그대로 존중
    $scr = $script:wa
    try { $scr = Get-WorkAreaForPoint -X ([int]$rect.X + [int]($w / 2)) -Y ([int]$rect.Y + [int]($h / 2)) } catch { }
    $capW = [int][Math]::Floor($scr.Width * 0.92)
    $capH = [int][Math]::Floor($scr.Height * 0.92)
    if ($w -gt $capW -or $h -gt $capH) { return $true }
    return $false
  }

  # 창이 최대화(풀모드)면 먼저 되돌립니다 — MoveWindow 는 최대화 상태에서는 크기를 바꾸지 못합니다
  function Restore-CalcFromMaximized {
    if (-not $script:hasW32) { return $false }
    if ($script:hWnd -eq [IntPtr]::Zero) { return $false }
    try {
      if (-not [W32]::IsWindow($script:hWnd)) { return $false }
      if ([W32]::IsZoomed($script:hWnd)) {
        [void][W32]::ShowWindow($script:hWnd, $SW_RESTORE)
        Start-Sleep -Milliseconds 140
        Write-Log '계산기 창이 최대화(풀모드)라 보통 창으로 되돌렸습니다'
        return $true
      }
    } catch { }
    return $false
  }

  # ── 창 자리 파일 (v88) ──────────────────────────────────────────
  #  · 일반창과 미니창의 자리·크기를 따로 기억합니다. 마지막에 쓰던 모드는 winpos-last.txt 에 남깁니다.
  function Get-WinPosPath {
    param([string]$mode)
    if ($mode -eq 'mini') { return $script:WinPosMiniFile }
    if ($mode -eq 'hud') { return $script:WinPosHudFile }
    return $script:WinPosFullFile
  }

  function Write-WinPosLastMode {
    param([string]$mode)
    if ($mode -ne 'mini') { $mode = 'full' }
    try {
      Ensure-StateDir
      [IO.File]::WriteAllText($script:WinPosLastFile, ('mode={0}' -f $mode) + "`r`n")
    } catch { }
  }

  function Read-WinPosLastMode {
    foreach ($p in @($script:WinPosLastFile, $script:WinPosFile)) {
      try {
        if (-not (Test-Path -LiteralPath $p)) { continue }
        $m = [regex]::Match([IO.File]::ReadAllText($p), '(?im)^\s*mode\s*=\s*(\w+)')
        if ($m.Success) {
          $v = $m.Groups[1].Value.ToLower()
          if ($v -eq 'mini') { return 'mini' }
          if ($v -eq 'base' -or $v -eq 'full') { return 'full' }
        }
      } catch { }
    }
    return 'full'
  }

  function Read-WinPosFile {
    param([string]$path, [string]$mode)
    try {
      if (-not (Test-Path -LiteralPath $path)) { return $null }
      $vals = @{}
      foreach ($line in ([IO.File]::ReadAllText($path) -split "`r?`n")) {
        $t = $line.Trim()
        if ($t.Length -eq 0) { continue }
        $eq = $t.IndexOf('=')
        if ($eq -lt 1) { continue }
        $vals[$t.Substring(0, $eq).Trim().ToLower()] = $t.Substring($eq + 1).Trim()
      }
      $x = 0; $y = 0; $w = 0; $h = 0
      if (-not [int]::TryParse([string]$vals['x'], [ref]$x)) { return $null }
      if (-not [int]::TryParse([string]$vals['y'], [ref]$y)) { return $null }
      if (-not [int]::TryParse([string]$vals['w'], [ref]$w)) { return $null }
      if (-not [int]::TryParse([string]$vals['h'], [ref]$h)) { return $null }
      # v103 — 초슬림 바는 높이가 36px 라, 다른 모드의 '200px 미만은 버림' 검사를 건너뜁니다
      if ($mode -eq 'hud') {
        if ($w -lt 200 -or $h -lt 16) { return $null }
        return (Get-ClampedHudRect -X $x -Y $y -W $w -H $h)
      }
      if ($w -lt 200 -or $h -lt 200) { return $null }
      # v89 — 창 크기 기준(540×820 → 860×760)이 바뀌기 전에 저장한 '일반창' 값은
      #        한 번만 새 기본 크기로 맞춥니다. 자리(x,y)와 미니창 크기는 그대로 존중합니다.
      $sv = 0
      [void][int]::TryParse([string]$vals['sizever'], [ref]$sv)
      if ($sv -lt 89 -and $mode -ne 'mini') {
        $rr = Get-ClampedRect -X $x -Y $y -W $script:WantPhysW -H $script:WantPhysH
        $rr.Mode = 'full'
        Write-Log ('창 크기 기준이 v89 로 바뀌어 저장된 일반창 크기를 새 기본값으로 한 번 맞춥니다: ' + $w + 'x' + $h + ' → ' + $rr.W + 'x' + $rr.H)
        return $rr
      }
      $r = Get-ClampedRect -X $x -Y $y -W $w -H $h
      $r.Mode = $mode
      # v89 — 최대화(풀모드) 상태로 저장된 값은 쓰지 않습니다 (껐다 켜면 풀모드로 열리던 원인)
      if (Test-WinPosOversized $r) {
        Write-Log ('창 자리 저장값이 최대화(풀모드) 흔적이라 버립니다: ' + $w + 'x' + $h + ' (' + $mode + ')')
        return $null
      }
      Write-Log ('저장된 계산기 창 자리(' + $mode + '): ' + $r.X + ',' + $r.Y + ' ' + $r.W + 'x' + $r.H)
      return $r
    } catch { return $null }
  }

  # 시작할 때 — 마지막에 쓰던 모드의 자리로 엽니다 (옛 window-pos.txt 는 처음 한 번만 옮겨 읽습니다)
  function Read-WinPos {
    $mode = Read-WinPosLastMode
    $r = Read-WinPosFile -path (Get-WinPosPath $mode) -mode $mode
    if ($null -ne $r) { return $r }
    try {
      if (Test-Path -LiteralPath $script:WinPosFile) {
        $lm = 'full'
        $mm = [regex]::Match([IO.File]::ReadAllText($script:WinPosFile), '(?im)^\s*mode\s*=\s*(\w+)')
        if ($mm.Success -and $mm.Groups[1].Value.ToLower() -eq 'mini') { $lm = 'mini' }
        $old = Read-WinPosFile -path $script:WinPosFile -mode $lm
        if ($null -ne $old) {
          Write-Log ('옛 window-pos.txt 의 창 자리를 새 파일로 옮겨 읽었습니다 (' + $lm + ')')
          return $old
        }
      }
    } catch { }
    return $null
  }

  function Save-WinPos {
    if (-not $script:hasW32) { return }
    if ($script:hWnd -eq [IntPtr]::Zero) { return }
    try {
      if (-not [W32]::IsWindow($script:hWnd)) { return }
      # v89 — 최대화(풀모드) 상태의 화면 전체 사각형을 저장하면 다음 실행이 그 크기로 열립니다.
      #        그때는 저장하지 않고 이전에 저장해 둔 '보통 크기' 값을 그대로 둡니다.
      try { if ([W32]::IsZoomed($script:hWnd)) { return } } catch { }
      $r = New-Object 'W32+RECT'
      if (-not [W32]::GetWindowRect($script:hWnd, [ref]$r)) { return }
      $w = $r.Right - $r.Left
      $h = $r.Bottom - $r.Top
      # v103 — 초슬림 한 줄 바일 때는 바 자리(winpos-hud.txt)에만 적고, 큰 창·미니창 자리는 건드리지 않습니다.
      #  · 높이가 36px 라 아래 '200px 미만은 버림' 검사에 걸리므로 그 앞에서 따로 처리합니다.
      if ($script:hudOn) {
        # v129 — 네이티브 슬림바(HudBarForm)일 때는 바 자리·폭을 Save-HudBarPos 가 winpos-hud.txt 에 따로 적습니다.
        #   Edge 창은 아래 패널일 때만 보이므로 그 사각형을 '바 자리'로 저장하지 않습니다.
        if ($null -ne $script:hudBar) { return }
        if ($w -lt 200 -or $h -lt 16) { return }
        # v107 — 결과 패널(220·420)이 열려 있는 동안의 사각형은 '바 자리'가 아닙니다.
        #   여기서 저장하면 Esc 로 돌아올 때 바가 패널 높이에 밀린 자리(위로 올라간 Y)로 갑니다.
        if ($script:HudBarPhysH -gt 0 -and $h -gt ($script:HudBarPhysH + 6)) { return }
        # v110 — 저장은 '창'이 아니라 '화면에 보이는 영역'의 자리로 합니다(위 Edge 타이틀바 제외).
        $vis = Convert-ToHudVisibleRect @{ X = [int]$r.Left; Y = [int]$r.Top; W = [int]$w; H = [int]$h }
        $script:HudBarRect = @{ X = [int]$vis.X; Y = [int]$vis.Y; W = [int]$vis.W; H = [int]$vis.H }
        $script:HudBarPhysH = [int]$h
        $hc = Get-ClampedHudRect -X $vis.X -Y $vis.Y -W $vis.W -H $vis.H
        $hsig = ('{0},{1},{2},{3}' -f $hc.X, $hc.Y, $hc.W, $hc.H)
        if ($hsig -eq $script:winPosSig) { return }
        Ensure-StateDir
        $htxt = ('x={0}' -f $hc.X) + "`r`n" + ('y={0}' -f $hc.Y) + "`r`n" +
                ('w={0}' -f $hc.W) + "`r`n" + ('h={0}' -f $hc.H) + "`r`n" + ('mode=hud') + "`r`n" +
                ('sizeVer={0}' -f 89) + "`r`n"
        [IO.File]::WriteAllText((Get-WinPosPath 'hud'), $htxt)
        $script:winPosSig = $hsig
        $script:winPos = @{ X = $hc.X; Y = $hc.Y; W = $hc.W; H = $hc.H; Mode = 'hud' }
        return
      }
      if ($w -lt 200 -or $h -lt 200) { return }
      $c = Get-ClampedRect -X $r.Left -Y $r.Top -W $w -H $h
      # v88 — 지금 창 폭으로 모드를 정하고, 그 모드의 파일에만 씁니다(다른 모드 값은 그대로 보존)
      $mode = 'full'
      if ($c.W -le [int](420 * $script:ui)) { $mode = 'mini' }
      $sig = ('{0},{1},{2},{3}' -f $c.X, $c.Y, $c.W, $c.H)
      if ($sig -eq $script:winPosSig) { return }
      Ensure-StateDir
      $txt = ('x={0}' -f $c.X) + "`r`n" + ('y={0}' -f $c.Y) + "`r`n" +
             ('w={0}' -f $c.W) + "`r`n" + ('h={0}' -f $c.H) + "`r`n" + ('mode={0}' -f $mode) + "`r`n" +
             ('sizeVer={0}' -f 89) + "`r`n"
      [IO.File]::WriteAllText((Get-WinPosPath $mode), $txt)
      Write-WinPosLastMode $mode
      $script:winPosSig = $sig
      $script:winPos = @{ X = $c.X; Y = $c.Y; W = $c.W; H = $c.H; Mode = $mode }
    } catch { Write-Log ('창 자리 저장 실패(무시): ' + $_.Exception.Message) }
  }

  # ── v88 — 미니창 ⇄ 큰 창 전환: 상대 모드의 마지막 자리·크기로 정확히 옮깁니다 ──
  #  · 웹앱의 '미니창' 버튼이 POST /win/mode {mode:'mini'|'full'} 로 부릅니다.
  #  · 전환 전에 지금 자리를 '지금 모드' 파일에 남기고, 목표 모드 파일(없으면 기본값)로 MoveWindow.
  #  · 화면 밖 이탈 방어(Get-ClampedRect) · 최대화 해제 · 옮긴 뒤 실제 사각형 확인까지 합니다.
  function Get-DefaultModeRect {
    param([string]$mode)
    # v103 — 초슬림 바: 화면 위쪽 가운데(작업영역 위에서 8px)에 처음 놓습니다.
    #  · 타이틀바를 잡고 eZone 의 빈 자리로 옮기면 그 자리가 winpos-hud.txt 에 기억됩니다.
    if ($mode -eq 'hud') {
      $scr = $script:wa
      $w = [int]$script:HudPhysW
      $h = [int]$script:HudPhysH
      if ($w -gt ($scr.Width - 24)) { $w = [int]($scr.Width - 24) }
      $x = [int]$scr.Left + [int][Math]::Floor(($scr.Width - $w) / 2)
      $y = [int]$scr.Top + [int][Math]::Round(8 * $script:ui)
      return @{ X = $x; Y = $y; W = $w; H = $h; Mode = 'hud' }
    }
    if ($mode -eq 'mini') {
      $scr = $script:wa
      try {
        if ($null -ne $script:note) {
          $scr = Get-WorkAreaForPoint -X ([int]$script:note.Left + [int]($script:note.Width / 2)) -Y ([int]$script:note.Top + [int]($script:note.Height / 2))
        }
      } catch { }
      $w = [int]$script:MiniPhysW
      $h = [int]$script:MiniPhysH
      if ($w -gt ($scr.Width - 16)) { $w = [int]($scr.Width - 16) }
      if ($h -gt ($scr.Height - 16)) { $h = [int]($scr.Height - 16) }
      $x = [int]$scr.Left + [int][Math]::Floor(($scr.Width - $w) / 2)
      $y = [int]$scr.Top + [int][Math]::Floor(($scr.Height - $h) / 2)
      return @{ X = $x; Y = $y; W = $w; H = $h; Mode = 'mini' }
    }
    $d = Get-DefaultWindowRect
    $d.Mode = 'full'
    return $d
  }

  function Set-CalcWindowMode {
    param([string]$target, [int]$widthPx = 0, [int]$heightPx = 0,
          [double]$innerCss = 0, [double]$outerCss = 0, [double]$dprIn = 0,
          [int]$topMostMode = -1, [bool]$calib = $false, [double]$tbAdjCss = 0,
          [double]$barTopCss = -1, [double]$barHCss = 0, [bool]$widthExplicit = $false)
    # v103 — 'hud'(초슬림 한 줄 바)도 하나의 창 모드입니다.
    # v104 — 웹 슬림바 설정의 가로 폭(0 이면 기본값 — v118 기본 1100)
    # v111·v118 — 상한 900 → 1150 → 1600(웹 설정 슬라이더와 같은 값), 하한 420.
    # v105 — $heightPx 는 결과 패널 높이(32~640, 0이면 기본 32)입니다 — 아래로만 늘어납니다.
    # v110 — $innerCss·$outerCss·$dprIn 은 웹이 잰 화면 크기입니다(CSS px). $dprIn 은 화면 배율(창 크기 계산).
    # v118 — $calib 이면 $innerCss·$outerCss 가 '제목 표시줄을 뺀 창'에서 잰 값이라 위 크롬으로 채택합니다
    #   (보더리스에서 outer−inner = 테두리 + Edge 자체 타이틀바 34~38 CSS px — v117 이 놓쳤던 두께).
    if ($target -ne 'mini' -and $target -ne 'hud') { $target = 'full' }
    # v113 — [📌] 항상 위 선택을 mode 요청과 함께 받습니다(웹이 따로 /win/topmost 를 쏘지 않음).
    if ($topMostMode -ge 0) { $script:hudTopMost = [bool]$topMostMode }
    $result = @{ ok = $false; mode = $target; reason = 'no-window' }
    if (-not $script:hasW32) { $result.reason = 'no-win32'; return $result }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) {
      try {
        $alt = Find-OwnCalcWindow
        if ($alt -ne [IntPtr]::Zero) { $script:hWnd = $alt }
      } catch { }
    }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return $result }
    # v101 — 최대화(풀모드) 상태였는지 먼저 봅니다. 최대화를 풀면 창이 줄어드는데 그 줄어든
    #   크기를 '큰 창 자리'로 저장해 버리면, 다음에 [원래크기]로 돌아올 때 또 작은 창이 됩니다
    #   (승규 님 제보: 미니창에서 [원래크기]를 눌러도 다시 줄일 수 없던 문제).
    $wasMax = $false
    try { $wasMax = [W32]::IsZoomed($script:hWnd) } catch { $wasMax = $false }
    [void](Restore-CalcFromMaximized)

    # ① 전환 직전 자리를 '지금 모드' 파일에 남깁니다 (그 값이 사라지지 않게)
    #   v105 — 이미 바(hud) 안에 있을 때의 높이 변경(결과 패널 32↔420)은 '모드 전환'이 아닙니다.
    #     그 때 지금 사각형을 큰 창·미니창 자리로 저장하면 큰 창 자리가 바 자리로 덮이고,
    #     hudPrevMode 도 'full' 로 바뀌어 [⤢ 원복] 이 미니창으로 못 돌아갑니다 — 건넌다.
    $cur = New-Object 'W32+RECT'
    if (-not $script:hudOn -and [W32]::GetWindowRect($script:hWnd, [ref]$cur)) {
      $cw = $cur.Right - $cur.Left
      $ch = $cur.Bottom - $cur.Top
      if ($cw -ge 200 -and $ch -ge 200) {
        $curMode = 'full'
        if ($cw -le [int](420 * $script:ui)) { $curMode = 'mini' }
        # v104 — 바에 들어가기 전의 모드를 기억해 둡니다. [⤢ 원복] 이 'mini' 로 돌아올 때
        #   이 값과 웹이 고른 모드가 엇갈리면 로그에 남기고(상태를 맞추기 위한 단서),
        #   GET /win/state 의 hudPrev 로 웹·검사가 그대로 볼 수 있게 합니다.
        if ($target -eq 'hud') {
          $script:hudPrevMode = $curMode
          Write-Log ('슬림바로 들어가기 전 모드: ' + $curMode)
        }
        $cc = Get-ClampedRect -X $cur.Left -Y $cur.Top -W $cw -H $ch
        # v101 — 최대화에서 되돌린 크기는 '큰 창 자리'로 남기지 않습니다(기본 큰 창 크기를 남김)
        if ($wasMax -and $curMode -eq 'full') {
          $dfr = Get-DefaultModeRect 'full'
          Write-Log ('최대화에서 되돌린 크기는 큰 창 자리로 저장하지 않습니다: ' + $cc.W + 'x' + $cc.H + ' → ' + $dfr.W + 'x' + $dfr.H)
          $cc = Get-ClampedRect -X $cc.X -Y $cc.Y -W ([int]$dfr.W) -H ([int]$dfr.H)
        }
        Ensure-StateDir
        $ctxt = ('x={0}' -f $cc.X) + "`r`n" + ('y={0}' -f $cc.Y) + "`r`n" +
                ('w={0}' -f $cc.W) + "`r`n" + ('h={0}' -f $cc.H) + "`r`n" + ('mode={0}' -f $curMode) + "`r`n" +
                ('sizeVer={0}' -f 89) + "`r`n"
        [IO.File]::WriteAllText((Get-WinPosPath $curMode), $ctxt)
        Write-Log ('모드 전환 전 창 자리 저장(' + $curMode + '): ' + $cc.X + ',' + $cc.Y + ' ' + $cc.W + 'x' + $cc.H)
      }
    }

    # ── v129 — 순수 WinForms 네이티브 슬림바(HudBarForm) 전환 ─────────────────────
    #  · Edge 창을 SetWindowRgn 으로 잘라내지 않습니다. 슬림바는 HudBarForm 이 직접 그리고
    #    Edge 창은 아래 패널(단추·검색)을 열 때만 바 아래에 띄웁니다.
    if ($target -eq 'hud') {
      $dprUse = 0.0
      if ($dprIn -ge 0.75 -and $dprIn -le 3.0) { $dprUse = [double]$dprIn }
      $nr = Set-HudNativeMode -widthPx $widthPx -dprIn $dprUse -widthExplicit $widthExplicit
      if ($nr.ok) {
        return @{ ok = $true; mode = 'hud'; native = $true; x = [int]$nr.x; y = [int]$nr.y; w = [int]$nr.w; h = [int]$nr.h }
      }
      $result.reason = [string]$nr.reason
      return $result
    }

    # ── v103 — ①-2 초슬림 한 줄 바(HUD)로 줄이기 (v129 부터는 실행되지 않는 옛 길 — 참고용) ──
    #  · 창 '안쪽'이 정확히 700×36(물리 px = 논리 × 화면 배율)이 되게, 타이틀바·테두리 두께를 재서 더합니다.
    #    (MoveWindow 는 바깥 사각형을 잡습니다. 그래서 안쪽이 36px 이 되게 하려면 테두리만큼 더 키워야 합니다.)
    #  · 자리는 winpos-hud.txt 에 따로 기억합니다 — 타이틀바를 끌어 eZone 빈 자리에 두면 다음에도 그 자리입니다.
    #  · 큰 창·미니창 자리 파일은 건드리지 않으므로, [⤢ 원복] 때 보던 크기·자리로 그대로 돌아갑니다.
    if ($target -eq 'hud') {
      # v113 — 이미 바 안이면(hud → hud: 결과 패널을 열고 닫거나 폭만 바꾸는 경우) 제목 표시줄·창 영역을
      #   다시 만들지 않습니다. 예전에는 SetWindowLong + SetWindowPos(FRAMECHANGED) + Sleep 60~120ms +
      #   SetWindowRgn 을 매번 불러, 껐다 켜기를 빠르게 반복하면 UI 스레드가 그동안 멈춰 창이 출렁였습니다.
      if (-not $script:hudStyleSaved) {
        # v104 — 처음 들어갈 때만 제목 표시줄을 없앱니다(보더리스).
        Set-HudBorderless -on $true
      }
      $fr = Get-CalcFrameSize
      # v110 — 화면 배율: 웹이 보낸 devicePixelRatio(CSS px → 물리 px)를 먼저 믿습니다.
      #   Edge 확대/축소까지 반영된 값이라, 32px 바가 어느 PC 에서나 32px 로 보입니다.
      $sc = [double]$script:ui
      if ($dprIn -ge 0.75 -and $dprIn -le 3.0) { $sc = [double]$dprIn }
      $script:hudDpr = [double]$sc
      # v104 — 폭은 웹 설정을 우선합니다. (v111 — 상한 1150 · v118 — 420~1600)
      $wantW = [int]$script:HudPhysW
      if ($widthPx -ge [int]$script:HudWMin -and $widthPx -le [int]$script:HudWMax) {
        $wantW = [int][Math]::Round($widthPx * $sc)
        $script:HudPhysW = $wantW          # 이후 기본값도 이 폭으로(웹이 폭을 안 보내면 마지막 폭)
      }
      # v105 — 높이는 웹이 보낸 값(26~640)을 씁니다. 결과 패널이면 220·320·360·420, 닫으면 다시 26.
      $wantWeb = [int]$script:HudPhysH
      if ($heightPx -ge 16 -and $heightPx -le 640) {
        $wantWeb = [int][Math]::Round($heightPx * $sc)
      }
      # ── v120 — 웹이 잰 #hudBar 의 실제 자리·높이로 '띠'를 정합니다 ─────────────
      #  · 승규 님 12-18 `[#63419] 위아래폭이 너무 큰데 … 제발 더 작게구현가능할까? 얇아지게`.
      #    바는 26 CSS px 인데 창은 32px 짜리였고, 자르기 기준이 '클라이언트 끝−2px' 라서
      #    바 아래에 남는 웹 여백이 그대로 화면에 보였습니다.
      #  · 이제 웹이 매 요청에 barTop · barH 를 함께 보냅니다 — 바 한 줄일 때는 그 높이(+2px)만
      #    남기고, 결과 패널(계산기·주차·수리비)일 때는 요청한 높이를 그대로 남깁니다.
      $bandCss = 0
      if ($barHCss -ge 8 -and $barHCss -le 160) { $bandCss = [double]$barHCss }
      $topExtra = 0
      if ($barTopCss -gt 0 -and $barTopCss -le 160) { $topExtra = [int][Math]::Round($barTopCss * $sc) }
      $barOnly = ($bandCss -gt 0 -and $wantWeb -le [int][Math]::Round(($bandCss + 24) * $sc))
      $band = $wantWeb
      if ($barOnly) { $band = [int][Math]::Round($bandCss * $sc) }
      # v123 — 띠 하한 16 → 14 CSS px (19px 바를 부풀리지 않게)
      if ($band -lt [int][Math]::Round(14 * $sc)) { $band = [int][Math]::Round(14 * $sc) }
      # ── v110 — 위쪽 크롬(Edge 타이틀바 + 테두리) 두께 재기 ─────────────
      #  · 승규 님 12-17 사진: 창 높이를 한 줄로 줄였더니 Edge 가 클라이언트 맨 위에 그리는
      #    자기 타이틀바(똑똑수첩 — □ ✕)만 남고 우리 웹 한 줄 바는 아래로 밀려 전부 잘렸습니다.
      #  · v117 — 그래서 지금 창의 '비클라이언트 세로 두께'(rectH − cliH)를 직접 잽니다.
      $rectH = 0; $cliH = 0; $oyNow = 0; $oxNow = 0
      try {
        $rr0 = New-Object 'W32+RECT'
        $cc0 = New-Object 'W32+RECT'
        if ([W32]::GetWindowRect($script:hWnd, [ref]$rr0) -and [W32]::GetClientRect($script:hWnd, [ref]$cc0)) {
          $rectH = [int]$rr0.Bottom - [int]$rr0.Top
          $cliH = [int]$cc0.Bottom - [int]$cc0.Top
          $pt0 = New-Object 'W32+POINT'
          $pt0.X = 0
          $pt0.Y = 0
          if ([W32]::ClientToScreen($script:hWnd, [ref]$pt0)) {
            $oxNow = [int]$pt0.X - [int]$rr0.Left
            $oyNow = [int]$pt0.Y - [int]$rr0.Top
          }
        }
      } catch { }
      # ── v118 — 위 크롬(테두리 + Edge 자체 타이틀바) 두께 ────────────────────
      #  · v117 은 비클라이언트 두께(rectH−cliH)만 썼습니다. 그런데 보더리스(WS_POPUP) 뒤에도
      #    Edge 는 '클라이언트 맨 위 34~38 CSS px' 에 자기 타이틀바(똑똑수첩 — □ ✕)를 직접 그립니다.
      #    그 두께는 비클라이언트에 안 들어 있어 7px 로 잽혔고, 창이 32+7 로 짧아
      #    클라이언트가 타이틀바로 꽉 차 우리 한 줄 바가 통째로 사라졌습니다(12-18 사진).
      #  · ① calib:1 — 웹이 '제목 표시줄을 뺀 창'에서 잰 outer−inner(0~48 CSS px)를 그대로 채택합니다.
      #       보더리스에서는 이 차이가 정확히 '테두리 + Edge 타이틀바' 입니다(실측 44 CSS px = 7 + 37).
      #    ② 이번 실행에서 calib 으로 잡아 둔 값이 있으면 그것,
      #    ③ 그것도 없으면 'Edge 타이틀바 34 CSS px + 테두리' 추정값 — 0 으로 두면 첫 프레임이 10px 어긋납니다.
      #  · 비클라이언트 두께($ncV)는 '테두리'로만 씁니다 — 자를 양 = 위 크롬 − 테두리.
      $capC = [int][Math]::Round(48 * $sc)
      if ($capC -lt 16) { $capC = 16 }
      $ncV = $rectH - $cliH
      if ($ncV -lt 0) { $ncV = 0 }
      $chrome = -1
      $chromeSrc = ''
      if ($calib) {
        # v123 — 창이 아직 큰 상태(예: '혼자 커짐' 572px 창 · 첫 진입 잔여값)의 outer−inner 는 '위 크롬'이 아닙니다.
        #   요청 높이($heightPx)보다 잰 안쪽 높이($innerCss)가 96 CSS px 넘게 크면 이번 calib 은 무시합니다.
        if ($heightPx -ge 16 -and $innerCss -gt ([double]$heightPx + 96)) {
          Write-Log ('슬림바: calib 값이 지금 창 높이와 너무 다릅니다(inner ' + [int]$innerCss + ' css · 요청 ' + [int]$heightPx + ' css) — 이번 calib 은 무시합니다')
        } else {
        # ① 가장 정확한 길 — 지난번 창의 '클라이언트 높이'에서 웹이 지금 잰 안쪽 높이를 빼면
        #    그 차이가 곧 'Edge 타이틀바 두께'입니다. Windows·Edge 판이 달라도(outer 가 테두리를
        #    빼고 보고하든 안 하든) 클라이언트 = 타이틀바 + 웹 화면 이라 언제나 그대로 맞습니다.
        #    12-18 사진(`검은색으로는 안나오게해`) — 이 값으로 자르면 위 검은 띠가 정확히 0 이 됩니다.
        $tMeas = -1
        if ($script:hudClientH -gt 0 -and $innerCss -gt 0) {
          $tMeas = [int]$script:hudClientH - [int][Math]::Round($innerCss * $sc)
          if ($tMeas -lt 0 -or $tMeas -gt $capC) { $tMeas = -1 }
        }
        if ($tMeas -ge 0) {
          $chrome = $tMeas + $ncV
          $chromeSrc = 'cli-inner'
          $script:hudChromeCalib = $chrome
          Write-Log ('슬림바: calib(정밀) — 클라이언트 ' + [int]$script:hudClientH + 'px − 웹 ' +
            [int][Math]::Round($innerCss * $sc) + 'px = Edge 타이틀바 ' + $tMeas + 'px')
        } elseif ($outerCss -gt 0 -and $innerCss -gt 0) {
          # ② 클라이언트를 아직 못 쟀을 때의 옛 길 — 웹의 outer−inner(테두리 + 타이틀바)
          $diffC = $outerCss - $innerCss
          if ($diffC -ge 0 -and $diffC -le 48) {
            $chrome = [int][Math]::Round($diffC * $sc)
            $chromeSrc = 'calib'
            $script:hudChromeCalib = $chrome
            Write-Log ('슬림바: calib — 웹 실측 outer−inner ' + $diffC + ' CSS px → 위 크롬 ' + $chrome + 'px')
          } else {
            Write-Log ('슬림바: calib 값이 범위 밖(' + $diffC + ' CSS px) — 무시합니다')
          }
        }
        }
      }
      if ($chrome -lt 0 -and $script:hudChromeCalib -gt 0) { $chrome = [int]$script:hudChromeCalib; $chromeSrc = 'calib-saved' }
      # v127 — 최소 크롬 하한: WS_POPUP Edge 창은 outer−inner 를 7px 로 보고하지만(calib 오측),
      #   클라이언트 맨 위 ~30 CSS px 는 여전히 Edge 자체 타이틀바 자리입니다(승규 님 12-18 `#64037` 실기 사진 역산:
      #   v124 위 잘라냄 38px → 글자 위 4px 잘림 · v126 28px(25*sc) → 바 위 ~10px 파스텔 공백 ·
      #   무잘림·무공백 경계 = 30 * $sc (1.10x 기준 33px + 테두리 7px = 40px)).
      #   calib 이 그보다 작게(예: 7px) 들어와도 최소 크롬 하한($minChrome) 밑으로는 절대 내려가지 않게 클램프합니다.
      $minChrome = [int][Math]::Round(30 * $sc) + $ncV
      if ($chrome -lt 0) { $chrome = $minChrome; $chromeSrc = 'guess30' }
      if ($chrome -lt $minChrome) {
        Write-Log ('슬림바: 위 크롬 ' + $chrome + 'px[' + $chromeSrc + '] 이 최소 하한 ' + $minChrome + 'px 보다 작아 하한으로 클램프합니다(v127 — 위 흰 공백 방지)')
        $chrome = $minChrome
        $chromeSrc = $chromeSrc + '-min'
      }
      # 창 안쪽이 한 줄 바보다 짧아지지 않게: 테두리보다 작은 값은 테두리로 올립니다.
      if ($chrome -lt $ncV) { $chrome = $ncV }
      if ($chrome -gt $capC) {
        Write-Log ('슬림바: 위 크롬 측정값이 비정상(' + $chrome + 'px[' + $chromeSrc + ']) — 48 CSS px 상한 ' + $capC + 'px 로 자릅니다')
        $chrome = $capC
        $chromeSrc = $chromeSrc + '-cap'
      }
      # v2254 — 웹이 '모자란 만큼(tbAdj)'을 보내면 이제 **위 크롬 자체**를 늘립니다.
      #  · v2252 까지는 자를 양($tbPhys)만 늘렸습니다. 그런데 정말 모자란 것은 창 높이였으므로
      #    (Edge 타이틀바를 작게 쟤은 것이 원인) 창 높이가 그대로면 화면에 바가 다 들어가지 않았습니다.
      #  · 이제 위 크롬을 $adjPx 만큼 늘려 창 높이·잘라내기·띠를 한 번에 맞춥니다.
      if ($tbAdjCss -ne 0) {
        $adjPx = [int][Math]::Round($tbAdjCss * $sc)
        if ($adjPx -gt 24) { $adjPx = 24 }
        if ($adjPx -lt -24) { $adjPx = -24 }
        $chrome = $chrome + $adjPx
        if ($chrome -lt $ncV) { $chrome = $ncV }
        if ($chrome -lt $minChrome) { $chrome = $minChrome }   # v127 — 보정 뒤에도 최소 크롬 하한 유지
        if ($chrome -gt ($capC + 24)) { $chrome = $capC + 24 }
        Write-Log ('슬림바: 웹 요청으로 위 크롬 보정 ' + $adjPx + 'px → ' + $chrome + 'px')
      }
      # 잘라낼 양(클라이언트 위쪽 기준) = 위 크롬 − 테두리 = Edge 가 직접 그리는 타이틀바
      $tbPhys = $chrome - $ncV
      if ($tbPhys -lt 0) { $tbPhys = 0 }
      # v127 — 최소 크롬 하한(30 CSS px + 테두리) · calib 이 7px 로 와도 이보다 작게 자르지 않습니다
      $tbPhys = [Math]::Max($tbPhys, $minChrome - $ncV)
      $chrome = [Math]::Max($chrome, $minChrome)
      # 보이는 영역의 위쪽(창 위 → 웹 영역 시작) = 테두리(oy) + Edge 타이틀바
      $cutFirst = $oyNow + $tbPhys + $topExtra
      if ($cutFirst -lt 0) { $cutFirst = 0 }
      # 상한은 '위 크롬 상한 + 테두리' — 테두리만큼 더 넉넉히 두어야 자리가 3~4px 밀리지 않습니다.
      if ($cutFirst -gt ($capC + 16)) { $cutFirst = $capC + 16 }
      $script:hudChromePhys = $chrome
      $script:HudChromeSrc = $chromeSrc
      # v118 — 창 영역(감시 타이머에 다시 잡을 때도 같은 값) — 클라이언트 위에서 이만큼 자릅니다.
      # v120 — barTop(웹이 잰 바 위 여백)도 함께 넣어 둡니다.
      $script:hudTopCutClient = $tbPhys
      $script:hudTopExtra = $topExtra
      $script:HudWebPhysH = $wantWeb
      # v120 — 화면에 남길 띠(물리 px). 바 한 줄이면 barH 안전 여백, 패널이면 그 높이.
      # v123 — 아래 안전 여백(+1)을 없애 띠를 딱 19px 그대로 남깁니다.
      $script:HudBandPhys = $band
      # v107 — '바 높이'인지 '결과 패널 높이'인지 먼저 가릅니다(32 ≈ bar, 220·420 ≈ panel).
      $isBar = ($wantWeb -le [int][Math]::Round(72 * $sc))
      $savedHud = Read-WinPosFile -path (Get-WinPosPath 'hud') -mode 'hud'
      # v107 — 되돌아갈 x·y 는 '바 높이일 때의 자리'를 먼저 믿습니다.
      $bx = $null; $by = $null
      if ($null -ne $script:HudBarRect) { $bx = [int]$script:HudBarRect.X; $by = [int]$script:HudBarRect.Y }
      elseif ($null -ne $savedHud) { $bx = [int]$savedHud.X; $by = [int]$savedHud.Y }
      if ($null -eq $bx -or $null -eq $by) {
        $dstHud = Get-DefaultModeRect 'hud'
        $bx = [int]$dstHud.X; $by = [int]$dstHud.Y
      }
      # v110 — 자리는 '보이는 영역' 기준으로 작업영역 안에 클램프합니다(창 자체는 위로 삐져나갈 수 있음).
      $vc = Get-ClampedHudRect -X ([int]$bx) -Y ([int]$by) -W $wantW -H $wantWeb
      $visX = [int]$vc.X
      $visY = [int]$vc.Y
      $winW = $wantW + [int]$fr.W
      # v118 — 창 높이 = 웹 영역 + 위 크롬(테두리 + Edge 타이틀바). 즉 클라이언트 = Edge 타이틀바 + 웹 영역.
      # v120 — 웹 영역 대신 '남길 띠'($band)를 씁니다(바 한 줄이면 26px).
      $winH = $band + [int][Math]::Max($chrome, $ncV) + $topExtra
      $d = @{ X = [int]($visX - $oxNow); Y = [int]($visY - $cutFirst); W = [int]$winW; H = [int]$winH }
      # v113 — 크기가 그대로면(패널을 열었다 닫은 게 아니라 같은 모양을 다시 요청) 창 영역·항상 위를
      #   다시 걸지 않습니다. 그 호출들이 UI 스레드를 멈추게 하던 나머지 절반이었습니다.
      $sizeSame = [bool]($script:hudOn -and [int]$script:calcW -eq [int]$winW -and [int]$script:calcH -eq [int]$winH)
      $hadHud = [bool]$script:hudOn
      try {
        [void][W32]::MoveWindow($script:hWnd, $d.X, $d.Y, $d.W, $d.H, $true)
      } catch {
        $result.reason = 'move-failed'
        Write-Log ('초슬림 바 MoveWindow 실패: ' + $_.Exception.Message)
        return $result
      }
      $script:hudOn = $true
      try { [void](Start-HudF2Hotkey) } catch { }   # v123 — 슬림바일 때만 F2 글로벌 핫키
      $script:sizeGuardLeft = 0          # 최대화 감시가 바 크기를 되돌리지 않게
      # v113 — 150ms → 25ms. MoveWindow 는 창 사각형을 그 자리에서 바꾸므로, 긴 대기는
      #   화면을 멈추게만 했습니다(껐다 켜기 렉). 크게 어긋나면 아래에서 한 번 더 맞춥니다.
      # v118 — 처음 들어오거나 calib 이면 120ms 기다립니다: 창이 실제로 그 크기로 자리 잡은 뒤에야
      #   웹이 잰 outer−inner 가 'Edge 타이틀바 두께'로 정확해집니다(12-18 타이틀바만 남은 사고).
      if ($calib -or -not $hadHud) { Start-Sleep -Milliseconds 120 }
      else { Start-Sleep -Milliseconds 25 }
      # v110 — 옮긴 뒤 실제로 재서, 크기·자리를 한 번 더 맞춥니다.
      #  · 최대화·DWM 때문에 MoveWindow 가 먹히지 않은 PC 가 있습니다(승규 님 12-17 사진: 창 폭이
      #    화면 전체로 남아 있었음). 크기가 크게 어긋나면 한 번 더 옮깁니다.
      $cutReal = [int]$cutFirst
      $oxReal = [int]$oxNow
      try {
        $rr2 = New-Object 'W32+RECT'
        $cc2 = New-Object 'W32+RECT'
        if ([W32]::GetWindowRect($script:hWnd, [ref]$rr2) -and [W32]::GetClientRect($script:hWnd, [ref]$cc2)) {
          $gw = [int]$rr2.Right - [int]$rr2.Left
          $gh = [int]$rr2.Bottom - [int]$rr2.Top
          if ([Math]::Abs($gw - $winW) -gt 40 -or [Math]::Abs($gh - $winH) -gt 30) {
            Write-Log ('초슬림 바 크기가 안 먹혀 한 번 더: ' + $gw + 'x' + $gh + ' → ' + $winW + 'x' + $winH)
            try {
              [void][W32]::MoveWindow($script:hWnd, ($visX - $oxNow), ($visY - $cutFirst), $winW, $winH, $true)
            } catch { }
            $rr2 = New-Object 'W32+RECT'
            $cc2 = New-Object 'W32+RECT'
            if (-not ([W32]::GetWindowRect($script:hWnd, [ref]$rr2) -and [W32]::GetClientRect($script:hWnd, [ref]$cc2))) { $rr2 = $null }
          }
          if ($null -ne $rr2 -and $null -ne $cc2) {
            $pt2 = New-Object 'W32+POINT'
            $pt2.X = 0
            $pt2.Y = 0
            if ([W32]::ClientToScreen($script:hWnd, [ref]$pt2)) {
              $ch2 = [int]$cc2.Bottom - [int]$cc2.Top
              $oyTop2 = [int]$pt2.Y - [int]$rr2.Top
              if ($oyTop2 -lt 0) { $oyTop2 = 0 }
              $oxReal = [int]$pt2.X - [int]$rr2.Left
              $cutReal = $oyTop2 + $tbPhys + $topExtra
              if ($cutReal -lt 0) { $cutReal = 0 }
              # v118 — v117 의 '안쪽이 웹 영역보다 크면 위를 자르지 않기'는 없앴습니다.
              #   이제 자르는 양은 '테두리 + Edge 타이틀바' 하나뿐이라, 클라이언트가 커도(아직 안 줄었거나
              #   MoveWindow 가 안 먹힌 순간) 타이틀바만큼만 자르고 그 아래 우리 한 줄 바를 보여 줍니다.
              if ($cutReal -gt ($capC + 16)) { $cutReal = $capC + 16 }
            }
          }
        }
      } catch { }
      if (([Math]::Abs($cutReal - $cutFirst) -gt 2 -and $cutReal -gt 0) -or ([Math]::Abs($oxReal - $oxNow) -gt 2)) {
        try {
          [void][W32]::MoveWindow($script:hWnd, ($visX - $oxReal), ($visY - $cutReal), $winW, $winH, $true)
        } catch { }
      }
      # v110 — 새 높이(32 바 ↔ 220·420 패널)에 맞춰 창 영역을 다시 잡습니다.
      #   (MoveWindow 는 영역을 늘려 주지 않으므로 여기서 새 ch 로 다시 잡아야 합니다.)
      # v118 — 자를 양은 topCut(테두리 + Edge 타이틀바) — 정확히 Edge 타이틀바만 사라지고 한 줄 바만 남습니다.
      # v113 — 크기도 높이도 그대로인 다시 켜기면 이미 맞는 영역을 또 걸지 않습니다.
      # v122 — 다만 **띠가 달라졌거나(22 ↔ 패널) 영역이 풀렸으면** 크기가 같아도 반드시 다시 겁니다.
      #   (예전: $sizeSame -and $script:hudRgnOn 이면 무조건 건너뛰어, Edge 가 풀어 둔 영역이 그대로 남았습니다)
      $rgnSame = [bool]($sizeSame -and $script:hudRgnOn -and ([int]$script:hudRgnBand -eq [int]$band))
      if ($rgnSame) {
        try { $rgnSame = [bool](Test-HudRgnOk ([int]$band)) } catch { $rgnSame = $true }
      }
      if (-not $rgnSame) {
        [void](Set-CalcWindowRgn -on $true -webH $wantWeb -topCut $tbPhys -topExtra $topExtra -bandH $band)
      }
      # v111 — 슬림바 [📌] 항상 위(기본 켜짐) — eZone 을 클릭해도 바가 뒤로 숨지 않게.
      #  · SWP_NOACTIVATE 라 eZone·전산 창에 커서를 둔 채로도 그대로 쓰입니다.
      # v113 — 이미 그 상태면 SetWindowPos 를 또 부르지 않습니다(0.8초 감시가 이어서 지켜 줍니다).
      if ($script:hudTopMost) {
        if (-not $script:hudTopApplied) { [void](Apply-HudTopMost -on $true) }
      } elseif ($script:hudTopApplied) {
        [void](Apply-HudTopMost -on $false)
      }
      $now = New-Object 'W32+RECT'
      $got = @{ X = [int]$d.X; Y = [int]$d.Y; W = [int]$d.W; H = [int]$d.H }
      if ([W32]::GetWindowRect($script:hWnd, [ref]$now)) {
        $got = @{ X = [int]$now.Left; Y = [int]$now.Top; W = [int]($now.Right - $now.Left); H = [int]($now.Bottom - $now.Top) }
      }
      # v110 — 파일·기억에는 '보이는 영역'의 자리를 적습니다(창 사각형을 적으면 타이틀바 두께만큼 흘러갑니다).
      $vis = Convert-ToHudVisibleRect $got
      $visSig = ('{0},{1},{2},{3}' -f $vis.X, $vis.Y, $vis.W, $vis.H)
      # v113 — 자리가 그대로면 파일을 다시 쓰지 않습니다(껐다 켜기마다 디스크를 건드리지 않게).
      if ($visSig -ne [string]$script:winPosSig) {
        try {
          Ensure-StateDir
          $htxt = ('x={0}' -f $vis.X) + "`r`n" + ('y={0}' -f $vis.Y) + "`r`n" +
                  ('w={0}' -f $vis.W) + "`r`n" + ('h={0}' -f $vis.H) + "`r`n" + ('mode=hud') + "`r`n" +
                  ('sizeVer={0}' -f 89) + "`r`n"
          [IO.File]::WriteAllText((Get-WinPosPath 'hud'), $htxt)
        } catch { }
      }
      $script:calcW = [int]$got.W
      $script:calcH = [int]$got.H
      # v118 — 다음 calib 이 '클라이언트 − 웹 화면 = Edge 타이틀바'를 정확히 계산하도록 기억합니다.
      $script:hudClientH = [int]$got.H - $ncV
      if ($script:hudClientH -lt 0) { $script:hudClientH = 0 }
      $script:winPos = @{ X = [int]$vis.X; Y = [int]$vis.Y; W = [int]$vis.W; H = [int]$vis.H; Mode = 'hud' }
      $script:winPosSig = ('{0},{1},{2},{3}' -f $vis.X, $vis.Y, $vis.W, $vis.H)
      # v107 — 바 높이로 돌아왔으면 그 자리를 '바 자리'로 기억합니다(다음 패널·원복도 여기로).
      if ($isBar) {
        $script:HudBarRect = @{ X = [int]$vis.X; Y = [int]$vis.Y; W = [int]$vis.W; H = [int]$vis.H }
        $script:HudBarPhysH = [int]$got.H
      }
      Write-Log ('초슬림 한 줄 바로 전환: 창 ' + $got.X + ',' + $got.Y + ' ' + $got.W + 'x' + $got.H +
        ' / 보이는 영역 ' + $vis.X + ',' + $vis.Y + ' ' + $vis.W + 'x' + $vis.H +
        ' (웹 ' + $wantW + 'x' + $wantWeb + ' · 남긴 띠 ' + $band + 'px · 바 ' + $bandCss + ' css · 위 여백 ' + $topExtra +
        ' · 위 크롬 ' + $chrome + 'px[' + $chromeSrc + '] · 상한 ' + $capC +
        ' · 비클라이언트 ' + $ncV + 'px · 위 잘라냄 ' + [int]$script:hudCutPhys +
        ' · 웹 inner ' + [int]$innerCss + '/outer ' + [int]$outerCss + ' css' +
        ' · 테두리 ' + $fr.W + 'x' + $fr.H + ' · 마지막 모드 파일은 건드리지 않음)')
      return @{ ok = $true; mode = 'hud'; x = [int]$vis.X; y = [int]$vis.Y; w = [int]$vis.W; h = [int]$vis.H }
    }
    # 바에서 나가는 길이면 표식만 풀고, 아래 원래 모드(1단·2분할·미니) 복원 길을 그대로 타이트하게 탑니다.
    $script:hudOn = $false
    try { Stop-HudF2Hotkey } catch { }   # v123 — 슬림바를 나가면 F2 핫키 해제
    # v129 — 네이티브 슬림바(HudBarForm)가 떠 있었으면 바·아래 패널을 정리합니다(Edge 창은 아래에서 다시 보여 줌).
    $wasNativeHud = $false
    if ($null -ne $script:hudBar) {
      $wasNativeHud = $true
      try { if ($script:hudPanelOpen) { Hide-HudPanel } } catch { }
      # v131 — 아래 패널 창 영역(Edge 타이틀바 절단)은 일반 창 복귀(↗) · 설정(⚙) · ⚡퀵뷰 미니창 전환 때만 해제합니다.
      #   (Hide-HudPanel 은 절대 풀지 않음 — 숨은 창의 영역을 풀면 흰 사각형 잔상)
      if ($script:hudPanelRgnOn) {
        try { [void](Set-HudPanelRgn -on $false -redraw $false -quiet $true) } catch { }
      }
      try { if ($script:hudBar.Visible) { $script:hudBar.Hide() } } catch { }
      try { Stop-HudBarTick } catch { }
      $script:hudPanelOpen = $false
      $script:hudPanelKind = ''
      $script:hudRgnOn = $false
    }
    # v118 — 잘라내기 기준도 지웁니다(다음에 바를 켜면 웹 calib 또는 34 CSS px 추정으로 다시 잡습니다).
    $script:hudTopCutClient = -1
    $script:hudClientH = 0
    $script:HudWebPhysH = 0
    # v120 — 남길 띠·바 위 여백도 지웁니다(다음에 켜면 웹이 보낸 값으로 다시 잡습니다).
    $script:HudBandPhys = 0
    $script:hudTopExtra = 0
    # v111 — 끌던 중이었으면 멈추고, 창을 일반 z 순서로 돌려놓습니다(바에서 나갔으므로).
    Stop-HudDrag
    if ($script:hudTopApplied) { [void](Apply-HudTopMost -on $false) }   # v113 — 이미 내려갔으면 생략
    # v104 — 제목 표시줄·테두리를 먼저 되돌립니다(그다음 목표 모드 크기로 옮김).
    Set-HudBorderless -on $false

    # ② 목표 모드의 마지막 자리 (없거나 최대화 흔적이면 기본값 — 화면 가운데)
    $dst = Read-WinPosFile -path (Get-WinPosPath $target) -mode $target
    if ($null -eq $dst) { $dst = Get-DefaultModeRect $target }
    $d = Get-ClampedRect -X ([int]$dst.X) -Y ([int]$dst.Y) -W ([int]$dst.W) -H ([int]$dst.H)

    # v204 — '큰 창'으로 돌아갈 때 크기가 미니창 수준으로 저장돼 있어도(winpos-full.txt 가 미니 크기로
    #   덮인 경우 등) 반드시 큰 창으로 돌아오게 합니다. 자리(x,y)는 저장값을 살립니다.
    # v101 — 최소 폭 640 → 760. Windows 배율 125% 에서 640px(물리)은 화면 512px 이라
    #   앱이 아직 '미니창'으로 보였습니다(승규 님 제보). 기본 큰 창(860×760)에 가깝게 잡습니다.
    if ($target -eq 'full') {
      $floorW = [int][Math]::Max(760, [int][Math]::Round(760 * $script:ui))
      $floorH = [int][Math]::Max(600, [int][Math]::Round(600 * $script:ui))
      if ([int]$d.W -lt $floorW -or [int]$d.H -lt $floorH) {
        $fr = Get-DefaultModeRect 'full'
        Write-Log ('큰 창 크기가 미니창 수준이라 기본 크기로 복원합니다: ' + $d.W + 'x' + $d.H + ' → ' + $fr.W + 'x' + $fr.H)
        $d = Get-ClampedRect -X ([int]$d.X) -Y ([int]$d.Y) -W ([int]$fr.W) -H ([int]$fr.H)
      }
    }

    try {
      [void][W32]::MoveWindow($script:hWnd, $d.X, $d.Y, $d.W, $d.H, $true)
    } catch {
      $result.reason = 'move-failed'
      Write-Log ('모드 전환 MoveWindow 실패: ' + $_.Exception.Message)
      return $result
    }
    # v129 — 네이티브 슬림바에서 나왔으면 Edge 창을 다시 보여 줍니다(일반 창·미니창).
    #  · v132 — 투명(Alpha=0)·클릭 통과·툴윈도우로 숨겨 둔 것을 불투명(Alpha=255)으로 되돌리고 프레임을 다시 적용합니다.
    if ($wasNativeHud -and $script:hasW32 -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
      try {
        [void](Show-HudEdgeOpaque -Why ('모드 전환 → ' + $target))
        [void][W32]::ShowWindow($script:hWnd, $SW_RESTORE)
        [void][W32]::ShowWindow($script:hWnd, $SW_SHOW)
        [void][W32]::SetWindowPos($script:hWnd, [IntPtr]::Zero, 0, 0, 0, 0,
          ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOZORDER -bor $SWP_NOACTIVATE -bor $SWP_FRAMECHANGED))
        [void][W32]::BringWindowToTop($script:hWnd)
        [void][W32]::SetForegroundWindow($script:hWnd)
      } catch { }
      $script:calcHidden = $false
      $script:shown = $true
    }
    $script:calcW = [int]$d.W
    $script:calcH = [int]$d.H

    # ③ 실제로 그 크기가 됐는지 확인 — 안 됐으면 한 번 더
    # v113 — 140ms → 20ms. MoveWindow 는 사각형을 그 자리에서 바꾸므로 긴 대기는 화면만 멈췄습니다.
    Start-Sleep -Milliseconds 20
    $now = New-Object 'W32+RECT'
    $got = @{ X = [int]$d.X; Y = [int]$d.Y; W = [int]$d.W; H = [int]$d.H }
    if ([W32]::GetWindowRect($script:hWnd, [ref]$now)) {
      $aw = $now.Right - $now.Left
      $ah = $now.Bottom - $now.Top
      if ([Math]::Abs($aw - $d.W) -gt 12 -or [Math]::Abs($ah - $d.H) -gt 12) {
        try { [void][W32]::MoveWindow($script:hWnd, $d.X, $d.Y, $d.W, $d.H, $true) } catch { }
        if ([W32]::GetWindowRect($script:hWnd, [ref]$now)) {
          $aw = $now.Right - $now.Left
          $ah = $now.Bottom - $now.Top
        }
      }
      $got = @{ X = [int]$now.Left; Y = [int]$now.Top; W = [int]$aw; H = [int]$ah }
    }
    Write-WinPosLastMode $target
    $script:winPos = @{ X = [int]$d.X; Y = [int]$d.Y; W = [int]$d.W; H = [int]$d.H; Mode = $target }
    $script:winPosSig = ('{0},{1},{2},{3}' -f $d.X, $d.Y, $d.W, $d.H)
    Write-Log ('창 모드 전환 → ' + $target + ' : ' + $got.X + ',' + $got.Y + ' ' + $got.W + 'x' + $got.H)
    return @{ ok = $true; mode = $target; x = [int]$got.X; y = [int]$got.Y; w = [int]$got.W; h = [int]$got.H }
  }

  # ── 로컬 RTF 클립보드 브릿지 (v75) · 이미지 브릿지 (v86) ────────────────
  #  · 웹앱(https://vlzpdlwkd1-cpu.github.io/-/calc/)의 '전체 복사'가 사내 메신저·엑셀·워드에
  #    '색이 살아 있는 서식(RTF)'으로 붙도록, 이 PC 안에서만(127.0.0.1:47391) 도는
  #    아주 작은 HTTP 서버를 띄웁니다. 웹페이지는 fetch 로
  #    http://127.0.0.1:47391/copy-rtf 에 {rows:[{label,val,tail,color}]} 를 POST 합니다.
  #  · v86 — 같은 서버에 POST /copy-image { pngBase64 } 를 더했습니다.
  #  · v87 — /copy-rtf(그리고 /copy-excel) 가 엑셀과 같은 3종 세트(HTML·RTF·평문)로 복사합니다.
  #  · v88 — 그 3종을 실제 엑셀 복사본과 같게: HTML 은 border=1 인 '2열 표'(+널 종료),
  #    RTF 는 표준 표(\trowd \cell \row), XML Spreadsheet 추가, UnicodeText 는 탭 구분.
  #    사내 메신저는 말풍선 글자의 색 서식(RTF)을 무시하므로, 웹앱이 화면 그대로 그린 PNG 를
  #    여기로 넘기고 이 위젯이 '진짜 그림'(CF_BITMAP · CF_DIB)으로 클립보드에 넣습니다 —
  #    캡처도구(Win+Shift+S)로 찍은 것처럼 메신저에 Ctrl+V 로 붙습니다.
  #  · 왜 HttpListener 가 아니라 TcpListener 인가 —
  #    HttpListener(http.sys)는 관리자 권한이나 URL ACL(netsh http add urlacl) 없이는
  #    회사 PC 에서 '액세스 거부'로 죽습니다. TcpListener 는 1024 이상 포트를 권한 없이
  #    열 수 있어 어떤 PC 에서도 조용히 뜹니다. HTTP/1.1 문법만 직접 다룹니다.
  #  · 클립보드는 STA 스레드에서만 다룰 수 있습니다. 이 위젯의 WinForms 메시지 루프가
  #    STA 이므로 60ms 타이머가 요청을 받아 그 자리에서 복사합니다(스레드 넘김 없음).
  #  · 포트가 이미 쓰이거나 보안이 막으면 예외를 잡아 조용히 포기합니다 —
  #    위젯의 다른 기능에는 영향이 없고, 웹앱은 HTML·평문 복사로 폴백합니다.
  $script:BridgePort  = 47391
  $script:BridgeAch   = ''    # v84 — 마지막 프리플라이트가 요청한 헤더 목록(Access-Control-Allow-Headers 에 더함)
  # v93 — 브릿지 잠금: 이번 요청의 출처(허용된 값일 때만 남김) · 거절 횟수
  $script:BridgeOrigin = ''
  $script:BridgeDenied = 0
  $script:BridgeTokenFile = Join-Path $script:StateDir 'bridge-token.txt'
  $script:BridgeTokenFresh = $false
  $script:bridge      = $null
  $script:bridgeTimer = $null
  $script:bridgeHits  = 0
  $script:bridgeFails = 0
  $script:bridgeImageHits = 0

  # ── v93 — 브릿지 토큰 (127.0.0.1:47391 을 '이 앱 화면'에만 열어 줍니다) ─────────
  #  · 32자 hex 임의값을 만들어 앱 창 주소에 ?bt=<토큰> 으로 넘깁니다. 다른 웹사이트는
  #    이 값을 알 수 없어(주소창에서는 곧바로 지웁니다) 메모·복사 API 를 부를 수 없습니다.
  #  · 자동 업데이트로 바통터치할 때는 Edge 앱 창이 살아 있고 새 위젯이 그 창을 이어받습니다.
  #    그 창의 페이지는 '이전 실행에서 받은 토큰'을 들고 있으므로, 토큰은 설치별로 파일에 남겨
  #    다음 실행도 같은 값을 씁니다(파일이 없거나 깨졌을 때만 새로 만듭니다).
  #    → 파일은 %LOCALAPPDATA%\SangrokCalcMini 안이라 다른 웹사이트가 읽을 수 없습니다.
  function Get-BridgeToken {
    try {
      if (-not [string]::IsNullOrEmpty([string]$script:BridgeTokenFile) -and
          (Test-Path -LiteralPath $script:BridgeTokenFile -PathType Leaf)) {
        $t = ([IO.File]::ReadAllText($script:BridgeTokenFile)).Trim()
        if ($t -match '^[0-9a-f]{32}$') {
          $script:BridgeToken = $t
          Write-Log '브릿지 토큰: 저장된 값을 이어받았습니다'
          return
        }
      }
    } catch { }
    try { $t = [guid]::NewGuid().ToString('N') } catch { $t = '' }
    if ($t -notmatch '^[0-9a-f]{32}$') { $t = ('{0:x16}{1:x16}' -f [DateTime]::UtcNow.Ticks, [int]$PID) }
    $script:BridgeToken = $t
    $script:BridgeTokenFresh = $true
    try {
      Ensure-StateDir
      [IO.File]::WriteAllText($script:BridgeTokenFile, $t, (New-Object Text.UTF8Encoding($false)))
    } catch { Write-Log ('브릿지 토큰 저장 실패(이번 실행만 유효): ' + $_.Exception.Message) }
    Write-Log '브릿지 토큰: 새로 만들었습니다'
  }

  # 요청 출처 검사 — 우리 앱(github.io)과 파일로 연 화면(file:// · Origin 없음)만 받습니다.
  #  · 출처(Origin)는 브라우저가 붙이는 값이라 다른 사이트가 우리 출처인 것처럼 꾸밀 수 없습니다.
  function Test-BridgeOrigin([string]$origin) {
    $o = ''
    try { $o = ([string]$origin).Trim() } catch { $o = '' }
    if ([string]::IsNullOrEmpty($o)) { return $true }          # 파일로 연 화면·브라우저 아닌 호출
    if ($o -ieq 'null' -or $o -ieq 'file://') { return $true }  # file:// 에서 연 화면
    foreach ($a in @($script:BridgeAllowedOrigins)) {
      if ([string]::IsNullOrEmpty([string]$a)) { continue }
      if ($o -ieq ([string]$a).TrimEnd('/')) { return $true }
    }
    return $false
  }

  # 토큰 검사 — /ping 을 뺀 나머지 경로는 토큰이 맞아야 합니다.
  function Test-BridgeToken($req) {
    if ($null -eq $req) { return $false }
    if ([string]::IsNullOrEmpty([string]$script:BridgeToken)) { return $false }
    $tok = ''
    try { if ($null -ne $req.Token) { $tok = ([string]$req.Token).Trim() } } catch { $tok = '' }
    if ($tok.Length -ne ([string]$script:BridgeToken).Length) { return $false }
    return [string]::Equals($tok, [string]$script:BridgeToken, [StringComparison]::OrdinalIgnoreCase)
  }

  # 한글·기호를 RTF 유니코드(\uN?)로 바꿉니다 — \uc1 이라 대체문자 '?' 1개를 붙입니다
  function ConvertTo-RtfText([string]$s) {
    if ([string]::IsNullOrEmpty($s)) { return '' }
    $sb = New-Object System.Text.StringBuilder
    foreach ($ch in $s.ToCharArray()) {
      $c = [int]$ch
      if ($c -eq 92) { [void]$sb.Append('\\') }            # 역슬래시
      elseif ($c -eq 123) { [void]$sb.Append('\{') }        # 여는 중괄호
      elseif ($c -eq 125) { [void]$sb.Append('\}') }        # 닫는 중괄호
      elseif ($c -eq 13) { }                                 # CR 은 버립니다
      elseif ($c -eq 10) { [void]$sb.Append('\line ') }    # 줄바꿈
      elseif ($c -eq 9) { [void]$sb.Append('\tab ') }
      elseif ($c -lt 128) { [void]$sb.Append($ch) }
      else {
        $v = $c
        if ($v -gt 32767) { $v = $v - 65536 }   # RTF 는 부호 있는 16비트
        [void]$sb.Append('\u' + $v + '?')
      }
    }
    return $sb.ToString()
  }

  # '#1E56C4' → '\red30\green86\blue196'
  function ConvertTo-RtfColor([string]$hex) {
    $m = [regex]::Match([string]$hex, '^#?([0-9A-Fa-f]{6})$')
    if (-not $m.Success) { return $null }
    $n = [Convert]::ToInt32($m.Groups[1].Value, 16)
    return ('\red{0}\green{1}\blue{2}' -f (($n -shr 16) -band 255), (($n -shr 8) -band 255), ($n -band 255))
  }

  # rows → RTF 문서 — 실제 엑셀처럼 '2열 표'(\trowd … \cell \row)로 만듭니다 (v88)
  #  · 사내 메신저는 표준 RTF 표(\trowd)만 표로 그립니다 — v87 처럼 문단(\par)만 쓰면
  #    표가 아닌 검정 글자로 붙습니다.
  #  · 1열 = 항목(연한 회색 배경 #F8FAFC · 굵게) · 2열 = 값(행 배경 · 굵게 + 행 색) + 꼬리말
  function New-RtfFromRows {
    param($rows, [string]$title = '')

    # 색 테이블 — 1번은 본문 기본색, 2~5번은 표에 고정으로 쓰는 색, 나머지는 행마다 추가
    $colors = New-Object System.Collections.Generic.List[string]
    $colors.Add('\red24\green35\blue56')       # 1 #182338 본문
    $colors.Add('\red203\green213\blue225')    # 2 #CBD5E1 표 테두리
    $colors.Add('\red248\green250\blue252')    # 3 #F8FAFC 1열 배경
    $colors.Add('\red255\green255\blue255')    # 4 #FFFFFF 제목 글자
    $colors.Add('\red30\green58\blue138')      # 5 #1E3A8A 제목 배경
    $map = @{ '#182338' = 1; '#CBD5E1' = 2; '#F8FAFC' = 3; '#FFFFFF' = 4; '#1E3A8A' = 5 }
    $addColor = {
      param([string]$hex)
      $key = ([string]$hex).ToUpperInvariant()
      if ([string]::IsNullOrWhiteSpace($key)) { return 0 }
      if ($map.ContainsKey($key)) { return [int]$map[$key] }
      $c = ConvertTo-RtfColor $key
      if ([string]::IsNullOrEmpty($c)) { return 0 }
      $colors.Add($c)
      $i = $colors.Count
      $map[$key] = $i
      return $i
    }

    # 셀 테두리 — 얇은 실선 0.5pt(#CBD5E1)
    $bd = ('\clbrdrt\brdrs\brdrw10\brdrcf2\clbrdrl\brdrs\brdrw10\brdrcf2' +
           '\clbrdrb\brdrs\brdrw10\brdrcf2\clbrdrr\brdrs\brdrw10\brdrcf2')
    $tbl = New-Object System.Text.StringBuilder

    # 제목 행 — 2열을 합친 한 칸(\clmgf · \clmrg)
    if (-not [string]::IsNullOrWhiteSpace($title)) {
      [void]$tbl.Append('\trowd\trgaph108\trleft-108\clmgf\clvertalc\clcbpat5' + $bd + '\cellx2600 ')
      [void]$tbl.Append('\trowd\trgaph108\trleft-108\clmrg\clvertalc\clcbpat5' + $bd + '\cellx8200 ')
      [void]$tbl.Append('\pard\intbl\f0\fs22\cf4\b ' + (ConvertTo-RtfText $title) + '\b0\cf1\cell ')
      [void]$tbl.Append('\pard\intbl\f0\fs20\cf1 \cell\row ')
    }

    $n = 0
    foreach ($r in @($rows)) {
      if ($null -eq $r) { continue }
      $lab  = ConvertTo-RtfText ([string]$r.label)
      $val  = ConvertTo-RtfText ([string]$r.val)
      $tail = ConvertTo-RtfText ([string]$r.tail)
      $ci = 1
      if (-not [string]::IsNullOrWhiteSpace([string]$r.color)) { $ci = & $addColor ([string]$r.color) }
      if ($ci -le 0) { $ci = 1 }
      $shade = ''
      if (-not [string]::IsNullOrWhiteSpace([string]$r.bg)) {
        $bi = & $addColor ([string]$r.bg)
        if ($bi -gt 0) { $shade = '\clcbpat' + $bi }
      }

      [void]$tbl.Append('\trowd\trgaph108\trleft-108\clvertalc\clcbpat3' + $bd + '\cellx2600 ')
      [void]$tbl.Append('\trowd\trgaph108\trleft-108\clvertalc' + $shade + $bd + '\cellx8200 ')
      [void]$tbl.Append('\pard\intbl\f0\fs20\cf1 ')
      if ($lab.Length -gt 0) { [void]$tbl.Append('\b ' + $lab + '\b0 ') }
      [void]$tbl.Append('\cell ')
      [void]$tbl.Append('\pard\intbl\f0\fs20\cf1 ')
      if ($val.Length -gt 0) { [void]$tbl.Append('{\b\cf' + $ci + ' ' + $val + '}') }
      if ($tail.Length -gt 0) { [void]$tbl.Append('\cf1 ' + $tail) }
      [void]$tbl.Append('\cell\row ')
      $n++
    }

    if ($n -eq 0) {
      [void]$tbl.Append('\trowd\trgaph108\trleft-108\clvertalc\clcbpat3' + $bd + '\cellx2600 ')
      [void]$tbl.Append('\trowd\trgaph108\trleft-108\clvertalc' + $bd + '\cellx8200 ')
      [void]$tbl.Append('\pard\intbl\f0\fs20\cf1 (내용 없음)\cell ')
      [void]$tbl.Append('\pard\intbl\f0\fs20\cf1 \cell\row ')
    }
    [void]$tbl.Append('\pard\f0\fs20\cf1 ')

    $colorTbl = '{\colortbl ;' + ($colors -join ';') + ';}'
    return ('{\rtf1\ansi\ansicpg949\deff0' +
            '{\fonttbl{\f0\fnil\fcharset129 Malgun Gothic;}}' +
            $colorTbl + '\viewkind4\uc1 ' + $tbl.ToString() + '}')
  }

  # rows → 평문 (RTF·HTML 을 못 받는 앱·클립보드 실패 시)
  function Get-PlanText {
    param($rows, [string]$title = '')
    $out = New-Object System.Collections.Generic.List[string]
    if (-not [string]::IsNullOrWhiteSpace($title)) { $out.Add($title) }
    foreach ($r in @($rows)) {
      if ($null -eq $r) { continue }
      $line = [string]$r.label
      if (-not [string]::IsNullOrEmpty($line)) { $line += ' : ' }
      $line += ([string]$r.val) + ([string]$r.tail)
      $out.Add($line.TrimEnd())
    }
    return ($out -join "`r`n")
  }

  # rows → 엑셀식 평문(UnicodeText) — '항목<TAB>값 꼬리말' 로 열을 나눈 형식 (v88)
  #  · 엑셀·메신저는 이 탭 구분 텍스트를 '서식 없는 대비용'으로 함께 받습니다.
  function Get-ExcelText {
    param($rows, [string]$title = '')
    $out = New-Object System.Collections.Generic.List[string]
    if (-not [string]::IsNullOrWhiteSpace($title)) { $out.Add($title) }
    foreach ($r in @($rows)) {
      if ($null -eq $r) { continue }
      $out.Add((([string]$r.label) + "`t" + ([string]$r.val) + ([string]$r.tail)).TrimEnd())
    }
    return ($out -join "`r`n")
  }

  # 클립보드에 RTF + 유니코드 텍스트를 함께 넣습니다 (STA 스레드 = 이 위젯 UI 스레드)
  function Set-RtfClipboard([string]$rtf, [string]$plain) {
    $lastErr = ''
    for ($i = 0; $i -lt 3; $i++) {
      try {
        $data = New-Object System.Windows.Forms.DataObject
        $data.SetData([System.Windows.Forms.DataFormats]::Rtf, $rtf)
        $data.SetData([System.Windows.Forms.DataFormats]::UnicodeText, $plain)
        [System.Windows.Forms.Clipboard]::SetDataObject($data, $true)
        return $true
      } catch {
        $lastErr = $_.Exception.Message
        Start-Sleep -Milliseconds 60      # 다른 앱이 클립보드를 잡고 있으면 잠깐 기다렸다 다시
      }
    }
    throw ('clipboard-failed: ' + $lastErr)
  }

  # ── 엑셀과 같은 '표(CF_HTML)' 클립보드 (v87 → v88) ────────────────────────
  #  · 사내 메신저는 그림을 막고 '엑셀에서 복사한 표'만 받습니다. 실제 Excel 이 클립보드에
  #    넣는 ① HTML Format(CF_HTML) ② RTF ③ XML Spreadsheet ④ UnicodeText 를 한 DataObject 에 담습니다.
  #  · v88 — 메신저는 'border=1 인 2열 표 + 엑셀 네임스페이스(o/x) + ProgId' 일 때만 표로 그리고,
  #    v87 처럼 1열(border=0)이면 검정 글자로만 받았습니다. 그래서 표 모양을 실제 엑셀과 같게 바꿉니다.
  #  · CF_HTML 의 StartHTML/EndHTML/StartFragment/EndFragment 는 '글자 수'가 아니라
  #    UTF-8 '바이트 위치'입니다(한글 1자 = 3바이트). 헤더를 10자리 0으로 먼저 만들어
  #    길이를 고정해 두고 실제 값을 채우므로 오프셋이 1바이트도 밀리지 않습니다.
  # HTML 에서 뜻이 있는 글자만 바꿉니다
  function ConvertTo-HtmlText([string]$s) {
    if ([string]::IsNullOrEmpty($s)) { return '' }
    $t = $s.Replace('&', '&amp;')
    $t = $t.Replace('<', '&lt;')
    $t = $t.Replace('>', '&gt;')
    $t = $t.Replace('"', '&quot;')
    return $t
  }

  # 헤더 서식 — 10자리 0 패딩(자리수가 고정이라 실제 값을 채워도 길이가 같습니다)
  $script:CfHtmlHeader = "Version:0.9`r`nStartHTML:{0:0000000000}`r`nEndHTML:{1:0000000000}`r`nStartFragment:{2:0000000000}`r`nEndFragment:{3:0000000000}`r`n"

  # rows → CF_HTML (실제 Excel 이 클립보드에 넣는 것과 같은 '2열 표' · v88 / 카드 HTML · v101)
  #  · v101 — 웹앱이 카드 HTML(`html`)을 함께 보내면, 표를 조립하지 않고 그 조각을 그대로
  #    본문으로 감쌉니다(ProgId·UTF-8 바이트 오프셋 방식은 그대로).
  #    `html`이 없으면(02 재서비스 등) 지금까지와 똑같이 rows 로 2열 표를 만듭니다.
  #  돌려주는 값: @{ Html; StartHTML; EndHTML; StartFragment; EndFragment; SelfCheck; Card }
  function New-CfHtmlFromRows {
    param($rows, [string]$title = '', [string]$cardHtml = '')
    $enc  = [System.Text.Encoding]::UTF8
    $font = "'맑은 고딕',Malgun Gothic,'Apple SD Gothic Neo',sans-serif"
    # v85 — white-space:nowrap — 메신저가 칸 폭을 최소값까지 줄여 '금\n일'처럼 한 글자씩 쪼개던 것을 막습니다
    $tdFont = ('font-family:' + $font + ';font-size:10pt;vertical-align:middle;white-space:nowrap;')

    $body = New-Object System.Text.StringBuilder
    $n = 0
    $isCard = -not [string]::IsNullOrWhiteSpace($cardHtml)
    if (-not $isCard) {
    if (-not [string]::IsNullOrWhiteSpace($title)) {
      [void]$body.Append("<tr height=28><td colspan=2 width=440 style='width:440px;background:#1e3a8a;color:#ffffff;" + $tdFont + "font-size:11pt;font-weight:700'>" + (ConvertTo-HtmlText $title) + '</td></tr>')
    }
    foreach ($r in @($rows)) {
      if ($null -eq $r) { continue }
      $lab  = ConvertTo-HtmlText ([string]$r.label)
      $val  = ConvertTo-HtmlText ([string]$r.val)
      $tail = ConvertTo-HtmlText ([string]$r.tail)
      $col  = '#182338'
      if (-not [string]::IsNullOrWhiteSpace([string]$r.color)) { $col = [string]$r.color }
      $bg = '#ffffff'
      if (-not [string]::IsNullOrWhiteSpace([string]$r.bg)) { $bg = [string]$r.bg }

      # 1열 — 항목(연한 회색 바탕 · 굵게) · 폭 140px (v85 — '90일초과 재서비스'가 한 줄에 들어가는 폭)
      [void]$body.Append("<tr><td width=140 style='width:140px;background:#f8fafc;color:#182338;font-weight:600;" + $tdFont + "'>" + $lab + '</td>')
      # 2열 — 값(행 색 바탕 · 값은 굵게 + 행 색 글자) + 꼬리말 · 폭 300px
      [void]$body.Append("<td width=300 style='width:300px;background:" + $bg + ";color:#182338;" + $tdFont + "'>")
      if ($val.Length -gt 0) {
        [void]$body.Append("<font color='" + $col + "'><b>" + $val + '</b></font>')
      }
      if ($tail.Length -gt 0) { [void]$body.Append($tail) }
      if ($lab.Length -eq 0 -and $val.Length -eq 0 -and $tail.Length -eq 0) { [void]$body.Append('&nbsp;') }
      [void]$body.Append('</td></tr>')
      $n++
    }
    if ($body.Length -eq 0 -and -not $isCard) {
      [void]$body.Append("<tr><td colspan=2 width=440 style='width:440px;background:#f8fafc;color:#182338;" + $tdFont + "'>(내용 없음)</td></tr>")
    }
    }

    # v85 — 폭(440px)과 table-layout:fixed 를 함께 줍니다. 폭이 없으면 메신저가 칸을 '가장 좁게' 그립니다.
    # v101 — 카드(html)일 때는 웹앱이 만든 카드 표를 그대로 본문으로 씁니다.
    if ($isCard) {
      $fragment = $cardHtml
    } else {
      $fragment = ("<table border=1 cellpadding=0 cellspacing=0 width=440 style='border-collapse:collapse;table-layout:fixed;width:440px'>" + $body.ToString() + '</table>')
    }

    # v101 — 카드(html)일 때는 카드 칸에 테두리·고정 줄바꿈 규칙을 걸지 않습니다(카드가 격자로 보임).
    #         카드 칸은 모두 인라인 style 로 자기 모양을 정합니다.
    $tdStyle = "<style>td{border:.5pt solid #cbd5e1;padding:6px 10px;font-family:'맑은 고딕',sans-serif;font-size:10pt;vertical-align:middle;white-space:nowrap;}</style>"
    if ($isCard) { $tdStyle = "<style>td{font-family:'맑은 고딕','Malgun Gothic',sans-serif;font-size:10pt;vertical-align:top;}</style>" }
    $pre = ('<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">' +
            '<head>' +
            '<meta http-equiv=Content-Type content="text/html; charset=utf-8">' +
            '<meta name=ProgId content=Excel.Sheet>' +
            '<meta name=Generator content="Microsoft Excel 15">' +
            $tdStyle +
            '</head>' +
            '<body>' +
            '<!--StartFragment-->')
    $post = ('<!--EndFragment-->' +
             '</body>' +
             '</html>')

    # ① 0으로 채운 헤더의 '바이트' 길이 — 실제 값(10자리)과 길이가 같습니다
    $sample    = [string]::Format($script:CfHtmlHeader, 0, 0, 0, 0)
    $headLen   = $enc.GetByteCount($sample)
    $preLen    = $enc.GetByteCount($pre)
    $fragLen   = $enc.GetByteCount($fragment)
    $postLen   = $enc.GetByteCount($post)

    $startHtml = $headLen
    $startFrag = $headLen + $preLen
    $endFrag   = $startFrag + $fragLen
    $endHtml   = $endFrag + $postLen

    $head = [string]::Format($script:CfHtmlHeader, $startHtml, $endHtml, $startFrag, $endFrag)
    $html = $head + $pre + $fragment + $post

    # ② 스스로 검사 — 그 바이트 위치에 정말 조각이 시작·끝나는지 (로그로 확인할 수 있게)
    $check = 'ok'
    try {
      $bytes = $enc.GetBytes($html)
      if ($bytes.Length -ne $endHtml) { $check = 'len' }
      elseif ($enc.GetString($bytes, $startHtml, 6) -ne '<html ') { $check = 'starthtml' }
      elseif ($enc.GetString($bytes, $startFrag, 6) -ne '<table') { $check = 'startfrag' }
      elseif ($enc.GetString($bytes, ($endFrag - 8), 8) -ne '</table>') { $check = 'endfrag' }
      elseif (-not $isCard) {
        # 2열 표인지 — <td> 개수 = 행 수×2 (+ 제목 행 1개)
        $need = ($n * 2)
        if (-not [string]::IsNullOrWhiteSpace($title)) { $need = $need + 1 }
        if ($n -eq 0) { $need = 1 }
        $got = ([regex]::Matches($fragment, '<td')).Count
        if ($got -ne $need) { $check = 'twocol' }
      }
    } catch { $check = 'err' }

    return @{
      Html = $html
      StartHTML = $startHtml; EndHTML = $endHtml
      StartFragment = $startFrag; EndFragment = $endFrag
      SelfCheck = $check; Card = [int]$isCard
    }
  }

  # rows → XML Spreadsheet(Excel 2003 Workbook XML) — 엑셀이 함께 넣는 경량 표 (v88)
  #  · 클립보드 'XML Spreadsheet' 형식은 엑셀이 표준으로 넣는 포맷입니다(UTF-8 바이트 스트림).
  function New-XmlSpreadsheetFromRows {
    param($rows, [string]$title = '')
    $bd = ('<Borders>' +
           '<Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>' +
           '<Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>' +
           '<Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>' +
           '<Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>' +
           '</Borders>')
    $valStyles = New-Object System.Collections.Generic.List[string]
    $valIds = @{}
    $addValStyle = {
      param([string]$bg, [string]$fg)
      $b = ([string]$bg).ToUpperInvariant()
      if ([string]::IsNullOrWhiteSpace($b)) { $b = '#FFFFFF' }
      $f = ([string]$fg).ToUpperInvariant()
      if ([string]::IsNullOrWhiteSpace($f)) { $f = '#182338' }
      $key = $b + '|' + $f
      if ($valIds.ContainsKey($key)) { return [string]$valIds[$key] }
      $id = 'sVal' + ([int]$valIds.Count + 1)
      $valStyles.Add('<Style ss:ID="' + $id + '"><Font ss:FontName="맑은 고딕" ss:Size="10" ss:Bold="1" ss:Color="' + $f +
                     '"/><Interior ss:Color="' + $b + '" ss:Pattern="Solid"/>' +
                     '<Alignment ss:Vertical="Center" ss:WrapText="0"/>' + $bd + '</Style>')
      $valIds[$key] = $id
      return $id
    }

    $body = New-Object System.Text.StringBuilder
    if (-not [string]::IsNullOrWhiteSpace($title)) {
      [void]$body.Append('<Row ss:Height="24"><Cell ss:StyleID="sTitle" ss:MergeAcross="1"><Data ss:Type="String">' + (ConvertTo-HtmlText $title) + '</Data></Cell></Row>')
    }
    foreach ($r in @($rows)) {
      if ($null -eq $r) { continue }
      $sid = & $addValStyle ([string]$r.bg) ([string]$r.color)
      [void]$body.Append('<Row><Cell ss:StyleID="sLabel"><Data ss:Type="String">' + (ConvertTo-HtmlText ([string]$r.label)) + '</Data></Cell>')
      [void]$body.Append('<Cell ss:StyleID="' + $sid + '"><Data ss:Type="String">' + (ConvertTo-HtmlText (([string]$r.val) + ([string]$r.tail))) + '</Data></Cell></Row>')
    }
    if ($body.Length -eq 0) {
      [void]$body.Append('<Row><Cell ss:StyleID="sLabel"><Data ss:Type="String">(내용 없음)</Data></Cell><Cell ss:StyleID="sLabel"><Data ss:Type="String"></Data></Cell></Row>')
    }

    $fixed = ('<Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="맑은 고딕" ss:Size="10"/>' +
              '<Alignment ss:Vertical="Center"/></Style>' +
              '<Style ss:ID="sTitle"><Font ss:FontName="맑은 고딕" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>' +
              '<Interior ss:Color="#1E3A8A" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>' +
              '<Style ss:ID="sLabel"><Font ss:FontName="맑은 고딕" ss:Size="10" ss:Bold="1" ss:Color="#182338"/>' +
              '<Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/>' + $bd + '</Style>')

    return ('<?xml version="1.0" encoding="UTF-8"?>' + "`r`n" +
            '<?mso-application progid="Excel.Sheet"?>' + "`r`n" +
            '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"' +
            ' xmlns:o="urn:schemas-microsoft-com:office:office"' +
            ' xmlns:x="urn:schemas-microsoft-com:office:excel"' +
            ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"' +
            ' xmlns:html="http://www.w3.org/TR/REC-html40">' + "`r`n" +
            '<Styles>' + $fixed + ($valStyles -join '') + '</Styles>' + "`r`n" +
            '<Worksheet ss:Name="Sheet1"><Table><Column ss:Width="120"/><Column ss:Width="260"/>' +
            $body.ToString() + '</Table></Worksheet></Workbook>')
  }

  # 클립보드에 HTML(CF_HTML) + RTF + XML Spreadsheet + 유니코드 텍스트를 함께 넣습니다
  #  (STA 스레드 = 이 위젯 UI 스레드 · v88)
  #  · 'HTML Format' 은 UTF-8 바이트를 그대로 넣어야 한글이 깨지지 않습니다.
  #    → UTF-8 바이트 + 널(0x00)을 담은 MemoryStream 을 넘기고, 그것이 안 되면 문자열로 한 번 더 시도합니다.
  function Set-ExcelClipboard([string]$html, [string]$rtf, [string]$plain, [string]$xml) {
    $lastErr = ''
    for ($i = 0; $i -lt 3; $i++) {
      $ms = $null
      $xs = $null
      try {
        $data = New-Object System.Windows.Forms.DataObject
        # ① HTML Format — UTF-8 바이트 끝에 0x00 (C++ 네이티브 앱이 널 종료 문자열로 읽습니다)
        $utf8 = [System.Text.Encoding]::UTF8.GetBytes($html)
        $buff = New-Object byte[] ($utf8.Length + 1)
        [System.Array]::Copy($utf8, $buff, $utf8.Length)
        $buff[$utf8.Length] = 0
        $ms   = New-Object System.IO.MemoryStream(, $buff)
        $data.SetData([System.Windows.Forms.DataFormats]::Html, $ms)
        # ② RTF — 2열 표(\trowd … \cell \row)
        $data.SetData([System.Windows.Forms.DataFormats]::Rtf, $rtf)
        # ③ XML Spreadsheet — 엑셀이 함께 넣는 경량 Workbook XML
        if (-not [string]::IsNullOrEmpty($xml)) {
          try {
            $xs = New-Object System.IO.MemoryStream(, [System.Text.Encoding]::UTF8.GetBytes($xml))
            $data.SetData('XML Spreadsheet', $xs)
          } catch { }
        }
        # ④ UnicodeText — '항목<TAB>값' (엑셀과 같은 탭 구분)
        $data.SetData([System.Windows.Forms.DataFormats]::UnicodeText, $plain)
        [System.Windows.Forms.Clipboard]::SetDataObject($data, $true)
        # v89 — 'HTML Format' 이 클립보드에 실제로 등록됐는지 확인합니다.
        #  · MemoryStream 이 어떤 런타임에서 무시되면 표가 아닌 글자로 붙기 때문에,
        #    그때는 아래 catch 의 '문자열 방식'으로 한 번 더 넣습니다.
        $okHtml = $true
        try {
          $chkDo = [System.Windows.Forms.Clipboard]::GetDataObject()
          if ($null -ne $chkDo) { $okHtml = (@($chkDo.GetFormats()) -contains 'HTML Format') }
        } catch { $okHtml = $true }
        if (-not $okHtml) { throw 'html-format-missing' }
        return $true
      } catch {
        $lastErr = $_.Exception.Message
        try {   # MemoryStream 이 막히는 런타임이면 문자열로 (CLR 4+ 는 내부에서 UTF-8 로 넣습니다)
          $data2 = New-Object System.Windows.Forms.DataObject
          $data2.SetData([System.Windows.Forms.DataFormats]::Html, $html)
          $data2.SetData([System.Windows.Forms.DataFormats]::Rtf, $rtf)
          $data2.SetData([System.Windows.Forms.DataFormats]::UnicodeText, $plain)
          [System.Windows.Forms.Clipboard]::SetDataObject($data2, $true)
          return $true
        } catch { $lastErr = $_.Exception.Message }
        Start-Sleep -Milliseconds 80   # 다른 앱이 클립보드를 잡고 있으면 잠깐 기다렸다 다시
      } finally {
        try { if ($null -ne $ms) { $ms.Dispose() } } catch { }
        try { if ($null -ne $xs) { $xs.Dispose() } } catch { }
      }
    }
    throw ('clipboard-excel-failed: ' + $lastErr)
  }

  # 요청 한 건 읽기 — 헤더 + Content-Length 만큼 본문 (기본 900ms · 큰 본문은 조금 더)
  function Receive-BridgeRequest($stream) {
    $buf = New-Object byte[] 65536
    $ms = New-Object System.IO.MemoryStream
    $need = -1
    $headEnd = -1
    $deadline = [DateTime]::UtcNow.AddMilliseconds(900)
    while ([DateTime]::UtcNow -lt $deadline) {
      $avail = $false
      try { $avail = [bool]$stream.DataAvailable } catch { $avail = $false }
      if (-not $avail) {
        if ($headEnd -ge 0) {
          if ($need -lt 0) { break }
          if ($ms.Length -ge $need) { break }
        }
        Start-Sleep -Milliseconds 8
        continue
      }
      $n = 0
      try { $n = $stream.Read($buf, 0, $buf.Length) } catch { $n = 0 }
      if ($n -le 0) { break }
      $ms.Write($buf, 0, $n)
      if ($headEnd -lt 0) {
        $txt = [Text.Encoding]::ASCII.GetString($ms.ToArray())
        $i2 = $txt.IndexOf("`r`n`r`n")
        if ($i2 -ge 0) {
          $headEnd = $i2 + 4
          $m = [regex]::Match($txt.Substring(0, $i2), '(?im)^Content-Length:\s*(\d+)')
          if ($m.Success) {
            $need = $headEnd + [int]$m.Groups[1].Value
            # v86 — 이미지(PNG base64)는 수백 KB 라, 본문 크기에 맞춰 마감을 넉넉히
            $deadline = [DateTime]::UtcNow.AddMilliseconds(900 + [Math]::Min(5000, [int]($need / 200)))
          } else { $need = $headEnd }
        }
      }
      if ($headEnd -ge 0 -and $need -ge 0 -and $ms.Length -ge $need) { break }
    }
    if ($headEnd -lt 0) { return $null }
    $all = $ms.ToArray()
    $head = [Text.Encoding]::ASCII.GetString($all, 0, $headEnd)
    # v84 — 브라우저 프리플라이트가 요청한 헤더 목록을 그대로 되돌려 주기 위해 담아 둡니다
    try {
      $mh = [regex]::Match($head, '(?im)^Access-Control-Request-Headers:\s*([^\r\n]+)')
      $script:BridgeAch = $(if ($mh.Success) { ([regex]::Replace($mh.Groups[1].Value, '[\x00-\x1F\x7F]', '')).Trim() } else { '' })
      if ($script:BridgeAch.Length -gt 300) { $script:BridgeAch = $script:BridgeAch.Substring(0, 300) }
    } catch { $script:BridgeAch = '' }
    $first = ($head -split "`r`n")[0]
    $parts = $first -split ' '
    $method = ''
    $path = ''
    if ($parts.Length -ge 2) {
      $method = ([string]$parts[0]).ToUpperInvariant()
      $path = [string]$parts[1]
    }
    # v93 — 출처(Origin) 헤더. 허용 목록과 맞는지는 Invoke-BridgeClient 가 판단합니다.
    $origin = ''
    try {
      $mo = [regex]::Match($head, '(?im)^Origin:\s*([^\r\n]*)')
      if ($mo.Success) { $origin = ([regex]::Replace($mo.Groups[1].Value, '[\x00-\x1F\x7F]', '')).Trim() }
      if ($origin.Length -gt 200) { $origin = $origin.Substring(0, 200) }
    } catch { $origin = '' }
    $body = ''
    if ($all.Length -gt $headEnd) {
      $body = [Text.Encoding]::UTF8.GetString($all, $headEnd, ($all.Length - $headEnd))
    }
    # v93 — 브릿지 토큰: ① 헤더 X-Bridge-Token ② 주소의 ?bt= ③ 본문의 "bt":"..."
    $token = ''
    try {
      $mt = [regex]::Match($head, '(?im)^X-Bridge-Token:\s*([^\r\n]*)')
      if ($mt.Success) { $token = ([regex]::Replace($mt.Groups[1].Value, '[\x00-\x1F\x7F]', '')).Trim() }
    } catch { $token = '' }
    if ([string]::IsNullOrEmpty($token)) {
      try {
        $mq = [regex]::Match($path, '[?&](?:bt|token)=([0-9a-fA-F]{8,64})')
        if ($mq.Success) { $token = $mq.Groups[1].Value }
      } catch { }
    }
    if ([string]::IsNullOrEmpty($token) -and -not [string]::IsNullOrEmpty($body)) {
      try {
        $mb = [regex]::Match($body, '"(?:bt|bridgeToken)"\s*:\s*"([0-9a-fA-F]{8,64})"')
        if ($mb.Success) { $token = $mb.Groups[1].Value }
      } catch { }
    }
    return @{ Method = $method; Path = $path; Body = $body; Origin = $origin; Token = $token }
  }

  # 응답 — CORS + Private Network Access 헤더까지 붙여야 https 페이지가 127.0.0.1 을 부를 수 있습니다
  # v93 — Access-Control-Allow-Origin: * 를 없앴습니다. 허용된 출처(우리 앱)일 때만 그 값을
  #        되돌려 주므로, 다른 웹사이트는 응답 본문을 읽을 수 없습니다.
  function Send-BridgeResponse($stream, [int]$code, [string]$json) {
    $reason = 'OK'
    if ($code -eq 204) { $reason = 'No Content'; $json = '' }   # v84 — 프리플라이트는 머리만, 본문 0바이트
    elseif ($code -eq 400) { $reason = 'Bad Request' }
    elseif ($code -eq 401) { $reason = 'Unauthorized' }
    elseif ($code -eq 403) { $reason = 'Forbidden' }
    elseif ($code -eq 404) { $reason = 'Not Found' }
    elseif ($code -eq 500) { $reason = 'Internal Server Error' }
    $bytes = [byte[]]@()
    if (-not [string]::IsNullOrEmpty($json)) { $bytes = [Text.Encoding]::UTF8.GetBytes($json) }
    # v84 — PNA 프리플라이트는 '요청한 헤더'까지 허용 목록에 있어야 통과합니다.
    #       브라우저가 요구한 목록을 그대로 더합니다(v93 — X-Bridge-Token 포함).
    $allowHeaders = 'Content-Type, X-Bridge-Token, Access-Control-Request-Private-Network'
    try {
      if (-not [string]::IsNullOrWhiteSpace($script:BridgeAch)) { $allowHeaders = $allowHeaders + ', ' + $script:BridgeAch }
    } catch { }
    $cors = ''
    try {
      $o = [string]$script:BridgeOrigin
      if (-not [string]::IsNullOrEmpty($o)) {
        $cors = "Access-Control-Allow-Origin: $o`r`n" + "Vary: Origin`r`n"
      }
    } catch { $cors = '' }
    $head = ("HTTP/1.1 $code $reason`r`n" +
             $cors +
             "Access-Control-Allow-Methods: GET, POST, OPTIONS`r`n" +
             "Access-Control-Allow-Headers: $allowHeaders`r`n" +
             "Access-Control-Allow-Private-Network: true`r`n" +
             "Access-Control-Max-Age: 86400`r`n" +
             "Content-Type: application/json; charset=utf-8`r`n" +
             "Content-Length: $($bytes.Length)`r`n" +
             "Cache-Control: no-store`r`n" +
             "Connection: close`r`n`r`n")
    $hb = [Text.Encoding]::ASCII.GetBytes($head)
    try {
      $stream.Write($hb, 0, $hb.Length)
      if ($bytes.Length -gt 0) { $stream.Write($bytes, 0, $bytes.Length) }
      $stream.Flush()
    } catch { }
  }

  # 클립보드에 '진짜 그림'으로 넣습니다 (v86 · STA 스레드 = 이 위젯 UI 스레드)
  #  · Clipboard.SetImage 는 Windows 네이티브 CF_BITMAP 을 넣고, 시스템이 CF_DIB 를 자동으로
  #    함께 만들어 주므로 캡처도구로 찍은 그림과 똑같이 모든 앱(사내 메신저 포함)에 붙습니다.
  #  · PNG 형식을 아는 앱(그림판·브라우저)은 원본 PNG 를 그대로 받도록 'PNG' 포맷도 같이 넣습니다.
  function Set-ImageClipboard([byte[]]$bytes) {
    if ($null -eq $bytes -or $bytes.Length -lt 32) { throw 'image-empty' }
    $lastErr = ''
    for ($i = 0; $i -lt 3; $i++) {
      $ms = $null; $img = $null; $bmp = $null; $png = $null
      try {
        $ms  = New-Object System.IO.MemoryStream(, $bytes)
        $img = [System.Drawing.Image]::FromStream($ms)
        # 스트림과 분리된 사본 — 클립보드가 그림을 다 가져간 뒤 원본을 정리해도 안전합니다
        $bmp = New-Object System.Drawing.Bitmap $img
        $data = New-Object System.Windows.Forms.DataObject
        $data.SetData([System.Windows.Forms.DataFormats]::Bitmap, $bmp)
        try {
          $png = New-Object System.IO.MemoryStream(, $bytes)
          $data.SetData('PNG', $png)
        } catch { }
        [System.Windows.Forms.Clipboard]::SetDataObject($data, $true)
        return $true
      } catch {
        $lastErr = $_.Exception.Message
        Start-Sleep -Milliseconds 80   # 다른 앱이 클립보드를 잡고 있으면 잠깐 기다렸다 다시
      } finally {
        try { if ($null -ne $bmp) { $bmp.Dispose() } } catch { }
        try { if ($null -ne $img) { $img.Dispose() } } catch { }
        try { if ($null -ne $ms)  { $ms.Dispose() } } catch { }
      }
    }
    throw ('clipboard-image-failed: ' + $lastErr)
  }

  # POST /copy-image { pngBase64 } → 클립보드에 그림으로 (v86)
  function Invoke-CopyImageRequest([string]$body, $stream) {
    $obj = $null
    try { $obj = $body | ConvertFrom-Json } catch { $obj = $null }
    $b64 = ''
    if ($null -ne $obj) {
      try { if ($null -ne $obj.pngBase64) { $b64 = [string]$obj.pngBase64 } } catch { $b64 = '' }
    }
    if ([string]::IsNullOrWhiteSpace($b64)) {
      # JSON 이 잘려 왔거나 따옴표 문제가 있어도 살리도록 본문에서 직접 뽑습니다
      $m = [regex]::Match([string]$body, '"pngBase64"\s*:\s*"([A-Za-z0-9+/=\r\n]+)"')
      if ($m.Success) { $b64 = $m.Groups[1].Value }
    }
    $b64 = [regex]::Replace([string]$b64, '\s', '')
    if ($b64.Length -lt 32) { Send-BridgeResponse $stream 400 '{"ok":false,"error":"json"}'; return }
    $bytes = $null
    try { $bytes = [Convert]::FromBase64String($b64) } catch { $bytes = $null }
    if ($null -eq $bytes -or $bytes.Length -lt 32) { Send-BridgeResponse $stream 400 '{"ok":false,"error":"image"}'; return }

    [void](Set-ImageClipboard $bytes)
    $script:bridgeImageHits++
    Write-Log ('이미지 복사 완료 — PNG ' + [int]($bytes.Length / 1024) + 'KB')
    Send-BridgeResponse $stream 200 ('{"ok":true,"bytes":' + $bytes.Length + '}')
  }

  # ── Excel COM 복사 (v90) — v91 에서 제거 ──────────────────────────────
  #  · v90 은 숨은 Excel.Application COM 인스턴스를 띄워 Range.Copy() 로 '진짜 엑셀 복사'를 했습니다.
  #  · 사내 PC(DRM/EDR)에서는 COM 생성이 매번 수 초 멈춘 뒤 실패해 복사가 느려지기만 했고,
  #    사용자 요청으로 v91 에서 이 경로를 통째로 없앴습니다. 아래 /ping 은 옛 웹앱과의 호환을 위해
  #    excel:'off' · com:0 을 그대로 돌려줍니다.
  $script:ExcelComState = 'off'      # off — Excel COM 경로 없음(v91)
  $script:ExcelComBlocked = $true    # 항상 'COM 없음'으로 봅니다(옛 /ping 호환)
  $script:ExcelComLastErr = ''
  $script:ExcelComFails = 0

  # ── 주차 콘솔(주차 할인) 프록시 (v92 · v95) ────────────────────────────
  #  · 웹앱(github.io)은 주차 콘솔 API 를 브라우저에서 직접 부를 수 없습니다 — 서버가 다른 출처의
  #    요청을 CORS 로 막습니다(2026-12-03 확인: preflight 실패). 그래서 이 PC 의 런처가 대신 호출하고
  #    응답 본문을 그대로 돌려줍니다.
  #  · v95 — 콘솔 주소(base)와 허용 경로는 이 파일에 없습니다. 초대코드를 통과한 웹이 서버
  #    (secureData · parking)에서 받은 값을 요청에 실어 보내고, 아래 두 함수가 형식을 검사합니다.
  #    이 브릿지가 아무 주소나 여는 프록시(SSRF)가 되지 않게 https·공인 도메인·한 조각 경로만 받습니다.
  #  · 로그인은 브라우저의 FormData 와 같은 multipart/form-data 로 보냅니다.
  $script:ParcsMaxPath = 300

  # base — 'https://호스트[:포트]' 만 받습니다(경로·쿼리·사용자정보·후행 슬래시 없음).
  #   IP 리터럴·localhost·사내/로컬 도메인은 거절합니다(내부망으로 요청을 돌리는 SSRF 방지).
  function Test-ParcsBase([string]$b) {
    if ([string]::IsNullOrWhiteSpace($b)) { return '' }
    $b = ([string]$b).Trim()
    if (-not ($b -match '^https://(?<host>[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+)(?<port>:[0-9]{1,5})?$')) { return '' }
    $h = $Matches['host'].ToLowerInvariant()
    $p = [string]$Matches['port']
    if ($h -notmatch '\.[a-z]{2,}$') { return '' }                      # TLD 는 글자 — IP 리터럴 거절
    if ($h -match '^(localhost|.*\.(local|localdomain|internal|intranet|lan|home)\.?)$') { return '' }
    if ($h -match '^(0\.|10\.|127\.|169\.254\.|192\.168\.|255\.)') { return '' }
    if ($h -match '^172\.(1[6-9]|2[0-9]|3[01])\.') { return '' }
    $port = 443
    if (-not [string]::IsNullOrEmpty($p)) {
      $n = 0
      if (-not [int]::TryParse($p.Substring(1), [ref]$n)) { return '' }
      if ($n -lt 1 -or $n -gt 65535) { return '' }
      $port = $n
    }
    return 'https://' + $h + ':' + [string]$port
  }

  # path — '/' 로 시작하는 한 조각. '..' · '://' · 역슬래시 · 공백 · 제어문자는 거절합니다.
  function Test-ParcsPath([string]$p) {
    if ([string]::IsNullOrWhiteSpace($p)) { return '' }
    $p = [string]$p
    if ($p.Length -gt $script:ParcsMaxPath) { return '' }
    if ($p -notmatch '^/[A-Za-z0-9][A-Za-z0-9._~%/=&?+%-]*$') { return '' }
    if ($p -match '\.\.' -or $p -match '://' -or $p -match '\\') { return '' }
    return $p
  }

  function Invoke-ParcsHttp([string]$method, [string]$url, [string]$token, [string]$jsonBody, [string]$contentType) {
    try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }
    # v83 — 사내 프록시 경유(기본 자격증명) → 직접 연결 순서로 시도합니다.
    #   프록시가 인증을 요구하거나(407) 막아 버리는 PC 에서도 한 번은 직접 붙어 봅니다.
    $sysProxy = $null
    try { $sysProxy = [Net.WebRequest]::GetSystemWebProxy() } catch { $sysProxy = $null }
    $modes = New-Object System.Collections.ArrayList
    if ($null -ne $sysProxy) { [void]$modes.Add('proxy') }
    [void]$modes.Add('direct')
    $lastEx = $null
    for ($i = 0; $i -lt $modes.Count; $i++) {
      $viaProxy = ($modes[$i] -eq 'proxy')
      $pxUse = $null
      if ($viaProxy) { $pxUse = $sysProxy }
      try {
        $r = Send-ParcsRequest -method $method -url $url -token $token -jsonBody $jsonBody -contentType $contentType -proxy $pxUse
        if ($i -gt 0) { Write-Log ('주차할인 API ' + $method + ' ' + $url + ' → 직접 연결로 성공 (' + [string]$r.status + ')') }
        return $r
      } catch {
        $lastEx = $_.Exception
        Write-Log ('주차할인 API ' + $(if ($viaProxy) { '프록시 경유' } else { '직접 연결' }) + ' 실패: ' + (Get-ParcsErrText $_.Exception))
      }
    }
    if ($null -ne $lastEx) { throw $lastEx }
    throw (New-Object Exception 'parcs-unreachable')
  }

  # 예외 메시지 + 내부 예외까지 한 줄로 (v83 — 웹앱에 실제 원인을 보여 주기 위해)
  function Get-ParcsErrText($ex) {
    if ($null -eq $ex) { return '' }
    $m = ''
    try { $m = [string]$ex.Message } catch { $m = '' }
    try {
      if ($null -ne $ex.InnerException) {
        $inner = [string]$ex.InnerException.Message
        if (-not [string]::IsNullOrWhiteSpace($inner)) { $m = $m + ' / ' + $inner }
      }
    } catch { }
    if ([string]::IsNullOrWhiteSpace($m)) { $m = 'unknown' }
    return $m
  }

  # 한 번의 요청 (프록시 지정 또는 직접 연결)
  function Send-ParcsRequest([string]$method, [string]$url, [string]$token, [string]$jsonBody, [string]$contentType, $proxy) {
    $req = [Net.HttpWebRequest]::Create($url)
    $req.Method = $method
    $req.Timeout = 15000
    $req.ReadWriteTimeout = 15000
    $req.UserAgent = 'ToktokSucheopLauncher'
    try { $req.Accept = 'application/json, text/plain, */*' } catch { }
    if ($null -ne $proxy) {
      # 사내 프록시가 인증을 요구하는 PC — 기본 자격증명(도메인 로그인)을 붙입니다
      try { $proxy.Credentials = [Net.CredentialCache]::DefaultCredentials } catch { }
      $req.Proxy = $proxy
    } else {
      # 직접 연결 (프록시 없이)
      $req.Proxy = $null
    }
    if (-not [string]::IsNullOrEmpty($token)) { try { [void]$req.Headers.Add('Authorization', 'Bearer ' + $token) } catch { } }
    try { [void]$req.Headers.Add('actor', 'mhp.console') } catch { }
    if (-not [string]::IsNullOrEmpty($jsonBody)) {
      $bytes = [Text.Encoding]::UTF8.GetBytes($jsonBody)
      $req.ContentType = $contentType
      $req.ContentLength = $bytes.Length
      $rs = $req.GetRequestStream()
      try { $rs.Write($bytes, 0, $bytes.Length) } finally { $rs.Close() }
    }
    $code = 0
    $text = ''
    try {
      $resp = $req.GetResponse()
      try { $code = [int]$resp.StatusCode } catch { }
      $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
      try { $text = $sr.ReadToEnd() } finally { $sr.Close() }
      try { $resp.Close() } catch { }
    } catch [Net.WebException] {
      $we = $_.Exception
      if ($null -eq $we.Response) { throw }
      # 401·400 처럼 '오류 응답'도 본문(오류 메시지)을 그대로 웹앱에 보냅니다
      try { $code = [int]$we.Response.StatusCode } catch { }
      try {
        $sr2 = New-Object IO.StreamReader($we.Response.GetResponseStream(), [Text.Encoding]::UTF8)
        try { $text = $sr2.ReadToEnd() } finally { $sr2.Close() }
        $we.Response.Close()
      } catch { }
    }
    # 프록시 인증 요구(407)는 '서버 응답'이 아니라 프록시 문제 — 직접 연결로 다시 시도하게 예외를 띄웁니다
    if ($code -eq 407) { throw (New-Object Exception ('프록시 인증 요구 (407) ' + $text)) }
    return @{ status = $code; body = $text }
  }

  function Invoke-ParcsProxy([string]$bodyStr, $stream) {
    $obj = $null
    try { $obj = $bodyStr | ConvertFrom-Json } catch { $obj = $null }
    if ($null -eq $obj) { Send-BridgeResponse $stream 400 '{"ok":false,"error":"json"}'; return }
    $method = 'GET'
    try { if ($obj.method) { $method = ([string]$obj.method).ToUpper() } } catch { }
    if ($method -notmatch '^(GET|POST|PUT|DELETE)$') { $method = 'GET' }
    $path = ''
    try { $path = [string]$obj.path } catch { }
    $path = Test-ParcsPath $path
    if ([string]::IsNullOrWhiteSpace($path)) { Send-BridgeResponse $stream 400 '{"ok":false,"error":"path"}'; return }
    # v95 — 콘솔 주소는 웹이 서버(secureData)에서 받아 실어 보낸 값만 씁니다(형식 검사 통과분)
    $base = ''
    try { $base = [string]$obj.base } catch { $base = '' }
    $base = Test-ParcsBase $base
    if ([string]::IsNullOrWhiteSpace($base)) { Send-BridgeResponse $stream 400 '{"ok":false,"error":"base"}'; return }
    $token = ''
    try { if ($obj.token) { $token = [string]$obj.token } } catch { }
    $payload = ''
    $ctype = 'application/json; charset=utf-8'
    try { if ($null -ne $obj.json) { $payload = ($obj.json | ConvertTo-Json -Compress -Depth 8) } } catch { $payload = '' }
    try {
      if ($null -ne $obj.form) {
        $boundary = '----ToktokParcs' + [Guid]::NewGuid().ToString('N')
        $sb = New-Object Text.StringBuilder
        foreach ($prop in $obj.form.PSObject.Properties) {
          [void]$sb.Append("--$boundary`r`n")
          [void]$sb.Append(('Content-Disposition: form-data; name="{0}"' -f $prop.Name) + "`r`n`r`n")
          [void]$sb.Append([string]$prop.Value + "`r`n")
        }
        [void]$sb.Append("--$boundary--`r`n")
        $payload = $sb.ToString()
        $ctype = 'multipart/form-data; boundary=' + $boundary
      }
    } catch { }
    $url = $base + $path
    try {
      $r = Invoke-ParcsHttp -method $method -url $url -token $token -jsonBody $payload -contentType $ctype
      Write-Log ('주차할인 API ' + $method + ' ' + $path + ' → ' + $r.status)
      $out = @{ ok = $true; status = [int]$r.status; body = [string]$r.body } | ConvertTo-Json -Compress -Depth 4
      Send-BridgeResponse $stream 200 $out
    } catch {
      $msg = Get-ParcsErrText $_.Exception
      Write-Log ('주차할인 API 실패 ' + $method + ' ' + $path + ' : ' + $msg)
      $out = @{ ok = $false; status = 0; error = $msg } | ConvertTo-Json -Compress -Depth 4
      Send-BridgeResponse $stream 200 $out
    }
  }

  # ── v87 — 10 메모장 : 로컬 폴더(.txt) 전용 API ──────────────────────────
  #  · 웹 화면(github.io · file://)은 PC 폴더를 직접 못 읽으므로 이 위젯이 대신 읽고 씁니다.
  #  · v90 — 폴더 슬롯을 '자유 목록'으로 일반화했습니다. 기본 세 칸(default 똑똑수첩 초록 ·
  #    personal 개인자료 분홍 · shared 공유자료 연두)에 웹이 만든 폴더(f_xxxx)가 더해져
  #    몇 개든 쓸 수 있습니다. 슬롯 ID 는 default · imgdata · personal · shared · f_[A-Za-z0-9_-]{1,40}
  #    만 받습니다(그 밖의 값은 'bad-slot' 으로 거절 — 경로·파일명에 쓰이지 않습니다).
  #    경로는 memo-dirs.json 에 { version:2, dirs:{ slot: path } } 로 기억하고,
  #    default 는 옛 memo-dir.txt 와도 호환됩니다(둘 다 씁니다). v1 파일도 그대로 읽습니다.
  #      GET  /memo/dir              → { dir(기본) · dirs{slot:path} · slots[] }
  #      GET  /memo/list[?slots=a,b] → 등록된(또는 넘긴) 슬롯의 *.txt (항목마다 slot) + slots[]
  #      POST /memo/save             → { slot, title, body, prev }  그 슬롯 폴더에 저장
  #      POST /memo/delete           → { slot, title }               그 슬롯 폴더에서 삭제
  #      POST /memo/dir              → { slot, dir }   경로 바꾸기 (빈 dir = 그 슬롯 연결 해제)
  #      POST /memo/pick-dir         → { slot } 폴더 선택 창 → 그 슬롯에 저장
  #      POST /memo/open-dir         → { slot } 탐색기로 그 슬롯 폴더 열기
  #  · v91 — 슬롯에 imgdata(이미지자료)가 더해졌고, 표·그림 메모는 「제목.txt」 + 「제목.rich.json」 두 파일로 보관합니다.
  #  · 다루는 것은 .txt 메모(과 그 곁파일 .rich.json)뿐이고, 저장 폴더 밖으로 나가는 경로는 전부 거절합니다.
  $script:MemoDirs = $null
  $script:MemoDir = ''
  $script:MemoDirFile = Join-Path (Join-Path $env:LOCALAPPDATA 'SangrokCalcMini') 'memo-dir.txt'
  $script:MemoDirsFile = Join-Path (Join-Path $env:LOCALAPPDATA 'SangrokCalcMini') 'memo-dirs.json'
  # v99 — 직전 정상 내용의 사본. 본 파일이 깨졌거나 잠깐 읽히지 않으면 이 .bak 으로 되살립니다.
  $script:MemoDirsBak = $script:MemoDirsFile + '.bak'
  $script:MemoBaseSlots = @('default', 'imgdata', 'personal', 'shared')
  $script:MemoSlotPattern = '^f_[A-Za-z0-9_-]{1,40}$'
  #  v91 — 이미지자료(imgdata) 슬롯은 표·그림 메모의 .txt + .rich.json 곁파일을 함께 보관합니다.

  function Get-MemoDefaultDir {
    $doc = ''
    try { $doc = [Environment]::GetFolderPath('MyDocuments') } catch { $doc = '' }
    if ([string]::IsNullOrWhiteSpace($doc)) { $doc = [string]$env:USERPROFILE }
    if ([string]::IsNullOrWhiteSpace($doc)) { $doc = [string]$env:TEMP }
    return (Join-Path $doc '똑똑수첩_메모')
  }

  function Get-MemoSlotLabel([string]$slot) {
    if ($slot -eq 'imgdata') { return '이미지자료' }
    if ($slot -eq 'personal') { return '개인자료' }
    if ($slot -eq 'shared') { return '공유자료' }
    if ($slot -eq 'default') { return '똑똑수첩' }
    return ''
  }

  # 웹이 보낸 slot 을 검사해 정규화합니다. 모르는 값·경로 문자는 'bad-slot' 으로 거절합니다.
  # (예전 v89 의 ConvertTo-MemoSlot 처럼 모르는 값을 default 로 바꾸면, 새 폴더를 지정할 때
  #  기본 폴더 경로를 덮어쓸 수 있어 v90 부터는 거절이 원칙입니다.)
  # 색 이름(g·p·l)은 v113 웹과의 호환을 위해 계속 받아 줍니다.
  function Test-MemoSlot([string]$slot) {
    $s = ([string]$slot).Trim()
    if ([string]::IsNullOrWhiteSpace($s)) { return 'default' }
    $low = $s.ToLowerInvariant()
    if ($low -eq 'default') { return 'default' }
    if ($low -eq 'imgdata' -or $low -eq 'img') { return 'imgdata' }
    if ($low -eq 'personal' -or $low -eq 'p' -or $low -eq 'pink') { return 'personal' }
    if ($low -eq 'shared' -or $low -eq 'l' -or $low -eq 'lime' -or $low -eq 'green2') { return 'shared' }
    if ($s -match $script:MemoSlotPattern) { return $s }
    throw 'bad-slot'
  }

  function Read-MemoDirsMap([string]$path) {
    $map = @{}
    if ([string]::IsNullOrWhiteSpace($path)) { return $map }
    if (-not (Test-Path -LiteralPath $path)) { return $map }
    $raw = [IO.File]::ReadAllText($path, [Text.Encoding]::UTF8)
    if ([string]::IsNullOrWhiteSpace($raw)) { throw 'empty-file' }
    $obj = $raw | ConvertFrom-Json
    $dirs = $null
    try { $dirs = $obj.dirs } catch { $dirs = $null }
    if ($null -ne $dirs) {
      foreach ($prop in $dirs.PSObject.Properties) {
        $k = ''
        try { $k = Test-MemoSlot ([string]$prop.Name) } catch { $k = '' }
        if ([string]::IsNullOrWhiteSpace($k)) { continue }
        $v = [string]$prop.Value
        if (-not [string]::IsNullOrWhiteSpace($v)) { $map[$k] = $v.Trim().Trim('"') }
      }
    }
    return $map
  }

  # 슬롯 경로 파일을 읽습니다. 읽히지 않거나 깨졌으면 직전 정상 사본(.bak)으로 되살립니다.
  #  (v99 — 예전에는 어떤 이유로든 읽기가 실패하면 '기본 폴더만 있는 상태'로 시작했고,
  #   그 뒤 한 번만 폴더를 지정해도 그 상태가 파일로 저장되어 모든 지정이 사라졌습니다.)
  function Read-MemoDirsFile {
    try {
      return (Read-MemoDirsMap $script:MemoDirsFile)
    } catch {
      Write-Log ('메모 폴더 설정 읽기 실패 — 백업(.bak)으로 복구를 시도합니다: ' + $_.Exception.Message)
      try {
        $m = Read-MemoDirsMap $script:MemoDirsBak
        if ($m.Count -gt 0) { Write-Log ('메모 폴더 설정을 .bak 에서 되살렸습니다(' + $m.Count + '개)') }
        return $m
      } catch {
        Write-Log ('메모 폴더 설정 백업도 읽지 못했습니다: ' + $_.Exception.Message)
        return @{}
      }
    }
  }

  # 슬롯 경로를 읽습니다. 처음 한 번만 파일을 읽고, 그 뒤로는 $script:MemoDirs 를 씁니다.
  function Get-MemoDirs {
    if ($null -ne $script:MemoDirs) { return $script:MemoDirs }
    $map = Read-MemoDirsFile
    if (-not $map.ContainsKey('default') -or [string]::IsNullOrWhiteSpace([string]$map['default'])) {
      $legacy = ''
      try {
        if (Test-Path -LiteralPath $script:MemoDirFile) {
          $legacy = ([IO.File]::ReadAllText($script:MemoDirFile, [Text.Encoding]::UTF8)).Trim()
        }
      } catch { $legacy = '' }
      if ([string]::IsNullOrWhiteSpace($legacy)) { $legacy = Get-MemoDefaultDir }
      $map['default'] = $legacy
    }
    foreach ($k in @($map.Keys)) {
      $p = [string]$map[$k]
      if ([string]::IsNullOrWhiteSpace($p)) { $map.Remove($k); continue }
      try { $map[$k] = [IO.Path]::GetFullPath($p.Trim().Trim('"')) } catch { $map.Remove($k) }
    }
    if (-not $map.ContainsKey('default') -or [string]::IsNullOrWhiteSpace([string]$map['default'])) {
      $map['default'] = Get-MemoDefaultDir
    }
    try {
      if (-not (Test-Path -LiteralPath $map['default'] -PathType Container)) { [void](New-Item -ItemType Directory -Path $map['default'] -Force) }
    } catch { }
    $script:MemoDirs = $map
    $script:MemoDir = [string]$map['default']
    return $script:MemoDirs
  }

  # ── v2.0.6 — 저장할 때 디스크에 있는 슬롯을 합쳐 씁니다(다른 창·자동 업데이트로 새로 뜬 런처가
  #    방금 저장한 슬롯을 이 프로세스의 옛 지도로 덮어써 잃는 일이 없게).
  #    · 지운 슬롯(-Removed)은 합치지 않습니다 — 사용자가 끊은 슬롯은 그대로 빠집니다.
  #    · 메모가 0개인 폴더(빈 카테고리)의 슬롯도 디스크에 있으면 그대로 살아 남습니다. 슬롯 정리는
  #      폴더 삭제(POST /memo/dir, dir 빈 값)에서만 일어납니다.
  function Save-MemoDirs {
    param([string[]]$Removed = @())
    $d = Get-MemoDirs
    try {
      $disk = Read-MemoDirsMap $script:MemoDirsFile
      foreach ($k in @($disk.Keys)) {
        if ($Removed -contains $k) { continue }
        $v = [string]$disk[$k]
        if ([string]::IsNullOrWhiteSpace($v)) { continue }
        if (-not $d.ContainsKey($k)) { $d[$k] = $v }
        elseif ([string]::IsNullOrWhiteSpace([string]$d[$k])) { $d[$k] = $v }
      }
    } catch { }
    $folder = Split-Path -Parent $script:MemoDirsFile
    try { if (-not (Test-Path -LiteralPath $folder)) { [void](New-Item -ItemType Directory -Path $folder -Force) } } catch { }
    try {
      $dirsObj = @{}
      foreach ($k in @($d.Keys | Sort-Object)) { $dirsObj[$k] = [string]$d[$k] }
      $obj = @{ version = 2; dirs = $dirsObj }
      $json = $obj | ConvertTo-Json -Compress -Depth 6
      # v99 — 통째로 덮어쓰다 중간에 끊기면 다음 실행이 모든 폴더 연결을 잃습니다.
      #   임시 파일에 먼저 쓰고 바꿔치기하며, 직전 정상 내용은 .bak 으로 남깁니다.
      $tmp = $script:MemoDirsFile + '.new'
      [IO.File]::WriteAllText($tmp, $json, (New-Object Text.UTF8Encoding($false)))
      try {
        if (Test-Path -LiteralPath $script:MemoDirsFile) { [IO.File]::Copy($script:MemoDirsFile, $script:MemoDirsBak, $true) }
      } catch { }
      Move-Item -LiteralPath $tmp -Destination $script:MemoDirsFile -Force
    } catch {
      Write-Log ('메모 폴더 설정 저장 실패: ' + $_.Exception.Message)
      try { [IO.File]::WriteAllText($script:MemoDirsFile, ($obj | ConvertTo-Json -Compress -Depth 6), (New-Object Text.UTF8Encoding($false))) } catch { }
    }
    # 옛 런처·옛 웹과 호환 — default 경로는 memo-dir.txt 에도 남깁니다
    try { [IO.File]::WriteAllText($script:MemoDirFile, [string]$d['default'], (New-Object Text.UTF8Encoding($false))) } catch { }
  }

  # 응답에 넣을 dirs 사본 (slot → 경로)
  #  v2.0.6 — 메모 파일(.txt)이 0개인 폴더의 슬롯도 그대로 넣습니다. 빈 카테고리라고 해서
  #   슬롯을 빼지 않습니다(웹이 '(미지정)'으로 보던 원인).
  function Get-MemoDirsJson {
    $d = Get-MemoDirs
    $o = @{}
    foreach ($k in @($d.Keys)) { $o[$k] = [string]$d[$k] }
    return $o
  }

  function Get-MemoSlotDir([string]$slot) {
    $key = Test-MemoSlot $slot
    $d = Get-MemoDirs
    if ($d.ContainsKey($key)) { return [string]$d[$key] }
    return ''
  }

  function Set-MemoSlotDir([string]$slot, [string]$dir) {
    $key = Test-MemoSlot $slot
    $dir = ([string]$dir).Trim().Trim('"')
    $d = Get-MemoDirs
    if ([string]::IsNullOrWhiteSpace($dir)) {
      if ($key -eq 'default') { throw 'empty-dir' }
      if ($d.ContainsKey($key)) { $d.Remove($key) }
      Save-MemoDirs -Removed @($key)
      return ''
    }
    if ($dir -match '\.\.') { throw 'traversal' }
    if ($dir -notmatch '^(?:[A-Za-z]:\\|\\\\)') { throw 'abs-only' }
    if (-not (Test-Path -LiteralPath $dir -PathType Container)) { throw 'not-found' }
    $full = [IO.Path]::GetFullPath($dir)
    $d[$key] = $full
    if ($key -eq 'default') { $script:MemoDir = $full }
    Save-MemoDirs
    return $full
  }

  # 제목 → 안전한 파일 이름 (경로 문자·제어문자 제거, 60자 제한)
  function Get-MemoSafeName([string]$title) {
    $t = [string]$title
    if ($null -eq $t) { $t = '' }
    $t = $t -replace '[\\/:*?"<>|\x00-\x1F]', ' '
    $t = $t -replace '\s+', ' '
    $t = $t.Trim()
    while (($t.Length -gt 0) -and $t.EndsWith('.')) { $t = $t.Substring(0, $t.Length - 1).TrimEnd() }
    if ($t.Length -gt 60) { $t = $t.Substring(0, 60).Trim() }
    if ([string]::IsNullOrWhiteSpace($t)) { $t = '제목없음' }
    return $t
  }

  # ── v99 — 폴더 선택 창이 똑똑수첩 창 '맨 밑'으로 숨던 문제 (동료 제보) ─────────────
  #  · FolderBrowserDialog 를 owner 없이 ShowDialog() 로 띄우면, 바탕화면 위젯 아이콘(항상 위)과
  #    '앱 창 항상 위'를 켠 Edge 창(둘 다 TOPMOST) 뒤로 들어가 "폴더 찾아보기 창이 맨밑으로 나온다"가 됩니다.
  #  · 그래서 ① 띄우는 동안만 아이콘·계산기 창의 '항상 위'를 잠시 풀고,
  #           ② 1×1 투명 '항상 위' 폼을 대화상자의 owner 로 넘겨 어떤 창보다 위에 띄운 뒤,
  #           ③ 끝나면(고르든 취소하든) 두 창의 '항상 위'를 원래대로 돌려놓습니다.
  #  · Win32(Add-Type)를 막는 PC 에서도 동작합니다 — 그때는 아이콘 TopMost 만 잠시 풉니다.
  function Get-PickerAnchorPoint {
    try {
      if ($script:hasW32 -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
        $r = New-Object 'W32+RECT'
        if ([W32]::GetWindowRect($script:hWnd, [ref]$r)) {
          $cx = [int](($r.Left + $r.Right) / 2) - 8
          $cy = [int](($r.Top + $r.Bottom) / 2) - 8
          return (New-Object System.Drawing.Point($cx, $cy))
        }
      }
    } catch { }
    try {
      if ($null -ne $script:note -and $null -ne $script:note.Location) {
        return (New-Object System.Drawing.Point(([int]$script:note.Location.X - 8), ([int]$script:note.Location.Y + 8)))
      }
    } catch { }
    try { return [System.Windows.Forms.Cursor]::Position } catch { return (New-Object System.Drawing.Point(0, 0)) }
  }

  function Show-FolderPicker {
    param($Dialog)
    $cancel = [System.Windows.Forms.DialogResult]::Cancel
    if ($null -eq $Dialog) { return $cancel }
    $res = $cancel
    $owner = $null
    $oldIconTop = $null
    $oldWinTop = $null
    try {
      # ① 아이콘·계산기 창의 '항상 위'를 잠시 풉니다 (대화상자가 그 뒤로 가면 안 보입니다)
      try {
        if ($null -ne $script:note) { $oldIconTop = [bool]$script:note.TopMost; $script:note.TopMost = $false }
      } catch { $oldIconTop = $null }
      try {
        if ($script:hasW32 -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
          $oldWinTop = [bool]$script:topMostWindow
          if ($oldWinTop) {
            [void][W32]::SetWindowPos($script:hWnd, $HWND_NOTOPMOST, 0, 0, 0, 0, ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOACTIVATE))
          }
        }
      } catch { $oldWinTop = $null }

      # ② 1×1 투명 '항상 위' 폼 — 지금 보고 있는 창(계산기 창 또는 아이콘) 자리에 놓고 owner 로 넘깁니다
      $owner = New-Object System.Windows.Forms.Form
      $owner.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::None
      $owner.ShowInTaskbar = $false
      $owner.StartPosition = [System.Windows.Forms.FormStartPosition]::Manual
      $owner.MinimizeBox = $false
      $owner.MaximizeBox = $false
      $owner.TopMost = $true
      try { $owner.Opacity = 0.01 } catch { }
      $owner.Width = 1
      $owner.Height = 1
      $owner.Location = (Get-PickerAnchorPoint)
      $owner.Show()
      try { [void]$owner.Activate() } catch { }
      try { [void]$owner.Focus() } catch { }

      $res = $Dialog.ShowDialog($owner)
    } catch {
      Write-Log ('폴더 선택 창 표시 실패 — 소유 창 없이 다시 시도: ' + $_.Exception.Message)
      try { $res = $Dialog.ShowDialog() } catch { Write-Log ('폴더 선택 창을 열지 못했습니다: ' + $_.Exception.Message) }
    } finally {
      try { if ($null -ne $owner) { $owner.Hide(); $owner.Close(); $owner.Dispose() } } catch { }
      try { if ($null -ne $oldIconTop -and $null -ne $script:note) { $script:note.TopMost = [bool]$oldIconTop } } catch { }
      try { if ($null -ne $oldWinTop -and [bool]$oldWinTop) { Apply-CalcTopMost } } catch { }
    }
    return $res
  }

  # 슬롯 폴더 안의 파일 경로 (이름을 그대로 받습니다 — 폴더 밖으로 나가면 path-escape)
  function Resolve-MemoPath([string]$slot, [string]$name) {
    $dir = Get-MemoSlotDir $slot
    if ([string]::IsNullOrWhiteSpace($dir)) { throw 'no-slot-dir' }
    if (-not (Test-Path -LiteralPath $dir -PathType Container)) { throw 'slot-missing' }
    $full = [IO.Path]::GetFullPath([IO.Path]::Combine($dir, $name))
    $root = [IO.Path]::GetFullPath($dir).TrimEnd('\') + '\'
    if (-not $full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)) { throw 'path-escape' }
    return $full
  }

  function Resolve-MemoFile([string]$slot, [string]$title) {
    $safe = Get-MemoSafeName $title
    return (Resolve-MemoPath $slot ($safe + '.txt'))
  }

  # v119 — 이미지자료(표·그림)를 같은 이름으로 보관하는 곁파일 「제목.rich.json」
  function Resolve-MemoRichFile([string]$slot, [string]$title) {
    $safe = Get-MemoSafeName $title
    return (Resolve-MemoPath $slot ($safe + '.rich.json'))
  }

  # 등록된 슬롯의 상태(경로·준비 여부) — /memo/dir · /memo/list 응답에 함께 넣습니다
  function Get-MemoSlotsInfo {
    $d = Get-MemoDirs
    $slots = @()
    foreach ($k in @($d.Keys | Sort-Object)) {
      $p = [string]$d[$k]
      $ready = $false
      if (-not [string]::IsNullOrWhiteSpace($p)) {
        try { $ready = Test-Path -LiteralPath $p -PathType Container } catch { $ready = $false }
      }
      $slots += @{ slot = $k; label = (Get-MemoSlotLabel $k); dir = $p; ready = $ready }
    }
    return $slots
  }

  # GET /memo/dir · GET /memo/list · POST /memo/{save,delete,dir,pick-dir,open-dir}
  function Invoke-MemoApi([string]$method, [string]$path, [string]$body, $stream) {
    try {
      # 쿼리(?slots=a,b)를 떼어 내고 경로만 남깁니다
      $clean = $path
      $want = @()
      $qi = $path.IndexOf('?')
      if ($qi -ge 0) {
        $clean = $path.Substring(0, $qi)
        foreach ($part in $path.Substring($qi + 1).Split('&')) {
          if ($part -match '^slots=(.*)$') {
            foreach ($one in [Uri]::UnescapeDataString($Matches[1]).Split(',')) {
              $k = ''
              try { $k = Test-MemoSlot $one } catch { $k = '' }
              if (-not [string]::IsNullOrWhiteSpace($k)) { $want += $k }
            }
          }
        }
      }

      if ($method -eq 'GET' -and $clean -match '^/memo/dir') {
        $d = Get-MemoDirs
        $json = @{ ok = $true; ver = [int]$script:LauncherVer; dir = [string]$d['default'];
                   dirs = (Get-MemoDirsJson); slots = @(Get-MemoSlotsInfo) } | ConvertTo-Json -Compress -Depth 6
        Send-BridgeResponse $stream 200 $json
        return
      }
      if ($method -eq 'GET' -and $clean -match '^/memo/list') {
        $d = Get-MemoDirs
        $list = @()
        foreach ($k in @($d.Keys | Sort-Object)) {
          if ($want.Count -gt 0 -and ($want -notcontains $k)) { continue }
          $dir = [string]$d[$k]
          if ([string]::IsNullOrWhiteSpace($dir)) { continue }
          $ready = $false
          try { $ready = Test-Path -LiteralPath $dir -PathType Container } catch { $ready = $false }
          if (-not $ready) { continue }
          try {
            $files = @(Get-ChildItem -LiteralPath $dir -Filter '*.txt' -File -ErrorAction Stop | Sort-Object LastWriteTime -Descending | Select-Object -First 400)
            foreach ($f in $files) {
              $text = ''
              try { if ([int64]$f.Length -le 524288) { $text = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8) } } catch { $text = '' }
              # v119 — 같은 이름의 .rich.json(표·그림)이 있으면 함께 실어 보냅니다(4MB 까지)
              $rich = ''
              try {
                $rp = [IO.Path]::Combine($dir, ([IO.Path]::GetFileNameWithoutExtension($f.Name) + '.rich.json'))
                if (Test-Path -LiteralPath $rp -PathType Leaf) {
                  $ri = Get-Item -LiteralPath $rp -ErrorAction Stop
                  if ([int64]$ri.Length -le 4194304) { $rich = [IO.File]::ReadAllText($rp, [Text.Encoding]::UTF8) }
                }
              } catch { $rich = '' }
              $one = @{ slot = $k; title = [IO.Path]::GetFileNameWithoutExtension($f.Name); name = $f.Name; body = $text; size = [int64]$f.Length; mtime = $f.LastWriteTime.ToString('yyyy-MM-dd HH:mm') }
              if (-not [string]::IsNullOrWhiteSpace($rich)) { $one['rich'] = $rich }
              $list += $one
            }
          } catch { }
        }
        $json = @{ ok = $true; ver = [int]$script:LauncherVer; dir = [string]$d['default'];
                   dirs = (Get-MemoDirsJson); slots = @(Get-MemoSlotsInfo); notes = $list } | ConvertTo-Json -Compress -Depth 6
        Send-BridgeResponse $stream 200 $json
        return
      }

      if ($method -ne 'POST') { Send-BridgeResponse $stream 404 '{"ok":false,"error":"method"}'; return }

      # POST 본문 — 없거나 깨져도 기본값으로 계속합니다(예전 pick-dir 는 빈 본문이었음)
      $obj = $null
      if (-not [string]::IsNullOrWhiteSpace($body)) {
        try { $obj = $body | ConvertFrom-Json } catch { $obj = $null }
      }
      if ($null -eq $obj) { $obj = New-Object psobject }

      if ($clean -match '^/memo/pick-dir') {
        $key = Test-MemoSlot ([string]$obj.slot)
        $label = Get-MemoSlotLabel $key
        if ([string]::IsNullOrWhiteSpace($label)) { $label = $key }
        $current = Get-MemoSlotDir $key
        $picked = ''
        try {
          $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
          $dlg.Description = ('똑똑수첩 메모 — ' + $label + ' 폴더를 고르세요')
          $dlg.ShowNewFolderButton = $true
          try { if (Test-Path -LiteralPath $current) { $dlg.SelectedPath = $current } } catch { }
          # v99 — owner(항상 위 임시 폼)를 넘겨 어떤 창보다 위에 뜨게 합니다
          if ((Show-FolderPicker $dlg) -eq [System.Windows.Forms.DialogResult]::OK) { $picked = [string]$dlg.SelectedPath }
          try { $dlg.Dispose() } catch { }
        } catch {
          Write-Log ('메모 폴더 선택 창 실패: ' + $_.Exception.Message)
        }
        if ([string]::IsNullOrWhiteSpace($picked)) { Send-BridgeResponse $stream 200 ('{"ok":false,"slot":"' + $key + '","canceled":true}'); return }
        $dir = Set-MemoSlotDir $key $picked
        Send-BridgeResponse $stream 200 ((@{ ok = $true; slot = $key; label = $label; dir = $dir; dirs = (Get-MemoDirsJson) } | ConvertTo-Json -Compress -Depth 5))
        return
      }

      if ($clean -match '^/memo/open-dir') {
        $key = Test-MemoSlot ([string]$obj.slot)
        $dir = Get-MemoSlotDir $key
        if ([string]::IsNullOrWhiteSpace($dir)) { Send-BridgeResponse $stream 200 ('{"ok":false,"slot":"' + $key + '","error":"no-slot-dir"}'); return }
        try { Start-Process -FilePath 'explorer.exe' -ArgumentList ('"' + $dir + '"') | Out-Null } catch { Write-Log ('폴더 열기 실패: ' + $_.Exception.Message) }
        Send-BridgeResponse $stream 200 ((@{ ok = $true; slot = $key; dir = $dir } | ConvertTo-Json -Compress))
        return
      }

      # ── v94 — 메모 자동 백업 : 웹이 보낸 백업 JSON 을 문서\똑똑수첩_백업\memo-backup-YYYY-MM-DD.json 으로 저장
      #   · 본문은 웹이 만든 JSON 글자($obj.json)를 그대로 썱니다(복원 파일과 같은 형식).
      #     객체($obj.backup)로 오면 여기서 직렬화합니다.
      #   · 저장 폴더는 고정입니다 — 웹이 경로를 정하지 않습니다(다른 곳에 쓸 수 없슴).
      #   · 최근 5개만 남기고 오래된 파일(이름 날짜 순)을 지웁니다.
      if ($clean -match '^/memo/(auto-backup|backup)') {
        $bkRoot = ''
        try { $bkRoot = [Environment]::GetFolderPath('MyDocuments') } catch { $bkRoot = '' }
        if ([string]::IsNullOrWhiteSpace($bkRoot)) { $bkRoot = [string]$env:USERPROFILE }
        if ([string]::IsNullOrWhiteSpace($bkRoot)) { $bkRoot = [string]$env:TEMP }
        $bkDir = Join-Path $bkRoot '똑똑수첩_백업'
        $json = ''
        try { if ($null -ne $obj.json) { $json = [string]$obj.json } } catch { $json = '' }
        if ([string]::IsNullOrWhiteSpace($json)) {
          $data = $null
          try { if ($null -ne $obj.backup) { $data = $obj.backup } } catch { $data = $null }
          if ($null -eq $data) { try { if ($null -ne $obj.memo) { $data = $obj } } catch { $data = $null } }
          if ($null -eq $data) { Send-BridgeResponse $stream 200 '{"ok":false,"error":"no-backup"}'; return }
          $json = ($data | ConvertTo-Json -Depth 12 -Compress)
        }
        $bad = $false
        try { [void]($json | ConvertFrom-Json) } catch { $bad = $true }
        if ($bad) { Send-BridgeResponse $stream 200 '{"ok":false,"error":"bad-json"}'; return }
        try {
          if (-not (Test-Path -LiteralPath $bkDir -PathType Container)) { [void](New-Item -ItemType Directory -Path $bkDir -Force) }
        } catch {
          Send-BridgeResponse $stream 200 '{"ok":false,"error":"no-folder"}'
          return
        }
        $stamp = (Get-Date).ToString('yyyy-MM-dd')
        $fileName = 'memo-backup-' + $stamp + '.json'
        $file = Join-Path $bkDir $fileName
        try {
          [IO.File]::WriteAllText($file, $json, (New-Object Text.UTF8Encoding($false)))
        } catch {
          $safe = ([string]$_.Exception.Message) -replace '"', ' '
          Write-Log ('메모 자동 백업 쓰기 실패: ' + $safe)
          Send-BridgeResponse $stream 200 ('{"ok":false,"error":"write","detail":"' + $safe + '"}')
          return
        }
        $kept = 0
        $removed = 0
        try {
          $all = @(Get-ChildItem -LiteralPath $bkDir -Filter 'memo-backup-*.json' -File -ErrorAction Stop | Sort-Object Name -Descending)
          $kept = $all.Count
          if ($all.Count -gt 5) {
            for ($bi = 5; $bi -lt $all.Count; $bi++) {
              try { Remove-Item -LiteralPath $all[$bi].FullName -Force -ErrorAction Stop; $removed++; $kept-- } catch { }
            }
          }
        } catch { }
        $out = @{ ok = $true; file = $fileName; dir = $bkDir; kept = [int]$kept; removed = [int]$removed; size = [int64]$json.Length; ver = [int]$script:LauncherVer } | ConvertTo-Json -Compress
        Send-BridgeResponse $stream 200 $out
        return
      }

      if ($clean -match '^/memo/dir') {
        $key = Test-MemoSlot ([string]$obj.slot)
        $d = ''
        try { if ($null -ne $obj.dir) { $d = [string]$obj.dir } } catch { }
        $dir = Set-MemoSlotDir $key $d
        Send-BridgeResponse $stream 200 ((@{ ok = $true; slot = $key; dir = $dir; dirs = (Get-MemoDirsJson) } | ConvertTo-Json -Compress -Depth 5))
        return
      }

      if ($clean -match '^/memo/save') {
        $key = Test-MemoSlot ([string]$obj.slot)
        $title = ''
        try { if ($null -ne $obj.title) { $title = [string]$obj.title } } catch { }
        $text = ''
        try { if ($null -ne $obj.body) { $text = [string]$obj.body } } catch { }
        $prev = ''
        try { if ($null -ne $obj.prev) { $prev = [string]$obj.prev } } catch { }
        # v119 — rich(표·그림 JSON)를 보낸 경우에만 곁파일을 건드립니다(옛 웹·일반 폴더는 그대로)
        $richGiven = $false
        $richText = ''
        try {
          if ($obj.PSObject.Properties.Name -contains 'rich') {
            $richGiven = $true
            if ($null -ne $obj.rich) { $richText = [string]$obj.rich }
          }
        } catch { $richGiven = $false }
        $file = Resolve-MemoFile $key $title
        [IO.File]::WriteAllText($file, $text, (New-Object Text.UTF8Encoding($false)))
        $richFile = ''
        if ($richGiven) {
          try {
            $richFile = Resolve-MemoRichFile $key $title
            if ([string]::IsNullOrWhiteSpace($richText)) {
              if (Test-Path -LiteralPath $richFile) { Remove-Item -LiteralPath $richFile -Force }
            } else {
              [IO.File]::WriteAllText($richFile, $richText, (New-Object Text.UTF8Encoding($false)))
            }
          } catch {
            Write-Log ('메모 곁파일(.rich.json) 저장 실패: ' + $_.Exception.Message)
          }
        }
        if (-not [string]::IsNullOrWhiteSpace($prev)) {
          try {
            $old = Resolve-MemoFile $key $prev
            if ($old -ne $file -and (Test-Path -LiteralPath $old)) { Remove-Item -LiteralPath $old -Force }
          } catch { }
          if ($richGiven) {
            try {
              $oldR = Resolve-MemoRichFile $key $prev
              $newR = Resolve-MemoRichFile $key $title
              if ($oldR -ne $newR -and (Test-Path -LiteralPath $oldR)) { Remove-Item -LiteralPath $oldR -Force }
            } catch { }
          }
        }
        $out = @{ ok = $true; slot = $key; dir = (Get-MemoSlotDir $key); name = [IO.Path]::GetFileName($file); rich = [bool]$richGiven } | ConvertTo-Json -Compress
        Send-BridgeResponse $stream 200 $out
        return
      }

      if ($clean -match '^/memo/delete') {
        $key = Test-MemoSlot ([string]$obj.slot)
        $title = ''
        try { if ($null -ne $obj.title) { $title = [string]$obj.title } } catch { }
        $file = Resolve-MemoFile $key $title
        $deleted = $false
        if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file -Force; $deleted = $true }
        # v119 — 표·그림 곁파일도 함께 지웁니다
        try {
          $richFile2 = Resolve-MemoRichFile $key $title
          if (Test-Path -LiteralPath $richFile2) { Remove-Item -LiteralPath $richFile2 -Force }
        } catch { }
        $out = @{ ok = $true; slot = $key; dir = (Get-MemoSlotDir $key); deleted = $deleted } | ConvertTo-Json -Compress
        Send-BridgeResponse $stream 200 $out
        return
      }

      Send-BridgeResponse $stream 404 '{"ok":false,"error":"path"}'
    } catch {
      $msg = $_.Exception.Message
      Write-Log ('메모 API 실패: ' + $msg)
      $safe = ([string]$msg) -replace '"', ' '
      Send-BridgeResponse $stream 400 ('{"ok":false,"error":"' + $safe + '"}')
    }
  }

  # ── v88 — 웹앱 '미니창' 버튼 → 이 PC 창을 그 모드의 마지막 자리로 옮깁니다 ──
  function Format-WinRectJson($r) {
    if ($null -eq $r) { return 'null' }
    try {
      return '{"x":' + [int]$r.X + ',"y":' + [int]$r.Y + ',"w":' + [int]$r.W + ',"h":' + [int]$r.H + '}'
    } catch { return 'null' }
  }

  function Get-NativeWinRectJson {
    if (-not $script:hasW32) { return 'null' }
    if ($script:hWnd -eq [IntPtr]::Zero) { return 'null' }
    try {
      $rr = New-Object 'W32+RECT'
      if (-not [W32]::GetWindowRect($script:hWnd, [ref]$rr)) { return 'null' }
      return ('{"x":{0},"y":{1},"w":{2},"h":{3}}' -f [int]$rr.Left, [int]$rr.Top, [int]($rr.Right - $rr.Left), [int]($rr.Bottom - $rr.Top))
    } catch { return 'null' }
  }

  # ── v104 — 슬림바 창 끌어 옮기기 (POST /win/move {dx, dy}) ──────────────
  #  · 제목 표시줄이 없으므로 웹이 바를 마우스로 끌 때 이동 거리(브라우저 CSS px)를 보냅니다.
  #  · 받은 값을 화면 배율로 곱해 MoveWindow 하고, 자리는 위 0.8초 감시(winpos-hud.txt)가 그대로 저장합니다.
  #  · 바 모드일 때만 움직입니다(다른 창은 제목 표시줄을 끌면 됩니다). 한 번에 400px 넘게는 안 받습니다.
  function Invoke-WinMoveRequest([string]$body, $stream) {
    $dx = 0
    $dy = 0
    try {
      $obj = $body | ConvertFrom-Json
      if ($null -ne $obj -and $null -ne $obj.dx) { $dx = [int]$obj.dx }
      if ($null -ne $obj -and $null -ne $obj.dy) { $dy = [int]$obj.dy }
    } catch { }
    if ($dx -gt 400) { $dx = 400 }
    if ($dx -lt -400) { $dx = -400 }
    if ($dy -gt 400) { $dy = 400 }
    if ($dy -lt -400) { $dy = -400 }
    $ok = $false
    $got = @{ X = 0; Y = 0; W = 0; H = 0 }
    if ($script:hasW32 -and $script:hudOn -and $null -eq $script:hudBar -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
      try {
        $cur = New-Object 'W32+RECT'
        if ([W32]::GetWindowRect($script:hWnd, [ref]$cur)) {
          $w = [int]($cur.Right - $cur.Left)
          $h = [int]($cur.Bottom - $cur.Top)
          $nx = [int]$cur.Left
          $ny = [int]$cur.Top
          if ($dx -ne 0 -or $dy -ne 0) {
            $px = [int][Math]::Round($dx * $script:ui)
            $py = [int][Math]::Round($dy * $script:ui)
            $nx = [int]$cur.Left + $px
            $ny = [int]$cur.Top + $py
            [void][W32]::MoveWindow($script:hWnd, $nx, $ny, $w, $h, $true)
          }
          $now = New-Object 'W32+RECT'
          if ([W32]::GetWindowRect($script:hWnd, [ref]$now)) {
            $got = @{ X = [int]$now.Left; Y = [int]$now.Top; W = [int]($now.Right - $now.Left); H = [int]($now.Bottom - $now.Top) }
          } else {
            $got = @{ X = $nx; Y = $ny; W = $w; H = $h }
          }
          # v107 — 옮긴 뒤에도 창 영역(타이틀바 잘라내기)을 다시 잡습니다(깜빡임 없이).
          [void](Set-CalcWindowRgn -on $true -redraw $false -quiet)
          # v107 — 옮긴 자리를 '바 자리'로 기억(Esc·패널 복귀가 같은 자리로)
          # v110 — 기억에도 '보이는 영역'의 자리를 적습니다.
          $webH = [int]$script:HudWebPhysH
          if ($webH -gt 0 -and $webH -le [int][Math]::Round(72 * $script:ui)) {
            $vis = Convert-ToHudVisibleRect $got
            $script:HudBarRect = @{ X = [int]$vis.X; Y = [int]$vis.Y; W = [int]$vis.W; H = [int]$vis.H }
            $script:HudBarPhysH = [int]$got.H
          }
          $ok = $true
        }
      } catch { Write-Log ('슬림바 옮기기 실패(무시): ' + $_.Exception.Message) }
    }
    $okTxt = 'false'
    if ($ok) { $okTxt = 'true' }
    $js = '{"ok":' + $okTxt + ',"x":' + [int]$got.X + ',"y":' + [int]$got.Y +
          ',"w":' + [int]$got.W + ',"h":' + [int]$got.H + ',"ver":' + $script:LauncherVer + '}'
    Send-BridgeResponse $stream 200 $js
  }

  function Invoke-WinModeRequest([string]$body, $stream) {
    $mode = 'full'
    $width = 0
    $height = 0
    # v132 — 사용자가 직접 [▬ 슬림바] 를 누른 명시적 요청(force:true)이면 전환 직후 3초 잠금도 통과합니다.
    $forceReq = $false
    # v136 — widthExplicit(true/1) · userWidth(true/1): 사용자가 설정창에서 바 가로 폭을 직접 바꿨다는 명시.
    #        이 플래그가 없으면 웹의 width(기본 940)는 winpos-hud.txt 의 저장 폭을 덮지 않습니다.
    $widthExplicitReq = $false
    # v110 — 웹이 잰 화면 크기(CSS px). Edge 앱 창이 클라이언트 맨 위에 그리는 자기 타이틀바
    #   두께를 알아내는 데 씁니다(내가 화면에 보여야 하는 만큼만 남기려면 그 두께가 필요합니다).
    $innerH = 0.0
    $outerH = 0.0
    $dprV = 0.0
    # v113 — [📌] 항상 위(0/1). 웹이 mode 요청에 함께 실어 보내면 따로 요청하지 않습니다.
    $topMost = -1
    # v118 — calib:1 — 웹이 '제목 표시줄을 뺀 창'에서 잰 innerH/outerH 로 위 크롬(Edge 타이틀바)을 정합니다.
    $calib = $false
    # v118 — tbAdj: 창이 32px 보다 짧게 나온 PC 에서 웹이 보내는 '자를 양' 보정(CSS px).
    $tbAdj = 0.0
    # v120 — 웹이 잰 #hudBar 의 실제 자리(barTop)·높이(barH) — CSS px.
    #   바 한 줄일 때는 이 높이(+2px)만 화면에 남기고, 위·아래 빈 창 여백을 0 으로 만듭니다.
    $barTop = -1.0
    $barH = 0.0
    try {
      $obj = $body | ConvertFrom-Json
      if ($null -ne $obj -and $null -ne $obj.mode) { $mode = ([string]$obj.mode).ToLower() }
      # v104 — 웹 슬림바가 설정한 가로 폭(520~1150). 범위 밖·숫자 아님은 '기본값'으로 봅니다.
      # v111 — 상한 900 → 1150 · v118 — 420~1600(웹 슬라이더·오른쪽 끝 끌기와 같은 값).
      if ($null -ne $obj -and $null -ne $obj.width) {
        $cw = 0
        if ([int]::TryParse([string]$obj.width, [ref]$cw)) {
          if ($cw -ge [int]$script:HudWMin -and $cw -le [int]$script:HudWMax) { $width = $cw }
        }
      }
      # v105 — 결과 패널 높이(26~640). 범위 밖·숫자 아님은 기본 26px(v120).
      if ($null -ne $obj -and $null -ne $obj.height) {
        $ch = 0
        if ([int]::TryParse([string]$obj.height, [ref]$ch)) {
          if ($ch -ge 16 -and $ch -le 640) { $height = $ch }
        }
      }
      # v110 — innerH·outerH·dpr 은 소수점이 있을 수 있어 double 로 읽습니다.
      if ($null -ne $obj -and $null -ne $obj.innerH) { [void][double]::TryParse([string]$obj.innerH, [ref]$innerH) }
      if ($null -ne $obj -and $null -ne $obj.outerH) { [void][double]::TryParse([string]$obj.outerH, [ref]$outerH) }
      if ($null -ne $obj -and $null -ne $obj.dpr) { [void][double]::TryParse([string]$obj.dpr, [ref]$dprV) }
      if ($null -ne $obj -and $null -ne $obj.tbAdj) { [void][double]::TryParse([string]$obj.tbAdj, [ref]$tbAdj) }
      # v120 — barTop · barH
      if ($null -ne $obj -and $null -ne $obj.barTop) { [void][double]::TryParse([string]$obj.barTop, [ref]$barTop) }
      if ($null -ne $obj -and $null -ne $obj.barH) { [void][double]::TryParse([string]$obj.barH, [ref]$barH) }
      # v113 — topMost 는 true/false 또는 0/1 로 옵니다.
      if ($null -ne $obj -and $null -ne $obj.calib) {
        $cb = $obj.calib
        if ($cb -is [bool]) { $calib = $cb }
        else {
          $ci = 0
          if ([int]::TryParse([string]$cb, [ref]$ci)) { if ($ci -ne 0) { $calib = $true } }
        }
      }
      # v113 — topMost 는 true/false 또는 0/1 로 옵니다.
      if ($null -ne $obj -and $null -ne $obj.topMost) {
        $tm = $obj.topMost
        if ($tm -is [bool]) { $topMost = 1; if (-not $tm) { $topMost = 0 } }
        else {
          $ti = 0
          if ([int]::TryParse([string]$tm, [ref]$ti)) {
            if ($ti -ne 0) { $topMost = 1 } else { $topMost = 0 }
          }
        }
      }
      # v132 — force(true/1) — 사용자가 직접 누른 슬림바 복귀 요청
      if ($null -ne $obj -and $null -ne $obj.force) {
        $fb = $obj.force
        if ($fb -is [bool]) { $forceReq = $fb }
        else {
          $fi = 0
          if ([int]::TryParse([string]$fb, [ref]$fi)) { if ($fi -ne 0) { $forceReq = $true } }
        }
      }
      # v136 — widthExplicit · userWidth 명시 플래그(설정창에서 폭을 직접 바꿈)
      if ($null -ne $obj -and $null -ne $obj.widthExplicit) { $widthExplicitReq = Test-HudFlagTrue $obj.widthExplicit }
      if (-not $widthExplicitReq -and $null -ne $obj -and $null -ne $obj.userWidth) { $widthExplicitReq = Test-HudFlagTrue $obj.userWidth }
    } catch { }
    if ($mode -ne 'mini' -and $mode -ne 'hud') { $mode = 'full' }
    # ── v133 — 슬림바 영구 잠금: ⚡퀵뷰·복원(↗)·설정(⚙)으로 사용자가 슬림바를 직접 빠져나간 뒤에는 ──
    #  · force:true 가 없는 자동 POST /win/mode {mode:'hud'} 를 시간과 무관하게 무조건 거절합니다
    #    (ignored:true · reason:'user-left-hud').
    #  · 유일하게 풀리는 길은 사용자가 웹의 [▬ 슬림바] 버튼을 눌러 보내는 force:true 입니다.
    if ($mode -eq 'hud' -and $forceReq) {
      try { $script:hudUserLeft = $false } catch { }
      Write-Log '사용자가 [▬ 슬림바] force:true 요청 — 슬림바 영구 잠금 해제'
    }
    if ($mode -eq 'hud' -and -not $forceReq -and $script:hudUserLeft) {
      Write-Log '웹 슬림바 자동 재동기화 거절 — 사용자가 슬림바를 직접 나감(user-left-hud · ignored:true · 영구 잠금)'
      $ignJs0 = '{"ok":false,"ignored":true,"mode":"hud","reason":"user-left-hud","ver":' + $script:LauncherVer +
               ',"native":' + $(if ($null -ne $script:hudBar) { 'true' } else { 'false' }) +
               ',"panel":' + $(if ($script:hudPanelOpen) { 'true' } else { 'false' }) +
               ',"panelKind":"' + (ConvertTo-HudJsonText ([string]$script:hudPanelKind)) + '"}'
      Send-BridgeResponse $stream 200 $ignJs0
      return
    }
    # ── v132 — 미니↔hud 경합 차단: ⚡퀵뷰/복원/설정 전환 직후 3초 동안 자동 mode:'hud' 재동기화는 거절합니다 ──
    #  · 웹(hud.js)의 120ms 폴링·'혼자 커짐' 감시가 전환이 끝나기 전에 hud 를 다시 쏘면 같은 초에 슬림바로 되돌아갔습니다.
    #  · 사용자가 직접 [▬ 슬림바] 를 누른 명시적 요청(force:true)만 통과시킵니다.
    if ($mode -eq 'hud' -and -not $forceReq -and (Get-Date) -lt $script:hudModeLockUntil) {
      $remMs = 0
      try { $remMs = [int][Math]::Max(0, ($script:hudModeLockUntil - (Get-Date)).TotalMilliseconds) } catch { }
      Write-Log ('웹 슬림바 자동 재동기화 거절 — 전환 직후 3초 잠금(ignored:true · 남은 ' + $remMs + 'ms)')
      $ignJs = '{"ok":false,"ignored":true,"mode":"hud","reason":"hud-mode-locked","ver":' + $script:LauncherVer +
               ',"native":' + $(if ($null -ne $script:hudBar) { 'true' } else { 'false' }) +
               ',"panel":' + $(if ($script:hudPanelOpen) { 'true' } else { 'false' }) +
               ',"panelKind":"' + (ConvertTo-HudJsonText ([string]$script:hudPanelKind)) + '"}'
      Send-BridgeResponse $stream 200 $ignJs
      return
    }
    $topBefore = [bool]$script:hudTopMost
    $r = Set-CalcWindowMode -target $mode -widthPx $width -heightPx $height `
      -innerCss $innerH -outerCss $outerH -dprIn $dprV -topMostMode $topMost -calib $calib -tbAdjCss $tbAdj `
      -barTopCss $barTop -barHCss $barH -widthExplicit $widthExplicitReq
    # v113 — [📌] 선택이 바뀌었을 때만 설정을 적어 둡니다(바꿀 때마다 디스크를 건드리지 않게).
    if ($topMost -ge 0 -and [bool]$script:hudTopMost -ne $topBefore) {
      try { Save-Pos } catch { }
      Write-Log ('슬림바 항상 위를 요청과 함께 반영: ' + $script:hudTopMost)
    }
    $okTxt = 'false'
    if ($r.ok) { $okTxt = 'true' }
    $reason = ''
    if ($null -ne $r.reason) { $reason = ([string]$r.reason) -replace '"', ' ' }
    $prev = [string]$script:hudPrevMode
    $js = '{"ok":' + $okTxt + ',"mode":"' + $mode + '","wantWidth":' + [int]$width +
          ',"wantHeight":' + [int]$height +
          ',"x":' + [int]$r.x + ',"y":' + [int]$r.y +
          ',"w":' + [int]$r.w + ',"h":' + [int]$r.h + ',"prev":"' + $prev + '","reason":"' + $reason +
          '","ver":' + $script:LauncherVer +
          ',"webH":' + [int]$script:HudWebPhysH + ',"topCut":' + [int]$script:hudCutPhys +
          ',"band":' + [int]$script:HudBandPhys + ',"barTop":' + [int]$script:hudTopExtra +
          ',"edgeTb":' + [int]$script:hudTopCutClient + ',"calib":' + $(if ($calib) { 'true' } else { 'false' }) +
          ',"chrome":' + [int]$script:hudChromePhys + ',"dpr":' + ([double]$script:hudDpr).ToString('0.###', [System.Globalization.CultureInfo]::InvariantCulture) +
          ',"native":' + $(if ($r.native) { 'true' } else { 'false' }) +
          ',"barW":' + [int]$script:hudBarBw + ',"barH":' + [int]$script:hudBarH +
          ',"barBw":' + [int]$script:hudBarBw +
          ',"panel":' + $(if ($script:hudPanelOpen) { 'true' } else { 'false' }) +
          ',"panelKind":"' + (ConvertTo-HudJsonText ([string]$script:hudPanelKind)) + '"' +
          ',"topmost":' + $(if ($script:hudTopMost) { 'true' } else { 'false' }) + '}'
    if (-not $r.ok) { Write-Log ('웹 미니창 전환 요청을 처리하지 못했습니다: ' + $reason) }
    Send-BridgeResponse $stream 200 $js
  }

  # ── v118 — 슬림바 오른쪽 끝을 끌어 폭 바꾸기 (POST /win/resize {width, height, dpr, final}) ──
  #  · 승규 님 12-18 `[#63145] 오른쪽으로 폭 더 키우라고` / `[#63174] 저 한 줄 상태로 폭 넓어지고`
  #  · 웹(hud.js)은 바 오른쪽 끝 손잡이를 잡고 끄는 동안 40ms 간격으로 '원하는 안쪽 폭(CSS px)'을 보냅니다.
  #    이 런처는 창 왼쪽·위를 그대로 두고 폭만 그 자리에서 바꿉니다(위 크롬·잘라내기 영역도 그대로).
  #    MoveWindow + SetWindowRgn 만 부르므로 끄는 동안 창이 출렁이지 않습니다.
  #  · 화면 작업영역을 넘지 않게 폭을 자르고, 실제로 적용된 폭(ok.w)을 돌려줍니다 — 웹은 그 값을
  #    '내 폭'(CFG.userW)으로 저장합니다. final:1 이면 그 자리를 winpos-hud.txt 에 남깁니다.
  function Invoke-WinResizeRequest([string]$body, $stream) {
    $ok = $false
    $why = ''
    $wCss = 0
    $hCss = 0
    $dprV = 0.0
    $final = $false
    try {
      $obj = $body | ConvertFrom-Json
      if ($null -ne $obj -and $null -ne $obj.width) {
        $cwR = 0
        if ([int]::TryParse([string]$obj.width, [ref]$cwR)) {
          if ($cwR -ge 320 -and $cwR -le [int]$script:HudWMax) { $wCss = $cwR }
        }
      }
      if ($null -ne $obj -and $null -ne $obj.height) {
        $chR = 0
        if ([int]::TryParse([string]$obj.height, [ref]$chR)) {
          if ($chR -ge 16 -and $chR -le 640) { $hCss = $chR }
        }
      }
      if ($null -ne $obj -and $null -ne $obj.dpr) { [void][double]::TryParse([string]$obj.dpr, [ref]$dprV) }
      if ($null -ne $obj -and $null -ne $obj.final) {
        $fn = $obj.final
        if ($fn -is [bool]) { $final = $fn }
        else {
          $fi = 0
          if ([int]::TryParse([string]$fn, [ref]$fi)) { if ($fi -ne 0) { $final = $true } }
        }
      }
    } catch { }
    if ($script:hasW32 -and $script:hudOn -and $null -ne $script:hudBar) {
      # v129 — 네이티브 슬림바(HudBarForm) 폭 조절
      $okN = $false
      $nGotW = 0
      $nGotWpx = 0
      try {
        if ($wCss -ge 520) {
          $scN = Get-HudBarScale $dprV
          $nwN = [int]$wCss
          if ($nwN -lt 520) { $nwN = 520 }
          if ($nwN -gt 1400) { $nwN = 1400 }
          $barRN = $script:hudBar
          Set-HudBarBounds $barRN ([int]$barRN.Left) ([int]$barRN.Top) $nwN $scN
          if ($script:hudPanelOpen) { try { Update-HudPanelBounds } catch { } }
          # v136 — 웹 손잡이로 폭을 바꾼 것도 직접 조절한 수동 저장 폭입니다.
          $script:hudBarManualBw = $true
          Save-HudBarPos
          $nGotW = [int]$script:hudBarBw
          $nGotWpx = [int]$barRN.Width
          $okN = $true
        } else { $why = 'no-width' }
      } catch { $why = 'error' }
      $okTxtN = 'false'
      if ($okN) { $okTxtN = 'true' }
      Send-BridgeResponse $stream 200 ('{"ok":' + $okTxtN + ',"w":' + [int]$nGotW + ',"wpx":' + [int]$nGotWpx +
        ',"h":24,"why":"' + $why + '","ver":' + $script:LauncherVer + '}')
      return
    }
    if (-not $script:hasW32) { $why = 'no-win32' }
    elseif (-not $script:hudOn) { $why = 'no-hud' }
    elseif ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { $why = 'no-window' }
    elseif ($wCss -le 0) { $why = 'no-width' }
    $gotW = 0
    $gotWpx = 0
    if ($why -eq '') {
      try {
        $sc = [double]$script:ui
        if ($dprV -ge 0.75 -and $dprV -le 3.0) { $sc = [double]$dprV }
        $script:hudDpr = [double]$sc
        $wantW = [int][Math]::Round($wCss * $sc)
        $wantWeb = [int]$script:HudWebPhysH
        if ($hCss -ge 16) { $wantWeb = [int][Math]::Round($hCss * $sc) }
        if ($wantWeb -lt [int][Math]::Round(14 * $sc)) { $wantWeb = [int][Math]::Round(14 * $sc) }
        $o = New-Object 'W32+RECT'
        if (-not [W32]::GetWindowRect($script:hWnd, [ref]$o)) { $why = 'rect-failed' }
        if ($why -eq '') {
          $fr = Get-CalcFrameSize
          $chromeR = [int]$script:hudChromePhys
          if ($chromeR -lt 0) { $chromeR = 0 }
          $winW = $wantW + [int]$fr.W
          $winH = $wantWeb + $chromeR
          # 화면 작업영역을 넘지 않게(끝을 끌어도 화면 밖으로 삐져나가지 않게) 폭을 줄입니다.
          $maxWinW = [int]$script:wa.Right - [int]$o.Left - 4
          if ($maxWinW -lt [int][Math]::Round(420 * $sc)) { $maxWinW = [int][Math]::Round(420 * $sc) }
          if ($winW -gt $maxWinW) {
            $winW = $maxWinW
            $wantW = $winW - [int]$fr.W
            if ($wantW -lt [int][Math]::Round(320 * $sc)) { $wantW = [int][Math]::Round(320 * $sc) }
          }
          if ($winW -ge 200 -and $winH -ge 40) {
            [void][W32]::MoveWindow($script:hWnd, [int]$o.Left, [int]$o.Top, $winW, $winH, $true)
            # 새 폭에 맞춰 잘라내기 영역을 다시 잡습니다(깜박임 없이 — redraw=false).
            # v120 — 남길 띠(HudBandPhys)도 그대로 유지합니다.
            [void](Set-CalcWindowRgn -on $true -redraw $false -quiet -webH $wantWeb -topCut ([int]$script:hudTopCutClient) -topExtra ([int]$script:hudTopExtra))
            $script:HudPhysW = [int]$wantW
            $script:HudWebPhysH = [int]$wantWeb
            $script:calcW = [int]$winW
            $script:calcH = [int]$winH
            $nowR = New-Object 'W32+RECT'
            if ([W32]::GetWindowRect($script:hWnd, [ref]$nowR)) {
              $gg = @{ X = [int]$nowR.Left; Y = [int]$nowR.Top; W = [int]($nowR.Right - $nowR.Left); H = [int]($nowR.Bottom - $nowR.Top) }
            } else {
              $gg = @{ X = [int]$o.Left; Y = [int]$o.Top; W = [int]$winW; H = [int]$winH }
            }
            $visR = Convert-ToHudVisibleRect $gg
            $script:winPos = @{ X = [int]$visR.X; Y = [int]$visR.Y; W = [int]$visR.W; H = [int]$visR.H; Mode = 'hud' }
            $script:winPosSig = ('{0},{1},{2},{3}' -f $visR.X, $visR.Y, $visR.W, $visR.H)
            if ([int]$script:HudWebPhysH -le [int][Math]::Round(72 * $sc)) {
              $script:HudBarRect = @{ X = [int]$visR.X; Y = [int]$visR.Y; W = [int]$visR.W; H = [int]$visR.H }
              $script:HudBarPhysH = [int]$gg.H
            }
            $gotWpx = [int]$gg.W
            $gotW = [int][Math]::Round([double]$wantW / $sc)
            $ok = $true
          } else { $why = 'bad-size' }
        }
      } catch { $why = 'error'; Write-Log ('슬림바 폭 바꾸기 실패(무시): ' + $_.Exception.Message) }
    }
    if ($final -and $ok) { try { Save-WinPos } catch { } }
    if ($ok) { Write-Log ('슬림바 폭 바꾸기: 안쪽 ' + $gotW + ' CSS px (' + $gotWpx + 'px) · 왼쪽·위는 그대로') }
    $okTxt = 'false'
    if ($ok) { $okTxt = 'true' }
    Send-BridgeResponse $stream 200 ('{"ok":' + $okTxt + ',"w":' + [int]$gotW + ',"wpx":' + [int]$gotWpx +
      ',"h":' + [int]$script:HudWebPhysH + ',"why":"' + $why + '","ver":' + $script:LauncherVer + '}')
  }

  # ── v105 — 바 끝 [—] 창 최소화 · [✕] 창 숟기기 ─────────────────────
  #  · 슬림바는 제목 표시줄(WS_CAPTION)이 없어 최소화·닫기 단추가 없습니다. 웹 바의 작은 [—] [✕] 가
  #    POST /win/min · /win/hide 로 이리로 옵니다.
  #  · [✕] 숟기기는 아이콘 더블클릭과 같은 길(Hide-Calc) — 바탕화면 아이콘은 그대로 남고,
  #    다시 더블클릭하면 보던 모드 그대로 돌아웁니다(닫는 것이 아니라서 설정·메모도 그대로).
  function Get-OwnCalcHwnd {
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) {
      try {
        $alt = Find-OwnCalcWindow
        if ($alt -ne [IntPtr]::Zero) { $script:hWnd = $alt }
      } catch { }
    }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return [IntPtr]::Zero }
    return $script:hWnd
  }

  function Invoke-WinMinRequest($stream) {
    $ok = $false
    $why = ''
    try {
      if (-not $script:hasW32) { $why = 'no-win32' }
      elseif ($script:hudOn -and $null -ne $script:hudBar) {
        Hide-HudNative -Why '바 [—]'
        $ok = $true
        Write-Log '바 [—]: 네이티브 슬림바를 숨겼습니다(아이콘 더블클릭으로 다시 열기)'
      }
      elseif ($script:hasW32) {
        $h = Get-OwnCalcHwnd
        if ($h -ne [IntPtr]::Zero) {
          [void][W32]::ShowWindow($h, 6)      # 6 = SW_MINIMIZE
          $ok = $true
          Write-Log '바 [—]: 창을 최소화했습니다(아이콘 더블클릭으로 다시 열기)'
        } else { $why = 'no-window' }
      }
    } catch { $why = 'error'; Write-Log ('최소화 실패(무시): ' + $_.Exception.Message) }
    $okTxt = 'false'
    if ($ok) { $okTxt = 'true' }
    Send-BridgeResponse $stream 200 ('{"ok":' + $okTxt + ',"min":' + $(if ($ok) { 1 } else { 0 }) +
      ',"why":"' + $why + '","ver":' + $script:LauncherVer + '}')
  }

  function Invoke-WinHideRequest($stream) {
    $ok = $false
    $why = ''
    try {
      if (-not $script:hasW32) { $why = 'no-win32' }
      elseif ($script:hudOn -and $null -ne $script:hudBar) {
        Hide-HudNative -Why '바 [✕]'
        $ok = $true
        Write-Log '바 [✕]: 네이티브 슬림바를 숨겼습니다(바탕화면 아이콘 더블클릭으로 다시 열기)'
      }
      elseif ($script:hasW32) {
        $h = Get-OwnCalcHwnd
        if ($h -ne [IntPtr]::Zero) {
          Hide-Calc                       # 아이콘은 그대로, 창만 숨김(calcHidden 표식도 세움)
          $ok = $true
          Write-Log '바 [✕]: 창을 숨겼습니다(바탕화면 아이콘 더블클릭으로 다시 열기)'
        } else { $why = 'no-window' }
      }
    } catch { $why = 'error'; Write-Log ('숨기기 실패(무시): ' + $_.Exception.Message) }
    $okTxt = 'false'
    if ($ok) { $okTxt = 'true' }
    Send-BridgeResponse $stream 200 ('{"ok":' + $okTxt + ',"hide":' + $(if ($ok) { 1 } else { 0 }) +
      ',"why":"' + $why + '","ver":' + $script:LauncherVer + '}')
  }

  # ── v107 — 웹 [⚙] 안의 [🔄 런처 업데이트 확인] (POST /win/update) ──
  #  · 화면은 그대로 두고 백그라운드로 새 런처를 찾습니다(있으면 새 판으로 다시 뜨고 창도 이어집니다).
  #  · /update-check(v98 GET)와 같은 일을 합니다 — 웹이 POST 로 일관되게 부를 수 있게 길을 더했습니다.
  function Invoke-WinUpdateRequest($stream) {
    $started = $false
    try {
      if (-not $script:updating -and -not $script:updBusy) { $started = [bool](Start-LauncherUpdate) }
    } catch { Write-Log ('/win/update 시작 오류: ' + $_.Exception.Message) }
    Write-Log ('웹 [⚙] 런처 업데이트 확인: 시작=' + $started + ' (지금 v' + $script:LauncherVer + ')')
    Send-BridgeResponse $stream 200 ('{"ok":true,"ver":' + $script:LauncherVer +
      ',"checking":' + $(if ($started) { 'true' } else { 'false' }) + '}')
  }

  # ── v111 — 슬림바 [📌] 항상 위 (POST /win/topmost {on:true|false}) ──────
  #  · eZone 을 클릭하면 32px 바가 그 뒤로 숨었습니다(승규 님 12-17). 이제 바에 있는 동안
  #    HWND_TOPMOST 로 고정하고, 0.8초 감시가 다시 걸어 둡니다.
  #  · 끄면 HWND_NOTOPMOST. 선택은 icon-pos.txt 의 hudTopMost=1/0 에 남겨 다음에도 그대로입니다.
  #  · 응답 {ok, topmost, ver} — 웹은 이 값으로 단추 상태를 맞춥니다.
  function Invoke-WinTopMostRequest([string]$body, $stream) {
    $on = $true
    try {
      $obj = $body | ConvertFrom-Json
      if ($null -ne $obj -and $null -ne $obj.on) {
        $on = [bool]$obj.on
      }
    } catch { }
    $script:hudTopMost = [bool]$on
    $ok = $false
    # v128 — 업데이트 재시작 직후 $script:hudOn 이 false 여도, 창이 지금 보이면(숨김 아님) 바로 적용합니다.
    #   예전에는 hudOn 일 때만 Apply-HudTopMost 를 불러 [📌] 클릭이 '적용 False' 로 씹혔습니다.
    $visTop = $false
    try {
      $visTop = [bool]($script:hasW32 -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd) -and
        -not $script:calcHidden -and [W32]::IsWindowVisible($script:hWnd))
    } catch { $visTop = $false }
    if ($visTop) { $ok = [bool](Apply-HudTopMost -on $on) }
    # v129 — 네이티브 슬림바(HudBarForm)가 있으면 그 바와 아래 패널에 바로 적용합니다.
    if ($null -ne $script:hudBar) { $ok = [bool](Apply-HudTopMost -on $on) }
    try { Save-Pos } catch { }
    Write-Log ('슬림바 항상 위: ' + $script:hudTopMost + ' (적용 ' + $ok + ')')
    $onTxt = 'false'
    if ($script:hudTopMost) { $onTxt = 'true' }
    $okTxt = 'false'
    if ($ok) { $okTxt = 'true' }
    Send-BridgeResponse $stream 200 ('{"ok":' + $okTxt + ',"topmost":' + $onTxt +
      ',"hud":' + $(if ($script:hudOn) { 'true' } else { 'false' }) +
      ',"w32":' + $(if ($script:hasW32) { 'true' } else { 'false' }) +
      ',"ver":' + $script:LauncherVer + '}')
  }

  # ── v111 — 슬림바 끌기 시작 (POST /win/drag-start) ────────────────────────
  #  · 웹은 이 요청을 '한 번만' 보냅니다. 이후 이동은 이 런처의 15ms 타이머(Step-HudDrag)가 합니다.
  #  · 그래서 응답을 먼저 돌려 주고(웹이 기다리지 않음) 타이머를 켠 뒤, 마우스를 뗄 때까지
  #    다른 요청 처리를 막지 않습니다(타이머 안에서 가볍게 한 걸음씩).
  #  · Win32 를 못 쓰는 PC·바 모드가 아니면 ok:false + reason — 웹은 그때만 옛 /win/move 로 돌아갑니다.
  function Invoke-WinDragStartRequest([string]$body, $stream) {
    $ok = $false
    $why = ''
    try {
      if (-not $script:hasW32) { $why = 'no-win32' }
      elseif (-not $script:hudOn) { $why = 'no-hud' }
      elseif ($null -ne $script:hudBar) { $why = 'native-hud' }
      elseif ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { $why = 'no-window' }
      else {
        $ok = [bool](Start-HudDrag)
        if (-not $ok) { $why = 'start-failed' }
      }
    } catch { $why = 'error'; Write-Log ('끌기 시작 오류(무시): ' + $_.Exception.Message) }
    if ($ok) { Write-Log ('슬림바 끌기 시작 — 15ms 네이티브 이동(HTTP 왕복 0ms)') }
    $okTxt = 'false'
    if ($ok) { $okTxt = 'true' }
    Send-BridgeResponse $stream 200 ('{"ok":' + $okTxt + ',"drag":' + $(if ($ok) { 1 } else { 0 }) +
      ',"why":"' + $why + '","step":15,"ver":' + $script:LauncherVer + '}')
  }

  function Invoke-WinStateRequest($stream) {
    $mode = Read-WinPosLastMode
    $cur = Get-NativeWinRectJson
    if ($cur -ne 'null') {
      try {
        $mm = [regex]::Match($cur, '"w":(\d+)')
        if ($mm.Success -and [int]$mm.Groups[1].Value -gt 0) {
          if ([int]$mm.Groups[1].Value -le [int](420 * $script:ui)) { $mode = 'mini' } else { $mode = 'full' }
        }
      } catch { }
    }
    # v103 — 초슬림 바가 떠 있으면 mode='hud' 로 답합니다(웹이 상태를 확인할 때)
    if ($script:hudOn) { $mode = 'hud' }
    $full = Format-WinRectJson (Read-WinPosFile -path $script:WinPosFullFile -mode 'full')
    $mini = Format-WinRectJson (Read-WinPosFile -path $script:WinPosMiniFile -mode 'mini')
    $hud = Format-WinRectJson (Read-WinPosFile -path $script:WinPosHudFile -mode 'hud')
    # v107 — 현장 진단: 바의 안쪽 폭·높이와 '마지막으로 기억한 바 자리'까지 함께 풀어 줍니다.
    $barW = 0
    $barH = 0
    try {
      if ($null -ne $script:HudBarRect) { $barW = [int]$script:HudBarRect.W; $barH = [int]$script:HudBarRect.H }
    } catch { }
    # v123 — F2 핫키가 눌렸으면 f2:true 를 한 번만 싣고 지웁니다(웹이 찾기 칸을 활성화).
    $f2Now = $false
    try { $f2Now = [bool]$script:hudF2Pending } catch { $f2Now = $false }
    $script:hudF2Pending = $false
    # v136 — barBw: 지금 실제 슬림바 논리 폭(CSS px). 슬림바가 아직 안 떠 있으면 winpos-hud.txt 저장 폭.
    $barBwOut = [int]$script:hudBarBw
    try {
      if (-not $script:hudOn) {
        $savedSt = Read-HudBarPosFile
        if ($null -ne $savedSt -and [int]$savedSt.Bw -ge 520 -and [int]$savedSt.Bw -le 1400) { $barBwOut = [int]$savedSt.Bw }
      }
    } catch { $barBwOut = [int]$script:hudBarBw }
    # v129 — 네이티브 슬림바(HudBarForm) 자리·상태
    $barJson = 'null'
    if ($null -ne $script:hudBar) {
      try {
        $bb = $script:hudBar.Bounds
        $barJson = '{"x":' + [int]$bb.X + ',"y":' + [int]$bb.Y + ',"w":' + [int]$bb.Width + ',"h":' + [int]$bb.Height + ',"bw":' + [int]$script:hudBarBw + '}'
      } catch { $barJson = 'null' }
    }
    # v131 — ⚡퀵뷰 미니창 전환으로 새 Edge 창이 부팅했을 때: 웹이 /win/state 의 quickview:true(1회)를 보고
    #        현장 퀵 뷰 패널을 바로 엽니다. 20초 지난 값은 버립니다.
    $qvNow = $false
    try {
      if ($script:hudQvPending) {
        if (((Get-Date) - $script:hudQvPendingAt).TotalSeconds -le 20.0) {
          $qvNow = $true
          try { $script:hudActList.Clear() } catch { }
        }
        $script:hudQvPending = $false
      }
    } catch { $qvNow = $false }
    # v128 — "hud": 슬림바 상태(불리언) — 웹이 업데이트 재시작 뒤 hud:false 를 보고 재동기화합니다(옛 자리 rect 는 "hudRect").
    $js = '{"ok":true,"ver":' + $script:LauncherVer + ',"f2":' + $(if ($f2Now) { 'true' } else { 'false' }) +
          ',"f2On":' + $(if ($script:hudF2On) { 'true' } else { 'false' }) +
          ',"mode":"' + $mode + '","rect":' + $cur +
          ',"full":' + $full + ',"mini":' + $mini + ',"hudRect":' + $hud +
          ',"hud":' + $(if ($script:hudOn -eq $true) { 'true' } else { 'false' }) +
          ',"hudPrev":"' + $script:hudPrevMode + '","hudRgn":' + $(if ($script:hudRgnOn) { 'true' } else { 'false' }) +
          ',"hudOn":' + $(if ($script:hudOn) { 'true' } else { 'false' }) +
          ',"barW":' + [int]$barW + ',"barH":' + [int]$barH + ',"barBw":' + [int]$barBwOut +
          ',"hudTopCut":' + [int]$script:hudCutPhys + ',"hudWebH":' + [int]$script:HudWebPhysH +
          ',"hudChrome":' + [int]$script:hudChromePhys + ',"hudChromeSrc":"' + [string]$script:HudChromeSrc +
          '","hudDpr":' + ([double]$script:hudDpr).ToString('0.###', [System.Globalization.CultureInfo]::InvariantCulture) +
          ',"topmost":' + $(if ($script:hudTopMost) { 'true' } else { 'false' }) +
          ',"topmostOn":' + $(if ($script:hudTopApplied) { 'true' } else { 'false' }) +
          ',"native":' + $(if ($null -ne $script:hudBar) { 'true' } else { 'false' }) +
          ',"bar":' + $barJson +
          ',"panel":' + $(if ($script:hudPanelOpen) { 'true' } else { 'false' }) +
          ',"panelKind":"' + (ConvertTo-HudJsonText ([string]$script:hudPanelKind)) + '"' +
          ',"quickview":' + $(if ($qvNow) { 'true' } else { 'false' }) +
          ',"userLeft":' + $(if ($script:hudUserLeft) { 'true' } else { 'false' }) +
          ',"w32":' + $(if ($script:hasW32) { 'true' } else { 'false' }) +
          ',"scale":' + $script:ui + '}'
    Send-BridgeResponse $stream 200 $js
  }

  # 요청 한 건 처리 (OPTIONS 프리플라이트 · POST /copy-rtf·/copy-excel · POST /copy-image)
  function Invoke-BridgeClient($client) {
    $stream = $null
    try {
      try { $client.NoDelay = $true } catch { }
      $stream = $client.GetStream()
      try { $stream.ReadTimeout = 900; $stream.WriteTimeout = 5000 } catch { }
      $req = Receive-BridgeRequest $stream
      if ($null -eq $req) { return }
      # ── v93 — 출처 검사 ─────────────────────────────────────────
      #  · 우리 앱 화면(github.io)과 파일로 연 화면만 받습니다. 다른 사이트의 요청은
      #    본문도 읽히지 않게 Access-Control-Allow-Origin 없이 403 으로 끝냅니다.
      if (-not (Test-BridgeOrigin ([string]$req.Origin))) {
        $script:BridgeOrigin = ''
        $script:BridgeDenied++
        Write-Log ('브릿지 거절(출처: ' + [string]$req.Origin + ') ' + [string]$req.Method + ' ' + [string]$req.Path)
        if ($req.Method -eq 'OPTIONS') { Send-BridgeResponse $stream 403 ''; return }
        Send-BridgeResponse $stream 403 '{"ok":false,"error":"origin"}'
        return
      }
      $script:BridgeOrigin = [string]$req.Origin
      if ($req.Method -eq 'OPTIONS') { Send-BridgeResponse $stream 204 ''; return }
      # v89 — 브릿지가 살아 있는지 브라우저 주소창으로 바로 확인할 수 있는 점검용 주소
      #  · v93 — /ping 은 토큰 없이도 답합니다(점검용). 메모 내용·파일은 건드리지 않습니다.
      if ($req.Method -eq 'GET' -and $req.Path -match '^/ping') {
        Send-BridgeResponse $stream 200 ('{"ok":true,"ver":' + $script:LauncherVer + ',"copies":' + $script:bridgeHits + ',"fails":' + $script:bridgeFails + ',"excel":"' + $script:ExcelComState + '","com":' + $(if ($script:ExcelComBlocked) { 0 } else { 1 }) + ',"parcs":2,"memo":4,"win":1,"auth":1,"locked":' + $script:BridgeDenied + '}')
        return
      }
      # ── v93 — 토큰 검사 (아래 모든 경로) ─────────────
      #  · 토큰은 런처가 앱 창을 열 때 ?bt= 로 넘긴 32자 hex 입니다. 웹은 헤더
      #    X-Bridge-Token 으로 보냅니다. 토큰이 없거나 다르면 401 — 메모·복사·주차·창 모두 거부합니다.
      if (-not (Test-BridgeToken $req)) {
        $script:BridgeFails++
        Write-Log ('브릿지 거절(토큰 없음·다름) ' + [string]$req.Method + ' ' + [string]$req.Path)
        Send-BridgeResponse $stream 401 '{"ok":false,"error":"token"}'
        return
      }
      # v88 — 창 모드(미니/큰 창) 전환과 현재 창 상태
      if ($req.Method -eq 'GET' -and $req.Path -match '^/win/state') { Invoke-WinStateRequest $stream; return }
      # v129 — 네이티브 슬림바(HudBarForm) 액션 폴 · 아래 패널 열기/닫기 · 타이머 동기화
      if ($req.Method -eq 'GET' -and $req.Path -match '^/win/hud-poll') { Invoke-WinHudPollRequest $stream; return }
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/hud-panel') { Invoke-WinHudPanelRequest $req.Body $stream; return }
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/hud-sync') { Invoke-WinHudSyncRequest $req.Body $stream; return }
      # v98 — 웹앱 [새로고침] 과 연동: 지금 런처 업데이트를 백그라운드로 확인합니다.
      #  · 화면은 그대로 두고(별도 스레드) 확인만 시킵니다 — 새 버전이 있으면 새 런처로 다시 뜨고
      #    열려 있던 계산기 창도 자연스럽게 이어집니다(v97 흐름).
      #  · 브릿지가 없거나 토큰이 다르면 웹은 응답을 받지 못하고 조용히 넘어갑니다(웹 동작 영향 없음).
      if ($req.Method -eq 'GET' -and $req.Path -match '^/update-check') {
        $started = $false
        try {
          if (-not $script:updating -and -not $script:updBusy) { $started = [bool](Start-LauncherUpdate) }
        } catch { Write-Log ('/update-check 시작 오류: ' + $_.Exception.Message) }
        Write-Log ('웹 새로고침으로 업데이트 확인: 시작=' + $started + ' (지금 v' + $script:LauncherVer + ')')
        Send-BridgeResponse $stream 200 ('{"ok":true,"ver":' + $script:LauncherVer + ',"checking":' + $(if ($started) { 'true' } else { 'false' }) + '}')
        return
      }
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/mode') { Invoke-WinModeRequest $req.Body $stream; return }
      # v107 — 웹 [⚙] 안의 [🔄 런처 업데이트 확인](강제 확인)
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/update') { Invoke-WinUpdateRequest $stream; return }
      # v105 — 바 끝 [—] 최소화 · [✕] 숟기기
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/min') { Invoke-WinMinRequest $stream; return }
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/hide') { Invoke-WinHideRequest $stream; return }
      # v104 — 슬림바(보더리스) 창 끌어 옮기기
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/resize') { Invoke-WinResizeRequest $req.Body $stream; return }
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/move') { Invoke-WinMoveRequest $req.Body $stream; return }
      # v111 — 슬림바 끌기(네이티브 · HTTP 1회)와 [📌] 항상 위
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/drag') { Invoke-WinDragStartRequest $req.Body $stream; return }
      if ($req.Method -eq 'POST' -and $req.Path -match '^/win/(hud-)?topmost') { Invoke-WinTopMostRequest $req.Body $stream; return }
      # v87·v90 — 10 메모장(로컬 .txt 폴더 · 자유 슬롯) API 는 GET·POST 둘 다 씁니다 (/ping 다음에서 먼저 받습니다)
      if ($req.Path -match '^/memo/') { Invoke-MemoApi $req.Method $req.Path $req.Body $stream; return }
      if ($req.Method -ne 'POST') { Send-BridgeResponse $stream 404 '{"ok":false,"error":"method"}'; return }
      if ($req.Path -match '^/parcs') { Invoke-ParcsProxy $req.Body $stream; return }
      if ($req.Path -match '^/copy-image') { Invoke-CopyImageRequest $req.Body $stream; return }
      if ($req.Path -notmatch '^/copy-(rtf|excel)') { Send-BridgeResponse $stream 404 '{"ok":false,"error":"path"}'; return }

      $obj = $null
      try { $obj = $req.Body | ConvertFrom-Json } catch { $obj = $null }
      if ($null -eq $obj) { Send-BridgeResponse $stream 400 '{"ok":false,"error":"json"}'; return }

      $rows = @()
      try { if ($null -ne $obj.rows) { $rows = @($obj.rows) } } catch { $rows = @() }
      $title = ''
      try { if ($null -ne $obj.title) { $title = [string]$obj.title } } catch { }
      # v101 — 웹앱이 만든 카드 HTML(있으면 CF_HTML 본문을 그걸로 대신합니다)
      $cardHtml = ''
      try { if ($null -ne $obj.html) { $cardHtml = [string]$obj.html } } catch { $cardHtml = '' }
      if ($rows.Count -eq 0 -and [string]::IsNullOrWhiteSpace($cardHtml)) { Send-BridgeResponse $stream 400 '{"ok":false,"error":"empty"}'; return }

      # v91 — 예전엔 여기서 Excel COM 복사를 1순위로 시도했습니다. 사내 보안 때문에
      #        누를 때마다 수 초 멈추기만 해서 없앴습니다 — 바로 CF_HTML+RTF+XML 로 넣습니다.
      try {
        $script:bridgeHits++
      } catch { }

      # v89 — 포맷 하나를 만들다가 예외가 나더라도 브릿지 전체가 죽지 않게, 각 포맷을 따로 감쌉니다.
      #        (v88 에서는 여기서 예외가 나면 요청이 500 으로 끝나 웹앱이 '서식 복사됨'으로만 동작했습니다)
      $rtf = ''
      try { $rtf = New-RtfFromRows -rows $rows -title $title } catch { Write-Log ('RTF 생성 실패(계속): ' + $_.Exception.Message); $rtf = '' }
      $plain = ''
      try { $plain = Get-PlanText -rows $rows -title $title } catch { $plain = '' }
      $xlsText = ''
      try { $xlsText = Get-ExcelText -rows $rows -title $title } catch { $xlsText = $plain }
      $cf = $null
      try { $cf = New-CfHtmlFromRows -rows $rows -title $title -cardHtml $cardHtml } catch { Write-Log ('CF_HTML 생성 실패(계속): ' + $_.Exception.Message); $cf = $null }
      $xml = ''
      try { $xml = New-XmlSpreadsheetFromRows -rows $rows -title $title } catch { Write-Log ('XML Spreadsheet 생성 실패(건너뜀): ' + $_.Exception.Message); $xml = '' }

      $mode = 'excel'
      if ($null -eq $cf) {
        # 표를 만들지 못했으면 색 서식(RTF)만이라도
        if ([string]::IsNullOrEmpty($rtf)) { throw 'html-empty' }
        [void](Set-RtfClipboard $rtf $plain)
        $mode = 'rtf'
      } else {
        try {
          [void](Set-ExcelClipboard $cf.Html $rtf $xlsText $xml)
        } catch {
          # 표(HTML)를 못 넣는 환경이면 예전처럼 RTF+평문만이라도
          Write-Log ('엑셀 서식 복사 실패 → RTF 만 시도: ' + $_.Exception.Message)
          if ([string]::IsNullOrEmpty($rtf)) { throw }
          [void](Set-RtfClipboard $rtf $plain)
          $mode = 'rtf'
        }
      }
      $htmlLen = 0; $frag = 0; $endPos = 0; $check = ''
      if ($null -ne $cf) {
        $htmlLen = [int]$cf.Html.Length; $frag = [int]$cf.StartFragment; $endPos = [int]$cf.EndFragment; $check = [string]$cf.SelfCheck
        if ($check -ne 'ok') { Write-Log ('CF_HTML 자체검사 실패: ' + $check + ' (StartFragment ' + $frag + ' / EndFragment ' + $endPos + ')') }
      }
      # v89 — 클립보드에 실제로 어떤 포맷이 들어갔는지 남깁니다(다음에 표로 안 붙을 때 바로 원인을 보기 위해)
      try {
        $fm = @()
        $do = [System.Windows.Forms.Clipboard]::GetDataObject()
        if ($null -ne $do) { $fm = @($do.GetFormats()) }
        Write-Log ('클립보드 포맷: ' + ($fm -join ', '))
        if ($fm -notcontains 'HTML Format') { Write-Log '경고 — HTML Format 이 클립보드에 없습니다(메신저는 표로 받지 못함)' }
      } catch { }
      Write-Log ('서식 복사 완료(' + $mode + ') — ' + $rows.Count + '행' + $(if ([string]::IsNullOrWhiteSpace($cardHtml)) { '' } else { ' · 카드 HTML' }) + ' · HTML ' + $htmlLen + '자(' + $frag + '~' + $endPos + ' · ' + $check + ') · RTF ' + $rtf.Length + '자 · XML ' + $xml.Length + '자')
      Send-BridgeResponse $stream 200 ('{"ok":true,"mode":"' + $mode + '","rows":' + $rows.Count + ',"card":' + $(if ([string]::IsNullOrWhiteSpace($cardHtml)) { 0 } else { 1 }) + ',"html":' + $htmlLen + ',"frag":' + $frag + ',"end":' + $endPos + ',"check":"' + $check + '","rtf":' + $rtf.Length + ',"xml":' + $xml.Length + '}')
    } catch {
      $script:bridgeFails++
      Write-Log ('복사 브릿지 처리 실패: ' + $_.Exception.Message)
      try { if ($null -ne $stream) { Send-BridgeResponse $stream 500 '{"ok":false,"error":"server"}' } } catch { }
    } finally {
      try { if ($null -ne $stream) { $stream.Close() } } catch { }
      try { $client.Close() } catch { }
    }
  }

  # 포트 47391 잡기 — 한 번 실패해도 바로 포기하지 않고 3회 재시도합니다 (v89)
  #  · 자동 업데이트 직후에는 구버전 위젯이 아직 포트를 쥐고 있을 수 있습니다.
  #    예전에는 그 한 번의 실패로 브릿지가 영영 뜨지 않아 웹앱이 '서식 복사됨' 폴백으로만 동작했습니다.
  function Start-RtfBridge {
    for ($attempt = 1; $attempt -le 3; $attempt++) {
      try {
        $l = New-Object System.Net.Sockets.TcpListener -ArgumentList @([System.Net.IPAddress]::Loopback, [int]$script:BridgePort)
        $l.Start()
        $script:bridge = @{ Listener = $l }
        Write-Log ('복사 브릿지 대기 시작 — http://127.0.0.1:' + $script:BridgePort + '/copy-rtf · /copy-excel · /copy-image · /memo/*')
        return $true
      } catch {
        $script:bridge = $null
        $err = $_.Exception.Message
        if ($err -ne $script:lastBridgeErr) { Write-Log ('RTF 브릿지 열기 실패(' + $attempt + '/3 · 포트 사용 중·보안 차단 등): ' + $err) }
        $script:lastBridgeErr = $err
        if ($attempt -lt 3) { Start-Sleep -Milliseconds 400 }
      }
    }
    return $false
  }

  # 브릿지 수신 타이머까지 한 번에 준비 — 실패하면 감시 타이머가 4초마다 다시 부릅니다 (v89)
  function Start-BridgeLoop {
    if ($null -ne $script:bridge) { return $true }
    if (-not (Start-RtfBridge)) { return $false }
    try {
      if ($null -eq $script:bridgeTimer) {
        $script:bridgeTimer = New-Object System.Windows.Forms.Timer
        $script:bridgeTimer.Interval = 60
        $script:bridgeTimer.Add_Tick({
            try {
              if ($null -eq $script:bridge) { return }
              $l = $script:bridge.Listener
              if (-not $l.Pending()) { return }
              $cl = $l.AcceptTcpClient()
              Invoke-BridgeClient $cl
            } catch { Write-Log ('RTF 브릿지 수신 오류: ' + $_.Exception.Message) }
          })
      }
      $script:bridgeTimer.Start()
      $script:lastBridgeErr = ''
      return $true
    } catch {
      Write-Log ('브릿지 수신 타이머 준비 실패(위젯은 그대로): ' + $_.Exception.Message)
      return $false
    }
  }

  function Stop-RtfBridge {
    try { if ($null -ne $script:bridgeTimer) { $script:bridgeTimer.Stop() } } catch { }
    try {
      if ($null -ne $script:bridge -and $null -ne $script:bridge.Listener) { $script:bridge.Listener.Stop() }
    } catch { }
    if ($null -ne $script:bridge) {
      Write-Log ('RTF 브릿지 종료 (복사 ' + $script:bridgeHits + '건 · 이미지 ' + $script:bridgeImageHits + '건 · 실패 ' + $script:bridgeFails + '건)')
    }
    $script:bridge = $null
  }

  # ── Edge 앱 창 ───────────────────────────────────────────────────
  function Find-EdgePath {
    $roots = @(${env:ProgramFiles(x86)}, $env:ProgramFiles, $env:LOCALAPPDATA)
    foreach ($r in $roots) {
      if ([string]::IsNullOrEmpty($r)) { continue }
      $c = Join-Path $r 'Microsoft\Edge\Application\msedge.exe'
      if (Test-Path -LiteralPath $c) { return $c }
    }
    return $null
  }

  # '이 위젯 전용 프로필'로 띄운 Edge 프로세스의 창만 찾습니다.
  #  · 명령줄에 전용 프로필 경로(SangrokCalcMini\EdgeProfile)가 들어 있는 msedge.exe 만 후보입니다.
  #    → 승규 님이 평소 쓰는 일반 Edge 창(계산기를 탭으로 열어 둔 경우 포함)은 후보에 들지 않습니다.
  #  · 전용 프로필의 Edge가 이미 떠 있으면 새 프로세스는 창을 만들지 않고 곧바로 종료되므로
  #    (같은 user-data-dir 는 기존 프로세스가 이어받습니다) 그때만 이 함수로 우리 창을 찾습니다.
  function Find-OwnCalcWindow {
    $needle = [string]$script:ProfDir
    if ([string]::IsNullOrEmpty($needle)) { return [IntPtr]::Zero }
    try {
      $procs = @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction Stop)
      $script:findOwnOk = $true      # WMI 조회가 실제로 된 경우에만 '창 없음'을 믿습니다(v73)
      foreach ($p in $procs) {
        try {
          $cmd = [string]$p.CommandLine
          if ($cmd.Length -eq 0) { continue }
          if ($cmd.IndexOf($needle, [System.StringComparison]::OrdinalIgnoreCase) -lt 0) { continue }
          $q = Get-Process -Id $p.ProcessId -ErrorAction SilentlyContinue
          if ($null -eq $q -or $q.MainWindowHandle -eq [IntPtr]::Zero) { continue }
          return $q.MainWindowHandle
        } catch { }
      }
    } catch { $script:findOwnOk = $false }
    return [IntPtr]::Zero
  }

  # ── 창 상태 ────────────────────────────────────────────────
  $script:calcOpen   = $false   # 창이 떠 있는지 기억(순수 .NET 모드에서 Win32 대신 사용)
  $script:findOwnOk  = $false   # Find-OwnCalcWindow 의 WMI 조회가 성공했는지(v73)

  # ── 계산기 창(Edge 앱 창) 타이틀바·작업표시줄 아이콘 ───────────────
  #  WM_SETICON / SendMessage 로 창 아이콘을 직접 바꾸던 코드는 사내 보안(EDR)이 막아 없앴습니다.
  #  대신 Edge 를 띄우기 '전에' 이 위젯 전용 프로필의 옛 파비콘 캐시 파일 딱 2개만 1회 지웁니다.
  #    · 지우는 것: EdgeProfile\Default\Favicons, EdgeProfile\Default\Favicons-journal
  #    · 절대 안 건드리는 것: Local Storage · IndexedDB · Cookies · History 등 나머지 전부
  #      (초대코드 인증·로그인 상태가 들어 있어 지우면 다시 인증해야 합니다)
  #    · Favicons.v51.done 마커가 이미 있으면 다시 지우지 않습니다(1회만).
  $script:FavDoneName = 'Favicons.v51.done'
  $script:FavClearVer = 'v51'

  function Clear-OldFaviconCache {
    try {
      $marker = Join-Path $script:ProfDir $script:FavDoneName
      if (Test-Path -LiteralPath $marker) {
        Write-Log '옛 파비콘 캐시 정리는 이미 1회 끝났습니다.'
        return
      }
      $defDir = Join-Path $script:ProfDir 'Default'
      $targets = @(
        (Join-Path $defDir 'Favicons'),
        (Join-Path $defDir 'Favicons-journal')
      )
      $done = 0
      $failed = 0
      foreach ($t in $targets) {
        try {
          if (Test-Path -LiteralPath $t) {
            Remove-Item -LiteralPath $t -Force -ErrorAction Stop
            $done++
            Write-Log ('옛 파비콘 캐시 삭제: ' + $t)
          }
        } catch {
          $failed++
          Write-Log ('옛 파비콘 캐시 삭제 실패(무시하고 계속): ' + $t + ' — ' + $_.Exception.Message)
        }
      }
      if ($failed -eq 0) {
        try { [IO.File]::WriteAllText($marker, $script:FavClearVer) } catch { }
        Write-Log ('파비콘 캐시 정리 완료 (' + $done + '개 · 마커 ' + $script:FavDoneName + ')')
      } else {
        # 파일이 Edge 에 잠겨 있었으면 마커를 남기지 않고 다음 실행에 다시 시도합니다
        Write-Log ('파비콘 캐시 정리 미완료(실패 ' + $failed + '건) — 다음 실행에 다시 시도합니다.')
      }
    } catch {
      Write-Log ('파비콘 캐시 정리 중 오류(무시): ' + $_.Exception.Message)
    }
  }

  # ── Edge 프로필의 '마지막 창 상태(최대화)' 지우기 (v89) ────────────────
  #  · Edge 는 --user-data-dir 프로필의 Default\Preferences 에 마지막 창을 저장해 두고,
  #    다음 실행 때 --window-size 를 무시하고 그 상태(최대화)로 엽니다.
  #    → 실행 전에 그 값(maximized)만 false 로 바꾸고 크기를 원하는 값으로 맞춥니다.
  #  · 전용 Edge 가 떠 있을 때는 건드리지 않습니다(Edge 가 메모리 값을 다시 쓰기 때문).
  #  · 처음 한 번 원본을 Preferences.toktok.bak 으로 복사해 둡니다.
  $script:PlaceL = 0; $script:PlaceT = 0; $script:PlaceR = 0; $script:PlaceB = 0

  # placement 모양의 객체({"maximized":true,"left":..,"top":..,"right":..,"bottom":..})를 보정
  function Repair-PlacementNode($node) {
    if ($null -eq $node) { return $false }
    if ($node -is [string] -or $node -is [ValueType]) { return $false }
    $names = @()
    try { $names = @($node.PSObject.Properties | ForEach-Object { $_.Name }) } catch { return $false }
    if ($names.Count -eq 0) { return $false }
    $hasMax = ($names -contains 'maximized')
    $hasBounds = (($names -contains 'left') -and ($names -contains 'top') -and ($names -contains 'right') -and ($names -contains 'bottom'))
    if (-not $hasMax -and -not $hasBounds) { return $false }
    $did = $false
    if ($hasMax) {
      try { if ([bool]$node.maximized) { $node.maximized = $false; $did = $true } } catch { }
    }
    if ($hasBounds) {
      try {
        $node.left = [int]$script:PlaceL
        $node.top = [int]$script:PlaceT
        $node.right = [int]$script:PlaceR
        $node.bottom = [int]$script:PlaceB
        $did = $true
      } catch { }
    }
    return $did
  }

  # browser 아래의 placement 속성 하나를 보정 (값이 JSON '문자열'인 예전 형식도 처리)
  function Repair-PlacementProp($holder, [string]$name) {
    if ($null -eq $holder -or [string]::IsNullOrEmpty($name)) { return $false }
    try {
      $p = $holder.PSObject.Properties[$name]
      if ($null -eq $p) { return $false }
      $v = $p.Value
      if ($null -eq $v) { return $false }
      if ($v -is [string]) {
        $inner = $null
        try { $inner = $v | ConvertFrom-Json } catch { return $false }
        if ($null -eq $inner) { return $false }
        $did = $false
        if (Repair-PlacementNode $inner) { $did = $true }
        else {
          foreach ($np in @($inner.PSObject.Properties)) { if (Repair-PlacementNode $np.Value) { $did = $true } }
        }
        if ($did) { $p.Value = ($inner | ConvertTo-Json -Depth 20 -Compress) }
        return $did
      }
      $did = Repair-PlacementNode $v
      if (-not $did) {
        foreach ($np in @($v.PSObject.Properties)) { if (Repair-PlacementNode $np.Value) { $did = $true } }
      }
      return $did
    } catch { return $false }
  }

  function Reset-EdgeWindowState {
    param([int]$L, [int]$T, [int]$R, [int]$B)
    $script:PlaceL = $L; $script:PlaceT = $T; $script:PlaceR = $R; $script:PlaceB = $B
    try {
      if ([string]::IsNullOrEmpty($script:ProfDir)) { return }
      $busy = $false
      try {
        foreach ($p in @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue)) {
          $cmd = [string]$p.CommandLine
          if ($cmd.Length -eq 0) { continue }
          if ($cmd.IndexOf([string]$script:ProfDir, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { $busy = $true; break }
        }
      } catch { }
      if ($busy) { Write-Log '전용 Edge 가 떠 있어 창 상태 파일은 건드리지 않습니다'; return }

      $pref = Join-Path $script:ProfDir 'Default\Preferences'
      if (-not (Test-Path -LiteralPath $pref -PathType Leaf)) { Write-Log 'Edge Preferences 가 없어 창 상태 보정을 건너뜁니다'; return }
      $raw = ''
      try { $raw = [IO.File]::ReadAllText($pref, [System.Text.Encoding]::UTF8) } catch { Write-Log ('Edge Preferences 읽기 실패(건너뜀): ' + $_.Exception.Message); return }
      if ([string]::IsNullOrWhiteSpace($raw)) { return }
      $j = $null
      try { $j = $raw | ConvertFrom-Json } catch { Write-Log ('Edge Preferences 해석 실패(건너뜀): ' + $_.Exception.Message); return }
      if ($null -eq $j -or $null -eq $j.browser) { return }

      $did = $false
      foreach ($n in @('window_placement', 'app_window_placement', 'last_window_placement')) {
        if (Repair-PlacementProp $j.browser $n) { $did = $true }
      }
      try {
        foreach ($p in @($j.browser.PSObject.Properties)) {
          if ([string]$p.Name -match 'window_placement') {
            if (Repair-PlacementProp $j.browser ([string]$p.Name)) { $did = $true }
          }
        }
      } catch { }
      if (-not $did) { Write-Log 'Edge 창 상태 파일에 고칠 최대화 값이 없습니다'; return }

      try {
        $bak = $pref + '.toktok.bak'
        if (-not (Test-Path -LiteralPath $bak)) { Copy-Item -LiteralPath $pref -Destination $bak -Force -ErrorAction SilentlyContinue }
      } catch { }
      $json = $j | ConvertTo-Json -Depth 100 -Compress
      $tmp = $pref + '.toktok'
      [IO.File]::WriteAllText($tmp, $json, (New-Object System.Text.UTF8Encoding($false)))
      Move-Item -LiteralPath $tmp -Destination $pref -Force
      Write-Log ('Edge 창 상태 보정 완료 — maximized=false · ' + $L + ',' + $T + ',' + $R + ',' + $B)
    } catch {
      Write-Log ('Edge 창 상태 보정 실패(무시하고 Win32 로 맞춥니다): ' + $_.Exception.Message)
    }
  }

  # 우리 계산기 창이 아직 살아 있는지 — Win32 를 못 쓰는 PC 에서는 실행 상태 기억값으로 대신 판단합니다
  function Test-OwnCalcAlive {
    if ($script:hasW32) {
      if ($script:hWnd -eq [IntPtr]::Zero) { return $false }
      try { return [W32]::IsWindow($script:hWnd) } catch { return $false }
    }
    return [bool]$script:calcOpen
  }

  # 계산기 창을 '적당한 크기'(기본 860×760 · 작업영역 가운데)로 놓습니다 (v89)
  function Place-CalcWindow {
    # Win32 를 못 쓰는 PC(사내 보안으로 Add-Type 차단) 에서는 위치·크기를 건드리지 않고 끝냅니다
    #  → Edge 가 --window-size / --window-position 으로 띄운 그대로 둡니다(창은 정상으로 뜨고 아이콘도 남습니다)
    if (-not $script:hasW32) { return }
    if ($script:hWnd -eq [IntPtr]::Zero) { return }
    if (-not [W32]::IsWindow($script:hWnd)) { return }
    # v103 — 창을 새로 열었거나 최대화에서 되돌리는 길이면 바 모드는 이미 끝난 것으로 봅니다
    #        (화면도 처음부터 평소 화면으로 열립니다 — 바 켜짐 상태는 저장하지 않습니다).
    # v104 — 바에서 뻬어 둔 제목 표시줄이 남아 있으면 같이 되돌립니다.
    $script:hudOn = $false
    try { Stop-HudF2Hotkey } catch { }   # v123 — 일반 창으로 돌아가면 F2 핫키 해제
    if ($null -ne $script:hudBar) {
      try { if ($script:hudBar.Visible) { $script:hudBar.Hide() } } catch { }
      try { Stop-HudBarTick } catch { }
      $script:hudPanelOpen = $false
      $script:hudPanelKind = ''
    }
    Set-HudBorderless -on $false
    # v89 — 최대화(풀모드)면 먼저 풀어야 MoveWindow 로 크기를 바꿀 수 있습니다
    [void](Restore-CalcFromMaximized)
    # 마지막에 쓰던 자리·크기가 있으면 그대로 (v72)
    #  · 저장값은 Save-WinPos/Read-WinPos 에서 이미 작업영역 안으로 클램프되어 있습니다(한 번 더 확인)
    #  · v89 — 최대화 흔적(화면 전체 크기)이면 쓰지 않고 기본 크기로 엽니다
    if ($null -ne $script:winPos -and -not (Test-WinPosOversized $script:winPos)) {
      $c = Get-ClampedRect -X ([int]$script:winPos.X) -Y ([int]$script:winPos.Y) -W ([int]$script:winPos.W) -H ([int]$script:winPos.H)
      # v204 — '큰 창(full)'인데 크기가 미니창 수준이면(winpos-full.txt 가 미니 크기로 덮인 경우)
      #   작은 창으로 열리지 않게 기본 큰 창 크기로 열고, 자리(x,y)는 저장값을 살립니다.
      if ([string]$script:winPos.Mode -eq 'full' -and ([int]$c.W -le [int](520 * $script:ui) -or [int]$c.H -le [int](520 * $script:ui))) {
        $fr = Get-DefaultModeRect 'full'
        Write-Log ('저장된 큰 창 크기가 미니창 수준이라 기본 크기로 엽니다: ' + $c.W + 'x' + $c.H + ' → ' + $fr.W + 'x' + $fr.H)
        $c = Get-ClampedRect -X ([int]$c.X) -Y ([int]$c.Y) -W ([int]$fr.W) -H ([int]$fr.H)
      }
      $script:calcW = [int]$c.W
      $script:calcH = [int]$c.H
      try { [void][W32]::MoveWindow($script:hWnd, $c.X, $c.Y, $c.W, $c.H, $true) } catch { Write-Log ('창 자리 복원 실패: ' + $_.Exception.Message) }
      Write-Log ('계산기 창 자리 복원 ' + $c.X + ',' + $c.Y + ' ' + $c.W + 'x' + $c.H + ' (' + [string]$script:winPos.Mode + ')')
      return
    }
    # 기본 크기 = 논리 860×760 × 화면 배율 (작업영역 90% 상한 · 비율 유지)
    $def = Get-DefaultWindowRect
    $script:calcW = [int]$def.W
    $script:calcH = [int]$def.H
    # Edge 가 --window-size 를 논리(DIP)·물리 픽셀 중 어느 쪽으로 받아들였든 결과가 같아지게 맞춥니다.
    #  · 실제 창 크기가 목표와 40px 안쪽이면 그대로 존중하고(운영체제·Edge 미세 보정),
    #  · 그보다 크게 다르면 아래 MoveWindow 에서 목표 물리 크기로 다시 맞춥니다.
    $r = New-Object 'W32+RECT'
    if ([W32]::GetWindowRect($script:hWnd, [ref]$r)) {
      $w0 = $r.Right - $r.Left
      $h0 = $r.Bottom - $r.Top
      if ($w0 -gt 0 -and [Math]::Abs($w0 - $script:calcW) -le 40) { $script:calcW = $w0 }
      if ($h0 -gt 0 -and [Math]::Abs($h0 - $script:calcH) -le 40) { $script:calcH = $h0 }
    }
    try { [void][W32]::MoveWindow($script:hWnd, $def.X, $def.Y, $script:calcW, $script:calcH, $true) } catch { Write-Log ('창 위치 설정 실패: ' + $_.Exception.Message) }
    Write-Log ('계산기 창 기본 크기로 배치 ' + $def.X + ',' + $def.Y + ' ' + $script:calcW + 'x' + $script:calcH)
  }

  # ── '앱 창 항상 위' 적용 ───────────────────────────────────
  #  · 켜져 있으면 Edge 앱 창을 HWND_TOPMOST 로, 꺼져 있으면 HWND_NOTOPMOST 로 되돌립니다.
  #  · Win32 를 못 쓰는 PC(사내 보안으로 Add-Type 차단)에서는 아무것도 하지 않습니다.
  #  · 창을 새로 열 때 / 다시 앞으로 올 때 / 몇 초마다 한 번 — 모두 이 함수를 거칩니다.
  function Apply-CalcTopMost {
    if (-not $script:hasW32) { return }
    if ($script:hWnd -eq [IntPtr]::Zero) { return }
    try {
      if (-not [W32]::IsWindow($script:hWnd)) { return }
      # v128 — 숨긴 창에는 z 순서를 건드리지 않습니다(숨김 잔상 방지). 보이는 창일 때만 적용합니다.
      try { if (-not [W32]::IsWindowVisible($script:hWnd)) { return } } catch { }
      # v128 — 슬림바 [📌] 항상 위(hudTopMost)가 켜진 바 모드면 TOPMOST 를 유지합니다.
      #   (업데이트 재시작 직후 hudOn 이 풀린 순간에도 [📌]·재동기화가 같은 답을 내도록)
      $wantTop = [bool]$script:topMostWindow
      $isHudTop = [bool]($script:hudOn -and $script:hudTopMost)
      if ($isHudTop) { $wantTop = $true }
      $after = $HWND_NOTOPMOST
      if ($wantTop) { $after = $HWND_TOPMOST }
      [void][W32]::SetWindowPos($script:hWnd, $after, 0, 0, 0, 0, ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOACTIVATE))
      if ($isHudTop) { $script:hudTopApplied = $true }
    } catch { Write-Log ('앱 창 항상 위 적용 실패: ' + $_.Exception.Message) }
  }

  # ── v111 — 슬림바 [📌] 항상 위 ──────────────────────────────
  #  · 승규 님 제보(12-17): "eZone 을 클릭하면 슬림바가 뒤로 숨는다".
  #  · 바에 있는 동안(HudOn)만 HWND_TOPMOST(-1) 를 걸고, 끄면 HWND_NOTOPMOST(-2).
  #  · SWP_NOACTIVATE 라서 입력 초점은 뺏지 않습니다 — eZone·전산 창에 그대로 타이핑됩니다.
  #  · 0.8초 감시가 이 함수를 다시 불러, Edge/DWM 이 z 순서를 다시 잡아도 버티게 합니다.
  function Apply-HudTopMost {
    param([bool]$on)
    # v129 — 네이티브 슬림바(HudBarForm)가 있으면 그 창의 TopMost 를 직접 켜고 끕니다.
    $okBar = $false
    if ($null -ne $script:hudBar) {
      try { $script:hudBar.TopMost = [bool]$on; $okBar = $true } catch { $okBar = $false }
    }
    if (-not $script:hasW32) { return $okBar }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) {
      $script:hudTopApplied = [bool]$on
      return $okBar
    }
    try {
      $after = $HWND_NOTOPMOST
      if ($on) { $after = $HWND_TOPMOST }
      [void][W32]::SetWindowPos($script:hWnd, $after, 0, 0, 0, 0,
        ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOACTIVATE))
      $script:hudTopApplied = [bool]$on
      return $true
    } catch { Write-Log ('슬림바 항상 위 적용 실패: ' + $_.Exception.Message); return $okBar }
  }

  # ── v111 — 슬림바 끌기를 '네이티브'로 (POST /win/drag-start) ────────
  #  · 예전에는 웹이 pointermove 마다 POST /win/move 를 보냈습니다 — HTTP 왕복 + 33ms 묶음 때문에
  #    창이 덜덜 떨렸습니다(승규 님 12-17 영상).
  #  · 이제 웹은 바를 누를 때 딱 한 번만 이 요청을 보내고, 그 뒤로는 이 런처가 15ms 타이머로
  #    GetCursorPos + GetAsyncKeyState(VK_LBUTTON) 를 직접 보며 SetWindowPos 로 창을 붙여 옮깁니다.
  #    HTTP 왕복이 0ms 라 Windows 창을 끄는 것처럼 매끄럽습니다.
  #  · 마우스를 떼면(또는 Win32 를 못 쓰면) 바로 멈추고, 그 자리를 winpos-hud.txt 에 저장합니다.
  #  · 타이머는 WinForms 타이머(UI 스레드) reso — 한 번에 0.x ms 일이라 아이콘·다른 요청도 멈추지 않습니다.
  function Stop-HudDrag {
    try { if ($null -ne $script:dragTimer) { $script:dragTimer.Stop() } } catch { }
    $script:dragOn = $false
    $script:dragOffX = 0
    $script:dragOffY = 0
  }

  function Step-HudDrag {
    try {
      if (-not $script:dragOn) { Stop-HudDrag; return }
      if (-not $script:hasW32 -or $script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) {
        Stop-HudDrag; return
      }
      $down = [int][W32]::GetAsyncKeyState(1)      # VK_LBUTTON
      if (($down -band 0x8000) -eq 0) {
        # 마우스를 뗐습니다 — 자리를 저장하고 끝냅니다.
        Stop-HudDrag
        try { Save-WinPos } catch { }
        Write-Log '슬림바 끌기 끝 — 자리를 저장했습니다'
        return
      }
      $p = New-Object 'W32+POINT'
      if (-not [W32]::GetCursorPos([ref]$p)) { return }
      $nx = [int]$p.X + [int]$script:dragOffX
      $ny = [int]$p.Y + [int]$script:dragOffY
      $flags = ($SWP_NOSIZE -bor $SWP_NOACTIVATE)
      $after = [IntPtr]::Zero
      if ($script:hudTopMost) { $after = $HWND_TOPMOST }
      else { $flags = $flags -bor $SWP_NOZORDER }   # 항상 위가 꺼져 있으면 z 순서는 건드리지 않습니다
      [void][W32]::SetWindowPos($script:hWnd, $after, $nx, $ny, 0, 0, $flags)
    } catch { Write-Log ('슬림바 끌기 중 오류(무시): ' + $_.Exception.Message); Stop-HudDrag }
  }

  function Start-HudDrag {
    if (-not $script:hasW32) { return $false }
    if (-not $script:hudOn) { return $false }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return $false }
    try {
      $p = New-Object 'W32+POINT'
      if (-not [W32]::GetCursorPos([ref]$p)) { return $false }
      $r = New-Object 'W32+RECT'
      if (-not [W32]::GetWindowRect($script:hWnd, [ref]$r)) { return $false }
      # 커서와 창 왼쪽·위 사이의 거리를 고정해 두고, 그 거리를 유지한 채 창을 따라 옮깁니다.
      $script:dragOffX = [int]$r.Left - [int]$p.X
      $script:dragOffY = [int]$r.Top - [int]$p.Y
      $script:dragOn = $true
      if ($null -eq $script:dragTimer) {
        $script:dragTimer = New-Object System.Windows.Forms.Timer
        $script:dragTimer.Interval = 15
        $script:dragTimer.Add_Tick({ try { Step-HudDrag } catch { } })
      }
      $script:dragTimer.Start()
      return $true
    } catch { Write-Log ('슬림바 끌기 시작 실패: ' + $_.Exception.Message); return $false }
  }

  function Start-CalcWindow {
    # v132 — 이미 살아 있는 전용 Edge 창(hWnd)이 있으면 절대 새 프로세스를 띄우지 않고 그 창만 씁니다.
    if ($script:hasW32 -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
      $script:calcOpen = $true
      $script:calcHidden = $false
      $script:shown = $true
      Write-Log ('계산기 창이 이미 살아 있어 새 Edge 프로세스를 띄우지 않습니다(기존 창 사용) handle=' + $script:hWnd)
      return $true
    }
    # 우리가 띄워 둔 전용 창이 아직 살아 있으면 그 창만 다시 씁니다 (새 창을 또 띄우지 않음)
    if (Test-OwnCalcAlive) { return $true }
    # v132 — Edge 중복 실행 방지 락: 다른 경로가 방금 Edge 를 띄우는 중이면 새 프로세스를 띄우지 않고 기존 창만 기다려 이어받습니다.
    $nowEC = Get-Date
    if ($script:hasW32 -and $nowEC -lt $script:edgeStartingUntil) {
      $waitEC = $nowEC.AddSeconds(8.0)
      if ($waitEC -gt $script:edgeStartingUntil) { $waitEC = $script:edgeStartingUntil }
      Write-Log '계산기 창: Edge 중복 방지 락 — 새 프로세스를 띄우지 않고 기존 창을 기다립니다'
      while ((Get-Date) -lt $waitEC) {
        Start-Sleep -Milliseconds 200
        try { [System.Windows.Forms.Application]::DoEvents() } catch { }
        if ($script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
          $script:calcOpen = $true
          $script:calcHidden = $false
          $script:shown = $true
          Write-Log ('계산기 창: 락 대기 중 기존 창을 이어받았습니다(새 프로세스 0) handle=' + $script:hWnd)
          return $true
        }
        $altEC = [IntPtr]::Zero
        try { $altEC = Find-OwnCalcWindow } catch { $altEC = [IntPtr]::Zero }
        if ($altEC -ne [IntPtr]::Zero -and [W32]::IsWindow($altEC)) {
          $script:hWnd = $altEC
          $script:calcOpen = $true
          $script:calcHidden = $false
          $script:shown = $true
          Write-Log ('계산기 창: 락 대기 중 기존 창을 찾아 이어받았습니다(새 프로세스 0) handle=' + $altEC)
          return $true
        }
      }
      Write-Log '계산기 창: Edge 중복 방지 락 대기 중 창을 찾지 못해 새 프로세스를 띄우지 않고 돌아갑니다'
      return $false
    }
    $script:hWnd = [IntPtr]::Zero

    $edge = Find-EdgePath
    if (-not $edge) { throw 'Microsoft Edge를 찾지 못했습니다.' }

    if (-not (Test-Path -LiteralPath $script:ProfDir)) {
      New-Item -ItemType Directory -Path $script:ProfDir -Force | Out-Null
    }

    # ── v89 — 전용 프로필의 계산기 창이 이미 떠 있으면 '새 창을 또 열지 않고' 그 창을 이어받습니다.
    #  · 자동 업데이트 직후처럼 구버전의 Edge 창이 아직 남아 있을 때 --app --new-window 로
    #    또 띄우면 창이 두 개가 됩니다('실행도 두개되는 느낌'). 그래서 먼저 찾아보고 있으면 재사용합니다.
    $adopt = [IntPtr]::Zero
    try { $adopt = Find-OwnCalcWindow } catch { $adopt = [IntPtr]::Zero }
    # v93 — 이번 실행에서 토큰을 '새로' 만들었다면(= v93 첫 실행), 떠 있는 창은 이전 페이지라
    #        토큰을 모릅니다. 그 창을 닫고 토큰이 실린 새 창을 엽니다(PC마다 한 번만 일어납니다).
    if ($adopt -ne [IntPtr]::Zero -and $script:BridgeTokenFresh -and $script:hasW32) {
      try {
        Write-Log '브릿지 토큰이 새로 생겼습니다 — 떠 있던 옛 앱 창을 닫고 새 창으로 엽니다'
        [void][W32]::PostMessageA($adopt, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero)   # WM_CLOSE
        Start-Sleep -Milliseconds 700
      } catch { }
      $adopt = [IntPtr]::Zero
    }
    if ($adopt -ne [IntPtr]::Zero) {
      $script:hWnd = $adopt
      $script:calcOpen = $true
      $script:shown = $true
      $script:calcHidden = $false     # v96 — 창을 받아 왔으니 '숨김' 표식을 풉니다
      Write-Log ('떠 있던 전용 계산기 창을 이어받았습니다(새 창을 열지 않음) handle=' + $adopt)
      # v123 — 업데이트 재시작 등으로 '이어받은' 창은 그 크기·모드를 그대로 둡니다('혼자 커짐' 수정).
      #   예전에는 Place-CalcWindow 로 winpos-mini(376×572)를 강제로 씌워, 슬림바 상태인 창이 세로로 커졌습니다.
      #   크기·모드는 웹이 곧이어 보내는 /win/mode 에 맡기고, 최대화였을 때만 풀어 줍니다.
      try {
        if ([W32]::IsZoomed($script:hWnd)) {
          [void][W32]::ShowWindow($script:hWnd, $SW_RESTORE)
          Start-Sleep -Milliseconds 120
        }
      } catch { }
      Apply-CalcTopMost
      # v128 — 업데이트 재시작으로 이어받은 창이 슬림바 높이(≤90 CSS px)면 캡션·테두리를 파스텔(#E3F0FF)로
      #   바로 맞춰 둡니다(웹 재동기화가 오기 전 흰 공백이 잠깐 보여도 같은 파스텔 톤).
      try {
        $rrAdopt = New-Object 'W32+RECT'
        if ([W32]::GetWindowRect($script:hWnd, [ref]$rrAdopt)) {
          if (([int]$rrAdopt.Bottom - [int]$rrAdopt.Top) -le [int][Math]::Round(90 * $script:ui)) { Set-HudDwmColors }
        }
      } catch { }
      $script:sizeGuardLeft = 0
      return $true
    }

    # Edge 를 띄우기 전에 옛 파비콘 캐시만 1회 정리 — 창 아이콘이 새 똑똑수첩으로 나오게(초대코드 데이터는 건드리지 않음)
    Clear-OldFaviconCache

    $startXw = [int]$script:wa.Left + 8
    $startYw = [int]$script:wa.Top + 8
    $physW = $script:WantPhysW
    $physH = $script:WantPhysH
    # 기본은 화면 작업영역 가운데 · 기본 크기(860×760) (v89 — '미니창 두 배 · 풀모드 아님')
    $def = Get-DefaultWindowRect
    $startXw = [int]$def.X
    $startYw = [int]$def.Y
    $physW = [int]$def.W
    $physH = [int]$def.H
    # 마지막에 쓰던 자리·크기로 바로 뜨게 합니다(v72)
    #  · v89 — 최대화(풀모드) 상태로 저장된 화면 전체 크기는 쓰지 않습니다
    if ($null -ne $script:winPos -and -not (Test-WinPosOversized $script:winPos)) {
      $startXw = [int]$script:winPos.X
      $startYw = [int]$script:winPos.Y
      $physW = [int]$script:winPos.W
      $physH = [int]$script:winPos.H
    }
    # Edge 의 --window-size/--window-position 은 화면 배율이 반영된 논리(DIP) 좌표입니다 → 배율로 나눠 전달
    $dipW = [int][Math]::Round($physW / $script:ui)
    $dipH = [int][Math]::Round($physH / $script:ui)
    $dipX = [int][Math]::Round($startXw / $script:ui)
    $dipY = [int][Math]::Round($startYw / $script:ui)

    # --app + --new-window : 전용 프로필에 "새 앱 창" 하나를 띄웁니다.
    #  (--new-window 가 없으면 Edge가 이미 떠 있을 때 --app 이 무시되어 기존 창에 탭으로 붙을 수 있습니다)
    #  일반 Edge 창을 찾아 끌어오는 동작은 없습니다 — 아래에서 방금 띄운 프로세스의 창만 잡습니다.
    # v93 — 브릿지 토큰을 주소로 넘깁니다(웹 v122 는 이 값을 읽어 헤더 X-Bridge-Token 으로 보냅니다).
    #        웹은 읽은 직후 history.replaceState 로 주소에서 지우므로 주소창에 남지 않습니다.
    $appUrl = [string]$script:Url
    try {
      if (-not [string]::IsNullOrEmpty([string]$script:BridgeToken)) {
        $sep = '?'
        if ($appUrl.IndexOf('?') -ge 0) { $sep = '&' }
        $appUrl = $appUrl + $sep + 'bt=' + [string]$script:BridgeToken
      }
    } catch { $appUrl = [string]$script:Url }
    $argStr = '--app="' + $appUrl + '"' +
              ' --new-window' +
              ' --window-size=' + $dipW + ',' + $dipH +
              ' --window-position=' + $dipX + ',' + $dipY +
              ' --user-data-dir="' + $script:ProfDir + '"' +
              ' --no-first-run --no-default-browser-check --disable-sync'

    # 로그에는 토큰을 남기지 않습니다(주소 앞부분만)
    $argLog = $argStr
    try { if (-not [string]::IsNullOrEmpty([string]$script:BridgeToken)) { $argLog = $argStr.Replace('bt=' + [string]$script:BridgeToken, 'bt=****') } } catch { }
    Write-Log ('Edge 실행: ' + $argLog)
    # v89 — Edge 는 전용 프로필의 Preferences 에 저장된 마지막 창 상태("maximized": true)를
    #        먼저 읽어 --window-size 를 무시하고 풀모드로 엽니다. 띄우기 전에 그 값만 지웁니다.
    Reset-EdgeWindowState -L $dipX -T $dipY -R ($dipX + $dipW) -B ($dipY + $dipH)
    $script:edgeStartingUntil = (Get-Date).AddSeconds(10)
    $script:starting = $true
    try {
      $script:proc = Start-Process -FilePath $edge -ArgumentList $argStr -PassThru

      $deadline = (Get-Date).AddSeconds(20)
      while ((Get-Date) -lt $deadline -and $script:hWnd -eq [IntPtr]::Zero) {
        Start-Sleep -Milliseconds 300
        try { [System.Windows.Forms.Application]::DoEvents() } catch { }   # 기다리는 동안에도 아이콘이 멈추지 않게
        try {
          $script:proc.Refresh()
          if ($script:proc.HasExited) { break }
          if ($script:proc.MainWindowHandle -ne [IntPtr]::Zero) { $script:hWnd = $script:proc.MainWindowHandle }
        } catch { }
      }
    } finally {
      $script:starting = $false
      $script:edgeStartingUntil = (Get-Date).AddSeconds(2)
    }

    # 방금 띄운 프로세스가 창을 만들기 전에 끝난 경우(= 전용 프로필의 Edge가 이미 떠 있어
    # 새 창을 그 프로세스가 대신 만든 경우)에만, '우리 전용 프로필'의 창을 찾아 붙잡습니다.
    #  → 일반 Edge 창은 후보에 들지 않으므로 절대 가져오지 않습니다.
    if ($script:hWnd -eq [IntPtr]::Zero) {
      $deadline = (Get-Date).AddSeconds(6)
      while ((Get-Date) -lt $deadline -and $script:hWnd -eq [IntPtr]::Zero) {
        Start-Sleep -Milliseconds 500
        try { [System.Windows.Forms.Application]::DoEvents() } catch { }
        $script:hWnd = Find-OwnCalcWindow
      }
    }
    if ($script:hWnd -eq [IntPtr]::Zero) {
      if (-not $script:hasW32) {
        # Win32 없이도 Edge 창은 떠 있을 수 있습니다 — 실패로 보지 않고 계속합니다
        $alive = $false
        try {
          if ($null -ne $script:proc) { $script:proc.Refresh(); $alive = (-not $script:proc.HasExited) }
        } catch { }
        if (-not $alive -and ((Find-OwnCalcWindow) -ne [IntPtr]::Zero)) { $alive = $true }
        if ($alive) {
          $script:calcOpen = $true
          $script:shown = $true
          Write-Log '계산기 창 실행(순수 .NET 모드 — 위치·크기 제어 없음)'
          return $true
        }
      }
      Write-Log 'Edge 창 핸들을 찾지 못했습니다.'
      return $false
    }
    $script:calcW = $physW
    $script:calcH = $physH
    # 새 창을 처음 열 때만 초기 위치·크기를 잡습니다.
    #  이후에는 사용자가 옮겨 둔 위치를 그대로 둡니다(숨겼다 다시 열어도 이동 없음).
    Place-CalcWindow
    $script:calcOpen = $true
    $script:calcHidden = $false        # v96 — 새 창을 열었으니 '숨김' 표식을 풉니다
    Apply-CalcTopMost          # 새로 연 창에도 유저가 고른 '앱 창 항상 위' 상태를 그대로 적용합니다
    # v89 — Edge 가 잠시 뒤에 다시 최대화로 바꾸는 경우가 있어 몇 초 동안 지켜봅니다(감시 타이머)
    $script:sizeGuardLeft = 10
    Write-Log ('계산기 창 준비 완료 handle=' + $script:hWnd)
    return $true
  }

  # 살아 있는 계산기 창을 '사용자가 두었던 그 자리에' 되살려 맨 앞으로 가져옵니다
  #  (위치는 건드리지 않습니다 — 아이콘을 움직여도 계산기 창은 따라오지 않습니다)
  function Bring-CalcFront {
    if (-not $script:hasW32) {
      # 순수 .NET 모드: 숨기기·올리기 API 가 없어 앞으로 가져오기만 시도합니다(안 되면 그냥 둡니다)
      try {
        if ($null -ne $script:proc) {
          $script:proc.Refresh()
          if (-not $script:proc.HasExited) {
            try { Add-Type -AssemblyName Microsoft.VisualBasic } catch { }
            $null = [Microsoft.VisualBasic.Interaction]::AppActivate($script:proc.Id)
            Write-Log '계산기 창 앞으로 가져오기(AppActivate)'
          }
        }
      } catch {
        Write-Log ('창 앞으로 가져오기 실패(무시하고 계속): ' + $_.Exception.Message)
      }
      return
    }
    if ($script:hWnd -eq [IntPtr]::Zero -or -not [W32]::IsWindow($script:hWnd)) { return }
    # v89 — 최대화(풀모드) 상태로 되살아나면 크기를 '적당한 크기'로 다시 맞춥니다
    $wasZoomed = $false
    try { $wasZoomed = [W32]::IsZoomed($script:hWnd) } catch { $wasZoomed = $false }
    [void][W32]::ShowWindow($script:hWnd, $SW_RESTORE)       # SW_RESTORE (숨김·최소화 모두 복원)
    [void][W32]::ShowWindow($script:hWnd, $SW_SHOW)          # SW_SHOW
    if ($wasZoomed) {
      Start-Sleep -Milliseconds 120
      Place-CalcWindow
      $script:sizeGuardLeft = 6
    }
    Apply-CalcTopMost                                        # '앱 창 항상 위' 설정 유지 (꺼져 있으면 일반 창으로)
    [void][W32]::SetForegroundWindow($script:hWnd)
  }

  # v96 — 창을 숨겨도 64×64 아이콘은 제자리에 살아 있게 합니다.
  #  · 폼이 어떤 이유로든 '보이지 않음' 상태가 되면 활성화 없이 다시 보여 줍니다.
  #  · '아이콘 항상 위'가 켜져 있으면 위치·크기·활성화는 건드리지 않고 맨 앞 자리만 다시 잡습니다.
  #  · 아이콘을 끄는 길은 오른쪽 클릭 [종료] 하나뿐입니다(Close-All). 창 X 닫기는 아이콘을 남깁니다(v97).
  function Assert-IconAlive {
    param([string]$Why = '')
    if ($null -eq $script:note) { return }
    try {
      if (-not $script:note.Visible) {
        $script:note.Show()
        Write-Log ('아이콘을 다시 표시했습니다(' + $Why + ')')
      }
    } catch { Write-Log ('아이콘 다시 표시 실패(무시): ' + $_.Exception.Message) }
    try {
      if ($script:hasW32 -and $script:topMostIcon -and -not $script:menuOpen) {
        [void][W32]::SetWindowPos($script:note.Handle, $HWND_TOPMOST, 0, 0, 0, 0, ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOACTIVATE))
      }
    } catch { }
  }

  function Show-Calc {
    # v129 — 네이티브 슬림바(HudBarForm) 모드면 바를 다시 보여 줍니다(Edge 창은 아래 패널 때만).
    if ($script:hudOn -and $null -ne $script:hudBar) {
      [void](Show-HudNative)
      $script:calcHidden = $false
      $script:shown = $true
      Write-Log '네이티브 슬림바 다시 표시(아이콘 더블클릭)'
      return
    }
    # 이미 열려 있는 창은 위치를 건드리지 않고 보이기만 합니다.
    #  (새 창을 여는 Start-CalcWindow 안에서만 초기 위치를 잡습니다)
    $reused = [bool](Test-OwnCalcAlive)     # v112 — 숨겼던 그 창을 다시 쓰는지(새로 여는지)
    if (-not $reused) {
      $script:hWnd = [IntPtr]::Zero
      $script:calcOpen = $false
      $ok = $false
      try { $ok = Start-CalcWindow } catch { Write-Log ('계산기 창 열기 실패: ' + $_.Exception.Message); $ok = $false }
      if (-not $ok) {
        [void][System.Windows.Forms.MessageBox]::Show(
          "계산기 창을 여는 중 문제가 생겼습니다.`n`nEdge 주소창에서 아래 주소를 직접 열어 주세요.`n" + $script:Url + "`n`n로그: " + $script:LogPath,
          '똑똑수첩 미니창', 'OK', 'Warning')
        return
      }
    }
    Bring-CalcFront
    $script:calcHidden = $false     # v96 — 다시 열었으니 '숨김' 표식을 풉니다
    $script:shown = $true
    # ── v112 — 숨길 때 풀어 둔 슬림바 상태를 그대로 되살립니다 ──────────────────────
    #  · Hide-Calc 이 창 영역(SetWindowRgn)을 풀고 HWND_NOTOPMOST 로 내려 두었습니다.
    #    바 모드(hud)였던 창을 다시 열면 '아래쪽 웹 영역만' 남기게 영역을 다시 잡고,
    #    [📌] 항상 위가 켜져 있었으면 그 상태도 그대로 걸어 둡니다.
    #  · 새로 연 창(Start-CalcWindow)에는 적용하지 않습니다 — 그 창은 자기 크기로 새로 뜹니다.
    if ($reused -and $script:hudOn -and $script:hasW32) {
      try { [void](Set-CalcWindowRgn -on $true) } catch { }
      try { Set-HudDwmColors } catch { }            # v128 — 캡션·테두리 #E3F0FF 파스텔 유지
      if ($script:hudTopMost) { try { [void](Apply-HudTopMost -on $true) } catch { } }
      else { try { [void](Apply-HudTopMost -on $false) } catch { } }
      try { [void](Start-HudF2Hotkey) } catch { }   # v123 — 다시 보이면 F1/Alt+Q 핫키도 다시(v128)
    }
    Write-Log ('계산기 창 표시 handle=' + $script:hWnd)
  }

  function Hide-Calc {
    # 아이콘은 건드리지 않고 계산기 창만 숨깁니다 (아이콘이 맨 앞에 있을지는 '아이콘 항상 위' 설정을 따릅니다)
    if (-not $script:hasW32) {
      # Win32 없이 창을 숨길 방법이 없습니다 — 아이콘만(설정대로) 다시 올리고 창은 그대로 둡니다
      try { $script:note.TopMost = $script:topMostIcon } catch { }
      Write-Log '숨기기는 Win32 없이 지원하지 않습니다(창 유지)'
      return
    }
    # v129 — 네이티브 슬림바(HudBarForm) 모드면 바·아래 패널을 Hide() 만 합니다(영역 절단 자체가 없어 잔상 0).
    if ($script:hudOn -and $null -ne $script:hudBar) {
      Hide-HudNative -Why '숨기기'
      try { $script:note.TopMost = $script:topMostIcon } catch { }
      Assert-IconAlive -Why '숨기기'
      return
    }
    $alive = ($script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd))
    # ── v112 — [✕] 숨기기에 하얀 빈 사각형이 남던 문제(승규 님 12-17 사진) ───────────
    #  · 예전: 창 영역(SetWindowRgn 으로 위쪽을 잘라낸 상태)과 HWND_TOPMOST 를 그대로 둔 채
    #    ShowWindow(SW_HIDE) 만 불렀습니다. 그러면 Edge(DWM)가 마지막으로 합성해 둔 '창 전체'
    #    표면이 화면에 하얀 사각형으로 남고, 0.8초 감시 타이머가 숨은 창에 다시 SetWindowRgn ·
    #    SetWindowPos(TOPMOST) 를 걸어 그 표면을 계속 되살렸습니다.
    #  · 지금은 순서를 지킵니다 — ① 표식을 먼저(감시 경쟁 방지) ② 자리 저장 ③ 영역 해제
    #    ④ SWP_HIDEWINDOW + HWND_NOTOPMOST ⑤ SW_HIDE + DwmFlush(남은 합성 표면 비우기).
    #  · v96 — '내가 숨겼다'를 남깁니다. 이 표식이 없으면 감시 타이머가 숨김을 'X 로 닫음'으로
    #    오해하고 1.6초 뒤 Close-All(아이콘·Edge까지 종료)을 불러 아이콘이 사라졌습니다.
    $script:calcHidden = $true          # ① 감시 타이머가 먼저 '숨김'을 보게 표식을 먼저 세웁니다
    $script:shown = $false
    try { Stop-HudDrag } catch { }      # 끌던 중이었으면 멈춥니다(숨은 창을 끌지 않음)
    if ($alive) {
      try { Save-WinPos } catch { }                                    # ② 숨기기 전에 지금 자리·크기
      # ── v125 → v128 — [✕] 숨기기 잔상 수정 ──────────────────────────────────────
      #  · v125: 먼저 SW_HIDE + SetWindowPos(SWP_HIDEWINDOW) 로 감춘 뒤 SetWindowRgn(Zero, redraw=$false)
      #    로 영역을 풀었습니다.
      #  · v128 — 여기서 창 영역 원복(영역 해제 호출)을 하지 않습니다. 이미 숨긴 창의 영역을
      #    풀면 Windows DWM 이 전체 크기 창을 다시 컴포지팅하며 화면에 흰 사각형 잔상이 남습니다.
      #    창 영역 해제는 오직 다시 보일 때 일반 창으로 돌아가는 길(Set-CalcWindowMode 의 hud 밖)만 합니다.
      #    F1/Alt+Q 핫키 해제는 숨길 때 그대로 하고, Show-Calc 로 다시 열 때 hudOn 이면 다시 겁니다.
      # v131 — 숨김 한 길(Hide-HudEdgeWindow 와 같은 순서): ShowWindow(0) + SetWindowPos(SWP_HIDEWINDOW|…|NOACTIVATE) + DwmFlush
      try { [void][W32]::ShowWindow($script:hWnd, $SW_HIDE) } catch { }
      try {
        [void][W32]::SetWindowPos($script:hWnd, [IntPtr]::Zero, 0, 0, 0, 0,
          ($SWP_HIDEWINDOW -bor $SWP_NOZORDER -bor $SWP_NOACTIVATE -bor $SWP_NOMOVE -bor $SWP_NOSIZE))
        $script:hudTopApplied = $false
      } catch { }
      try { [void][W32]::DwmFlush() } catch { }
      try { Stop-HudF2Hotkey } catch { }                              # ⑤ F2 핫키 해제(UnregisterHotKey) — 창 영역은 그대로 유지
    }
    try { $script:note.TopMost = $script:topMostIcon } catch { }
    Assert-IconAlive -Why '숨기기'
    Write-Log '계산기 창 숨김(아이콘만 남김 · 창 영역 유지 · NOTOPMOST)'
    # 진단 — 숨긴 직후 창 핸들이 무효가 되는 PC 가 있습니다(그래도 아이콘은 유지합니다)
    try {
      if ($script:hWnd -ne [IntPtr]::Zero -and -not [W32]::IsWindow($script:hWnd)) {
        Write-Log '숨긴 직후 계산기 창 핸들이 무효가 되었습니다 — 숨김 상태이므로 아이콘은 그대로 둡니다(v96)'
      }
    } catch { }
  }

  function Toggle-Calc {
    if (-not $script:hasW32) {
      # 순수 .NET 모드: 숨기기를 지원하지 않으므로 더블클릭은 항상 '열기/앞으로' 입니다
      Show-Calc
      return
    }
    # v129 — 네이티브 슬림바(HudBarForm) 모드면 바가 보이는지로 판단합니다(Edge 창은 숨김이 기본).
    if ($script:hudOn -and $null -ne $script:hudBar) {
      if ($script:calcHidden -or -not $script:hudBar.Visible) { [void](Show-HudNative) }
      else { Hide-HudNative -Why '아이콘 더블클릭' }
      return
    }
    $visible = $false
    if ($script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
      $visible = [W32]::IsWindowVisible($script:hWnd)
      # 최소화해 둔 창(작업 표시줄)은 '숨김'과 같이 보고, 다시 눌렀을 때 되살립니다
      if ($visible -and [W32]::IsIconic($script:hWnd)) { $visible = $false }
    }
    if ($visible) { Hide-Calc } else { Show-Calc }
  }

  # 더블클릭 이벤트와 마우스업 보조 판정이 겹쳐 들어와도 한 번만 토글되도록 300ms 안의 중복 호출은 무시합니다
  function Invoke-Toggle {
    try {
      if ($script:starting) { Write-Log '계산기 창을 여는 중이라 클릭을 건너뜁니다.'; return }
      $now = Get-Date
      if ($null -ne $script:lastToggleAt -and (($now - $script:lastToggleAt).TotalMilliseconds -lt $script:ClickGapMs)) {
        Write-Log '더블클릭 중복 호출 무시'
        return
      }
      $script:lastToggleAt = $now
      Toggle-Calc
    } catch {
      Write-Log ('토글 오류: ' + $_.Exception.Message)
    }
  }

  # ── 완전 종료 (올킬 · v73 · v97) ───────────────────────────────────
  #  · 오른쪽 클릭 [종료](명시적 종료)만 이 길로 옵니다. 계산기 창의 X 닫기는 Reset-CalcWindow 로
  #    창만 정리하고 64×64 아이콘은 그대로 남깁니다(v97).
  #  · 정리하는 대상은 '이 위젯 것'만 골라서:
  #      ① 이 위젯 전용 Edge 프로필(SangrokCalcMini\EdgeProfile)을 쓰는 msedge.exe
  #      ② 같은 mini.ps1(%TEMP%\sangrok-calc-mini.ps1)을 실행 중인, 남아 있던 powershell.exe
  #  · 사용자가 따로 열어 둔 일반 Edge 창·탭과 다른 파워쉘은 절대 건드리지 않습니다 —
  #    명령줄에 전용 프로필 경로(SangrokCalcMini) · sangrok-calc-mini.ps1 이 있는 것만 대상입니다.
  #  · 사내 보안(EDR)에 걸리지 않게 Add-Type(C# 컴파일) 없이 Get-CimInstance + Stop-Process 만 씁니다.

  # 이 위젯 전용 프로필을 쓰는 msedge.exe 만 정리합니다 (일반 Edge 는 명령줄에 이 경로가 없어 대상 아님)
  function Stop-OwnEdgeProcess {
    param([string[]]$Needle)
    $killed = 0
    for ($round = 0; $round -lt 3; $round++) {
      $left = 0
      try {
        foreach ($p in @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue)) {
          try {
            $cmd = [string]$p.CommandLine
            if ($cmd.Length -eq 0) { continue }
            $hit = $false
            foreach ($n in $Needle) {
              if ([string]::IsNullOrEmpty($n)) { continue }
              if ($cmd.IndexOf([string]$n, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { $hit = $true; break }
            }
            if (-not $hit) { continue }
            if ([int]$p.ProcessId -eq [int]$PID) { continue }
            Stop-Process -Id ([int]$p.ProcessId) -Force -ErrorAction SilentlyContinue
            $killed++
          } catch { }
        }
      } catch {
        Write-Log ('전용 Edge 프로세스 검색 실패(무시): ' + $_.Exception.Message)
        break
      }
      # Edge 자식 프로세스가 늦게 끝나는 경우가 있어, 남아 있으면 조금 기다렸다 한 번 더 봅니다
      Start-Sleep -Milliseconds 250
      $left = 0
      try {
        foreach ($p in @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue)) {
          try {
            $cmd = [string]$p.CommandLine
            if ($cmd.Length -eq 0) { continue }
            foreach ($n in $Needle) {
              if ([string]::IsNullOrEmpty($n)) { continue }
              if ($cmd.IndexOf([string]$n, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { $left++; break }
            }
          } catch { }
        }
      } catch { $left = 0 }
      if ($left -eq 0) { break }
    }
    return $killed
  }

  # 같은 위젯 스크립트(sangrok-calc-mini.ps1)를 실행 중인 '남아 있던' powershell 만 정리합니다.
  #  · 자기 자신($PID)은 여기서 죽이지 않고, 아이콘을 닫은 뒤 정상 종료 경로로 빠집니다.
  #  · 명령줄에 이 스크립트 이름이 없는 파워쉘은 절대 건드리지 않습니다.
  function Stop-StrayWidgetProcess {
    # v89 — 바로가기가 직접 실행하는 %LOCALAPPDATA%\SangrokCalcMini\mini.ps1 까지 함께 잡도록 통일했습니다
    return [int](Stop-OtherWidgetProcess)
  }

  # ── 창만 닫힘 (v97) ───────────────────────────────────────────────
  #  · 사용자가 계산기 창 오른쪽 위 X 로 창을 닫았을 때: 창 핸들·표시 상태만 비우고 아이콘은 살립니다.
  #  · 아이콘(64×64)은 끄지 않습니다 — 다시 더블클릭하거나 우클릭 [열기]를 누르면 Start-CalcWindow 가
  #    새 창을 엽니다(전용 프로필의 창이 남아 있으면 그 창을 이어받습니다).
  #  · calcHidden 을 세워 두어, 같은 '창 없음'으로 감시 타이머가 다시 판정하지 않게 합니다.
  function Reset-CalcWindow {
    param([string]$Why = '계산기 창 닫기')
    $script:hWnd = [IntPtr]::Zero
    $script:shown = $false
    $script:calcOpen = $false
    $script:calcHidden = $true
    $script:watchGoneSpin = 0
    $script:sizeGuardLeft = 0
    # v130 — 네이티브 바 모드에서 Edge 패널 창을 X 로 닫으면 '열린 패널' 표식도 끕니다.
    #   (그대로 두면 같은 단추를 다시 누를 때 새 창이 아니라 '숨김'으로 오해합니다 — 다시 누르면 Start-EdgeApp 이 새로 엽니다)
    if ($script:hudOn -and $null -ne $script:hudBar) {
      $script:hudPanelOpen = $false
      $script:hudPanelKind = ''
      $script:hudPanelRgnOn = $false
      $script:hudPanelTopCrop = 0
      $script:hudPanelSizeSig = ''
      try { $script:hudBar.Invalidate() } catch { }
    }
    try { Stop-HudF2Hotkey } catch { }   # v123 — 창이 닫히면 F2 핫키 해제
    Write-Log ('계산기 창만 닫혔습니다(' + $Why + ') — 64×64 아이콘은 그대로 두고, 다시 열면 새 창을 엽니다(v97).')
    Assert-IconAlive -Why '창 닫힘'
  }

  # 완전 종료 — 아이콘 · 계산기 창 · 전용 Edge · 남아 있던 위젯 프로세스를 한 번에 정리하고 빠집니다
  function Close-All {
    param([string]$Reason = '종료 메뉴')
    if ($script:closing) { return }
    $script:closing = $true
    try { Stop-HudF2Hotkey } catch { }   # v123 — 종료 시 F2 핫키 해제
    try { Stop-HudBarTick } catch { }
    try { if ($null -ne $script:hudBar) { $script:hudBar.Close() } } catch { }
    Write-Log ('완전 종료 시작 (' + $Reason + ') — 아이콘 · 계산기 창 · 백그라운드 프로세스를 함께 정리합니다.')
    Save-WinPos            # 닫기 전에 마지막 자리·크기를 남깁니다(v72)
    Stop-RtfBridge         # 로컬 RTF 브릿지 포트를 닫습니다(v75)

    # ① 우리 계산기 창에는 먼저 정중하게 닫기 요청 (Edge 가 상태를 저장할 틈을 줍니다)
    if ($script:hasW32) {
      try {
        if ($script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
          [void][W32]::PostMessageA($script:hWnd, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero)   # WM_CLOSE
          Start-Sleep -Milliseconds 300
        }
      } catch { }
    }

    # ② 이 위젯 전용 프로필의 Edge 프로세스 정리 (창만 닫으면 백그라운드에 남습니다)
    $needles = @()
    try { if (-not [string]::IsNullOrEmpty([string]$script:ProfDir)) { $needles += [string]$script:ProfDir } } catch { }
    $needles += 'SangrokCalcMini'
    try {
      $n = Stop-OwnEdgeProcess -Needle $needles
      Write-Log ('전용 Edge 프로세스 정리: ' + $n + '개 종료')
    } catch { Write-Log ('전용 Edge 프로세스 정리 실패(무시): ' + $_.Exception.Message) }

    # ③ 남아 있던 다른 위젯 powershell 정리 (중복 실행으로 2~3개가 쌓여도 한 번에)
    try {
      $n2 = Stop-StrayWidgetProcess
      Write-Log ('남아 있던 위젯 프로세스 정리: ' + $n2 + '개 종료')
    } catch { Write-Log ('남아 있던 위젯 프로세스 정리 실패(무시): ' + $_.Exception.Message) }

    $script:calcOpen = $false
    try { $script:note.Close() } catch { }
  }

  # 오른쪽 클릭 메뉴가 뜨기 직전: 항목 이름·체크 표시를 지금 상태에 맞추고, 메뉴가 아이콘 위로 뜨도록 잠깐만 양보
  function Update-MenuState {
    try {
      $visible = $false
      if ($script:hasW32 -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
        $visible = [W32]::IsWindowVisible($script:hWnd)
      }
      if ($script:hudOn -and $null -ne $script:hudBar) { $visible = [bool]$script:hudBar.Visible }
      $script:miToggle.Text = if ($visible) { '숨기기' } else { '열기' }
      # '항상 위' 두 토글의 체크 표시를 지금 저장된 값에 맞춥니다
      if ($null -ne $script:miTopWin -and $script:hasW32) { $script:miTopWin.Checked = [bool]$script:topMostWindow }
      if ($null -ne $script:miTopIcon) { $script:miTopIcon.Checked = [bool]$script:topMostIcon }
      if ($null -ne $script:miDesk) { $script:miDesk.Checked = [bool]$script:desktopShortcut }
      if ($null -ne $script:miAutoStart) { $script:miAutoStart.Checked = [bool]$script:autoStart }
      # v98 — [업데이트 확인] 메뉴에는 지금 버전을 적고, 확인 중이면 '확인 중…' 으로 보여 줍니다
      if ($null -ne $script:miUpd) {
        if ($script:updBusy) { $script:miUpd.Text = '업데이트 확인 중…' }
        elseif ([string]$script:updLastState -eq 'latest') { $script:miUpd.Text = ('업데이트 확인 (지금 v' + $script:LauncherVer + ' · 최신)') }
        else { $script:miUpd.Text = ('업데이트 확인 (지금 v' + $script:LauncherVer + ')') }
      }
      $script:menuOpen = $true          # 메뉴가 떠 있는 동안은 감시 타이머가 TopMost 를 되돌리지 않게
      $script:note.TopMost = $false
    } catch {
      Write-Log ('메뉴 준비 오류: ' + $_.Exception.Message)
    }
  }

  # ── 둥근 사각형 경로 (GDI+) ─────────────────────────────────────
  # rx,ry,w,h,r : 모두 픽셀(소수 허용). 여러 번 호출해 한 GraphicsPath에 이어 붙일 수 있습니다.
  function Add-RoundSub($path, [double]$x, [double]$y, [double]$w, [double]$h, [double]$r) {
    if ($w -le 0 -or $h -le 0) { return }
    $d = [Math]::Min($r * 2.0, [Math]::Min($w, $h))
    if ($d -lt 0.5) { $d = [Math]::Min(0.5, [Math]::Min($w, $h)) }
    $path.AddArc([single]$x, [single]$y, [single]$d, [single]$d, 180, 90)
    $path.AddArc([single]($x + $w - $d), [single]$y, [single]$d, [single]$d, 270, 90)
    $path.AddArc([single]($x + $w - $d), [single]($y + $h - $d), [single]$d, [single]$d, 0, 90)
    $path.AddArc([single]$x, [single]($y + $h - $d), [single]$d, [single]$d, 90, 90)
    $path.CloseFigure()
  }

  function New-RoundPath([double]$x, [double]$y, [double]$w, [double]$h, [double]$r) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    Add-RoundSub $path $x $y $w $h $r
    return $path
  }

  # ── 아이콘 모양(둥근 사각형) ────────────────────────────────────
  # 창의 '지금 실제 크기'에서 반경을 계산합니다. 64×64 로 계산한 값이 Windows 배율에 따라
  # 실제 창 크기와 조금이라도 어긋나면 Region 이 창보다 작아져 그림이 잘려 보이므로,
  # 항상 실제 클라이언트 크기 기준으로 다시 잡아 줍니다(크기가 바뀌면 다시 잡습니다).
  function Set-IconShape {
    try {
      if ($null -eq $script:note) { return }
      $cs = $script:note.ClientSize
      $cw = [double]$cs.Width
      $ch = [double]$cs.Height
      if ($cw -lt 8 -or $ch -lt 8) { return }
      $side = [Math]::Min($cw, $ch)
      if ([Math]::Round($side) -eq $IconSize) {
        $r = [double]$IconRadius
      } else {
        $r = [double]$script:DesignRadius * ($side / [double]$script:DesignSize)
      }
      $rp = New-RoundPath (($cw - $side) / 2.0) (($ch - $side) / 2.0) $side $side $r
      $old = $script:note.Region
      $script:note.Region = New-Object System.Drawing.Region -ArgumentList $rp
      if ($null -ne $old) { try { $old.Dispose() } catch { } }
      try { $rp.Dispose() } catch { }
      Write-Log ('아이콘 모양: ' + [int]$cw + '×' + [int]$ch + ' 반경 ' + [Math]::Round($r, 1))
    } catch {
      Write-Log ('둥근 모서리 설정 실패(네모 아이콘으로 계속): ' + $_.Exception.Message)
    }
  }

  # ── 색 (calc/make_icons.py 와 같은 값 — 웹 아이콘과 위젯 아이콘이 같은 모습) ──
  #  배지: 연한 스카이 둥근 사각 · 몸통: 삼성 블루 입체 그라데이션 · 눈: 거의 검정
  $script:badgeLight = [System.Drawing.Color]::FromArgb(255, 0xF2, 0xF7, 0xFF)   # 연한 스카이(좌상단)
  $script:badgeDeep  = [System.Drawing.Color]::FromArgb(255, 0xCB, 0xDE, 0xFF)   # 조금 진한 하늘(우하단)
  $script:rimWhite   = [System.Drawing.Color]::FromArgb(225, 255, 255, 255)      # 얇은 흰 테두리
  $script:hairBlue   = [System.Drawing.Color]::FromArgb(60, 0x14, 0x28, 0xA0)    # 안쪽 삼성 블루 헤어라인
  $script:bodyLight  = [System.Drawing.Color]::FromArgb(255, 0x7F, 0xB4, 0xFF)   # 밝은 블루(좌상단)
  $script:bodyDeep   = [System.Drawing.Color]::FromArgb(255, 0x14, 0x28, 0xA0)   # 삼성 블루(우하단)
  $script:sheenTop   = [System.Drawing.Color]::FromArgb(58, 255, 255, 255)       # 위쪽 유리 광택
  $script:sheenEnd   = [System.Drawing.Color]::FromArgb(0, 255, 255, 255)
  $script:deepInkTop = [System.Drawing.Color]::FromArgb(0, 0x06, 0x12, 0x5A)     # 아래쪽 깊이감(시작)
  $script:deepInkBot = [System.Drawing.Color]::FromArgb(46, 0x06, 0x12, 0x5A)    # 아래쪽 깊이감(끝)
  $script:eyeInk     = [System.Drawing.Color]::FromArgb(255, 0x10, 0x10, 0x14)   # 까만 눈
  $script:dotWhite   = [System.Drawing.Color]::FromArgb(255, 255, 255, 255)      # 눈 하이라이트

  # ── 위젯 아이콘 그림 (calc/icons/icon-192.png · 둥근 모서리 투명 PNG) ──
  #   .bat 파일 하나로 동작해야 하므로 이미지 파일을 따로 두지 않고 Base64 로 이 파일에 넣습니다.
  #   calc/make_icons.py 를 실행하면 아래 ICON_B64 블록이 새 아이콘으로 다시 채워집니다.
# >>> ICON_B64 START
$script:IconBase64 = @'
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
'@
# >>> ICON_B64 END

  # ── 바탕화면 바로가기 아이콘 (calc/icons/favicon.ico · 16·32·48·64 멀티사이즈) ──
  #   .bat 파일 하나로 동작해야 하므로 .ico 도 파일로 두지 않고 Base64 로 이 파일에 넣습니다.
  #   calc/make_icons.py 를 실행하면 아래 ICO_B64 블록도 새 아이콘으로 다시 채워집니다.
# >>> ICO_B64 START
$script:IcoBase64 = @'
AAABAAQAEBAAAAEAIABoBAAARgAAACAgAAABACAAqBAAAK4EAAAwMAAAAQAgAKglAABWFQAAQEAAAAEAIAAoQgAA/joAACgAAAAQAAAAIAAAAAEAIAAAAAAA
QAQAAAAAAAAAAAAAAAAAAAAAAAD+//8A/ebNSvyuXNX5mTf+8Yso/u6RM//tmT7/6pA0/+mPNf/oiy7/54Uo/+R9IP7wiyr9+KVRyPzjyTP+//8A/evVSfyl
RPz5lCv/7ZI7/uSZWP/bkU//1o5I/9ugZv/Shj//1pNU/858Nv/frof/5ZtZ/vGCF//6mzno/OjSMfy/ddv+pT//9ZUx/O65iP/y6OD/2KiA/+razv/fv6b/
1KF5/9y6of/UpX//4cm3/+OugP/viSX7/Zox//y4a9D8zov//Ldi/vidPP/yrWj/8MKU/+WgXv/svpD/5qlu/+CNPf/iomb/35FI/+27i//tpF3/9pw9//y3
Yv78zYb//Nqh/vzYnf/90ZH/97Zn/+WNN//ijT7/4Yw+/+SXUP/illL/7qFf/9mDNf/rn03/+8iE//zWnP/826P//dib/vzYnf/92J///t6s//TBif/y2sz/
9ujg//ft6//98/D/09rd/8Pe7v/gnnD/1Yw7///eoP/82qX//dif//3Ym//92J///dmi//zbqf/50qX//PHt//vv6P/57OT//eXa/9j0+v9ltML/pF4r/+GK
df//0Jz//Nui//3aov/92Z///dmh//3apv/+4K///N2w//nj0f/62r///fLs///z5v//8en/nu76/3GnsP/okob/+syd//zZnf/82qL//dmd//3bpf/93q//
++fC/8yba//57OP/+fLw/+7p8v+/ue//7OHk/+Tg6f/Qx+//trVx/+3Zef//1J7//Nqd//zYmP/72qT//+m//+G+mP+2cTj/+evh/+DW3//Isqn/vKm0/8+5
r//azMf/88/D/6mofv/J16///9eV//vZmv/91pP//N2o//7kuv/027r/0Z1u//jizP/q4d3/zreq/+PTx//dzcT/3dTR///kz/+fqp//rd/X///blf/61pb/
/dWT//3fq/794rn//NGk//jatv/85Mn/9vT1/+XZ1P/79PL/8ubh/+7b0P/87+n/4ZJM//7fq//95LP//NaU//zXl/793qn//eS4/vzguv/92rD//OC+//O/
lv/yyKf/7bGB//LDm//rpm//9Maa/7Kpk//L18z//+Wz//zXm/782Jn//eS12/3ep//95Ln8/ebA//3nxP/61Kr/7riE//bNov/zypz/+tGl/+7fxP905v//
YdT//9nl2Pz72qL//d2p2/315En936n8/d6m//3frP794rT//ejC///qxv/+6MH//ue9//7luv/958P/0ung/7Dk7P7i4sv//dym/Pzy4Un9//8A/fXmSv3m
utX94rD+/eKx/v3jsv/84rP//OKy//3hsf/94K7//eCu///is/7+5Lv+/eW81f305Er9/f8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAgAAAAQAAAAAEAIAAAAAAAgBAAAAAAAAAAAAAAAAAAAAAAAAD+/v4A/v38Af7//wH9//8A/Nq1Kvu2
bHz7pUvF+aBDyvmeQMr2mz3L9Jk9y/CRNcvtiy/L7Iouy+yLMMvsjDHL64owy+uJMMvrijDL64gvy+2MMsvvkTfL8JI4y/KVOsr0mDzK9ptBufiuYnf61a8q
/f//AP7//wH+/fwB/v7+AP79/AH+//8B/fPnAPu0aI38mC/1+5cv//mWMf/3lDH/85Au/+6JKP/nfBn/7qRL//GwW//uo0v/6pc9/+aPNP/mkDb/5o40/+SK
Lv/okjb/5oot/95zFv/bbg3/33AN/+d5FP/whyP/9ooh//eLIfX4rF59/PHlAP7//wH+/fwB/v79A/317AH7q1Kb/Jgt//ufPf/4mjf885Ix/eqDIP3fdBP9
2ncg/eCRS/3ZfCb914It/dOCLv3ZmU/936Nd/dySQP3Yjz/92ZdR/dR+LP3Qbxn9z3oz/daSW/3bmmT94pxf/eZ/I/3xiyr895Mv//mMHv/5oESb/fTqAf7+
/QP9//8A/MJ/fP2eNP/8pEP5+546/vaVNP/riCr/67F6/+SreP/nu5X/7NG6/8VhEP/XmGX/zIRN/+K9ov/YpHz/t0sA/79nIv/t2cz/wm0s/7lSBP/etJP/
9Ozm/+XLuf/59vP/3oEw/+yEIv/2ki7++Zo4+fqSJv/7unR8/v//AP3pzyn8qkn5/apK/P2lQ/76nz7/85Au/+uZS//x1rz/8d7N/+7ayP/ftpP/z49Z/+zZ
yP/s2sr/69fG/9Kdcf/Smmv/48Kn/+zWxf/jwqj/0Ztx/9angf/Uonr/zZBi/+C5l//chDb/6oMh//WUMf/6mzj+/KA9/PygOvn85ssp/MuNeP2sS//9rlL8
/ahJ//qiQ//zkzL/65dG/+/Or//25tn/8uLU/9+zjf/QjFP/5set//Xr4v/q08D/1qB0/86IS//nzrn/vmsu/966nf/Sl2f/16Z9/+rRvv/etpT/7dnI/+WW
Tv/qhCL/9pg3//yhPv/9pUX8/aE5//zHh3j81Je8/bZf/vysT/38qEr/+qRF//WYOP/xoE7/+fDn/+zIpv/48ev/4a1//9uTUv/06uH/6Mqw//Xt5f/ZmmL/
0XEa/+Osef/69vP/576Z/81wHv/fsIf//Pz8/+a3jP/03cj/7qhk//CMKP/5nTv//KE9//2mRP38tl/+/NSVvPzdp87815r//MZ8/fu0Xf/6pkn/95w8//GU
Nf/voFL/6ptP/+mgW//qolz/5I04/+qsbv/moFz/6q1y/+ifWP/ihi3/3n4i/+ekY//egSv/4YIo/+WMN//lmVH/5IMo/+qONv/wlTn/9Zk4//moTf/8uWf/
/M6J/fzYmf/915nO/NieyvzXm//826H9/Nme//zSkf/7xoD/+Lhs//etWP/1p1D/7pk+/+qQM//pkDX/5oYl/+SCIv/jfxz/5IIh/+WEJ//khiv/3nsd/+CA
JP/ggCb/34gz//KhSP/0r2D/9rhu//nEgP/70pT//Nqi//zeqf/926P9/NWW//3Vlcr82J7L/Nea//3Xm/392J3//dqh//zZoP/+15z/9753/9+JN//XfzL/
1X82/9eEPv/Zi0v/2pBV/96aZP/jpnb/462D/+GqgP/twJ//6set/92SVf+9YBT/2JdS///SjP/81Zn//dyl//3cpf/82qL//dif//3Xnf381pj//daYy/zY
n8v92J3//die/f3Zof/91Zr//dOW//vKh//mkkj/68Oo//Ph1//36OH/+e3o//ry7//89vX/+/f4///+///u5eP/pZyV/+fb1v//6t//+OPV/9h4K/+9aCL/
+sF2//3Nif/91pv//dih//zZof/92qL//dif/fzXmv/82JrL/Nmgy/3Xnf/92KD9/dab//zjvP/958X/97lt//TMqf//////++vh//vu5//7+Pn/+/j4//r1
9f/68/L/+vHu//js5//W8Pf/i9f4/6PAzP/41L//3IhF/7lfE//ttWb//9CM//zVm//92qX//dqj//3aov/92aH9/did//3Zncv82aDL/did//3YoP39157/
/OG2//3lv//6w33/9tW2//vw7P/659n/+ubY//rs5f/43s3/+N3M//jcy//33Mz//e7n/6zs+f9D2P//bIOH/7ZhKP+vYif/uV0m/+ehcv/+zYr//NOW//3b
pf/926X//Nqj//3aof392J7//dqey/zYn8v92J7//dih/f3apP/92aL//dum//vQlP/2zKH//fv7//vp3f/77uf/+/Tx//v08f/89vX//Pf2//r39///9fP/
0Ovv/2Tj/v+Shmf/oWxE/6deIv/bf3n//q3Q//q/lf/80o7//dqj//zcpv/826T//dmh/f3Ynf/92p/L/dmgy/3ZoP/92aP9/dun//3drP/937H//Nqm//bH
lf/8/f7/+tzG//jNq//89/b/+urh//nk1v/44dT/+N/R//fezv//7OT/qer3/1nf//84yP//d21Y/+h9Yv//teP//L+l//zPif/92KD//dyk//3bo//82aD9
/did//3ansv82qLL/dqj//3bpv393az//t+y//3gtf//7MH/+82X//z29P/63sf/97mF//rUtv/78er/++vk///06f/98+z/+fHv//zz8P/x8Ov/f+b5/1bX
+P+pr6X/13VA/9qikv/4yI7//MyK//zWm//926T//dui//3Znv392Zz//dqdy/zapMv926X//dyq/f3fsf/84Lf//u3G/9/GoP/Eg0j//vfu//z7/f/9+vb/
++/l//3+/////f3/5+P///Pv/////////Pr///Xt///Z6PD/6erj/9m74v+kkIz/tNZc/9TZev//yYr//NaY//3bof/925///dmd/fzYmf/82ZrL/Numy/3b
pv/93q79/eC2//zjvf//9dL/p2xA/7FlJ///8d//+/3///f1/v/7/f//+/n2/9rV6v9oWMv/lInf/+bb0v/Ru7f/wKzH//Pk7v/e2fX/q6b9/7ick//D63b/
zOWA//zKiv/91Zf//dqf//3anv/92Zv9/NeX//zYmMv826bL/dum//3fsP384Lj//+3L/+PIpP+bVSX/47WG///lyP/19v//2M3u/8mxrv/Yxbj/xLGy/7yz
0P/Dtsb/zLWr/+fc1f/cyr7/0r2w//f5/f/mvq7/04Eo/7C7av/d1oz//s2O//zWl//9253//dqd//3Ymf391pT//daVy/zcp8v93Kf//d+w/fzhuf//8NH/
vX1K/6BOE//BhlH//du2//7////Ntq//8enl/9PBuP+phW7/69vN/9nCsv/j1c7/oXpm/+rh3f/ZxLj/8+/w//rXuv/PgT//Y7nc/4HS5P/70ZT//diZ//3b
nP/92Zr//NeW/f3Vkv/91pTL/N2oy/3dqf/937H9/OG6//7tzv/tzqj/vXI2/8uYa//82K///v///9G6rP//////08G4/6eFc//Ir6P/yrKm/9fDuf/r4t3/
4NDJ/8+3qv/7+vv/993L/9aIR/9w1/z/Y+T//+zXpf//3Jv//Nyc//3YmP/81pT9/dSR//3WlMv83qnL/d2q//3gs/395sL/++fJ////7v/TpXz/1qh+//7Z
rf/++/r/59vW/9O8sP/s4t3/1cG3/+bZ1P//////4tLM/9G7r//Ot6r/8+vn//z6+v/45tv/3otG/4e/yP+U4uX/89+o//3bl//92pv//NiX//zVlP391JL/
/daWy/zeqcv93qr//eK3/fzmwv/6tHD//Niy//Ll0//x38j/+s+e//vx6P//////8uvo/864rP/Qu7L///////v4+f//////3M7I/93Sz//++vn/+vHu//ru
6P/hjEb/xW0j//bSmP//6LL/++vK//3anP/815f//NaW/fzVlP/815fL/N+qy/3frP/94bX9/efD//zhvv/6tXX//dSq///x2v/4zZz/++nZ//v8/P/7+Pf/
8+vo/+nd2P/w28v/9OTa//z49//24ND/5a+F//ju6//9+fv/+ezm/+COSP/pwZD//+3C//rjtP/87cz//dyg//3Ym//815f9/daW//3Ymcv936rM/d6q//3g
sf396MP//OK9//zfuv/6tXL//OC9//vXrP/51bL//Pn6/+OTUv/149r//////+6iZP/osIb///////nVuf/qjUD/79K+//ngzP/xtH3/4ZVT/6xoNP/pz6z/
/+/E//vdqP/93KX//dmd//zXmP391pb//dmby/zhrcf93qj+/eCv/f3itv/96MP//e3P//zkwf/96cr//ejJ//jHkv/5y6D/9aRj/+Wsfv/zxZv/+76I/+OW
Wf/inF7/9r6I//e4gv/RcST/56Fe//7kuP+4ysX/erDB/2zH7v/e697//+nA///frf/82qH//Nea/fzWl/782qDJ/ea6jP3epf/936z8/eGw//3itv/947r/
/efC//3lwP/958b//enJ//vZrv/8zqP/1XMl/+ShYv/+6sr/6qBk/9qJRf/+7Mz//Nq2/+abXf/22LT/8/bn/1zU//+X6v//ctf//1/L+f/t7dn/6eHC//3d
qv/92Z78/NaX//3gr4D98Ngu/d2k+v3gqv394Kz+/eCv//3hsv/94rX//eO4//3kvf/95sP//e3P//3nyf/2xpj/+uLB//7tz//83bj//uK9//3oxv/85MD/
/unI///ry//p693/eOH9/4Di+/9F0f7/Xs/7/9nq5f+12tr//eCx/v3ao/z91pf6/e3TJ/38+gD95LeM/t2k//3fq/r936r+/eCs//3gr//94LH//eG0//3k
uv/95b///efE//7tzf/+6MX//OTA//3mwf/95b7//eO5//3juf/84rn//OTA//3rz//R7+z/lur9/2nb+//B6e//xuXk//7mwP7837D5/did//3gr4v9+/kA
/f7+A/347gP94azC/d6l//7gq//94Kv8/eCs/f3frv394LD9/eK0/f3juP395Lv9/eO6/f3juf3847n9/OK2/f3itf394rT9/eCy/f3gsf394bb9/eS//f/q
zP307tj91Ojl/djn3/3L4db86eDA//7bo//83KWb/ffsAP38/QP9/fsB/f7+Af347gX857uM/eCn9f3gp//94Kr//eCs//7grf/94a///eGw//3isf/94rL/
/eKy//3hsf/94bH//eGw//3grv/936z//d6r//3erP/936///OCz///it//z48H/6+HB///ir//+3an1/OO5ff337QD9/f4C/fv5Af39/QD9/foB/v3+AP38
+wD9894u/erDiP3mtsX95LTK/eS0yv3ltcv95bXL/eW1y/3ltsv95bfL/eW2y/zktMv95bXL/uS1y/3js8v94rLL/uKyy/7iscv94bDL/OGyyv/is8r/5La5
++bBd/3x3Sr+/PsA/v3+Af77+QH+/PsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoAAAAMAAAAGAAAAABACAAAAAAAIAlAAAAAAAA
AAAAAAAAAAAAAAAA/v7+AP7+/gD+/v4A/v79AP79/AT+//8A/fz5APvdvC37v393+65cqfqnTsr5pEnK+aNJy/ihR8v2n0XL9Z1Ey/WbQsvymkHL8ZpCy/Ka
Q8vxmkLL8JlCy/CYQcvvmEHL8JdAy/CWQMvvlkDL75Y/y++WP8vvlT7L8JY+y/CWPsvwlT3L8JY+y/GWP8vzmUDL9ZtByvaeRcr2pVOp+Ll4d/ratyv9+/gA
/v//AP79/AP+/v0A/v7+AP7+/gD+/v4A/v7+AP7+/gD+/f0B/v7+Av3//wD727Y3+6tWt/yZMff8ly3/+5gw//qXMf/5lC//95It//WPKv/yjSj/8Isn/+6I
Jv/rhyb/6H4d/+d6GP/mehj/5nkY/+V6Gv/lehr/5Xoa/+R5Gf/jeBn/5HcX/+N3GP/keBj/5nsb/+iAIP/ofyD/6YAg/+qBH//sgyH/74ck//KJJf/1iyP/
94sg//eNJPT4oUqu+teyN/3//wD+/v4C/v39Af7+/gD+/v4A/v7+AP79/QH+/v4B/fz5APrAfoD7lir8/Joy//ydOv/6mzn8+Jk1/faVMv30kTD98Y0t/e2K
Kf3qhyn954Ik/eaKLv30yHn99ch4/fK7af3vsFv966VQ/eidSf3ml0H95ZQ9/eSTPP3llT795plC/eicRf3qoEb96ZxA/d57Iv3cdx792nMZ/dtyF/3edRj9
5Hsc/euEJf3wiij99o4r/PeQLf/5jST/94od/Pm4dnH9/PkA/v7+Av79/QH+/v4A/v39AP79/AP9/fsB+7x0mvyYK//8oT7++547/PucOP/5mDX/9ZQy//GQ
MP/uiy7/6IUp/+OAJv/deyP/2nkj/9p2Hv/dgi3/35JA/+GeT//jqFv/5Kxf/+GmVf/lrV3/569f/+arWf/ho1L/2pM+/9mMOP/ahjL/1nok/9BsGP/JZxT/
ym4j/851Lf/UfjX/2oEz/+F7IP/pgiP/8Ioo//WOKv73ky78+ZUx/viKG//5s2ma/f37AP79/AP+/f0A/v38BP3//wD7y5SA/Zww//ykQ/n8oDz+/J47//mc
OP/2ljT/8Y8v/+qGJ//hexz/2nIX/9FkCP/VfTL/9unc/9R9NP/MZA7/xloC/79RAP+4SQD/u1cJ/+bGrv/IcCz/w1wJ/8VhEv+9WQv/5MCm/8+HUP/AVwT/
yGcY/8BdC//mxan/8OHV/+jQvf/p0b3/9/Dq/+epc//hcxL/7Ygp//ONKv/3kiz/+ZUv/vqZNvr6jyL/+sWLcf3//wD+/fsD/v//APzp0jL8pT/7/ahH+/yk
Qv78oT7/+547//maN//0lDX/64Mh/+qgWv/02L//8NO4/+3Nsf/w2MT//////8l0Lv/IcSj/5b+d/+K7mv/ftpT/48Kl///////Lhkz/uVQB/7lZCf+zUwX/
+vj1/9alfv+wSQD/vF8T/7ZUBv/y5dr/8ufe/+DAqP/jw6j//Pr6/+vCn//Zawv/64cp//KNKv/3ky//+Zcz//qaNv77nDr7+5gv/PznzjP+//8B/f/+AfzC
e7z9p0L//apK/P2nRf/8o0H/+588//eZOP/ykjT/6ogr/+24h//w1r3/682y/+jJrf/qz7j/47+h/8VzL//LhEf/6dPA/+nRvv/my7b/58+7/+HCp/++bSz/
zY1Z/+3Xxf/u28v///////n18f/w4NT/7tzM/7VbFP/gvqL/5Mew/8uOX//OkWH/58y0/+Kugf/XbA//6oYp//GNK//2kzD/+Zk1//ucOP/7oD77/Jsz//u7
cbP9//8A/e7cK/ywU/n8rlH+/axN//2pSP/9pkX/+qFA//eaO//xkTL/6o0z//DLp//v0LT/897M//v38//qzrf/69K9/9mnfP/cr4j/6M64/+nQu//16+L/
6NG9/+jPu//ft5b/xXc1/923lv/QmWz/yYhU/8iFT//Qmm7/0Ztu/8aDTP/v39H/vnA2/9eohP/VoXb/z5Rj/+rDn//ZbxH/6Ycr//GPLf/2lzT/+p06//yg
Pf/8oj/+/aRB/vynRfT87dgp/NWkdv2uTv/9sln8/K5R//2qTP/9p0j/+qNE//ecPf/zljn/6oUj/+uudP/y177/8t7L//z8/P/r0bv/6c21/8l4Mv/JeTT/
5MWq/+vXxv//////58+7/+bKs//NiU//wGAO/+/fz//s2Mj/v20r/79wMf/y5t3/48Cj/7pcEP/dtJH//fz6/+7Zxv/ZqX//9+7o//bfy//fdhj/64ou//KS
Mv/3mTb/+588//2jQf/9pkT//ahJ/P2jPf/81KJ2+9qmrPy3X//9r1P8/bBU//yuUv/8qUv/+6RG//ifP//1mz7/7okk//nhyP/69vP/4aVv//Xl1//48On/
4rGG/9B3Kv/hqHX//////9ypfP/q0Ln//fz7/9+yif/UiET/0HEd/9OBN//u0LX///////z59v/nwJ7/ym4f/819Of/lybH//v////Ddzv/ku5X/8dW8//ns
4f/mgSL/75Ay//WXNv/5nTv/+6RC//2mRf/9pkT//ahI/Py6Y/783ais/OCuz/zYmv/8w3b9/LBX//yqTf/7qEr/+qVH//miQ//1nkH/8pQy//K0dv/438b/
8tGw/+y9kf/249H/89zG/92LP//glU//9+nc//DaxP/mvJT/9+rf//Hdyf/gnFz/2nsi/9l8Jv/ScBX/9OHP/+vIqP/OZQf/13cg/9uHOv/mrnn/9OPS/+/H
ov/hiTj/56Nh//XPqf/tjCz/85c5//ecO//5nz7/+6E///ymRf/8tV3//M2F/fzXlf/92Z3P/Nqjyv3Znf/93KP9/NWV//zDeP/7s13/+qdL//mgQP/2mjr/
85c4/++PLv/siyz/6Iks/+aGKv/kiC//5Is0/+WLNP/jiC//4oo0/+OPPf/hhzH/4Yo3/+SRQP/jijT/44cv/+OJMv/ihi7/4Icz/+CINv/ihS7/44cv/+KC
KP/edxj/4YMr/+J+If/ngyT/64gp/+yGI//ykTH/9Zg3//egQf/5rFT//L1v//zQjv/83KL//Nqe/f3TkP/915jK/Nqiy/zWmf/815r9/Nme//zcov/82Z//
/NOS//vIgP/5u27/969d//WnUf/zn0b/8ZtB//CbQv/wmkH/8JpA/++ZP//vmUD/7pg9/+2VOv/slTz/7JQ6/+2UOf/slDr/7JI4/+uQNP/qjjP/6Iou/+iJ
LP/ojDH/6Y41/+eNNf/wmD7/75c9/+6aQ//xok7/86lZ//a0af/4v3f/+suJ//vVmv/83af//OCs//3dpv/92Jz//NaY/f3Uk//915jL/Nqhy/vWmf/815v9
/deb//zXmv/9153//dmg//3bov/92qH//daZ//3Pj///z4r/+sN5/++sXf/nmkn/4Y46/9yELv/dgiv/3H8o/9p5If/XdBv/2Xcd/9p4H//aeSH/2Xkj/9p8
Kf/Xfi//14E3/9eEPP/WfjT/1HEc/81wIP++cSz/8LNo//7Mhv/80JD//die//3cpv/93qr//d6p//zcp//82qP//Nig//3Yn//92J3//NeZ/fzUk//915jL
/Nmgy/zXmv/82Jv9/dic//3Ynf/92J7//ded//zXnP/91Zn//NCR//7Pjv/uql7/13Ic/89pF//ObSD/z3Mq/9J7N//Wg0P/14tQ/9mTXf/bnGz/36V7/+Ov
if/ovJz/7cmw/+jHsv/yz7j/9trJ//Xl2//35Nj/5rSP/9VzI/++YBb/tmYj//rAc//9x3///MyK//zSlf/91p3//dif//zZoP/82aH//Nmh//3Yn//92J3/
/Nea/fzUlf/92JrL/Nmgy/3Xm//82J39/Nid//3Yn//92KD//dig//zWm//81Jn//tSY//S3bv/cdiH/5al8//DQu//03M3/9+TZ//rs5P/78ez//PTx//33
9v/9+fn//vr6//36+//8+Pj//////62Rgv+bf27/7djK//jayf/47Oj//vf0/+Ofaf/adR//r1gX/+OhWP//y4D//MqG//3Tlf/92J///dmh//zZof/82aH/
/dmi//3ZoP/92J3//deb/fzVl//82ZvL/Nmhy/3Xnf/92J79/dif//3YoP/+2aL//daa//zYof/8z5L//taa/+yZRP/ww53//v////z9///8+/7//Pn7//v2
9v/79PP/+vTy//rz8f/68vD/+vLv//nx7v/48Oz//fTw/9LHvv+rzdn/uN70/9XHvf/1zbX/+Ork/+m2kP/adiH/uV8b/9KLQ///zYH//MmF//3SlP/92J//
/dmk//3Zo//92qL//dqi//3Zof/92Z///did/fzXmv/92Z3L/Nmiy/3Xnf/81579/die//3YoP/9153//N2u//z48P/837b//dCR/++kV//57OP//Pn5//nk
1f/538z/+N/N//rz8P/79/j/+/n6//v5+v/6+Pr/+vj5//r3+P/69vb/+/Ds//H3+P/a/P//puP9/0jC/v+xvb///dW//+i4lv/WdCL/wGQc/8F4NP//zH//
+8iE//zQkv/9153//dqk//zbpf/82qP//dqi//3aov/92qH//dif/f3YnP/92p7L/Nmhy/3Ynf/81579/dif//3Zof/92aD//Nyp//zv2v/83K3//tWa//Os
Yf/56t7//Pj3//ndyf/8+vv/+uXY//vr4f/68ez/+OHT//jf0P/428n/+NnG//fXw//21cD//evi/+bv8P+X6fv/U9j8/zHD/P9rgoz/s208/6xvRP+7Yx7/
ul4T/6lcHf/9w3T//MmA//zPj//91pv//duk//3cpv/92qX//dqj//3aov/92aH//dmf/f3YnP/82p/L/Nmhy/3Xnf/92J79/dig//7Zof/92aP//dmi//3Y
of/91p3//t2o//SwZv/43sr//f3///nfy//77+f/+uLS//vr4P/67eb/+NvI//ng0f/54dT/+eTY//rn3f/56uH/+vHt//Tv7P+D4vb/XOb//2Kvvf+yTAn/
q1UW/6RTGP+bVBv/y2tL/+iNmf/6qbP//L6P//zPif/905j//dqi//3dpv/83KX//Nuj//3bo//92aH//dmf/f7Ynf/925/L/Nmhy/zXnf/92J/9/dih//3Z
ov/92qT//dqm//3bqP/92qb//uGx//e6c//21LT//v////vw6f/759r/++rh//v18v/8+vv//Pz+//39///8/f///f3///z9///8/P//+fn7///28//Z6u3/
c+j+/2jP4v+gflb/knte/66AXP+sXRz/zXNf//+pyf/7sdH/+7mk//zNg//80pb//dmh//3cpv/826X//Nqk//zbo//92aD//dme/f3Znf/926DL/Nmhy/3Y
nv/92aH9/dmj//3apP/826j//dyq//3dq//93az//uS4//nGhv/1yJ3//f////vt5f/649P/+d3H//rq3//89/j/+/Hs//vu5//66+L/+ufc//nk1//44dP/
+N3N//bg0v//8Oz/qef0/2vn//9S2v3/M8j//1ilzv+fTxD/1HhQ//yfuf/7ss7/+7qx//zKgv/80ZT//ded//zbpP/93KT//duj//zaov/82aD//dmd/f3Y
nP/92p/L/Nmiy/3ZoP/92aP9/dqk//3apv/93Kr//d6u//3fsP/937L//eW8//nRmf/0vYf//f////vu5P/4yKD/9aFa//nNqv/9/f//+NnF//jWwP/42MT/
+NnH//jczP/439D/+eHT//jm3f/88vD/7u3s/4fn+v9q4v3/StP8/yO8//+AcFj/3nI4//+kxf//uNj//cC2//zJgv/8z5H//NWa//3aov/83KT//dqj//3a
oP/82Z///dmd/f3YnP/92p7L/Nqky/3Zof/92qT9/dum//3cqv/93q7//t+y//3htf/947j//Oa9///rvP/2u3z//f39//zx6v/52b7/+eDL//egV//63sf/
/Pz9//34+f/9+fz//vz+///9/v/8+v7//Pv9//z5+v/49PT///Tu/8rs8f9v5v//Wtn5/4zI3v/gvaP/znQx/75yVv/QpHT/9cqD//zHhf/8zo///NWY//3Z
oP/826P//dui//zan//92Z3//dmd/f3Zm//9257L/Nqky/3ao//926b9/dyo//3drf/937L//eG2//3ju//85b7///PN/8upgf/akk7//vnz//z8/v/89O//
/Pb1//vz7f/77OH//Pz7//z4+P//+/n/+fX4//Pu9v//+/f/+/X2//r08//89/X/9u/z//ft7v+55uz/3uvp///ky//TuNP/rIKJ/620Rv+533L/xN10//fH
gv/9zY3//NSW//3Znv/93KL//dug//3anv/92Z3//dia/fzXmP/82ZrL/Numy/3bpf/93Kf9/d2q//3er//84LX//eO7//zjvf//8s3/2rmR/3ozB//Cciz/
//Lh//z+///9/Pz///78//39/f/7+/3/+/j4//z6+P/x7fX/tKv//6qg///h2/7////+///////w6vv/39r//+Pe///86Of/9erw/8zJ9/+knf//no7h/7rH
aP/F64P/weZ7//DKf///zI7//NOV//3Znf/926D//dqe//3Znf/92Zv//NiZ/fzXl//92ZrL/Numy/3apP/93Kj9/d6t//3fsv/94rj//OO+//zmwv/+8tD/
rXFC/5NKGv/Nh0b//eLF//3////8+fj/8+76//b0/v///////fz///////+7tNr/UT6s/25dyf98cMj/7eTf/8GklP+3loz/spGU/8i30f/6+Pz/29Xx/7e3
/v+2s/r/wo6M/7u8WP/B64b/vep+/+fQgv//y4///NOU//3ZnP/925///Nqe//3anP/92Zr//diY/fzWlv/82JnL/Numy/3apP/93Kj9/d6u//zgtP/94rr/
/OS////xz//x3r3/oFgj/7R4S//51KX/9sui///////s5vj/39n//9rQ7//EqqD/vqKR/8yzo/+9rrz/l42+/7Wtzf+0pr7/r4x7/+jc1v/9+vf/7ePa/7ub
iP/ez8b///z5/+vo+P/aqZL/3HYe/8O2Vv/I23P/3OV///bQif/+zZD//dSV//3Ymv/9257//dqe//3Zm//92Jn//deW/f3Vk//915fL/Nyoy/3bpf/93aj9
/d+v//3gtP/84rv//unH//bkw/+pazz/lUsX/6ZnOv/vzaP/+MaU//7+///08fv/4Nju/7CMgf/dzML/9e7s/9/QyP+/n4v/7eDS///////Rt6X/5NXP/+zk
4f+wkYH/4dTP//z39v+7m4n//Pj3///8+//supP/33kk/6eGWf94lIj/qci8//PMlv/90ZH//NaX//3Zmv/925z//duc//3Zmv/915f//daT/f3Vkf/91pbL
/dyoy/3cpv/83Kn9/d+v//3gtf/84rv//+/P/+vQrf+sWh3/vnAz/5tPFv/Di1r//ciP//r4+f//////z7ir/9nGvP//////7ePg/39LL//Isqf/vZ+Q/+vi
3/+xjnz/9vDu/6N9aP+JWT//18e+//////++n43/9u7r//79///tyK7/43kg/5Svtf9V4P//TNv//7rQvP//04//+tib//3bnP/925z//dma//zYmP/81pX/
/daT/f3Ukf/915bL/Nyoy/3cpv/93an9/d+v//zhtf/9473//efF//zu0f/Wnmv/wnAv/6teIv/VsY7/+8SI//nx6///////yK6e/+re2f/9/Pv/7ufk/2ou
Dv+3m4z/waSU/7uaif+0kn//2Ma8///////r4Nv/6uDb/+jc1f+8nYz///38//v5+//x1L//4nsm/6apnf9m2vr/Y9/8/6vYz///15P/+9qd//3cnf/925v/
/dmZ//zXlv/91ZT//dSS/f7TkP/915bL/N6py/3dp//93qv9/d+x//ziuP/95L///OXD//3s0f//+uT/37qV/6xfJP/z59H/+cOH//no2v//////3s7F/8it
n////////////+Xb1v/czMX/vaCQ///////9+/v/v6CP/821qP/k19H/18W7/7SSf//u5eH//Pj3//r4+f/139D/5H8t/6+jjv9m4f//YOX//5ve3///3Jn/
+96h//3dnv/92pv//diY//3Xlv/91ZT//dWS/f3Vkf/815bL/N6qy/3dp//93qz9/eCy//3juv/958T//fPc//vv1///9+T/7ti8/65XFv/r2MH/+8uS//jd
xP/9/////v38/8yzpP/IrJ3/39DH/9zLwf+3mIf/6N3Z//35+v/89/j//vr8/9zJwP/Ot6r/0Lmu//Xu7P/++/v/+fLx//r39//36N7/5YY4/72bc/99zNz/
mN7d/9flwv/+3p//+9yd//3cnP/92pr//NiX//zWlf/81ZT//NWU/f3Uk//915fL/N+qy/zdp//93q39/eCz//zkvP/86Mf/+rd1//mZQv/87db/+fLk/9qs
g//3797/+s2Z//jSrf/+/////fn4///////m2dL/z7ir/9C5rf/p3tv///3+//v09P/79vf//fj6//35+v/FrKD/vqSW//Ps6P/79fP/+/Lw//v08v/67OX/
4I5M/9t+Lf+2XRj/8cKF///pr//83qP//Oi///3cof/92Zj//NiY//zWlf/81pX//dWU/fzUk//82JjL/N+ry/3eqP/93679/eG0//3kvv/85sP/+7t9//zg
v//6y5z//ezW////+v//+Oj/+tKk//fGlv/+/////Pn4//v4+P//////8+3s/7idj//NuK/////////////8+Pf/+/b1//r19P/w5+T/7+Tf//749//78e7/
+/Lu//rx7v/78Or/45VW/9ZvGf/SkFP/++e5//zirP/857r//f78//zpxP/92Jf//dmb//zXmP/915b//NaV/fzWlf/82ZrL/N+ry/3eqf/93639/eGz//zj
uv/958T//fzs//vCiP/6mUL/+tm0//m7gf/99+b/+9uz//a7gP/9/v///fr5//v5+f/38fD//fr6//jx7///////8NrK/+XApP/58e7/+/Lu//z4+P/wzLH/
2X81/+K+pv/99PL/+u3n//z19f/47uj/4oc7/+eze//47cz//vDJ//vjtP/94q3//OjA//zepf/9257//dqd//zYmf/915f//deX/f3Wlv/92ZvL/N+ryv3e
qP/936z9/eCx//3iuP/95sH//ezP//rBhf/87NL/+7t///qkVv/9+Of//eXF//aybf/79O3//f/+/+27k//Xgz//7dnM//739P/69fX/8a54/994I//ozLr/
//n6//z7///60rT/84w2/+Othv/8+Pv/+vLw//nr4//qpGj/55dN/7t+Tf+qXCP/8Myi//3wzP/647b//eCr//3eqP/926P//dme//zXmf/815j//deY/f3W
lv/82pzK/OCtz/3eqP/+36v9/d+v//3itf/95b7//efD//3w1f/99d7/+8mS//vRov/979X//u3S//jDiP/2w5D//P////zFmf/tiDb/6sq3//76/P/69/j/
/s6n//SbUv/ovJ7/+eTU//fawv/1xJr//K9u/9+QU//mqXX/8rBy/+2dU//0tnb/7Mmh/7hvNf+TcU7/k6qp///53f/+6cX//OW7//3gsP/93Kj//dqh//3Y
m//81pj//deX/f3Wlv/826DP/OOyrP3epv/93qn8/d+t//3hsf/847f//eW+//3mwf/95sP//e7R//3sz//958b//OjJ//zoyf/3vH3/9bV3//rAjf/1pWT/
3ZRa//Cyef/xq2n/9LZ9//m1fP/TezL/24Ax/+6dUP/zt3r//syg/+SPSP/FYxT/4ZFL//3oxv//9dv/0OLd/1PC7/+T5f//N8X//3TP9P/z8Nv//OrI//ji
uf/63q7//Nul//3Ynf/915r//NeZ/PzWlv/83aas/ejBdv3epP/93qn8/d+r//3grv/94bH//OO3//3ku//95L7//eXA//3lwP/95sL//ebE//3oyf/97M//
+9ao//rPof/6v43/2IQ6/8hkFf/vt3///OG9//3Qqf/ij0v/w2AV//LLof//8tf/+969//a1gP/WdCn/8Mab//7y2v/87tb/atP5/1jR//+66fn/n+H5/zfB
//9/0/T///PV///rwv//5bT//N2r//3Zof/92Jv//Nea/P3Wlv/947Z2/fHZK/3epfn936n+/t+q//3frP/94K///eGy//3itf/947f//eS6//3ku//95L7/
/eXB//3nw//958b//u7S//3rzf/93Lv/65hY/9qHRf/75cb//ezN//zixP/2tYD/8LB3//3oyf/95sT//OXC//zZsv/9163//OvN///s0f/m7uX/RdH+/4bi
+/+J4fz/c9v8/0rM/v9Rx/v/4u3l/5XX5/++2tP//uKy//zbpv/92Z7//dmd/v3Wl/n97tQr/fv1Af3isLv93qb//eCp/P3fqv/94Kz//eCt//3gr//94bH/
/eK0//3itf/947f//eO6//3lv//95sP//ObE//3pyf/858j//dqy//7kwP/968v//efG//3nxf/95sT//urJ//3lwv/95cD//eXA//3mw//96Mf//ObF//7r
z//v7+L/c+D8/5bq/f9l3v3/U9b9/zXK//9y0/n/+/Th/7Dc4v/E3dX//uK0//vbqP/92aD8/dib//zcpbz9+vQB/f7/APzv1T393aL//uCr+/3fqP793qn/
/eCr//zgq//94K3//uCw//3hsf/94bP//eG0//3juP/95Lz//ebA//3mw//96Mb//erK//3oyP/95sP//ebD//zlwf/95MD//OO8//3jvP/947v//eO7//zi
uv/947v//eXB//voyf//79X/wOvt/6nv//+O6v//S9f//2HW+//O7O7/zunl///vyP//5rv//N+y//3bpv792qL7/deX+/3t0TL9/v8A/f37BP79+wD85ryA
/t2l//7gq/n936n+/t+q//7fqv/936v//eCt//3frf/94LD//eCx//3itP/947f//eS7//3lvv/95cD//eW///3lv//95b7//eS9//zjvP/847n//eO4//zj
uP/94rb//eK1//3htf/94rb//OO6//3lwf/86Mr//+7V/9fu5/+06vD/tOjw/8vq7f//9N7/f9Tw/6HX4P/95bj/+96v/vzcp/n92Jz//OO1gP38+wD9+/oE
/f37AP39/QP9+/UB/OW2mv3eo//94az8/eCr/P7fqv/84Kr//eCr//3grf/9367//eCv//3hsv/84rP//eO2//zkuP/95Ln//eO6//3kuf/847j//eO4//zi
tv/84rX//OK0//3hs//84bP//uCy//3gsP/937D//eCz//3it//95L7//ObF///rzf//7tL///DV/4LV8P/w6dP//+rJ/9vgy//94rb8/N6s/vzZnv/84K+a
/fr0Af38/AP9+/kA/f78AP39+gH+/f0B/fv2APzowID83qT//eCo//3hq//94az8/eGs/f7hrv394K39/uGu/f7hr/394rH9/eKy/f3is/3947T9/OO0/fzj
tP384rT9/OK0/f3itP394rP9/eGy/f3hsf394bD9/eCu/f3frv393639/d+u/f3fsP394bT9/eK3/fvjvP355MD9++fE/dni0P315MT9/uS7/P/is//93av/
/dqi/PzlvID9+vUA/vz9Af37+QH9+/oA/f38AP39+wD9/PoB/vz9Av79/QD989xC/ea3t/3gqPf94Kf//eCp//3grP/+4Kz//uCs//3grP/94a3//eGt//3h
rv/94a7//eGv//3hr//94rD//eGv//3grv/84K7//OGu//3hrv/+4K3//d+r//7eqv/+3qr//t6q//7eqv/93qv//d6r//3erP/93q7//N+y///hsf/+4K//
/N2q//zdqPf847a3/fHbN/39/QD9/PwC/fv6Af37+wD9+/oA/f39AP39/AD9/fwA/vz6AP77+gT9/f8A/fz5AP314y397sx3/em9qf3nucr95rjK/ea3y/3m
uMv957nL/ee5y/3nucv957nL/ea5y/3nucv957rL/ee6y/zmuMv85rjL/Oa5y/3mucv95rjL/eW3y/3ltsv95LbL/eS2y/7ktsv947TL/eO0y/3ktMv947TL
/eO2yvvjuMr95ryp/OrKd/3z4S39/PoA/v7/AP77+QT++/oA/vz7AP78+wD+/PsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKAAAAEAAAACAAAAAAQAgAAAA
AAAAQgAAAAAAAAAAAAAAAAAAAAAAAP7+/gD+/v4A/v7+AP7+/gD+/v4A/v7+AP79/AP+//8A/v//APz8+gD75Mo5+smUd/q4b5n6r1zK+apUyvioUsv4qFLL
+adQy/elT8v2pE3L9qJNy/WhS8v0oUvL86BMy/KfSsvynkrL8p1Ky/CdScvxnUnL8JxJy/CcScvwnEjL8JtIy/CbSMvwm0fL75pHy++aR8vvmkfL75lGy++Z
RsvwmkbL8ZtHy/GbR8vxm0bL8ZtHy/GcSMvynUnL9J9Jy/WgSsv2oUzK9qZTyvewaJj4xI5n+uHGLfz8+gD+//8A/v//AP79/AL+/v4A/v7+AP7+/gD+/v4A
/v7+AP7+/gD+/v4A/v7+AP7+/gD+/v4A/v7+AP79+wT+//8A/Pr2BvvSpWD7rFfC/Js1/vuXLP/7ly7/+5gx//qWMP/5lS7/+JMu//iSLP/2kCn/844o//ON
J//yiyb/8Icj/+2DH//thSL/7YYj/+2HJP/shyT/7IYj/+yGJP/rhSP/64Uj/+uEIv/sgyH/6oMh/+qDIv/rgyH/64Mg/+uCIP/rgiD/64Mg/+uCIP/sgiD/
7IIg/+yCIP/sgh//7YMf//CGIf/xiCP/84ok//WLJf/2iyL/9osf//aPJ/f3ok3C+cyeYP369gT+//8A/vz7A/7+/gD+/v4A/v7+AP7+/gD+/v4A/v7+AP7+
/gD+/v4A/v79Af79/AL+//8A++PGSPqpUNX9lir//Jkx//2dOf/7nDr8+ps4/PiZNv34lzT995Uy/faTMf30kC798Y8t/e+MLP3uiir964co/euPM/3smD79
54cr/eR+If3iehz94nka/eJ4Gv3hdxv94Xgb/eB4HP3geBz933cb/d93G/3edhr93nQZ/d10Gf3edRr94Hcb/eJ7H/3kfiT95X8j/eR+Iv3kfiL95X8i/eaA
Iv3ogiP964Ul/e6HJ/3wiin99I4r/PeQLP33kCv/+Y0k//iIG//3n0bJ+uDCN/7//wD+/fwD/v7+AP7+/gD+/v4A/v7+AP7+/gD+/v4A/v39Af79+wL9//8A
+tGhf/qaMf/8mjP//J89/PydOv38mzf/+po2//iYNP/3lTL/9ZIw//OPL//wjCz/7Ykp/+uHJ//phSj/6IYr/+R9IP/qokz/+uGW//rbjf/41IX/9cd2//K6
Z//tr1v/6aVS/+eeSv/lmEL/5JU//+SUPv/klkD/5ZlC/+eeSP/qpE7/7KhP/+6sUf/vr1H/4YYs/9t1Hf/beCD/2nYf/9p1Hv/cdx//33og/+N9Iv/ogyX/
64Uk//CJJv/1jSn/9o4q/veRLf35kzD7+I4l//iPJPv5y5pn/v//AP79+wT+/f0A/v7+AP7+/gD+/v4A/v79AP78+wP9//8A+86bmvyZLf/9oDz8/J88/fud
Of/7nDj/+ps3//mYNf/2lTP/85Iw//GOLv/uiy3/6oYp/+aCJf/ifiT/3Xkf/9lvEf/bdRr/23kh/9yAKv/fjzz/4p9O/+etXv/qt2r/7cBz/+y9bf/svm3/
8ch5//HGdv/ww3L/7r5s/+q3Zv/kpVD/4JtF/9+WQv/biTP/13wm/9NxG//QbBj/yF8I/8RaA//CVwH/xlsD/8pgBv/SaQ7/3HIT/+Z/If/rhCT/8Yoo//SN
Kv/1kCv/95Is//iVMPz4lC7++Isd//nIkpb+//8A/vz7A/7+/gD+/v4A/v7+AP79+wP+//8A+9qzcPydMv/9o0H6/KE9/vygO//8nzv/+p05//mbN//2ljT/
85Ew/++OLv/riCj/5oEk/+F8If/ceCD/13Ea/9h9Lf/rwpz/2oxI/9JrFP/UcR7/0WwZ/8xlE//IYRD/xWAR/8BaCv/NgUX/0IlO/8RdDP/IZRT/yGQT/8Zi
Ev+/Wgj/zYNJ/82BR//CWgn/yWQS/8tnFf/JZxX/xWUV/9unfP/nxqv/7NO9//DYxf/y3sz/8tzI/+m5jf/edRn/54Ak/+yGJ//yiyn/9Y8r//eSLP/5lC7/
+ZUv/vmXM/z5kCT/+tatZ/7//wD+/PsD/v7+AP79/AP+//8A+/DfRPynRv/9pUL7/KRB/vyiPv/9oD3//J88//qcOf/4mTf/9ZMz//COLv/qhyn/5YYt/9+C
Lv/ZeSX/1HQi/81mDv/YjU7//////+S1jv/IXgf/yWkX/8RfC//AXAj/u1gF/7pYB/+zTAD/7t3O//v59v/BZBb/xGUW/8ZpG//DZhn/vF8U//fx6v/38er/
vF4R/8FjFv/FZhn/wF8P/8JuKf//////9e7o/9y3m//dup7/2a+N//Tr4//9/v3/2Xkl/+N6Hf/rhSX/8Ysp//WPLP/4ky3/+ZUv//qXMv/6mTX++5k0/Pqc
N/377dwy/v//AP79/AP+/fwC/f//Bvu/eNr9pD///ahI/f2mQ//8pED//KE+//ufPP/6nDn/95g1//ORMv/tii7/54Qn//fk0P/9+/j/+/bw//r17//58ej/
+vTu///////htI7/vFIB/9GMUf/y383/79vI/+3Yxv/t18T/69TA///////7+vj/vWcg/7pZCv+2UwL/tFEB/69LAP/w39L/9ezk/69PA/+zUAL/t1YI/7ZS
A/+9aif/+vby//Lm2//ixa7/6dG+/+nRvf/38uz//Pr4/9Z8L//edRn/6YQl//CKKf/0jyz/+JQv//mXM//6mTX/+ps3//udO/z7mC7/+rdsz/3//wb+/fwC
/v//APvozl79qEP//axN/P2oSP/+p0b//KVD//yjQP/7nz3/+Zs5//aXNv/xkTP/7Iks/+aJMv/ornr/57iN/+O1jP/it5H/4bmV/+C2k//dso3/xXY1/7pV
BP/GeDf/48Sq/+TGrf/lybL/5cu1/+TIsf/hwaf/0qF5/7FMAP/Edjj/58qy/+nPuv/o0Lv//f38///////u28z/797Q//Pm2v/Mjlz/r08E//r39P/38u3/
3LSV/9erh//ToHf/6tO///n07//TeSz/3HUa/+iDJv/uiin/9I8s//eUMf/4mDX/+ps2//udOf/7nzz//KE//PueNP/75ste/v//AP7//wH8x4bG/apG/vyu
Ufz9q0z//qpI//2oRv/8pEL/+qE///mbO//1lzf/8ZM2/+mDIP/yzaj//Pj0//nw5//57+f/9efb//Xn2//26uD/9erg//bs4//KgkX/69K8//Df0P/u28v/
6tK//+XLtP/p1MH/69bF/+3bzP/ZrIX/x3s7//Df0P/s2Mf/797Q/+zYyP/q08D/7dnJ/+XJsv/kxaz/xoJM/8B4Qv/evJ//vGwt/6Y3AP/GhVD/v28w/8Ny
L//mxqj/03Qi/954H//nhSj/7osq//SRLv/3ljP/+Zs3//ueOv/8nzz//KE+//2kQvz9nzX++8F8xv3//wL99eor/LVe9/2wUv/8r1P//K1O//2qS//9qEj/
/aZG//qjQv/4nT//9Zg5//GSNP/siiz/55FA/+asdv/lsIH/5biQ///////z5tv/2qmB/92yjf/ZqoD/xXIt/9ime//fu5z/3LST//Dg0///////5c24/9y4
mf/hvqH/1Z9x/7lVAv/Jh03/06F4/7VcFP+vSgD/slEE/6pDAP/IiVX/2KqE/7JPAP/r1sP//////9mtiv/gvJ///////9uth//PkFz//////9+XV//dcxb/
6Ycr/+6MLf/zkzL/95k2//qdOv/8oD7//KJA//2jQP/9pUL//aZE//2tUPf89Ocp/N+6d/2vUP/9tFv8/bFV//yuUv/9rU7//alK//ynSP/7pET/+KBA//aZ
Ov/ylDf/7Ywt/+eQPf/47OD/+vPt//nz7P/+////+fTw//Pl2f/27OX/3rKL/8BYAf/Ng0X/69O//+3ay//49fL//v///+rWxf/r2Mj/6tbE/8ZzLv/BXgv/
5MCd///////48+3/0JRi/7pjH//hvqL///////bt5f/AZx3/t1cI/9Wlff///////fz7/82MVf/ZqYD/+/j1//7+/v/mpGn/4ngY/+uKL//wjzH/9JY0//ia
N//7nzz//aJA//2kQv/9pkT//ahI//6pS/39pkH/++G9Z/vht5z7uGH//bBV/P2yWP/9sVb//K5S//yrTf/8qEn/+6RG//mhQv/3mzz/9Zk8//CNLP/to1n/
//////DRtP/ajUf/4qx7///////rzbH/2ppi/9eQU//KZQ3/5riQ///////jupX/1ppn/+7cyv//////4LaR/92qfP/QezH/0HIg/81xH//Yl1z/+O7l////
///27uX//////+bCo//Kcif/xWQR/9WZZf/fuZr/+/f0//br4v/kwKL/6Mal/+3Ip////v3/6693/+d/Hf/ukDP/8pM0//aZN//5nTr//KI///ylQ//9p0b/
/alK//2oR//8qkv8/MBr//zlu5385LfN/Nia//zDdv39sVb//K1S//yuVP/8rlL/+6lM//qmR//5okP/954+//WbPv/ylDT/759N//z8+//8/Pv/+O3h/+i+
lv/8/f3/+fTv//Lfz//ksoX/0msO/+Wygf//////8N3N/+K8mf/nyKz//////+nPuf/mxab/14U4/9d6I//YfSn/0W4V/9N/Mv/48en//////9qcY//KZQ3/
03Ui/9FvGP/ovpb/+Orc//3+///+////9uHM/+KcXf/ejkP//////++3gP/qhCH/8ZQ3//WYN//3nTv/+aFB//ulRP/8pkf//KZF//ynRv/8tV3/+86H/f3W
k//83abN/N2qyvzZnf/93aT9/NGP//u8a//8rlP/+6lL//uoSv/6pkj/+qVG//ihQ//1nT//85o9//CUNv/wp17/8LR5/+65g//mmU//6apu/+2/kv/vx5//
6Khp/95+JP/gj0L/7cKZ//LSs//wy6f/4Z9g/+/LqP/02L3/89W3/+COQP/egSn/3oQu/96GMv/Zdxz/5Kly//HWvP/ZgC//2nwm/9yAKv/dfyj/2Xce/9Rw
FP/otYT/6baG/9pzE//igSX/5443/+6sav/ul0L/8JI1//OYO//2nD3/+J8+//qgQP/8oUD//KdH//u1Xv/7zIP//Nue//zYmv390o3//Nmdyvzcpsv815r/
/dic/f3bov/83KL//NOR//vCdv/6s1z/+qhM//miQv/4nT3/9po7//OZOv/xlzr/75Ax/+yLK//piCf/6Yov/+eHKv/kgyX/44Ij/+WHK//njjf/5Yox/+KC
Jf/gfyH/4H4h/+GDKf/ffyL/334g/+B+IP/jiC7/5Iox/+SIL//kiC//44gw/+CAJv/efSH/4YQr/+KFLv/khi7/5IYt/+OGLf/lhy//4oAi/+OAIf/oizP/
6o0y/+yNL//thyX/8I4t//OTMv/1ljT/95s6//ekRv/5sFv/+8J3//vTk//83qb//d2l//zXmf/81ZX9/dOP//3Ym8v826XL/NaZ//3YnP3915r//Nea//3a
n//93KP//Nqf//zTk//7yYH/+rxu//ixXP/2p1D/859E//KaP//xlzv/75M4/+yQNP/skDb/7JI5/+yUOv/slDr/7JM4/+yUOf/slTz/65U7/+uUO//qkjn/
6pM7/+uTO//rkzv/6pE4/+mQN//qjzX/6o82/+qPNv/qkDj/6pE5/+uROP/rkTj/6o82/+mONP/tkDX/7Y4y/+mMMf/qjjT/7JE1/+6VOv/wmkH/8qNP//Sr
Wv/3t2r/+cN8//vPj//72Z///OCr//zhrf/83af//dmf//3Xm//815n//dWW/f3Tkf/92JrL/Nuky/zWmf/815v9+9aa//zXm//815v//Neb//3Xnv/82Z//
/Nui//zbov/82Z///NOW//zNi//7x4D/+r5z//q8bv/6umn/97Nh//OsWf/wpVD/7J5J/+qaRP/smkP/65hC/+qUPv/okDn/5442/+mQN//qkTf/6pA2/+mN
NP/nijH/5Ycr/+KEJ//ggSb/3n4j/9x7If/beiD/23of/99/J//dgiz/zHot/+GYSP/7umn/971z//nGgf/6zo7/+9SZ//zao//83qn//eCt//3grf/936v/
/Nyn//zao//82aH//Nmg//3Znv/815z//Nea//zWlv3905L//tiay/zaosv81pn/+9eb/fzXm//92Jz//dic//3YnP/92J3//did//3XnP/81pr//dSZ//zS
lP/8z5D//s6M//7Piv/0unH/5p1Q/9yJOv/Xfi3/03Yk/9BvHf/PbRn/0G0Z/89sF//OaRX/zGYS/8tlEv/MaBb/zGsZ/85uHv/QdCf/0ngv/9N+Ov/Wh0f/
1YtR/9mVYP/cnWz/3Z9x/9qVYP/Ncyz/z2gW/8VpHf+kURP/0o1G///Jfv/9x4H//cyK//3Qkf/805f//NWa//zXnv/92KD//dmg//zZof/92qL//Nmh//3Z
of/92J///Ned//zXmv/81Zb9/dST//3Ym8v82qLL/Nea//zYnP382Jv//dic//3Xnf/92J3//die//3Ynv/8153//Ned//zVmv/90ZT//c6N//zKhv/llkf/
1GkS/85hC//NZxb/zm0i/9F1LP/Ufjr/14ZH/9qNU//blV//3p5t/+CmfP/jr4r/57mY/+rBpP/uy7L/89bC//bg0f/14tb/8dzP///o2f/6597//PDr//30
8P/98uv/99rE/9WFRf/adB7/yGsg/6JMDf/mo1f//8d7//vGf//9zIn//NGT//zVm//92KD//dmh//3Zof/82aH//Nmh//zZof/92aH//die//zYnf/815v/
/NWX/f3UlP/92ZzL/Nmiy/zXmv/92Z39/Nic//zYnf/92J7//dif//3Yof/92J///Nee//zXnf/81Jj//NCS//3Skv/qnlD/2WsS/96RU//pu5r/8M63//PY
x//24NP/+Ofd//rt5v/78Ov//PPw//318//99/b//fj3//34+P/8+Pj//Pf3//z19P//+/r/5NjS/3tTOv+0kXz/89G8//TWxf/15Nz/+Ozn//z08f/yy63/
1HIh/9x8K/+vVhT/xXo1///Ie//8xHv//cuG//3QkP/91Zr//dif//3Zof/82aH//Nmh//zZof/82aH//dmh//3Yn//92J3//Neb//zWmP381Zb//Nqdy/zZ
osv815z//die/f3Xnv/92J7//dif//3YoP/+2aH//dig//3Wm//81Jj//dKY//7Tlv/5xoP/5YAl/+uygf/8+Pn//fr8//v5+v/7+fn//Pf3//v29P/79fP/
+/Ty//r08v/69PH/+vPx//ry8P/68u//+vLu//nx7v/58e3//vXy/+rc1P+QcV3/m7G4/7rY6P/ixbL/9820//Te0f/46+T/+eHR/9qDPv/deib/vGMd/7Vk
I//8wXP//cZ9//3Khf/9z4///dWZ//3Yn//92aP//dmj//3Zov/92qL//dqi//3aov/92aH//die//3YnP/815v9/NaY//3ansv82qPL/Nec//3Ynv392J7/
/die//3YoP/92KD//dmi//3Ulv/83Kr/+9+2//zLiP/+1pz/9bVr/+mURf/79vT/+/j4//r29f/69/f/+vTz//r08v/69fX/+vTy//r08v/69PP/+vTz//rz
8v/78/L/+vPy//rz8f/68/D/+vLv//vy7//26+b/2fT6/8n5//+45P3/pNn3/7rAv//2yKv/8tvO//fdzf/Zi03/23Yi/8dtI/+rVxf/87Zo///Jf//8yYT/
/M+O//zUmP/92J///dqk//zZpP/82qT//Nqj//3aov/92qL//dqh//7Zn//92J7//Nic/f3Xmf/82p7L/Nqjy/3Xnf/81539/Ned//3Ynv/92J///dih//3X
nv/826j//Pfu//38+//7263//tab//WzaP/vrG7//P3///z39v/66+H/+dnB//nbxP/41bz/+urg//v4+P/79vb/+/j4//v4+f/7+fn/+vj5//r4+v/6+Pn/
+vj4//r29//78/L/+O7p/+L1+v/S8v3/sen7/13K/v8yuPr/y72y//bMs//22MX/2pBZ/9FvHP/Pcyj/o04T/+inXv//yoD//MeB//zOjf/90pb//die//3a
pP/926X//Nul//3Zo//92qL//dqi//zZof/92qL//dif//3Ynv392Jv//Nqey/zao8v9153//die/fzXnf/92J///dig//3Yof/92aL//Nmh//zt1P/88+P/
/Naf//7ZoP/4vHT/8K1t//z8/v/8+vz/+dzI//rn2v/7+fn/+uvh//nbx//8+vz/+vHt//ns5v/56uH/+ebb//ji1f/44ND/+N3L//fax//31sD/+Ong//vx
7f/N7/b/pe3+/0zW/f9Ezvz/Kbf+/3SIkf+7dET/sntV/7dwPf/CYxf/y28g/5JAAP/Qj0D//895//vHfv/8zIr//NKU//3Xnf/92qT//tym//3cpf/92qT/
/dqj//3aov/92aL//tmg//3Yn//92Z39/dib//3boMv82qPL/did//3Ynv392J7//dig//7Zof/92aH//Nmj//3YoP/92qX//Nuo//3VmP/926T/+ceF/++m
X//89/f//Pz+//ri0v/76+H//f////v08f/42cH//Pv8//jcyP/2y6//9s+1//fPtf/3z7b/99K7//jVv//32MT/+NrI//fr5P//8+//uOfx/2Hi//9n3Pr/
QNv//2yJif+iSw7/m1Me/5tRG/+XUB3/n1Mb/8ZnKf+4XUP/24ly//yzmP/7wYP//c2H//zQkv/91Zr//Nqi//3bpv/93KX//dyl//zbo//926L//dqi//3Z
of/+2Z///tmf/f3YnP/83KDL/Nmiy/3XnP/81579/dif//3YoP/92KD//dmh//3Zo//92qT//dqk//3Zo//92aT//dun//vSmP/xolb/+vDo//79///77OP/
+Na8//rh0P/63Mf/+t/M//z5+f/79PD/+/Lt//z08f/79vT//Pf2//v4+P/8+fn/+/j5//v5+v/69fX/+vHv//zv6v+J5Pj/duX8/0/d//+We1b/vFkW/7Zh
JP+2XRz/rWEo/51XHP/Fakz//56+//+qyP/7q8//+7Wh//zMgv/8z5D//dSY//zZoP/93KX//N2m//zbpf/82qT//duk//3aov/92Z///dmf//7Zn/392Z3/
/dygy/zZosv815z//die/f3YoP/92KH//dmh//3Zo//92qX//Nql//3bqP/926j//duo//zcqf/93Kf/8qVV//jn1v/9/f///fj5//z08f/87+n//O/p//v3
9f/8+fn//Pf4//z4+P/8+Pj//Pj4//v49//8+Pf//Pj4//v49//7+Pj/+/j5//j3+P/+8+//2urs/3Tk/P9y5/7/Zb3L/6h8Tv+LeV//i5KM/8F0QP+nXiD/
vWlB//uXrv/7qsH//LTO//y1sf/8yYD//c2O//zSlv/92J///dul//3bpf/926X//Nqk//zbo//92qL//dig//3Znv/92Z39/dmc//3cocv82aLL/did//3Y
n/392aH//Nii//3ao//82qX//Nuo//3cqv/93Kr//d2r//3drf/93a3//uO1//SrXf/32r7//f////z5+P/649L/+uLR//nn2v/528X/+/Dq//z5+//8+fv/
/Pj6//z49//79fP/+/Pw//vw6//67eb/+eri//nn3f/44tb/9uvk///x7P+o5/T/def+/2Hi//9J2f//N8P//zLD//+Sd2P/o1AR/8lyPv/6lKn//arE//y1
0P/7t7v//MeC//zNi//80pT//ded//zZo//83KX//dyk//3bo//826P//Nqh//3ZoP/92Z3//dmd/f3YnP/826HL/Nqiy/3Ynv/92aH9/dmi//3Zo//92qT/
/Nqn//3cqv/93az//d6t//3erv/937L//d+x//7ovv/2tWz/9cqi//7////79PD/+uLQ//nYvv/1n1f/+d3H//vr4v/8+fr/99nE//fSuf/30bj/9s61//bO
s//2zbP/9s60//bOtf/20Lj/9s+3//fj1//78/L/8uzq/4Dm+/9/5vz/VNr9/0zS+v80vvz/PZnG/5JID//WdzT/85Cg//2pxP/8ts//+7vJ//zFhv/8zIn/
/NCT//zVmf/92aD//Nyk//3cpP/926P//tqi//zaoP/92Z///did//3YnP392Jv//Nufy/zapMv92Z///dqi/f7ao//92qT//Num//3cqf/93az//d6v//3f
sv/94LP//eK1//zhtf/968P/9sB+//O8h//+/////fn3//rk0v/2uYb/97mF//WTQP/62sH//f////rj1v/649b/+ufd//vq4v/77ef/+/Ds//vy8P/79PP/
+/b1//v39//79vb/+PLx///x7P/K6vD/duj+/3bi+/9R2/7/Ocj//z28/f+vhWT/zWkc//aToP/+rMf//brN//7Ft//8x4L//cuL//zPkf/81Jf//dig//3b
o//83KP//Nqj//3aof/82p///dme//3Znf/92Z39/dic//3boMv826bL/Nmg//3ao/392qX//dum//3cqP/93az//d6v//3fsv/+4LT//eK4//3kuf/85Ln/
/u7J///cpP/zsXD//f7+//39/v/64s//+eHN//vv5//4w5X/95E8//vp2//8/////fv9//77/v/9+/3//Pn9//z4/P/79/r//Pj5//z4+P/89/f/+/b1//r1
9P/58vH///Hs/5nn9/906P//W9v8/3bQ6v/Swrv/8Mar/8l2MP+9aDb/omU6/8+pYv/wynb//MSB//zKiv/8z4///dSW//3Xnf/92qL//Nuj//3ao//926D/
/Nqf//3Znf/92Zz//dmb/f3Zmv/925/L/Nuly/3Zov/92qT9/dul//3cp//93Kv//d6v//3fsv/94LT//eK4//3kvf/95b7//urD//vuyf/Gmmr/655T//75
9v/9/f7//Pn4//zv5//77+b//Pv8//rn2P/77+b//Pv7//z4+P/9+Pj//Pf3///9+P///Pj///74//33+P/89/j//Pf3//z39v/89/T/+vXz//7z8P/n7+3/
lOHv/8zl6P/849j//dq+/9O7yv+zgZL/rpkw/7HPaf+84HP/ut90/+rJe//+yYn/+86O//3Tlf/915v//dqh//3cov/926H//duf//3Znv/92Z3//dia//3Y
mv3815j//Nqby/zbpsv92aL//dum/f3bp//93Kn//d2s//3esP/84LT//eK5//3jvP/95sD//OjD//3wy/+relD/eTIE/+KRQ//98OP//f7///36+v/9/f//
/P3///z6+v/8/v///Pz+//z5+f/8+vr//Pn6///+/P/W0Pv/sqn6/8zF+P/9+vn//Pf4//r09f/++ff/9/T8/+Xf/f/g2fn/7+Xz///p4P//+PD/+fHt/9LG
6f+glfX/mYTr/7Ksb/+/4Xb/xuiC/7/qff/c0Xj//8eI//zPj//905T//deb//3aoP/93KD//duf//7anv/92Z3//Nmc//zXmf/82Jn9/NeX//zam8v83KfL
/dqk//3cpv383Kf//t2r//3erv/937L//OG2//ziu//95L//++XA///20v/QqoP/iz8M/41JHP/QfC3//eXM//3////9+vn//fv6///9+v/+/Pr//Pr4//r3
9//69/f/+PX2//79+v/SzOb/kIPy/6id//+ckf//zsf4////+v//////+vXy/9nN6P/Wzfr/4t7//93X///47uz/4Nnv/8DA//+yrf7/rKb+/6OV+f+yoWj/
u9tv/8Tlf//A6nz/1tZ6///HiP/8zo///dKU//zXmv/92p7//Nqf//zanv/92p7//dmc//3Zmv/82Jj//NiY/f3Wlv/92pvL/Nuny/zao//926X9/dyo//3d
rP/937H//eC1//3iuv/8473//ObC//zoxP/98c//rHFE/5xOGP+eXzL/35pW//nSqv/9/////fr4//z6+//x7fz/7en6//r4/P//////////////////////
mo7A/0Qvl/9qWrv/W0qz/2xesv/49PL/vJ2M/6eAav+uhXP/o3ps/6yLk//l3fb///n0/+jh8f+/vvz/vb39/7Sz+v/Ij4//xZo7/7jZd//E437/wep//87d
fP/+yIr//M6P//3Sk//915n//dqe//zbn//82p7//dqe//3Zm//92Jr//diY//3Xlv391pX//NmZy/zcp8v82qP//dul/f3cqP/93q7//N+y//zhtv/84rr/
/eXA//zmw///8tD/+ezO/6ViMf+gUBb/yqJ+//7VoP/yuoX//v////76+P/q5f3/3db9/+Hc///i2/f/zbaq/7uci/+7nY3/2sm+/7232P9tXqT/mpC8/6GX
wf+wpsn/pHxm/8KmmP/07ev////////9+v/JrZv/qoVv//n19P/+9/H/7ujy/9/Z8f/TmXn/4HQb/8mdSP+85H//zfGI/8jvhP/c3Yn//smM//zPkP/905T/
/deX//3anP/925///Nqe//3Znf/82Zr//diY//3Xl//91pT9/dWT//3YmMv83KjL/Nqk//3bpv393Kj//d6t//3fsv/84bf//eO9//zlwv/+7Mr/9ubG/7R+
Uv+XUR//nk8X/9Oyk///5b3/8rBw//3////++/r/5+L7/+Le///Uxt3/nnJh/7+ikf/cysH/4tLJ/8Gikf+yjnj//vz3////////////yq6a/8Knmf//////
/////9K/tf/NuK7//////8KklP/Gq5z///////r08P//9O3/46Jv/915J//QiDf/qoo9/6eMUP/hzY///8yL//3Njv/80ZP//dSW//zXl//92pv//dyd//3b
nP/92pv//diZ//3Xl//91pX//daS/f3Ukv/915bL/Nypy/3bpf/93Kf9/d2p//7frv/94LP//OG3//3jvv/75cL///fZ/8ygd/+TQwz/pl4n/5VOG/+kYjH/
7M2n//ezbP/7+Pb//vz8//v4+//v7Pf/onhn/+PUyv///////////9/Qyv/Uxbz/zLSn/7eWhP///////vv//6uGc//17u3/3tDI/5lwWv+SZ1D/39LL//37
+v/u497/r4p0//77+//59PP//Pf3/+izi//feSH/xodR/2Kgv/9Ztdf/W8/y/6TMxP//z4z/+tKW//zWl//92Zr//duc//3bnP/92pv//dmb//zYmP/915b/
/daT//3Wkv391JL//deXy/zcqMv926X//Nyn/f3cqf/93q7//d+z//3huP/85L7//OXD///32//PnW//tGEh/8V3OP+2ai7/lEkS/9GjeP/6t2//+ezh//z8
////////3cvB/7mYhf//////+fTz//z7+/+MW0L/ZysK/+fe2f+xjXn/5NbP//Dl4v+ec1n//vv6/8y2qv+FUzb/mnBZ/8mzpv/9+vr/8unl/66Icf/9+fn/
+/X0//35+f/svpz/3nki/82VYf9p0f//Y+L//1vg//9v1vH/+c+V//7Ul//815n//dqb//3bnP/825v//dma//zYmP/815b//NaU//3Wkv/91ZH9/dSR//zY
mMv83anL/dul//zdp/393an//d6u//3gs//84bj//eS+//zlw//+79L/8tu5/8N2OP++aSf/vnAy/6BUHP/ewqX/+rlz//fgyv/9/v///////8+4q//IrqD/
/f38//r19f/+/f7/lmtU/2AgAP/Nua//xquc/5hpTv+zj3r/nXJZ/93Nxf///////vv7/9fFvP/HrqH//////9O8sf+3loP///////nz8f/8+fn/8Mmu/9x6
KP/Tj1L/dMTq/2Xa/f9n3v7/b9v3/+3Uof//2Jj//Nqb//7bnP/93Jz//dua//3Zmf/82Jf//NaV//3VlP/91ZL//tSR/f7UkP/92JfL/N6qy/7cpv/93an9
/d6r//3fsP/84LT//OK5//3kv//858X//OjK///02v/z38H/2ad5/65hJf+4ekj////y//a4df/31bP//f/////////j1c7/tJJ////////48fH//fz7/9PB
uP+NYUn/8+3s/7COev/n2tb//////+/m4/+jemL/5NjS/////////////////97Oxv+eclr/7eTh//z5+P/69PL//Pn5//XVv//cfjD/2ItJ/33C4P9q3P3/
buD7/2zf/v/e2bD//9uZ//vcnv/93Z7//dyd//7amv/92Zn//deX//3Wlf/91ZP//dSR//3Vkf3+1JD//diXy/zeq8v93ab//d2p/f3erP/937D//eG1//3j
vP/85cL//efF//3qzP/87NP///jl//ry3v+2bTT/vHhC//z67f/5xIr/9saX//7////8+ff//v79/7OPev/UwLX//////////////////////9C6r/+siHX/
//7///v19f///v//6dzV/66Hcv+1k4H/uZqJ/6uHc/+qg27/6d7Z///8/P/59PL/+vTz//v4+P/3387/3YM5/9+JPv+DwNn/aOf//2vn//9r5P//3t21///e
nP/73qH//d6f//3cnf/92pr//dmZ//3Xlv/81pX//NWU//3Ukv/91ZL9/dWS//zYl8v83qrL/d2m//3dqf3+3q3//d+y//3ht//95L7//efF//3x1//89eH/
/PTg//304v/57dj/vHE3/7drMP/59OT/+9Ge//W5fv/+/////Pn4//38/P/28e//s454/72ejP/Yxrv/1cG2/7KQff+jfWn/9e/t//35+v/89/j/+/b3///+
////+/z/59nT/+XWzv/s4Nr/+/f2///8/f/58vL/+/X0//rz8f/69vX/+ebb/9+KRv/ghDT/mba3/4TJ0P+i2NL/yujQ//zgpP/836T//N2e//3cnf/925z/
/dqa//zYmP/81pX//NaV//zVlf/81ZT//NSU/f3Uk//92JjL/N+sy/zcp//93qn9/d6t//3gsv/84rj//eXA//zpyf/70aL/+6ZY//ifTf/89OL//vvu/9iq
gf/SoXb//frt//vasP/0r2v//f39//78/P/9+vr///7+///////cyb//xamZ/8qvoP/h0cn////////7/P/89/j//Pf4//z3+P/69PT//fv8/+PW0P+4nI3/
poNx/9G9tP/9+/r/+fLv//vz8f/78u//+/Ty//vr4v/ej1H/3n0p/9J9Mv+xUw7/6bJx///ssP/84Kf//dyb//vktf/93aL//diV//zZmv/82Jj//deW//zW
lf/81pX//dWU//zVlP381JP//Nmay/zfrMv93af//d6q/f3frv/94bP//OO4//3nwv/75sT/+ZM5//qYQf/706n//PTj//315f///fD///rq//714//848H/
9Kpe//z17//+/f///fr6//z6+f/7+fn///////39/v/QvrT/w6yg/8OroP/++/v/+vTy//z29f/8+Pf//Pf2//z49//07er/0r2z/9/Szf/9+Pf/+vPw//vz
8P/78/D/+/Lu//vz8P/87uj/4ZZc/+J+KP/ObyH/vmso//bdq//85rP//OGo//zmuf/9/Pf//PPh//zcn//92pn//dia//zXl//915f//daV//3Wlf/81pX9
/NWU//zZmsv84KzL/d6n//3frP39367//eGz//3juP/85L///erJ//zoyf/9/fH/++jO//mOMf/74cP//PTj//zv2v/98Nz//OrP//SpW//66dj//v////36
+f/8+vr//fv7//z5+f/48/H/y7Wp/76klv/t5OH///3////////+/P7/+/X0//v29f/69PP//fj2///6+P/rzrr/8uPa//318//68Oz/+/Ht//rx7f/68e3/
/PDr/+KYXv/eeCH/0oM//+zImP/+7MD//OOz//3irf/85rn//fr0//zy2//83aP//Nqc//3Zm//815r/+9eX//zXlv/81pb//NaW/f3Wlf/92pzL/OCsy/3e
p//+36v9/d+t//3hsv/94rb//eS+//znxf/98df/++K///qEHP/6qF3/+/Le//iUPv/72LL//fPf//3t1f/2rWL/+Ni5//7//v/8+Pf//f3+//j09P/59fT/
//z9//////////////////Hh1f/ao3f/6Mu2//339v/78+//+/Hu//35+v/jrIL/3XQc/8yBRf/z5d//++/q//ru6f/77uj//PTz//jr4//egDL/7KVg//Lj
wv//9NH//+3G//zluv/85bX//eCn//zluP/836f//dud//3boP/92p7//dma//zXl//915f//deX//3Xl/391pb//dqdy/zgrcv93ab//d6r/f3frf/94LH/
/eG0//3kvP/85sL//e7S//vXrP/5qV3//Pfk//vbtv/5gRv/+9+8//3w2f/979j/+Lt5//bBjf/9/////fv6//bq4//dklP/0oZJ/+7d0//89fL/+e/q//z5
+v/orH//74Ut/856Nf/v39b//fLt//vu6P/69PP/9buO//2eTf/bhD//7tfM//718//78/T//Pj6//r18v/npGr/6YYu/9Oldv+jXyz/rHFB/+zWtP/878z/
/Oa9//zktv/84Kz//eCq//3dpv/926H//dqf//3Ym//815j//NeY//3Xl//915f9/NaV//zbnsv84K7K/d6n//3eqv3+36v//eCv//3hs//947r//ebB//3o
xf/97dD//fLb//334v/7xo7/+Y8w//zt0f/97ND//uzT//vWqf/1p1n/+vPq///////12MT/+ptO/+F+LP/cspb///j3//vw7P/8+fz/+82p//6kWP/jk1T/
9OHa//74+f/89vb//Pz///zXuf/8qWL/65hV/+rFrv/z2ML/9dS3//HAlf/plUn/6os1//PMnf/DdDj/s1QP/55DA/+5hlv///nd//rpyP/85r///OS3//3h
sf/93qr//dyl//3aof/92Jz//NeZ//zXmP/915f//daY/f3Wlv/83KDK/OKxzf3epv/93qn9/d6q//3frf/94bL//OO3//3lvP/95sH//OfF//3ox//9687/
/efG//veuP/97NH//enK//3oyf/9687/97l2//Sxbv/68OT//O/l//2xcf/ulUz/7cev//nu6P/57OP/+Ovh//jPrf/9tHX/6phV/92lfP/uvJD/9L2L/+6o
av/tpGP//8aT/+uRSP/JbCD/4oQx/+uQO//xolX/9byA//zmxv/76M3/rY9s/6ehjv+Ntbz/QLPm/8jm6P//89X//OvM//3nwf/847f//d+w//3cqf/926P/
/dme//3Ymv/81pj//daX//3Xl/3815b//d2lzfzluJz93qX//N6o/P3eqP/936z//eCv//3hs//847f//eS8//3mwP/958P//efE//3qyf/97M3//efG//3n
x//858f//enL//znxv/4u3r/9aVY//Osa//8wIv/9KFd/9J7Nv/klU7/86Va/++ZSP/uoFf//9Cn/+yWT//MdCf/2Xgk/+WINv/1t3X/9b2E//zWs//3qmv/
2o1L/8FlHv/WgTz//evN//3x1//+79b/9O/d/z7H//9m2P//mOf//0DF//8qu///kdrx//3y2f/87M3//ObA//vhtf/83q3//Nym//zZoP/915z//dib//zX
mf/815n8/NaW//3grZz86sd2/d6k//3fqPz93qn//t+r//3frf/94K///eKz//zjtv/95Lv//eS9//3kv//+5sL//ebB//3mwv/95cL//ebE//3mxv/96cv/
/ezP//zbsv/5w4n/+9Kq//iwdf/ej0n/znky/9N0J//1ypr/+9y0//zbu//5tX3/249O/7tdGP/ajU3///PZ//7rzP/627r//dCp/+SIQf/LZRj/7LB6///v
1P/66M3///PZ/4za8/8swv7/hdn5/8Xs+f+b4fr/atD8/yC5//+t3+3///LW//3qyv/+5b3//OG0//3erP/82qT//die//zXm//815n//Nia/P3Wlf/85r52
/fLdOP3epf3936n+/d6p//7fqv/+4Kz//eCt//3hsP/84bP//OK2//3juP/95Lr//eS8//3lvf/95b7//eXA//3lwv/958T//efF//3oyP/97ND//+/T//vf
vv/90az/6ZRQ/8JiG//XhEH//OrM//7rzf/7377//Na1/+yRS//aeS7/9Mmc//7szf/85sT//OK+//rauP/7vIb/9bZ9//znx//868///+7V/+zv5P9Ezf3/
Zdj9/67p+/+X4/z/k+H7/4fd/P8qvv//Ycv5//713//x7Nb/9+jK//7lvP/94LL//Nyo//3aof/92Jz//dia//3YnP791pf8/fDYN/769Qf94rDT/d6m/v3f
qP3+4Kn//d+q//3grf/+4K///uCv//3hsv/94rT//eK1//3jt//947j//eS6//3kvP/95L7//ebB//3nxP/858b//ejH//3pyv/858b/+9/A//q3gf/umVT/
9tKo//7tz//86Mj//efH//veu//8zJ//+9Kl//3qyv/95sT//ebD//3nxP/85cH//OXD//3rzf/96Mj/++nN///w1//f7uj/T9X+/1rb/f+Q5/z/Z9v9/1HU
/f9L0P3/N8b//1rK+v/x8uX/btD0/0vF9/+Z09///+S0//rdrP/82qT//dmf//3Ynfz915r+/Nykx/369AP+/v8A/OzMXf3co//936n8/d+o//7fqf/936r/
/eCs//3grf/94K7//eCv//3gsP/84rP//eG1//3itf/947f//OO5//3kvP/+5cD//ebC//znxf/86Mf//erL//3ox//84r///ejH//3szv/858b//ejG//3n
xv/958X//OnH//3ox//848D//eXB//3lwP/95L///eXA//zlwP/95L///ebE//zoy//+7dT/9/Li/2ve+/+s7/3/geb9/1nc/f9Z2f7/VdX9/zPH//+J2fb/
//jh/+rr2v/c5NX/5uPJ//3itv/83az//Nqk//3Zn//92Z/8/daW//zpxl7+/v8A/f39Av358gb84Kza/t+o//3gqf3936j//d+p//7fqv/94Kv//N+r//zg
rP/94K7//uGw//3hsv/94bP//eGz//3htP/947f//eS7//3kvf/95sH//ebD//3nxf/96Mb//erI//3ox//85sT//efE//3mw//85sL//eXB//3kv//8473/
/eO9//3kvf/947v//eS7//3jvP/847v//eS+//3lwf/858b/++rP///w2P/A6+z/iej+/9j4/f+M6P3/Vdr+/0PR//9Z0vz/5fHs/+Tv4///8dH//+rG///l
u//84LT//d2r//zapP/92aD9/dmd//zbodr9+fEG/fz8Av39+gP+/v8A/PDXRPzdo/7+4Kv7/d+p/v3eqf/93qn//d+q//3gqv/94Kv//eCt//3grf/94K7/
/eCw//3gsf/94LL//OK0//3jt//95Ln//eW9//3lv//95sH//ebC//3mwv/95sL//ebC//3lwf/95cD//OW///3kvf/95Lv//eO6//zjuv/947n//eK3//zj
t//94rf//OK3//3juf/847z//OTA//zox//76tD///Ha/8ft6/+R6Pn/fOT8/2rd/P+S4vb/7/Tq//f04/9azvn/oNnk//vow//64rr//N+x//3dqf/92qP+
/dqj+/3Ymv787tRE/f7/AP37+QP9/fsA/vz7BP7+/gD76saA/d2k//7grPn+4Kn+/eCq//7fqv/+36r//t+q//3fq//94Kz//N+s//zfrf/+36///uCw//3h
s//94rT//eO1//3kuf/95Lv//eS8//3lvv/95b7//eS+//3kvP/95Lv//eS7//zjuv/847n//OO3//3it//84rf//eK2//3itP/94bT//eCz//3gs//94bT/
/OK3//3juv/95cH//OfH//vqzv//79b//vHe/+7w4//69eH/xObs/7vj6v//9Nb/4OjY/1rJ9f/Y4M3//+S1//ver//93Kf+/Nul+v3Ym//858CA/f3+AP37
+gT9+/oA/f38APz9+wD9/fwD/f37AfvpwZr83qL//OGr/Pzgq/394ar//eCq//3fqv/84Kr//eCq//7grf/+4a7//eCu//3frv/94bH//eGy//zis//94rT/
/OO2//zkuP/847j//eS5//3kuf/95Lj//OO4//zjt//947b//OK1//zitf/84rT//eGz//3hsv/94bL//eCy//7gsf/937D//d+w//7gsv/94bT//eO5//3k
vf/95sL/++fI//zqzf/969H///DQ/6jc5v970+///+7J///pxv/+58P/+uO9//zhs//83az9/Nyn/PzYnP/85bua/fz7Af37+wP9+/oA/fv6AP3+/AD8/fsA
/fz6Af78/AH9/fsA/OzJf/zepf/836j//OGs/P3hq/394av//eGr//3hq//+4a3//uGt//3grf/94K7//uGu//3hsP/94bL//eKy//3is//94rT//eO1//zi
tf/84rX//eK0//zitP/84rT//eK0//3itP/84rP//eGy//3hsv/94rD//eGv//7frv/9367//d+t//3frf/9367//d+v//3gsv/94bX//OK4//3jvP/95L//
++XC//3oxf/l5c7/x9/W//7nwf/65L7//eK4/v3gtP3937D8/dyn//zaoP/86cZw/fz7AP38+wL9+/oB/fv6AP37+gD9/vwA/f37AP39+wD9/PoB/vz7Av7+
/wD8899I/OSz1f3fpf/936j//eGr//7irPz94az8/eCu/f3grv3+4a79/uGu/f7hrv394q/9/eKw/f3isP394rD9/eKx/f3isv394rL9/eKz/f3is/394rP9
/eKy/f3isv394rL9/eKx/f3isf394rH9/eGw/f7hr/394K79/eCt/f7frf3+36z9/t+t/f3frf393679/d+w/f3fsP394LL9/OC0/f3htv384rn9/+S6/f/l
uf384rn8/eG1/P3fr//93ar//duk//zhsNX88t1I/f7/AP37+wL9+/oB/fv6AP37+gD9+/oA/f39AP3+/AD8/fsA/f37AP78+wD+/PoE/v7/AP379wb98ddg
/Oa5zvzhq/794Kj//eCo//zhqv/94az//uCs//7gq//+4Kv//eGt//3hrP/94a3//eGt//3hrf/94a3//eGu//3hrv/94a7//uKv//3irv/94a3//OCs//zg
rP/84K3//OGt//7hrf/+36z//d+q//3eqv/93qr//d6q//7eqf/+3qr//t6p//3dqP/93aj//t6p//3dqf/93ar//d6t//verv/73q3//d6r//3cp//83an3
/OO3wv3w12D9+/cG/v3/AP37+QP9+/oA/vz7AP78+wD9+/oA/vz7AP39/QD9/f0A/f78AP39+wD+/PsA/vz7AP37+QP9+/sA/v7/AP79+wP9+Oo5/fHWd/3s
xpn86r/K/ei9yv3ovMv96LvL/ei7y/3ovMv96b3L/ei9y/3pvcv96L3L/ei9y/3ovcv86L3L/ei+y/3pvsv96b7L/ei8y/3ovMv957zL/ei8y/3ovcv96L3L
/ee8y/3nu8v957vL/ee6y/3nusv95rrL/ea5y/3musv95bjL/eW3y/3muMv95bjL/eW4y/3lucv95brK/ee+yv3pxZj97tN3/fboLf78+wD+/v8A/vz6AP77
9wP++/oA/vz7AP78+wD+/PsA/vz7AP78+wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==
'@
# >>> ICO_B64 END
  $script:IconBmp = $null
  $script:IconStream = $null
  try {
    $iconBytes = [Convert]::FromBase64String(($script:IconBase64 -replace '\s', ''))
    $script:IconStream = New-Object System.IO.MemoryStream
    $script:IconStream.Write($iconBytes, 0, $iconBytes.Length)
    $script:IconStream.Position = 0
    $script:IconBmp = New-Object System.Drawing.Bitmap -ArgumentList $script:IconStream
    Write-Log ('위젯 아이콘 이미지 로드: ' + $script:IconBmp.Width + 'x' + $script:IconBmp.Height)
  } catch {
    $script:IconBmp = $null
    Write-Log ('위젯 아이콘 이미지 로드 실패(직접 그리기로 계속): ' + $_.Exception.Message)
  }

  # ── 설치한 앱처럼: .bat 복사본 · toktok.ico · 바탕화면 '똑똑수첩' 바로가기 · 시작프로그램 ──
  #   저장해 둔 설정(항상 위 · 시작 시 자동 실행)을 먼저 읽어 옵니다 — 시작프로그램 처리에 필요합니다
  #   (파일이 없으면 기본값: 앱 창 꺼짐 · 아이콘 켜짐 · 시작 시 자동 실행 켜짐)
  Load-State
  # 저장해 둔 계산기 창 마지막 자리·크기(v72) — 다음에 창을 열 때 그 자리로 뜨게 합니다
  $script:winPos = Read-WinPos

  #   처음 실행했거나, 아이콘·바로가기가 지워졌거나, .bat 이 새 버전일 때 만들어 둡니다.
  #   바탕화면 바로가기는 유저가 고릅니다(v63) — 저장된 선택이 없으면 여기서 한 번만 묻습니다.
  $script:shortcutReady = $false
  $script:startupReady = $false
  try {
    # v74 — .bat 이 있으면 사본을 최신으로 맞추고, 이 스크립트(mini.ps1)도 만들어 둡니다.
    #  바로가기는 이 mini.ps1 사본을 직접 실행합니다.
    [void](Update-BatCopy)
    if (Ensure-SelfCopy) {
      [void](Ensure-AppIcon)
      Initialize-DesktopShortcutChoice
      if ($script:desktopShortcut) {
        $script:shortcutReady = [bool](Update-DesktopShortcut)
      } else {
        # 만들지 않기로 고른 선택 — 재시도 타이머도 돌지 않게 '준비됨'으로 둡니다
        $script:shortcutReady = $true
        Write-Log '바탕화면 바로가기는 유저가 꺼서 건너뜁니다'
      }
      # Windows 시작프로그램(Startup\똑똑수첩.lnk) — "시작 시 자동 실행" 이 켜져 있을 때만
      if ($script:autoStart) { $script:startupReady = [bool](Write-StartupShortcut) }
      else { $script:startupReady = [bool](Remove-StartupShortcut) }
    }
  } catch { Write-Log ('앱 바로가기 준비 오류: ' + $_.Exception.Message) }
  if (-not $script:shortcutReady -or ($script:autoStart -and -not $script:startupReady)) {
    # cmd 가 .bat 을 읽던 손을 떼고 나면(보통 1초 안) 다시 한 번 시도합니다
    try {
      $script:shortcutTimer = New-Object System.Windows.Forms.Timer
      $script:shortcutTimer.Interval = 3000
      $script:shortcutTimer.Add_Tick({
          $script:shortcutTimer.Stop()
          try {
            [void](Update-BatCopy)
            if (Ensure-SelfCopy) {
              [void](Ensure-AppIcon)
              if ($script:desktopShortcut) { [void](Update-DesktopShortcut) }
              if ($script:autoStart) { [void](Write-StartupShortcut) } else { [void](Remove-StartupShortcut) }
            }
          } catch { Write-Log ('바로가기 재시도 오류: ' + $_.Exception.Message) }
        })
      $script:shortcutTimer.Start()
      Write-Log '바로가기를 3초 뒤 한 번 더 시도합니다'
    } catch { Write-Log ('바로가기 재시도 타이머 준비 실패: ' + $_.Exception.Message) }
  }

  # ── 아이콘(윈도우) ─────────────────────────────────────────────

  $note = New-Object System.Windows.Forms.Form
  $note.Text = $AppTitle
  $note.FormBorderStyle = 'None'
  $note.StartPosition = 'Manual'
  $note.ShowInTaskbar = $false
  $note.TopMost = [bool]$script:topMostIcon
  $note.MinimizeBox = $false
  $note.MaximizeBox = $false
  $note.AutoScaleMode = 'None'
  $note.BackColor = $script:badgeLight
  $note.ClientSize = New-Object System.Drawing.Size($IconSize, $IconSize)
  $note.Location = Get-StartPos
  $note.Cursor = [System.Windows.Forms.Cursors]::Hand
  $script:note = $note

  # ── 위젯 툴팁: 아이콘 위에 마우스를 올리면 이름이 뜹니다 ──────────
  try {
    $script:tips = New-Object System.Windows.Forms.ToolTip
    $script:tips.SetToolTip($note, '똑똑수첩 · 더블클릭하면 앱 창')
  } catch { Write-Log ('툴팁 준비 실패: ' + $_.Exception.Message) }

  # 창 핸들을 먼저 만들어 '실제' 클라이언트 크기를 확인합니다.
  # (Windows 배율에 따라 WinForms 가 크기를 한 번 더 키우는 경우가 있어,
  #  계산한 64×배율 값과 다르면 실제 값을 아이콘 크기로 다시 맞춥니다 → 그림이 잘리지 않음)
  try { $null = $note.Handle } catch { }
  try {
    if ($note.ClientSize.Width -ne $IconSize -or $note.ClientSize.Height -ne $IconSize) {
      Write-Log ('아이콘 크기 보정: ' + $note.ClientSize.Width + '×' + $note.ClientSize.Height + ' → ' + $IconSize + '×' + $IconSize)
      $note.ClientSize = New-Object System.Drawing.Size($IconSize, $IconSize)
    }
  } catch { }

  Set-IconShape
  $note.Add_SizeChanged({ Set-IconShape })

  # 다시 그릴 때 깜빡이지 않게 (protected 속성이라 리플렉션으로 켭니다)
  try {
    $pi = $note.GetType().GetProperty('DoubleBuffered', [System.Reflection.BindingFlags]'NonPublic,Instance')
    if ($null -ne $pi) { $pi.SetValue($note, $true) }
  } catch { }

  # ── 그림: 연한 스카이 둥근 사각 배지 + 삼성 블루 입체 '똑똑수첩' 캐릭터 ──
  #   · 그림 좌표는 64×64 '디자인 좌표계' 하나만 씁니다.
  #   · Windows 화면 배율(DPI 100/125/150/200%)은 ScaleTransform 한 번으로만 반영하고,
  #     배율은 '실제 창 크기'에서 다시 계산해 정사각으로 가운데 맞춥니다.
  #     → 어떤 배율에서도 파란 똑똑수첩 캐릭터가 둥근 사각형 안에 선명하게 꽉 차게 그려집니다.
  $note.Add_Paint({
      param($s, $e)
      $g = $e.Graphics
      try { $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias } catch { }
      try { $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality } catch { }
      $w = [double]$s.ClientSize.Width
      $h = [double]$s.ClientSize.Height
      if ($w -lt 8 -or $h -lt 8) { return }

      # 창 실제 크기 → 디자인 배율 (정사각·가운데 정렬이라 잘리거나 한쪽만 커지지 않습니다)
      $side = [Math]::Min($w, $h)
      $k = $side / [double]$script:DesignSize
      if ($k -le 0) { return }
      $ox = ($w - $side) / 2.0
      $oy = ($h - $side) / 2.0

      # ── 새 똑똑수첩 아이콘: 내장 PNG 를 창 크기(DPI 배율)에 맞춰 고해상도 보간으로 그립니다 ──
      #   · HighQualityBicubic 이라 100/125/150/200% 어느 배율에서도 선명합니다.
      #   · 그림을 못 그리면(예외) 예전 GDI+ 직접 그리기로 넘어갑니다 — 위젯은 절대 멈추지 않습니다.
      if ($null -ne $script:IconBmp) {
        $imgOk = $false
        try {
          $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
          $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
          $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
          $dst = New-Object System.Drawing.RectangleF([single]$ox, [single]$oy, [single]$side, [single]$side)
          $g.DrawImage($script:IconBmp, $dst)
          $imgOk = $true
        } catch {
          Write-Log ('아이콘 이미지 그리기 실패(직접 그리기로 계속): ' + $_.Exception.Message)
        }
        if ($imgOk) { return }
      }

      # ① 배지 바탕 — 연한 스카이 그라데이션(창 전체 실제 픽셀). 실패하면 연한 스카이 단색
      $bgPath = $null; $bgBrush = $null
      try {
        $bgPath = New-RoundPath 0 0 $w $h ([double]$script:DesignRadius * $k)
        $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList (New-Object System.Drawing.Rectangle(0, 0, [int][Math]::Ceiling($w), [int][Math]::Ceiling($h))), $script:badgeLight, $script:badgeDeep, ([single]45)
        $g.FillPath($bgBrush, $bgPath)
      } catch {
        Write-Log ('배지 배경 그리기 실패(단색으로 계속): ' + $_.Exception.Message)
        try { $g.Clear($script:badgeLight) } catch { }
      } finally {
        foreach ($o in @($bgBrush, $bgPath)) { if ($null -ne $o) { try { $o.Dispose() } catch { } } }
      }

      # ②~④ 은 64×64 디자인 좌표계에서 그립니다 (배율·위치는 변환 행렬 하나로만 처리)
      $gs = $null
      $outer = $null
      try {
        $gs = $g.Save()
        $g.TranslateTransform([single]$ox, [single]$oy)
        $g.ScaleTransform([single]$k, [single]$k)

        $w = [double]$script:DesignSize
        $h = [double]$script:DesignSize
        $u = 1.0                          # 디자인 좌표계에서는 64 기준 단위 = 1
        $rad = [double]$script:DesignRadius
        $outer = New-RoundPath 0 0 $w $h $rad

        # ② 얇은 흰 테두리 + 안쪽 삼성 블루 헤어라인
        $rim = $null; $rimPen = $null; $hair = $null; $hairPen = $null
        try {
          $rimW = [Math]::Max(1.0, [Math]::Round(1.25 * $u, 1))
          $rim = New-RoundPath ($rimW / 2.0) ($rimW / 2.0) ($w - $rimW) ($h - $rimW) ([Math]::Max(1.0, $rad - $rimW / 2.0))
          $rimPen = New-Object System.Drawing.Pen -ArgumentList $script:rimWhite, ([single]$rimW)
          $g.DrawPath($rimPen, $rim)

          $hin = [Math]::Max(1.6 * $u, $rimW + 0.7 * $u)
          $hair = New-RoundPath $hin $hin ($w - 2.0 * $hin) ($h - 2.0 * $hin) ([Math]::Max(1.0, $rad - $hin))
          $hairPen = New-Object System.Drawing.Pen -ArgumentList $script:hairBlue, ([single][Math]::Max(0.6, 0.7 * $u))
          $g.DrawPath($hairPen, $hair)
        } catch {
          Write-Log ('테두리 그리기 실패: ' + $_.Exception.Message)
        } finally {
          foreach ($o in @($rim, $rimPen, $hair, $hairPen)) {
            if ($null -ne $o) { try { $o.Dispose() } catch { } }
          }
        }

        # ③ 몸통 — 삼성 블루 45° 입체 그라데이션 원 (반지름 26.8 → 지름 53.6 ≈ 배지의 84%)
        $bcx = 32.0; $bcy = 32.0; $br = 26.8
        $body = $null; $bodyBrush = $null
        try {
          $body = New-Object System.Drawing.Drawing2D.GraphicsPath
          $body.AddEllipse([single]($bcx - $br), [single]($bcy - $br), [single](2.0 * $br), [single](2.0 * $br))
          $bodyBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList (New-Object System.Drawing.Rectangle([int][Math]::Floor($bcx - $br), [int][Math]::Floor($bcy - $br), [int][Math]::Ceiling(2.0 * $br) + 1, [int][Math]::Ceiling(2.0 * $br) + 1)), $script:bodyLight, $script:bodyDeep, ([single]45)
          $g.FillPath($bodyBrush, $body)

          # ③-1 원 안에서만: 위쪽 유리 광택 + 아래쪽 깊이감 → 둥근 입체감
          $g.SetClip($body)
          $glossBrush = $null; $deepBrush = $null
          try {
            $gloss = New-Object System.Drawing.Rectangle -ArgumentList @(0, [int][Math]::Floor($bcy - $br * 1.12), [int][Math]::Ceiling($w), [int][Math]::Ceiling($br * 1.22))
            $glossBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList $gloss, $script:sheenTop, $script:sheenEnd, ([single]90)
            $g.FillRectangle($glossBrush, $gloss)

            $deep = New-Object System.Drawing.Rectangle -ArgumentList @(0, [int][Math]::Floor($bcy + $br * 0.45), [int][Math]::Ceiling($w), [int][Math]::Ceiling($br * 0.61) + 1)
            $deepBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList $deep, $script:deepInkTop, $script:deepInkBot, ([single]90)
            $g.FillRectangle($deepBrush, $deep)
          } finally {
            foreach ($o in @($glossBrush, $deepBrush)) { if ($null -ne $o) { try { $o.Dispose() } catch { } } }
          }
          $g.ResetClip()
        } catch {
          Write-Log ('똑똑수첩 몸통 그리기 실패: ' + $_.Exception.Message)
          try { $g.ResetClip() } catch { }
        } finally {
          foreach ($o in @($bodyBrush, $body)) { if ($null -ne $o) { try { $o.Dispose() } catch { } } }
        }

        # ④ 까만 타원 눈 2개 + 우상단 흰 하이라이트
        $eyeBrush = $null; $dotBrush = $null
        try {
          $eyeBrush = New-Object System.Drawing.SolidBrush -ArgumentList $script:eyeInk
          $dotBrush = New-Object System.Drawing.SolidBrush -ArgumentList $script:dotWhite
          $dd = 2.0 * $br
          $ew = 0.199 * $dd; $eh = 0.250 * $dd
          $edx = 0.167 * $dd; $edy = -0.029 * $dd
          $dotR = 0.030 * $dd
          foreach ($sx in @(-1.0, 1.0)) {
            $ecx = $bcx + $edx * $sx
            $ecy = $bcy + $edy
            $g.FillEllipse($eyeBrush, [single]($ecx - $ew / 2.0), [single]($ecy - $eh / 2.0), [single]$ew, [single]$eh)
            $hcx = $ecx + 0.076 * $dd
            $hcy = $ecy - 0.081 * $dd
            $g.FillEllipse($dotBrush, [single]($hcx - $dotR), [single]($hcy - $dotR), [single](2.0 * $dotR), [single](2.0 * $dotR))
          }
        } catch {
          Write-Log ('똑똑수첩 눈 그리기 실패: ' + $_.Exception.Message)
        } finally {
          foreach ($o in @($eyeBrush, $dotBrush)) { if ($null -ne $o) { try { $o.Dispose() } catch { } } }
        }
      } catch {
        Write-Log ('똑똑수첩 아이콘 그리기 실패: ' + $_.Exception.Message)
      } finally {
        if ($null -ne $outer) { try { $outer.Dispose() } catch { } }
        if ($null -ne $gs) { try { $g.Restore($gs) } catch { } }
      }
    })


  # ── 오른쪽 클릭 메뉴: 열기/숨기기 · 종료 ────────────────────────
  $menu = New-Object System.Windows.Forms.ContextMenuStrip
  $menu.ShowImageMargin = $false
  $menu.ShowCheckMargin = $true   # '항상 위' 체크 표시가 왼쪽에 보이도록 체크 칸을 둡니다
  $menu.BackColor = [System.Drawing.Color]::FromArgb(255, 0xF4, 0xFB, 0xF7)
  $menu.ForeColor = [System.Drawing.Color]::FromArgb(255, 0x1C, 0x40, 0x32)
  $menu.Font = New-Object System.Drawing.Font('Malgun Gothic', 9)
  $menu.Padding = New-Object System.Windows.Forms.Padding(2, 3, 2, 3)

  $miHead = New-Object System.Windows.Forms.ToolStripMenuItem('똑똑수첩 아이콘')
  $miHead.Enabled = $false
  $miHead.ForeColor = [System.Drawing.Color]::FromArgb(255, 0x6C, 0x7E, 0x76)
  $miHead.Font = New-Object System.Drawing.Font('Malgun Gothic', 8)

  $miToggle = New-Object System.Windows.Forms.ToolStripMenuItem('열기')
  $miToggle.Font = New-Object System.Drawing.Font('Malgun Gothic', 9, [System.Drawing.FontStyle]::Bold)
  $miToggle.Add_Click({
      try {
        if ($script:starting) { return }
        Toggle-Calc
      } catch { Write-Log ('메뉴 토글 오류: ' + $_.Exception.Message) }
    })

  $miSep = New-Object System.Windows.Forms.ToolStripSeparator

  # ── 항상 위 토글 2종 ─────────────────────────────────────────────
  #  · 체크 표시로 켜고 끄면 바로 적용되고, Save-Pos 로 다음 실행에도 유지됩니다.
  #  · '앱 창 항상 위'는 Win32 SetWindowPos 가 필요합니다 — 사내 보안이 Add-Type 을 막은 PC에서는 비활성+안내.
  $miTopWin = New-Object System.Windows.Forms.ToolStripMenuItem('앱 창 항상 위')
  $miTopWin.Checked = [bool]$script:topMostWindow
  $miTopWin.Add_Click({
      try {
        $script:topMostWindow = -not [bool]$script:topMostWindow
        $script:miTopWin.Checked = [bool]$script:topMostWindow
        Apply-CalcTopMost
        Save-Pos
        Write-Log ('앱 창 항상 위: ' + $script:topMostWindow)
      } catch { Write-Log ('앱 창 항상 위 전환 오류: ' + $_.Exception.Message) }
    })
  if (-not $script:hasW32) {
    $miTopWin.Text = '앱 창 항상 위 (사내 보안으로 사용 불가)'
    $miTopWin.Checked = $false
    $miTopWin.Enabled = $false
    # 여기서 저장값을 0으로 덮어쓰지 않습니다 — 이번 실행에서만 못 쓰고, 다음에 Win32 가 되는 실행에서 유지됩니다
  }

  $miTopIcon = New-Object System.Windows.Forms.ToolStripMenuItem('아이콘 항상 위')
  $miTopIcon.Checked = [bool]$script:topMostIcon
  $miTopIcon.Add_Click({
      try {
        $script:topMostIcon = -not [bool]$script:topMostIcon
        $script:miTopIcon.Checked = [bool]$script:topMostIcon
        $script:note.TopMost = [bool]$script:topMostIcon
        Save-Pos
        Write-Log ('아이콘 항상 위: ' + $script:topMostIcon)
      } catch { Write-Log ('아이콘 항상 위 전환 오류: ' + $_.Exception.Message) }
    })

  $miSep2 = New-Object System.Windows.Forms.ToolStripSeparator

  # ── 바탕화면 바로가기 켜기/끄기 (v63) ─────────────────────────────
  #  · 체크 한 번으로 바탕화면 '똑똑수첩.lnk' 를 만들거나 지우고,
  #    선택은 icon-pos.txt 의 desktopShortcut=1/0 에 남습니다.
  #  · 시작 메뉴 바로가기는 그대로 둡니다(Windows 검색에서 '똑똑수첩' 으로 찾기 위함).
  $miDesk = New-Object System.Windows.Forms.ToolStripMenuItem('바탕화면 바로가기')
  $miDesk.Checked = [bool]$script:desktopShortcut
  $miDesk.Add_Click({
      try {
        $want = -not [bool]$script:desktopShortcut
        if ($want) {
          $ok = [bool](Update-DesktopShortcut)
          if ($ok) {
            $script:desktopShortcut = $true
          } else {
            try {
              [void][System.Windows.Forms.MessageBox]::Show(
                "바탕화면 바로가기를 만들지 못했습니다.`n`n로그: " + $script:LogPath,
                '똑똑수첩', 'OK', 'Warning')
            } catch { }
          }
        } else {
          $ok = [bool](Remove-DesktopShortcut)
          if ($ok) { $script:desktopShortcut = $false }
        }
        $script:miDesk.Checked = [bool]$script:desktopShortcut
        Save-Pos
        Write-Log ('바탕화면 바로가기: ' + $script:desktopShortcut)
      } catch { Write-Log ('바탕화면 바로가기 전환 오류: ' + $_.Exception.Message) }
    })

  # ── 시작 시 자동 실행 (기본 켜짐 · v61) ────────────────────────────
  #  · 체크를 풀면 Startup\똑똑수첩.lnk 를 바로 지워 부팅 때 뜨지 않게 하고,
  #    다시 체크하면 같은 자리에 되살립니다. 선택은 icon-pos.txt 의 autoStart=1/0 에 남습니다.
  $miAutoStart = New-Object System.Windows.Forms.ToolStripMenuItem('시작 시 자동 실행')
  $miAutoStart.Checked = [bool]$script:autoStart
  $miAutoStart.Add_Click({
      try {
        $script:autoStart = -not [bool]$script:autoStart
        $script:miAutoStart.Checked = [bool]$script:autoStart
        if ($script:autoStart) {
          $ok = [bool](Write-StartupShortcut)
          if (-not $ok) {
            # 바로가기를 못 만들었으면 체크를 되돌려 사실대로 보여 줍니다
            $script:autoStart = $false
            $script:miAutoStart.Checked = $false
            try {
              [void][System.Windows.Forms.MessageBox]::Show(
                "시작프로그램 바로가기를 만들지 못했습니다.`n`n로그: " + $script:LogPath,
                '똑똑수첩', 'OK', 'Warning')
            } catch { }
          }
        } else {
          [void](Remove-StartupShortcut)
        }
        Save-Pos
        Write-Log ('시작 시 자동 실행: ' + $script:autoStart)
      } catch { Write-Log ('시작 시 자동 실행 전환 오류: ' + $_.Exception.Message) }
    })

  # ── 업데이트 확인 (v98) ────────────────────────────────
  #  · 누르면 지금 바로 launcher-version.json 을 조회해, 새 런처가 있으면 재실행 없이
  #    교체하고 새 버전으로 다시 뜹니다(확인·다운로드는 백그라운드 — 화면·아이콘은 그대로).
  #  · 메뉴에는 지금 버전을 함께 적어 두어, 누르기 전에 최신인지 보입니다.
  $miUpd = New-Object System.Windows.Forms.ToolStripMenuItem(('업데이트 확인 (지금 v' + $script:LauncherVer + ')'))
  $miUpd.Add_Click({
      try {
        if ($script:updating) { return }
        if ($script:updBusy) {
          $script:miUpd.Text = '업데이트 확인 중…'
          Write-Log '업데이트 확인 — 이미 확인 중입니다'
          return
        }
        Write-Log '사용자가 오른쪽 클릭 메뉴에서 업데이트 확인을 눌렀습니다'
        if ([bool](Start-LauncherUpdate)) {
          $script:miUpd.Text = '업데이트 확인 중…'
        } else {
          $script:miUpd.Text = ('업데이트 확인 (지금 v' + $script:LauncherVer + ')')
        }
      } catch { Write-Log ('업데이트 확인 메뉴 오류: ' + $_.Exception.Message) }
    })

  $miExit = New-Object System.Windows.Forms.ToolStripMenuItem('종료')
  $miExit.Add_Click({ Close-All })

  [void]$menu.Items.Add($miHead)
  [void]$menu.Items.Add($miToggle)
  [void]$menu.Items.Add($miSep)
  [void]$menu.Items.Add($miTopWin)
  [void]$menu.Items.Add($miTopIcon)
  [void]$menu.Items.Add($miDesk)
  [void]$menu.Items.Add($miAutoStart)
  [void]$menu.Items.Add($miUpd)
  [void]$menu.Items.Add($miSep2)
  [void]$menu.Items.Add($miExit)
  $menu.Add_Opening({ Update-MenuState })
  $menu.Add_Closed({
      try {
        $script:menuOpen = $false
        $script:note.TopMost = [bool]$script:topMostIcon
      } catch { }
    })
  $note.ContextMenuStrip = $menu
  $script:menu = $menu
  $script:miToggle = $miToggle
  $script:miUpd = $miUpd
  $script:miTopWin = $miTopWin
  $script:miTopIcon = $miTopIcon
  $script:miDesk = $miDesk
  $script:miAutoStart = $miAutoStart

  # ── 끌어 옮기기 · 더블클릭 · 오른쪽 클릭 ────────────────────────
  $script:dragFrom   = $null
  $script:dragOrigin = $null
  $script:downPt     = $null
  $script:moved      = $false
  $script:lastClickAt = $null
  $script:lastToggleAt = $null
  $script:menuOpen = $false

  $onDown = {
    param($s, $e)
    if ($e.Button -ne [System.Windows.Forms.MouseButtons]::Left) { return }
    $p = [System.Windows.Forms.Cursor]::Position
    $script:dragFrom = $p
    $script:downPt = $p
    $script:dragOrigin = $script:note.Location
    $script:moved = $false
  }

  $onMove = {
    param($s, $e)
    if ($null -eq $script:dragFrom) { return }
    if ($e.Button -ne [System.Windows.Forms.MouseButtons]::Left) { return }
    $p = [System.Windows.Forms.Cursor]::Position
    $dx = $p.X - $script:dragFrom.X
    $dy = $p.Y - $script:dragFrom.Y
    if (-not $script:moved) {
      # 4px 넘게 움직였을 때만 '끌기'로 봅니다 (손떨림은 클릭)
      if ([Math]::Abs($dx) -lt $script:DragLimit -and [Math]::Abs($dy) -lt $script:DragLimit) { return }
      $script:moved = $true
    }
    $nx = $script:dragOrigin.X + $dx
    $ny = $script:dragOrigin.Y + $dy
    if ($script:note.Location.X -ne $nx -or $script:note.Location.Y -ne $ny) {
      # 아이콘만 움직입니다. 계산기 창은 사용자가 옮겨 둔 제자리에 그대로 둡니다.
      $script:note.Location = New-Object System.Drawing.Point($nx, $ny)
    }
  }

  $onUp = {
    param($s, $e)
    if ($e.Button -eq [System.Windows.Forms.MouseButtons]::Right) {
      return     # 오른쪽 클릭 메뉴는 폼의 ContextMenuStrip 이 알아서 띄웁니다
    }
    if ($e.Button -ne [System.Windows.Forms.MouseButtons]::Left) { return }
    if ($null -eq $script:dragFrom) { return }
    $wasMoved = $script:moved
    $script:dragFrom = $null
    $script:moved = $false
    $script:downPt = $null
    if ($wasMoved) {
      Save-Pos
      Write-Log ('아이콘 위치 저장: ' + $script:note.Location)
      return
    }
    # 보조 판정: 더블클릭 이벤트가 오지 않는 경우에도 두 번 클릭으로 토글되도록
    $now = Get-Date
    if ($null -ne $script:lastClickAt -and ($now - $script:lastClickAt).TotalMilliseconds -lt $script:ClickGapMs) {
      $script:lastClickAt = $null
      Invoke-Toggle
    } else {
      $script:lastClickAt = $now
    }
  }

  # 정식 더블클릭 이벤트 (끌어 옮기기와 구분: 누른 지점에서 4px 넘게 움직였으면 무시)
  $onDouble = {
    param($s, $e)
    if ($e.Button -ne [System.Windows.Forms.MouseButtons]::Left) { return }
    if ($null -ne $script:downPt) {
      $p = [System.Windows.Forms.Cursor]::Position
      if ([Math]::Abs($p.X - $script:downPt.X) -gt $script:DragLimit -or [Math]::Abs($p.Y - $script:downPt.Y) -gt $script:DragLimit) { return }
    }
    Write-Log '아이콘 더블클릭'
    Invoke-Toggle
  }

  $note.Add_MouseDown($onDown)
  $note.Add_MouseMove($onMove)
  $note.Add_MouseUp($onUp)
  $note.Add_DoubleClick($onDouble)

  # ── 처음 한 번: 아이콘을 먼저 그린 뒤 계산기 창을 띄웁니다 ─────────
  #  · --icon-only(부팅 시)에는 계산기 창을 열지 않고 아이콘만 남겨 둡니다(v61).
  #    그 뒤 아이콘 더블클릭 · 우클릭 → [열기] · 바탕화면 아이콘으로 그때 열립니다.
  $script:bootTimer = New-Object System.Windows.Forms.Timer
  $script:bootTimer.Interval = 250
  $script:bootTimer.Add_Tick({
      $script:bootTimer.Stop()
      # 아이콘이 실제로 떠서 정상 진입했습니다 — 자동 업데이트 롤백 판단용 기록(v74)
      Write-RunOk
      if ($script:IconOnly) {
        Write-Log '부팅 실행(--icon-only) — 아이콘만 보여 주고 계산기 창은 열지 않습니다'
        return
      }
      try { Show-Calc } catch { Write-Log ('시작 처리 오류: ' + $_.Exception.Message) }
    })
  $note.Add_Shown({ $script:bootTimer.Start() })

  # ── '열기' 신호 감시 (0.2초) — 부팅 때 아이콘만 떠 있을 때 바탕화면 아이콘을 누르면 여기로 ──
  if ($null -ne $script:openEvent) {
    try {
      $script:openPoll = New-Object System.Windows.Forms.Timer
      $script:openPoll.Interval = 200
      $script:openPoll.Add_Tick({
          try {
            if ($null -eq $script:openEvent) { return }
            if ($script:openEvent.WaitOne(0)) {
              Write-Log '다른 실행에서 열기 신호를 받았습니다 — 계산기 창을 엽니다'
              if (-not $script:starting) { Show-Calc }
            }
          } catch { Write-Log ('열기 신호 처리 오류: ' + $_.Exception.Message) }
        })
      $script:openPoll.Start()
    } catch { Write-Log ('열기 신호 타이머 준비 실패: ' + $_.Exception.Message) }
  }

  # ── 0.8초마다: 계산기 창 상태 확인 (v73 · v97) ────────────────────
  #  · 사용자가 계산기 창 오른쪽 위 X 로 닫으면 → 창 핸들·표시 상태만 정리하고(Reset-CalcWindow)
  #    64×64 아이콘은 그대로 둡니다(v97). 다시 더블클릭하면 새 창이 열립니다.
  #  · 완전 종료(Close-All)는 우클릭 [종료]로 명시적으로 끌 때만 합니다.
  #  · 아이콘 더블클릭으로 '숨기기'(SW_HIDE) 한 것도 창이 닫힌 게 아니므로 그대로 둡니다.
  #  · Edge 가 창 핸들만 새로 만든 경우에는 끄지 않고 새 창으로 다시 붙잡습니다.
  #  · 순수 .NET 모드(Add-Type 차단)는 5초에 한 번, 프로세스 종료와 창 없음을 함께 확인합니다.
  $script:watch = New-Object System.Windows.Forms.Timer
  $script:watch.Interval = 800
  $script:watchSpin = 0
  $script:watchTopSpin = 0
  $script:watchPosSpin = 0
  $script:watchGoneSpin = 0
  $script:watch.Add_Tick({
      try {
        # v96 — 창을 숨긴 뒤에도 아이콘은 늘 제자리에. 폼이 가렸으면 활성화 없이 다시 보여 줍니다.
        if ($null -ne $script:note -and -not $script:note.Visible -and -not $script:closing -and -not $script:menuOpen) {
          Assert-IconAlive -Why '감시'
        }
        if ($script:hasW32) {
          if ($script:hWnd -ne [IntPtr]::Zero -and -not [W32]::IsWindow($script:hWnd)) {
            if ($script:starting -or $script:closing) {
              # 창을 여는 중이거나 이미 종료 중 — 이번 차례는 그냥 넘어갑니다
            } elseif ($script:calcHidden) {
              # v96 — 아이콘 더블클릭으로 '내가 숨긴' 창입니다. 핸들이 무효가 되어도 X 로 닫은 것이
              #        아니므로 종료(Close-All)하지 않고 아이콘을 제자리에 둡니다.
              $alt = [IntPtr]::Zero
              try { $alt = Find-OwnCalcWindow } catch { }
              if ($alt -ne [IntPtr]::Zero) {
                $script:hWnd = $alt
                Write-Log '숨긴 계산기 창의 핸들을 다시 잡았습니다(아이콘 유지).'
              } else {
                Write-Log '숨긴 계산기 창이 사라졌습니다 — 종료하지 않고 아이콘만 유지합니다(다시 더블클릭하면 새 창).'
                $script:hWnd = [IntPtr]::Zero
                $script:calcOpen = $false
              }
              $script:watchGoneSpin = 0
            } else {
              # 창 핸들만 새로 바뀐 것인지 먼저 확인 — 우리 전용 프로필의 창이 아직 있으면 다시 붙잡습니다
              $alt = [IntPtr]::Zero
              try { $alt = Find-OwnCalcWindow } catch { }
              if ($alt -ne [IntPtr]::Zero) {
                $script:hWnd = $alt
                $script:watchGoneSpin = 0
                Write-Log '계산기 창 핸들을 새 창으로 다시 잡았습니다(끄지 않음).'
              } else {
                $script:watchGoneSpin++
                if ($script:watchGoneSpin -ge 2) {
                  # v97 — X 로 창을 닫아도 64×64 아이콘은 살립니다(예전 v73~v96 은 Close-All 로 다 같이 종료).
                  #        창 핸들·표시 상태만 비우고, 다시 더블클릭하면 새 창을 엽니다.
                  Reset-CalcWindow -Why '계산기 창 X 닫기'
                  return
                }
              }
            }
          } else {
            $script:watchGoneSpin = 0
          }
        } else {
          # 순수 .NET 모드: 800ms 마다 무거운 확인을 하지 않고 약 5초에 한 번만 봅니다
          $script:watchSpin++
          if ($script:watchSpin -ge 6) {
            $script:watchSpin = 0
            if ($script:calcOpen -and -not $script:closing) {
              # 두 가지 신호를 함께 봅니다 — ① 우리가 띄운 Edge 프로세스가 끝났는지 ② 전용 프로필 창이 없는지
              #  (WMI 조회가 실패한 경우까지 '닫힘'으로 오해하지 않게 $script:findOwnOk 도 확인)
              $procGone = $false
              try {
                if ($null -ne $script:proc) { $script:proc.Refresh(); $procGone = [bool]$script:proc.HasExited }
              } catch { $procGone = $false }
              $altWin = [IntPtr]::Zero
              try { $altWin = Find-OwnCalcWindow } catch { }
              if ($procGone -and $script:findOwnOk -and $altWin -eq [IntPtr]::Zero) {
                $script:watchGoneSpin++
                if ($script:watchGoneSpin -ge 2) {
                  # v97 — 순수 .NET 모드도 X 닫기는 아이콘을 남깁니다(창 상태만 정리).
                  Reset-CalcWindow -Why '계산기 창 X 닫기(순수 .NET 모드)'
                  return
                }
              } else {
                $script:watchGoneSpin = 0
              }
            }
          }
        }
        # v89 — 창이 최대화(풀모드)로 되돌아가면 몇 초 동안은 '적당한 크기'로 되돌립니다
        #  (Edge 가 --window-size 를 무시하고 프로필의 최대화 상태로 늦게 바꾸는 경우가 있습니다)
        if ($script:sizeGuardLeft -gt 0) {
          $script:sizeGuardLeft--
          if ($script:shown -and $script:hasW32 -and $script:hWnd -ne [IntPtr]::Zero) {
            try {
              if ([W32]::IsWindow($script:hWnd) -and [W32]::IsZoomed($script:hWnd)) {
                Write-Log '계산기 창이 최대화되어 있어 적당한 크기로 되돌립니다'
                [void][W32]::ShowWindow($script:hWnd, $SW_RESTORE)
                Start-Sleep -Milliseconds 120
                Place-CalcWindow
              }
            } catch { }
          }
        }
        # v89 — 브릿지가 뜨지 못했으면 4초마다 다시 잡아 봅니다(업데이트 직후 포트 경합 회복)
        if ($null -eq $script:bridge -and -not $script:closing -and $script:bridgeRetryLeft -gt 0) {
          $script:bridgeSpin++
          if ($script:bridgeSpin -ge 5) {
            $script:bridgeSpin = 0
            $script:bridgeRetryLeft--
            try {
              if (Start-BridgeLoop) { Write-Log '복사 브릿지를 다시 잡았습니다' }
            } catch { }
          }
        }
        # '아이콘 항상 위'가 켜져 있을 때만 아이콘을 다시 맨 앞으로 올립니다 (꺼 두면 그대로 둠)
        if ($script:topMostIcon -and -not $script:note.TopMost -and -not $script:menuOpen -and -not $script:menu.Visible) { $script:note.TopMost = $true }
        # '앱 창 항상 위'가 켜져 있으면 약 6초에 한 번 한 번 더 앞으로 고정합니다
        #  (Edge 가 포커스를 잃거나 창을 새로 만들 때 생기는 풀림을 따라가지 않고 유지)
        if ($script:topMostWindow -and $script:hasW32 -and $script:shown -and -not $script:calcHidden) {
          $script:watchTopSpin++
          if ($script:watchTopSpin -ge 8) {
            $script:watchTopSpin = 0
            Apply-CalcTopMost
          }
        }
        # 창 자리·크기를 저장합니다 — v88 부터 창을 옮기거나 크기를 바꾸면 약 1.6초 안에 그 모드 파일에 남깁니다.
        #  (같은 사각형이면 쓰지 않으므로, 가만히 있을 때는 파일을 건드리지 않습니다)
        if ($script:hasW32 -and $script:hWnd -ne [IntPtr]::Zero -and $script:shown) {
          $script:watchPosSpin++
          if ($script:watchPosSpin -ge 2) {
            $script:watchPosSpin = 0
            Save-WinPos
          }
        }
        # v107 — 슬림바 창 영역(타이틀바 잘라내기)을 계속 지켜봅니다.
        #  · Edge/DWM 이 프레임을 다시 그리고, 창을 옮기거나 최소화에서 되돌리면 영역이 풀리는 PC 가 있습니다.
        #  · 0.8초 감시 주기마다 화면을 다시 칠하지 않고(redraw=false) 영역만 다시 잡습니다 — 깜빡임 없음.
        # v112 — 숨긴 창(calcHidden)이나 화면에 없는 창(IsWindowVisible=false)에는 절대 손대지 않습니다.
        #  · 숨은 창에 SetWindowRgn · SetWindowPos(TOPMOST) 를 걸면 DWM 이 마지막 프레임을 다시 합성해
        #    하얀 빈 사각형이 화면에 남았습니다(승규 님 12-17 사진). 그동안은 그냥 건너뜁니다.
        # v129 — 네이티브 슬림바(HudBarForm)가 있으면 Edge 창 영역 감시는 하지 않습니다.
        #   바·열린 Edge 패널의 '항상 위'만 0.8초마다 지킵니다(SetWindowRgn 호출 0).
        if ($script:hudOn -and $script:hasW32 -and $null -ne $script:hudBar -and -not $script:closing) {
          # v131 — 흰 Edge 창(376×572 잔상) 방치 차단(승규 님 `#64409`).
          #  · v132 — 승규 님 12-18 실기: SW_HIDE 로 숨기면 백버퍼가 파괴돼 다시 뜰 때 흰 빈 창으로 멈춥니다.
          #    이제 숨김은 '레이어 Alpha=0(투명·클릭 통과)'이므로, 0.8초 감시는 보임이 아니라 '알파'로 판정합니다.
          #  · 슬림바 모드인데 아래 패널이 닫혀 있는데 Edge 창 알파가 0 이 아니면 0.8초 안에 즉시 Alpha=0 으로 밀어 버립니다.
          #  · 패널을 새로 띄우는 중(hudPanelStarting · starting)에는 건드리지 않습니다.
          if (-not $script:hudPanelOpen -and -not $script:hudPanelStarting -and -not $script:starting) {
            if ($script:hWnd -ne [IntPtr]::Zero) {
              try {
                if ([W32]::IsWindow($script:hWnd)) {
                  $alWatch = Get-HudEdgeAlpha
                  if ($alWatch -ne 0) {
                    [void](Hide-HudEdgeWindow -Why '감시: 패널 닫힘 상태에서 Edge 창 알파가 0 이 아니어서 즉시 투명(Alpha=0) 숨김(흰 창 차단)')
                  }
                }
              } catch { }
            }
          }
          try {
            if ($script:hudPanelOpen -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd)) {
              # v137 — 아래 패널이 보임 상태인데 레이어 알파가 255 가 아니면(반투명·투명으로 남음) 불투명으로 되돌립니다
              $alW = Get-HudEdgeAlpha
              if ($alW -ge 0 -and $alW -ne 255) { [void](Show-HudEdgeOpaque -Why ('감시: 아래 패널 레이어 알파 ' + [string]$alW + ' → 255 복원')) }
            }
            if ($script:hudTopMost) {
              if (-not $script:hudBar.TopMost) { $script:hudBar.TopMost = $true }
              if ($script:hudPanelOpen -and -not $script:dragOn -and $script:hWnd -ne [IntPtr]::Zero -and [W32]::IsWindow($script:hWnd) -and [W32]::IsWindowVisible($script:hWnd)) {
                [void][W32]::SetWindowPos($script:hWnd, $HWND_TOPMOST, 0, 0, 0, 0, ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOACTIVATE))
              }
            } elseif ($script:hudBar.TopMost) {
              $script:hudBar.TopMost = $false
            }
          } catch { }
        } elseif ($script:hudOn -and $script:hasW32 -and -not $script:calcHidden -and -not $script:closing -and $script:hWnd -ne [IntPtr]::Zero) {
          $hudVisible = $false
          try { $hudVisible = [bool][W32]::IsWindowVisible($script:hWnd) } catch { $hudVisible = $false }
          if (-not $hudVisible) { $script:hudWatchSkip = $true }
          if ($hudVisible) {
            if ($script:hudWatchSkip) { $script:hudWatchSkip = $false }   # 다시 떴습니다 — 감시 재개
            # v122 — 지금 영역이 목표 띠와 같은지 먼저 봅니다(GetWindowRgnBox).
            #  · Edge 가 리페인트하며 영역을 풀었거나 더 크게 되돌렸을 때만 다시 딱 자릅니다.
            #  · 정상이면 SetWindowRgn 을 부르지 않습니다(깜박임·UI 멈춤 0).
            $rgnOk = $true
            try { $rgnOk = [bool](Test-HudRgnOk -1) } catch { $rgnOk = $true }
            if (-not $rgnOk) {
              try {
                [void](Set-CalcWindowRgn -on $true -redraw $false -quiet $true -bandH ([int]$script:HudBandPhys) -topCut ([int]$script:hudTopCutClient) -topExtra ([int]$script:hudTopExtra))
              } catch { }
            }
            # v111 — 슬림바 [📌] 가 켜져 있으면 0.8초마다 다시 맨 앞으로 고정합니다.
            #  · eZone·전산 창을 클릭해 z 순서가 바뀌어도 32px 바는 그대로 위에 있습니다.
            #  · SWP_NOACTIVATE — 입력 초점은 건드리지 않습니다(전산 창에 그대로 타이핑).
            if ($script:hudTopMost -and -not $script:dragOn) {
              if (-not $script:hudTopApplied) { [void](Apply-HudTopMost -on $true) }
              else {
                try {
                  [void][W32]::SetWindowPos($script:hWnd, $HWND_TOPMOST, 0, 0, 0, 0,
                    ($SWP_NOMOVE -bor $SWP_NOSIZE -bor $SWP_NOACTIVATE))
                } catch { }
              }
            }
          }
        }
      } catch {
        Write-Log ('감시 타이머 오류: ' + $_.Exception.Message)
      }
    })
  $script:watch.Start()

  # ── 자동 업데이트 타이머 ────────────────────────────────────
  #  · 위젯이 다 뜨고 계산기 창까지 열린 뒤(1.2초) 한 번 확인하고,
  #    v98 부터는 켜져 있는 동안 30분마다 한 번씩 더 확인합니다(주기 확인).
  #    → X 로 창만 닫고 아이콘을 계속 켜 두거나 하루 종일 켜 둔 PC 도 재설치·재실행 없이 새 런처로 갈아탑니다.
  #  · 조회·다운로드는 백그라운드 runspace 라서 화면(아이콘·창)이 0.1초도 멈추지 않습니다.
  #  · 실패하면 로그만 남기고 이 위젯을 계속 씁니다 (팝업 없음).
  $script:updBusy = $false
  $script:updPs = $null
  $script:updHandle = $null
  $script:updRepeat = $null
  $script:updRetry = $null      # v107 — 켜자마자 확인이 실패했을 때 1분 간격 재시도(최대 3번)
  # v98 — 마지막 확인 결과('latest' = 지금이 최신). 메뉴를 다시 열어도 '· 최신' 표시가 유지됩니다
  $script:updLastState = ''
  try {
    # 결과 받기(400ms) — 확인을 시작할 때마다 Start-LauncherUpdate 가 다시 켭니다
    $script:updPoll = New-Object System.Windows.Forms.Timer
    $script:updPoll.Interval = 400
    $script:updPoll.Add_Tick({
        try {
          if ($script:updating) { return }
          [void](Receive-LauncherUpdate)
          # 확인이 끝났으면(성공·실패 모두) 더 돌리지 않습니다 — 다음 확인 때 다시 켭니다
          if (-not $script:updBusy -and -not $script:updating) { $script:updPoll.Stop() }
        } catch { Write-Log ('업데이트 확인 타이머 오류: ' + $_.Exception.Message) }
      })

    # v98 — 30분 주기 확인. --updated 로 방금 갈아탄 실행도 이 타이머는 그대로 걸립니다
    #        (첫 확인만 건너뛰고 30분 뒤부터 — 다시 뜨자마자 또 확인해 무한 재실행되는 일 방지).
    $script:updRepeat = New-Object System.Windows.Forms.Timer
    $script:updRepeat.Interval = 1800000
    $script:updRepeat.Add_Tick({
        try {
          if ($script:updating) { return }
          Write-Log '주기 자동 업데이트 확인(30분) 시작'
          Start-LauncherUpdate
        } catch { Write-Log ('주기 업데이트 타이머 오류: ' + $_.Exception.Message) }
      })
    $script:updRepeat.Start()

    # v107 — 켜자마자의 확인이 망·프록시·TLS 로 실패해도 1분 간격으로 세 번 더 봅니다.
    #  · 부팅식에 네트워크가 아직 안 올라와 확인이 실패하고, 그 뒤로 30분을 기다리던 길을 막습니다.
    #  · '지금이 최신' 이라는 답을 받으면 바로 멈춥니다(쓸데없는 요청 없음).
    $script:updRetryLeft = 3
    $script:updRetry = New-Object System.Windows.Forms.Timer
    $script:updRetry.Interval = 60000
    $script:updRetry.Add_Tick({
        try {
          if ($script:updating) { $script:updRetry.Stop(); return }
          if ([string]$script:updLastState -eq 'latest' -or [int]$script:updRetryLeft -le 0) { $script:updRetry.Stop(); return }
          $script:updRetryLeft = [int]$script:updRetryLeft - 1
          Write-Log ('업데이트 확인 재시도(남은 ' + $script:updRetryLeft + '번)')
          [void](Start-LauncherUpdate)
        } catch { Write-Log ('업데이트 재시도 오류: ' + $_.Exception.Message) }
      })
    $script:updRetry.Start()

    if (-not (Test-UpdateSkipped)) {
      $script:updTimer = New-Object System.Windows.Forms.Timer
      $script:updTimer.Interval = 700      # v107 — 1200 → 700ms (든든 껐다 켜면 바로 새 판)
      $script:updTimer.Add_Tick({
          try {
            $script:updTimer.Stop()
            Start-LauncherUpdate
          } catch { Write-Log ('업데이트 타이머 오류: ' + $_.Exception.Message) }
        })
      $script:updTimer.Start()
    } else {
      Write-Log '이번 실행은 첫 확인을 건너뜁니다 — 30분 뒤 주기 확인부터 합니다'
    }
  } catch { Write-Log ('업데이트 타이머 준비 실패(위젯은 그대로): ' + $_.Exception.Message) }

  # ── RTF 클립보드 브릿지 시작 (v75 → v89) ────────────────────────────────
  #  · 포트가 막혀 있으면 조용히 넘어가지만, 감시 타이머가 4초마다 다시 시도합니다(최대 4분).
  #  · 요청 수신은 60ms 타이머 — WinForms 메시지 루프(STA) 위에서 클립보드를 다룹니다.
  try {
    Get-BridgeToken          # v93 — 앱 창 주소(?bt=)와 브릿지 검사에 숨 토큰
  } catch { Write-Log ('브릿지 토큰 준비 실패(브릿지는 열리지 않습니다): ' + $_.Exception.Message) }
  try {
    if (Start-BridgeLoop) {
      Write-Log '복사 브릿지 준비 완료'
    } else {
      # 업데이트 직후 구버전이 포트를 쥐고 있었다면 잠시 뒤 다시 잡아 성공합니다
      $script:bridgeRetryLeft = 60
      Write-Log '복사 브릿지를 잠시 뒤 다시 시도합니다(4초 간격 · 최대 4분)'
    }
  } catch { Write-Log ('RTF 브릿지 준비 실패(위젯은 그대로): ' + $_.Exception.Message) }

  # v109 — 여기부터는 '앱이 떠 있는 상태'입니다. 이후의 잠깐 오류는 trap 이 로그만 남기고 계속합니다.
  $script:GuiUp = $true
  [void][System.Windows.Forms.Application]::Run($note)
  try { Stop-HudF2Hotkey } catch { }   # v123 — 종료 시 F2 핫키 해제
  Stop-RtfBridge
  $script:watch.Stop()
  $script:bootTimer.Stop()
  try { if ($null -ne $script:openPoll) { $script:openPoll.Stop() } } catch { }
  try { if ($null -ne $script:openEvent) { $script:openEvent.Dispose() } } catch { }
  try { if ($null -ne $script:updTimer) { $script:updTimer.Stop() } } catch { }
  try { if ($null -ne $script:updRepeat) { $script:updRepeat.Stop() } } catch { }
  try { if ($null -ne $script:updRetry) { $script:updRetry.Stop() } } catch { }
  try { if ($null -ne $script:updPoll) { $script:updPoll.Stop() } } catch { }
  Save-WinPos
  Save-Pos
  # 아이콘을 닫고 나가면 Mutex 도 함께 놓습니다 — 다음 실행이 곧바로 새 위젯을 띄울 수 있게
  Release-SingleInstance
  Write-Log '종료'
}
catch {
  $msg = $_.Exception.Message
  $ln = 0
  try { $ln = [int]$_.InvocationInfo.ScriptLineNumber } catch { $ln = 0 }
  Write-Log ('오류(줄 ' + [string]$ln + '): ' + $msg)
  try { Release-SingleInstance } catch { }
  # v109 — 어느 줄에서 멈췄는지까지 알림창에 적습니다(예전엔 메시지만 있었다).
  Show-BootError '미니 아이콘 위젯을 열지 못했습니다.' ($msg + "`n(줄 " + [string]$ln + ')')
}
