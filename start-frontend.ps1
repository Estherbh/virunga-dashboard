# ==========================================
# VIRUNGA DASHBOARD - START FRONTEND
# ==========================================

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   VIRUNGA FRONTEND - DEMARRAGE" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# Aller dans le dossier frontend
Set-Location frontend

# Verifier si node_modules existe
If (!(Test-Path "node_modules")) {
    Write-Host "[!] Installation des dependances (premiere fois)..." -ForegroundColor Yellow
    npm install
}

# Lancer le serveur de developpement
Write-Host ""
Write-Host "Lancement du serveur frontend..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Frontend disponible sur: http://localhost:3000" -ForegroundColor Green
Write-Host "Page de login: http://localhost:3000/login" -ForegroundColor Green
Write-Host ""
Write-Host "Appuyez sur Ctrl+C pour arreter le serveur" -ForegroundColor Yellow
Write-Host ""

# Lancer Next.js
npm run dev
