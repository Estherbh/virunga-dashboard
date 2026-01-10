"""
Routes d'authentification
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict

@router.post("/login", response_model=LoginResponse)
async def login(credentials: LoginRequest):
    """Login endpoint"""
    # Pour le moment, accepter n'importe quel login
    return {
        "access_token": "demo_token_12345",
        "token_type": "bearer",
        "user": {
            "email": credentials.email,
            "nom": "Demo",
            "prenom": "User",
            "role": "owner"
        }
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
