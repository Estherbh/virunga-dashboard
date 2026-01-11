# Script de Copie des Assets Design Virunga
# Version simplifiee sans emojis pour compatibilite Windows

Write-Host "========================================" -ForegroundColor Green
Write-Host "  COPIE DES ASSETS DESIGN VIRUNGA" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

# Chemins
$sourceDir = "C:\EPx\Mnb\appli optimise\animececei"
$destDir = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets"

# Verifier que le dossier source existe
if (-not (Test-Path $sourceDir)) {
    Write-Host "ERREUR: Le dossier source n'existe pas:" -ForegroundColor Red
    Write-Host "   $sourceDir" -ForegroundColor Yellow
    Write-Host "`nVerifie le chemin et reessaye." -ForegroundColor Yellow
    pause
    exit 1
}

# Verifier que le dossier destination existe
if (-not (Test-Path $destDir)) {
    Write-Host "ERREUR: Le dossier destination n'existe pas:" -ForegroundColor Red
    Write-Host "   $destDir" -ForegroundColor Yellow
    Write-Host "`nVerifie que tu es dans le bon projet." -ForegroundColor Yellow
    pause
    exit 1
}

Write-Host "Dossier source trouve: $sourceDir" -ForegroundColor Cyan
Write-Host "Dossier destination trouve: $destDir`n" -ForegroundColor Cyan

# Compteurs
$copied = 0
$errors = 0

# ==========================================
# 1. COPIER LES ANIMATIONS CSS
# ==========================================
Write-Host "1. Copie des animations CSS..." -ForegroundColor Yellow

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
        Copy-Item -Path $sourcePath -Destination $destPath -Force -ErrorAction SilentlyContinue
        if ($?) {
            Write-Host "   OK: $file" -ForegroundColor Green
            $copied++
        } else {
            Write-Host "   ERREUR: $file" -ForegroundColor Red
            $errors++
        }
    } else {
        Write-Host "   NON TROUVE: $file" -ForegroundColor DarkGray
    }
}

# ==========================================
# 2. COPIER LES ROBOTS SVG
# ==========================================
Write-Host "`n2. Copie des robots SVG..." -ForegroundColor Yellow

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
        Copy-Item -Path $sourcePath -Destination $destPath -Force -ErrorAction SilentlyContinue
        if ($?) {
            Write-Host "   OK: $file" -ForegroundColor Green
            $copied++
        } else {
            Write-Host "   ERREUR: $file" -ForegroundColor Red
            $errors++
        }
    } else {
        Write-Host "   NON TROUVE: $file" -ForegroundColor DarkGray
    }
}

# ==========================================
# 3. COPIER LES PHOTOS
# ==========================================
Write-Host "`n3. Copie des photos..." -ForegroundColor Yellow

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
        Copy-Item -Path $sourcePath -Destination $destPath -Force -ErrorAction SilentlyContinue
        if ($?) {
            Write-Host "   OK: $file" -ForegroundColor Green
            $copied++
        } else {
            Write-Host "   ERREUR: $file" -ForegroundColor Red
            $errors++
        }
    } else {
        Write-Host "   NON TROUVE: $file" -ForegroundColor DarkGray
    }
}

# ==========================================
# 4. COPIER LES LOGOS
# ==========================================
Write-Host "`n4. Copie des logos..." -ForegroundColor Yellow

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
        Copy-Item -Path $sourcePath -Destination $destPath -Force -ErrorAction SilentlyContinue
        if ($?) {
            Write-Host "   OK: $file" -ForegroundColor Green
            $copied++
        } else {
            Write-Host "   ERREUR: $file" -ForegroundColor Red
            $errors++
        }
    } else {
        Write-Host "   NON TROUVE: $file" -ForegroundColor DarkGray
    }
}

# ==========================================
# 5. COPIER TOUT LE RESTE (Wildcard)
# ==========================================
Write-Host "`n5. Copie des fichiers supplementaires..." -ForegroundColor Yellow

# Copier tous les autres fichiers CSS
if (Test-Path "$sourceDir\animations") {
    $otherCSS = Get-ChildItem -Path "$sourceDir\animations" -Filter "*.css" -ErrorAction SilentlyContinue
    foreach ($file in $otherCSS) {
        $destPath = Join-Path $destDir "animations\$($file.Name)"
        if (-not (Test-Path $destPath)) {
            Copy-Item -Path $file.FullName -Destination $destPath -Force -ErrorAction SilentlyContinue
            if ($?) {
                Write-Host "   OK: $($file.Name)" -ForegroundColor Green
                $copied++
            }
        }
    }
}

# Copier tous les autres SVG du robot
if (Test-Path "$sourceDir\robot") {
    $otherRobots = Get-ChildItem -Path "$sourceDir\robot" -Filter "*.svg" -ErrorAction SilentlyContinue
    foreach ($file in $otherRobots) {
        $destPath = Join-Path $destDir "animations\robot\$($file.Name)"
        if (-not (Test-Path $destPath)) {
            Copy-Item -Path $file.FullName -Destination $destPath -Force -ErrorAction SilentlyContinue
            if ($?) {
                Write-Host "   OK: $($file.Name)" -ForegroundColor Green
                $copied++
            }
        }
    }
}

# Copier toutes les autres photos
if (Test-Path "$sourceDir\photos") {
    $otherPhotos = Get-ChildItem -Path "$sourceDir\photos" -Include "*.jpg","*.jpeg","*.png" -Recurse -ErrorAction SilentlyContinue
    foreach ($file in $otherPhotos) {
        $destPath = Join-Path $destDir "photos\$($file.Name)"
        if (-not (Test-Path $destPath)) {
            Copy-Item -Path $file.FullName -Destination $destPath -Force -ErrorAction SilentlyContinue
            if ($?) {
                Write-Host "   OK: $($file.Name)" -ForegroundColor Green
                $copied++
            }
        }
    }
}

# ==========================================
# RESUME
# ==========================================
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "RESUME DE LA COPIE" -ForegroundColor Cyan
Write-Host "   Fichiers copies: $copied" -ForegroundColor Green
Write-Host "   Erreurs: $errors" -ForegroundColor $(if ($errors -gt 0) { "Red" } else { "Green" })

if ($copied -gt 0) {
    Write-Host "`nSUCCES! Fichiers copies dans:" -ForegroundColor Green
    Write-Host "   $destDir" -ForegroundColor Cyan

    Write-Host "`nPROCHAINES ETAPES:" -ForegroundColor Yellow
    Write-Host "   1. cd `"C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed`"" -ForegroundColor White
    Write-Host "   2. git add frontend/public/assets/" -ForegroundColor White
    Write-Host "   3. git commit -m `"feat: Add design assets`"" -ForegroundColor White
    Write-Host "   4. git push" -ForegroundColor White
} else {
    Write-Host "`nATTENTION: Aucun fichier copie!" -ForegroundColor Yellow
    Write-Host "   Verifie que les fichiers existent dans:" -ForegroundColor Yellow
    Write-Host "   $sourceDir" -ForegroundColor Cyan
}

Write-Host "`n========================================`n" -ForegroundColor Green
pause
