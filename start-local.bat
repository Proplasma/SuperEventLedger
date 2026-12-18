@echo off
chcp 65001 >nul
title SuperEventLedger - DevMode Local

set "APP_DIR=%~dp0DevMode-SimulationLocal"
set "PORT=8765"

echo ===================================================
echo   SuperEventLedger - DevMode Local Simulation
echo ===================================================
echo.

netstat -ano 2>nul | findstr ":%PORT% " | findstr "LISTENING" >nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Server dang chay san tai cong %PORT%!
    echo.
    echo   * So Chinh (Web Local)  : http://localhost:%PORT%
    echo   * So Tiep Khach (300 PB): http://localhost:%PORT%/reception.html
    echo   * Link du phong         : http://127.0.0.1:%PORT%
    echo.
    echo [TIP] Copy mot trong cac link tren dan vao Chrome/Edge neu chua tu mo.
    start "" "http://localhost:%PORT%" 2>nul
    echo.
    pause
    exit /b 0
)

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Phat hien Python. Dang khoi dong server...
    echo.
    echo   * So Chinh (Web Local)  : http://localhost:%PORT%
    echo   * So Tiep Khach (300 PB): http://localhost:%PORT%/reception.html
    echo   * Link du phong         : http://127.0.0.1:%PORT%
    echo.
    echo [TIP] Neu trinh duyet khong tu mo, copy link ben tren dan vao Chrome/Edge.
    echo [TIP] Dong cua so nay hoac nhan Ctrl+C de tat server.
    echo.
    start "" "http://localhost:%PORT%" 2>nul
    python -m http.server %PORT% --directory "%APP_DIR%"
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo [!] Server dung dot ngot. Nhan phim bat ky de dong...
        pause
    )
) else (
    echo [!] Khong tim thay Python. Mo truc tiep index.html tren trinh duyet...
    echo   * Duong dan: %APP_DIR%\index.html
    echo.
    start "" "%APP_DIR%\index.html"
    pause
)
