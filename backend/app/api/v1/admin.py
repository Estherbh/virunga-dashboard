"""
Endpoint temporaire pour créer le compte Owner
===============================================

À utiliser UNIQUEMENT pour l'initialisation de la base de données en production.
Après création, supprimer ou commenter ce fichier.
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User, UserRole
from passlib.context import CryptContext

router = APIRouter()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


@router.post("/admin/init-owner")
async def init_owner(db: Session = Depends(get_db)):
    """
    Créer le compte Owner initial
    
    CREDENTIALS:
    - Email: bbwende@virunga.org
    - Mot de passe: virunga2025
    - Nom: Bienvenu Bwende
    """
    
    email = "bbwende@virunga.org"
    prenom = "Bienvenu"
    nom = "Bwende"
    password = "virunga2025"
    
    try:
        # Créer les tables si elles n'existent pas
        from app.core.database import Base, engine
        Base.metadata.create_all(bind=engine)
        
        # Vérifier si un Owner existe déjà
        existing_owner = db.query(User).filter(User.role == UserRole.OWNER).first()
        if existing_owner:
            return {
                "success": False,
                "message": "Un compte Owner existe déjà",
                "existing_email": existing_owner.email
            }
        
        # Vérifier si l'email existe
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            return {
                "success": False,
                "message": f"Un utilisateur avec l'email {email} existe déjà"
            }
        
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
        
        return {
            "success": True,
            "message": "Compte Owner créé avec succès",
            "user": {
                "email": owner.email,
                "prenom": owner.prenom,
                "nom": owner.nom,
                "role": owner.role.value
            },
            "credentials": {
                "email": email,
                "password": password
            }
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")
