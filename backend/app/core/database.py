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

# Pour Cloud Run avec Cloud SQL, utiliser le socket Unix directement
# Le format attendu est : postgresql://user:password@/database?host=/cloudsql/PROJECT:REGION:INSTANCE
if DATABASE_URL and "host=/cloudsql/" in DATABASE_URL:
    # Dans Cloud Run, on peut utiliser directement le socket Unix
    # Pas besoin de conversion, SQLAlchemy gère ça automatiquement avec psycopg2
    # Mais il faut s'assurer que le format est correct
    pass  # On garde l'URL telle quelle pour Cloud SQL via socket Unix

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
