@echo off
echo ========================================
echo VIRUNGA DASHBOARD - SETUP WINDOWS
echo ========================================
echo.

REM Vérifier si Docker Desktop est lancé
docker ps >nul 2>&1
if errorlevel 1 (
    echo [ERREUR] Docker Desktop n'est pas lance!
    echo.
    echo Merci de:
    echo   1. Lancer Docker Desktop
    echo   2. Attendre qu'il soit pret
    echo   3. Relancer ce script
    pause
    exit /b 1
)

echo [OK] Docker Desktop est pret
echo.

REM Vérifier le fichier .env
if not exist ".env" (
    echo [ERREUR] Fichier .env non trouve!
    echo Cree-le d'abord avec le contenu fourni.
    pause
    exit /b 1
)

echo [OK] Fichier .env existe
echo.

REM Vérifier la clé Gemini
findstr /C:"METS-TA-CLE-ICI" .env >nul
if not errorlevel 1 (
    echo [ATTENTION] Tu dois ajouter ta cle Gemini!
    echo.
    echo 1. Va sur: https://makersuite.google.com/app/apikey
    echo 2. Cree une cle API
    echo 3. Edite .env avec notepad
    echo 4. Remplace METS-TA-CLE-ICI par ta cle
    echo.
    set /p continue="As-tu deja ajoute ta cle? (O/N): "
    if /i not "%continue%"=="O" (
        echo.
        echo Ajoute ta cle d'abord, puis relance ce script.
        pause
        exit /b 1
    )
)

echo [OK] Cle Gemini configuree
echo.

REM Démarrer PostgreSQL et Redis
echo Demarrage de PostgreSQL et Redis...
docker-compose up -d postgres redis

REM Attendre que PostgreSQL soit prêt
echo.
echo Attente du demarrage de PostgreSQL (10 secondes)...
timeout /t 10 /nobreak >nul

REM Tester PostgreSQL
docker-compose exec -T postgres pg_isready -U virunga >nul 2>&1
if errorlevel 1 (
    echo [ERREUR] PostgreSQL n'a pas demarre correctement
    echo.
    echo Verifie les logs Docker:
    echo   docker-compose logs postgres
    pause
    exit /b 1
)

echo [OK] PostgreSQL est pret!
echo.

REM Créer un environnement virtuel Python pour le backend
echo Creation de l'environnement Python pour le backend...
cd backend
if not exist "venv" (
    python -m venv venv
)
call venv\Scripts\activate.bat
pip install -q -r requirements.txt

REM Initialiser la base de données
echo.
echo Initialisation de la base de donnees...
python scripts\init_db.py
deactivate
cd ..

echo.
echo ========================================
echo [OK] Setup termine!
echo ========================================
echo.
echo Prochaine etape:
echo   Lance: test-all.bat
echo.
pause
