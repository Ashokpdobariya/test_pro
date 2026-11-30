@echo off
cd /d "%~dp0"
powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\KhataDesk.lnk');$s.TargetPath='%~dp0start_khatadesk.vbs';$s.WorkingDirectory='%~dp0';$s.IconLocation='%SystemRoot%\System32\shell32.dll,13';$s.Save()"
echo.
echo Desktop par KhataDesk icon banyo!
pause
