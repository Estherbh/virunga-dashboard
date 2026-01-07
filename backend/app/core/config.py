"""
Configuration de l'application Virunga Dashboard
=================================================
"""
from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    """Configuration centralisée de l'application"""
    
    # Application
    PROJECT_NAME: str = "Virunga Dashboard"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = False
    
    # Security
    JWT_SECRET: str = "change-this-secret-key-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 jours
    
    # Google Services
    GOOGLE_AI_API_KEY: Optional[str] = None
    GOOGLE_CREDENTIALS_PATH: str = "/app/credentials/google-credentials.json"
    SPREADSHEET_ID: Optional[str] = None
    GOOGLE_MAPS_API_KEY: Optional[str] = None
    
    # Database
    DATABASE_URL: Optional[str] = "postgresql://virunga:virunga123@localhost:5432/virunga_db"
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # Email
    EMAIL_HOST: str = "smtp.gmail.com"
    EMAIL_PORT: int = 587
    EMAIL_USER: Optional[str] = None
    EMAIL_PASSWORD: Optional[str] = None
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignorer les variables supplémentaires


# Instance des settings
try:
    settings = Settings()
except Exception as e:
    print(f"⚠️ Erreur de configuration: {e}")
    print("Utilisation des valeurs par défaut...")
    settings = Settings(
        _env_file=None  # Ignorer le fichier .env s'il cause des problèmes
    )
