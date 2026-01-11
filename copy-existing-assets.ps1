# Script de Copie des Assets REELS depuis animececei
# Copie ce qui existe vraiment dans le dossier

Write-Host "========================================" -ForegroundColor Green
Write-Host "  COPIE DES ASSETS VIRUNGA (REELS)" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

$sourceDir = "C:\EPx\Mnb\appli optimise\animececei"
$destDir = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets"

# Compteurs
$copied = 0

# ==========================================
# 1. COPIER LES 3 PHOTOS PNG
# ==========================================
Write-Host "1. Copie des 3 photos PNG..." -ForegroundColor Yellow

# Mountain Gorillas
$source1 = Join-Path $sourceDir "Mountain Gorillas Virunga.png"
$dest1 = Join-Path $destDir "photos\hero-wildlife.png"
if (Test-Path $source1) {
    Copy-Item -Path $source1 -Destination $dest1 -Force
    Write-Host "   OK: hero-wildlife.png (Mountain Gorillas)" -ForegroundColor Green
    $copied++
}

# Elephants
$source2 = Join-Path $sourceDir "Elephants Virunga Savanna.png"
$dest2 = Join-Path $destDir "photos\hero-elephants.png"
if (Test-Path $source2) {
    Copy-Item -Path $source2 -Destination $dest2 -Force
    Write-Host "   OK: hero-elephants.png (Elephants Savanna)" -ForegroundColor Green
    $copied++
}

# Community
$source3 = Join-Path $sourceDir "Community Virunga People.png"
$dest3 = Join-Path $destDir "photos\hero-community.png"
if (Test-Path $source3) {
    Copy-Item -Path $source3 -Destination $dest3 -Force
    Write-Host "   OK: hero-community.png (Community People)" -ForegroundColor Green
    $copied++
}

# ==========================================
# 2. COPIER LE TEMPLATE EMAIL
# ==========================================
Write-Host "`n2. Copie du template email..." -ForegroundColor Yellow

$emailSource = Join-Path $sourceDir "Email Template Virunga National Park.html"
$emailDest = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\src\components\EmailTemplate.html"
if (Test-Path $emailSource) {
    Copy-Item -Path $emailSource -Destination $emailDest -Force
    Write-Host "   OK: EmailTemplate.html" -ForegroundColor Green
    $copied++
}

# ==========================================
# 3. COPIER LE COMPOSANT ROBOT ANIME
# ==========================================
Write-Host "`n3. Copie du composant AnimatedRobot..." -ForegroundColor Yellow

$robotSource = Join-Path $sourceDir "animation robot\create-anything\_\apps\web\src\components\AnimatedRobot.jsx"
$robotDest = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\src\components\AnimatedRobot.jsx"
if (Test-Path $robotSource) {
    Copy-Item -Path $robotSource -Destination $robotDest -Force
    Write-Host "   OK: AnimatedRobot.jsx" -ForegroundColor Green
    $copied++
}

# ==========================================
# 4. COPIER LE DESIGN SYSTEM PNG
# ==========================================
Write-Host "`n4. Copie du design system (reference)..." -ForegroundColor Yellow

$designSource = Join-Path $sourceDir "Virunga Design System Complete.png"
$designDest = Join-Path $destDir "design-reference.png"
if (Test-Path $designSource) {
    Copy-Item -Path $designSource -Destination $designDest -Force
    Write-Host "   OK: design-reference.png" -ForegroundColor Green
    $copied++
}

# ==========================================
# 5. COPIER LES AUTRES PNG (si utiles)
# ==========================================
Write-Host "`n5. Copie des autres images..." -ForegroundColor Yellow

$otherPngs = @(
    "FJ5nvjaiXPy7JNlO.png",
    "mRjKtyts123xIWYE.png",
    "Nm17JSn2qO2hWTnT.png",
    "qPKkec1s33VlDhED.png",
    "tezJP1wR6Bic9y45.png",
    "ZfarjJWBqWiTCAmi.png"
)

foreach ($png in $otherPngs) {
    $src = Join-Path $sourceDir $png
    $dst = Join-Path $destDir "icons\$png"
    if (Test-Path $src) {
        Copy-Item -Path $src -Destination $dst -Force
        Write-Host "   OK: $png" -ForegroundColor Green
        $copied++
    }
}

# ==========================================
# RESUME
# ==========================================
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "RESUME DE LA COPIE" -ForegroundColor Cyan
Write-Host "   Fichiers copies: $copied" -ForegroundColor Green

if ($copied -gt 0) {
    Write-Host "`nSUCCES! Fichiers copies." -ForegroundColor Green

    Write-Host "`nFICHIERS COPIES:" -ForegroundColor Cyan
    Write-Host "   - 3 photos hero (PNG)" -ForegroundColor White
    Write-Host "   - Template email HTML" -ForegroundColor White
    Write-Host "   - Composant AnimatedRobot.jsx" -ForegroundColor White
    Write-Host "   - Images design system" -ForegroundColor White

    Write-Host "`nFICHIERS MANQUANTS (a generer avec Lovart):" -ForegroundColor Yellow
    Write-Host "   - Animations CSS (download-button, spotlight, etc.)" -ForegroundColor DarkGray
    Write-Host "   - Logos SVG" -ForegroundColor DarkGray
    Write-Host "   - Robots SVG separes" -ForegroundColor DarkGray

    Write-Host "`nPROCHAINES ETAPES:" -ForegroundColor Yellow
    Write-Host "   1. git add ." -ForegroundColor White
    Write-Host "   2. git commit -m `"feat: Add existing design assets`"" -ForegroundColor White
    Write-Host "   3. git push" -ForegroundColor White
} else {
    Write-Host "`nERREUR: Aucun fichier copie!" -ForegroundColor Red
}

Write-Host "`n========================================`n" -ForegroundColor Green
pause
