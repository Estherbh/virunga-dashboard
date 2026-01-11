@echo off
REM Copie automatique des assets design

echo.
echo ========================================
echo   COPIE DES ASSETS DESIGN VIRUNGA
echo ========================================
echo.

REM Executer le script PowerShell
PowerShell -ExecutionPolicy Bypass -File "%~dp0copy-design-assets.ps1"

echo.
pause
