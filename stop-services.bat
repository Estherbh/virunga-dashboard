@echo off
echo ========================================
echo ARRET DES SERVICES VIRUNGA
echo ========================================
echo.

echo Arret du Backend...
taskkill /F /IM uvicorn.exe >nul 2>&1
if errorlevel 1 (
    echo   Backend deja arrete
) else (
    echo   [OK] Backend arrete
)

echo Arret du Frontend...
taskkill /F /FI "WINDOWTITLE eq npm*" >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000') do taskkill /F /PID %%a >nul 2>&1
echo   [OK] Frontend arrete

echo Arret de Python...
taskkill /F /IM python.exe >nul 2>&1
echo   [OK] Python arrete

echo Arret de Node...
taskkill /F /IM node.exe >nul 2>&1
echo   [OK] Node arrete

echo.
echo Arret de Docker (PostgreSQL et Redis)...
docker-compose down
echo.
echo ========================================
echo [OK] Tous les services sont arretes
echo ========================================
echo.
pause
