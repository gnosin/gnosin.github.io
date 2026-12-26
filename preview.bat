@echo off
rem Local preview of the site. Keep this file ASCII with CRLF line endings:
rem cmd.exe misreads Greek text in batch files and the window closes at once.
cd /d "%~dp0"

where npm >nul 2>nul
if errorlevel 1 goto nonode

if exist node_modules goto start
echo First run: installing packages...
call npm install
if errorlevel 1 goto end

:start
echo The site will open in your browser. Press Ctrl+C or close this window to stop.
call npm run dev -- --open --force
goto end

:nonode
echo Node.js was not found. Get it from https://nodejs.org

:end
pause
