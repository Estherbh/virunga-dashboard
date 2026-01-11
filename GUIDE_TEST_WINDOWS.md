# 🧪 GUIDE DE TEST - VIRUNGA DASHBOARD (WINDOWS)

## 📍 CHEMIN DE TON PROJET
```
C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed
```

---

## 📋 PRÉREQUIS

Avant de commencer, assure-toi d'avoir:
- ✅ **Docker Desktop** installé et **LANCÉ** (important!)
- ✅ **Python 3.11+** installé
- ✅ **Node.js 20+** installé
- ✅ **Ta clé Gemini API** (https://makersuite.google.com/app/apikey)

---

## 🚀 ÉTAPE 1: Configuration (.env)

### 1.1 Obtenir ta clé Gemini

1. Va sur: **https://makersuite.google.com/app/apikey**
2. Connecte-toi avec ton compte Google
3. Clique sur **"Create API Key"**
4. Copie la clé (format: `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)

### 1.2 Créer/Éditer le fichier .env

**Option A - PowerShell (recommandé):**

Ouvre PowerShell et exécute:

```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"

@"
# ==========================================
# VIRUNGA DASHBOARD - CONFIGURATION
# ==========================================

# Sécurité
JWT_SECRET=dev-secret-key-change-in-production

# Base de données PostgreSQL
POSTGRES_PASSWORD=virunga123
DATABASE_URL=postgresql://virunga:virunga123@localhost:5432/virunga_db

# Redis (Cache)
REDIS_URL=redis://localhost:6379/0

# GEMINI AI (REMPLACE AVEC TA VRAIE CLÉ)
GOOGLE_AI_API_KEY=METS-TA-CLE-ICI

# Email (pour newsletters - optionnel)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre-email@gmail.com
EMAIL_PASSWORD=votre-app-password

# URLs des services
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ORA_API_URL=http://localhost:8001
"@ | Out-File -FilePath .env -Encoding utf8
```

**Option B - Manuellement:**

1. Ouvre le Bloc-notes
2. Copie le contenu ci-dessus
3. Sauvegarde sous: `C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\.env`

**Ensuite:**
1. Édite le fichier `.env` avec le Bloc-notes
2. Remplace `METS-TA-CLE-ICI` par ta vraie clé Gemini
3. Sauvegarde

---

## 🚀 ÉTAPE 2: Setup Initial

### 2.1 Vérifier Docker Desktop

1. **Lance Docker Desktop** si ce n'est pas déjà fait
2. Attends qu'il soit complètement démarré (icône verte dans la barre des tâches)
3. Vérifie en ouvrant PowerShell:
   ```powershell
   docker ps
   ```
   Si tu vois une liste (même vide), c'est bon!

### 2.2 Lancer le script de setup

Ouvre **PowerShell** ou **CMD** en tant qu'administrateur:

```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"
.\test-setup.bat
```

**Ce script va:**
- ✅ Vérifier que Docker est lancé
- ✅ Vérifier le fichier .env
- ✅ Démarrer PostgreSQL et Redis (via Docker)
- ✅ Créer l'environnement Python
- ✅ Installer les dépendances
- ✅ Initialiser la base de données
- ✅ Créer toutes les tables

**Durée estimée:** 2-3 minutes

---

## 🚀 ÉTAPE 3: Lancer tous les services + Tests

```powershell
.\test-all.bat
```

**Ce script va:**
- ✅ Démarrer le Backend (port 8000)
- ✅ Démarrer Ora AI (port 8001)
- ✅ Démarrer le Frontend (port 3000)
- ✅ Attendre 30 secondes
- ✅ Exécuter des tests automatiques
- ✅ Afficher les résultats

**Tu verras:**
```
========================================
VIRUNGA DASHBOARD - TEST COMPLET
========================================

Demarrage des services...

1. Backend (FastAPI)...
   [OK] Backend demarre
2. Ora AI (FastAPI)...
   [OK] Ora AI demarre
3. Frontend (Next.js)...
   [OK] Frontend demarre

Attente du demarrage complet (30 secondes)...

========================================
TESTS DES SERVICES
========================================

[OK] Backend accessible
[OK] Ora AI accessible
[OK] Frontend accessible

... (plus de tests)
```

**Note:** Les logs sont dans le dossier `logs\`

---

## 🧪 ÉTAPE 4: Tests Manuels dans le Navigateur

### 4.1 Dashboard Principal

Ouvre ton navigateur (Chrome, Edge, Firefox):

```
http://localhost:3000/dashboard
```

**Ce que tu dois voir:**
- ✅ Sidebar avec navigation (Vue Générale, Activités, Visites, etc.)
- ✅ Sélecteur de langue **FR/EN** en bas de la sidebar
- ✅ 4 KPI cards en haut (Activités, Participants, Newsletters, Visites)
- ✅ Graphique d'évolution temporelle

**Teste chaque onglet:**

1. **Vue Générale** → 4 KPI + graphique évolution
2. **Activités Terrain** → 6 graphiques
3. **Visites et Stages** → 3 graphiques + filtre organisation
4. **Newsletter** → 3 graphiques + boutons "Créer Newsletter" et "Page d'Inscription"
5. **Terrain Virunga** → 6 graphiques
6. **Limites du Parc** → 3 graphiques au-dessus de la carte
7. **Ora** → Interface de chat avec l'AI

---

### 4.2 Tester le Changement de Langue

**En bas de la sidebar:**

1. Clique sur **🇬🇧 EN**
   - Les textes passent en anglais
2. Clique sur **🇫🇷 FR**
   - Les textes repassent en français

La préférence est sauvegardée automatiquement.

---

### 4.3 Tester la Newsletter - Inscription Publique

```
http://localhost:3000/newsletter/subscribe
```

**Actions:**
1. Remplis le formulaire:
   - **Email:** test@virunga.org
   - **Prénom:** Jean
   - **Nom:** Dupont
   - **Organisation:** Test Org
   - **Secteur:** Conservation
2. Clique sur **"S'inscrire à la Newsletter"**
3. Tu devrais voir un message de succès

---

### 4.4 Tester la Newsletter - Création (Owner Only)

```
http://localhost:3000/newsletter/create
```

**Actions:**
1. **Titre de la campagne:** Newsletter Janvier 2025
2. **Sujet de l'email:** Actualités du mois de janvier
3. **Thème:** Conservation
4. **Contenu:**
   ```html
   <h2>Bonjour à tous! 👋</h2>
   <p>Voici les actualités du Parc National des Virunga pour ce mois de janvier.</p>

   <h3>Faits marquants:</h3>
   <ul>
     <li>250 activités terrain réalisées</li>
     <li>18,000 participants sensibilisés</li>
     <li>12 nouvelles visites organisées</li>
   </ul>

   <p>Merci pour votre soutien! 🦍</p>
   ```
5. Regarde la **prévisualisation** en bas qui se met à jour en temps réel
6. Clique sur **"Créer le brouillon"**

---

### 4.5 Tester Ora AI

**Dans le dashboard, onglet Ora:**

Pose des questions à Ora (exemples):

```
Bonjour Ora! Peux-tu me donner un résumé des activités du mois?
```

```
Quelles sont les tendances que tu observes dans nos données?
```

```
Recommande-moi 3 actions pour améliorer notre engagement communautaire.
```

```
Analyse les statistiques de visites et dis-moi ce qui attire ton attention.
```

**Tu devrais voir:**
- ✅ Ora répond avec sa personnalité (amicale, professionnelle, concise)
- ✅ Réponses en français
- ✅ Suggestions concrètes et actionnables
- ✅ Analyses basées sur les données

**Si Ora ne répond pas:**
- Vérifie que ta clé Gemini est correcte dans `.env`
- Regarde les logs: `type logs\ora.log`

---

### 4.6 Tester les API (Documentation Interactive)

**Backend API:**
```
http://localhost:8000/docs
```

**Ora AI API:**
```
http://localhost:8001/docs
```

Ces pages te permettent de tester toutes les routes API directement dans le navigateur.

---

## 🔍 ÉTAPE 5: Vérifier les Logs

Si quelque chose ne fonctionne pas, vérifie les logs:

**Backend:**
```powershell
type "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\logs\backend.log"
```

**Ora AI:**
```powershell
type "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\logs\ora.log"
```

**Frontend:**
```powershell
type "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\logs\frontend.log"
```

**En temps réel (PowerShell):**
```powershell
Get-Content "logs\backend.log" -Wait
```

---

## 📊 ÉTAPE 6: Tester avec curl (PowerShell)

Si tu as `curl` installé (Windows 10/11 l'a par défaut):

**Créer un abonné:**
```powershell
curl -X POST http://localhost:8000/api/v1/newsletter/subscribe -H "Content-Type: application/json" -d '{\"email\":\"test2@virunga.org\",\"prenom\":\"Marie\",\"nom\":\"Martin\"}'
```

**Lister les abonnés:**
```powershell
curl http://localhost:8000/api/v1/newsletter/subscribers
```

**Stats Newsletter:**
```powershell
curl http://localhost:8000/api/v1/newsletter/stats
```

**Chat avec Ora:**
```powershell
curl -X POST http://localhost:8001/api/v1/chat -H "Content-Type: application/json" -d '{\"message\":\"Bonjour Ora!\",\"context\":{}}'
```

---

## 🛑 ARRÊTER LES SERVICES

**Pour tout arrêter proprement:**

```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed"
.\stop-services.bat
```

Ce script arrête:
- ✅ Backend (uvicorn)
- ✅ Frontend (Node.js)
- ✅ Ora AI (uvicorn)
- ✅ PostgreSQL et Redis (Docker)

---

## ✅ CHECKLIST COMPLÈTE

- [ ] Docker Desktop installé et **lancé**
- [ ] Clé Gemini ajoutée dans `.env`
- [ ] Script `test-setup.bat` exécuté avec succès
- [ ] PostgreSQL et Redis démarrés
- [ ] Base de données initialisée
- [ ] Script `test-all.bat` exécuté
- [ ] Backend accessible (http://localhost:8000)
- [ ] Ora AI accessible (http://localhost:8001)
- [ ] Frontend accessible (http://localhost:3000)
- [ ] Dashboard s'affiche correctement
- [ ] Tous les onglets fonctionnent
- [ ] Sélecteur de langue FR/EN fonctionne
- [ ] Newsletter subscription fonctionne
- [ ] Newsletter creation fonctionne
- [ ] Ora répond aux questions
- [ ] Tous les graphiques s'affichent

---

## 🐛 DÉPANNAGE

### Problème 1: "Docker Desktop n'est pas lancé"

**Solution:**
1. Lance Docker Desktop depuis le menu Démarrer
2. Attends l'icône verte dans la barre des tâches
3. Relance `test-setup.bat`

---

### Problème 2: "Le port 5432 est déjà utilisé"

**Solution:**
```powershell
# Arrêter PostgreSQL s'il tourne déjà
docker-compose down
# Redémarrer
docker-compose up -d postgres redis
```

---

### Problème 3: "Ora ne répond pas" ou "API Key error"

**Vérifier la clé:**
```powershell
findstr GOOGLE_AI_API_KEY .env
```

Si tu vois `METS-TA-CLE-ICI`, ta clé n'est pas configurée!

**Solution:**
1. Va sur: https://makersuite.google.com/app/apikey
2. Crée/copie ta clé
3. Édite `.env` avec le Bloc-notes
4. Remplace `METS-TA-CLE-ICI` par ta vraie clé
5. Sauvegarde
6. Relance `test-all.bat`

---

### Problème 4: "ModuleNotFoundError" (Python)

**Solution:**
```powershell
cd backend
.\venv\Scripts\activate
pip install -r requirements.txt
deactivate
cd ..
```

---

### Problème 5: Frontend ne se connecte pas à l'API

**Vérifier les URLs:**
```powershell
findstr NEXT_PUBLIC .env
```

Devrait afficher:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ORA_API_URL=http://localhost:8001
```

**Si incorrect, édite `.env` et relance.**

---

### Problème 6: "npm install" échoue

**Solution:**
```powershell
cd frontend
# Nettoyer le cache
npm cache clean --force
# Supprimer node_modules
rmdir /s /q node_modules
# Réinstaller
npm install
cd ..
```

---

## 📞 COMMANDES UTILES

**Voir les processus Python:**
```powershell
tasklist | findstr python
```

**Voir les processus Node:**
```powershell
tasklist | findstr node
```

**Voir ce qui utilise le port 3000:**
```powershell
netstat -ano | findstr :3000
```

**Tuer un processus par PID:**
```powershell
taskkill /F /PID <PID>
```

**Logs Docker:**
```powershell
docker-compose logs postgres
docker-compose logs redis
```

---

## 🎉 FÉLICITATIONS!

Si tout fonctionne, tu as maintenant:

✅ **Dashboard complet** avec 25+ graphiques interactifs
✅ **Système Newsletter** avec PostgreSQL (abonnés, campagnes, tracking)
✅ **Ora AI** avec Gemini (personnalité proactive, insights automatiques)
✅ **Système multilingue** FR/EN avec traductions
✅ **Interface création Newsletter** avec éditeur HTML
✅ **Tracking clics/ouvertures** pour mesurer l'engagement
✅ **API complète** documentée (Swagger)
✅ **Stats détaillées** (taux d'ouverture, taux de clic)

---

## 📚 DOCUMENTATION SUPPLÉMENTAIRE

**API Backend:**
- Docs: http://localhost:8000/docs
- Redoc: http://localhost:8000/redoc

**API Ora:**
- Docs: http://localhost:8001/docs
- Redoc: http://localhost:8001/redoc

**Fichiers de configuration:**
- Backend: `backend/app/core/config.py`
- Database: `backend/app/core/database.py`
- Modèles: `backend/app/models/`
- Routes: `backend/app/api/v1/`

**Traductions:**
- Français: `frontend/src/messages/fr.json`
- Anglais: `frontend/src/messages/en.json`

---

## 🚀 PROCHAINES ÉTAPES

Maintenant que tout fonctionne, tu peux:

1. **Tester toutes les fonctionnalités** manuellement
2. **Créer des vraies newsletters** et les envoyer
3. **Discuter avec Ora** pour obtenir des insights
4. **Explorer les graphiques** et filtres
5. **Personnaliser les traductions** FR/EN
6. **Ajouter des abonnés** via la page publique
7. **Analyser les stats** de tes newsletters

**Bon test! 🦍**
