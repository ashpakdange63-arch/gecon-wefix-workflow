@echo off
title GECON WeFix Service Gateway
echo ===================================================
echo   Starting GECON WeFix Server on Localhost:3000
echo ===================================================
echo.
if not exist node_modules (
  echo [1/2] First time setup: Installing necessary dependencies...
  call npm install
  echo [2/2] Setup complete!
  echo.
)
start http://localhost:3000
node server.js
pause
