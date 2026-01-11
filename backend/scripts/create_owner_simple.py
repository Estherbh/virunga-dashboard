#!/usr/bin/env python3
"""
Script simplifié pour créer le compte Owner
"""
import os
import sys

# Ajouter le chemin du projet
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from passlib.context import CryptContext
from app.core.database import SessionLocal, engine, Base
from app.models.user import User, UserRole

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_owner():
    """Créer le compte Owner avec des valeurs prédéfinies"""
    
    print("\n" + "="*60)
    print("    CREATION DU COMPTE OWNER")
    print("="*60 + "\n")
    
    # Créer les tables
    print("Creation des tables...")
    Base.metadata.create_all(bind=engine)
    print("OK\n")
    
    # Informations du compte
    email = "bbwende@virunga.org"
    prenom = "Bienvenu"
    nom = "Bwende"
    password = "virunga2024"  # Mot de passe par défaut
    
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
        
        # Créer le nouveau Owner
        hashed_password = pwd_context.hash(password)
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
