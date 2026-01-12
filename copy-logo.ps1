# Script pour copier le logo Virunga
Write-Host "Copie du logo Virunga..." -ForegroundColor Cyan

$sourceFolder = "C:\EPx\Mnb\appli optimise\logo1"
$destFolder = ".\frontend\public\assets\logo"

# Créer le dossier destination
New-Item -ItemType Directory -Force -Path $destFolder | Out-Null

# Copier tous les fichiers du dossier logo1
Get-ChildItem -Path $sourceFolder -File | ForEach-Object {
    Copy-Item $_.FullName -Destination $destFolder -Force
    Write-Host "  [OK] Copie: $($_.Name)" -ForegroundColor Green
}

Write-Host "Logo copie avec succes!" -ForegroundColor Green
