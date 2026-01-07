# 🦍 Virunga Dashboard - Relations Extérieures

Application de monitoring professionnelle pour le Parc National des Virunga.

## 📋 Table des Matières

- [Fonctionnalités](#-fonctionnalités)
- [Architecture](#-architecture)
- [Démarrage Rapide](#-démarrage-rapide)
- [Configuration](#-configuration)
- [Déploiement](#-déploiement)
- [Documentation](#-documentation)

## ✨ Fonctionnalités

- **Dashboard temps réel** avec design ultra-professionnel
- **Gestion multi-onglets** : Activités, Visites, Presse, Création de Contenu, Terrains, Limites
- **Newsletter automatisée** avec page publique d'inscription
- **Assistant IA Ora** (Google Gemini - 100% gratuit)
- **Génération de rapports** automatiques (Word, PDF)
- **Intégration Google Maps** pour les limites GPS du parc
- **Système de permissions** (Owner, Admin, Viewer)

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     UTILISATEURS                         │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              FRONTEND (Next.js)                          │
│              Port: 3000                                  │
└─────────────────────────────────────────────────────────┘
                          │
            ┌─────────────┴─────────────┐
            ▼                           ▼
┌───────────────────────┐   ┌───────────────────────┐
│  BACKEND (FastAPI)    │   │   ORA AI (FastAPI)    │
│  Port: 8000           │   │   Port: 8001          │
└───────────────────────┘   └───────────────────────┘
            │                           │
            └─────────────┬─────────────┘
                          ▼
┌─────────────────────────────────────────────────────────┐
│              GOOGLE SERVICES                             │
│  • Google Sheets (Données)                              │
│  • Gemini AI (Assistant)                                │
│  • Google Maps (Cartographie)                           │
└─────────────────────────────────────────────────────────┘
```

## 🚀 Démarrage Rapide

### Prérequis

- Docker & Docker Compose
- Compte Google Cloud (pour les APIs)
- Node.js 20+ (pour développement local)
- Python 3.11+ (pour développement local)

### Installation

```bash
# 1. Cloner le projet
git clone https://github.com/VOTRE_ORG/virunga-dashboard.git
cd virunga-dashboard

# 2. Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos valeurs

# 3. Ajouter les credentials Google
# Placer google-credentials.json dans credentials/

# 4. Démarrer avec Docker
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

### URLs

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | Dashboard principal |
| Login | http://localhost:3000/login | Page de connexion |
| Newsletter | http://localhost:3000/newsletter | Inscription publique |
| Backend API | http://localhost:8000/docs | Documentation API |
| Ora AI API | http://localhost:8001/docs | Documentation Ora |

### Créer le Premier Compte

```bash
docker-compose exec backend python scripts/create_owner.py
```

## ⚙️ Configuration

### Variables d'Environnement

Voir `.env.example` pour la liste complète. Les principales :

| Variable | Description | Obligatoire |
|----------|-------------|-------------|
| `JWT_SECRET` | Secret pour les tokens JWT | ✅ |
| `GOOGLE_AI_API_KEY` | Clé API Gemini | ✅ |
| `SPREADSHEET_ID` | ID du Google Sheet principal | ✅ |
| `EMAIL_USER` | Email pour newsletters | ✅ |
| `EMAIL_PASSWORD` | App Password Gmail | ✅ |

### Credentials Google

1. Créer un projet sur [Google Cloud Console](https://console.cloud.google.com)
2. Activer les APIs : Sheets, Drive, Maps
3. Créer un Service Account
4. Télécharger le JSON et le placer dans `credentials/google-credentials.json`

## 🚀 Déploiement

### Option 1 : Local (Docker)

```bash
./scripts/deploy.sh
```

### Option 2 : Production (Vercel + Cloud Run)

```bash
# Backend sur Cloud Run
./scripts/deploy-cloudrun.sh

# Frontend sur Vercel
./scripts/deploy-vercel.sh
```

### Coûts Estimés

| Service | Coût |
|---------|------|
| Frontend (Vercel) | **0€/mois** |
| Gemini AI | **0€/mois** |
| Google Maps (<28K loads) | **0€/mois** |
| Backend (Cloud Run) | 10-20€/mois |
| Ora AI (Cloud Run) | 5-10€/mois |
| **Total** | **15-30€/mois** |

## 📚 Documentation

- [Guide de Déploiement Complet](DEPLOYMENT_GUIDE.md)
- [Architecture Vercel + Cloud Run](ARCHITECTURE_VERCEL.md)
- [Structure Google Drive](GOOGLE_DRIVE_STRUCTURE.md)
- [Création du Compte Owner](PREMIER_COMPTE.md)

## 🔧 Commandes Utiles

```bash
# Logs en temps réel
docker-compose logs -f

# Logs d'un service
docker-compose logs -f backend

# Redémarrer un service
docker-compose restart frontend

# Arrêter tout
docker-compose down

# Rebuild complet
docker-compose build --no-cache
docker-compose up -d
```

## 📝 Structure du Projet

```
virunga-dashboard/
├── frontend/           # Next.js (UI)
├── backend/            # FastAPI (API principale)
├── ora-ai-assistant/   # FastAPI (Assistant IA)
├── scripts/            # Scripts de déploiement
├── credentials/        # Credentials Google (gitignored)
├── docker-compose.yml  # Orchestration Docker
└── .env.example        # Template configuration
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit (`git commit -m 'Ajout nouvelle fonctionnalité'`)
4. Push (`git push origin feature/nouvelle-fonctionnalite`)
5. Créer une Pull Request

## 📄 Licence

Proprietary - Parc National des Virunga © 2025

---

**Développé avec ❤️ pour la conservation du Parc National des Virunga** 🦍

© 2025 Eureka.Px - All Rights Reserved
