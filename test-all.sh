#!/bin/bash

echo "🧪 VIRUNGA DASHBOARD - TEST COMPLET"
echo "===================================="
echo ""

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Fonction pour tester une URL
test_url() {
    local url=$1
    local name=$2

    response=$(curl -s -o /dev/null -w "%{http_code}" $url)
    if [ $response -eq 200 ]; then
        echo -e "${GREEN}✅ $name${NC}"
        return 0
    else
        echo -e "${RED}❌ $name (HTTP $response)${NC}"
        return 1
    fi
}

# Démarrer les services
echo "🚀 Démarrage de tous les services..."
echo ""

# Backend
echo "1️⃣ Backend (FastAPI)..."
cd backend
source venv/bin/activate 2>/dev/null || python -m venv venv && source venv/bin/activate
pip install -q -r requirements.txt
nohup uvicorn app.main:app --host 0.0.0.0 --port 8000 > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
echo "   PID: $BACKEND_PID"
cd ..

# Ora AI
echo "2️⃣ Ora AI (FastAPI)..."
cd ora-ai-assistant
source venv/bin/activate 2>/dev/null || python -m venv venv && source venv/bin/activate
pip install -q -r requirements.txt
nohup uvicorn api.main:app --host 0.0.0.0 --port 8001 > ../logs/ora.log 2>&1 &
ORA_PID=$!
echo "   PID: $ORA_PID"
cd ..

# Frontend
echo "3️⃣ Frontend (Next.js)..."
cd frontend
npm install --silent
nohup npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   PID: $FRONTEND_PID"
cd ..

echo ""
echo "⏳ Attente du démarrage des services (30 secondes)..."
sleep 30

echo ""
echo "🧪 TESTS DES SERVICES"
echo "===================="
echo ""

# Tester les endpoints
test_url "http://localhost:8000/health" "Backend Health"
test_url "http://localhost:8001/health" "Ora AI Health"
test_url "http://localhost:3000" "Frontend"

echo ""
echo "🧪 TESTS DES API NEWSLETTER"
echo "=========================="
echo ""

# Test 1: Créer un abonné
echo "Test 1: Inscription Newsletter"
response=$(curl -s -X POST http://localhost:8000/api/v1/newsletter/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@virunga.org",
    "prenom": "Test",
    "nom": "User"
  }')

if echo $response | grep -q "test@virunga.org"; then
    echo -e "${GREEN}✅ Inscription réussie${NC}"
else
    echo -e "${RED}❌ Inscription échouée${NC}"
fi

# Test 2: Lister les abonnés
echo ""
echo "Test 2: Liste des abonnés"
response=$(curl -s http://localhost:8000/api/v1/newsletter/subscribers)
count=$(echo $response | grep -o "test@virunga.org" | wc -l)
if [ $count -gt 0 ]; then
    echo -e "${GREEN}✅ Abonné trouvé dans la liste${NC}"
else
    echo -e "${RED}❌ Abonné non trouvé${NC}"
fi

# Test 3: Créer une campagne
echo ""
echo "Test 3: Création de campagne"
response=$(curl -s -X POST http://localhost:8000/api/v1/newsletter/campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "titre": "Test Campaign",
    "sujet": "Newsletter Test",
    "theme": "Conservation",
    "contenu": "<p>Ceci est un test</p>",
    "created_by": "admin@virunga.org"
  }')

if echo $response | grep -q "Test Campaign"; then
    echo -e "${GREEN}✅ Campagne créée${NC}"
    CAMPAIGN_ID=$(echo $response | grep -o '"id":[0-9]*' | grep -o '[0-9]*')
    echo "   Campaign ID: $CAMPAIGN_ID"
else
    echo -e "${RED}❌ Création de campagne échouée${NC}"
fi

# Test 4: Stats Newsletter
echo ""
echo "Test 4: Statistiques Newsletter"
response=$(curl -s http://localhost:8000/api/v1/newsletter/stats)
if echo $response | grep -q "total_subscribers"; then
    echo -e "${GREEN}✅ Stats récupérées${NC}"
    echo $response | python -m json.tool 2>/dev/null || echo $response
else
    echo -e "${RED}❌ Stats non disponibles${NC}"
fi

echo ""
echo "🧪 TESTS ORA AI"
echo "=============="
echo ""

# Test Ora
echo "Test: Conversation avec Ora"
response=$(curl -s -X POST http://localhost:8001/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Bonjour Ora, peux-tu me donner un résumé des activités?",
    "context": {}
  }')

if echo $response | grep -q "response"; then
    echo -e "${GREEN}✅ Ora répond correctement${NC}"
    echo "Réponse: $(echo $response | python -m json.tool 2>/dev/null | grep -A 1 'response' | tail -1 | cut -c 1-80)..."
else
    echo -e "${RED}❌ Ora ne répond pas${NC}"
fi

echo ""
echo "📊 RÉSUMÉ"
echo "========"
echo ""
echo -e "${BLUE}Services démarrés:${NC}"
echo "   • Backend:  http://localhost:8000 (PID: $BACKEND_PID)"
echo "   • Ora AI:   http://localhost:8001 (PID: $ORA_PID)"
echo "   • Frontend: http://localhost:3000 (PID: $FRONTEND_PID)"
echo ""
echo -e "${BLUE}Logs:${NC}"
echo "   • Backend:  tail -f logs/backend.log"
echo "   • Ora:      tail -f logs/ora.log"
echo "   • Frontend: tail -f logs/frontend.log"
echo ""
echo -e "${BLUE}Pages à tester:${NC}"
echo "   1. Dashboard:           http://localhost:3000/dashboard"
echo "   2. Newsletter Subscribe: http://localhost:3000/newsletter/subscribe"
echo "   3. Newsletter Create:    http://localhost:3000/newsletter/create"
echo "   4. API Docs Backend:     http://localhost:8000/docs"
echo "   5. API Docs Ora:         http://localhost:8001/docs"
echo ""
echo -e "${YELLOW}Pour arrêter tous les services:${NC}"
echo "   kill $BACKEND_PID $ORA_PID $FRONTEND_PID"
echo "   OU: pkill -f 'uvicorn|next'"
echo ""
echo -e "${GREEN}✨ Tests terminés! Ouvre ton navigateur et teste les pages ci-dessus.${NC}"
echo ""
