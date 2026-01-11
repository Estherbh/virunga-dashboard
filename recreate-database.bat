@echo off
echo ========================================
echo RECRÉATION BASE DE DONNÉES SQLITE
echo ========================================
echo.
echo [INFO] Ceci va supprimer l'ancienne base et la recréer avec les nouveaux champs
echo.

set /p confirm="Continuer? (O/N): "
if /i not "%confirm%"=="O" (
    echo Operation annulee.
    pause
    exit /b
)

echo.
echo 1. Suppression ancienne base...
cd backend
if exist virunga.db (
    del virunga.db
    echo    [OK] Ancienne base supprimee
) else (
    echo    [INFO] Pas de base existante
)

echo.
echo 2. Activation environnement Python...
call venv\Scripts\activate.bat

echo.
echo 3. Creation nouvelle base avec les nouveaux champs...
python -c "from app.core.database import Base, engine; Base.metadata.create_all(bind=engine); print('[OK] Tables creees')"

echo.
echo 4. Verification des tables...
python -c "from sqlalchemy import inspect; from app.core.database import engine; inspector = inspect(engine); tables = inspector.get_table_names(); print(f'[OK] {len(tables)} tables: {', '.join(tables)}')"

cd ..

echo.
echo ========================================
echo [OK] Base de donnees recree!
echo ========================================
echo.
echo Nouveaux champs NewsletterSubscriber:
echo   - nom
echo   - organisation
echo   - secteur_interet
echo.
echo Tu peux maintenant tester la landing page!
echo.
pause
