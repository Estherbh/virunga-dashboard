# 🧪 GUIDE DE TEST - VIRUNGA DASHBOARD

## 📋 PRÉREQUIS

Avant de commencer, assure-toi d'avoir:
- ✅ Docker et Docker Compose installés
- ✅ Python 3.11+ installé
- ✅ Node.js 20+ installé
- ✅ Ta clé Gemini API (https://makersuite.google.com/app/apikey)

---

## 🚀 ÉTAPE 1: Configuration (.env)

### 1.1 Obtenir ta clé Gemini

1. Va sur: **https://makersuite.google.com/app/apikey**
2. Connecte-toi avec ton compte Google
3. Clique sur **"Create API Key"**
4. Copie la clé (elle ressemble à: `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)

### 1.2 Éditer le fichier .env

```bash
cd /home/user/virunga-dashboard
nano .env
```

Trouve la ligne:
```
GOOGLE_AI_API_KEY=METS-TA-CLE-ICI
```

Remplace `METS-TA-CLE-ICI` par ta vraie clé Gemini.

Sauvegarde avec: **Ctrl+X**, puis **Y**, puis **Enter**

---

## 🚀 ÉTAPE 2: Setup Initial

Lance le script de setup:

```bash
cd /home/user/virunga-dashboard
./test-setup.sh
```

Ce script va:
- ✅ Vérifier que tout est en ordre
- ✅ Démarrer PostgreSQL et Redis (via Docker)
- ✅ Initialiser la base de données
- ✅ Créer toutes les tables nécessaires

**Si tu vois des erreurs:**
- Assure-toi que Docker est démarré: `docker ps`
- Vérifie que les ports 5432 et 6379 sont libres

---

## 🚀 ÉTAPE 3: Lancer Tous les Services

Lance le script de test complet:

```bash
./test-all.sh
```

Ce script va:
- ✅ Démarrer le Backend (port 8000)
- ✅ Démarrer Ora AI (port 8001)
- ✅ Démarrer le Frontend (port 3000)
- ✅ Exécuter des tests automatiques
- ✅ Afficher les résultats

**Attends environ 30 secondes** que tous les services démarrent.

---

## 🧪 ÉTAPE 4: Tests Manuels

### 4.1 Tester le Frontend

Ouvre ton navigateur:

**Page principale:**
```
http://localhost:3000/dashboard
```

**Ce que tu devrais voir:**
- ✅ Sidebar avec navigation
- ✅ Sélecteur de langue FR/EN en bas de la sidebar
- ✅ Vue Générale avec 4 KPI cards
- ✅ Graphique d'évolution

**Teste les onglets:**
1. **Activités Terrain** → 6 graphiques
2. **Visites et Stages** → 3 graphiques + filtre organisation
3. **Newsletter** → 3 graphiques + bouton "Créer Newsletter" (si owner)
4. **Terrain Virunga** → 6 graphiques
5. **Limites du Parc** → 3 graphiques au-dessus de la carte
6. **Ora** → Chat avec l'assistant AI

---

### 4.2 Tester la Newsletter

#### Test 1: Page d'inscription (publique)

```
http://localhost:3000/newsletter/subscribe
```

**Actions:**
1. Remplis le formulaire avec un email de test
2. Clique sur "S'inscrire"
3. Tu devrais voir un message de succès

#### Test 2: Créer une newsletter (owner only)

```
http://localhost:3000/newsletter/create
```

**Actions:**
1. Remplis le titre: "Test Newsletter Janvier"
2. Sujet: "Actualités du mois"
3. Thème: "Conservation"
4. Contenu:
   ```html
   <h2>Bonjour!</h2>
   <p>Voici les actualités du mois de janvier.</p>
   <ul>
     <li>Activité 1</li>
     <li>Activité 2</li>
   </ul>
   ```
5. Regarde la prévisualisation en bas
6. Clique "Créer le brouillon"

---

### 4.3 Tester Ora AI

**Dans le dashboard, onglet Ora:**

Pose des questions à Ora:

```
"Bonjour Ora, peux-tu me donner un résumé des activités du mois?"
```

```
"Quelles sont les tendances que tu observes?"
```

```
"Recommande-moi 3 actions pour améliorer nos activités"
```

**Tu devrais voir:**
- ✅ Ora répond avec sa personnalité (amicale, professionnelle)
- ✅ Réponses en français
- ✅ Suggestions concrètes et actionnables

---

### 4.4 Tester le changement de langue

**En bas de la sidebar:**
1. Clique sur 🇬🇧 EN
2. Observe que certains textes passent en anglais
3. Clique sur 🇫🇷 FR pour revenir en français

**Note:** Toutes les traductions ne sont pas encore appliquées partout, mais le système est en place.

---

## 🔍 ÉTAPE 5: Vérifier les Logs

Si quelque chose ne fonctionne pas, regarde les logs:

**Backend:**
```bash
tail -f /home/user/virunga-dashboard/logs/backend.log
```

**Ora AI:**
```bash
tail -f /home/user/virunga-dashboard/logs/ora.log
```

**Frontend:**
```bash
tail -f /home/user/virunga-dashboard/logs/frontend.log
```

---

## 📊 ÉTAPE 6: Tester les API directement

### Documentation interactive:

**Backend API:**
```
http://localhost:8000/docs
```

**Ora AI API:**
```
http://localhost:8001/docs
```

### Tester manuellement avec curl:

**Créer un abonné newsletter:**
```bash
curl -X POST http://localhost:8000/api/v1/newsletter/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test2@virunga.org",
    "prenom": "Jean",
    "nom": "Dupont"
  }'
```

**Lister les abonnés:**
```bash
curl http://localhost:8000/api/v1/newsletter/subscribers
```

**Stats Newsletter:**
```bash
curl http://localhost:8000/api/v1/newsletter/stats
```

**Chat avec Ora:**
```bash
curl -X POST http://localhost:8001/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Bonjour Ora!",
    "context": {}
  }'
```

---

## 🛑 ARRÊTER LES SERVICES

Pour arrêter tous les services:

```bash
# Arrêter tous les processus Python et Node
pkill -f 'uvicorn|next'

# Arrêter Docker
docker-compose down
```

---

## ✅ CHECKLIST COMPLÈTE

- [ ] Clé Gemini ajoutée dans .env
- [ ] Script test-setup.sh exécuté avec succès
- [ ] PostgreSQL démarré
- [ ] Base de données initialisée
- [ ] Script test-all.sh exécuté
- [ ] Backend accessible (http://localhost:8000)
- [ ] Ora AI accessible (http://localhost:8001)
- [ ] Frontend accessible (http://localhost:3000)
- [ ] Dashboard s'affiche correctement
- [ ] Tous les onglets fonctionnent
- [ ] Sélecteur de langue fonctionne
- [ ] Newsletter subscription fonctionne
- [ ] Newsletter creation fonctionne
- [ ] Ora répond aux questions
- [ ] Graphiques s'affichent partout

---

## 🐛 DÉPANNAGE

### Problème: PostgreSQL ne démarre pas

```bash
# Vérifier si le port 5432 est utilisé
lsof -i :5432

# Arrêter le processus qui utilise le port
kill -9 <PID>

# Redémarrer Docker
docker-compose restart postgres
```

### Problème: Ora ne répond pas

**Vérifier la clé Gemini:**
```bash
grep GOOGLE_AI_API_KEY .env
```

Si tu vois "METS-TA-CLE-ICI", tu n'as pas encore mis ta vraie clé!

**Tester la clé directement:**
```bash
cd ora-ai-assistant
source venv/bin/activate
python -c "
import os
os.environ['GOOGLE_AI_API_KEY'] = 'TA-CLE-ICI'
import google.generativeai as genai
genai.configure(api_key=os.getenv('GOOGLE_AI_API_KEY'))
model = genai.GenerativeModel('gemini-1.5-flash')
response = model.generate_content('Dis bonjour')
print(response.text)
"
```

### Problème: Frontend ne se connecte pas à l'API

**Vérifier les URLs dans .env:**
```bash
grep NEXT_PUBLIC .env
```

Devraient être:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ORA_API_URL=http://localhost:8001
```

---

## 📞 BESOIN D'AIDE?

Si tu rencontres des problèmes:

1. **Vérifie les logs** (voir Étape 5)
2. **Teste les API** directement (voir Étape 6)
3. **Redémarre tout:**
   ```bash
   pkill -f 'uvicorn|next'
   docker-compose restart
   ./test-all.sh
   ```

---

## 🎉 FÉLICITATIONS!

Si tout fonctionne, tu as maintenant:

✅ Un dashboard complet avec 25+ graphiques
✅ Un système de newsletter avec PostgreSQL
✅ Ora AI avec Gemini (personnalité proactive)
✅ Système de langue FR/EN
✅ Tracking des clics et ouvertures
✅ Interface de création de newsletter
✅ Et bien plus!

**Bon test! 🚀**
