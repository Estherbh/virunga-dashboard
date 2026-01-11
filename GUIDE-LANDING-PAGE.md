# 🌐 GUIDE TEST - LANDING PAGE NEWSLETTER

**Page de capture newsletter - Connectée à la base SQLite**

---

## ✅ Ce qui a été créé

### 1. Landing Page Publique (`/newsletter/subscribe`)
- 🎨 Design moderne avec hero section
- 📊 Stats en temps réel (abonnés, satisfaction)
- 💎 Section avantages (Conservation, Communauté, Recherche, Impact)
- 📝 Formulaire d'inscription complet
- 🔗 Lien "Retour au Dashboard"

### 2. Backend Intégré
- ✅ Connexion directe à FastAPI
- ✅ Sauvegarde dans base SQLite (`backend/virunga.db`)
- ✅ Validation email
- ✅ Détection doublons
- ✅ Nouveaux champs: `nom`, `organisation`, `secteur_interet`

---

## 🚀 COMMENT TESTER (3 étapes)

### Étape 1: Recréer la base de données

La base a de nouveaux champs! Tu dois la recréer:

```batch
double-cliquez: recreate-database.bat
```

⏱️ Durée: 5 secondes

---

### Étape 2: Démarre les services

Si ce n'est pas déjà fait:

```powershell
# Dans PowerShell (comme tu as fait avant)
if (!(Test-Path logs)) { mkdir logs }

cd backend
.\venv\Scripts\Activate.ps1
$env:DATABASE_URL = "sqlite:///./virunga.db"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; .\venv\Scripts\Activate.ps1; `$env:DATABASE_URL='sqlite:///./virunga.db'; uvicorn app.main:app --host 0.0.0.0 --port 8000"
cd ..

Start-Sleep -Seconds 5

cd frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dev"
cd ..
```

Ou si les services tournent déjà, c'est OK! 👍

---

### Étape 3: Ouvre la landing page

```
http://localhost:3000/newsletter/subscribe
```

---

## 🎯 TESTS À FAIRE

### Test 1: Inscription normale
1. Remplis le formulaire:
   - Email: `test@virunga.org`
   - Prénom: `Jean`
   - Nom: `Dupont`
   - Organisation: `WWF`
   - Secteur: `🌋 Nyiragongo`

2. Clique "S'inscrire maintenant"

3. ✅ **Résultat attendu:**
   ```
   ✓ Inscription réussie! Bienvenue dans notre communauté.
   Vous recevrez bientôt votre première newsletter.
   ```

---

### Test 2: Vérifier dans la base

Ouvre une nouvelle fenêtre PowerShell:

```powershell
cd backend
.\venv\Scripts\Activate.ps1

python -c "from sqlalchemy import create_engine; from sqlalchemy.orm import sessionmaker; engine = create_engine('sqlite:///virunga.db'); Session = sessionmaker(bind=engine); db = Session(); from app.models.newsletter import NewsletterSubscriber; subs = db.query(NewsletterSubscriber).all(); print(f'\n📧 {len(subs)} abonné(s):\n'); [print(f'  - {s.prenom} {s.nom} <{s.email}> | {s.organisation or 'Aucune'} | {s.secteur_interet or 'Tous'}') for s in subs]"
```

✅ **Résultat attendu:**
```
📧 1 abonné(s):

  - Jean Dupont <test@virunga.org> | WWF | Nyiragongo
```

---

### Test 3: Doublon (email déjà inscrit)

1. Retourne sur la landing page
2. Essaye de t'inscrire avec `test@virunga.org`

3. ✅ **Résultat attendu:**
   ```
   ❌ Email déjà inscrit
   ```

---

### Test 4: Voir les stats dans le dashboard

1. Va sur `http://localhost:3000/dashboard`
2. Clique sur l'onglet **"Newsletter"**
3. ✅ Tu devrais voir:
   - Total Abonnés: **1**
   - L'abonné dans la liste

---

## 🔍 VÉRIFICATIONS VISUELLES

### Sur la landing page, tu devrais voir:

✅ **Header:**
- Lien "Retour au Dashboard" (en haut à gauche)

✅ **Hero Section:**
- Badge "Rejoignez notre communauté"
- Titre "Restez Connecté à Virunga" (gradient vert)
- Description
- Stats: **2,500+ Abonnés** | **12 Newsletters/an** | **5★ Satisfaction**

✅ **Formulaire:**
- Background blanc avec coins arrondis
- Header vert avec icône mail
- Champs: Email, Prénom, Nom, Organisation, Secteur
- Bouton vert "S'inscrire maintenant"
- Note RGPD en bas

✅ **Benefits Section:**
4 cartes avec:
- 🌿 Conservation
- 👥 Communauté
- 📖 Recherche
- ❤️ Impact

✅ **Footer:**
- Logo montagne
- Copyright 2025
- Lien "Accès Dashboard"

---

## 🎨 DESIGN

### Couleurs:
- Background: Dégradé vert foncé (emerald-950 → green-900 → teal-950)
- Formulaire: Blanc pur
- Header formulaire: Dégradé vert (emerald-600 → green-600)
- Boutons: Hover avec scale effect

### Animations:
- Hover sur benefits cards: scale 1.1
- Bouton submit: scale sur click
- Messages succès/erreur: slide-in animation

---

## 📊 GESTION (OWNER ONLY)

### Pages réservées au Owner:

1. **Dashboard - Onglet Newsletter:**
   - Liste des abonnés
   - Stats globales
   - Graphiques

2. **Créer Newsletter (`/newsletter/create`):**
   - Rédaction
   - Preview
   - Envoi

3. **API Backend (`http://localhost:8000/docs`):**
   - `/api/v1/newsletter/subscribers` (GET) - Liste abonnés
   - `/api/v1/newsletter/stats` (GET) - Statistiques
   - `/api/v1/newsletter/campaigns` (POST) - Créer campagne

---

## ❓ PROBLÈMES COURANTS

### Le formulaire ne soumet pas
```bash
# Vérifie que le backend tourne
curl http://localhost:8000/health
```

### Erreur "Email déjà inscrit" sans raison
```batch
# Recrée la base
recreate-database.bat
```

### Les nouveaux champs (nom, org, secteur) ne s'affichent pas
```bash
# La base est ancienne, recrée-la:
recreate-database.bat
```

---

## ✨ PROCHAINES ÉTAPES

Une fois la landing page testée, on fera:

1. ❌ Enlever "Top 5" des graphiques
2. 🗺️ Légende carte en noir
3. 💾 Téléchargement graphiques
4. 📊 Graphiques mensuels partout
5. 📎 Upload PDF/images newsletter
6. 📄 Génération rapports
7. 🤖 Ora proactive
8. Et tout le reste! 🚀

---

**Questions?** Teste la page et dis-moi ce que tu en penses! 🎉
