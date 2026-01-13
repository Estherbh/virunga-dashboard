@echo off
REM ==========================================
REM FIX PYDANTIC CORE ERROR
REM ==========================================

set "PROJECT_PATH=C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"
set "BACKEND_PATH=%PROJECT_PATH%\backend"
set "VENV_PATH=%BACKEND_PATH%\venv"

echo.
echo ==========================================================
echo    CORRECTION DU PROBLEME PYDANTIC_CORE
echo ==========================================================
echo.

REM Aller dans le dossier backend
cd /d "%BACKEND_PATH%"

REM Activer l'environnement virtuel
echo [1/4] Activation de l'environnement virtuel...
call "%VENV_PATH%\Scripts\activate.bat"

REM Vérifier la version de Python
echo [2/4] Verification de la version Python...
python --version

REM Désinstaller pydantic et pydantic-core
echo [3/4] Desinstallation de pydantic et pydantic-core...
pip uninstall -y pydantic pydantic-core pydantic-settings >nul 2>&1

REM Réinstaller pydantic avec mise à jour de pip et wheel
echo [4/4] Reinstallation de pydantic (cela peut prendre quelques minutes)...
pip install --upgrade pip wheel setuptools
pip install --no-cache-dir pydantic==2.5.3
pip install --no-cache-dir pydantic-core
pip install --no-cache-dir pydantic-settings==2.1.0

echo.
echo ==========================================================
echo    ^> REINSTALLATION TERMINEE!
echo ==========================================================
echo.
echo Test de l'import...
python -c "import pydantic; import pydantic_core; print('OK pydantic et pydantic_core fonctionnent correctement!')"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ^> Probleme resolu! Vous pouvez maintenant demarrer le backend.
    echo.
    echo Pour demarrer le backend:
    echo   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
) else (
    echo.
    echo Le probleme persiste. Reinstallation complete...
    pip install --force-reinstall --no-cache-dir -r requirements.txt
)

echo.
pause
