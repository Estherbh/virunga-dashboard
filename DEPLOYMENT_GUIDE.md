# 🚀 Guide de Déploiement - Virunga Dashboard

## 📋 Prérequis

- Compte Vercel (https://vercel.com)
- Compte Google Cloud avec facturation activée
- Git installé et configuré

---

## 🎨 Frontend - Déploiement sur Vercel

### Option 1 : Déploiement via Interface Web (RECOMMANDÉ)

1. **Connectez-vous à Vercel** : https://vercel.com/login

2. **Importez le projet** :
   - Cliquez sur "Add New Project"
   - Connectez votre compte GitHub/GitLab
   - Sélectionnez le repository `virunga-dashboard`

3. **Configuration du projet** :
   - **Framework Preset** : Next.js
   - **Root Directory** : `frontend`
   - **Build Command** : `npm run build`
   - **Output Directory** : `.next`

4. **Variables d'environnement** :
   Ajoutez ces variables dans les paramètres :
   ```
   NEXT_PUBLIC_API_URL=https://virunga-backend-330868703848.europe-west1.run.app
   NEXT_PUBLIC_ORA_API_URL=https://ora-ai-assistant-330868703848.europe-west1.run.app
   ```

5. **Déployez** : Cliquez sur "Deploy"

### Option 2 : Déploiement via CLI

```bash
# 1. Installer Vercel CLI
npm install -g vercel

# 2. Se connecter
vercel login

# 3. Déployer depuis le dossier frontend
cd /path/to/virunga-dashboard/frontend
vercel --prod

# Suivre les prompts :
# - Link to existing project? No
# - What's your project's name? virunga-dashboard
# - In which directory is your code located? ./
# - Want to override the settings? No
```

### 🔧 Configuration Post-Déploiement

1. **Domaine personnalisé** (optionnel) :
   - Settings → Domains
   - Ajoutez votre domaine custom

2. **Variables d'environnement** :
   - Settings → Environment Variables
   - Vérifiez que les URLs API sont correctes

3. **Branche de déploiement** :
   - Par défaut : `claude/review-repo-improvements-Qt4wr`
   - Settings → Git → Production Branch

---

## ☁️ Backend - Déploiement sur Google Cloud Run

### Si le backend n'est PAS encore déployé :

```bash
# 1. Activer les APIs nécessaires
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com

# 2. Se placer dans le dossier backend
cd backend

# 3. Créer un Dockerfile (si pas déjà fait)
# Voir exemple ci-dessous

# 4. Déployer
gcloud run deploy virunga-backend \
  --source . \
  --region europe-west1 \
  --platform managed \
  --allow-unauthenticated \
  --memory 512Mi \
  --cpu 1 \
  --max-instances 10
```

### Si le backend EST déjà déployé (mise à jour) :

```bash
cd backend

# Redéployer avec les dernières modifications
gcloud run deploy virunga-backend \
  --source . \
  --region europe-west1
```

### Exemple Dockerfile backend (Node.js/Express) :

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY . .

EXPOSE 8080
CMD ["node", "server.js"]
```

---

## ✅ Vérification Post-Déploiement

### Frontend (Vercel)

1. **Accédez à l'URL Vercel** :
   ```
   https://virunga-dashboard-xxx.vercel.app
   ```

2. **Testez les fonctionnalités** :
   - ✅ Animations CountUp sur les KPIs
   - ✅ Export Excel/CSV/PDF
   - ✅ Mode présentation (Ctrl+P)
   - ✅ Raccourcis clavier (?)
   - ✅ Notifications toast
   - ✅ Ora AI (si owner/admin)

3. **Vérifiez la connexion API** :
   - Ouvrez la console (F12)
   - Vérifiez qu'il n'y a pas d'erreurs CORS
   - Les données doivent se charger correctement

### Backend (Cloud Run)

1. **Vérifiez le statut** :
   ```bash
   gcloud run services describe virunga-backend --region europe-west1
   ```

2. **Testez les endpoints** :
   ```bash
   curl https://virunga-backend-330868703848.europe-west1.run.app/api/v1/stats
   ```

3. **Vérifiez les logs** :
   ```bash
   gcloud run services logs read virunga-backend --region europe-west1
   ```

---

## 🔒 Configuration CORS (Important !)

Dans votre backend, assurez-vous que le domaine Vercel est autorisé :

```javascript
// backend/server.js ou app.js
const cors = require('cors');

app.use(cors({
  origin: [
    'https://virunga-dashboard-xxx.vercel.app', // Votre domaine Vercel
    'http://localhost:3000' // Dev local
  ],
  credentials: true
}));
```

Puis redéployez le backend :
```bash
cd backend
gcloud run deploy virunga-backend --source . --region europe-west1
```

---

## 🔄 Redéploiement Automatique

### Vercel (Frontend)

- **Déploiement automatique** : Chaque push sur `claude/review-repo-improvements-Qt4wr` redéploie automatiquement
- **Preview deployments** : Chaque pull request génère une URL de preview

### Cloud Run (Backend)

Pour automatiser avec Cloud Build :

```bash
# Créer cloudbuild.yaml dans le repo backend
gcloud builds submit --config cloudbuild.yaml
```

---

## 📊 Monitoring

### Vercel
- Dashboard : https://vercel.com/dashboard
- Analytics : Activez Vercel Analytics pour voir les performances
- Logs : Real-time function logs dans le dashboard

### Google Cloud Run
- Logs : https://console.cloud.google.com/logs
- Métriques : https://console.cloud.google.com/monitoring
- Alertes : Configurez des alertes sur les erreurs

---

## 🆘 Dépannage

### Erreur "Failed to fetch font"
- **Cause** : Problème réseau temporaire pendant le build
- **Solution** : Vercel réessayera automatiquement, cela fonctionne généralement

### Erreur CORS
- Vérifiez que le backend autorise le domaine Vercel
- Redéployez le backend après modification

### Variables d'environnement manquantes
- Vérifiez Settings → Environment Variables dans Vercel
- Redéployez après modification

### Backend ne répond pas
```bash
# Vérifier le statut
gcloud run services describe virunga-backend --region europe-west1

# Voir les logs
gcloud run services logs read virunga-backend --region europe-west1 --limit 50
```

---

## 🎯 URLs Finales

Une fois déployé, vous aurez :

- **Frontend** : `https://virunga-dashboard-xxx.vercel.app`
- **Backend** : `https://virunga-backend-330868703848.europe-west1.run.app`
- **Ora AI** : `https://ora-ai-assistant-330868703848.europe-west1.run.app`

---

## 📝 Checklist Finale

- [ ] Frontend déployé sur Vercel
- [ ] Variables d'environnement configurées
- [ ] Backend déployé sur Cloud Run
- [ ] CORS configuré correctement
- [ ] Tests des fonctionnalités effectués
- [ ] Animations CountUp fonctionnent
- [ ] Export Excel/CSV/PDF fonctionne
- [ ] Mode présentation (Ctrl+P) actif
- [ ] Raccourcis clavier opérationnels
- [ ] Notifications toast affichées
- [ ] Ora AI accessible (owner/admin)
- [ ] Domaine personnalisé configuré (optionnel)

---

## 🚀 C'est prêt !

Votre dashboard Virunga avec toutes ses améliorations est maintenant en production ! 🎉
