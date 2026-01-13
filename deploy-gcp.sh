#!/bin/bash

# ===========================================
# VIRUNGA DASHBOARD - GCP DEPLOYMENT SCRIPT
# ===========================================

set -e

# Configuration
PROJECT_ID=${PROJECT_ID:-"your-gcp-project-id"}
REGION=${REGION:-"europe-west1"}
SERVICE_NAME="virunga-dashboard"
BACKEND_SERVICE_NAME="virunga-backend"
IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"

# Couleurs pour les logs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

error() {
    echo -e "${RED}❌ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Fonction pour vérifier les prérequis
check_prerequisites() {
    log "Vérification des prérequis..."

    # Vérifier gcloud
    if ! command -v gcloud &> /dev/null; then
        error "gcloud CLI n'est pas installé. Veuillez l'installer : https://cloud.google.com/sdk/docs/install"
        exit 1
    fi

    # Vérifier docker
    if ! command -v docker &> /dev/null; then
        error "Docker n'est pas installé. Veuillez l'installer."
        exit 1
    fi

    # Vérifier l'authentification GCP
    if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q .; then
        error "Vous n'êtes pas authentifié sur GCP. Exécutez : gcloud auth login"
        exit 1
    fi

    success "Prérequis vérifiés"
}

# Configuration du projet GCP
setup_gcp() {
    log "Configuration GCP..."

    gcloud config set project $PROJECT_ID
    gcloud config set compute/region $REGION

    success "Projet GCP configuré : $PROJECT_ID"
}

# Build et push de l'image Docker
build_and_push() {
    log "Build de l'image Docker..."

    # Build pour GCP (multi-stage)
    docker build -f frontend/Dockerfile.prod -t $IMAGE_NAME:latest ./frontend

    log "Push de l'image vers Google Container Registry..."
    gcloud auth configure-docker --quiet
    docker push $IMAGE_NAME:latest

    success "Image poussée : $IMAGE_NAME:latest"
}

# Déploiement sur Cloud Run
deploy_frontend() {
    log "Déploiement du frontend sur Cloud Run..."

    gcloud run deploy $SERVICE_NAME \
        --image $IMAGE_NAME:latest \
        --platform managed \
        --region $REGION \
        --allow-unauthenticated \
        --port 3000 \
        --memory 1Gi \
        --cpu 1 \
        --max-instances 10 \
        --concurrency 80 \
        --timeout 300 \
        --set-env-vars "NODE_ENV=production,NEXT_PUBLIC_API_URL=https://virunga-backend-${PROJECT_ID}.ew.r.appspot.com" \
        --set-cloudsql-instances "${PROJECT_ID}:europe-west1:virunga-db" \
        --quiet

    success "Frontend déployé"
}

# Création de la base de données (si elle n'existe pas)
setup_database() {
    log "Configuration de la base de données..."

    # Vérifier si l'instance existe
    if ! gcloud sql instances describe virunga-db &> /dev/null; then
        warning "Création de l'instance Cloud SQL..."

        gcloud sql instances create virunga-db \
            --database-version=POSTGRES_15 \
            --region=$REGION \
            --tier=db-f1-micro \
            --storage-size=10GB \
            --storage-type=HDD \
            --backup-start-time=02:00 \
            --maintenance-window-day=SUN \
            --maintenance-window-hour=3

        # Attendre que l'instance soit prête
        log "Attente de la création de l'instance..."
        sleep 60

        # Créer la base de données
        gcloud sql databases create virunga_prod --instance=virunga-db

        # Créer un utilisateur
        DB_PASSWORD=$(openssl rand -base64 12)
        gcloud sql users create virunga_user \
            --instance=virunga-db \
            --password=$DB_PASSWORD

        warning "Mot de passe généré pour l'utilisateur 'virunga_user'. Notez-le : $DB_PASSWORD"
    else
        success "Base de données déjà existante"
    fi
}

# Configuration de Redis (Memorystore)
setup_redis() {
    log "Configuration Redis..."

    if ! gcloud redis instances describe virunga-redis --region=$REGION &> /dev/null; then
        warning "Création de l'instance Redis..."

        gcloud redis instances create virunga-redis \
            --size=1 \
            --region=$REGION \
            --redis-version=redis_7_0 \
            --tier=basic
    else
        success "Redis déjà configuré"
    fi
}

# Fonction principale
main() {
    echo "🚀 Déploiement Virunga Dashboard sur GCP"
    echo "=========================================="

    check_prerequisites
    setup_gcp
    setup_database
    setup_redis
    build_and_push
    deploy_frontend

    # Récupérer l'URL du service déployé
    SERVICE_URL=$(gcloud run services describe $SERVICE_NAME --region=$REGION --format="value(status.url)")

    echo ""
    echo "🎉 Déploiement terminé avec succès !"
    echo "===================================="
    echo "🌐 URL du dashboard : $SERVICE_URL"
    echo ""
    echo "📋 Prochaines étapes :"
    echo "1. Configurez vos variables d'environnement dans Cloud Run"
    echo "2. Migrez votre base de données : gcloud sql connect virunga-db --user=virunga_user"
    echo "3. Configurez votre domaine personnalisé si nécessaire"
    echo ""
    echo "🔗 URLs importantes :"
    echo "- Dashboard : $SERVICE_URL/dashboard"
    echo "- Newsletter : $SERVICE_URL/newsletter/subscribe"
    echo "- API Docs : https://virunga-backend-${PROJECT_ID}.ew.r.appspot.com/docs"
}

# Gestion des erreurs
trap 'error "Le déploiement a échoué. Vérifiez les logs ci-dessus."' ERR

# Exécution
main "$@"