@echo off
setlocal
title MEOWL AURA (rainbowgun) - Puerto 3265
cd /d "%~dp0"

set "PORT=3265"
if exist ".env" (
  for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
    if /I "%%A"=="PORT" set "PORT=%%B"
  )
)

echo ===========================================================
echo   MEOWL AURA (rainbowgun) - Servidor Local FSC
echo ===========================================================
echo [rainbowgun] Liberando SOLO el puerto %PORT% ^(no toca otras apps^)...
powershell -NoProfile -Command "$pids = Get-NetTCPConnection -LocalPort %PORT% -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique; if ($pids) { foreach ($p in $pids) { Stop-Process -Id $p -Force -ErrorAction SilentlyContinue; Write-Host ('  PID ' + $p + ' liberado (puerto %PORT%)') } } else { Write-Host '  Puerto %PORT% libre, nada que matar.' }"
ping -n 2 127.0.0.1 >nul

echo [rainbowgun] Iniciando servidor en http://localhost:%PORT%/rainbowgun/ ...
call npm run dev
pause
