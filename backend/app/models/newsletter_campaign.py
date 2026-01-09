"""
Modèles Newsletter Campaign et Analytics
"""
from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class NewsletterCampaign(Base):
    """Modèle campagne newsletter"""
    __tablename__ = "newsletter_campaigns"

    id = Column(Integer, primary_key=True, index=True)
    titre = Column(String(255), nullable=False)
    sujet = Column(String(255), nullable=False)
    theme = Column(String(100), nullable=False)  # Theme abordé
    contenu = Column(Text, nullable=False)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    created_by = Column(String(100), nullable=False)  # Email du créateur
    total_recipients = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relations
    clicks = relationship("NewsletterClick", back_populates="campaign")
    opens = relationship("NewsletterOpen", back_populates="campaign")

    def __repr__(self):
        return f"<NewsletterCampaign {self.titre}>"


class NewsletterClick(Base):
    """Modèle tracking des clics"""
    __tablename__ = "newsletter_clicks"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("newsletter_campaigns.id"))
    subscriber_id = Column(Integer, ForeignKey("newsletter_subscribers.id"))
    link_url = Column(String(500), nullable=False)
    clicked_at = Column(DateTime(timezone=True), server_default=func.now())
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(500), nullable=True)

    # Relations
    campaign = relationship("NewsletterCampaign", back_populates="clicks")
    subscriber = relationship("NewsletterSubscriber", back_populates="clicks")

    def __repr__(self):
        return f"<NewsletterClick {self.id}>"


class NewsletterOpen(Base):
    """Modèle tracking des ouvertures"""
    __tablename__ = "newsletter_opens"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("newsletter_campaigns.id"))
    subscriber_id = Column(Integer, ForeignKey("newsletter_subscribers.id"))
    opened_at = Column(DateTime(timezone=True), server_default=func.now())
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(500), nullable=True)

    # Relations
    campaign = relationship("NewsletterCampaign", back_populates="opens")
    subscriber = relationship("NewsletterSubscriber", back_populates="opens")

    def __repr__(self):
        return f"<NewsletterOpen {self.id}>"
