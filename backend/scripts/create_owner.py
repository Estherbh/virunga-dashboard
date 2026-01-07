#!/usr/bin/env python3
"""
Script pour créer le premier utilisateur Owner
==============================================

Usage:
    python scripts/create_owner.py

Ce script doit être exécuté après le déploiement pour créer
le compte administrateur principal.
"""
import os
import sys
from getpass import getpass

# Ajouter le chemin du projet au PYTHONPATH
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from passlib.context import CryptContext

# Import après avoir ajouté le path
try:
    from app.core.database import SessionLocal, engine, Base
    from app.models.user import User, UserRole
except ImportError as e:
    print(f"❌ Erreur d'import: {e}")
    print("Assurez-vous d'être dans le bon répertoire et que les dépendances sont installées.")
    sys.exit(1)

# Configuration du hash de mot de passe
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def create_owner():
    """Créer le premier utilisateur Owner"""
    
    print()
    print("=" * 60)
    print("    CRÉATION DU COMPTE OWNER - VIRUNGA DASHBOARD")
    print("=" * 60)
    print()
    
    # Créer les tables si elles n'existent pas
    print("📋 Création des tables de base de données...")
    try:
        Base.metadata.create_all(bind=engine)
        print("✅ Tables créées avec succès")
    except Exception as e:
        print(f"⚠️ Note: {e}")
        print("Les tables existent peut-être déjà.")
    print()
    
    # Demander les informations
    print("Entrez les informations du compte Owner:")
    print()
    
    email = input("📧 Email: ").strip()
    if not email or "@" not in email:
        print("❌ Email invalide")
        return False
    
    prenom = input("👤 Prénom: ").strip()
    if not prenom:
        print("❌ Prénom requis")
        return False
    
    nom = input("👤 Nom: ").strip()
    if not nom:
        print("❌ Nom requis")
        return False
    
    print()
    print("⚠️  Le mot de passe doit contenir au moins 8 caractères")
    password = getpass("🔑 Mot de passe: ")
    if len(password) < 8:
        print("❌ Mot de passe trop court (minimum 8 caractères)")
        return False
    
    password_confirm = getpass("🔑 Confirmer le mot de passe: ")
    if password != password_confirm:
        print("❌ Les mots de passe ne correspondent pas")
        return False
    
    # Créer l'utilisateur
    db: Session = SessionLocal()
    try:
        # Vérifier si un Owner existe déjà
        existing_owner = db.query(User).filter(User.role == UserRole.OWNER).first()
        if existing_owner:
            print()
            print("⚠️  Un compte Owner existe déjà!")
            print(f"   Email: {existing_owner.email}")
            print(f"   Nom: {existing_owner.prenom} {existing_owner.nom}")
            print()
            response = input("Voulez-vous le remplacer? (oui/non): ").strip().lower()
            if response not in ['oui', 'o', 'yes', 'y']:
                print("Opération annulée")
                return False
            db.delete(existing_owner)
        
        # Vérifier si l'email existe déjà
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            print(f"❌ Un utilisateur avec l'email {email} existe déjà")
            return False
        
        # Hasher le mot de passe
        hashed_password = pwd_context.hash(password)
        
        # Créer l'utilisateur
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
        
        print()
        print("=" * 60)
        print("✅ COMPTE OWNER CRÉÉ AVEC SUCCÈS!")
        print("=" * 60)
        print()
        print(f"📧 Email: {owner.email}")
        print(f"👤 Nom: {owner.prenom} {owner.nom}")
        print(f"🔑 Rôle: {owner.role.value.upper()}")
        print()
        print("🔐 Vous pouvez maintenant vous connecter sur:")
        print("   • Local: http://localhost:3000/login")
        print("   • Production: https://votre-domaine.com/login")
        print()
        print("=" * 60)
        return True
        
    except Exception as e:
        db.rollback()
        print(f"❌ Erreur: {e}")
        return False
    finally:
        db.close()


if __name__ == "__main__":
    try:
        success = create_owner()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\nOpération annulée par l'utilisateur")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Erreur inattendue: {e}")
        sys.exit(1)
