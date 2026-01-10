"""
Routes pour Ora AI Assistant
"""
from fastapi import APIRouter

router = APIRouter()

@router.get("/status")
async def ora_status():
    """Status de Ora AI"""
    return {
        "status": "operational",
        "service": "ora-ai",
        "url": "http://localhost:8001"
    }
