# ==========================================
# VIRUNGA DASHBOARD - START SANS DOCKER
# ==========================================

# Chemin complet du projet
$PROJECT_PATH = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   VIRUNGA DASHBOARD - DEMARRAGE SANS DOCKER" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Chemin du projet: $PROJECT_PATH" -ForegroundColor Gray
Write-Host ""

# Vérifier que le chemin existe
if (!(Test-Path $PROJECT_PATH)) {
    Write-Host "[ERREUR] Le chemin du projet n'existe pas!" -ForegroundColor Red
    Write-Host "Chemin attendu: $PROJECT_PATH" -ForegroundColor Yellow
    exit 1
}

# Changer vers le répertoire du projet
Set-Location $PROJECT_PATH

# ==========================================
# BACKEND
# ==========================================
Write-Host "[BACKEND] Démarrage du backend..." -ForegroundColor Yellow
Write-Host ""

$backendPath = Join-Path $PROJECT_PATH "backend"

# Vérifier si venv existe
$venvPath = Join-Path $backendPath "venv"
if (!(Test-Path $venvPath)) {
    Write-Host "[BACKEND] Création de l'environnement virtuel..." -ForegroundColor Yellow
    Set-Location $backendPath
    python -m venv venv
}

# Activer venv et installer dépendances si nécessaire
Set-Location $backendPath
& "$venvPath\Scripts\Activate.ps1"

# Vérifier si les dépendances sont installées
if (!(Test-Path "$venvPath\Lib\site-packages\fastapi")) {
    Write-Host "[BACKEND] Installation des dépendances Python..." -ForegroundColor Yellow
    pip install -r requirements.txt
}

# Initialiser la base de données
Write-Host "[BACKEND] Initialisation de la base de données..." -ForegroundColor Yellow
python -c "from app.core.database import init_db; init_db(); print('Base de données initialisée!')" 2>&1 | Out-Null

# Démarrer le backend dans une nouvelle fenêtre PowerShell
Write-Host "[BACKEND] Lancement du serveur backend sur http://localhost:8000" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; .\venv\Scripts\Activate.ps1; Write-Host '==========================================================' -ForegroundColor Cyan; Write-Host '   VIRUNGA BACKEND API' -ForegroundColor Cyan; Write-Host '==========================================================' -ForegroundColor Cyan; Write-Host ''; Write-Host 'Backend API: http://localhost:8000' -ForegroundColor Green; Write-Host 'Documentation: http://localhost:8000/docs' -ForegroundColor Green; Write-Host ''; Write-Host 'Appuyez sur Ctrl+C pour arrêter' -ForegroundColor Yellow; Write-Host ''; python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

# Attendre un peu pour que le backend démarre
Start-Sleep -Seconds 3

# ==========================================
# FRONTEND
# ==========================================
Write-Host ""
Write-Host "[FRONTEND] Démarrage du frontend..." -ForegroundColor Yellow
Write-Host ""

$frontendPath = Join-Path $PROJECT_PATH "frontend"

# Vérifier si node_modules existe
$nodeModulesPath = Join-Path $frontendPath "node_modules"
if (!(Test-Path $nodeModulesPath)) {
    Write-Host "[FRONTEND] Installation des dépendances Node.js (première fois, cela peut prendre quelques minutes)..." -ForegroundColor Yellow
    Set-Location $frontendPath
    npm install
}

# Démarrer le frontend dans une nouvelle fenêtre PowerShell
Write-Host "[FRONTEND] Lancement du serveur frontend sur http://localhost:3000" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendPath'; Write-Host '==========================================================' -ForegroundColor Cyan; Write-Host '   VIRUNGA FRONTEND' -ForegroundColor Cyan; Write-Host '==========================================================' -ForegroundColor Cyan; Write-Host ''; Write-Host 'Frontend: http://localhost:3000' -ForegroundColor Green; Write-Host 'Mode Démo: http://localhost:3000/demo' -ForegroundColor Green; Write-Host 'Dashboard: http://localhost:3000/dashboard' -ForegroundColor Green; Write-Host ''; Write-Host 'Appuyez sur Ctrl+C pour arrêter' -ForegroundColor Yellow; Write-Host ''; npm run dev"

# ==========================================
# RÉSUMÉ
# ==========================================
Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "   ✅ SERVICES DÉMARRÉS!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "📊 URLs disponibles:" -ForegroundColor Cyan
Write-Host "   • Mode Démo:    http://localhost:3000/demo" -ForegroundColor White
Write-Host "   • Dashboard:    http://localhost:3000/dashboard" -ForegroundColor White
Write-Host "   • Backend API:  http://localhost:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "💡 Deux fenêtres PowerShell ont été ouvertes:" -ForegroundColor Yellow
Write-Host "   • Une pour le Backend (port 8000)" -ForegroundColor Gray
Write-Host "   • Une pour le Frontend (port 3000)" -ForegroundColor Gray
Write-Host ""
Write-Host "🛑 Pour arrêter les services:" -ForegroundColor Yellow
Write-Host "   • Fermez les deux fenêtres PowerShell" -ForegroundColor Gray
Write-Host "   • Ou appuyez sur Ctrl+C dans chaque fenêtre" -ForegroundColor Gray
Write-Host ""
Write-Host "Appuyez sur une touche pour fermer cette fenêtre..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
