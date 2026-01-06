@echo off
echo ========================================
echo   LocalTipsHK - Development Server
echo ========================================
echo.

REM Nastavení PATH pro Node.js
set PATH=c:\Users\se2222\Desktop\node\node-v24.11.1-win-x64;%PATH%

echo Spouštím vývojový server...
echo Otevřete v prohlížeči: http://localhost:3000
echo Pro ukončení stiskněte Ctrl+C
echo.

npm run dev
