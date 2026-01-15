"""
Configuration de la base de données PostgreSQL
==============================================
"""
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# URL de la base de données
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://virunga:virunga123@postgres:5432/virunga_db"
)

# Si l'URL utilise socket Unix, la convertir en connexion TCP/IP
if DATABASE_URL and "host=/cloudsql/" in DATABASE_URL:
    # Extraire les informations de connexion
    import re
    from sqlalchemy.engine.url import make_url
    
    # Parser l'URL pour extraire les composants
    parsed_url = make_url(DATABASE_URL)
    
    # Créer une nouvelle URL avec l'IP publique de Cloud SQL
    db_name = parsed_url.database
    db_user = parsed_url.username
    db_password = parsed_url.password
    
    # Utiliser l'IP publique de Cloud SQL
    DATABASE_URL = f"postgresql://{db_user}:{db_password}@34.76.19.227:5432/{db_name}"

# Création du moteur SQLAlchemy
connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
    echo=False  # Mettre à True pour debug SQL
)

# Note: pool_size and max_overflow are not supported by SQLite
if not DATABASE_URL.startswith("sqlite"):
    engine.pool_size = 10
    engine.max_overflow = 20

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base pour les modèles
Base = declarative_base()


def get_db():
    """
    Générateur de session de base de données.
    Utilisé comme dépendance FastAPI.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """
    Initialise la base de données.
    Crée toutes les tables définies dans les modèles.
    """
    Base.metadata.create_all(bind=engine)
