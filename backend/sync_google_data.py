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
from app.models import User, NewsletterCampaign, NewsletterSubscriber

from app.core.database import Base

# Configuration Google
SCOPES = [
    'https://www.googleapis.com/auth/spreadsheets.readonly',
    'https://www.googleapis.com/auth/drive.readonly'
]
SPREADSHEET_ID = os.getenv('SPREADSHEET_ID')  # Optionnel si FOLDER_ID est utilisé
FOLDER_ID = os.getenv('GOOGLE_DRIVE_FOLDER_ID', '1o85gb_WC_CliYT9m5hlUxL9mKoMHQkxw')  # Dossier Virunga par défaut

def get_google_credentials():
    """Récupère les credentials Google depuis le fichier ou les variables d'environnement"""
    # Dans Cloud Run, GOOGLE_CREDENTIALS_PATH peut contenir soit un chemin, soit le JSON directement
    creds_path_or_json = os.getenv('GOOGLE_CREDENTIALS_PATH')
    
    # Si GOOGLE_CREDENTIALS_PATH existe, vérifier si c'est un JSON ou un chemin
    if creds_path_or_json:
        # Si ça commence par {, c'est probablement du JSON
        if creds_path_or_json.strip().startswith('{'):
            try:
                creds_dict = json.loads(creds_path_or_json)
                print("✅ Credentials chargés depuis GOOGLE_CREDENTIALS_PATH (JSON)")
                return service_account.Credentials.from_service_account_info(creds_dict, scopes=SCOPES)
            except json.JSONDecodeError:
                # Ce n'est pas du JSON, c'est peut-être un chemin
                pass
        # Sinon, c'est probablement un chemin de fichier
        elif os.path.exists(creds_path_or_json):
            try:
                print(f"✅ Credentials chargés depuis le fichier: {creds_path_or_json}")
                return service_account.Credentials.from_service_account_file(str(creds_path_or_json), scopes=SCOPES)
            except Exception as e:
                print(f"❌ Erreur lecture fichier {creds_path_or_json}: {e}")
    
    # Essayer depuis GOOGLE_CREDENTIALS_JSON
    creds_json = os.getenv('GOOGLE_CREDENTIALS_JSON')
    if creds_json:
        try:
            creds_dict = json.loads(creds_json)
            print("✅ Credentials chargés depuis GOOGLE_CREDENTIALS_JSON")
            return service_account.Credentials.from_service_account_info(creds_dict, scopes=SCOPES)
        except Exception as e:
            print(f"Erreur parsing GOOGLE_CREDENTIALS_JSON: {e}")
    
    # Essayer les chemins par défaut
    possible_paths = [
        '/secrets/google-credentials/google-credentials.json',  # Secret monté Cloud Run
        '/app/credentials/google-credentials.json',  # Local dans le conteneur
        str(Path(__file__).parent.parent / 'credentials' / 'google-credentials.json'),  # Local développement
    ]
    
    for path in possible_paths:
        if path and os.path.exists(path):
            try:
                print(f"✅ Credentials chargés depuis le fichier: {path}")
                return service_account.Credentials.from_service_account_file(str(path), scopes=SCOPES)
            except Exception as e:
                print(f"❌ Erreur lecture {path}: {e}")
                continue

    raise FileNotFoundError(
        f"❌ Credentials Google non trouvés.\n"
        f"GOOGLE_CREDENTIALS_PATH existe: {creds_path_or_json is not None}\n"
        f"GOOGLE_CREDENTIALS_JSON existe: {creds_json is not None}\n"
        f"Chemins testés: {possible_paths}"
    )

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

def list_files_in_folder(service, folder_id):
    """Liste tous les fichiers Spreadsheet dans un dossier spécifique"""
    print(f"📁 Recherche de fichiers dans le dossier: {folder_id}")
    files = []
    page_token = None
    try:
        while True:
            response = service.files().list(
                q=f"'{folder_id}' in parents and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false",
                fields="nextPageToken, files(id, name)",
                pageToken=page_token
            ).execute()
            files.extend(response.get('files', []))
            page_token = response.get('nextPageToken', None)
            if not page_token:
                break
        return files
    except Exception as e:
        print(f"❌ Erreur lors du listage des fichiers du dossier: {e}")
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

def sync_activities(engine, spreadsheet_id=None, sheet_name='Donnees_Activites'):
    """Synchronise les données d'activités"""
    sid = spreadsheet_id or SPREADSHEET_ID
    if not sid: return
    print(f"🔄 Synchronisation des activités (ID: {sid}, Sheet: {sheet_name})...")

    try:
        creds = get_google_credentials()
        service_sheets = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service_sheets, sid, f'{sheet_name}!A:Z')
        if not data and sheet_name != 'Activités':
            data = get_sheet_data(service_sheets, sid, 'Activités!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Feuille 1!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Sheet1!A:Z')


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

def sync_visits(engine, spreadsheet_id=None, sheet_name='Visite/stages'):
    """Synchronise les données de visites"""
    sid = spreadsheet_id or SPREADSHEET_ID
    if not sid: return
    print(f"🔄 Synchronisation des visites (ID: {sid}, Sheet: {sheet_name})...")

    try:
        creds = get_google_credentials()
        service_sheets = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service_sheets, sid, f'{sheet_name}!A:Z')
        if not data and sheet_name != 'Visites':
            data = get_sheet_data(service_sheets, sid, 'Visites!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Feuille 1!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Sheet1!A:Z')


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

def sync_press(engine, spreadsheet_id=None, sheet_name='Revue de presse'):
    """Synchronise les données de presse"""
    sid = spreadsheet_id or SPREADSHEET_ID
    if not sid: return
    print(f"🔄 Synchronisation de la presse (ID: {sid}, Sheet: {sheet_name})...")

    try:
        creds = get_google_credentials()
        service_sheets = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service_sheets, sid, f'{sheet_name}!A:Z')
        if not data and sheet_name != 'Presse':
            data = get_sheet_data(service_sheets, sid, 'Presse!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Feuille 1!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Sheet1!A:Z')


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

def sync_terrain(engine, spreadsheet_id=None, sheet_name='Terrains'):
    """Synchronise les données de terrain"""
    sid = spreadsheet_id or SPREADSHEET_ID
    if not sid: return
    print(f"🔄 Synchronisation des terrains (ID: {sid}, Sheet: {sheet_name})...")

    try:
        creds = get_google_credentials()
        service_sheets = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service_sheets, sid, f'{sheet_name}!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Feuille 1!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Sheet1!A:Z')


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

def sync_limits(engine, spreadsheet_id=None, sheet_name='Limites'):
    """Synchronise les données de limites GPS"""
    sid = spreadsheet_id or SPREADSHEET_ID
    if not sid: return
    print(f"🔄 Synchronisation des limites GPS (ID: {sid}, Sheet: {sheet_name})...")

    try:
        creds = get_google_credentials()
        service_sheets = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service_sheets, sid, f'{sheet_name}!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Feuille 1!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Sheet1!A:Z')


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

def sync_newsletter_campaigns(engine, spreadsheet_id=None, sheet_name='Newsletter'):
    """Synchronise les campagnes newsletter"""
    sid = spreadsheet_id or SPREADSHEET_ID
    if not sid: return
    print(f"🔄 Synchronisation des newsletters (ID: {sid}, Sheet: {sheet_name})...")

    try:
        creds = get_google_credentials()
        service_sheets = build('sheets', 'v4', credentials=creds)

        # Récupérer les données
        data = get_sheet_data(service_sheets, sid, f'{sheet_name}!A:Z')
        if not data and sheet_name != 'Newsletters':
            data = get_sheet_data(service_sheets, sid, 'Newsletters!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Feuille 1!A:Z')
        if not data:
            data = get_sheet_data(service_sheets, sid, 'Sheet1!A:Z')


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

def sync_media_contents(engine, spreadsheet_id, sheet_name='Contenus media'):
    """Synchronise les données de contenus média"""
    print(f"🔄 Synchronisation des médias (ID: {spreadsheet_id}, Sheet: {sheet_name})...")

    try:
        creds = get_google_credentials()
        service_sheets = build('sheets', 'v4', credentials=creds)

        data = get_sheet_data(service_sheets, spreadsheet_id, f'{sheet_name}!A:Z')
        if not data:
            print(f"⚠️ Aucune donnée média trouvée dans {sheet_name}")
            return

        df = pd.DataFrame(data[1:], columns=data[0])
        df = clean_dataframe(df)

        columns_mapping = {
            'Date': 'date',
            'Titre': 'titre',
            'Type': 'type',
            'Secteur': 'secteur',
            'Thématique': 'thematique',
            'Lien': 'lien',
            'Auteur': 'auteur',
            'Impact': 'impact',
            'Observations': 'observations'
        }
        df = df.rename(columns=columns_mapping)

        with engine.connect() as conn:
            conn.execute(text("DELETE FROM media_contents"))
            conn.commit()
            df.to_sql('media_contents', conn, if_exists='append', index=False)
            conn.commit()

        print(f"✅ {len(df)} contenus média synchronisés")

    except Exception as e:
        print(f"❌ Erreur synchronisation médias: {e}")

def sync_users(engine, spreadsheet_id, sheet_name='Utilisateur'):
    """Synchronise les utilisateurs (simplifié pour démo)"""
    print(f"🔄 Synchronisation des utilisateurs (ID: {spreadsheet_id}, Sheet: {sheet_name})...")
    # Cette fonction pourrait créer des utilisateurs par défaut si nécessaire
    pass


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

    CREATE TABLE IF NOT EXISTS media_contents (
        id SERIAL PRIMARY KEY,
        date VARCHAR(255),
        titre VARCHAR(500),
        type VARCHAR(255),
        secteur VARCHAR(255),
        thematique VARCHAR(255),
        lien VARCHAR(500),
        auteur VARCHAR(255),
        impact TEXT,
        observations TEXT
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

        creds = get_google_credentials()
        service_drive = build('drive', 'v3', credentials=creds)

        # Si un dossier est spécifié, on liste et route par nom
        if FOLDER_ID:
            files = list_files_in_folder(service_drive, FOLDER_ID)
            if not files:
                print("⚠️ Aucun fichier trouvé dans le dossier spécifié.")
            else:
                print(f"📂 {len(files)} fichiers trouvés. Analyse en cours...")
                
                # Mapping précis par nom de fichier
                for f in files:
                    name_orig = f['name']
                    name = name_orig.upper()
                    fid = f['id']

                    # Fichier 1: COLLECTE DES DONNÉES TERRAIN_RELATIONS EXTERIEURES (2)
                    if "COLLECTE DES DONNÉES TERRAIN" in name:
                        print(f"📦 Traitement du fichier multi-feuilles: {name_orig}")
                        sync_media_contents(engine, fid, 'Contenus media')
                        sync_visits(engine, fid, 'Visite/stages')
                        sync_activities(engine, fid, 'Donnees_Activites')
                        sync_newsletter_campaigns(engine, fid, 'Newsletter')
                        sync_users(engine, fid, 'Utilisateur')
                    
                    # Fichier 2: BD des terrains_Virunga
                    elif "BD DES TERRAINS_VIRUNGA" in name:
                        sync_terrain(engine, fid, 'Terrains')
                    
                    # Fichier 3: BD_Annuelle_Documentation_des_limites_du_PNVi.xls
                    elif "DOCUMENTATION_DES_LIMITES_DU_PNVI" in name or "LIMITES" in name:
                        sync_limits(engine, fid, 'Limites')
                    
                    # Fichier 4: Revue de la presse 2
                    elif "REVUE DE LA PRESSE" in name:
                        sync_press(engine, fid, 'Revue de presse')
                    
                    else:
                        print(f"ℹ️ Fichier ignoré (nom non reconnu): {name_orig}")

        
        # Sinon on essaye la spreadsheet unique si elle est configurée
        elif SPREADSHEET_ID:
            print(f"📄 Utilisation d'une spreadsheet unique: {SPREADSHEET_ID}")
            sync_activities(engine)
            sync_visits(engine)
            sync_press(engine)
            sync_terrain(engine)
            sync_limits(engine)
            sync_newsletter_campaigns(engine)
        
        else:
            print("❌ Erreur: Ni GOOGLE_DRIVE_FOLDER_ID ni SPREADSHEET_ID ne sont configurés.")

        print("🎉 Synchronisation terminée avec succès!")

    except Exception as e:
        print(f"❌ Erreur générale: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
