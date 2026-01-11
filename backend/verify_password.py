import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal
from app.models.user import User, UserRole
import bcrypt

db = SessionLocal()

# Get the user
user = db.query(User).filter(User.email == "bbwende@virunga.org").first()

if user:
    print(f"User found: {user.email}")
    print(f"Role: {user.role.value}")
    print(f"Stored hash: {user.hashed_password[:50]}...")
    
    # Test password verification
    test_password = "admin123"
    print(f"\nTesting password: {test_password}")
    
    try:
        result = bcrypt.checkpw(
            test_password.encode('utf-8'),
            user.hashed_password.encode('utf-8')
        )
        print(f"Password verification result: {result}")
        
        if not result:
            print("\nPassword does NOT match! Recreating user with correct hash...")
            
            # Delete and recreate
            db.delete(user)
            db.commit()
            
            # Create new hash
            salt = bcrypt.gensalt()
            new_hash = bcrypt.hashpw(test_password.encode('utf-8'), salt).decode('utf-8')
            
            new_user = User(
                email="bbwende@virunga.org",
                prenom="Bienvenu",
                nom="Bwende",
                hashed_password=new_hash,
                role=UserRole.OWNER
            )
            
            db.add(new_user)
            db.commit()
            
            print(f"New user created with hash: {new_hash[:50]}...")
            
            # Verify again
            verify = bcrypt.checkpw(
                test_password.encode('utf-8'),
                new_hash.encode('utf-8')
            )
            print(f"Verification of new hash: {verify}")
            print("\nSUCCESS! User recreated. Try logging in again.")
        else:
            print("\nPassword matches! Login should work.")
    except Exception as e:
        print(f"Error during verification: {e}")
        import traceback
        traceback.print_exc()
else:
    print("User not found!")

db.close()
