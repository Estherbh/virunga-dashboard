#!/usr/bin/env python3
"""
Script de synchronisation des données Google Drive vers PostgreSQL
==================================================================
"""
import os
import sys
import json
from pathlib import Path
import pandas as pd
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from google.oauth2 import service_account
from googleapiclient.discovery import build

# Ajouter le répertoire parent au path pour les imports
sys.path.append(str(Path(__file__).parent))

from app.core.config import settings
from app.models.user import User
from app.models.newsletter import NewsletterCampaign, NewsletterSubscriber
from app.core.database import Base

# Configuration Google Sheets
SCOPES = ['https://www.googleapis.com/auth/spreadsheets.readonly']
SPREADSHEET_ID = os.getenv('SPREADSHEET_ID', "1B7v3QJQ4J8K9L2M5N8P4Q7R9T2V5X8Y3Z6A9B2C5D8")  # ID de la spreadsheet Virunga

def get_google_credentials():
    """Récupère les credentials Google depuis le fichier ou les variables d'environnement"""
    creds_path = os.getenv('GOOGLE_CREDENTIALS_PATH', '/app/credentials/google-credentials.json')

    if os.path.exists(creds_path):
        return service_account.Credentials.from_service_account_file(creds_path, scopes=SCOPES)
    else:
        # Essayer depuis les variables d'environnement
        creds_json = os.getenv('GOOGLE_CREDENTIALS_JSON')
        if creds_json:
            creds_dict = json.loads(creds_json)
            return service_account.Credentials.from_service_account_info(creds_dict, scopes=SCOPES)

    raise FileNotFoundError("Credentials Google non trouvés")

def get_sheet_data(service, spreadsheet_id, range_name):
    """Récupère les données d'une feuille Google Sheets"""
    try:
        result = service.spreadsheets().values().get(
            spreadsheetId=spreadsheet_id,
            range=range_name
        ).execute()
        return result.get('values', [])
    except Exception as e:
        print(f"Erreur lors de la récupération des données {range_name}: {e}")
        return []

def clean_dataframe(df, columns_mapping=None):
    """Nettoie et prépare le DataFrame"""
    if columns_mapping:
        df = df.rename(columns=columns_mapping)

    # Supprimer les lignes vides
    df = df.dropna(how='all')

    # Réinitialiser l'index
    df = df.reset_index(drop=True)

    return df

def sync_activities(engine):
    """Synchronise les données d'activités"""
    print("🔄 Synchronisation des activités...")

    try:
        creds = get_google_credentials()
        service = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service, SPREADSHEET_ID, 'Activités!A:Z')

        if not data:
            print("⚠️ Aucune donnée d'activités trouvée")
            return

        # Convertir en DataFrame
        df = pd.DataFrame(data[1:], columns=data[0])  # Première ligne = headers
        df = clean_dataframe(df)

        # Mapping des colonnes
        columns_mapping = {
            'Date': 'date',
            'Mois': 'mois',
            "Type d'activité": 'type_activite',
            'Secteur': 'secteur',
            'Organisateur': 'organisateur',
            'Nombre hommes': 'nombre_hommes',
            'Nombre femmes': 'nombre_femmes',
            'Nombre enfants': 'nombre_enfants',
            'Lieu précis': 'lieu_precis',
            'Observations': 'observations'
        }
        df = df.rename(columns=columns_mapping)

        # Nettoyer les données numériques
        numeric_cols = ['nombre_hommes', 'nombre_femmes', 'nombre_enfants']
        for col in numeric_cols:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0).astype(int)

        # Insérer en base
        with engine.connect() as conn:
            # Supprimer les anciennes données
            conn.execute(text("DELETE FROM activities"))
            conn.commit()

            # Insérer les nouvelles données
            df.to_sql('activities', conn, if_exists='append', index=False)
            conn.commit()

        print(f"✅ {len(df)} activités synchronisées")

    except Exception as e:
        print(f"❌ Erreur synchronisation activités: {e}")

def sync_visits(engine):
    """Synchronise les données de visites"""
    print("🔄 Synchronisation des visites...")

    try:
        creds = get_google_credentials()
        service = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service, SPREADSHEET_ID, 'Visites!A:Z')

        if not data:
            print("⚠️ Aucune donnée de visites trouvée")
            return

        # Convertir en DataFrame
        df = pd.DataFrame(data[1:], columns=data[0])
        df = clean_dataframe(df)

        # Mapping des colonnes
        columns_mapping = {
            'Date': 'date',
            'Mois': 'mois',
            'Type': 'type',
            'Groupe': 'groupe',
            'Nombre': 'nombre',
            'Durée': 'duree',
            'Secteur': 'secteur',
            'Organisation': 'organisation',
            'Guide': 'guide',
            'Observations': 'observations'
        }
        df = df.rename(columns=columns_mapping)

        # Nettoyer les données numériques
        if 'nombre' in df.columns:
            df['nombre'] = pd.to_numeric(df['nombre'], errors='coerce').fillna(0).astype(int)

        # Insérer en base
        with engine.connect() as conn:
            # Supprimer les anciennes données
            conn.execute(text("DELETE FROM visits"))
            conn.commit()

            # Insérer les nouvelles données
            df.to_sql('visits', conn, if_exists='append', index=False)
            conn.commit()

        print(f"✅ {len(df)} visites synchronisées")

    except Exception as e:
        print(f"❌ Erreur synchronisation visites: {e}")

def sync_press(engine):
    """Synchronise les données de presse"""
    print("🔄 Synchronisation de la presse...")

    try:
        creds = get_google_credentials()
        service = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service, SPREADSHEET_ID, 'Presse!A:Z')

        if not data:
            print("⚠️ Aucune donnée de presse trouvée")
            return

        # Convertir en DataFrame
        df = pd.DataFrame(data[1:], columns=data[0])
        df = clean_dataframe(df)

        # Mapping des colonnes
        columns_mapping = {
            'Date': 'date',
            'Sujet': 'sujet',
            'Media': 'media',
            'Zone': 'zone',
            'Thematique': 'thematique',
            'Ton': 'ton',
            'Lien': 'lien',
            'Auteur': 'auteur',
            'Impact': 'impact'
        }
        df = df.rename(columns=columns_mapping)

        # Insérer en base
        with engine.connect() as conn:
            # Supprimer les anciennes données
            conn.execute(text("DELETE FROM press"))
            conn.commit()

            # Insérer les nouvelles données
            df.to_sql('press', conn, if_exists='append', index=False)
            conn.commit()

        print(f"✅ {len(df)} articles presse synchronisés")

    except Exception as e:
        print(f"❌ Erreur synchronisation presse: {e}")

def sync_terrain(engine):
    """Synchronise les données de terrain"""
    print("🔄 Synchronisation des terrains...")

    try:
        creds = get_google_credentials()
        service = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service, SPREADSHEET_ID, 'Terrains!A:Z')

        if not data:
            print("⚠️ Aucune donnée de terrains trouvée")
            return

        # Convertir en DataFrame
        df = pd.DataFrame(data[1:], columns=data[0])
        df = clean_dataframe(df)

        # Mapping des colonnes
        columns_mapping = {
            'N°': 'numero',
            'Nom': 'nom',
            'Entité': 'entite',
            'Usage': 'usage',
            'Superficie': 'superficie',
            'Statut': 'statut',
            'Échéance': 'echeance',
            'Date d\'émission': 'date_emission',
            'Document manquant': 'document_manquant',
            'Précision': 'precision',
            'Altitude': 'altitude',
            'Durée': 'duree'
        }
        df = df.rename(columns=columns_mapping)

        # Insérer en base
        with engine.connect() as conn:
            # Supprimer les anciennes données
            conn.execute(text("DELETE FROM terrains"))
            conn.commit()

            # Insérer les nouvelles données
            df.to_sql('terrains', conn, if_exists='append', index=False)
            conn.commit()

        print(f"✅ {len(df)} terrains synchronisés")

    except Exception as e:
        print(f"❌ Erreur synchronisation terrains: {e}")

def sync_limits(engine):
    """Synchronise les données de limites GPS"""
    print("🔄 Synchronisation des limites GPS...")

    try:
        creds = get_google_credentials()
        service = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service, SPREADSHEET_ID, 'Limites!A:Z')

        if not data:
            print("⚠️ Aucune donnée de limites trouvée")
            return

        # Convertir en DataFrame
        df = pd.DataFrame(data[1:], columns=data[0])
        df = clean_dataframe(df)

        # Mapping des colonnes
        columns_mapping = {
            'Wpt_Id': 'wpt_id',
            'Site': 'site',
            'Secteur': 'secteur',
            'Catégorie': 'categorie',
            'Latitude': 'latitude',
            'Longitude': 'longitude',
            'Date': 'date',
            'Précision': 'precision',
            'Altitude': 'altitude'
        }
        df = df.rename(columns=columns_mapping)

        # Nettoyer les données numériques
        if 'latitude' in df.columns:
            df['latitude'] = pd.to_numeric(df['latitude'], errors='coerce')
        if 'longitude' in df.columns:
            df['longitude'] = pd.to_numeric(df['longitude'], errors='coerce')

        # Insérer en base
        with engine.connect() as conn:
            # Supprimer les anciennes données
            conn.execute(text("DELETE FROM limits"))
            conn.commit()

            # Insérer les nouvelles données
            df.to_sql('limits', conn, if_exists='append', index=False)
            conn.commit()

        print(f"✅ {len(df)} limites GPS synchronisées")

    except Exception as e:
        print(f"❌ Erreur synchronisation limites: {e}")

def sync_newsletter_campaigns(engine):
    """Synchronise les campagnes newsletter"""
    print("🔄 Synchronisation des newsletters...")

    try:
        creds = get_google_credentials()
        service = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service, SPREADSHEET_ID, 'Newsletters!A:Z')

        if not data:
            print("⚠️ Aucune donnée de newsletters trouvée")
            return

        # Convertir en DataFrame
        df = pd.DataFrame(data[1:], columns=data[0])
        df = clean_dataframe(df)

        # Mapping des colonnes
        columns_mapping = {
            'Date envoi': 'sent_at',
            'Mois': 'mois',
            'Titre': 'titre',
            'Thème': 'theme',
            'Secteur': 'secteur',
            'Destinataires': 'total_recipients',
            'Ouvertures': 'opens',
            'Taux ouverture': 'open_rate',
            'Clics': 'clicks',
            'Taux clic': 'click_rate'
        }
        df = df.rename(columns=columns_mapping)

        # Nettoyer les taux (enlever le % et convertir)
        rate_cols = ['open_rate', 'click_rate']
        for col in rate_cols:
            if col in df.columns:
                df[col] = df[col].astype(str).str.replace('%', '').astype(float)

        # Insérer en base
        with engine.connect() as conn:
            # Supprimer les anciennes données
            conn.execute(text("DELETE FROM newsletter_campaigns"))
            conn.commit()

            # Insérer les nouvelles données
            df.to_sql('newsletter_campaigns', conn, if_exists='append', index=False)
            conn.commit()

        print(f"✅ {len(df)} campagnes newsletter synchronisées")

    except Exception as e:
        print(f"❌ Erreur synchronisation newsletters: {e}")

def create_tables_if_not_exist(engine):
    """Crée les tables si elles n'existent pas"""
    print("🔨 Création des tables si nécessaire...")

    # Créer les tables avec SQL direct
    create_tables_sql = """
    CREATE TABLE IF NOT EXISTS activities (
        id SERIAL PRIMARY KEY,
        date VARCHAR(255),
        mois VARCHAR(255),
        type_activite VARCHAR(255),
        secteur VARCHAR(255),
        organisateur VARCHAR(255),
        nombre_hommes INTEGER DEFAULT 0,
        nombre_femmes INTEGER DEFAULT 0,
        nombre_enfants INTEGER DEFAULT 0,
        lieu_precis VARCHAR(255),
        observations TEXT
    );

    CREATE TABLE IF NOT EXISTS visits (
        id SERIAL PRIMARY KEY,
        date VARCHAR(255),
        mois VARCHAR(255),
        type VARCHAR(255),
        groupe VARCHAR(255),
        nombre INTEGER DEFAULT 0,
        duree VARCHAR(255),
        secteur VARCHAR(255),
        organisation VARCHAR(255),
        guide VARCHAR(255),
        observations TEXT
    );

    CREATE TABLE IF NOT EXISTS press (
        id SERIAL PRIMARY KEY,
        date VARCHAR(255),
        sujet TEXT,
        media VARCHAR(255),
        zone VARCHAR(255),
        thematique VARCHAR(255),
        ton VARCHAR(255),
        lien VARCHAR(500),
        auteur VARCHAR(255),
        impact TEXT
    );

    CREATE TABLE IF NOT EXISTS terrains (
        id SERIAL PRIMARY KEY,
        numero VARCHAR(255),
        nom VARCHAR(255),
        entite VARCHAR(255),
        usage VARCHAR(255),
        superficie VARCHAR(255),
        statut VARCHAR(255),
        echeance VARCHAR(255),
        date_emission VARCHAR(255),
        document_manquant TEXT,
        precision VARCHAR(255),
        altitude VARCHAR(255),
        duree VARCHAR(255)
    );

    CREATE TABLE IF NOT EXISTS limits (
        id SERIAL PRIMARY KEY,
        wpt_id VARCHAR(255),
        site VARCHAR(255),
        secteur VARCHAR(255),
        categorie VARCHAR(255),
        latitude DECIMAL(10,6),
        longitude DECIMAL(10,6),
        date VARCHAR(255),
        precision VARCHAR(255),
        altitude VARCHAR(255)
    );

    CREATE TABLE IF NOT EXISTS newsletter_campaigns (
        id SERIAL PRIMARY KEY,
        sent_at VARCHAR(255),
        mois VARCHAR(255),
        titre VARCHAR(255),
        theme VARCHAR(255),
        secteur VARCHAR(255),
        total_recipients INTEGER DEFAULT 0,
        opens INTEGER DEFAULT 0,
        open_rate DECIMAL(5,2) DEFAULT 0,
        clicks INTEGER DEFAULT 0,
        click_rate DECIMAL(5,2) DEFAULT 0
    );
    """

    try:
        with engine.connect() as conn:
            # Exécuter chaque instruction CREATE TABLE séparément
            for statement in create_tables_sql.strip().split(';'):
                if statement.strip():
                    conn.execute(text(statement.strip()))
            conn.commit()
        print("✅ Tables créées/vérifiées")
    except Exception as e:
        print(f"❌ Erreur création tables: {e}")

def main():
    """Fonction principale"""
    print("🚀 Démarrage de la synchronisation Google Drive -> PostgreSQL")

    # Configuration de la base de données
    database_url = os.getenv('DATABASE_URL', settings.DATABASE_URL)
    if not database_url:
        print("❌ DATABASE_URL non configurée")
        return

    print(f"📊 Connexion à la base de données: {database_url.split('@')[0]}@...")

    # Créer le moteur SQLAlchemy
    engine = create_engine(database_url, echo=False)

    try:
        # Créer les tables si nécessaire
        create_tables_if_not_exist(engine)

        # Synchroniser toutes les données
        sync_activities(engine)
        sync_visits(engine)
        sync_press(engine)
        sync_terrain(engine)
        sync_limits(engine)
        sync_newsletter_campaigns(engine)

        print("🎉 Synchronisation terminée avec succès!")

    except Exception as e:
        print(f"❌ Erreur générale: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()