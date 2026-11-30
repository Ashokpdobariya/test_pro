@echo off
cd /d "%~dp0"
echo == KhataDesk setup - Python install karvanu nathi, badhu aa folder ma j ==
where winget >nul 2>&1
if errorlevel 1 goto nowinget
echo == WebView2 install/check thai rahyu chhe - winget ==
winget configure --enable >nul 2>&1
winget configure -f "%~dp0khatadesk.dsc.yaml" --accept-configuration-agreements
if errorlevel 1 winget install --id Microsoft.EdgeWebView2Runtime -e --accept-source-agreements --accept-package-agreements
goto portable
:nowinget
echo winget nathi - WebView2 step skip karyu. Windows 10/11 ma te mostly pehla thi hoy j chhe.
:portable
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup_portable.ps1"
if errorlevel 1 (
  echo.
  echo Setup adhuro rahyo. Upar nu error vanchi ne fari chalavo.
  pause
  exit /b 1
)
call make_desktop_icon.bat
