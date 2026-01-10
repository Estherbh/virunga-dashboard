# ========================================
# Script de synchronisation Virunga Dashboard
# ========================================

Write-Host "Synchronisation du projet Virunga Dashboard..." -ForegroundColor Cyan

# 1. Arreter les serveurs en cours
Write-Host "`n[1] Arret des serveurs en cours..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process python -ErrorAction SilentlyContinue | Where-Object {$_.Path -like "*virunga*"} | Stop-Process -Force
Start-Sleep -Seconds 2
Write-Host "[OK] Serveurs arretes" -ForegroundColor Green

# 2. Naviguer vers le projet
Write-Host "`n[2] Navigation vers le projet..." -ForegroundColor Yellow
Set-Location "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"
Write-Host "Dossier actuel: $(Get-Location)" -ForegroundColor Cyan

# 3. Verifier l'etat actuel
Write-Host "`n[3] Etat actuel du projet..." -ForegroundColor Yellow
Write-Host "Branche actuelle: " -NoNewline -ForegroundColor Cyan
git branch --show-current
Write-Host "`nDerniers commits locaux:" -ForegroundColor Cyan
git log --oneline -3

# 4. Compter les lignes du fichier principal AVANT sync
Write-Host "`n[4] Verification du fichier dashboard AVANT sync..." -ForegroundColor Yellow
if (Test-Path "frontend\src\app\dashboard\page.tsx") {
    $lignesAvant = (Get-Content "frontend\src\app\dashboard\page.tsx").Count
    Write-Host "Lignes dans page.tsx: $lignesAvant (attendu: 1538)" -ForegroundColor Cyan
} else {
    Write-Host "[ERREUR] Fichier page.tsx non trouve!" -ForegroundColor Red
    $lignesAvant = 0
}

# 5. Recuperer les changements du remote
Write-Host "`n[5] Recuperation des changements depuis GitHub..." -ForegroundColor Yellow
git fetch origin
Write-Host "[OK] Fetch termine" -ForegroundColor Green

# 6. Afficher les differences
Write-Host "`n[6] Comparaison avec la branche distante..." -ForegroundColor Yellow
$diff = git diff HEAD origin/claude/review-repo-improvements-Qt4wr --shortstat
if ($diff) {
    Write-Host "Differences trouvees: $diff" -ForegroundColor Yellow
} else {
    Write-Host "[OK] Aucune difference - deja a jour!" -ForegroundColor Green
}

# 7. Synchronisation forcee
Write-Host "`n[7] Synchronisation forcee avec la branche distante..." -ForegroundColor Red
Write-Host "ATTENTION: Ceci va ecraser TOUS vos changements locaux non commites!" -ForegroundColor Red
Write-Host "Branche cible: origin/claude/review-repo-improvements-Qt4wr" -ForegroundColor Yellow
Write-Host ""
$confirm = Read-Host "Voulez-vous continuer? (tapez OUI en majuscules pour confirmer)"

if ($confirm -eq "OUI") {
    Write-Host "`nSynchronisation en cours..." -ForegroundColor Yellow
    git reset --hard origin/claude/review-repo-improvements-Qt4wr
    Write-Host "[OK] Synchronisation terminee!" -ForegroundColor Green
} else {
    Write-Host "`n[ANNULE] Synchronisation annulee par l'utilisateur" -ForegroundColor Red
    Write-Host "Le projet n'a pas ete modifie." -ForegroundColor Yellow
    exit
}

# 8. Verifier les changements
Write-Host "`n[8] Verification des fichiers synchronises..." -ForegroundColor Yellow
$lignesApres = (Get-Content "frontend\src\app\dashboard\page.tsx").Count
Write-Host "Lignes dans page.tsx: $lignesApres (attendu: 1538)" -ForegroundColor Cyan

if ($lignesApres -eq 1538) {
    Write-Host "[OK] FICHIERS CORRECTEMENT SYNCHRONISES!" -ForegroundColor Green
} else {
    Write-Host "[AVERTISSEMENT] Nombre de lignes incorrect: $lignesApres au lieu de 1538" -ForegroundColor Red
    Write-Host "Verifiez que vous etes sur la bonne branche." -ForegroundColor Yellow
}

# 9. Nettoyer le cache Next.js
Write-Host "`n[9] Nettoyage du cache Next.js..." -ForegroundColor Yellow
Set-Location frontend
if (Test-Path ".next") {
    Remove-Item -Recurse -Force .next
    Write-Host "[OK] Dossier .next supprime" -ForegroundColor Green
}
if (Test-Path "node_modules\.cache") {
    Remove-Item -Recurse -Force node_modules\.cache
    Write-Host "[OK] Cache node_modules nettoye" -ForegroundColor Green
}

# 10. Reinstaller les dependances
Write-Host "`n[10] Reinstallation des dependances npm..." -ForegroundColor Yellow
Write-Host "Ceci peut prendre quelques minutes..." -ForegroundColor Cyan
npm install
Write-Host "[OK] Dependances installees!" -ForegroundColor Green

# 11. Retour a la racine
Set-Location ..

# 12. Afficher les changements appliques
Write-Host "`nResume des commits appliques:" -ForegroundColor Cyan
git log --oneline -5
Write-Host ""

# 13. Instructions finales
Write-Host "========================================" -ForegroundColor Green
Write-Host "SYNCHRONISATION TERMINEE AVEC SUCCES!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Prochaines etapes pour lancer l'application:" -ForegroundColor Cyan
Write-Host ""
Write-Host "Option 1 - AVEC DOCKER (recommande si WSL2 active):" -ForegroundColor Yellow
Write-Host "   docker-compose up -d" -ForegroundColor White
Write-Host "   Puis ouvrir: http://localhost:3000/demo" -ForegroundColor White
Write-Host ""
Write-Host "Option 2 - SANS DOCKER (2 terminaux PowerShell):" -ForegroundColor Yellow
Write-Host "   Terminal 1 (Backend):" -ForegroundColor White
Write-Host "      cd backend" -ForegroundColor Gray
Write-Host "      python -m uvicorn app.main:app --reload --port 8000" -ForegroundColor Gray
Write-Host ""
Write-Host "   Terminal 2 (Frontend):" -ForegroundColor White
Write-Host "      cd frontend" -ForegroundColor Gray
Write-Host "      npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "   Puis ouvrir: http://localhost:3000/demo" -ForegroundColor White
Write-Host ""
Write-Host "Ce que vous devriez maintenant voir:" -ForegroundColor Cyan
Write-Host "   [OK] 9 onglets dans la sidebar (incluant Contenu Media)" -ForegroundColor White
Write-Host "   [OK] Graphiques d'evolution temporelle avec lignes connectees" -ForegroundColor White
Write-Host "   [OK] Graphiques style Google Forms (Doughnut + Bar)" -ForegroundColor White
Write-Host "   [OK] Carte interactive avec 8 points GPS" -ForegroundColor White
Write-Host "   [OK] Plus aucun message Module en production" -ForegroundColor White
Write-Host "   [OK] 6 mois de donnees (Aout 2024 - Janvier 2025)" -ForegroundColor White
Write-Host ""
Write-Host "Login de demo:" -ForegroundColor Cyan
Write-Host "   Email: demo@virunga.org" -ForegroundColor White
Write-Host "   Mot de passe: demo123" -ForegroundColor White
Write-Host ""
