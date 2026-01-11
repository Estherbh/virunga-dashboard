"""
Script d'initialisation de la base de données
==============================================
Crée toutes les tables nécessaires
"""
import sys
import os

# Ajouter le répertoire parent au path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.core.database import init_db, engine
from app.models.user import User
from app.models.newsletter import NewsletterSubscriber
from app.models.newsletter_campaign import NewsletterCampaign, NewsletterClick, NewsletterOpen
from sqlalchemy import inspect

def check_tables():
    """Vérifie quelles tables existent déjà"""
    inspector = inspect(engine)
    existing_tables = inspector.get_table_names()
    return existing_tables

def main():
    """Initialise la base de données"""
    print("🗄️  Initialisation de la base de données PostgreSQL...")
    print("=" * 60)

    # Vérifier les tables existantes
    existing_tables = check_tables()
    print(f"\n📋 Tables existantes: {len(existing_tables)}")
    for table in existing_tables:
        print(f"   ✓ {table}")

    # Créer toutes les tables
    print("\n🔨 Création des nouvelles tables...")
    init_db()

    # Vérifier à nouveau
    new_tables = check_tables()
    created_tables = set(new_tables) - set(existing_tables)

    if created_tables:
        print(f"\n✅ {len(created_tables)} nouvelles tables créées:")
        for table in created_tables:
            print(f"   ✓ {table}")
    else:
        print("\n✅ Toutes les tables existent déjà!")

    print("\n" + "=" * 60)
    print("✨ Base de données initialisée avec succès!\n")
    print("Tables disponibles:")
    for table in sorted(new_tables):
        print(f"   • {table}")

    print("\n📝 Prochaines étapes:")
    print("   1. Créer un compte owner: python scripts/create_owner.py")
    print("   2. Démarrer le backend: uvicorn app.main:app --reload")
    print()

if __name__ == "__main__":
    main()
