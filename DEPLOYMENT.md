# 🚀 Virunga Dashboard - Guide de Déploiement Production

## Vue d'ensemble

Ce guide explique comment déployer le Dashboard Virunga en production sur **Google Cloud Platform (GCP)** et **Vercel**.

## 📋 Prérequis

- Compte Google Cloud Platform
- Compte Vercel
- Domaine personnalisé (recommandé)
- Base de données PostgreSQL
- Redis (pour les tâches asynchrones)

## 🏗️ Architecture de Production

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Vercel        │    │   GCP Cloud Run │    │   Cloud SQL     │
│   (Frontend)    │◄──►│   (Backend)     │◄──►│   (PostgreSQL)  │
│                 │    │                 │    │                 │
│ - Next.js 14    │    │ - FastAPI       │    │ - Données       │
│ - TypeScript    │    │ - Python 3.11   │    │ - Migrations    │
│ - Optimisé      │    │ - Uvicorn      │    └─────────────────┘
└─────────────────┘    └─────────────────┘             ▲
                        ▲                            │
                        │                            │
                ┌─────────────────┐                   │
                │   Redis         │                   │
                │   (Celery)      │◄──────────────────┘
                │                 │
                │ - Tâches async │
                │ - Files d'attente│
                └─────────────────┘
```

## 🔧 Configuration des Variables d'Environnement

### Backend (.env)
```bash
# Base de données
DATABASE_URL=postgresql://user:password@host:5432/database

# Sécurité
SECRET_KEY=votre-cle-secrete-très-longue-et-complexe
JWT_SECRET_KEY=votre-cle-jwt

# IA
GOOGLE_AI_API_KEY=votre-cle-google-ai

# Redis/Celery
REDIS_URL=redis://host:6379/0
CELERY_BROKER_URL=redis://host:6379/0
CELERY_RESULT_BACKEND=redis://host:6379/0

# Email (optionnel)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=votre-email@gmail.com
SMTP_PASSWORD=votre-mot-de-passe-app
```

### Frontend (Variables Vercel)
```bash
NEXT_PUBLIC_API_URL=https://votre-backend-domain.com
NEXT_PUBLIC_ORA_API_URL=https://votre-ora-ai-domain.com
NODE_ENV=production
```

## 🚀 Déploiement Backend (GCP)

### 1. Préparation GCP

```bash
# Connexion à GCP
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Créer une base de données Cloud SQL
gcloud sql instances create virunga-prod \
  --database-version=POSTGRES_15 \
  --region=europe-west1 \
  --tier=db-f1-micro

# Créer une base de données
gcloud sql databases create virunga_prod \
  --instance=virunga-prod

# Créer un utilisateur
gcloud sql users create virunga_user \
  --instance=virunga-prod \
  --password=YOUR_PASSWORD
```

### 2. Déploiement avec Cloud Run

```bash
# Depuis le répertoire backend/
gcloud builds submit --tag gcr.io/YOUR_PROJECT/virunga-backend .
gcloud run deploy virunga-backend \
  --image gcr.io/YOUR_PROJECT/virunga-backend \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-env-vars "DATABASE_URL=YOUR_DB_URL,SECRET_KEY=YOUR_SECRET,GOOGLE_AI_API_KEY=YOUR_AI_KEY"
```

### 3. Redis (Memorystore)

```bash
gcloud redis instances create virunga-redis \
  --size=1 \
  --region=europe-west1 \
  --redis-version=redis_7_0
```

## 🎨 Déploiement Frontend (Vercel)

### 1. Connexion Vercel

```bash
# Installation Vercel CLI
npm i -g vercel

# Connexion
vercel login

# Déploiement
cd frontend/
vercel --prod
```

### 2. Configuration Vercel

Dans le dashboard Vercel ou via CLI :
```bash
vercel env add NEXT_PUBLIC_API_URL
vercel env add NEXT_PUBLIC_ORA_API_URL
```

## 🔄 Déploiement avec Docker (Alternative)

### Production Locale

```bash
# Copier le fichier d'environnement
cp .env.example.production .env

# Lancer tous les services
docker-compose -f docker-compose.prod.yml up -d

# Vérifier les logs
docker-compose -f docker-compose.prod.yml logs -f
```

### GCP avec Docker

```bash
# Build et push de l'image
gcloud builds submit --tag gcr.io/YOUR_PROJECT/virunga-full .

# Déployer sur Cloud Run
gcloud run deploy virunga-dashboard \
  --image gcr.io/YOUR_PROJECT/virunga-full \
  --platform managed \
  --port 3000 \
  --allow-unauthenticated
```

## 📊 Monitoring et Maintenance

### Health Checks
- Frontend : `GET /api/health`
- Backend : `GET /api/v1/health`

### Logs GCP
```bash
# Logs Cloud Run
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=virunga-backend"

# Logs Vercel via dashboard
```

### Métriques
- Utilisation CPU/Mémoire Cloud Run
- Latence des requêtes
- Taux d'erreur
- Utilisation base de données

## 🔒 Sécurité

### Bonnes Pratiques
- ✅ Variables d'environnement pour les secrets
- ✅ HTTPS uniquement
- ✅ CORS configuré
- ✅ Rate limiting
- ✅ Validation des entrées
- ✅ Sanitisation des données

### Audit de Sécurité
```bash
# Scanner les vulnérabilités
npm audit
pip audit
trivy image gcr.io/YOUR_PROJECT/virunga-backend
```

## 🚦 Tests de Production

### Checklist de Déploiement
- [ ] Base de données migrée
- [ ] Variables d'environnement configurées
- [ ] Domaines configurés
- [ ] SSL/TLS activé
- [ ] Tests fonctionnels passés
- [ ] Performance acceptable
- [ ] Monitoring activé

### Commandes de Test
```bash
# Test API Backend
curl https://your-backend.com/api/v1/health

# Test Frontend
curl https://your-frontend.com

# Test fonctionnalités
curl https://your-frontend.com/dashboard
```

## 🆘 Dépannage

### Problèmes Courants

**Erreur de connexion DB :**
```bash
# Vérifier la connectivité
gcloud sql connect virunga-prod --user=virunga_user
```

**Timeout Vercel :**
- Augmenter `maxDuration` dans `vercel.json`
- Optimiser les requêtes API

**Mémoire pleine :**
- Augmenter la RAM Cloud Run
- Optimiser les images Docker

## 📞 Support

Pour toute question :
- Documentation GCP : https://cloud.google.com/docs
- Documentation Vercel : https://vercel.com/docs
- Issues GitHub : https://github.com/Estherbh/virunga-dashboard/issues

---

## 🎯 URLs de Production

Après déploiement :
- **Frontend :** `https://votre-domaine.com`
- **Backend API :** `https://api.votre-domaine.com`
- **Dashboard :** `https://votre-domaine.com/dashboard`
- **Newsletter :** `https://votre-domaine.com/newsletter/subscribe`