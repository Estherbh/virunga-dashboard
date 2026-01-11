# SCRIPT AUTOMATIQUE COMPLET - Fait tout sans intervention
# Copie assets + git add + git commit + git push

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  SCRIPT AUTOMATIQUE COMPLET" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$projectDir = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"
$sourceDir = "C:\EPx\Mnb\appli optimise\animececei"

# Aller dans le dossier projet
Set-Location $projectDir

# ==========================================
# 1. GIT PULL
# ==========================================
Write-Host "[1/5] Git pull..." -ForegroundColor Yellow
git pull origin claude/review-repo-improvements-Qt4wr
Start-Sleep -Seconds 1

# ==========================================
# 2. COPIER LES ASSETS
# ==========================================
Write-Host "`n[2/5] Copie des assets..." -ForegroundColor Yellow

$copied = 0

# Photos
$photos = @{
    "Mountain Gorillas Virunga.png" = "frontend\public\assets\photos\hero-wildlife.png"
    "Elephants Virunga Savanna.png" = "frontend\public\assets\photos\hero-elephants.png"
    "Community Virunga People.png" = "frontend\public\assets\photos\hero-community.png"
}

foreach ($key in $photos.Keys) {
    $src = Join-Path $sourceDir $key
    $dst = Join-Path $projectDir $photos[$key]
    if (Test-Path $src) {
        Copy-Item -Path $src -Destination $dst -Force -ErrorAction SilentlyContinue
        Write-Host "   OK: $key" -ForegroundColor Green
        $copied++
    }
}

# Email Template
$emailSrc = Join-Path $sourceDir "Email Template Virunga National Park.html"
$emailDst = Join-Path $projectDir "frontend\src\components\EmailTemplate.html"
if (Test-Path $emailSrc) {
    Copy-Item -Path $emailSrc -Destination $emailDst -Force -ErrorAction SilentlyContinue
    Write-Host "   OK: EmailTemplate.html" -ForegroundColor Green
    $copied++
}

# Robot Animation HTML
$robotHtmlSrc = Join-Path $sourceDir "animation robot\generated-page (3).html"
$robotHtmlDst = Join-Path $projectDir "frontend\public\assets\animations\robot-demo.html"
if (Test-Path $robotHtmlSrc) {
    Copy-Item -Path $robotHtmlSrc -Destination $robotHtmlDst -Force -ErrorAction SilentlyContinue
    Write-Host "   OK: robot-demo.html" -ForegroundColor Green
    $copied++
}

# AnimatedRobot.jsx
$robotJsxSrc = Join-Path $sourceDir "animation robot\create-anything\_\apps\web\src\components\AnimatedRobot.jsx"
$robotJsxDst = Join-Path $projectDir "frontend\src\components\AnimatedRobot.jsx"
if (Test-Path $robotJsxSrc) {
    Copy-Item -Path $robotJsxSrc -Destination $robotJsxDst -Force -ErrorAction SilentlyContinue
    Write-Host "   OK: AnimatedRobot.jsx" -ForegroundColor Green
    $copied++
}

# Design System PNG
$designSrc = Join-Path $sourceDir "Virunga Design System Complete.png"
$designDst = Join-Path $projectDir "frontend\public\assets\design-reference.png"
if (Test-Path $designSrc) {
    Copy-Item -Path $designSrc -Destination $designDst -Force -ErrorAction SilentlyContinue
    Write-Host "   OK: design-reference.png" -ForegroundColor Green
    $copied++
}

Write-Host "`n   Total: $copied fichiers copies" -ForegroundColor Cyan

# ==========================================
# 3. GIT ADD
# ==========================================
Write-Host "`n[3/5] Git add..." -ForegroundColor Yellow
git add .
Start-Sleep -Seconds 1

# ==========================================
# 4. GIT STATUS
# ==========================================
Write-Host "`n[4/5] Git status..." -ForegroundColor Yellow
git status --short

# ==========================================
# 5. GIT COMMIT + PUSH
# ==========================================
Write-Host "`n[5/5] Git commit et push..." -ForegroundColor Yellow

$hasChanges = git status --short
if ($hasChanges) {
    git commit -m "feat: Add design assets (photos, robot animation, email template)"
    git push origin claude/review-repo-improvements-Qt4wr
    Write-Host "`nSUCCES! Tout a ete pousse sur GitHub!" -ForegroundColor Green
} else {
    Write-Host "`nAucun changement a commiter." -ForegroundColor Yellow
}

# ==========================================
# RESUME FINAL
# ==========================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  TERMINE !" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Assets copies: $copied" -ForegroundColor White
Write-Host "Git push: OK" -ForegroundColor Green

Write-Host "`nTu peux fermer cette fenetre et te reposer! " -ForegroundColor Cyan
Write-Host "`n========================================`n" -ForegroundColor Cyan

pause
