@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 goto node_required
node -e "if (typeof require('node:crypto').argon2 !== 'function') process.exit(1)" >nul 2>&1
if errorlevel 1 goto node_required
node serve.mjs --open
if errorlevel 1 (
  pause
  exit /b 1
)
exit /b 0

:node_required
echo Vui long cai Node.js 24.7.0 hoac moi hon de chay Bandstep IELTS.
pause
exit /b 1
