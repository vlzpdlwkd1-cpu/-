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
rem    2) keep the copy already in %TEMP% as an offline fallback
rem    3) start that script with Windows PowerShell, no window
rem  This file holds no encoded or compressed payload.  The real
rem  script is ordinary text on the public site:
rem    https://vlzpdlwkd1-cpu.github.io/-/calc/launcher/mini.ps1
rem  A new version replaces this file by itself.
rem
rem  TT_LAUNCHER_VER=107
rem ============================================================
setlocal
set "TT_SELF=%~f0"
set "TT_DIR=%~dp0."
set "TT_ARG=%*"
set "TT_PS1=%TEMP%\sangrok-calc-mini.ps1"
set "TT_SRC=https://vlzpdlwkd1-cpu.github.io/-/calc/launcher/mini.ps1"
set "TT_CURL=%SystemRoot%\System32\curl.exe"
if not exist "%TT_CURL%" set "TT_CURL=curl.exe"
set "TT_PS=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%TT_PS%" set "TT_PS=powershell.exe"
rem  0) v107 - a manual double-click is a fresh start: clear the 'this version failed'
rem      record so an old widget stuck at v104 can still be brought up to date.
rem      (an automatic rollback retry only happens when the user starts this file)
if exist "%LOCALAPPDATA%\SangrokCalcMini\update-failed.txt" del "%LOCALAPPDATA%\SangrokCalcMini\update-failed.txt" >nul 2>nul
rem  1) newest widget script - a failed download keeps the copy we have
if exist "%TT_CURL%" "%TT_CURL%" -fsSL --connect-timeout 4 --max-time 15 -o "%TT_PS1%.new" "%TT_SRC%?v=107" 2>nul
if errorlevel 1 goto dlfail
if not exist "%TT_PS1%.new" goto dlfail
move /y "%TT_PS1%.new" "%TT_PS1%" >nul 2>nul
goto run
:dlfail
if exist "%TT_PS1%.new" del "%TT_PS1%.new" >nul 2>nul
rem  2) start the widget - hidden, no profile, single thread apartment
:run
if not exist "%TT_PS1%" goto fail
start "" /b "%TT_PS%" -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "%TT_PS1%"
exit /b 0
:fail
echo.
echo  The widget script is not on this PC yet.
echo  Check the internet connection and double-click this file again,
echo  or install the Edge app version instead (download.html).
echo.
pause
exit /b 1
