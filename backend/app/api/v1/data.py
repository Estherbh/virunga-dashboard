"""
Routes pour les données du dashboard
"""
from fastapi import APIRouter

router = APIRouter()

@router.get("/stats")
async def get_stats():
    """Statistiques globales"""
    return {
        "stats": {
            "activites": 127,
            "visites": 2847,
            "presse": 34,
            "newsletter": 1256,
            "limites": 89,
            "terrains": 156
        }
    }

@router.get("/activites")
async def get_activites():
    """Liste des activités terrain"""
    return {
        "data": [],
        "message": "Frontend utilise données de démo"
    }

@router.get("/visites")
async def get_visites():
    """Liste des visites"""
    return {
        "data": [],
        "message": "Frontend utilise données de démo"
    }

@router.get("/presse")
async def get_presse():
    """Revue de presse"""
    return {
        "data": [],
        "message": "Frontend utilise données de démo"
    }

@router.get("/terrains")
async def get_terrains():
    """Données terrain"""
    return {
        "data": [],
        "message": "Frontend utilise données de démo"
    }

@router.get("/limites")
async def get_limites():
    """Limites GPS du parc"""
    return {
        "data": [],
        "message": "Frontend utilise données de démo"
    }
