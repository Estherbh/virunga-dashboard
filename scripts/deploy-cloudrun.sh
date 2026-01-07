#!/bin/bash

# ==========================================
# VIRUNGA DASHBOARD - DÉPLOIEMENT CLOUD RUN
# ==========================================
# Ce script déploie le backend et Ora sur Google Cloud Run
# Usage: ./scripts/deploy-cloudrun.sh

set -e

# Couleurs
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🚀 DÉPLOIEMENT SUR GOOGLE CLOUD RUN              ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo ""

# Configuration par défaut
PROJECT_ID="${GOOGLE_CLOUD_PROJECT:-virunga-dashboard}"
REGION="${GOOGLE_CLOUD_REGION:-europe-west1}"

# Vérifier gcloud CLI
if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}❌ Google Cloud SDK non installé${NC}"
    echo "Installation: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Vérifier l'authentification
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &> /dev/null; then
    echo -e "${YELLOW}⚠️  Non authentifié. Lancement de l'authentification...${NC}"
    gcloud auth login
fi

# Configurer le projet
echo -e "${BLUE}📋 Configuration du projet Google Cloud...${NC}"
gcloud config set project $PROJECT_ID 2>/dev/null || {
    echo -e "${YELLOW}⚠️  Projet $PROJECT_ID non trouvé. Création...${NC}"
    gcloud projects create $PROJECT_ID --name="Virunga Dashboard" 2>/dev/null || true
    gcloud config set project $PROJECT_ID
}

echo -e "${BLUE}🔓 Activation des APIs nécessaires...${NC}"
gcloud services enable \
    cloudbuild.googleapis.com \
    run.googleapis.com \
    containerregistry.googleapis.com \
    secretmanager.googleapis.com \
    --quiet

# Vérifier les secrets
echo ""
echo -e "${BLUE}🔐 Vérification des secrets...${NC}"

check_secret() {
    local secret_name=$1
    if gcloud secrets describe $secret_name &>/dev/null; then
        echo -e "   ${GREEN}✅ $secret_name existe${NC}"
        return 0
    else
        echo -e "   ${YELLOW}⚠️  $secret_name n'existe pas${NC}"
        return 1
    fi
}

SECRETS_OK=true
check_secret "google-credentials" || SECRETS_OK=false
check_secret "jwt-secret" || SECRETS_OK=false
check_secret "gemini-api-key" || SECRETS_OK=false

if [ "$SECRETS_OK" = false ]; then
    echo ""
    echo -e "${YELLOW}⚠️  Certains secrets sont manquants. Créez-les avec:${NC}"
    echo ""
    echo "# Google Credentials (fichier JSON)"
    echo "gcloud secrets create google-credentials --data-file=./credentials/google-credentials.json"
    echo ""
    echo "# JWT Secret (généré automatiquement)"
    echo "echo \$(openssl rand -base64 32) | gcloud secrets create jwt-secret --data-file=-"
    echo ""
    echo "# Clé API Gemini"
    echo "echo 'VOTRE_CLE_GEMINI' | gcloud secrets create gemini-api-key --data-file=-"
    echo ""
    echo "# Email Password (optionnel)"
    echo "echo 'VOTRE_APP_PASSWORD_GMAIL' | gcloud secrets create email-password --data-file=-"
    echo ""
    read -p "Les secrets sont-ils créés? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Création des secrets annulée. Relancez le script après avoir créé les secrets."
        exit 1
    fi
fi

# Demander les configurations
echo ""
echo -e "${BLUE}📝 Configuration du déploiement...${NC}"
echo ""

if [ -z "$SPREADSHEET_ID" ]; then
    read -p "ID du Google Sheet principal: " SPREADSHEET_ID
fi

if [ -z "$EMAIL_USER" ]; then
    read -p "Email Gmail pour newsletters: " EMAIL_USER
fi

# Déployer le Backend
echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   📦 DÉPLOIEMENT DU BACKEND                        ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo ""

cd backend

gcloud run deploy virunga-backend \
    --source . \
    --region $REGION \
    --platform managed \
    --allow-unauthenticated \
    --memory 512Mi \
    --cpu 1 \
    --min-instances 0 \
    --max-instances 10 \
    --set-secrets="GOOGLE_CREDENTIALS_PATH=/secrets/google-credentials:latest" \
    --set-secrets="JWT_SECRET=jwt-secret:latest" \
    --set-secrets="GOOGLE_AI_API_KEY=gemini-api-key:latest" \
    --set-env-vars="SPREADSHEET_ID=$SPREADSHEET_ID" \
    --set-env-vars="EMAIL_HOST=smtp.gmail.com" \
    --set-env-vars="EMAIL_PORT=587" \
    --set-env-vars="EMAIL_USER=$EMAIL_USER"

BACKEND_URL=$(gcloud run services describe virunga-backend \
    --region $REGION \
    --format 'value(status.url)')

echo ""
echo -e "${GREEN}✅ Backend déployé: $BACKEND_URL${NC}"

# Déployer Ora AI
echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🤖 DÉPLOIEMENT DE ORA AI                         ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo ""

cd ../ora-ai-assistant

gcloud run deploy ora-api \
    --source . \
    --region $REGION \
    --platform managed \
    --allow-unauthenticated \
    --memory 512Mi \
    --cpu 1 \
    --min-instances 0 \
    --max-instances 5 \
    --set-secrets="GOOGLE_CREDENTIALS_PATH=/secrets/google-credentials:latest" \
    --set-secrets="GOOGLE_AI_API_KEY=gemini-api-key:latest" \
    --set-env-vars="SPREADSHEET_ID=$SPREADSHEET_ID" \
    --set-env-vars="ENABLE_RE_MONITORING_PLUGIN=true"

ORA_URL=$(gcloud run services describe ora-api \
    --region $REGION \
    --format 'value(status.url)')

echo ""
echo -e "${GREEN}✅ Ora AI déployé: $ORA_URL${NC}"

# Résumé
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   🎉 DÉPLOIEMENT CLOUD RUN TERMINÉ !               ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📍 URLs des services:${NC}"
echo ""
echo "   Backend API:  $BACKEND_URL"
echo "   Ora AI API:   $ORA_URL"
echo ""
echo -e "${BLUE}📝 Prochaines étapes:${NC}"
echo ""
echo "1. Déployer le frontend sur Vercel:"
echo "   ./scripts/deploy-vercel.sh"
echo ""
echo "2. Configurer les variables d'environnement sur Vercel:"
echo "   NEXT_PUBLIC_API_URL=$BACKEND_URL"
echo "   NEXT_PUBLIC_ORA_API_URL=$ORA_URL"
echo ""
echo "3. Tester les APIs:"
echo "   curl $BACKEND_URL/health"
echo "   curl $ORA_URL/health"
echo ""

# Retourner au répertoire racine
cd ..
