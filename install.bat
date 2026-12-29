@echo off
setlocal
title MEOWL AURA (rainbowgun) - Instalacion
cd /d "%~dp0"

echo ===========================================================
echo   MEOWL AURA (rainbowgun) - Instalacion FSC
echo ===========================================================
echo.

if not exist ".env" (
  if exist ".env.example" (
    echo [1/2] Creando .env desde .env.example...
    copy ".env.example" ".env" >nul
    echo       Recorda revisar .env antes de desplegar.
  )
) else (
  echo [1/2] .env ya existe ^(se mantiene sin cambios^).
)

echo.
echo [2/2] Instalando dependencias de Node.js...
call npm install
if errorlevel 1 (
  echo.
  echo [ERROR] Fallo npm install. Revisa la salida de arriba.
  pause
  exit /b 1
)

echo.
echo ===========================================================
echo   Instalacion completada!
echo   Para iniciar en local: run.bat  ^(http://localhost:3265/rainbowgun/^)
echo   Para correr pruebas:   npm test
echo ===========================================================
pause
