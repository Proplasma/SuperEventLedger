@echo off
setlocal
chcp 65001 >nul
title SuperEventLedger - DevMode Local

set "APP_DIR=%~dp0DevMode-SimulationLocal"
set "PORT=8765"

echo ===================================================
echo   SuperEventLedger - DevMode Local Simulation
echo ===================================================
echo.
echo   * So Chinh (Web Local)  : http://localhost:%PORT%
echo   * So Tiep Khach (300 PB): http://localhost:%PORT%/reception.html
echo   * Link du phong         : http://127.0.0.1:%PORT%
echo.
echo [TIP] Copy mot trong cac link tren dan vao Chrome/Edge neu chua tu mo.
echo [TIP] Dong cua so nay hoac nhan Ctrl+C de tat server.
echo.

python --version >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [!] Khong tim thay Python. Mo truc tiep index.html tren trinh duyet...
    echo   * Duong dan: %APP_DIR%\index.html
    echo.
    start "" "%APP_DIR%\index.html"
    pause
    exit /b 0
)

echo [OK] Dang khoi dong Python HTTP Server tai cong %PORT%...
echo.
start "" "http://localhost:%PORT%" >nul 2>nul
python -m http.server %PORT% --directory "%APP_DIR%"

echo.
echo [!] Server da dung hoac cong %PORT% dang duoc su dung boi cua so khac.
echo [!] Neu da co server chay san, hay mo link: http://localhost:%PORT%
echo.
pause
