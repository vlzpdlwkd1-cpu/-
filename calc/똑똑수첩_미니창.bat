@echo off
rem ============================================================
rem  TTOTTOK SUCHEOP (Ddok-ddok Sucheop) - Windows widget launcher
rem  Sangrok Center service tool.  One file, no install.
rem
rem  Double-click this file: a borderless 64x64 notebook icon stays
rem  on top, exactly like the versions before it.  Double-click the
rem  icon to open / hide the app window, drag it anywhere, right-
rem  click for the menu, quit from that menu.  The first run also
rem  puts an app-like shortcut on the desktop.
rem
rem  Everything this file does is written below, in plain sight:
rem    1) download the widget script with Windows' own curl.exe
rem    2) if curl is blocked (proxy, certificate), let Windows PowerShell
rem       download it instead - plain text, system proxy, TLS 1.2
rem    3) only a copy of this launcher's version is allowed to run
rem    4) start that script with Windows PowerShell, no window
rem    5) if it never writes its first log line, tell you why here
rem  This file holds no encoded or compressed payload.  The real
rem  script is ordinary text on the public site:
rem    https://vlzpdlwkd1-cpu.github.io/-/calc/launcher/mini.ps1
rem  A new version replaces this file by itself.
rem
rem  TT_LAUNCHER_VER=114
rem ============================================================
setlocal
set "TT_SELF=%~f0"
set "TT_DIR=%~dp0."
set "TT_ARG=%*"
set "TT_PS1=%TEMP%\sangrok-calc-mini.ps1"
set "TT_LOG=%TEMP%\sangrok-calc-mini.log"
set "TT_SRC=https://vlzpdlwkd1-cpu.github.io/-/calc/launcher/mini.ps1"
set "TT_VER=114"
set "TT_CURL=%SystemRoot%\System32\curl.exe"
if not exist "%TT_CURL%" set "TT_CURL=curl.exe"
set "TT_PS=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%TT_PS%" set "TT_PS=powershell.exe"
rem  0) v107 - a manual double-click is a fresh start: clear the 'this version failed'
rem      record so an old widget stuck at v104 can still be brought up to date.
rem      (an automatic rollback retry only happens when the user starts this file)
if exist "%LOCALAPPDATA%\SangrokCalcMini\update-failed.txt" del "%LOCALAPPDATA%\SangrokCalcMini\update-failed.txt" >nul 2>nul
rem  1) newest widget script - curl first; a half-written download (.new) is thrown away
if exist "%TT_CURL%" "%TT_CURL%" -fsSL --connect-timeout 4 --max-time 15 -o "%TT_PS1%.new" "%TT_SRC%?v=%TT_VER%" 2>nul
if not errorlevel 1 if exist "%TT_PS1%.new" goto got
if exist "%TT_PS1%.new" del "%TT_PS1%.new" >nul 2>nul
rem  1b) v114 - a company proxy or a broken certificate store often stops curl.
rem      Ask Windows PowerShell's own web client instead: the same system proxy and
rem      Windows account mini.ps1 uses, TLS 1.2, plain text -Command only.
rem      (no encoded PowerShell command and no Base64 - company security flags those)
echo  curl could not fetch the widget script - asking Windows PowerShell ...
"%TT_PS%" -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; $u='%TT_SRC%?v=%TT_VER%'; $f=($env:TEMP + '\sangrok-calc-mini.ps1.new'); $w=New-Object Net.WebClient; try{ $w.Headers.Set('User-Agent','ToktokSucheopLauncher') }catch{ }; try{ $px=[Net.WebRequest]::GetSystemWebProxy(); $pu=$px.GetProxy($u); if($pu -and $pu.AbsoluteUri -ne $u){ $px.Credentials=[Net.CredentialCache]::DefaultCredentials; $w.Proxy=$px } }catch{ }; $w.DownloadFile($u,$f); if((Get-Item -LiteralPath $f).Length -lt 1024){ throw 'file too small' }; exit 0"
if errorlevel 1 goto dlfail
if not exist "%TT_PS1%.new" goto dlfail
:got
move /y "%TT_PS1%.new" "%TT_PS1%" >nul 2>nul
goto fresh
:dlfail
if exist "%TT_PS1%.new" del "%TT_PS1%.new" >nul 2>nul
rem  1c) v114 - the download failed. The copy already on this PC may still be used,
rem      but only when its own launcher version is 114 or newer. An old copy that an
rem      earlier launcher left in %TEMP% (v109 and before) is never started.
:fresh
if not exist "%TT_PS1%" goto fail
set "TT_PV="
for /f "tokens=3" %%A in ('findstr /r /c:"^\$script:LauncherVer = [0-9][0-9]*$" "%TT_PS1%"') do if not defined TT_PV set "TT_PV=%%A"
if not defined TT_PV goto stale
if %TT_PV% LSS %TT_VER% goto stale
rem  2) start the widget - hidden, no profile, single thread apartment
set "TT_SZ0="
for %%A in ("%TT_LOG%") do set "TT_SZ0=%%~zA"
start "" /b "%TT_PS%" -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "%TT_PS1%"
rem  3) v109 - the widget writes [boot] into its log as its very first line.
rem      If the log did not grow, the hidden process was stopped before that line
rem      (company security, script policy, a parse error) - so say so, do not vanish.
timeout /t 2 /nobreak >nul 2>nul
if errorlevel 1 ping -n 3 127.0.0.1 >nul 2>nul
set "TT_SZ1="
for %%A in ("%TT_LOG%") do set "TT_SZ1=%%~zA"
if "%TT_SZ0%"=="%TT_SZ1%" goto silent
exit /b 0
:silent
rem  a slow PC can take a few more seconds - look once more before alarming
timeout /t 4 /nobreak >nul 2>nul
if errorlevel 1 ping -n 5 127.0.0.1 >nul 2>nul
set "TT_SZ2="
for %%A in ("%TT_LOG%") do set "TT_SZ2=%%~zA"
if not "%TT_SZ0%"=="%TT_SZ2%" exit /b 0
echo.
echo  The widget script was started, but it wrote nothing to its log in a few seconds.
echo  So it was stopped before its first line - usually company security (EDR) or a
echo  Windows script policy.  Here is what the widget itself reports:
echo.
"%TT_PS%" -NoProfile -ExecutionPolicy Bypass -File "%TT_PS1%" --preflight
echo.
echo  What you can do:
echo    1) Open the download page and download the launcher again, then
echo       double-click it:  https://vlzpdlwkd1-cpu.github.io/-/calc/download.html
echo    2) Or install the Edge app version - it never starts a program.
echo.
pause
exit /b 1
:fail
echo.
echo  The widget script is not on this PC yet, and the download did not work.
echo  Check the internet connection (and the company proxy / certificate),
echo  then double-click this file again.
echo  Page: https://vlzpdlwkd1-cpu.github.io/-/calc/download.html
echo.
pause
exit /b 1
:stale
echo.
echo  Could not download the newest launcher (v114) from the server.
echo  The copy on this PC is an older one, so it was NOT started -
echo  an old launcher must never open by accident.
echo.
echo  Copy kept: %TT_PS1%
echo  Cause: the download was blocked (proxy, certificate, or company security)
echo         - the reason is printed above.
echo.
echo  What you can do:
echo    1) Connect to the internet, then double-click this file again.
echo    2) Ask IT to allow  https://vlzpdlwkd1-cpu.github.io
echo    3) Install the Edge app version - it never starts a program.
echo.
pause
exit /b 1
