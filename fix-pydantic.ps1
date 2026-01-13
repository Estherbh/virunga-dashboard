# ==========================================
# FIX PYDANTIC CORE ERROR
# ==========================================

$PROJECT_PATH = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"
$BACKEND_PATH = Join-Path $PROJECT_PATH "backend"
$VENV_PATH = Join-Path $BACKEND_PATH "venv"

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   CORRECTION DU PROBLÈME PYDANTIC_CORE" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# Aller dans le dossier backend
Set-Location $BACKEND_PATH

# Activer l'environnement virtuel
Write-Host "[1/4] Activation de l'environnement virtuel..." -ForegroundColor Yellow
& "$VENV_PATH\Scripts\Activate.ps1"

# Vérifier la version de Python
Write-Host "[2/4] Vérification de la version Python..." -ForegroundColor Yellow
$pythonVersion = python --version
Write-Host "Version Python: $pythonVersion" -ForegroundColor Gray

# Désinstaller pydantic et pydantic-core
Write-Host "[3/4] Désinstallation de pydantic et pydantic-core..." -ForegroundColor Yellow
pip uninstall -y pydantic pydantic-core pydantic-settings 2>&1 | Out-Null

# Réinstaller pydantic avec mise à jour de pip et wheel
Write-Host "[4/4] Réinstallation de pydantic (cela peut prendre quelques minutes)..." -ForegroundColor Yellow
pip install --upgrade pip wheel setuptools
pip install --no-cache-dir pydantic==2.5.3
pip install --no-cache-dir pydantic-core
pip install --no-cache-dir pydantic-settings==2.1.0

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "   ✅ RÉINSTALLATION TERMINÉE!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Test de l'import..." -ForegroundColor Yellow

# Tester l'import
python -c "import pydantic; import pydantic_core; print('✅ pydantic et pydantic_core fonctionnent correctement!')"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Problème résolu! Vous pouvez maintenant démarrer le backend." -ForegroundColor Green
    Write-Host ""
    Write-Host "Pour démarrer le backend:" -ForegroundColor Cyan
    Write-Host "  python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "❌ Le problème persiste. Essayons une autre solution..." -ForegroundColor Red
    Write-Host ""
    Write-Host "Réinstallation complète de toutes les dépendances..." -ForegroundColor Yellow
    pip install --force-reinstall --no-cache-dir -r requirements.txt
}

Write-Host ""
pause
