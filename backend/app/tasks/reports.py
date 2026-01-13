"""
Tâches Celery pour la génération automatique de rapports
"""
import os
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any

from app.core.celery_app import celery_app
from app.core.database import SessionLocal
from app.models.scheduled_report import ScheduledReport, ReportExecution
from sqlalchemy.orm import Session
import pandas as pd
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.lib.enums import TA_CENTER

logger = logging.getLogger(__name__)


def get_db() -> Session:
    """Obtenir une session de base de données"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def generate_sample_report_data(modules: List[str], period: str) -> Dict[str, Any]:
    """Génère des données d'exemple pour les rapports (remplacer par vraies données)"""
    data = {
        "generated_at": datetime.now(),
        "period": period,
        "modules": modules,
        "summary": {
            "total_activities": 45,
            "total_visits": 120,
            "total_press": 15,
            "total_newsletters": 3
        }
    }

    # Données détaillées par module
    if "activites" in modules:
        data["activites"] = {
            "count": 45,
            "categories": {"Patrouille": 20, "Surveillance": 15, "Intervention": 10},
            "trend": "+5% vs mois dernier"
        }

    if "visites" in modules:
        data["visites"] = {
            "count": 120,
            "types": {"Individuels": 80, "Groupes": 40},
            "trend": "+12% vs mois dernier"
        }

    return data


def create_pdf_report(report_data: Dict[str, Any], filename: str) -> str:
    """Crée un rapport PDF avec les données fournies"""
    filepath = f"reports/{filename}"

    # Créer le dossier reports s'il n'existe pas
    os.makedirs("reports", exist_ok=True)

    c = canvas.Canvas(filepath, pagesize=letter)
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        name='TitleStyle',
        parent=styles['h1'],
        alignment=TA_CENTER,
        spaceAfter=14
    )
    normal_style = styles['Normal']

    # Titre
    c.setFont("Helvetica-Bold", 24)
    c.drawString(100, 750, f"Rapport {report_data['period'].capitalize()}")
    c.setFont("Helvetica", 12)
    c.drawString(100, 730, f"Généré automatiquement le: {report_data['generated_at'].strftime('%Y-%m-%d %H:%M:%S')}")

    # Résumé
    c.drawString(100, 700, "Résumé exécutif:")
    y_pos = 680
    summary = report_data['summary']
    for key, value in summary.items():
        c.drawString(120, y_pos, f"- {key.replace('_', ' ').title()}: {value}")
        y_pos -= 15

    # Détails par module
    y_pos -= 20
    c.drawString(100, y_pos, "Détails par module:")
    y_pos -= 20

    for module_name, module_data in report_data.items():
        if module_name not in ['generated_at', 'period', 'modules', 'summary']:
            c.drawString(120, y_pos, f"• {module_name.title()}:")
            y_pos -= 15
            for key, value in module_data.items():
                c.drawString(140, y_pos, f"  - {key}: {value}")
                y_pos -= 12
            y_pos -= 10

    c.save()
    return filepath


@celery_app.task(bind=True)
def generate_scheduled_report(self, scheduled_report_id: int):
    """Génère un rapport programmé spécifique"""
    logger.info(f"Démarrage génération rapport programmé ID: {scheduled_report_id}")

    db = SessionLocal()
    try:
        # Récupérer le rapport programmé
        scheduled_report = db.query(ScheduledReport).filter(
            ScheduledReport.id == scheduled_report_id
        ).first()

        if not scheduled_report:
            logger.error(f"Rapport programmé {scheduled_report_id} introuvable")
            return {"status": "error", "message": "Rapport programmé introuvable"}

        # Créer une exécution
        execution = ReportExecution(
            scheduled_report_id=scheduled_report_id,
            status="running"
        )
        db.add(execution)
        db.commit()
        db.refresh(execution)

        # Générer les données du rapport
        report_data = generate_sample_report_data(
            scheduled_report.modules,
            scheduled_report.period
        )

        # Créer le fichier du rapport
        filename = f"scheduled_{scheduled_report.name.lower().replace(' ', '_')}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        report_path = create_pdf_report(report_data, filename)

        # Mettre à jour l'exécution
        execution.completed_at = datetime.now()
        execution.status = "completed"
        execution.report_url = f"/static/reports/{filename}"
        execution.execution_time = int((execution.completed_at - execution.started_at).total_seconds())

        # Mettre à jour le rapport programmé
        scheduled_report.last_run = execution.completed_at
        scheduled_report.last_report_url = execution.report_url

        # Calculer la prochaine exécution
        if scheduled_report.schedule_type == "daily":
            scheduled_report.next_run = execution.completed_at + timedelta(days=1)
        elif scheduled_report.schedule_type == "weekly":
            scheduled_report.next_run = execution.completed_at + timedelta(weeks=1)
        elif scheduled_report.schedule_type == "monthly":
            # Ajouter un mois (approximatif)
            scheduled_report.next_run = execution.completed_at + timedelta(days=30)

        db.commit()

        logger.info(f"Rapport programmé {scheduled_report_id} généré avec succès")
        return {
            "status": "success",
            "report_url": execution.report_url,
            "execution_time": execution.execution_time
        }

    except Exception as e:
        logger.error(f"Erreur génération rapport programmé {scheduled_report_id}: {str(e)}")

        # Mettre à jour le statut d'erreur
        if 'execution' in locals():
            execution.status = "failed"
            execution.error_message = str(e)
            db.commit()

        return {"status": "error", "message": str(e)}

    finally:
        db.close()


@celery_app.task
def generate_daily_reports():
    """Génère tous les rapports programmés quotidiens"""
    logger.info("Démarrage génération rapports quotidiens")

    db = SessionLocal()
    try:
        # Trouver tous les rapports quotidiens actifs
        daily_reports = db.query(ScheduledReport).filter(
            ScheduledReport.schedule_type == "daily",
            ScheduledReport.is_active == True,
            ScheduledReport.next_run <= datetime.now()
        ).all()

        results = []
        for report in daily_reports:
            # Lancer la tâche pour chaque rapport
            task = generate_scheduled_report.delay(report.id)
            results.append({
                "report_id": report.id,
                "task_id": task.id
            })

        logger.info(f"Lancé {len(results)} rapports quotidiens")
        return {"status": "success", "reports_launched": len(results), "tasks": results}

    except Exception as e:
        logger.error(f"Erreur génération rapports quotidiens: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        db.close()


@celery_app.task
def generate_weekly_reports():
    """Génère tous les rapports programmés hebdomadaires"""
    logger.info("Démarrage génération rapports hebdomadaires")

    db = SessionLocal()
    try:
        # Trouver tous les rapports hebdomadaires actifs
        weekly_reports = db.query(ScheduledReport).filter(
            ScheduledReport.schedule_type == "weekly",
            ScheduledReport.is_active == True,
            ScheduledReport.next_run <= datetime.now()
        ).all()

        results = []
        for report in weekly_reports:
            task = generate_scheduled_report.delay(report.id)
            results.append({
                "report_id": report.id,
                "task_id": task.id
            })

        logger.info(f"Lancé {len(results)} rapports hebdomadaires")
        return {"status": "success", "reports_launched": len(results), "tasks": results}

    except Exception as e:
        logger.error(f"Erreur génération rapports hebdomadaires: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        db.close()


@celery_app.task
def generate_monthly_reports():
    """Génère tous les rapports programmés mensuels"""
    logger.info("Démarrage génération rapports mensuels")

    db = SessionLocal()
    try:
        # Trouver tous les rapports mensuels actifs
        monthly_reports = db.query(ScheduledReport).filter(
            ScheduledReport.schedule_type == "monthly",
            ScheduledReport.is_active == True,
            ScheduledReport.next_run <= datetime.now()
        ).all()

        results = []
        for report in monthly_reports:
            task = generate_scheduled_report.delay(report.id)
            results.append({
                "report_id": report.id,
                "task_id": task.id
            })

        logger.info(f"Lancé {len(results)} rapports mensuels")
        return {"status": "success", "reports_launched": len(results), "tasks": results}

    except Exception as e:
        logger.error(f"Erreur génération rapports mensuels: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        db.close()


@celery_app.task
def cleanup_old_reports():
    """Nettoie les anciens rapports et exécutions"""
    logger.info("Démarrage nettoyage anciens rapports")

    db = SessionLocal()
    try:
        # Supprimer les exécutions de plus de 90 jours
        cutoff_date = datetime.now() - timedelta(days=90)

        deleted_executions = db.query(ReportExecution).filter(
            ReportExecution.completed_at < cutoff_date
        ).delete()

        # Supprimer les fichiers physiques des rapports anciens
        # (Logique à implémenter selon le stockage)

        db.commit()

        logger.info(f"Nettoyé {deleted_executions} anciennes exécutions")
        return {"status": "success", "executions_cleaned": deleted_executions}

    except Exception as e:
        logger.error(f"Erreur nettoyage rapports: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        db.close()