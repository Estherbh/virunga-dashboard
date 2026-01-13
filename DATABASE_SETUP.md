# 🗄️ Configuration PostgreSQL - Virunga Dashboard

## Vue d'ensemble

Ce guide explique comment configurer PostgreSQL pour le Dashboard Virunga en production.

## 📋 Prérequis

- PostgreSQL 15+
- Python 3.11+
- Accès administrateur à la base de données

## 🏗️ Configuration de Base de Données

### 1. Installation PostgreSQL (Linux/Debian)

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# Démarrer le service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 2. Installation PostgreSQL (macOS avec Homebrew)

```bash
brew install postgresql
brew services start postgresql

# Créer la base de données
createdb virunga_prod
```

### 3. Installation PostgreSQL (Windows)

Téléchargez et installez PostgreSQL depuis :
https://www.postgresql.org/download/windows/

### 4. Configuration GCP Cloud SQL (Production)

```bash
# Créer l'instance Cloud SQL
gcloud sql instances create virunga-prod \
  --database-version=POSTGRES_15 \
  --region=europe-west1 \
  --tier=db-f1-micro \
  --storage-size=10GB

# Créer la base de données
gcloud sql databases create virunga_prod \
  --instance=virunga-prod

# Créer l'utilisateur
gcloud sql users create virunga_user \
  --instance=virunga-prod \
  --password=YOUR_SECURE_PASSWORD
```

## 🔧 Configuration des Variables d'Environnement

### Fichier .env (Backend)

```bash
# Base de données PostgreSQL
DATABASE_URL=postgresql://virunga_user:YOUR_PASSWORD@localhost:5432/virunga_prod

# Pour GCP Cloud SQL
DATABASE_URL=postgresql://virunga_user:YOUR_PASSWORD@/virunga_prod?host=/cloudsql/YOUR_PROJECT:europe-west1:virunga-prod
```

### Variables GCP

```bash
# Variables d'environnement pour Cloud Run
DATABASE_URL=postgresql://virunga_user:YOUR_PASSWORD@YOUR_CLOUD_SQL_IP:5432/virunga_prod
DB_USER=virunga_user
DB_PASSWORD=YOUR_PASSWORD
```

## 🛠️ Initialisation de la Base de Données

### Méthode 1: Script Automatique (Recommandé)

```bash
cd backend/

# Activer le virtualenv
source venv/Scripts/activate  # Windows
# ou
source venv/bin/activate     # Linux/Mac

# Exécuter le script d'initialisation
python scripts/init_production_db.py
```

### Méthode 2: Migrations Alembic

```bash
cd backend/

# Activer le virtualenv
source venv/bin/activate

# Appliquer les migrations
alembic upgrade head

# Créer l'utilisateur admin
python scripts/create_owner.py
```

### Méthode 3: Manuel (Développement)

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base de données
CREATE DATABASE virunga_prod;
GRANT ALL PRIVILEGES ON DATABASE virunga_prod TO virunga_user;

# Se connecter à la base
\c virunga_prod

# Créer les tables (voir script SQL dans migrations/)
# ... exécuter le contenu de initial_database_schema.py
```

## 👤 Création d'Utilisateurs

### Utilisateur Admin (Créé automatiquement)

```
Email: admin@virunga.com
Mot de passe: admin123
Rôle: admin
```

### Créer des utilisateurs supplémentaires

```python
from app.core.security import get_password_hash
from app.models.user import User

# Dans une session Python
user = User(
    email="user@virunga.com",
    username="user",
    hashed_password=get_password_hash("password123"),
    full_name="Utilisateur Test",
    role="user",
    is_active=True
)
db.add(user)
db.commit()
```

## 🔍 Vérification de l'Installation

### Tester la connexion

```python
from app.core.database import engine
from sqlalchemy import text

# Tester la connexion
with engine.connect() as conn:
    result = conn.execute(text("SELECT version()"))
    print("PostgreSQL version:", result.fetchone())

# Vérifier les tables
from app.models.user import User
print("Tables créées:", User.__table__.name)
```

### Scripts de vérification

```bash
# Vérifier les tables créées
psql -d virunga_prod -c "\dt"

# Compter les utilisateurs
psql -d virunga_prod -c "SELECT COUNT(*) FROM users;"

# Lister les migrations Alembic
alembic current
```

## 🚀 Déploiement en Production

### 1. Variables d'environnement GCP

Dans Cloud Run, définir :

```bash
DATABASE_URL=postgresql://virunga_user:PASSWORD@HOST:5432/virunga_prod
SECRET_KEY=YOUR_SECRET_KEY
GOOGLE_AI_API_KEY=YOUR_AI_KEY
REDIS_URL=redis://HOST:6379/0
```

### 2. Migration des données (si nécessaire)

```bash
# Export depuis SQLite (si existant)
sqlite3 virunga.db .dump > backup.sql

# Convertir et importer dans PostgreSQL
# (Utiliser un outil comme pgloader ou script personnalisé)
```

### 3. Backup automatique

```bash
# Script de backup quotidien
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump virunga_prod > backup_$DATE.sql
gsutil cp backup_$DATE.sql gs://your-backup-bucket/
```

## 🔧 Commandes Utiles

### PostgreSQL

```bash
# Se connecter
psql -d virunga_prod -U virunga_user

# Lister les bases
\l

# Lister les tables
\dt

# Décrire une table
\d users

# Quitter
\q
```

### Alembic

```bash
# Voir l'état actuel
alembic current

# Créer une nouvelle migration
alembic revision -m "Description"

# Appliquer les migrations
alembic upgrade head

# Annuler la dernière migration
alembic downgrade -1
```

## 🐛 Dépannage

### Erreur de connexion

```bash
# Vérifier si PostgreSQL fonctionne
sudo systemctl status postgresql

# Vérifier les logs
tail -f /var/log/postgresql/postgresql-15-main.log
```

### Erreur d'authentification

```bash
# Modifier pg_hba.conf
sudo nano /etc/postgresql/15/main/pg_hba.conf

# Ajouter la ligne :
# local   virunga_prod    virunga_user                            md5

# Redémarrer PostgreSQL
sudo systemctl restart postgresql
```

### Erreur de migration

```bash
# Forcer la migration
alembic upgrade head --force

# Vérifier l'état
alembic history
```

## 📊 Monitoring

### Métriques importantes

- **Connexions actives** : `SELECT count(*) FROM pg_stat_activity;`
- **Taille de la base** : `SELECT pg_size_pretty(pg_database_size('virunga_prod'));`
- **Tables les plus grandes** : `SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) FROM pg_tables ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC LIMIT 10;`

### Outils de monitoring

- **pgAdmin** : Interface graphique
- **pgBadger** : Analyse des logs
- **pg_stat_statements** : Statistiques des requêtes

---

## 🎯 Checklist de Production

- [ ] PostgreSQL installé et configuré
- [ ] Base de données `virunga_prod` créée
- [ ] Utilisateur `virunga_user` créé avec droits
- [ ] Variables d'environnement définies
- [ ] Migrations Alembic appliquées
- [ ] Utilisateur admin créé
- [ ] Connexion testée depuis l'application
- [ ] Backup configuré
- [ ] Monitoring activé

**Votre base de données PostgreSQL est maintenant prête pour la production ! 🎉**