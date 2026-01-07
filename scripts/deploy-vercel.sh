#!/bin/bash

# ==========================================
# VIRUNGA DASHBOARD - DÉPLOIEMENT VERCEL
# ==========================================
# Ce script déploie le frontend sur Vercel
# Usage: ./scripts/deploy-vercel.sh

set -e

# Couleurs
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🚀 DÉPLOIEMENT FRONTEND SUR VERCEL               ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo ""

# Vérifier que Vercel CLI est installé
if ! command -v vercel &> /dev/null; then
    echo -e "${YELLOW}⚠️  Vercel CLI non installé. Installation...${NC}"
    npm i -g vercel
fi

# Se placer dans le dossier frontend
cd frontend

# Vérifier les dépendances
echo -e "${BLUE}📦 Vérification des dépendances...${NC}"
if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}📦 Installation des dépendances...${NC}"
    npm install
fi

# Build de test
echo ""
echo -e "${BLUE}🔨 Test du build...${NC}"
npm run build || {
    echo -e "${RED}❌ Erreur de build. Corrigez les erreurs avant de déployer.${NC}"
    exit 1
}

# Déploiement
echo ""
echo -e "${BLUE}🚀 Déploiement sur Vercel...${NC}"
echo ""

# Vérifier si déjà lié à un projet Vercel
if [ -d ".vercel" ]; then
    echo -e "${BLUE}📋 Projet Vercel existant détecté${NC}"
    vercel --prod
else
    echo -e "${YELLOW}⚠️  Premier déploiement - suivez les instructions${NC}"
    vercel
    
    echo ""
    echo -e "${BLUE}📋 Redéploiement en production...${NC}"
    vercel --prod
fi

# Résumé
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   ✅ DÉPLOIEMENT VERCEL TERMINÉ !                  ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📍 Prochaines étapes:${NC}"
echo ""
echo "1. Aller sur https://vercel.com/dashboard"
echo "2. Sélectionner votre projet 'virunga-dashboard'"
echo "3. Settings → Environment Variables"
echo "4. Ajouter ces variables:"
echo ""
echo "   NEXT_PUBLIC_API_URL=https://votre-backend-url.run.app"
echo "   NEXT_PUBLIC_ORA_API_URL=https://votre-ora-url.run.app"
echo "   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=votre-cle-maps"
echo ""
echo "5. Redéployer: vercel --prod"
echo ""

# Retourner au répertoire racine
cd ..
