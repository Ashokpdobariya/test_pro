@echo off
cd /d "%~dp0"
set "PY=python"
if exist "runtime\python\python.exe" set "PY=runtime\python\python.exe"
"%PY%" -m pip install flask pywebview fpdf2 uharfbuzz pyinstaller
"%PY%" -m PyInstaller --noconfirm --onedir --windowed --name KhataDesk --add-data "static;static" --add-data "fonts;fonts" --add-data "authentication/login.html;authentication" --collect-all uharfbuzz app.py
echo.
echo Taiyar! File: dist\KhataDesk\KhataDesk.exe
pause
