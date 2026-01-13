# ==========================================
# FIX SQLALCHEMY COMPATIBILITY WITH PYTHON 3.14
# ==========================================

$PROJECT_PATH = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"
$BACKEND_PATH = Join-Path $PROJECT_PATH "backend"
$VENV_PATH = Join-Path $BACKEND_PATH "venv"

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   CORRECTION SQLALCHEMY POUR PYTHON 3.14" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# Aller dans le dossier backend
Set-Location $BACKEND_PATH

# Activer l'environnement virtuel
Write-Host "[1/3] Activation de l'environnement virtuel..." -ForegroundColor Yellow
& "$VENV_PATH\Scripts\Activate.ps1"

# Mettre à jour SQLAlchemy vers une version compatible avec Python 3.14
Write-Host "[2/3] Mise à jour de SQLAlchemy..." -ForegroundColor Yellow
pip install --upgrade sqlalchemy alembic

# Vérifier la version installée
Write-Host "[3/3] Vérification de l'installation..." -ForegroundColor Yellow
$sqlalchemyVersion = python -c "import sqlalchemy; print(sqlalchemy.__version__)"
Write-Host "SQLAlchemy version: $sqlalchemyVersion" -ForegroundColor Gray

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "   ✅ MISE À JOUR TERMINÉE!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Test de l'import SQLAlchemy..." -ForegroundColor Yellow

# Tester l'import
python -c "from sqlalchemy import create_engine; print('✅ SQLAlchemy fonctionne correctement!')"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Problème résolu! Vous pouvez maintenant initialiser la base de données." -ForegroundColor Green
    Write-Host ""
    Write-Host "Commandes suivantes:" -ForegroundColor Cyan
    Write-Host "  python -c `"from app.core.database import init_db; init_db(); print('✅ Base de données initialisée!')`"" -ForegroundColor White
    Write-Host "  python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "❌ Le problème persiste. Essayons une version spécifique..." -ForegroundColor Red
    Write-Host ""
    Write-Host "Installation de SQLAlchemy 2.0.36 (dernière version 2.0.x)..." -ForegroundColor Yellow
    pip install --force-reinstall sqlalchemy==2.0.36
    python -c "from sqlalchemy import create_engine; print('✅ SQLAlchemy fonctionne!')"
}

Write-Host ""
pause
