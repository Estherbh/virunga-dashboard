from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User
import bcrypt

router = APIRouter()

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    access_token: str
    token_type: str
    user: dict = {}
    message: str = ""

@router.post("/login", response_model=LoginResponse)
async def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    """Login endpoint"""
    user = db.query(User).filter(User.email == credentials.email).first()
    
    if not user:
        return {
            "success": False,
            "access_token": "",
            "token_type": "",
            "user": {},
            "message": "Utilisateur non trouvé"
        }
    
    try:
        # Vérification du mot de passe avec bcrypt
        # Gérer le cas où le hash est stocké en string ou bytes
        hashed = user.hashed_password
        if isinstance(hashed, str):
            hashed = hashed.encode('utf-8')
            
        password_match = bcrypt.checkpw(
            credentials.password.encode('utf-8'),
            hashed
        )
        
        if not password_match:
            return {
                "success": False,
                "access_token": "",
                "token_type": "",
                "user": {},
                "message": "Mot de passe incorrect"
            }
            
        return {
            "success": True,
            "access_token": "demo_token_12345",
            "token_type": "bearer",
            "user": {
                "email": user.email,
                "nom": user.nom,
                "prenom": user.prenom,
                "role": user.role.value if hasattr(user.role, 'value') else user.role
            },
            "message": "Connexion réussie"
        }
    except Exception as e:
        print(f"Error login: {e}")
        return {
            "success": False,
            "access_token": "",
            "token_type": "",
            "user": {},
            "message": "Erreur serveur lors de l'authentification"
        }

@router.get("/me")
async def get_current_user():
    """Get current user info"""
    return {
        "email": "demo@virunga.org",
        "nom": "Demo",
        "prenom": "User",
        "role": "owner"
    }
