# ==========================================
# VIRUNGA DASHBOARD - SETUP DATABASE
# ==========================================

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   CONFIGURATION BASE DE DONNEES POSTGRESQL" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# Chercher PostgreSQL
Write-Host "[1/4] Recherche de PostgreSQL..." -ForegroundColor Yellow

$pgPaths = @(
    "C:\Program Files\PostgreSQL\17\bin",
    "C:\Program Files\PostgreSQL\16\bin",
    "C:\Program Files\PostgreSQL\15\bin",
    "C:\Program Files\PostgreSQL\14\bin",
    "C:\Program Files (x86)\PostgreSQL\17\bin",
    "C:\Program Files (x86)\PostgreSQL\16\bin",
    "C:\Program Files (x86)\PostgreSQL\15\bin"
)

$psqlPath = $null
foreach ($path in $pgPaths) {
    if (Test-Path "$path\psql.exe") {
        $psqlPath = $path
        Write-Host "   PostgreSQL trouve dans: $path" -ForegroundColor Green
        break
    }
}

if ($null -eq $psqlPath) {
    Write-Host ""
    Write-Host "[X] PostgreSQL n'a pas ete trouve." -ForegroundColor Red
    Write-Host ""
    Write-Host "Veuillez:" -ForegroundColor Yellow
    Write-Host "1. Verifier que PostgreSQL est bien installe"
    Write-Host "2. Ou indiquer manuellement le chemin vers psql.exe"
    Write-Host ""
    Write-Host "Exemple de commande manuelle pour creer la base:" -ForegroundColor Cyan
    Write-Host '  & "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "CREATE DATABASE virunga_db;"'
    Write-Host ""
    Exit
}

# Ajouter au PATH temporairement
$env:Path += ";$psqlPath"

Write-Host ""
Write-Host "[2/4] Creation de la base de donnees..." -ForegroundColor Yellow
Write-Host "   (Un mot de passe vous sera demande - celui defini lors de l'installation)" -ForegroundColor Gray
Write-Host ""

# Créer la base de données
& "$psqlPath\psql.exe" -U postgres -c "CREATE DATABASE virunga_db;" 2>$null

if ($LASTEXITCODE -eq 0) {
    Write-Host "   Base de donnees 'virunga_db' creee!" -ForegroundColor Green
}
else {
    Write-Host "   Base existe deja ou erreur (c'est OK si elle existe)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "[3/4] Creation de l'utilisateur..." -ForegroundColor Yellow

& "$psqlPath\psql.exe" -U postgres -c "CREATE USER virunga WITH PASSWORD 'virunga123';" 2>$null
& "$psqlPath\psql.exe" -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE virunga_db TO virunga;" 2>$null

Write-Host "   Utilisateur 'virunga' configure!" -ForegroundColor Green

Write-Host ""
Write-Host "[4/4] Mise a jour du fichier .env..." -ForegroundColor Yellow

# Mettre à jour le .env
$envContent = Get-Content .env -Raw
$envContent = $envContent -replace 'DATABASE_URL=.*', 'DATABASE_URL=postgresql://virunga:virunga123@localhost:5432/virunga_db'
$envContent | Set-Content .env

Write-Host "   Fichier .env mis a jour!" -ForegroundColor Green

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "   [OK] CONFIGURATION TERMINEE !" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "PROCHAINES ETAPES:" -ForegroundColor Cyan
Write-Host "1. Arretez le backend (Ctrl+C dans le terminal du backend)"
Write-Host "2. Relancez-le avec: .\start-backend.ps1"
Write-Host ""
Write-Host "Le backend utilisera maintenant PostgreSQL au lieu de SQLite!"
Write-Host ""
