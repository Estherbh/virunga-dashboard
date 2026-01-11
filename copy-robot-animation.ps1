# Script de Copie du Robot Anime et Assets Associes
# Copie tous les fichiers utiles depuis animation robot

Write-Host "========================================" -ForegroundColor Green
Write-Host "  COPIE ROBOT ANIME + ASSETS" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

$sourceBase = "C:\EPx\Mnb\appli optimise\animececei"
$destBase = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"

$copied = 0

# ==========================================
# 1. PAGE HTML ROBOT ANIME (DEMO)
# ==========================================
Write-Host "1. Copie page HTML robot anime..." -ForegroundColor Yellow

$htmlSource = Join-Path $sourceBase "animation robot\generated-page (3).html"
$htmlDest = Join-Path $destBase "frontend\public\assets\animations\robot-demo.html"
if (Test-Path $htmlSource) {
    Copy-Item -Path $htmlSource -Destination $htmlDest -Force
    Write-Host "   OK: robot-demo.html" -ForegroundColor Green
    $copied++
}

# ==========================================
# 2. COMPOSANT REACT ANIMATED ROBOT
# ==========================================
Write-Host "`n2. Copie composant AnimatedRobot.jsx..." -ForegroundColor Yellow

$robotSource = Join-Path $sourceBase "animation robot\create-anything\_\apps\web\src\components\AnimatedRobot.jsx"
$robotDest = Join-Path $destBase "frontend\src\components\AnimatedRobot.jsx"
if (Test-Path $robotSource) {
    Copy-Item -Path $robotSource -Destination $robotDest -Force
    Write-Host "   OK: AnimatedRobot.jsx" -ForegroundColor Green
    $copied++
}

# ==========================================
# 3. CSS GLOBAL ET RESET
# ==========================================
Write-Host "`n3. Copie fichiers CSS..." -ForegroundColor Yellow

# Global CSS Web
$globalCssWeb = Join-Path $sourceBase "animation robot\create-anything\_\apps\web\src\app\global.css"
$globalCssDest = Join-Path $destBase "frontend\public\assets\animations\robot-global.css"
if (Test-Path $globalCssWeb) {
    Copy-Item -Path $globalCssWeb -Destination $globalCssDest -Force
    Write-Host "   OK: robot-global.css" -ForegroundColor Green
    $copied++
}

# Index CSS
$indexCss = Join-Path $sourceBase "animation robot\create-anything\_\apps\web\src\index.css"
$indexCssDest = Join-Path $destBase "frontend\public\assets\animations\robot-index.css"
if (Test-Path $indexCss) {
    Copy-Item -Path $indexCss -Destination $indexCssDest -Force
    Write-Host "   OK: robot-index.css" -ForegroundColor Green
    $copied++
}

# Reset CSS
$resetCss = Join-Path $sourceBase "animation robot\create-anything\_\apps\mobile\__create\reset.css"
$resetCssDest = Join-Path $destBase "frontend\public\assets\animations\robot-reset.css"
if (Test-Path $resetCss) {
    Copy-Item -Path $resetCss -Destination $resetCssDest -Force
    Write-Host "   OK: robot-reset.css" -ForegroundColor Green
    $copied++
}

# ==========================================
# 4. SVG PLACEHOLDER
# ==========================================
Write-Host "`n4. Copie SVG placeholder..." -ForegroundColor Yellow

$svgSource = Join-Path $sourceBase "animation robot\create-anything\_\apps\mobile\src\__create\placeholder.svg"
$svgDest = Join-Path $destBase "frontend\public\assets\animations\robot\robot-placeholder.svg"
if (Test-Path $svgSource) {
    Copy-Item -Path $svgSource -Destination $svgDest -Force
    Write-Host "   OK: robot-placeholder.svg" -ForegroundColor Green
    $copied++
}

# ==========================================
# 5. FAVICON PNG
# ==========================================
Write-Host "`n5. Copie favicon..." -ForegroundColor Yellow

$faviconSource = Join-Path $sourceBase "animation robot\create-anything\_\apps\web\src\__create\favicon.png"
$faviconDest = Join-Path $destBase "frontend\public\assets\logo\favicon-robot.png"
if (Test-Path $faviconSource) {
    Copy-Item -Path $faviconSource -Destination $faviconDest -Force
    Write-Host "   OK: favicon-robot.png" -ForegroundColor Green
    $copied++
}

# ==========================================
# 6. PAGES JSX (LAYOUT ET DASHBOARD)
# ==========================================
Write-Host "`n6. Copie pages JSX de reference..." -ForegroundColor Yellow

$layoutSource = Join-Path $sourceBase "animation robot\create-anything\_\apps\web\src\app\layout.jsx"
$layoutDest = Join-Path $destBase "frontend\src\components\robot-reference\layout.jsx"
if (Test-Path $layoutSource) {
    New-Item -ItemType Directory -Path (Join-Path $destBase "frontend\src\components\robot-reference") -Force -ErrorAction SilentlyContinue | Out-Null
    Copy-Item -Path $layoutSource -Destination $layoutDest -Force
    Write-Host "   OK: layout.jsx (reference)" -ForegroundColor Green
    $copied++
}

$dashSource = Join-Path $sourceBase "animation robot\create-anything\_\apps\web\src\app\dashboard\page.jsx"
$dashDest = Join-Path $destBase "frontend\src\components\robot-reference\dashboard-page.jsx"
if (Test-Path $dashSource) {
    Copy-Item -Path $dashSource -Destination $dashDest -Force
    Write-Host "   OK: dashboard-page.jsx (reference)" -ForegroundColor Green
    $copied++
}

# ==========================================
# RESUME
# ==========================================
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "RESUME DE LA COPIE" -ForegroundColor Cyan
Write-Host "   Fichiers copies: $copied" -ForegroundColor Green

if ($copied -gt 0) {
    Write-Host "`nSUCCES! Fichiers robot copies." -ForegroundColor Green

    Write-Host "`nFICHIERS COPIES:" -ForegroundColor Cyan
    Write-Host "   - robot-demo.html (page HTML complete)" -ForegroundColor White
    Write-Host "   - AnimatedRobot.jsx (composant React)" -ForegroundColor White
    Write-Host "   - CSS: global, index, reset" -ForegroundColor White
    Write-Host "   - SVG placeholder robot" -ForegroundColor White
    Write-Host "   - Pages JSX de reference" -ForegroundColor White

    Write-Host "`nEMPLACEMENTS:" -ForegroundColor Cyan
    Write-Host "   frontend/public/assets/animations/robot-demo.html" -ForegroundColor DarkGray
    Write-Host "   frontend/src/components/AnimatedRobot.jsx" -ForegroundColor DarkGray
    Write-Host "   frontend/public/assets/animations/*.css" -ForegroundColor DarkGray
    Write-Host "   frontend/src/components/robot-reference/" -ForegroundColor DarkGray

    Write-Host "`nPROCHAINE ETAPE:" -ForegroundColor Yellow
    Write-Host "   Ouvre robot-demo.html dans un navigateur pour voir l'animation!" -ForegroundColor White
} else {
    Write-Host "`nERREUR: Aucun fichier copie!" -ForegroundColor Red
}

Write-Host "`n========================================`n" -ForegroundColor Green
pause
