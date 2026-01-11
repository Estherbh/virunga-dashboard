# 🚀 VIRUNGA DASHBOARD - SANS DOCKER

**Pour Windows - Version SQLite (pas besoin de Docker!)**

---

## ⚡ Démarrage Rapide (3 étapes)

### Étape 1: Configure ta clé Gemini

Ouvre le fichier `.env` dans le dossier racine et ajoute ta clé:

```bash
GOOGLE_AI_API_KEY=ta-vraie-cle-gemini-ici
```

💡 **Où trouver ta clé Gemini:**
- Va sur: https://aistudio.google.com/app/apikey
- Connecte-toi avec ton compte Google
- Clique sur "Create API Key"
- Copie la clé dans `.env`

---

### Étape 2: Installation (une seule fois)

Double-clique sur:
```
test-setup-no-docker.bat
```

✅ Ce script va:
- Créer les environnements Python
- Installer toutes les dépendances
- Créer la base de données SQLite
- Configurer Next.js

⏱️ Durée: ~5 minutes

---

### Étape 3: Teste tout!

Double-clique sur:
```
test-no-docker.bat
```

✅ Ce script va:
- Démarrer Backend (port 8000)
- Démarrer Ora AI (port 8001)
- Démarrer Frontend (port 3000)
- Tester toutes les APIs automatiquement

⏱️ Durée: ~2 minutes

---

## 📊 Pages à tester dans ton navigateur

Une fois les tests passés, ouvre:

| Page | URL |
|------|-----|
| **Dashboard** | http://localhost:3000/dashboard |
| **Newsletter Subscribe** | http://localhost:3000/newsletter/subscribe |
| **Newsletter Create** (Owner) | http://localhost:3000/newsletter/create |
| **API Docs Backend** | http://localhost:8000/docs |
| **API Docs Ora** | http://localhost:8001/docs |

---

## 🗄️ Base de données

**Emplacement:** `backend/virunga.db` (fichier SQLite)

- Pas besoin de PostgreSQL
- Pas besoin de Docker
- Tout fonctionne localement!

---

## 🛑 Arrêter les services

Double-clique sur:
```
stop-services.bat
```

Ou ferme simplement les fenêtres CMD.

---

## 📝 Logs

Si quelque chose ne marche pas, vérifie:

- `logs/backend.log` - Backend FastAPI
- `logs/ora.log` - Ora AI
- `logs/frontend.log` - Frontend Next.js

---

## ❓ Problèmes courants

### Backend ne démarre pas
```bash
cd backend
venv\Scripts\activate
pip install -r requirements.txt
python -m app.main
```

### Ora ne répond pas
Vérifie que ta clé Gemini est bien dans `.env`:
```bash
GOOGLE_AI_API_KEY=ta-cle-ici
```

### Frontend erreur 404
```bash
cd frontend
npm install
npm run dev
```

---

## ✨ Fonctionnalités testées

✅ **Newsletter:**
- Inscription abonnés
- Création de campagnes
- Tracking des ouvertures
- Statistiques

✅ **Ora AI:**
- Chat avec Gemini
- Personnalité proactive
- Contexte conservatoire

✅ **Système i18n:**
- Français / English
- Switcher dans sidebar
- Toutes les pages traduites

✅ **Dashboard:**
- Graphiques activités terrain
- Graphiques newsletter
- Evolution des inscriptions

---

## 🎯 C'est tout!

Pas de Docker, pas de complications.
Juste 3 fichiers .bat et c'est parti! 🚀

**Questions?** Vérifie `GUIDE_TEST_WINDOWS.md` pour plus de détails.
