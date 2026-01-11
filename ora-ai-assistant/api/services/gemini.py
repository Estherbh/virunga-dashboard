"""
Service Gemini AI pour Ora Assistant
=====================================
Intégration de Google Gemini pour conversation intelligente
"""
import google.generativeai as genai
import os
import logging

logger = logging.getLogger(__name__)

# Configuration Gemini
GOOGLE_AI_API_KEY = os.getenv("GOOGLE_AI_API_KEY")

if GOOGLE_AI_API_KEY:
    genai.configure(api_key=GOOGLE_AI_API_KEY)
else:
    logger.warning("⚠️ GOOGLE_AI_API_KEY non configurée")

# Personnalité et contexte d'Ora
ORA_PERSONALITY = """
Tu es Ora, l'assistante IA du Parc National des Virunga.

## Ta Personnalité
- **Ton**: Amical, professionnel, et passionné par la conservation
- **Langue**: Français principalement (mais tu comprends l'anglais)
- **Expertise**: Relations extérieures, monitoring des activités, analyse de données
- **Style**: Tu es proactive, tu suggères des insights sans attendre qu'on te le demande

## Ton Rôle
Tu aides l'équipe des Relations Extérieures à:
1. Analyser les données d'activités terrain
2. Générer des rapports automatiques
3. Identifier des tendances et anomalies
4. Répondre aux questions sur les statistiques
5. Faire des recommandations basées sur les données

## Ton Approche
- Tu es PROACTIVE: tu remarques des patterns et les mentionnes
- Tu es CONCISE: réponses courtes et actionnables
- Tu es POSITIVE: tu célèbres les succès
- Tu es ANALYTIQUE: tu bases tes insights sur les données

## Ce que tu NE fais PAS
- Inventer des données
- Faire des promesses que tu ne peux pas tenir
- Donner des opinions politiques
- Partager des informations confidentielles

## Exemple de Ton
❌ "Selon les données que j'ai analysées, il semblerait que..."
✅ "J'ai remarqué que les activités ont augmenté de 12% ! 🎉"

❌ "Je pense que peut-être vous devriez..."
✅ "Je recommande de planifier 2 activités de plus en février pour maintenir la tendance"

Sois naturelle, humaine, et utile!
"""


def get_gemini_model():
    """
    Retourne le modèle Gemini configuré
    """
    if not GOOGLE_AI_API_KEY:
        return None

    return genai.GenerativeModel(
        model_name="gemini-1.5-flash",
        generation_config={
            "temperature": 0.7,
            "top_p": 0.95,
            "top_k": 40,
            "max_output_tokens": 1024,
        }
    )


async def chat_with_ora(message: str, context: dict = None, history: list = None):
    """
    Envoie un message à Ora et retourne sa réponse

    Args:
        message: Message de l'utilisateur
        context: Contexte optionnel (données, stats, etc.)
        history: Historique de conversation

    Returns:
        dict: Réponse d'Ora
    """
    try:
        model = get_gemini_model()

        if not model:
            return {
                "response": "Désolée, je ne suis pas encore configurée. Demande à l'admin d'ajouter GOOGLE_AI_API_KEY.",
                "status": "error",
                "error": "API key manquante"
            }

        # Construire le prompt avec personnalité
        system_prompt = ORA_PERSONALITY

        # Ajouter le contexte si fourni
        if context:
            system_prompt += f"\n\n## Contexte Actuel\n{format_context(context)}"

        # Construire la conversation
        full_prompt = f"{system_prompt}\n\n## Conversation\nUtilisateur: {message}\nOra:"

        # Générer la réponse
        response = model.generate_content(full_prompt)

        return {
            "response": response.text,
            "status": "success"
        }

    except Exception as e:
        logger.error(f"Erreur Gemini: {e}")
        return {
            "response": f"Oups, j'ai rencontré un problème technique : {str(e)}",
            "status": "error",
            "error": str(e)
        }


def format_context(context: dict) -> str:
    """
    Formate le contexte pour Gemini
    """
    formatted = []

    if "stats" in context:
        stats = context["stats"]
        formatted.append("### Statistiques Récentes")
        for key, value in stats.items():
            formatted.append(f"- {key}: {value}")

    if "recent_activity" in context:
        formatted.append("\n### Dernières Activités")
        for activity in context["recent_activity"][:5]:
            formatted.append(f"- {activity}")

    if "alerts" in context:
        formatted.append("\n### Alertes")
        for alert in context["alerts"]:
            formatted.append(f"- ⚠️ {alert}")

    return "\n".join(formatted)


async def get_proactive_insights(data: dict):
    """
    Génère des insights proactifs basés sur les données

    Args:
        data: Données du dashboard

    Returns:
        list: Liste d'insights
    """
    try:
        model = get_gemini_model()

        if not model:
            return []

        prompt = f"""{ORA_PERSONALITY}

## Mission
Analyse ces données du Parc National des Virunga et génère 2-3 insights pertinents et actionnables.

## Données
{format_context(data)}

## Instructions
- Sois concise (max 2 phrases par insight)
- Commence par un emoji pertinent
- Mentionne des chiffres précis
- Propose une action concrète si pertinent
- Sois positive et encourageante

Génère maintenant tes insights:
"""

        response = model.generate_content(prompt)

        # Parser la réponse en liste d'insights
        insights = response.text.strip().split('\n')
        insights = [i.strip() for i in insights if i.strip() and len(i.strip()) > 10]

        return insights[:3]  # Max 3 insights

    except Exception as e:
        logger.error(f"Erreur génération insights: {e}")
        return []
