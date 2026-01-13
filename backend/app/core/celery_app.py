"""
Configuration Celery pour les tâches asynchrones
"""
from celery import Celery
from app.core.config import settings

# Configuration Celery
celery_app = Celery(
    "virunga_tasks",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.tasks.reports"]
)

# Configuration des tâches
celery_app.conf.update(
    # Fuseau horaire
    timezone="UTC",

    # Tâches programmées (beat)
    beat_schedule={
        "generate-daily-reports": {
            "task": "app.tasks.reports.generate_daily_reports",
            "schedule": 86400.0,  # Toutes les 24h (86400 secondes)
        },
        "generate-weekly-reports": {
            "task": "app.tasks.reports.generate_weekly_reports",
            "schedule": 604800.0,  # Toutes les semaines (604800 secondes)
        },
        "generate-monthly-reports": {
            "task": "app.tasks.reports.generate_monthly_reports",
            "schedule": 2592000.0,  # Tous les mois (2592000 secondes)
        },
        "cleanup-old-reports": {
            "task": "app.tasks.reports.cleanup_old_reports",
            "schedule": 86400.0,  # Tous les jours
        },
    },

    # Paramètres de tâche
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,

    # Gestion des erreurs
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    worker_prefetch_multiplier=1,
)

# Pour le développement local (sans Docker)
if __name__ == "__main__":
    celery_app.start()