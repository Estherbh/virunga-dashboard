"""
Routes pour la newsletter
"""
from fastapi import APIRouter
from pydantic import BaseModel, EmailStr

router = APIRouter()

class NewsletterSubscription(BaseModel):
    email: EmailStr
    nom: str
    prenom: str

@router.post("/subscribe")
async def subscribe_to_newsletter(subscription: NewsletterSubscription):
    """Inscription à la newsletter"""
    return {
        "message": f"Inscription réussie pour {subscription.email}",
        "status": "success"
    }

@router.get("/campaigns")
async def get_campaigns():
    """Liste des campagnes newsletter"""
    return {
        "campaigns": [],
        "message": "Frontend utilise données de démo"
    }
