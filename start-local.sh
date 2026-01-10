#!/bin/bash

# Script de démarrage rapide pour tests locaux
# Virunga Dashboard v2.0.0

echo "🦍 Virunga Dashboard - Démarrage Local"
echo "======================================"
echo ""

# Couleurs
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Fonction d'aide
show_help() {
    echo "Usage: ./start-local.sh [option]"
    echo ""
    echo "Options:"
    echo "  docker     - Démarrer avec Docker Compose (recommandé)"
    echo "  dev        - Démarrer en mode développement (sans Docker)"
    echo "  stop       - Arrêter tous les services"
    echo "  clean      - Nettoyer et rebuild complet"
    echo "  logs       - Afficher les logs"
    echo "  help       - Afficher cette aide"
    echo ""
    echo "Exemples:"
    echo "  ./start-local.sh docker"
    echo "  ./start-local.sh dev"
    echo "  ./start-local.sh logs"
}

# Vérifier Docker
check_docker() {
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker n'est pas installé${NC}"
        echo "Installez Docker: https://docs.docker.com/get-docker/"
        exit 1
    fi

    if ! docker ps &> /dev/null; then
        echo -e "${RED}❌ Docker n'est pas démarré${NC}"
        echo "Démarrez Docker Desktop"
        exit 1
    fi

    echo -e "${GREEN}✅ Docker OK${NC}"
}

# Démarrer avec Docker
start_docker() {
    echo -e "${BLUE}📦 Démarrage avec Docker Compose...${NC}"
    echo ""

    check_docker

    # Arrêter services existants
    echo -e "${YELLOW}🛑 Arrêt des services existants...${NC}"
    docker-compose down

    # Démarrer
    echo -e "${YELLOW}🚀 Démarrage des services...${NC}"
    docker-compose up -d

    # Attendre que tout soit prêt
    echo -e "${YELLOW}⏳ Attente du démarrage (30s)...${NC}"
    sleep 30

    # Vérifier status
    echo ""
    echo -e "${BLUE}📊 Status des services:${NC}"
    docker-compose ps

    echo ""
    echo -e "${GREEN}✅ Tous les services sont démarrés !${NC}"
    echo ""
    echo -e "${BLUE}🌐 URLs disponibles:${NC}"
    echo "  Frontend:    http://localhost:3000"
    echo "  Dashboard:   http://localhost:3000/dashboard"
    echo "  Mode Démo:   http://localhost:3000/demo    ← RECOMMANDÉ"
    echo "  Backend API: http://localhost:8000/docs"
    echo "  Ora AI:      http://localhost:8001/docs"
    echo ""
    echo -e "${YELLOW}📝 Voir les logs: docker-compose logs -f${NC}"
    echo -e "${YELLOW}🛑 Arrêter: docker-compose down${NC}"
}

# Démarrer en mode dev
start_dev() {
    echo -e "${BLUE}💻 Démarrage en mode développement...${NC}"
    echo ""

    # Vérifier Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js n'est pas installé${NC}"
        exit 1
    fi

    # Vérifier Python
    if ! command -v python3 &> /dev/null; then
        echo -e "${RED}❌ Python n'est pas installé${NC}"
        exit 1
    fi

    echo -e "${GREEN}✅ Node.js $(node --version)${NC}"
    echo -e "${GREEN}✅ Python $(python3 --version)${NC}"
    echo ""

    # Demander confirmation
    echo -e "${YELLOW}⚠️  Vous devrez ouvrir 2 terminaux:${NC}"
    echo "  Terminal 1: Backend (port 8000)"
    echo "  Terminal 2: Frontend (port 3000)"
    echo ""
    read -p "Continuer? (y/n) " -n 1 -r
    echo

    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Annulé."
        exit 0
    fi

    echo ""
    echo -e "${BLUE}📋 Instructions:${NC}"
    echo ""
    echo -e "${YELLOW}Terminal 1 - Backend:${NC}"
    echo "  cd backend"
    echo "  pip install -r requirements.txt"
    echo "  uvicorn app.main:app --reload --port 8000"
    echo ""
    echo -e "${YELLOW}Terminal 2 - Frontend:${NC}"
    echo "  cd frontend"
    echo "  npm install"
    echo "  npm run dev"
    echo ""
    echo -e "${GREEN}Ensuite ouvrez: http://localhost:3000/demo${NC}"
}

# Arrêter services
stop_services() {
    echo -e "${BLUE}🛑 Arrêt des services...${NC}"

    if command -v docker &> /dev/null; then
        docker-compose down
        echo -e "${GREEN}✅ Services Docker arrêtés${NC}"
    fi

    # Tuer processus Node/Python sur ports
    echo -e "${YELLOW}🔪 Nettoyage des ports...${NC}"
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
    lsof -ti:8000 | xargs kill -9 2>/dev/null || true
    lsof -ti:8001 | xargs kill -9 2>/dev/null || true

    echo -e "${GREEN}✅ Tous les services sont arrêtés${NC}"
}

# Clean rebuild
clean_rebuild() {
    echo -e "${BLUE}🧹 Nettoyage complet et rebuild...${NC}"
    echo ""

    check_docker

    # Arrêter tout
    echo -e "${YELLOW}🛑 Arrêt des services...${NC}"
    docker-compose down -v

    # Supprimer cache Next.js
    echo -e "${YELLOW}🗑️  Suppression cache Next.js...${NC}"
    rm -rf frontend/.next

    # Rebuild images
    echo -e "${YELLOW}🔨 Rebuild des images Docker...${NC}"
    docker-compose build --no-cache

    # Démarrer
    echo -e "${YELLOW}🚀 Démarrage...${NC}"
    docker-compose up -d

    echo ""
    echo -e "${GREEN}✅ Rebuild complet terminé !${NC}"
    echo -e "${BLUE}Voir les logs: docker-compose logs -f${NC}"
}

# Afficher logs
show_logs() {
    echo -e "${BLUE}📋 Logs des services...${NC}"
    echo ""
    docker-compose logs -f
}

# Main
case "$1" in
    docker)
        start_docker
        ;;
    dev)
        start_dev
        ;;
    stop)
        stop_services
        ;;
    clean)
        clean_rebuild
        ;;
    logs)
        show_logs
        ;;
    help|--help|-h)
        show_help
        ;;
    "")
        echo -e "${YELLOW}⚠️  Aucune option spécifiée${NC}"
        echo ""
        show_help
        ;;
    *)
        echo -e "${RED}❌ Option invalide: $1${NC}"
        echo ""
        show_help
        exit 1
        ;;
esac
