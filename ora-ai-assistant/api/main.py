"""
Ora AI Assistant - API Principale
==================================
Assistant IA pour le Parc National des Virunga
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
import os

# Configuration du logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gestion du cycle de vie de l'application"""
    logger.info("🤖 Démarrage de Ora AI Assistant...")
    yield
    logger.info("🛑 Arrêt de Ora AI Assistant...")


# Création de l'application
app = FastAPI(
    title="Ora AI Assistant",
    description="Assistant IA pour le monitoring du Parc National des Virunga",
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https://.*\.vercel\.app",  # Supporte tous les domaines Vercel
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# ROUTES PRINCIPALES
# ==========================================

@app.get("/")
async def root():
    """Route racine - Information sur Ora"""
    return {
        "name": "Ora AI Assistant",
        "version": "2.0.0",
        "status": "operational",
        "description": "Assistant IA pour le Parc National des Virunga",
        "documentation": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint pour Docker et monitoring"""
    return {
        "status": "healthy",
        "service": "ora-ai-assistant"
    }


@app.get("/api/v1/status")
async def api_status():
    """Status de l'API Ora"""
    gemini_configured = bool(os.getenv("GOOGLE_AI_API_KEY"))
    sheets_configured = bool(os.getenv("SPREADSHEET_ID"))
    
    return {
        "api": "v1",
        "status": "active",
        "plugins": {
            "re_monitoring": os.getenv("ENABLE_RE_MONITORING_PLUGIN", "false").lower() == "true"
        },
        "services": {
            "gemini_ai": "configured" if gemini_configured else "not_configured",
            "google_sheets": "configured" if sheets_configured else "not_configured"
        }
    }


@app.post("/api/v1/chat")
async def chat(message: dict):
    """
    Endpoint de chat avec Ora

    Body:
        message: str - Message de l'utilisateur
        context: dict - Contexte optionnel
        history: list - Historique de conversation
    """
    from api.services.gemini import chat_with_ora

    user_message = message.get("message", "")
    context = message.get("context", {})
    history = message.get("history", [])

    # Appel au service Gemini
    result = await chat_with_ora(user_message, context, history)

    return result


@app.post("/api/v1/insights")
async def generate_insights(data: dict):
    """
    Génère des insights proactifs basés sur les données

    Body:
        data: dict - Données du dashboard pour analyse
    """
    from api.services.gemini import get_proactive_insights

    insights = await get_proactive_insights(data)

    return {
        "insights": insights,
        "status": "success",
        "count": len(insights)
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
