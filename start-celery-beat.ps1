# Script pour démarrer Celery Beat (scheduler)
# Utilisation: .\start-celery-beat.ps1

Write-Host "Démarrage du scheduler Celery Beat..." -ForegroundColor Green

# Activer l'environnement virtuel
if (Test-Path "backend\venv\Scripts\Activate.ps1") {
    & backend\venv\Scripts\Activate.ps1
} elseif (Test-Path "backend\venv\bin\activate") {
    & backend/venv/bin/activate
} else {
    Write-Host "Environnement virtuel non trouvé. Veuillez l'installer d'abord." -ForegroundColor Red
    exit 1
}

# Démarrer Celery Beat
Write-Host "Lancement du scheduler Celery Beat..." -ForegroundColor Yellow
celery -A app.core.celery_app beat --loglevel=info --scheduler django_celery_beat.schedulers:DatabaseScheduler

Write-Host "Scheduler Celery Beat arrêté." -ForegroundColor Green