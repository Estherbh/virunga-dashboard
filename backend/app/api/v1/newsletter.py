"""
Routes pour la newsletter
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime
import os
import uuid
from pathlib import Path

from app.core.database import get_db
from app.models.newsletter import NewsletterSubscriber
from app.models.newsletter_campaign import NewsletterCampaign, NewsletterClick, NewsletterOpen

router = APIRouter()


# ==========================================
# SCHEMAS
# ==========================================

class NewsletterSubscriptionCreate(BaseModel):
    email: EmailStr
    prenom: str
    nom: Optional[str] = None
    organisation: Optional[str] = None
    secteur_interet: Optional[str] = None


class NewsletterSubscriberResponse(BaseModel):
    id: int
    email: str
    prenom: str
    source: str
    active: bool
    subscribed_at: datetime

    class Config:
        from_attributes = True


class NewsletterCampaignCreate(BaseModel):
    titre: str
    sujet: str
    theme: str
    contenu: str
    created_by: str


class NewsletterCampaignResponse(BaseModel):
    id: int
    titre: str
    sujet: str
    theme: str
    contenu: str
    sent_at: Optional[datetime]
    created_by: str
    total_recipients: int
    created_at: datetime

    class Config:
        from_attributes = True


class NewsletterStatsResponse(BaseModel):
    total_subscribers: int
    active_subscribers: int
    total_campaigns: int
    total_opens: int
    total_clicks: int
    avg_open_rate: float
    avg_click_rate: float


# ==========================================
# SUBSCRIBERS ROUTES
# ==========================================

@router.post("/subscribe", response_model=NewsletterSubscriberResponse)
async def subscribe_to_newsletter(
    subscription: NewsletterSubscriptionCreate,
    db: Session = Depends(get_db)
):
    """Inscription à la newsletter"""

    # Vérifier si l'email existe déjà
    existing = db.query(NewsletterSubscriber).filter(
        NewsletterSubscriber.email == subscription.email
    ).first()

    if existing:
        if existing.active:
            raise HTTPException(status_code=409, detail="Email déjà inscrit")
        else:
            # Réactiver l'abonnement
            existing.active = True
            existing.unsubscribed_at = None
            db.commit()
            db.refresh(existing)
            return existing

    # Créer nouvel abonné
    new_subscriber = NewsletterSubscriber(
        email=subscription.email,
        prenom=subscription.prenom,
        nom=subscription.nom,
        organisation=subscription.organisation,
        secteur_interet=subscription.secteur_interet,
        source="Site web"
    )

    db.add(new_subscriber)
    db.commit()
    db.refresh(new_subscriber)

    return new_subscriber


@router.get("/subscribers", response_model=List[NewsletterSubscriberResponse])
async def get_subscribers(
    active_only: bool = True,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Liste des abonnés (Owner only)"""

    query = db.query(NewsletterSubscriber)

    if active_only:
        query = query.filter(NewsletterSubscriber.active == True)

    subscribers = query.offset(skip).limit(limit).all()
    return subscribers


@router.delete("/subscribers/{subscriber_id}")
async def unsubscribe(
    subscriber_id: int,
    db: Session = Depends(get_db)
):
    """Désabonner un utilisateur"""

    subscriber = db.query(NewsletterSubscriber).filter(
        NewsletterSubscriber.id == subscriber_id
    ).first()

    if not subscriber:
        raise HTTPException(status_code=404, detail="Abonné non trouvé")

    subscriber.active = False
    subscriber.unsubscribed_at = datetime.now()

    db.commit()

    return {"message": "Désabonnement réussi", "email": subscriber.email}


# ==========================================
# CAMPAIGNS ROUTES
# ==========================================

@router.get("/campaigns", response_model=List[NewsletterCampaignResponse])
async def get_campaigns(
    skip: int = 0,
    limit: int = 50,
    theme: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Liste des campagnes newsletter"""

    query = db.query(NewsletterCampaign)

    if theme:
        query = query.filter(NewsletterCampaign.theme == theme)

    campaigns = query.order_by(NewsletterCampaign.created_at.desc()).offset(skip).limit(limit).all()
    return campaigns


@router.post("/campaigns", response_model=NewsletterCampaignResponse)
async def create_campaign(
    campaign: NewsletterCampaignCreate,
    db: Session = Depends(get_db)
):
    """Créer une nouvelle campagne (Owner only)"""

    new_campaign = NewsletterCampaign(
        titre=campaign.titre,
        sujet=campaign.sujet,
        theme=campaign.theme,
        contenu=campaign.contenu,
        created_by=campaign.created_by
    )

    db.add(new_campaign)
    db.commit()
    db.refresh(new_campaign)

    return new_campaign


@router.get("/campaigns/{campaign_id}", response_model=NewsletterCampaignResponse)
async def get_campaign(
    campaign_id: int,
    db: Session = Depends(get_db)
):
    """Détails d'une campagne"""

    campaign = db.query(NewsletterCampaign).filter(
        NewsletterCampaign.id == campaign_id
    ).first()

    if not campaign:
        raise HTTPException(status_code=404, detail="Campagne non trouvée")

    return campaign


@router.post("/campaigns/{campaign_id}/send")
async def send_campaign(
    campaign_id: int,
    db: Session = Depends(get_db)
):
    """Envoyer une campagne newsletter (Owner only)"""

    campaign = db.query(NewsletterCampaign).filter(
        NewsletterCampaign.id == campaign_id
    ).first()

    if not campaign:
        raise HTTPException(status_code=404, detail="Campagne non trouvée")

    if campaign.sent_at:
        raise HTTPException(status_code=400, detail="Campagne déjà envoyée")

    # Compter les abonnés actifs
    active_subscribers = db.query(NewsletterSubscriber).filter(
        NewsletterSubscriber.active == True
    ).count()

    # TODO: Implémenter l'envoi SMTP réel
    # Pour l'instant, on marque juste comme envoyé

    campaign.sent_at = datetime.now()
    campaign.total_recipients = active_subscribers

    db.commit()
    db.refresh(campaign)

    return {
        "message": "Campagne envoyée avec succès",
        "campaign_id": campaign.id,
        "recipients": active_subscribers
    }


# ==========================================
# TRACKING ROUTES
# ==========================================

@router.post("/track/open/{campaign_id}/{subscriber_id}")
async def track_open(
    campaign_id: int,
    subscriber_id: int,
    db: Session = Depends(get_db)
):
    """Tracker une ouverture de newsletter"""

    # Vérifier que la campagne et l'abonné existent
    campaign = db.query(NewsletterCampaign).filter(NewsletterCampaign.id == campaign_id).first()
    subscriber = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.id == subscriber_id).first()

    if not campaign or not subscriber:
        raise HTTPException(status_code=404, detail="Campagne ou abonné non trouvé")

    # Créer l'enregistrement d'ouverture
    new_open = NewsletterOpen(
        campaign_id=campaign_id,
        subscriber_id=subscriber_id
    )

    db.add(new_open)
    db.commit()

    return {"message": "Ouverture trackée"}


@router.post("/track/click/{campaign_id}/{subscriber_id}")
async def track_click(
    campaign_id: int,
    subscriber_id: int,
    link_url: str,
    db: Session = Depends(get_db)
):
    """Tracker un clic dans une newsletter"""

    # Vérifier que la campagne et l'abonné existent
    campaign = db.query(NewsletterCampaign).filter(NewsletterCampaign.id == campaign_id).first()
    subscriber = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.id == subscriber_id).first()

    if not campaign or not subscriber:
        raise HTTPException(status_code=404, detail="Campagne ou abonné non trouvé")

    # Créer l'enregistrement de clic
    new_click = NewsletterClick(
        campaign_id=campaign_id,
        subscriber_id=subscriber_id,
        link_url=link_url
    )

    db.add(new_click)
    db.commit()

    return {"message": "Clic tracké"}


# ==========================================
# STATS ROUTES
# ==========================================

@router.get("/stats", response_model=NewsletterStatsResponse)
async def get_newsletter_stats(db: Session = Depends(get_db)):
    """Statistiques globales newsletter (Owner only)"""

    total_subscribers = db.query(NewsletterSubscriber).count()
    active_subscribers = db.query(NewsletterSubscriber).filter(
        NewsletterSubscriber.active == True
    ).count()

    total_campaigns = db.query(NewsletterCampaign).filter(
        NewsletterCampaign.sent_at.isnot(None)
    ).count()

    total_opens = db.query(NewsletterOpen).count()
    total_clicks = db.query(NewsletterClick).count()

    # Calculer les taux moyens
    if total_campaigns > 0 and active_subscribers > 0:
        avg_open_rate = (total_opens / (total_campaigns * active_subscribers)) * 100
        avg_click_rate = (total_clicks / (total_campaigns * active_subscribers)) * 100
    else:
        avg_open_rate = 0.0
        avg_click_rate = 0.0

    return NewsletterStatsResponse(
        total_subscribers=total_subscribers,
        active_subscribers=active_subscribers,
        total_campaigns=total_campaigns,
        total_opens=total_opens,
        total_clicks=total_clicks,
        avg_open_rate=round(avg_open_rate, 2),
        avg_click_rate=round(avg_click_rate, 2)
    )


@router.get("/campaigns/{campaign_id}/stats")
async def get_campaign_stats(
    campaign_id: int,
    db: Session = Depends(get_db)
):
    """Statistiques d'une campagne spécifique"""

    campaign = db.query(NewsletterCampaign).filter(
        NewsletterCampaign.id == campaign_id
    ).first()

    if not campaign:
        raise HTTPException(status_code=404, detail="Campagne non trouvée")

    total_opens = db.query(NewsletterOpen).filter(
        NewsletterOpen.campaign_id == campaign_id
    ).count()

    total_clicks = db.query(NewsletterClick).filter(
        NewsletterClick.campaign_id == campaign_id
    ).count()

    unique_opens = db.query(NewsletterOpen.subscriber_id).filter(
        NewsletterOpen.campaign_id == campaign_id
    ).distinct().count()

    unique_clicks = db.query(NewsletterClick.subscriber_id).filter(
        NewsletterClick.campaign_id == campaign_id
    ).distinct().count()

    open_rate = (unique_opens / campaign.total_recipients * 100) if campaign.total_recipients > 0 else 0
    click_rate = (unique_clicks / campaign.total_recipients * 100) if campaign.total_recipients > 0 else 0

    return {
        "campaign_id": campaign.id,
        "titre": campaign.titre,
        "recipients": campaign.total_recipients,
        "total_opens": total_opens,
        "unique_opens": unique_opens,
        "total_clicks": total_clicks,
        "unique_clicks": unique_clicks,
        "open_rate": round(open_rate, 2),
        "click_rate": round(click_rate, 2),
        "sent_at": campaign.sent_at
    }


# ==========================================
# UPLOAD FICHIERS
# ==========================================

@router.post("/upload-attachment")
async def upload_attachment(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload un fichier (PDF, image) pour newsletter"""
    
    # Vérifier le type de fichier
    allowed_extensions = {'.pdf', '.jpg', '.jpeg', '.png', '.gif'}
    file_ext = Path(file.filename).suffix.lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Type de fichier non autorisé. Autorisés: {', '.join(allowed_extensions)}"
        )
    
    # Créer le dossier uploads s'il n'existe pas
    upload_dir = Path("backend/uploads")
    upload_dir.mkdir(parents=True, exist_ok=True)
    
    # Générer un nom de fichier unique
    file_id = str(uuid.uuid4())
    file_path = upload_dir / f"{file_id}{file_ext}"
    
    # Sauvegarder le fichier
    try:
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        # Retourner l'URL du fichier
        return {
            "success": True,
            "url": f"/uploads/{file_id}{file_ext}",
            "filename": file.filename,
            "size": len(content),
            "type": file.content_type
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'upload: {str(e)}")


@router.get("/attachments/{file_id}")
async def get_attachment(file_id: str):
    """Récupérer un fichier uploadé"""
    from fastapi.responses import FileResponse
    
    upload_dir = Path("backend/uploads")
    # Chercher le fichier avec ce préfixe
    files = list(upload_dir.glob(f"{file_id}*"))
    
    if not files:
        raise HTTPException(status_code=404, detail="Fichier non trouvé")
    
    return FileResponse(files[0])
