@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Night Turn needs Node.js. Get the LTS version from https://nodejs.org, then try again. & pause & exit /b 1)
node tools\play.mjs
pause
