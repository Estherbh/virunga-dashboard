"""
Modèle ScheduledReport
"""
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, JSON, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class ScheduledReport(Base):
    __tablename__ = "scheduled_reports"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)

    # Configuration du rapport
    period = Column(String(50))  # daily, weekly, monthly, quarterly, annual
    modules = Column(JSON)  # Liste des modules à inclure
    format = Column(String(20))  # pdf, word, excel
    filters = Column(JSON, nullable=True)  # Filtres supplémentaires

    # Programmation
    schedule_type = Column(String(50))  # once, daily, weekly, monthly
    schedule_config = Column(JSON)  # Configuration détaillée (heure, jour, etc.)
    next_run = Column(DateTime)
    last_run = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)

    # Métadonnées
    created_by = Column(String(100))  # user_role ou user_id
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    # Résultats
    last_report_url = Column(String(500), nullable=True)
    last_error = Column(Text, nullable=True)

    # Relations
    executions = relationship("ReportExecution", back_populates="scheduled_report")


class ReportExecution(Base):
    __tablename__ = "report_executions"

    id = Column(Integer, primary_key=True, index=True)
    scheduled_report_id = Column(Integer, ForeignKey("scheduled_reports.id"))

    # Exécution
    started_at = Column(DateTime, default=func.now())
    completed_at = Column(DateTime, nullable=True)
    status = Column(String(50))  # pending, running, completed, failed

    # Résultats
    report_url = Column(String(500), nullable=True)
    error_message = Column(Text, nullable=True)
    execution_time = Column(Integer, nullable=True)  # en secondes

    # Relations
    scheduled_report = relationship("ScheduledReport", back_populates="executions")