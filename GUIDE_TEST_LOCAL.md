# 🧪 GUIDE DE TEST LOCAL - Virunga Dashboard

Date: 10 Janvier 2025
Version: 2.0.0
Branche: `claude/review-repo-improvements-Qt4wr`

---

## 📋 RÉSUMÉ DES MODIFICATIONS

### ✅ Ce qui a été fait :

1. **Navigation Unifiée** : Suppression des pages séparées, tout est maintenant dans `/dashboard` avec système de tabs
2. **Routes Backend Activées** : 4 nouveaux modules API (auth, data, newsletter, ora)
3. **Graphiques Google Forms** : Ajout de visualisations colorées sur tous les onglets
4. **Données de Démo** : 6 mois de données pour tous les modules
5. **Évolutions Temporelles** : Line charts sur 7 onglets

### 📊 Statistiques :
- **Frontend** : 1538 lignes dans dashboard/page.tsx
- **Backend** : 4 nouveaux fichiers API (155 lignes ajoutées)
- **Supprimé** : 3341 lignes (pages dupliquées)
- **Composants** : 9 composants React prêts

---

## 🚀 DÉMARRAGE RAPIDE

### Option 1 : Avec Docker (Recommandé)

```bash
# 1. Arrêter tout ce qui tourne
docker-compose down

# 2. Rebuild complet
docker-compose build --no-cache

# 3. Démarrer tous les services
docker-compose up -d

# 4. Vérifier que tout tourne
docker-compose ps

# 5. Voir les logs
docker-compose logs -f
```

**URLs à tester** :
- Frontend : http://localhost:3000
- Dashboard : http://localhost:3000/dashboard
- Mode Démo : http://localhost:3000/demo ← **RECOMMANDÉ**
- Backend API : http://localhost:8000/docs
- Ora AI : http://localhost:8001/docs

### Option 2 : Sans Docker (Development)

#### Terminal 1 - Backend :
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

#### Terminal 2 - Frontend :
```bash
cd frontend
npm install
npm run dev
```

**IMPORTANT** : Si le serveur dev tourne déjà, **REDÉMARREZ-LE** :
```bash
# Ctrl+C pour arrêter
# Puis :
npm run dev
```

---

## ✅ CHECKLIST DE TEST

### 1. Backend API (http://localhost:8000/docs)

- [ ] **Route racine** : `GET /` → Retourne info API
- [ ] **Health check** : `GET /health` → Status "healthy"
- [ ] **Status API** : `GET /api/v1/status` → Services "connected"
- [ ] **Stats** : `GET /api/v1/data/stats` → 6 statistiques
- [ ] **Auth** : `POST /api/v1/auth/login` → Token + user
- [ ] **Data routes** : `GET /api/v1/data/activites`, `/visites`, `/presse`, `/terrains`, `/limites`

**Test Rapide Backend** :
```bash
# Test health check
curl http://localhost:8000/health

# Test stats
curl http://localhost:8000/api/v1/data/stats

# Test login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@virunga.org","password":"test123"}'
```

### 2. Frontend - Mode Démo (http://localhost:3000/demo)

#### A. Navigation (Sidebar gauche)

- [ ] **Vue Générale** → KPI cards avec animations
- [ ] **Activités Terrain** → Évolution temporelle + table
- [ ] **Contenu Média** → Graphique vert + badges colorés
- [ ] **Visites & Stages** → Doughnut + Bar charts Google Forms
- [ ] **Revue de Presse** → Sentiment analysis + portée
- [ ] **Newsletter** → Taux d'ouverture par thème
- [ ] **BD Terrains** → Type/Thème répartition
- [ ] **Limites du Parc** → Carte Leaflet avec 8 points GPS
- [ ] **Assistant IA** → Chat Ora (si owner/admin)

#### B. Fonctionnalités Avancées

**Sur chaque onglet** :
- [ ] Bouton **Export** (PDF/Excel) fonctionne
- [ ] **Évolution temporelle** affiche courbe avec lignes connectées
- [ ] **Graphiques colorés** style Google Forms
- [ ] **Filtres** et statistiques affichées
- [ ] **Tables** scrollables avec données

**Raccourcis clavier** :
- [ ] `?` → Ouvrir aide raccourcis
- [ ] `Ctrl+P` → Mode présentation
- [ ] `g` puis `d` → Aller au Dashboard
- [ ] `g` puis `a` → Aller aux Activités
- [ ] `ESC` → Fermer aide

**Header** :
- [ ] Badge "LIVE" clignote (vert)
- [ ] Bouton présentation fonctionne
- [ ] Search et notifications visibles

#### C. Graphiques à Vérifier

**Couleurs Google Forms attendues** :
- 🔵 Bleu : #4285F4
- 🟢 Vert : #34A853
- 🟡 Jaune : #FBBC04
- 🔴 Rouge : #EA4335
- 🟣 Violet : #8B5CF6

**Évolutions Temporelles** (6 mois - Août 2024 à Janvier 2025) :
```
Onglet            | Couleur  | Données
------------------|----------|------------------
Dashboard         | Blanc    | Nb activités/mois
Activités         | Blanc    | Nb activités/mois
Contenu Média     | Vert     | Nb contenus/mois
Visites & Stages  | Violet   | Nb visiteurs/mois
Revue de Presse   | Rouge    | Nb articles/mois
BD Terrains       | Jaune    | Nb participants/mois
Newsletter        | Violet   | Nb ouvertures/mois
```

**Graphiques KPI** :
```
Onglet              | Type Chart        | Labels
--------------------|-------------------|-------------------------
Visites & Stages    | Doughnut + Bar    | Type, Groupe
Revue de Presse     | Doughnut + Bar    | Sentiment, Portée
BD Terrains         | Doughnut + Bar    | Type, Thème
Newsletter          | Bar + Doughnut    | Taux/Thème, Répartition
```

#### D. Carte Interactive (Limites du Parc)

- [ ] Basemap OpenStreetMap s'affiche
- [ ] **8 points GPS** visibles :
  - 5 Bornes Primaires (marqueurs verts)
  - 3 Bornes Secondaires (marqueurs bleus)
- [ ] Clic sur marqueur → Popup avec détails
- [ ] Légende en bas à droite
- [ ] Lien "Ouvrir dans Google Maps" fonctionne
- [ ] Zoom/Pan fonctionne

#### E. Données de Démo

**Vérifier que les données s'affichent** :
- [ ] **Activités** : 24 entrées (6 mois)
- [ ] **Contenu Média** : 18 contenus (Videos, Photos, Articles)
- [ ] **Visites** : 18 visites (Touristes + Stagiaires)
- [ ] **Presse** : 18 articles (Positif/Neutre)
- [ ] **Terrains** : 18 collectes (Enquête, Focus, Interview)
- [ ] **Newsletter** : 6 campagnes (taux ouverture)
- [ ] **Limites** : 8 points GPS (secteurs Virunga)

---

## 🐛 PROBLÈMES COURANTS

### Frontend ne se met pas à jour ?

```bash
# 1. Arrêter le serveur (Ctrl+C)
# 2. Nettoyer cache Next.js
rm -rf .next
# 3. Relancer
npm run dev
```

### Port déjà utilisé ?

```bash
# Tuer process sur port 3000
lsof -ti:3000 | xargs kill -9
# Ou sur port 8000
lsof -ti:8000 | xargs kill -9
```

### Backend ne démarre pas ?

```bash
# Vérifier les logs
docker-compose logs backend

# Ou en dev :
cd backend
python -m uvicorn app.main:app --reload
```

### Carte Leaflet ne s'affiche pas ?

- Vérifier la console navigateur (F12)
- S'assurer que `limitesData` contient 8 points
- Recharger la page (Ctrl+R)

### Charts.js erreurs ?

- Vérifier que `chart.js` est installé : `npm list chart.js`
- Réinstaller si besoin : `npm install chart.js react-chartjs-2`

---

## 📸 SCREENSHOTS ATTENDUS

### Dashboard Principal
```
┌──────────────────────────────────────┐
│ Message bienvenue                     │
├──────────────────────────────────────┤
│ 4 KPI Cards (Activités, Participants,│
│ Articles Presse, Nouveau Rapport)     │
├──────────────────────────────────────┤
│ Graphique ligne 6 mois blanc          │
└──────────────────────────────────────┘
```

### Onglet avec Évolution + Graphiques
```
┌──────────────────────────────────────┐
│ Évolution Temporelle (Line chart)     │
├─────────────────┬────────────────────┤
│ Doughnut Chart  │ Bar Chart          │
├─────────────────┴────────────────────┤
│ Table de données scrollable           │
└──────────────────────────────────────┘
```

### Carte Limites
```
┌──────────────────────────────────────┐
│                                       │
│    🗺️ OpenStreetMap                  │
│         avec 8 📍 markers             │
│                                       │
│                    ┌─────────────┐   │
│                    │ LÉGENDE     │   │
│                    │ 🟢 Primaire │   │
│                    │ 🔵 Second.  │   │
│                    │ 🟠 Autre    │   │
│                    └─────────────┘   │
└──────────────────────────────────────┘
```

---

## ✅ CRITÈRES DE RÉUSSITE

Le test est **RÉUSSI** si :

1. ✅ Backend API répond sur tous les endpoints
2. ✅ Frontend charge sans erreurs console
3. ✅ Tous les 9 onglets s'affichent correctement
4. ✅ Évolutions temporelles montrent **lignes connectées** (pas que des points)
5. ✅ Graphiques Google Forms affichent **couleurs correctes**
6. ✅ Carte Leaflet affiche **8 marqueurs GPS**
7. ✅ Export PDF/Excel fonctionne
8. ✅ Mode présentation (Ctrl+P) fonctionne
9. ✅ Pas de message "Module en cours de développement"
10. ✅ Données de démo affichées (6 mois)

---

## 📊 MÉTRIQUES DE PERFORMANCE

**Temps de chargement attendus** :
- Page initiale : < 3s
- Navigation entre tabs : < 200ms
- Export PDF : < 2s
- Carte Leaflet : < 1s

**Bundles Next.js** :
- `/` : ~500 KB
- `/dashboard` : ~2 MB (avec Chart.js + Leaflet)
- `/demo` : ~1.9 MB

---

## 🎯 PROCHAINES ÉTAPES APRÈS TESTS

### Si tout fonctionne ✅ :

1. **Déployer sur Vercel** :
   ```bash
   vercel --prod
   ```

2. **Redéployer Backend Cloud Run** :
   ```bash
   gcloud run deploy virunga-backend \
     --source ./backend \
     --region europe-west1
   ```

3. **Tester en production** :
   - URL Vercel : https://virunga-dashboard-zhpzv.vercel.app/demo
   - Vérifier backend API connecté

### Si problèmes ❌ :

1. Noter les erreurs exactes (console, logs)
2. Prendre screenshots
3. Partager avec développeur

---

## 📝 RAPPORT DE TEST

**Template** :

```
Date: __________
Testeur: __________

BACKEND API
[ ] Health check OK
[ ] Routes data OK
[ ] Auth OK
Erreurs: _________________________________

FRONTEND
[ ] Dashboard OK
[ ] Activités OK
[ ] Contenu Média OK
[ ] Visites OK
[ ] Presse OK
[ ] Terrains OK
[ ] Newsletter OK
[ ] Limites (carte) OK
[ ] Ora AI OK

GRAPHIQUES
[ ] Évolutions temporelles (lignes) OK
[ ] Couleurs Google Forms OK
[ ] Doughnut charts OK
[ ] Bar charts OK

FONCTIONNALITÉS
[ ] Export PDF OK
[ ] Mode présentation OK
[ ] Raccourcis clavier OK
[ ] Navigation sidebar OK

COMMENTAIRES:
_______________________________________
_______________________________________
```

---

## 🆘 SUPPORT

En cas de problème :

1. Vérifier les logs : `docker-compose logs -f`
2. Console navigateur : F12 → Console
3. Network tab : F12 → Network
4. Contacter développeur avec logs + screenshots

---

**Bonne chance pour les tests ! 🚀**

---

© 2025 Virunga Dashboard - Version 2.0.0
