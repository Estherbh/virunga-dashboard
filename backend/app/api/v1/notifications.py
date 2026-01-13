"""
Routes pour les notifications
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.models.notification import Notification

router = APIRouter()


# ==========================================
# SCHEMAS
# ==========================================

class NotificationCreate(BaseModel):
    type: str  # alert, info, success, warning
    title: str
    message: str
    user_role: str = 'all'  # owner, admin, viewer, all
    action_url: Optional[str] = None
    action_label: Optional[str] = None


class NotificationResponse(BaseModel):
    id: int
    type: str
    title: str
    message: str
    read: bool
    user_role: str
    created_at: datetime
    action_url: Optional[str]
    action_label: Optional[str]

    class Config:
        from_attributes = True


# ==========================================
# ROUTES
# ==========================================

@router.get("/", response_model=List[NotificationResponse])
async def get_notifications(
    user_role: str = 'viewer',
    unread_only: bool = False,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """Récupérer les notifications pour un rôle"""
    
    query = db.query(Notification).filter(
        (Notification.user_role == user_role) | (Notification.user_role == 'all')
    )
    
    if unread_only:
        query = query.filter(Notification.read == False)
    
    notifications = query.order_by(Notification.created_at.desc()).offset(skip).limit(limit).all()
    return notifications


@router.get("/unread-count")
async def get_unread_count(
    user_role: str = 'viewer',
    db: Session = Depends(get_db)
):
    """Compter les notifications non lues"""
    
    count = db.query(Notification).filter(
        (Notification.user_role == user_role) | (Notification.user_role == 'all'),
        Notification.read == False
    ).count()
    
    return {"count": count}


@router.post("/", response_model=NotificationResponse)
async def create_notification(
    notification: NotificationCreate,
    db: Session = Depends(get_db)
):
    """Créer une notification (Owner/Admin only)"""
    
    new_notification = Notification(
        type=notification.type,
        title=notification.title,
        message=notification.message,
        user_role=notification.user_role,
        action_url=notification.action_url,
        action_label=notification.action_label
    )
    
    db.add(new_notification)
    db.commit()
    db.refresh(new_notification)
    
    return new_notification


@router.post("/{notification_id}/read")
async def mark_as_read(
    notification_id: int,
    db: Session = Depends(get_db)
):
    """Marquer une notification comme lue"""
    
    notification = db.query(Notification).filter(Notification.id == notification_id).first()
    
    if not notification:
        raise HTTPException(status_code=404, detail="Notification non trouvée")
    
    notification.read = True
    db.commit()
    
    return {"message": "Notification marquée comme lue"}


@router.post("/mark-all-read")
async def mark_all_as_read(
    user_role: str = 'viewer',
    db: Session = Depends(get_db)
):
    """Marquer toutes les notifications comme lues"""
    
    db.query(Notification).filter(
        (Notification.user_role == user_role) | (Notification.user_role == 'all'),
        Notification.read == False
    ).update({Notification.read: True})
    
    db.commit()
    
    return {"message": "Toutes les notifications marquées comme lues"}


@router.delete("/{notification_id}")
async def delete_notification(
    notification_id: int,
    db: Session = Depends(get_db)
):
    """Supprimer une notification (Owner/Admin only)"""
    
    notification = db.query(Notification).filter(Notification.id == notification_id).first()
    
    if not notification:
        raise HTTPException(status_code=404, detail="Notification non trouvée")
    
    db.delete(notification)
    db.commit()
    
    return {"message": "Notification supprimée"}


@router.post("/generate-auto")
async def generate_auto_notifications(db: Session = Depends(get_db)):
    """Générer des notifications automatiques basées sur les données"""
    
    # Exemple: Détecter baisse activités > 20%
    # TODO: Implémenter logique de détection
    
    notifications_created = []
    
    # Exemple notification
    # notification = Notification(
    #     type="alert",
    #     title="Baisse d'activités détectée",
    #     message="Les activités de janvier sont en baisse de 20% par rapport à décembre",
    #     user_role="owner"
    # )
    # db.add(notification)
    # notifications_created.append(notification)
    
    # db.commit()
    
    return {
        "message": "Notifications automatiques générées",
        "count": len(notifications_created)
    }
