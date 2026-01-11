# 🎨 GUIDE: COPIER LES ASSETS DESIGN

## 🚀 MÉTHODE AUTOMATIQUE (Recommandée)

### Option 1: Double-cliquer sur le fichier .bat

1. Va dans le dossier du projet:
   ```
   C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed
   ```

2. Double-clique sur:
   ```
   copy-design-assets.bat
   ```

3. Le script va copier tous les fichiers automatiquement !

---

### Option 2: Via PowerShell

1. Ouvre PowerShell dans le dossier du projet:
   - Clic droit sur le dossier → "Ouvrir dans Windows Terminal"
   - Ou taper: `cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"`

2. Lance le script:
   ```powershell
   .\copy-design-assets.bat
   ```

---

## 📋 MÉTHODE MANUELLE (Si le script ne marche pas)

### Étape 1: Ouvrir PowerShell

```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"
```

### Étape 2: Définir les chemins

```powershell
$source = "C:\EPx\Mnb\appli optimise\animececei"
$dest = "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets"
```

### Étape 3: Copier les animations CSS

```powershell
Copy-Item -Path "$source\animations\*.css" -Destination "$dest\animations\" -Force
```

### Étape 4: Copier les robots

```powershell
Copy-Item -Path "$source\robot\*.svg" -Destination "$dest\animations\robot\" -Force
```

### Étape 5: Copier les photos

```powershell
Copy-Item -Path "$source\photos\*.*" -Destination "$dest\photos\" -Force
```

### Étape 6: Copier les logos

```powershell
Copy-Item -Path "$source\logo\*.*" -Destination "$dest\logo\" -Force
```

---

## ✅ VÉRIFIER QUE ÇA A MARCHÉ

### Dans PowerShell:

```powershell
# Lister les animations
Get-ChildItem "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets\animations"

# Lister les robots
Get-ChildItem "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets\animations\robot"

# Lister les photos
Get-ChildItem "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets\photos"

# Lister les logos
Get-ChildItem "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend\public\assets\logo"
```

### Ou via l'Explorateur Windows:

Ouvre ces dossiers et vérifie qu'il y a des fichiers:
- `frontend\public\assets\animations\` → Doit contenir les .css
- `frontend\public\assets\animations\robot\` → Doit contenir 5 .svg
- `frontend\public\assets\photos\` → Doit contenir les images
- `frontend\public\assets\logo\` → Doit contenir les logos

---

## 🔧 DÉPANNAGE

### Problème 1: "Le chemin n'existe pas"

**Solution:** Vérifie que le dossier source existe:

```powershell
Test-Path "C:\EPx\Mnb\appli optimise\animececei"
```

Si ça retourne `False`, le dossier n'existe pas. Vérifie le chemin exact.

---

### Problème 2: "Accès refusé"

**Solution:** Lance PowerShell en tant qu'administrateur:
- Cherche "PowerShell" dans le menu Démarrer
- Clic droit → "Exécuter en tant qu'administrateur"
- Re-lance le script

---

### Problème 3: "Fichiers non trouvés"

**Solution:** Liste le contenu du dossier source:

```powershell
Get-ChildItem "C:\EPx\Mnb\appli optimise\animececei" -Recurse
```

Regarde quels fichiers existent vraiment et adapte les commandes.

---

## 🚀 APRÈS LA COPIE: GIT

Une fois que tous les fichiers sont copiés:

```bash
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"

git add frontend/public/assets/

git status
# Vérifie que les fichiers apparaissent en vert

git commit -m "feat: Add design assets (animations, photos, logo, robot)"

git push
```

---

## 📂 STRUCTURE FINALE ATTENDUE

```
frontend/public/assets/
├── animations/
│   ├── download-button.css
│   ├── spotlight-loader.css
│   ├── carousel-3d.css
│   ├── social-media-icons.css
│   ├── book-newsletter.css
│   └── robot/
│       ├── robot-idle.svg
│       ├── robot-typing.svg
│       ├── robot-success.svg
│       ├── robot-error.svg
│       └── robot-loading.svg
├── photos/
│   ├── hero-wildlife.jpg
│   ├── hero-elephants.jpg
│   └── hero-community.jpg
├── logo/
│   ├── virunga-logo-full.svg
│   ├── virunga-logo-compact.svg
│   ├── virunga-icon.svg
│   └── favicon.ico
└── fonts/ (optionnel)
```

---

## 💡 NOTES IMPORTANTES

1. **Noms de fichiers**: Pas d'espaces, pas d'accents
2. **Taille**: Les photos ne doivent pas dépasser 5MB
3. **Format**:
   - Animations: `.css`
   - Robot: `.svg`
   - Photos: `.jpg` ou `.png`
   - Logo: `.svg`, `.ico`, `.png`

---

**Besoin d'aide?** Copie l'erreur exacte et envoie-la moi ! 🚀
