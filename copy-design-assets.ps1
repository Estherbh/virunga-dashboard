# 🎨 Script de Copie des Assets Design Virunga
# Copie les fichiers depuis animececei vers le projet

Write-Host "🎨 COPIE DES ASSETS DESIGN VIRUNGA" -ForegroundColor Green
Write-Host "====================================`n" -ForegroundColor Green

# Chemins
$sourceDir = "C:\EPx\Mnb\appli optimise\animececei"
$destDir = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets"

# Vérifier que le dossier source existe
if (-not (Test-Path $sourceDir)) {
    Write-Host "❌ ERREUR: Le dossier source n'existe pas:" -ForegroundColor Red
    Write-Host "   $sourceDir" -ForegroundColor Yellow
    Write-Host "`nVérifie le chemin et réessaye." -ForegroundColor Yellow
    exit 1
}

# Vérifier que le dossier destination existe
if (-not (Test-Path $destDir)) {
    Write-Host "❌ ERREUR: Le dossier destination n'existe pas:" -ForegroundColor Red
    Write-Host "   $destDir" -ForegroundColor Yellow
    Write-Host "`nVérifie que tu es dans le bon projet." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Dossier source trouvé: $sourceDir" -ForegroundColor Cyan
Write-Host "✅ Dossier destination trouvé: $destDir`n" -ForegroundColor Cyan

# Compteurs
$copied = 0
$errors = 0

# ==========================================
# 1. COPIER LES ANIMATIONS CSS
# ==========================================
Write-Host "📂 1. Copie des animations CSS..." -ForegroundColor Yellow

$cssFiles = @(
    "download-button.css",
    "spotlight-loader.css",
    "carousel-3d.css",
    "social-media-icons.css",
    "social-icons.css",
    "book-newsletter.css"
)

foreach ($file in $cssFiles) {
    $sourcePath = Join-Path $sourceDir "animations\$file"
    $destPath = Join-Path $destDir "animations\$file"

    if (Test-Path $sourcePath) {
        try {
            Copy-Item -Path $sourcePath -Destination $destPath -Force
            Write-Host "   ✓ $file" -ForegroundColor Green
            $copied++
        } catch {
            Write-Host "   ✗ $file (erreur)" -ForegroundColor Red
            $errors++
        }
    } else {
        Write-Host "   ⊘ $file (non trouvé)" -ForegroundColor DarkGray
    }
}

# ==========================================
# 2. COPIER LES ROBOTS SVG
# ==========================================
Write-Host "`n📂 2. Copie des robots SVG..." -ForegroundColor Yellow

$robotFiles = @(
    "robot-idle.svg",
    "robot-typing.svg",
    "robot-success.svg",
    "robot-error.svg",
    "robot-loading.svg"
)

foreach ($file in $robotFiles) {
    $sourcePath = Join-Path $sourceDir "robot\$file"
    $destPath = Join-Path $destDir "animations\robot\$file"

    if (Test-Path $sourcePath) {
        try {
            Copy-Item -Path $sourcePath -Destination $destPath -Force
            Write-Host "   ✓ $file" -ForegroundColor Green
            $copied++
        } catch {
            Write-Host "   ✗ $file (erreur)" -ForegroundColor Red
            $errors++
        }
    } else {
        Write-Host "   ⊘ $file (non trouvé)" -ForegroundColor DarkGray
    }
}

# ==========================================
# 3. COPIER LES PHOTOS
# ==========================================
Write-Host "`n📂 3. Copie des photos..." -ForegroundColor Yellow

$photoFiles = @(
    "hero-wildlife.jpg",
    "hero-elephants.jpg",
    "hero-community.jpg",
    "nature-forest-1.jpg",
    "nature-forest-2.jpg",
    "nature-mountain-1.jpg"
)

foreach ($file in $photoFiles) {
    $sourcePath = Join-Path $sourceDir "photos\$file"
    $destPath = Join-Path $destDir "photos\$file"

    if (Test-Path $sourcePath) {
        try {
            Copy-Item -Path $sourcePath -Destination $destPath -Force
            Write-Host "   ✓ $file" -ForegroundColor Green
            $copied++
        } catch {
            Write-Host "   ✗ $file (erreur)" -ForegroundColor Red
            $errors++
        }
    } else {
        Write-Host "   ⊘ $file (non trouvé)" -ForegroundColor DarkGray
    }
}

# ==========================================
# 4. COPIER LES LOGOS
# ==========================================
Write-Host "`n📂 4. Copie des logos..." -ForegroundColor Yellow

$logoFiles = @(
    "virunga-logo-full.svg",
    "virunga-logo-compact.svg",
    "virunga-icon.svg",
    "favicon.ico",
    "favicon-16.png",
    "favicon-32.png",
    "favicon-64.png"
)

foreach ($file in $logoFiles) {
    $sourcePath = Join-Path $sourceDir "logo\$file"
    $destPath = Join-Path $destDir "logo\$file"

    if (Test-Path $sourcePath) {
        try {
            Copy-Item -Path $sourcePath -Destination $destPath -Force
            Write-Host "   ✓ $file" -ForegroundColor Green
            $copied++
        } catch {
            Write-Host "   ✗ $file (erreur)" -ForegroundColor Red
            $errors++
        }
    } else {
        Write-Host "   ⊘ $file (non trouvé)" -ForegroundColor DarkGray
    }
}

# ==========================================
# 5. COPIER TOUT LE RESTE (Wildcard)
# ==========================================
Write-Host "`n📂 5. Copie des fichiers supplémentaires..." -ForegroundColor Yellow

# Copier tous les autres fichiers CSS
$otherCSS = Get-ChildItem -Path "$sourceDir\animations" -Filter "*.css" -ErrorAction SilentlyContinue
foreach ($file in $otherCSS) {
    $destPath = Join-Path $destDir "animations\$($file.Name)"
    if (-not (Test-Path $destPath)) {
        try {
            Copy-Item -Path $file.FullName -Destination $destPath -Force
            Write-Host "   ✓ $($file.Name)" -ForegroundColor Green
            $copied++
        } catch {
            Write-Host "   ✗ $($file.Name) (erreur)" -ForegroundColor Red
            $errors++
        }
    }
}

# Copier tous les autres SVG du robot
$otherRobots = Get-ChildItem -Path "$sourceDir\robot" -Filter "*.svg" -ErrorAction SilentlyContinue
foreach ($file in $otherRobots) {
    $destPath = Join-Path $destDir "animations\robot\$($file.Name)"
    if (-not (Test-Path $destPath)) {
        try {
            Copy-Item -Path $file.FullName -Destination $destPath -Force
            Write-Host "   ✓ $($file.Name)" -ForegroundColor Green
            $copied++
        } catch {
            Write-Host "   ✗ $($file.Name) (erreur)" -ForegroundColor Red
            $errors++
        }
    }
}

# Copier toutes les autres photos
$otherPhotos = Get-ChildItem -Path "$sourceDir\photos" -Include "*.jpg","*.jpeg","*.png" -Recurse -ErrorAction SilentlyContinue
foreach ($file in $otherPhotos) {
    $destPath = Join-Path $destDir "photos\$($file.Name)"
    if (-not (Test-Path $destPath)) {
        try {
            Copy-Item -Path $file.FullName -Destination $destPath -Force
            Write-Host "   ✓ $($file.Name)" -ForegroundColor Green
            $copied++
        } catch {
            Write-Host "   ✗ $($file.Name) (erreur)" -ForegroundColor Red
            $errors++
        }
    }
}

# ==========================================
# RÉSUMÉ
# ==========================================
Write-Host "`n====================================`n" -ForegroundColor Green
Write-Host "📊 RÉSUMÉ DE LA COPIE" -ForegroundColor Cyan
Write-Host "   Fichiers copiés: $copied" -ForegroundColor Green
Write-Host "   Erreurs: $errors" -ForegroundColor $(if ($errors -gt 0) { "Red" } else { "Green" })

if ($copied -gt 0) {
    Write-Host "`n✅ SUCCÈS! Fichiers copiés dans:" -ForegroundColor Green
    Write-Host "   $destDir" -ForegroundColor Cyan

    Write-Host "`n🚀 PROCHAINES ÉTAPES:" -ForegroundColor Yellow
    Write-Host "   1. cd `"C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed`"" -ForegroundColor White
    Write-Host "   2. git add frontend/public/assets/" -ForegroundColor White
    Write-Host "   3. git commit -m `"feat: Add design assets (animations, photos, logo, robot)`"" -ForegroundColor White
    Write-Host "   4. git push" -ForegroundColor White
} else {
    Write-Host "`n⚠️ ATTENTION: Aucun fichier copié!" -ForegroundColor Yellow
    Write-Host "   Vérifie que les fichiers existent dans:" -ForegroundColor Yellow
    Write-Host "   $sourceDir" -ForegroundColor Cyan
}

Write-Host "`n====================================`n" -ForegroundColor Green
