"""
Modèle Notification
"""
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, func
from app.core.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    type = Column(String(50))  # alert, info, success, warning
    title = Column(String(200))
    message = Column(Text)
    read = Column(Boolean, default=False)
    user_role = Column(String(50))  # owner, admin, viewer, all
    created_at = Column(DateTime, default=func.now())
    action_url = Column(String(500), nullable=True)  # URL pour action (ex: /dashboard?tab=activites)
    action_label = Column(String(100), nullable=True)  # Label du bouton action
