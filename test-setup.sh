#!/bin/bash

echo "🧪 VIRUNGA DASHBOARD - TEST SETUP"
echo "=================================="
echo ""

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Vérifier si on est dans le bon répertoire
if [ ! -f "docker-compose.yml" ]; then
    echo -e "${RED}❌ Erreur: docker-compose.yml non trouvé${NC}"
    echo "   Assure-toi d'être dans /home/user/virunga-dashboard"
    exit 1
fi

echo -e "${GREEN}✅ Répertoire correct${NC}"

# Vérifier .env
if [ ! -f ".env" ]; then
    echo -e "${RED}❌ Fichier .env non trouvé${NC}"
    echo "   Crée-le d'abord avec: cp .env.example .env"
    exit 1
fi

echo -e "${GREEN}✅ Fichier .env existe${NC}"

# Vérifier la clé Gemini
if grep -q "METS-TA-CLE-ICI" .env; then
    echo -e "${YELLOW}⚠️  ATTENTION: Tu dois encore ajouter ta clé Gemini!${NC}"
    echo "   1. Va sur: https://makersuite.google.com/app/apikey"
    echo "   2. Crée une clé API"
    echo "   3. Édite .env: nano .env"
    echo "   4. Remplace METS-TA-CLE-ICI par ta clé"
    echo ""
    read -p "As-tu déjà ajouté ta clé? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Ajoute ta clé d'abord, puis relance ce script."
        exit 1
    fi
fi

echo -e "${GREEN}✅ Clé Gemini configurée${NC}"
echo ""

# Démarrer Docker Compose
echo "🐳 Démarrage des services Docker..."
docker-compose up -d postgres redis

# Attendre que PostgreSQL soit prêt
echo "⏳ Attente du démarrage de PostgreSQL..."
sleep 5

# Vérifier si PostgreSQL est accessible
docker-compose exec -T postgres pg_isready -U virunga
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ PostgreSQL est prêt!${NC}"
else
    echo -e "${RED}❌ PostgreSQL n'a pas démarré correctement${NC}"
    exit 1
fi

echo ""
echo "📊 Initialisation de la base de données..."
cd backend
python scripts/init_db.py
cd ..

echo ""
echo -e "${GREEN}✅ Setup terminé!${NC}"
echo ""
echo "🎯 Prochaine étape:"
echo "   Lance: ./test-all.sh"
echo ""
