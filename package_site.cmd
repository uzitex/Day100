@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
 python package_site.py
) else (
 py -3 package_site.py
)
pause
