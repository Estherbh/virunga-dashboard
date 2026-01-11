# 📂 GUIDE D'ORGANISATION DES ASSETS

## 🎯 Structure Créée

```
frontend/public/assets/
├── animations/      # CSS, JSON d'animations
├── photos/         # Images JPG/PNG
├── icons/          # SVG icons
├── logo/           # Logo Virunga (tous formats)
└── fonts/          # Polices personnalisées (optionnel)
```

---

## 📋 INSTRUCTIONS DE COPIE (Windows → Projet)

### ÉTAPE 1: Organiser les fichiers source

Dans ton dossier `C:\EPx\Mnb\appli optimise\animececei`, organise comme suit:

```
animececei/
├── animations/
│   ├── download-button.css
│   ├── spotlight-loader.css
│   ├── carousel-3d.css
│   ├── social-icons.css
│   └── book-newsletter.css
├── photos/
│   ├── hero-wildlife.jpg
│   ├── hero-elephants.jpg
│   ├── hero-community.jpg
│   └── nature-*.jpg
├── robot/
│   ├── robot-idle.svg
│   ├── robot-typing.svg
│   ├── robot-success.svg
│   ├── robot-error.svg
│   └── robot-loading.svg
└── logo/
    ├── virunga-logo-full.svg
    ├── virunga-logo-compact.svg
    └── virunga-icon.svg
```

---

### ÉTAPE 2: Copier dans le projet

**Option A: Via Explorateur Windows (Plus simple)**

1. Ouvre deux fenêtres de l'Explorateur:
   - Gauche: `C:\EPx\Mnb\appli optimise\animececei`
   - Droite: `C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets`

2. Copie-colle les dossiers:
   - `animececei/animations/` → `assets/animations/`
   - `animececei/photos/` → `assets/photos/`
   - `animececei/robot/` → `assets/animations/robot/`
   - `animececei/logo/` → `assets/logo/`

**Option B: Via PowerShell**

```powershell
# Va dans le dossier source
cd "C:\EPx\Mnb\appli optimise\animececei"

# Copie vers le projet
$dest = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets"

Copy-Item -Path "animations\*" -Destination "$dest\animations\" -Recurse
Copy-Item -Path "photos\*" -Destination "$dest\photos\" -Recurse
Copy-Item -Path "robot\*" -Destination "$dest\animations\robot\" -Recurse
Copy-Item -Path "logo\*" -Destination "$dest\logo\" -Recurse
```

---

## 🎨 NOMMAGE DES FICHIERS

### Animations CSS
```
download-button.css          # Bouton download animé
spotlight-loader.css         # Loader avec spotlight
carousel-3d.css             # Carousel 3D photos
social-media-icons.css      # Icônes réseaux sociaux (isometric)
book-newsletter.css         # Animation livre newsletter
```

### Photos
```
hero-wildlife.jpg           # Gorilles/nature (16:9)
hero-elephants.jpg          # Éléphants savanna (16:9)
hero-community.jpg          # Personnes noires souriantes (4:3)
nature-forest-1.jpg         # Photos additionnelles
nature-forest-2.jpg
nature-mountain-1.jpg
```

### Robot (Login)
```
robot-idle.svg              # État par défaut
robot-typing.svg            # Quand l'utilisateur tape
robot-success.svg           # Login réussi
robot-error.svg             # Login échoué
robot-loading.svg           # En train de charger
```

### Logo
```
virunga-logo-full.svg       # Logo complet (horizontal)
virunga-logo-compact.svg    # Logo compact (carré)
virunga-icon.svg            # Icône seule
favicon.ico                 # Favicon 32x32
favicon-16.png              # 16x16
favicon-32.png              # 32x32
favicon-64.png              # 64x64
```

---

## 📝 FICHIERS À CRÉER

### 1. Index des animations (`frontend/public/assets/animations/index.css`)

```css
/* Import toutes les animations */
@import './download-button.css';
@import './spotlight-loader.css';
@import './carousel-3d.css';
@import './social-media-icons.css';
@import './book-newsletter.css';

/* Variables globales Virunga */
:root {
  --virunga-green: #00A87D;
  --virunga-orange: #EF7D00;
  --animation-duration: 300ms;
  --animation-easing: cubic-bezier(0.4, 0, 0.2, 1);
}
```

### 2. Manifeste des assets (`frontend/public/assets/manifest.json`)

```json
{
  "name": "Virunga Dashboard Assets",
  "version": "1.0.0",
  "animations": [
    "animations/download-button.css",
    "animations/spotlight-loader.css",
    "animations/carousel-3d.css",
    "animations/social-media-icons.css",
    "animations/book-newsletter.css"
  ],
  "photos": {
    "hero": [
      "photos/hero-wildlife.jpg",
      "photos/hero-elephants.jpg",
      "photos/hero-community.jpg"
    ],
    "nature": [
      "photos/nature-forest-1.jpg",
      "photos/nature-mountain-1.jpg"
    ]
  },
  "logo": {
    "svg": [
      "logo/virunga-logo-full.svg",
      "logo/virunga-logo-compact.svg",
      "logo/virunga-icon.svg"
    ],
    "favicon": [
      "logo/favicon.ico",
      "logo/favicon-16.png",
      "logo/favicon-32.png"
    ]
  },
  "robot": [
    "animations/robot/robot-idle.svg",
    "animations/robot/robot-typing.svg",
    "animations/robot/robot-success.svg",
    "animations/robot/robot-error.svg",
    "animations/robot/robot-loading.svg"
  ]
}
```

---

## 🔧 INTÉGRATION NEXT.JS

### Dans `frontend/src/app/layout.tsx`:

```tsx
import '@/public/assets/animations/index.css'

export const metadata = {
  title: 'Virunga Dashboard',
  icons: {
    icon: '/assets/logo/favicon.ico',
    apple: '/assets/logo/favicon-64.png',
  },
}
```

### Utiliser les images:

```tsx
import Image from 'next/image'

<Image
  src="/assets/photos/hero-wildlife.jpg"
  alt="Virunga Wildlife"
  width={1920}
  height={1080}
  priority
/>
```

### Utiliser les animations:

```tsx
// Bouton download
<button className="download-button">
  <input type="checkbox" className="input" />
  <div className="circle">
    <svg className="icon">...</svg>
  </div>
  <span className="title">Download</span>
</button>
```

---

## ✅ CHECKLIST FINALE

Après avoir copié tous les fichiers, vérifie:

- [ ] Tous les fichiers CSS sont dans `assets/animations/`
- [ ] Les 3 photos hero sont dans `assets/photos/`
- [ ] Les 5 SVG du robot sont dans `assets/animations/robot/`
- [ ] Le logo complet est dans `assets/logo/`
- [ ] `manifest.json` est créé
- [ ] `index.css` importe toutes les animations
- [ ] Aucun fichier > 5MB (optimiser les photos si besoin)
- [ ] Les noms de fichiers n'ont pas d'espaces ni accents

---

## 🚀 COMMANDE GIT

Une fois tous les fichiers copiés:

```bash
git add frontend/public/assets/
git commit -m "feat: Add complete design assets (animations, photos, logo, robot)"
git push
```

---

## 📸 OPTIMISATION PHOTOS (si nécessaire)

Si les photos sont trop lourdes (> 500KB):

**Avec PowerShell + ImageMagick:**
```powershell
# Installer ImageMagick d'abord si pas déjà fait
# https://imagemagick.org/script/download.php

# Optimiser toutes les JPG
Get-ChildItem "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets\photos\*.jpg" | ForEach-Object {
    magick convert $_.FullName -quality 85 -resize 1920x1080^ -gravity center -extent 1920x1080 $_.FullName
}
```

---

## 💡 PROCHAINES ÉTAPES

1. ✅ Copie tous les fichiers selon la structure
2. ✅ Crée `manifest.json` et `index.css`
3. ✅ Commit et push
4. 🔜 Je vais intégrer les animations dans les composants
5. 🔜 Je vais créer les pages avec le nouveau design

**Dis-moi quand tu as fini de copier les fichiers!** 🎨
