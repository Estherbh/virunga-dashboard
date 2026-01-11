# ==========================================
# VIRUNGA DASHBOARD - START BACKEND
# ==========================================

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   VIRUNGA BACKEND - DEMARRAGE" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# Aller dans le dossier backend
Set-Location backend

# Activer l'environnement virtuel
Write-Host "[1/3] Activation de l'environnement virtuel..." -ForegroundColor Yellow
.\venv\Scripts\Activate.ps1

# Initialiser la base de données
Write-Host "[2/3] Initialisation de la base de donnees..." -ForegroundColor Yellow
python -c "from app.core.database import init_db; init_db(); print('Base de donnees initialisee!')"

# Lancer le serveur
Write-Host "[3/3] Lancement du serveur backend..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Backend API disponible sur: http://localhost:8000" -ForegroundColor Green
Write-Host "Documentation API: http://localhost:8000/docs" -ForegroundColor Green
Write-Host ""
Write-Host "Appuyez sur Ctrl+C pour arreter le serveur" -ForegroundColor Yellow
Write-Host ""

# Lancer uvicorn
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
