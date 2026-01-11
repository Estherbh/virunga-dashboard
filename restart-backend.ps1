# ==========================================
# VIRUNGA DASHBOARD - RESTART BACKEND
# ==========================================

Write-Host ""
Write-Host "Redemarrage du backend..." -ForegroundColor Cyan
Write-Host ""

# Trouver et arrêter le processus backend
$backendProcesses = Get-Process -Name "python" -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -like "*uvicorn*" -or $_.CommandLine -like "*app.main*"
}

if ($backendProcesses) {
    Write-Host "Arret du backend en cours..." -ForegroundColor Yellow
    $backendProcesses | Stop-Process -Force
    Start-Sleep -Seconds 2
    Write-Host "Backend arrete." -ForegroundColor Green
}

# Relancer le backend
Write-Host ""
Write-Host "Lancement du nouveau backend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\EPx\Mnb\appli optimise\virunga-dashboard-fixed'; .\start-backend.ps1"

Write-Host ""
Write-Host "Backend redemarre!" -ForegroundColor Green
Write-Host "Attendez 10 secondes puis essayez de vous connecter." -ForegroundColor Yellow
Write-Host ""
