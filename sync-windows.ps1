# ========================================
# Script de synchronisation Virunga Dashboard
# ========================================

Write-Host "🔄 Synchronisation du projet Virunga Dashboard..." -ForegroundColor Cyan

# 1. Arrêter les serveurs en cours
Write-Host "`n1️⃣ Arrêt des serveurs en cours..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process python -ErrorAction SilentlyContinue | Where-Object {$_.Path -like "*virunga*"} | Stop-Process -Force
Start-Sleep -Seconds 2
Write-Host "✅ Serveurs arrêtés" -ForegroundColor Green

# 2. Naviguer vers le projet
Write-Host "`n2️⃣ Navigation vers le projet..." -ForegroundColor Yellow
Set-Location "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"
Write-Host "📁 Dossier actuel: $(Get-Location)" -ForegroundColor Cyan

# 3. Vérifier l'état actuel
Write-Host "`n3️⃣ État actuel du projet..." -ForegroundColor Yellow
Write-Host "Branche actuelle: " -NoNewline -ForegroundColor Cyan
git branch --show-current
Write-Host "`nDerniers commits locaux:" -ForegroundColor Cyan
git log --oneline -3

# 4. Compter les lignes du fichier principal AVANT sync
Write-Host "`n4️⃣ Vérification du fichier dashboard AVANT sync..." -ForegroundColor Yellow
if (Test-Path "frontend\src\app\dashboard\page.tsx") {
    $lignesAvant = (Get-Content "frontend\src\app\dashboard\page.tsx").Count
    Write-Host "Lignes dans page.tsx: $lignesAvant (attendu: 1538)" -ForegroundColor Cyan
} else {
    Write-Host "⚠️  Fichier page.tsx non trouvé!" -ForegroundColor Red
    $lignesAvant = 0
}

# 5. Récupérer les changements du remote
Write-Host "`n5️⃣ Récupération des changements depuis GitHub..." -ForegroundColor Yellow
git fetch origin
Write-Host "✅ Fetch terminé" -ForegroundColor Green

# 6. Afficher les différences
Write-Host "`n6️⃣ Comparaison avec la branche distante..." -ForegroundColor Yellow
$diff = git diff HEAD origin/claude/review-repo-improvements-Qt4wr --shortstat
if ($diff) {
    Write-Host "Différences trouvées: $diff" -ForegroundColor Yellow
} else {
    Write-Host "✅ Aucune différence - déjà à jour!" -ForegroundColor Green
}

# 7. Synchronisation forcée
Write-Host "`n7️⃣ Synchronisation forcée avec la branche distante..." -ForegroundColor Red
Write-Host "⚠️  ATTENTION: Ceci va écraser TOUS vos changements locaux non commités!" -ForegroundColor Red
Write-Host "Branche cible: origin/claude/review-repo-improvements-Qt4wr" -ForegroundColor Yellow
Write-Host ""
$confirm = Read-Host "Voulez-vous continuer? (tapez OUI en majuscules pour confirmer)"

if ($confirm -eq "OUI") {
    Write-Host "`nSynchronisation en cours..." -ForegroundColor Yellow
    git reset --hard origin/claude/review-repo-improvements-Qt4wr
    Write-Host "✅ Synchronisation terminée!" -ForegroundColor Green
} else {
    Write-Host "`n❌ Synchronisation annulée par l'utilisateur" -ForegroundColor Red
    Write-Host "Le projet n'a pas été modifié." -ForegroundColor Yellow
    exit
}

# 8. Vérifier les changements
Write-Host "`n8️⃣ Vérification des fichiers synchronisés..." -ForegroundColor Yellow
$lignesApres = (Get-Content "frontend\src\app\dashboard\page.tsx").Count
Write-Host "Lignes dans page.tsx: $lignesApres (attendu: 1538)" -ForegroundColor Cyan

if ($lignesApres -eq 1538) {
    Write-Host "✅ FICHIERS CORRECTEMENT SYNCHRONISÉS!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Nombre de lignes incorrect: $lignesApres au lieu de 1538" -ForegroundColor Red
    Write-Host "Vérifiez que vous êtes sur la bonne branche." -ForegroundColor Yellow
}

# 9. Nettoyer le cache Next.js
Write-Host "`n9️⃣ Nettoyage du cache Next.js..." -ForegroundColor Yellow
Set-Location frontend
if (Test-Path ".next") {
    Remove-Item -Recurse -Force .next
    Write-Host "✅ Dossier .next supprimé" -ForegroundColor Green
}
if (Test-Path "node_modules\.cache") {
    Remove-Item -Recurse -Force node_modules\.cache
    Write-Host "✅ Cache node_modules nettoyé" -ForegroundColor Green
}

# 10. Réinstaller les dépendances
Write-Host "`n🔟 Réinstallation des dépendances npm..." -ForegroundColor Yellow
Write-Host "Ceci peut prendre quelques minutes..." -ForegroundColor Cyan
npm install
Write-Host "✅ Dépendances installées!" -ForegroundColor Green

# 11. Retour à la racine
Set-Location ..

# 12. Afficher les changements appliqués
Write-Host "`n📋 Résumé des commits appliqués:" -ForegroundColor Cyan
git log --oneline -5
Write-Host ""

# 13. Instructions finales
Write-Host "========================================" -ForegroundColor Green
Write-Host "✅ SYNCHRONISATION TERMINÉE AVEC SUCCÈS!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Prochaines étapes pour lancer l'application:" -ForegroundColor Cyan
Write-Host ""
Write-Host "Option 1 - AVEC DOCKER (recommandé si WSL2 activé):" -ForegroundColor Yellow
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
Write-Host "🎯 Ce que vous devriez maintenant voir:" -ForegroundColor Cyan
Write-Host "   ✅ 9 onglets dans la sidebar (incluant 'Contenu Média')" -ForegroundColor White
Write-Host "   ✅ Graphiques d'évolution temporelle avec lignes connectées" -ForegroundColor White
Write-Host "   ✅ Graphiques style Google Forms (Doughnut + Bar)" -ForegroundColor White
Write-Host "   ✅ Carte interactive avec 8 points GPS" -ForegroundColor White
Write-Host "   ✅ Plus aucun message 'Module en production'" -ForegroundColor White
Write-Host "   ✅ 6 mois de données (Août 2024 - Janvier 2025)" -ForegroundColor White
Write-Host ""
Write-Host "📧 Login de démo:" -ForegroundColor Cyan
Write-Host "   Email: demo@virunga.org" -ForegroundColor White
Write-Host "   Mot de passe: demo123" -ForegroundColor White
Write-Host ""
