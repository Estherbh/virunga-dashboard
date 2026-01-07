#!/bin/bash

# ==========================================
# VIRUNGA DASHBOARD - DÉPLOIEMENT LOCAL
# ==========================================
# Ce script déploie l'application en local avec Docker
# Usage: ./scripts/deploy.sh

set -e

# Couleurs pour les messages
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🦍 VIRUNGA DASHBOARD - DÉPLOIEMENT LOCAL         ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo ""

# Vérifier qu'on est dans le bon répertoire
if [ ! -f "docker-compose.yml" ]; then
    echo -e "${RED}❌ Erreur: docker-compose.yml non trouvé${NC}"
    echo "Assurez-vous d'être dans le répertoire racine du projet"
    exit 1
fi

# Vérifier que Docker est installé et en cours d'exécution
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Erreur: Docker n'est pas installé${NC}"
    echo "Installez Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! docker info &> /dev/null; then
    echo -e "${RED}❌ Erreur: Docker n'est pas en cours d'exécution${NC}"
    echo "Démarrez Docker Desktop ou le service Docker"
    exit 1
fi

# Vérifier le fichier .env
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  Fichier .env non trouvé${NC}"
    
    if [ -f ".env.example" ]; then
        echo -e "${BLUE}📋 Création du fichier .env depuis .env.example...${NC}"
        cp .env.example .env
        echo -e "${YELLOW}⚠️  IMPORTANT: Éditez le fichier .env avec vos valeurs${NC}"
        echo "   nano .env"
        echo ""
    else
        echo -e "${RED}❌ Fichier .env.example non trouvé${NC}"
        exit 1
    fi
fi

# Vérifier les credentials Google
if [ ! -f "credentials/google-credentials.json" ]; then
    echo -e "${YELLOW}⚠️  Credentials Google non trouvés${NC}"
    echo "   Placez votre fichier google-credentials.json dans le dossier credentials/"
    echo ""
    
    # Créer le dossier credentials s'il n'existe pas
    mkdir -p credentials
    
    # Créer un fichier placeholder
    if [ ! -f "credentials/.gitkeep" ]; then
        touch credentials/.gitkeep
    fi
fi

# Arrêter les conteneurs existants
echo -e "${BLUE}⏹️  Arrêt des conteneurs existants...${NC}"
docker-compose down --remove-orphans 2>/dev/null || true

# Nettoyer les anciennes images (optionnel)
# docker-compose down --rmi local 2>/dev/null || true

# Construire les images
echo ""
echo -e "${BLUE}🔨 Construction des images Docker...${NC}"
echo "   Cela peut prendre quelques minutes..."
docker-compose build --no-cache

# Démarrer les services
echo ""
echo -e "${BLUE}▶️  Démarrage des services...${NC}"
docker-compose up -d

# Attendre que les services démarrent
echo ""
echo -e "${BLUE}⏳ Attente du démarrage des services (45 secondes)...${NC}"

# Afficher une barre de progression simple
for i in {1..45}; do
    sleep 1
    printf "."
done
echo ""

# Vérifier l'état des conteneurs
echo ""
echo -e "${BLUE}📊 État des conteneurs:${NC}"
docker-compose ps

# Tests de santé
echo ""
echo -e "${BLUE}🏥 Vérification des services...${NC}"
echo ""

# Test Backend
backend_status=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/health 2>/dev/null || echo "000")
if [ "$backend_status" = "200" ]; then
    echo -e "   ${GREEN}✅ Backend API:  OK (port 8000)${NC}"
else
    echo -e "   ${RED}❌ Backend API:  ERREUR (Status: $backend_status)${NC}"
    echo "      → Vérifiez les logs: docker-compose logs backend"
fi

# Test Frontend
frontend_status=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null || echo "000")
if [ "$frontend_status" = "200" ] || [ "$frontend_status" = "307" ]; then
    echo -e "   ${GREEN}✅ Frontend:     OK (port 3000)${NC}"
else
    echo -e "   ${RED}❌ Frontend:     ERREUR (Status: $frontend_status)${NC}"
    echo "      → Vérifiez les logs: docker-compose logs frontend"
fi

# Test Ora
ora_status=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8001/health 2>/dev/null || echo "000")
if [ "$ora_status" = "200" ]; then
    echo -e "   ${GREEN}✅ Ora AI API:   OK (port 8001)${NC}"
else
    echo -e "   ${RED}❌ Ora AI API:   ERREUR (Status: $ora_status)${NC}"
    echo "      → Vérifiez les logs: docker-compose logs ora-api"
fi

# Test PostgreSQL
pg_status=$(docker-compose exec -T postgres pg_isready -U virunga -d virunga_db 2>/dev/null && echo "200" || echo "000")
if [ "$pg_status" = "200" ]; then
    echo -e "   ${GREEN}✅ PostgreSQL:   OK (port 5432)${NC}"
else
    echo -e "   ${RED}❌ PostgreSQL:   ERREUR${NC}"
    echo "      → Vérifiez les logs: docker-compose logs postgres"
fi

# Test Redis
redis_status=$(docker-compose exec -T redis redis-cli ping 2>/dev/null | grep -q "PONG" && echo "200" || echo "000")
if [ "$redis_status" = "200" ]; then
    echo -e "   ${GREEN}✅ Redis:        OK (port 6379)${NC}"
else
    echo -e "   ${RED}❌ Redis:        ERREUR${NC}"
    echo "      → Vérifiez les logs: docker-compose logs redis"
fi

# Résumé final
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   ✅ DÉPLOIEMENT TERMINÉ !                         ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📍 URLs des services:${NC}"
echo ""
echo "   🌐 Frontend (Dashboard)  → http://localhost:3000"
echo "   🔐 Page de connexion     → http://localhost:3000/login"
echo "   📧 Page Newsletter       → http://localhost:3000/newsletter"
echo "   📚 API Documentation     → http://localhost:8000/docs"
echo "   🤖 Ora AI Documentation  → http://localhost:8001/docs"
echo ""
echo -e "${BLUE}📊 Commandes utiles:${NC}"
echo ""
echo "   # Voir les logs en temps réel"
echo "   docker-compose logs -f"
echo ""
echo "   # Voir les logs d'un service spécifique"
echo "   docker-compose logs -f backend"
echo "   docker-compose logs -f frontend"
echo "   docker-compose logs -f ora-api"
echo ""
echo "   # Redémarrer un service"
echo "   docker-compose restart backend"
echo ""
echo "   # Arrêter tous les services"
echo "   docker-compose down"
echo ""
echo "   # Créer le compte Owner (première fois)"
echo "   docker-compose exec backend python scripts/create_owner.py"
echo ""
echo -e "${YELLOW}⚠️  PROCHAINE ÉTAPE:${NC}"
echo "   Créez votre compte Owner pour pouvoir vous connecter:"
echo "   docker-compose exec backend python scripts/create_owner.py"
echo ""
