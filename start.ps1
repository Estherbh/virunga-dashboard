# ==========================================
# VIRUNGA DASHBOARD - WINDOWS START SCRIPT
# ==========================================
# Usage: .\start.ps1

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   VIRUNGA DASHBOARD - WINDOWS DOCKER START" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Verification de Docker
If (!(Get-Command "docker" -ErrorAction SilentlyContinue)) {
    Write-Host "[X] Erreur: Docker n'est pas installe." -ForegroundColor Red
    Write-Host "Veuillez installer Docker Desktop."
    Exit
}

$dockerInfo = docker info 2>&1
If ($LASTEXITCODE -ne 0) {
    Write-Host "[!] Docker n'est pas lance." -ForegroundColor Yellow
    Write-Host ">>> Tentative de lancement de Docker Desktop..." -ForegroundColor Cyan
    
    $dockerPath = "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    If (Test-Path $dockerPath) {
        Start-Process $dockerPath
        Write-Host ">>> Docker Desktop lance. Veuillez patienter pendant le demarrage du moteur (env. 30-60 sec)..." -ForegroundColor Cyan
        
        # Boucle d'attente (max 2 minutes)
        $retries = 0
        While ($retries -lt 24) {
            Start-Sleep -Seconds 5
            $dockerInfo = docker info 2>&1
            If ($LASTEXITCODE -eq 0) {
                Write-Host "[OK] Docker est pret !" -ForegroundColor Green
                Break
            }
            Write-Host "." -NoNewline
            $retries++
        }
        Write-Host ""
        
        If ($retries -eq 24) {
            Write-Host "[X] Docker met trop de temps a demarrer. Veuillez le verifier manuellement." -ForegroundColor Red
            Exit
        }
    } Only {
        Write-Host "[X] Impossible de trouver l'executable Docker. Lancez-le manuellement." -ForegroundColor Red
        Exit
    }
}

# 2. Gestion du fichier .env
If (!(Test-Path ".env")) {
    Write-Host "[!] Fichier .env non trouve." -ForegroundColor Yellow
    If (Test-Path ".env.example") {
        Copy-Item ".env.example" -Destination ".env"
        Write-Host "[OK] Fichier .env cree a partir de .env.example" -ForegroundColor Green
        Write-Host "[!] IMPORTANT : Si vous avez des vraies cles API, mettez-les dans le fichier .env maintenant." -ForegroundColor Yellow
    } Only {
        Write-Host "[X] Erreur: Ni .env ni .env.example trouves." -ForegroundColor Red
        Exit
    }
}

# 3. Verification des credentials Google
If (!(Test-Path "credentials/google-credentials.json")) {
    Write-Host "[!] Pas de Google Credentials detectes." -ForegroundColor Yellow
    Write-Host "   (Note: L'assistant IA ne fonctionnera pas sans eux, mais le site se lancera)"
    New-Item -ItemType Directory -Force -Path "credentials" | Out-Null
}

# 4. Lancement de Docker Compose
Write-Host ""
Write-Host ">>> Lancement des conteneurs (Cela peut prendre quelques minutes)..." -ForegroundColor Cyan
docker-compose down 2>$null
docker-compose up -d --build

If ($LASTEXITCODE -ne 0) {
    Write-Host "[X] Erreur lors du lancement de Docker Compose." -ForegroundColor Red
    Exit
}

# 5. Attente du démarrage
Write-Host ""
Write-Host ">>> Attente du demarrage des services (30 secondes)..." -ForegroundColor Cyan
Start-Sleep -Seconds 30

# 6. Résumé
Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "   [OK] DEPLOIEMENT TERMINE !" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "ACCES :" -ForegroundColor Cyan
Write-Host "   Frontend Dashboard  : http://localhost:3000"
Write-Host "   Login               : http://localhost:3000/login"
Write-Host ""
Write-Host "DERNIERE ETAPE (Si c'est la 1ere fois) :" -ForegroundColor Yellow
Write-Host "   Creez le compte admin :"
Write-Host "   docker-compose exec backend python scripts/create_owner.py" -ForegroundColor White -BackgroundColor Black
Write-Host ""
Write-Host "Appuyez sur une touche pour fermer..."
Read-Host
