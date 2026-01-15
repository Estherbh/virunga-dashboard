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
connect_args = {}
if DATABASE_URL and "host=/cloudsql/" in DATABASE_URL:
    # Parser l'URL pour extraire les composants
    from sqlalchemy.engine.url import make_url
    from urllib.parse import parse_qs, urlparse
    
    # Parser l'URL
    parsed = urlparse(DATABASE_URL)
    query_params = parse_qs(parsed.query)
    
    # Extraire le chemin du socket Unix depuis le paramètre host
    unix_socket_path = query_params.get('host', [None])[0]
    
    if unix_socket_path and unix_socket_path.startswith('/cloudsql/'):
        # Extraire user, password, database depuis l'URL
        username = parsed.username or 'virunga_user'
        password = parsed.password or ''
        database = parsed.path.lstrip('/') or 'virunga_prod'
        
        # Construire l'URL avec le socket Unix dans connect_args
        # Format pour psycopg2 avec socket Unix
        DATABASE_URL = f"postgresql://{username}:{password}@localhost/{database}"
        connect_args = {
            'host': unix_socket_path  # Chemin du socket Unix
        }

if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

# Création du moteur SQLAlchemy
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
