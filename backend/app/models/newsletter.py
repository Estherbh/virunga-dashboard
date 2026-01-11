"""
Modèle Newsletter - Abonnés à la newsletter
"""
from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class NewsletterSubscriber(Base):
    """Modèle abonné newsletter"""
    __tablename__ = "newsletter_subscribers"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    prenom = Column(String(100), nullable=False)
    nom = Column(String(100), nullable=True)
    organisation = Column(String(200), nullable=True)
    secteur_interet = Column(String(100), nullable=True)
    source = Column(String(100), default="Site web")
    active = Column(Boolean, default=True)
    subscribed_at = Column(DateTime(timezone=True), server_default=func.now())
    unsubscribed_at = Column(DateTime(timezone=True), nullable=True)

    # Relations
    clicks = relationship("NewsletterClick", back_populates="subscriber")
    opens = relationship("NewsletterOpen", back_populates="subscriber")

    def __repr__(self):
        return f"<NewsletterSubscriber {self.email}>"
