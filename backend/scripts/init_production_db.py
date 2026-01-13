#!/usr/bin/env python3
"""
Script d'initialisation de la base de données PostgreSQL pour la production
"""
import os
import sys
from dotenv import load_dotenv
import logging

# Ajouter le répertoire parent au path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Configurer le logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Charger les variables d'environnement
load_dotenv()

def init_database():
    """Initialise la base de données PostgreSQL"""
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker
    from app.core.database import Base
    from app.core.config import settings

    try:
        # Créer le moteur de base de données
        engine = create_engine(settings.database_url, echo=True)

        # Créer toutes les tables
        logger.info("Création des tables...")
        Base.metadata.create_all(bind=engine)
        logger.info("✅ Toutes les tables créées avec succès !")

        # Créer une session pour insérer l'utilisateur admin
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        db = SessionLocal()

        try:
            # Importer et créer l'utilisateur admin
            from app.models.user import User
            from app.core.security import get_password_hash

            # Vérifier si l'utilisateur admin existe déjà
            admin_user = db.query(User).filter(User.email == "admin@virunga.com").first()
            if admin_user:
                logger.info("✅ Utilisateur admin existe déjà")
            else:
                # Créer l'utilisateur admin
                hashed_password = get_password_hash("admin123")
                admin = User(
                    email="admin@virunga.com",
                    username="admin",
                    hashed_password=hashed_password,
                    full_name="Administrator",
                    role="admin",
                    is_active=True
                )
                db.add(admin)
                db.commit()
                logger.info("✅ Utilisateur admin créé : admin@virunga.com / admin123")

        except Exception as e:
            db.rollback()
            logger.error(f"Erreur lors de la création de l'utilisateur admin: {e}")
        finally:
            db.close()

        logger.info("🎉 Base de données initialisée avec succès !")

    except Exception as e:
        logger.error(f"Erreur lors de l'initialisation de la base de données: {e}")
        sys.exit(1)

def run_migrations():
    """Exécute les migrations Alembic"""
    try:
        logger.info("Exécution des migrations Alembic...")
        os.system("alembic upgrade head")
        logger.info("✅ Migrations exécutées avec succès !")
    except Exception as e:
        logger.error(f"Erreur lors des migrations: {e}")

if __name__ == "__main__":
    logger.info("🚀 Initialisation de la base de données PostgreSQL...")

    # Vérifier les variables d'environnement
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        logger.error("❌ DATABASE_URL n'est pas défini dans les variables d'environnement")
        sys.exit(1)

    logger.info(f"Connexion à : {database_url.replace(':*:*:', ':***:***')}")

    # Exécuter les migrations ou initialiser directement
    choice = input("Voulez-vous utiliser Alembic (1) ou initialiser directement (2) ? [1/2]: ")

    if choice == "1":
        run_migrations()
    else:
        init_database()

    logger.info("🎯 Base de données prête pour la production !")