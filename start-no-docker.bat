@echo off
REM ==========================================
REM VIRUNGA DASHBOARD - START SANS DOCKER (BATCH)
REM ==========================================

REM Chemin complet du projet
set "PROJECT_PATH=C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"

echo.
echo ==========================================================
echo    VIRUNGA DASHBOARD - DEMARRAGE SANS DOCKER
echo ==========================================================
echo.
echo Chemin du projet: %PROJECT_PATH%
echo.

REM Vérifier que le chemin existe
if not exist "%PROJECT_PATH%" (
    echo [ERREUR] Le chemin du projet n'existe pas!
    echo Chemin attendu: %PROJECT_PATH%
    pause
    exit /b 1
)

cd /d "%PROJECT_PATH%"

REM ==========================================
REM BACKEND
REM ==========================================
echo [BACKEND] Demarrage du backend...
echo.

set "BACKEND_PATH=%PROJECT_PATH%\backend"
set "VENV_PATH=%BACKEND_PATH%\venv"

REM Vérifier si venv existe
if not exist "%VENV_PATH%" (
    echo [BACKEND] Creation de l'environnement virtuel...
    cd /d "%BACKEND_PATH%"
    python -m venv venv
)

REM Activer venv et installer dépendances si nécessaire
cd /d "%BACKEND_PATH%"
call "%VENV_PATH%\Scripts\activate.bat"

REM Vérifier si les dépendances sont installées
if not exist "%VENV_PATH%\Lib\site-packages\fastapi" (
    echo [BACKEND] Installation des dependances Python...
    pip install -r requirements.txt
)

REM Initialiser la base de données
echo [BACKEND] Initialisation de la base de donnees...
python -c "from app.core.database import init_db; init_db(); print('Base de donnees initialisee!')" >nul 2>&1

REM Démarrer le backend dans une nouvelle fenêtre
echo [BACKEND] Lancement du serveur backend sur http://localhost:8000
start "Virunga Backend" cmd /k "cd /d %BACKEND_PATH% && %VENV_PATH%\Scripts\activate.bat && echo ========================================================== && echo    VIRUNGA BACKEND API && echo ========================================================== && echo. && echo Backend API: http://localhost:8000 && echo Documentation: http://localhost:8000/docs && echo. && echo Appuyez sur Ctrl+C pour arreter && echo. && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

REM Attendre un peu pour que le backend démarre
timeout /t 3 /nobreak >nul

REM ==========================================
REM FRONTEND
REM ==========================================
echo.
echo [FRONTEND] Demarrage du frontend...
echo.

set "FRONTEND_PATH=%PROJECT_PATH%\frontend"

REM Vérifier si node_modules existe
if not exist "%FRONTEND_PATH%\node_modules" (
    echo [FRONTEND] Installation des dependances Node.js (premiere fois, cela peut prendre quelques minutes)...
    cd /d "%FRONTEND_PATH%"
    call npm install
)

REM Démarrer le frontend dans une nouvelle fenêtre
echo [FRONTEND] Lancement du serveur frontend sur http://localhost:3000
start "Virunga Frontend" cmd /k "cd /d %FRONTEND_PATH% && echo ========================================================== && echo    VIRUNGA FRONTEND && echo ========================================================== && echo. && echo Frontend: http://localhost:3000 && echo Mode Demo: http://localhost:3000/demo && echo Dashboard: http://localhost:3000/dashboard && echo. && echo Appuyez sur Ctrl+C pour arreter && echo. && npm run dev"

REM ==========================================
REM RÉSUMÉ
REM ==========================================
echo.
echo ==========================================================
echo    ^> SERVICES DEMARRES!
echo ==========================================================
echo.
echo URLs disponibles:
echo    • Mode Demo:    http://localhost:3000/demo
echo    • Dashboard:    http://localhost:3000/dashboard
echo    • Backend API:  http://localhost:8000/docs
echo.
echo Deux fenetres ont ete ouvertes:
echo    • Une pour le Backend (port 8000)
echo    • Une pour le Frontend (port 3000)
echo.
echo Pour arreter les services:
echo    • Fermez les deux fenetres ouvertes
echo    • Ou appuyez sur Ctrl+C dans chaque fenetre
echo.
pause
