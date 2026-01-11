import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal, engine, Base
from app.models.user import User, UserRole
import bcrypt

print("Creating database tables...")
Base.metadata.create_all(bind=engine)

# Generate proper bcrypt hash
password = "admin123"
salt = bcrypt.gensalt()
hashed = bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

print(f"Generated hash: {hashed[:20]}...")

db = SessionLocal()
try:
    # Delete existing owner
    existing = db.query(User).filter(User.role == UserRole.OWNER).first()
    if existing:
        print(f"Deleting existing owner: {existing.email}")
        db.delete(existing)
        db.commit()
    
    # Delete existing user with same email
    existing_email = db.query(User).filter(User.email == "bbwende@virunga.org").first()
    if existing_email:
        print(f"Deleting existing user: {existing_email.email}")
        db.delete(existing_email)
        db.commit()
    
    # Create new owner
    owner = User(
        email="bbwende@virunga.org",
        prenom="Bienvenu",
        nom="Bwende",
        hashed_password=hashed,
        role=UserRole.OWNER
    )
    
    db.add(owner)
    db.commit()
    db.refresh(owner)
    
    print("\n" + "="*50)
    print("SUCCESS!")
    print("="*50)
    print(f"Email: {owner.email}")
    print(f"Password: {password}")
    print(f"Role: {owner.role.value}")
    print("\nLogin at: http://localhost:3000/login")
    print("="*50 + "\n")
    
except Exception as e:
    print(f"\nERROR: {e}")
    import traceback
    traceback.print_exc()
    db.rollback()
finally:
    db.close()
