@echo off
REM Copie automatique des assets design - Version simple

echo.
echo ========================================
echo   COPIE DES ASSETS DESIGN VIRUNGA
echo ========================================
echo.

REM Executer le script PowerShell simplifie
PowerShell -ExecutionPolicy Bypass -File "%~dp0copy-design-assets-simple.ps1"

echo.
