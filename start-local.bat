@echo off
chcp 65001 >nul
title SuperEventLedger - DevMode Local

set "APP_DIR=%~dp0DevMode-SimulationLocal"
set "PORT=8765"

echo ===================================================
echo   SuperEventLedger - DevMode Local Simulation
echo ===================================================
echo.

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Phat hien Python. Dang khoi dong server tai http://localhost:%PORT% ...
    echo [TIP] Dong cua so nay hoac nhan Ctrl+C de tat server.
    echo.
    start "" "http://localhost:%PORT%"
    python -m http.server %PORT% --directory "%APP_DIR%"
) else (
    echo [!] Khong tim thay Python. Mo truc tiep index.html tren trinh duyet...
    start "" "%APP_DIR%\index.html"
    pause
)
