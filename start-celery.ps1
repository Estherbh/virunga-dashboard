# Script pour démarrer Celery Worker
# Utilisation: .\start-celery.ps1

Write-Host "Démarrage du worker Celery..." -ForegroundColor Green

# Activer l'environnement virtuel
if (Test-Path "backend\venv\Scripts\Activate.ps1") {
    & backend\venv\Scripts\Activate.ps1
} elseif (Test-Path "backend\venv\bin\activate") {
    & backend/venv/bin/activate
} else {
    Write-Host "Environnement virtuel non trouvé. Veuillez l'installer d'abord." -ForegroundColor Red
    exit 1
}

# Démarrer le worker Celery
Write-Host "Lancement du worker Celery..." -ForegroundColor Yellow
celery -A app.core.celery_app worker --loglevel=info --concurrency=2

Write-Host "Worker Celery arrêté." -ForegroundColor Green