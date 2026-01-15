"""
Virunga Dashboard API - Backend Principal
==========================================
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from datetime import datetime
import logging
import os

# Configuration du logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gestion du cycle de vie de l'application"""
    logger.info("🚀 Démarrage de Virunga Dashboard API...")
    yield
    logger.info("🛑 Arrêt de Virunga Dashboard API...")


# Création de l'application
app = FastAPI(
    title="Virunga Dashboard API",
    description="API pour le monitoring du Parc National des Virunga",
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configuration CORS
# Accepte tous les domaines Vercel automatiquement
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=os.getenv("CORS_ALLOW_ORIGIN_REGEX", r"https://.*\.vercel\.app"),  # Tous les déploiements Vercel
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# ROUTES PRINCIPALES
# ==========================================

@app.get("/")
async def root():
    """Route racine - Information sur l'API"""
    return {
        "name": "Virunga Dashboard API",
        "version": "2.0.0",
        "status": "operational",
        "documentation": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint pour Docker et monitoring"""
    return {
        "status": "healthy",
        "service": "virunga-backend"
    }


@app.get("/api/v1/status")
async def api_status():
    """Status de l'API"""
    return {
        "api": "v1",
        "status": "active",
        "services": {
            "database": "connected",
            "cache": "connected",
            "google_sheets": "available"
        }
    }


@app.post("/api/v1/sync-from-drive")
async def sync_from_drive():
    """Synchroniser directement depuis Google Drive"""
    try:
        import subprocess
        import sys
        
        result = subprocess.run([sys.executable, "sync_from_drive.py"], 
                              capture_output=True, text=True, cwd="/app")
        
        if result.returncode == 0:
            return {"status": "success", "message": "Synchronisation Drive réussie", "output": result.stdout}
        else:
            return {"status": "error", "message": "Erreur synchronisation Drive", "output": result.stderr}
            
    except Exception as e:
        return {"status": "error", "message": f"Erreur: {str(e)}"}

@app.post("/api/v1/start-auto-sync")
async def start_auto_sync():
    """Démarrer la synchronisation automatique toutes les 5 minutes"""
    try:
        import subprocess
        import sys
        
        # Exécuter le script de synchronisation automatique en arrière-plan
        subprocess.Popen([sys.executable, "auto_sync_drive.py"], cwd="/app")
        
        return {"status": "success", "message": "Synchronisation automatique démarrée"}
            
    except Exception as e:
        return {"status": "error", "message": f"Erreur: {str(e)}"}

@app.post("/api/v1/upload-real-data")
async def upload_real_data():
    """Upload les vraies données du client"""
    try:
        import subprocess
        import sys
        
        # Exécuter le script d'upload
        result = subprocess.run([sys.executable, "upload_real_data.py"], 
                              capture_output=True, text=True, cwd="/app")
        
        if result.returncode == 0:
            return {"status": "success", "message": "Vraies données uploadées", "output": result.stdout}
        else:
            return {"status": "error", "message": "Erreur upload", "output": result.stderr}
            
    except Exception as e:
        return {"status": "error", "message": f"Erreur: {str(e)}"}

@app.post("/api/v1/sync-fix")
async def sync_fix():
    """Synchronisation corrigée pour éviter les erreurs de colonnes"""
    try:
        import subprocess
        import sys
        
        # Exécuter le script de synchronisation corrigé
        result = subprocess.run([sys.executable, "sync_fix.py"], 
                              capture_output=True, text=True, cwd="/app")
        
        if result.returncode == 0:
            return {"status": "success", "message": "Synchronisation réussie", "output": result.stdout}
        else:
            return {"status": "error", "message": "Erreur de synchronisation", "output": result.stderr}
            
    except Exception as e:
        return {"status": "error", "message": f"Erreur: {str(e)}"}

@app.get("/api/v1/reset-db")
async def reset_database():
    """Réinitialise complètement la base de données"""
    try:
        from app.core.database import Base, engine
        from app.models.user import User
        from sqlalchemy.orm import SessionLocal
        
        # Supprimer toutes les tables
        Base.metadata.drop_all(bind=engine)
        
        # Recréer toutes les tables
        Base.metadata.create_all(bind=engine)
        
        # Créer l'utilisateur par défaut
        db = SessionLocal()
        try:
            default_user = User(
                email="bbwende@virunga.org",
                nom="Bwende",
                prenom="Bienvenu",
                role="owner",
                is_active=True
            )
            default_user.set_password("admin123")
            db.add(default_user)
            db.commit()
        finally:
            db.close()
        
        return {"status": "success", "message": "Base de données réinitialisée avec succès"}
    except Exception as e:
        return {"status": "error", "message": f"Erreur lors de la réinitialisation: {str(e)}"}

@app.get("/api/v1/init-db")
async def init_database():
    """Initialise la base de données (à utiliser une seule fois)"""
    try:
        from app.core.database import init_db
        init_db()
        
        # Créer l'utilisateur par défaut
        from sqlalchemy.orm import sessionmaker
        from app.core.database import engine
        from app.models.user import User, UserRole
        import bcrypt
        
        SessionLocal = sessionmaker(bind=engine)
        db = SessionLocal()
        
        try:
            existing_user = db.query(User).filter(User.email == "bbwende@virunga.org").first()
            if not existing_user:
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
                
                return {
                    "status": "success",
                    "message": "Base de données initialisée avec succès",
                    "user_created": {
                        "email": owner.email,
                        "password": password,
                        "role": owner.role.value
                    }
                }
            else:
                return {
                    "status": "already_initialized",
                    "message": "Base de données déjà initialisée"
                }
        finally:
            db.close()
            
    except Exception as e:
        logger.error(f"Erreur lors de l'initialisation: {e}")
        return {
            "status": "error",
            "message": f"Erreur lors de l'initialisation: {str(e)}"
        }


@app.get("/api/v1/status")
async def get_status():
    """Point de terminaison de statut"""
    return {
        "status": "healthy",
        "service": "virunga-backend",
        "version": "2.0.0",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/api/v1/sync-google-data")
async def sync_google_data():
    """Synchronise les données depuis Google Drive vers PostgreSQL"""
    import subprocess
    import sys
    from pathlib import Path

    try:
        # Chemin vers le script de synchronisation
        script_path = Path(__file__).parent.parent / "sync_google_data.py"
        # Dans le conteneur Docker, le script est à la racine
        if not script_path.exists():
            script_path = Path("/app/sync_google_data.py")

        # Exécuter le script
        result = subprocess.run(
            [sys.executable, str(script_path)],
            capture_output=True,
            text=True,
            cwd=Path(__file__).parent
        )

        if result.returncode == 0:
            return {
                "status": "success",
                "message": "Synchronisation terminée",
                "output": result.stdout
            }
        else:
            return {
                "status": "error",
                "message": "Erreur de synchronisation",
                "output": result.stdout,
                "error": result.stderr
            }

    except Exception as e:
        return {
            "status": "error",
            "message": f"Erreur lors de l'exécution: {str(e)}"
        }


# ==========================================
# IMPORT DES ROUTES
# ==========================================
from app.api.v1 import auth, newsletter, data, ora, reports, notifications, search, scheduled_reports, admin

app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(newsletter.router, prefix="/api/v1/newsletter", tags=["Newsletter"])
app.include_router(data.router, prefix="/api/v1/data", tags=["Data"])
app.include_router(ora.router, prefix="/api/v1/ora", tags=["Ora AI"])
app.include_router(reports.router, prefix="/api/v1/reports", tags=["Reports"])
app.include_router(notifications.router, prefix="/api/v1/notifications", tags=["Notifications"])
app.include_router(search.router, prefix="/api/v1/search", tags=["Search"])
app.include_router(scheduled_reports.router, prefix="/api/v1/scheduled-reports", tags=["Scheduled Reports"])
app.include_router(admin.router, prefix="/api/v1", tags=["Admin"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
