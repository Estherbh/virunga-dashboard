@echo off
REM Script MASTER - Copie TOUS les Assets en Une Fois

echo.
echo ========================================
echo   COPIE COMPLETE DE TOUS LES ASSETS
echo ========================================
echo.

echo [1/2] Copie des photos, email et design system...
call "%~dp0copy-existing-assets.bat"

echo.
echo [2/2] Copie du robot anime et assets...
call "%~dp0copy-robot-animation.bat"

echo.
echo ========================================
echo   COPIE TERMINEE !
echo ========================================
echo.
echo Tous les assets ont ete copies.
echo.
pause
