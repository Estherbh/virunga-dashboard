"""
Routes pour Ora AI Assistant
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import json

from app.core.database import get_db

router = APIRouter()


# ==========================================
# SCHEMAS
# ==========================================

class OraSuggestion(BaseModel):
    id: str
    type: str  # insight, alert, recommendation, trend
    priority: str  # high, medium, low
    title: str
    description: str
    data: Optional[Dict[str, Any]] = None
    action_url: Optional[str] = None
    action_label: Optional[str] = None
    created_at: datetime

class ProactiveAnalysisRequest(BaseModel):
    user_role: str
    last_login: Optional[datetime] = None
    current_tab: Optional[str] = None


# ==========================================
# ANALYSE PROACTIVE
# ==========================================

def analyze_activities_trends(db: Session) -> List[OraSuggestion]:
    """Analyse les tendances des activités"""
    suggestions = []

    # Simuler l'analyse (dans un vrai système, on analyserait les vraies données)
    # Ici on retourne des exemples de suggestions proactives

    # Alerte sur baisse d'activités
    suggestions.append(OraSuggestion(
        id="activities_decline_alert",
        type="alert",
        priority="high",
        title="Baisse des activités terrain",
        description="Les activités terrain ont diminué de 15% ce mois-ci. Recommandation : vérifier les conditions de sécurité.",
        data={"decline_percentage": 15, "current_month": "Décembre 2024"},
        action_url="/dashboard?tab=activites",
        action_label="Voir les activités",
        created_at=datetime.now()
    ))

    # Suggestion d'optimisation
    suggestions.append(OraSuggestion(
        id="visits_peak_suggestion",
        type="recommendation",
        priority="medium",
        title="Pic de visites prévu",
        description="D'après les tendances saisonnières, un pic de visites est attendu en mars 2025. Préparez les ressources en conséquence.",
        data={"expected_month": "Mars 2025", "predicted_increase": "25%"},
        action_url="/dashboard?tab=visites",
        action_label="Préparer les visites",
        created_at=datetime.now()
    ))

    # Insight positif
    suggestions.append(OraSuggestion(
        id="press_coverage_insight",
        type="insight",
        priority="low",
        title="Couverture presse positive",
        description="La couverture média du parc a augmenté de 30% ce trimestre. Excellente visibilité !",
        data={"increase_percentage": 30, "period": "T3 2024"},
        action_url="/dashboard?tab=presse",
        action_label="Voir la revue de presse",
        created_at=datetime.now()
    ))

    return suggestions

def analyze_system_health(db: Session) -> List[OraSuggestion]:
    """Analyse la santé du système"""
    suggestions = []

    # Alerte technique
    suggestions.append(OraSuggestion(
        id="data_sync_warning",
        type="alert",
        priority="medium",
        title="Synchronisation des données",
        description="La dernière synchronisation avec Google Sheets date d'il y a 3 jours. Vérifiez la connexion.",
        data={"last_sync": "2024-12-28", "days_since": 3},
        action_url="/admin/settings",
        action_label="Vérifier la synchro",
        created_at=datetime.now()
    ))

    return suggestions

def analyze_user_behavior(user_role: str, last_login: Optional[datetime], current_tab: Optional[str]) -> List[OraSuggestion]:
    """Analyse du comportement utilisateur"""
    suggestions = []

    if user_role in ['owner', 'admin']:
        # Suggestions pour les admins
        if not last_login or (datetime.now() - last_login).days > 7:
            suggestions.append(OraSuggestion(
                id="welcome_back_admin",
                type="recommendation",
                priority="high",
                title="Bienvenue ! Nouveautés importantes",
                description="Pendant votre absence, 3 nouveaux rapports ont été générés automatiquement et 2 alertes de sécurité ont été détectées.",
                data={"new_reports": 3, "security_alerts": 2},
                action_url="/dashboard?tab=rapports",
                action_label="Voir les rapports",
                created_at=datetime.now()
            ))

        if current_tab == 'dashboard':
            suggestions.append(OraSuggestion(
                id="dashboard_optimization",
                type="recommendation",
                priority="low",
                title="Optimisation du dashboard",
                description="Vous pourriez ajouter un graphique mensuel pour suivre l'évolution des visites internationales.",
                data={"suggested_chart": "monthly_visits_international"},
                action_url="/dashboard?tab=visites",
                action_label="Explorer les visites",
                created_at=datetime.now()
            ))

    return suggestions


# ==========================================
# ROUTES
# ==========================================

@router.get("/status")
async def ora_status():
    """Status de Ora AI"""
    return {
        "status": "operational",
        "service": "ora-ai",
        "version": "2.0",
        "features": ["proactive_analysis", "intelligent_suggestions", "automated_alerts"],
        "last_analysis": datetime.now().isoformat()
    }

@router.post("/proactive/analyze", response_model=List[OraSuggestion])
async def get_proactive_suggestions(
    request: ProactiveAnalysisRequest,
    db: Session = Depends(get_db)
):
    """
    Analyse proactive des données et comportement utilisateur
    Retourne des suggestions personnalisées et automatiques
    """
    suggestions = []

    # Analyse des tendances des données
    suggestions.extend(analyze_activities_trends(db))

    # Analyse de la santé système
    suggestions.extend(analyze_system_health(db))

    # Analyse comportement utilisateur
    suggestions.extend(analyze_user_behavior(
        request.user_role,
        request.last_login,
        request.current_tab
    ))

    # Filtrer par rôle utilisateur
    if request.user_role == 'viewer':
        # Viewers voient seulement les insights positifs et alerts générales
        suggestions = [s for s in suggestions if s.type in ['insight', 'alert'] and s.priority != 'high']
    elif request.user_role == 'admin':
        # Admins voient tout sauf les recommandations propriétaires
        suggestions = [s for s in suggestions if s.type != 'owner_recommendation']
    # Owners voient tout

    # Trier par priorité
    priority_order = {'high': 0, 'medium': 1, 'low': 2}
    suggestions.sort(key=lambda x: priority_order.get(x.priority, 3))

    return suggestions

@router.post("/reports/assist")
async def ora_report_assist(request: dict):
    """
    Ora assiste dans la génération de rapports
    """
    # Placeholder pour l'intégration avec l'API Ora AI
    # Ora pourrait suggérer des modules, des formats, ou des périodes
    # en fonction des données disponibles et des tendances.

    period = request.get('period', 'monthly')
    selected_modules = request.get('modules', [])
    user_role = request.get('userRole', 'viewer')

    if user_role not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Accès refusé.")

    suggestions = []

    if not selected_modules:
        suggestions.append("Je recommande de sélectionner au moins un module de données pour un rapport complet.")

    if period == "monthly" and not request.get('month'):
        suggestions.append("Pour un rapport mensuel, n'oubliez pas de spécifier le mois.")

    if "activites" in selected_modules:
        suggestions.append("Pour les activités terrain, le format Excel permet une analyse détaillée des données géographiques.")

    if len(selected_modules) > 3:
        suggestions.append("Avec plus de 3 modules sélectionnés, considérez un rapport PDF pour une présentation claire.")

    if not suggestions:
        suggestions.append("Configuration optimale détectée. Vous pouvez procéder à la génération du rapport.")

    return {"message": " ".join(suggestions)}
