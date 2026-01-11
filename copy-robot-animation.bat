@echo off
REM Copie du Robot Anime et Assets

echo.
echo ========================================
echo   COPIE ROBOT ANIME + ASSETS
echo ========================================
echo.

PowerShell -ExecutionPolicy Bypass -File "%~dp0copy-robot-animation.ps1"

echo.
