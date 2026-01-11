"""
Module Models - Modèles de données
"""
from .user import User, UserRole
from .newsletter import NewsletterSubscriber
from .newsletter_campaign import NewsletterCampaign, NewsletterClick, NewsletterOpen

__all__ = ["User", "UserRole", "NewsletterSubscriber", "NewsletterCampaign", "NewsletterClick", "NewsletterOpen"]
