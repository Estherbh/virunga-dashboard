@echo off
echo ========================================
echo VIRUNGA - SETUP SANS DOCKER
echo ========================================
echo.

echo [INFO] Cette version utilise SQLite au lieu de PostgreSQL
echo        (Parfait pour tester sans Docker!)
echo.

REM Vérifier .env
if not exist ".env" (
    echo [ERREUR] Fichier .env non trouve!
    echo Cree-le d'abord.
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
    set /p continue="As-tu deja ajoute ta cle? (O/N): "
    if /i not "%continue%"=="O" (
        echo.
        echo Ajoute ta cle d'abord dans .env
        pause
        exit /b 1
    )
)

echo [OK] Cle Gemini configuree
echo.

REM Modifier la config pour utiliser SQLite
echo Configuration de SQLite...
cd backend

REM Créer un fichier de config SQLite
echo DATABASE_URL=sqlite:///./virunga.db > .env.local
echo [OK] SQLite configure

REM Créer environnement virtuel Python
echo.
echo Creation de l'environnement Python...
if not exist "venv" (
    python -m venv venv
)
call venv\Scripts\activate.bat
pip install -q -r requirements.txt

REM Initialiser la base SQLite
echo.
echo Initialisation de la base de donnees SQLite...
python -c "from app.core.database import init_db; init_db(); print('Base de donnees creee!')"

deactivate
cd ..

echo.
echo ========================================
echo [OK] Setup termine!
echo ========================================
echo.
echo La base de donnees SQLite est creee dans:
echo   backend\virunga.db
echo.
echo Prochaine etape:
echo   Lance: test-no-docker.bat
echo.
pause
