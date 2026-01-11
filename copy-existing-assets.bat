@echo off
REM Copie automatique des assets REELS qui existent

echo.
echo ========================================
echo   COPIE DES ASSETS VIRUNGA (REELS)
echo ========================================
echo.

PowerShell -ExecutionPolicy Bypass -File "%~dp0copy-existing-assets.ps1"

echo.
