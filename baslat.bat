@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
title Chat Tankları
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto nodeyok

node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 20 ? 0 : 1)"
if errorlevel 1 goto nodeeski

node server.js %*
if errorlevel 1 goto hata
exit /b 0

:nodeyok
echo.
echo   Oyun için Node.js gerekiyor ama bu bilgisayarda bulunamadı.
echo   https://nodejs.org adresinden LTS sürümünü kur, sonra bu dosyaya yeniden çift tıkla.
echo.
pause
exit /b 1

:nodeeski
echo.
echo   Node.js sürümün eski, oyun 20 ya da üstünü istiyor. Sendeki sürüm:
node --version
echo   https://nodejs.org adresinden LTS sürümünü kur, sonra bu dosyaya yeniden çift tıkla.
echo.
pause
exit /b 1

:hata
echo.
echo   Oyun beklenmedik şekilde kapandı. Yukarıdaki satırlar nedenini söylüyor.
echo.
pause
exit /b 1
