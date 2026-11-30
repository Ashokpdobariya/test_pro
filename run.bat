@echo off
cd /d "%~dp0"
if exist "runtime\python\python.exe" (
  "runtime\python\python.exe" app.py
  goto :eof
)
where python >nul 2>&1
if errorlevel 1 (
  echo Portable Python nathi. Pehla setup_with_winget.bat double-click karo.
  pause
  exit /b 1
)
pip install -r requirements.txt
python app.py
