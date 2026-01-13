"""
Routes pour les rapports programmés
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import json

from app.core.database import get_db
from app.models.scheduled_report import ScheduledReport, ReportExecution
from app.tasks.reports import generate_scheduled_report

router = APIRouter()


# ==========================================
# SCHEMAS
# ==========================================

class ScheduledReportCreate(BaseModel):
    name: str
    description: Optional[str] = None
    period: str  # daily, weekly, monthly, quarterly, annual
    modules: List[str]
    format: str = "pdf"
    filters: Optional[Dict[str, Any]] = None
    schedule_type: str  # once, daily, weekly, monthly
    schedule_config: Optional[Dict[str, Any]] = None
    created_by: str

class ScheduledReportUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    period: Optional[str] = None
    modules: Optional[List[str]] = None
    format: Optional[str] = None
    filters: Optional[Dict[str, Any]] = None
    schedule_type: Optional[str] = None
    schedule_config: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None

class ScheduledReportResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    period: str
    modules: List[str]
    format: str
    filters: Optional[Dict[str, Any]]
    schedule_type: str
    schedule_config: Optional[Dict[str, Any]]
    next_run: datetime
    last_run: Optional[datetime]
    is_active: bool
    created_by: str
    created_at: datetime
    last_report_url: Optional[str]
    last_error: Optional[str]

class ReportExecutionResponse(BaseModel):
    id: int
    scheduled_report_id: int
    started_at: datetime
    completed_at: Optional[datetime]
    status: str
    report_url: Optional[str]
    error_message: Optional[str]
    execution_time: Optional[int]


# ==========================================
# ROUTES
# ==========================================

@router.post("/", response_model=ScheduledReportResponse)
async def create_scheduled_report(
    report: ScheduledReportCreate,
    db: Session = Depends(get_db)
):
    """Crée un nouveau rapport programmé"""
    if report.created_by not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Seuls les propriétaires et administrateurs peuvent créer des rapports programmés.")

    # Calculer la prochaine exécution
    next_run = datetime.now()
    if report.schedule_type == "daily":
        next_run += timedelta(days=1)
    elif report.schedule_type == "weekly":
        next_run += timedelta(weeks=1)
    elif report.schedule_type == "monthly":
        next_run += timedelta(days=30)  # Approximation
    elif report.schedule_type == "once":
        # Pour les rapports ponctuels, exécuter immédiatement
        next_run = datetime.now() + timedelta(minutes=1)

    db_report = ScheduledReport(
        **report.dict(),
        next_run=next_run,
        schedule_config=report.schedule_config or {}
    )

    db.add(db_report)
    db.commit()
    db.refresh(db_report)

    # Si c'est un rapport ponctuel, le lancer immédiatement
    if report.schedule_type == "once":
        generate_scheduled_report.delay(db_report.id)

    return db_report

@router.get("/", response_model=List[ScheduledReportResponse])
async def get_scheduled_reports(
    user_role: str,
    db: Session = Depends(get_db)
):
    """Récupère tous les rapports programmés"""
    if user_role not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Accès refusé.")

    reports = db.query(ScheduledReport).all()
    return reports

@router.get("/{report_id}", response_model=ScheduledReportResponse)
async def get_scheduled_report(
    report_id: int,
    user_role: str,
    db: Session = Depends(get_db)
):
    """Récupère un rapport programmé spécifique"""
    if user_role not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Accès refusé.")

    report = db.query(ScheduledReport).filter(ScheduledReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Rapport programmé introuvable")

    return report

@router.put("/{report_id}", response_model=ScheduledReportResponse)
async def update_scheduled_report(
    report_id: int,
    update_data: ScheduledReportUpdate,
    user_role: str,
    db: Session = Depends(get_db)
):
    """Met à jour un rapport programmé"""
    if user_role not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Accès refusé.")

    report = db.query(ScheduledReport).filter(ScheduledReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Rapport programmé introuvable")

    # Mettre à jour les champs fournis
    for field, value in update_data.dict(exclude_unset=True).items():
        setattr(report, field, value)

    # Recalculer next_run si nécessaire
    if update_data.schedule_type:
        next_run = datetime.now()
        if report.schedule_type == "daily":
            next_run += timedelta(days=1)
        elif report.schedule_type == "weekly":
            next_run += timedelta(weeks=1)
        elif report.schedule_type == "monthly":
            next_run += timedelta(days=30)
        report.next_run = next_run

    db.commit()
    db.refresh(report)

    return report

@router.delete("/{report_id}")
async def delete_scheduled_report(
    report_id: int,
    user_role: str,
    db: Session = Depends(get_db)
):
    """Supprime un rapport programmé"""
    if user_role not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Accès refusé.")

    report = db.query(ScheduledReport).filter(ScheduledReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Rapport programmé introuvable")

    db.delete(report)
    db.commit()

    return {"message": "Rapport programmé supprimé"}

@router.post("/{report_id}/run")
async def run_scheduled_report_now(
    report_id: int,
    user_role: str,
    db: Session = Depends(get_db)
):
    """Lance immédiatement un rapport programmé"""
    if user_role not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Accès refusé.")

    report = db.query(ScheduledReport).filter(ScheduledReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Rapport programmé introuvable")

    # Lancer la tâche
    task = generate_scheduled_report.delay(report_id)

    return {
        "message": "Rapport lancé",
        "task_id": task.id,
        "report_id": report_id
    }

@router.get("/{report_id}/executions", response_model=List[ReportExecutionResponse])
async def get_report_executions(
    report_id: int,
    user_role: str,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Récupère les exécutions d'un rapport programmé"""
    if user_role not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Accès refusé.")

    executions = db.query(ReportExecution).filter(
        ReportExecution.scheduled_report_id == report_id
    ).order_by(ReportExecution.started_at.desc()).limit(limit).all()

    return executions

@router.get("/executions/recent", response_model=List[ReportExecutionResponse])
async def get_recent_executions(
    user_role: str,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """Récupère les exécutions récentes de tous les rapports"""
    if user_role not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Accès refusé.")

    executions = db.query(ReportExecution).order_by(
        ReportExecution.started_at.desc()
    ).limit(limit).all()

    return executions