#!/usr/bin/env python3
"""
Script d'initialisation de la base de données pour Cloud Run
Crée les tables et l'utilisateur par défaut
"""

import os
import sys
from sqlalchemy import create_engine
from app.core.database import Base, DATABASE_URL
from app.models.user import User, UserRole
import bcrypt

def init_database():
    """Initialise la base de données"""
    print("🚀 Initialisation de la base de données...")
    
    # Créer le moteur
    engine = create_engine(DATABASE_URL)
    
    # Créer toutes les tables
    Base.metadata.create_all(bind=engine)
    print("✅ Tables créées avec succès")
    
    # Créer l'utilisateur par défaut
    from sqlalchemy.orm import sessionmaker
    SessionLocal = sessionmaker(bind=engine)
    db = SessionLocal()
    
    try:
        # Vérifier si l'utilisateur existe déjà
        existing_user = db.query(User).filter(User.email == "bbwende@virunga.org").first()
        if existing_user:
            print("ℹ️ L'utilisateur bbwende@virunga.org existe déjà")
        else:
            # Créer l'utilisateur par défaut
            password = "admin123"
            hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            
            owner = User(
                email="bbwende@virunga.org",
                prenom="Bienvenu",
                nom="Bwende",
                hashed_password=hashed_password,
                role=UserRole.OWNER
            )
            
            db.add(owner)
            db.commit()
            print("✅ Utilisateur par défaut créé")
            print(f"   Email: {owner.email}")
            print(f"   Mot de passe: {password}")
            print(f"   Rôle: {owner.role}")
    
    except Exception as e:
        print(f"❌ Erreur lors de la création de l'utilisateur: {e}")
        db.rollback()
    finally:
        db.close()
    
    print("🎉 Initialisation terminée !")

if __name__ == "__main__":
    init_database()
