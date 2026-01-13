# 🚀 Commandes pour démarrer le projet SANS Docker

## Chemin du projet
```
C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed
```

---

## ⚡ Méthode 1 : Scripts automatiques (RECOMMANDÉ)

### Option A : PowerShell
```powershell
.\start-no-docker.ps1
```

### Option B : Batch (CMD)
```cmd
start-no-docker.bat
```

Ces scripts vont :
- ✅ Vérifier et créer l'environnement virtuel Python si nécessaire
- ✅ Installer les dépendances automatiquement
- ✅ Initialiser la base de données
- ✅ Démarrer le backend dans une fenêtre séparée
- ✅ Démarrer le frontend dans une fenêtre séparée

---

## 🔧 Méthode 2 : Commandes manuelles

### Terminal 1 - Backend

```powershell
# Aller dans le dossier backend
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\backend"

# Activer l'environnement virtuel
.\venv\Scripts\Activate.ps1

# Si première fois, installer les dépendances
pip install -r requirements.txt

# Initialiser la base de données
python -c "from app.core.database import init_db; init_db(); print('Base de données initialisée!')"

# Démarrer le serveur backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Backend disponible sur :** http://localhost:8000  
**Documentation API :** http://localhost:8000/docs

---

### Terminal 2 - Frontend

```powershell
# Aller dans le dossier frontend
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend"

# Si première fois, installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

**Frontend disponible sur :** http://localhost:3000  
**Mode Démo :** http://localhost:3000/demo  
**Dashboard :** http://localhost:3000/dashboard

---

## 📋 Commandes complètes (copier-coller)

### Backend (Terminal 1)
```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\backend"
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -c "from app.core.database import init_db; init_db(); print('Base de données initialisée!')"
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend (Terminal 2)
```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend"
npm install
npm run dev
```

---

## 🌐 URLs de test

Une fois les deux serveurs démarrés :

- **Mode Démo** : http://localhost:3000/demo
- **Dashboard** : http://localhost:3000/dashboard
- **Login** : http://localhost:3000/login
- **Backend API** : http://localhost:8000/docs
- **Health Check** : http://localhost:8000/health

---

## ✅ Vérification

### Vérifier que le backend fonctionne :
```powershell
curl http://localhost:8000/health
```

### Vérifier que le frontend fonctionne :
Ouvrez votre navigateur et allez sur : http://localhost:3000/demo

---

## 🛑 Arrêter les services

Dans chaque terminal, appuyez sur **Ctrl+C** pour arrêter le serveur.

---

## 🐛 Problèmes courants

### Port 8000 déjà utilisé ?
```powershell
# Trouver le processus qui utilise le port 8000
netstat -ano | findstr :8000

# Tuer le processus (remplacer PID par le numéro trouvé)
taskkill /PID <PID> /F
```

### Port 3000 déjà utilisé ?
```powershell
# Trouver le processus qui utilise le port 3000
netstat -ano | findstr :3000

# Tuer le processus (remplacer PID par le numéro trouvé)
taskkill /PID <PID> /F
```

### Erreur "venv n'existe pas" ?
```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\backend"
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Erreur "node_modules n'existe pas" ?
```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\frontend"
npm install
```

---

## 📝 Notes importantes

- Le backend doit démarrer **avant** le frontend (ou en même temps)
- Le mode démo fonctionne même si le backend n'est pas démarré (données locales)
- Pour un accès complet avec l'API, les deux serveurs doivent être actifs
- Les modifications de code sont rechargées automatiquement grâce au mode `--reload`
