"""
Routes pour la recherche globale
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional

from app.core.database import get_db

router = APIRouter()


# ==========================================
# SCHEMAS
# ==========================================

class SearchResult(BaseModel):
    type: str  # activite, visite, presse, newsletter, terrain, limite, contenu
    id: str
    title: str
    description: str
    url: str
    metadata: Optional[dict] = None


class SearchRequest(BaseModel):
    query: str
    types: Optional[List[str]] = None  # Filtrer par types
    limit: int = 20


# ==========================================
# ROUTES
# ==========================================

@router.post("/", response_model=List[SearchResult])
async def search(
    request: SearchRequest,
    db: Session = Depends(get_db)
):
    """Recherche globale dans toutes les données"""
    
    query_lower = request.query.lower()
    results: List[SearchResult] = []
    
    # TODO: Implémenter vraie recherche dans base de données
    # Pour l'instant, recherche dans données de démo
    
    # Exemple de résultats (à remplacer par vraie recherche)
    if 'activit' in query_lower:
        results.append(SearchResult(
            type='activite',
            id='1',
            title='Activités Terrain',
            description='Voir toutes les activités terrain',
            url='/dashboard?tab=activites'
        ))
    
    if 'visite' in query_lower or 'stage' in query_lower:
        results.append(SearchResult(
            type='visite',
            id='2',
            title='Visites & Stages',
            description='Voir toutes les visites et stages',
            url='/dashboard?tab=visites'
        ))
    
    if 'presse' in query_lower or 'media' in query_lower:
        results.append(SearchResult(
            type='presse',
            id='3',
            title='Revue de Presse',
            description='Voir la revue de presse',
            url='/dashboard?tab=presse'
        ))
    
    if 'newsletter' in query_lower:
        results.append(SearchResult(
            type='newsletter',
            id='4',
            title='Newsletter',
            description='Gérer les newsletters',
            url='/dashboard?tab=newsletter'
        ))
    
    if 'terrain' in query_lower or 'propriete' in query_lower:
        results.append(SearchResult(
            type='terrain',
            id='5',
            title='BD Terrains',
            description='Voir les terrains',
            url='/dashboard?tab=terrains'
        ))
    
    if 'limite' in query_lower or 'borne' in query_lower:
        results.append(SearchResult(
            type='limite',
            id='6',
            title='Limites du Parc',
            description='Voir les bornes GPS',
            url='/dashboard?tab=limites'
        ))
    
    if 'contenu' in query_lower or 'photo' in query_lower or 'video' in query_lower:
        results.append(SearchResult(
            type='contenu',
            id='7',
            title='Contenu Média',
            description='Voir le contenu multimédia',
            url='/dashboard?tab=contenu-media'
        ))
    
    # Limiter les résultats
    return results[:request.limit]


@router.get("/suggestions")
async def get_search_suggestions(
    query: str = '',
    limit: int = 5
):
    """Suggestions de recherche"""
    
    suggestions = [
        'Activités terrain',
        'Visites et stages',
        'Revue de presse',
        'Newsletter',
        'Terrains Virunga',
        'Limites du parc',
        'Contenu multimédia'
    ]
    
    if query:
        query_lower = query.lower()
        suggestions = [s for s in suggestions if query_lower in s.lower()]
    
    return {"suggestions": suggestions[:limit]}
