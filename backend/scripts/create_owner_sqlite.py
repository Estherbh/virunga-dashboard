#!/usr/bin/env python3
"""
Script pour créer le compte Owner avec SQLite
"""
import os
import sys

# Ajouter le chemin du projet
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Forcer l'utilisation de SQLite
os.environ["DATABASE_URL"] = "sqlite:///./virunga.db"

from sqlalchemy.orm import Session
import bcrypt
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Configuration SQLite directe
DATABASE_URL = "sqlite:///./virunga.db"
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Importer le modèle User
from app.models.user import User, UserRole

def create_owner():
    """Créer le compte Owner avec des valeurs prédéfinies"""

    print("\n" + "="*60)
    print("    CREATION DU COMPTE OWNER (SQLite)")
    print("="*60 + "\n")

    # Créer les tables
    print("Creation des tables...")
    User.metadata.create_all(bind=engine)
    print("OK\n")

    # Informations du compte
    email = "bbwende@virunga.org"
    prenom = "Bienvenu"
    nom = "Bwende"
    password = "virunga2025"

    db: Session = SessionLocal()
    try:
        # Vérifier si un Owner existe
        existing_owner = db.query(User).filter(User.role == UserRole.OWNER).first()
        if existing_owner:
            print(f"Suppression de l'ancien Owner: {existing_owner.email}")
            db.delete(existing_owner)
            db.commit()

        # Vérifier si l'email existe
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            print(f"Suppression de l'utilisateur existant: {email}")
            db.delete(existing_user)
            db.commit()

        # Hasher le mot de passe avec bcrypt
        salt = bcrypt.gensalt()
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

        # Créer le nouveau Owner
        owner = User(
            email=email,
            prenom=prenom,
            nom=nom,
            hashed_password=hashed_password,
            role=UserRole.OWNER
        )

        db.add(owner)
        db.commit()
        db.refresh(owner)

        print("\n" + "="*60)
        print("COMPTE OWNER CREE AVEC SUCCES!")
        print("="*60)
        print(f"\nEmail: {email}")
        print(f"Nom: {prenom} {nom}")
        print(f"Mot de passe: {password}")
        print(f"\nConnectez-vous sur: http://localhost:3000/login")
        print("="*60 + "\n")
        return True

    except Exception as e:
        db.rollback()
        print(f"Erreur: {e}")
        import traceback
        traceback.print_exc()
        return False
    finally:
        db.close()

if __name__ == "__main__":
    create_owner()
