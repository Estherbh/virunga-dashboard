@echo off
setlocal EnableDelayedExpansion

echo ========================================
echo VIRUNGA - TEST COMPLET SANS DOCKER
echo ========================================
echo.
echo [INFO] Version SQLite (pas besoin de Docker!)
echo.

REM Créer le dossier logs
if not exist "logs" mkdir logs

echo Demarrage des services...
echo.

REM Backend avec SQLite
echo 1. Backend (FastAPI avec SQLite)...
cd backend
if not exist "venv" (
    python -m venv venv
)
call venv\Scripts\activate.bat
pip install -q -r requirements.txt

REM Modifier temporairement pour utiliser SQLite
set OLD_DATABASE_URL=%DATABASE_URL%
set DATABASE_URL=sqlite:///./virunga.db

start /B cmd /c "uvicorn app.main:app --host 0.0.0.0 --port 8000 > ..\logs\backend.log 2>&1"
deactivate
cd ..
timeout /t 2 /nobreak >nul
echo    [OK] Backend demarre (SQLite)

REM Ora AI
echo 2. Ora AI (FastAPI)...
cd ora-ai-assistant
if not exist "venv" (
    python -m venv venv
)
call venv\Scripts\activate.bat
pip install -q -r requirements.txt
start /B cmd /c "uvicorn api.main:app --host 0.0.0.0 --port 8001 > ..\logs\ora.log 2>&1"
deactivate
cd ..
timeout /t 2 /nobreak >nul
echo    [OK] Ora AI demarre

REM Frontend
echo 3. Frontend (Next.js)...
cd frontend
call npm install
start /B cmd /c "npm run dev > ..\logs\frontend.log 2>&1"
cd ..
echo    [OK] Frontend demarre

echo.
echo Attente du demarrage complet (30 secondes)...
timeout /t 30 /nobreak >nul

echo.
echo ========================================
echo TESTS DES SERVICES
echo ========================================
echo.

REM Tester Backend
echo Test Backend...
curl -s http://localhost:8000/health >nul 2>&1
if errorlevel 1 (
    echo [ERREUR] Backend non accessible
    echo Verifie logs\backend.log
) else (
    echo [OK] Backend accessible
)

REM Tester Ora
echo Test Ora AI...
curl -s http://localhost:8001/health >nul 2>&1
if errorlevel 1 (
    echo [ERREUR] Ora AI non accessible
    echo Verifie logs\ora.log
) else (
    echo [OK] Ora AI accessible
)

REM Tester Frontend
echo Test Frontend...
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo [ERREUR] Frontend non accessible
    echo Verifie logs\frontend.log
) else (
    echo [OK] Frontend accessible
)

echo.
echo ========================================
echo TESTS API NEWSLETTER
echo ========================================
echo.

REM Test 1: Inscription
echo Test 1: Inscription Newsletter...
curl -s -X POST http://localhost:8000/api/v1/newsletter/subscribe -H "Content-Type: application/json" -d "{\"email\":\"test@virunga.org\",\"prenom\":\"Test\",\"nom\":\"User\"}" > logs\test1.json
findstr /C:"test@virunga.org" logs\test1.json >nul
if errorlevel 1 (
    echo [ERREUR] Inscription echouee
    type logs\test1.json
) else (
    echo [OK] Inscription reussie
)

REM Test 2: Liste abonnés
echo Test 2: Liste des abonnes...
curl -s http://localhost:8000/api/v1/newsletter/subscribers > logs\test2.json
findstr /C:"test@virunga.org" logs\test2.json >nul
if errorlevel 1 (
    echo [ATTENTION] Abonne non trouve (normal si premiere execution)
) else (
    echo [OK] Abonne trouve
)

REM Test 3: Création campagne
echo Test 3: Creation de campagne...
curl -s -X POST http://localhost:8000/api/v1/newsletter/campaigns -H "Content-Type: application/json" -d "{\"titre\":\"Test Campaign\",\"sujet\":\"Newsletter Test\",\"theme\":\"Conservation\",\"contenu\":\"<p>Test</p>\",\"created_by\":\"admin@virunga.org\"}" > logs\test3.json
findstr /C:"Test Campaign" logs\test3.json >nul
if errorlevel 1 (
    echo [ERREUR] Creation echouee
    type logs\test3.json
) else (
    echo [OK] Campagne creee
)

REM Test 4: Stats
echo Test 4: Statistiques...
curl -s http://localhost:8000/api/v1/newsletter/stats > logs\test4.json
findstr /C:"total_subscribers" logs\test4.json >nul
if errorlevel 1 (
    echo [ERREUR] Stats non disponibles
) else (
    echo [OK] Stats OK
)

echo.
echo ========================================
echo TEST ORA AI
echo ========================================
echo.

echo Test: Conversation avec Ora...
curl -s -X POST http://localhost:8001/api/v1/chat -H "Content-Type: application/json" -d "{\"message\":\"Bonjour Ora!\",\"context\":{}}" > logs\test_ora.json
findstr /C:"response" logs\test_ora.json >nul
if errorlevel 1 (
    echo [ERREUR] Ora ne repond pas
    echo Verifie ta cle Gemini dans .env
    type logs\test_ora.json
) else (
    echo [OK] Ora repond!
)

echo.
echo ========================================
echo RESUME
echo ========================================
echo.
echo [INFO] Base de donnees: SQLite (backend\virunga.db)
echo        Pas besoin de Docker!
echo.
echo Services demarres:
echo   - Backend:  http://localhost:8000
echo   - Ora AI:   http://localhost:8001
echo   - Frontend: http://localhost:3000
echo.
echo Logs:
echo   - Backend:  logs\backend.log
echo   - Ora:      logs\ora.log
echo   - Frontend: logs\frontend.log
echo.
echo Pages a tester:
echo   1. Dashboard:             http://localhost:3000/dashboard
echo   2. Newsletter Subscribe:  http://localhost:3000/newsletter/subscribe
echo   3. Newsletter Create:     http://localhost:3000/newsletter/create
echo   4. API Docs Backend:      http://localhost:8000/docs
echo   5. API Docs Ora:          http://localhost:8001/docs
echo.
echo Pour arreter:
echo   Lance: stop-services.bat
echo.
echo ========================================
echo [OK] Tout est pret! Teste dans ton navigateur.
echo ========================================
echo.
pause
