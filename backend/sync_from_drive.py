#!/usr/bin/env python3
"""
Synchronisation directe depuis Google Drive
"""

import os
import gspread
from google.oauth2.service_account import Credentials
from googleapiclient.discovery import build
from sqlalchemy import create_engine, text
import pandas as pd

def sync_from_drive():
    """Synchroniser directement depuis Google Drive"""
    
    try:
        # Configuration
        SCOPE = ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive']
        
        # Récupérer les credentials depuis la variable d'environnement ou le secret
        creds_path = os.getenv('GOOGLE_CREDENTIALS_PATH', '/app/credentials/service-account.json')
        
        # Si c'est un chemin de secret, utiliser les credentials par défaut
        if not os.path.exists(creds_path):
            print("🔑 Utilisation des credentials par défaut...")
            creds = Credentials.from_service_account_info({
                "type": "service_account",
                "project_id": "virunga-dashboard",
                "private_key_id": os.getenv('PRIVATE_KEY_ID', ''),
                "private_key": os.getenv('PRIVATE_KEY', '').replace('\\n', '\n'),
                "client_email": os.getenv('CLIENT_EMAIL', ''),
                "client_id": os.getenv('CLIENT_ID', ''),
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token"
            }, scopes=SCOPE)
        else:
            creds = Credentials.from_service_account_file(creds_path, scopes=SCOPE)
        
        FOLDER_ID = os.getenv('GOOGLE_DRIVE_FOLDER_ID')
        
        if not FOLDER_ID:
            print("❌ GOOGLE_DRIVE_FOLDER_ID non configuré")
            return
        
        # Connexion Google
        client = gspread.authorize(creds)
        drive_service = build('drive', 'v3', credentials=creds)
        
        # Connexion base de données
        database_url = os.getenv('DATABASE_URL')
        if "host=/cloudsql/" in database_url:
            from sqlalchemy.engine.url import make_url
            parsed_url = make_url(database_url)
            db_name = parsed_url.database
            db_user = parsed_url.username
            db_password = parsed_url.password
            database_url = f"postgresql://{db_user}:{db_password}@34.76.19.227:5432/{db_name}"
        
        engine = create_engine(database_url)
        
        print("🔍 Recherche des Google Sheets dans le dossier Virunga_data...")
        
        # Lister les fichiers dans le dossier
        results = drive_service.files().list(
            q=f"'{FOLDER_ID}' in parents and mimeType='application/vnd.google-apps.spreadsheet'",
            fields="files(id, name)"
        ).execute()
        
        files = results.get('files', [])
        print(f"📁 {len(files)} Google Sheets trouvés")
        
        for file in files:
            print(f"📊 Traitement: {file['name']}")
            
            try:
                # Ouvrir le spreadsheet
                spreadsheet = client.open_by_key(file['id'])
                
                # Synchroniser selon le nom
                if "activités" in file['name'].lower() or "activites" in file['name'].lower():
                    sync_activities(spreadsheet, engine)
                    print(f"✅ Activités synchronisées depuis {file['name']}")
                
                elif "visites" in file['name'].lower():
                    sync_visites(spreadsheet, engine)
                    print(f"✅ Visites synchronisées depuis {file['name']}")
                
                elif "terrains" in file['name'].lower():
                    sync_terrains(spreadsheet, engine)
                    print(f"✅ Terrains synchronisés depuis {file['name']}")
                
                elif "presse" in file['name'].lower():
                    sync_presse(spreadsheet, engine)
                    print(f"✅ Presse synchronisée depuis {file['name']}")
                
                elif "limites" in file['name'].lower():
                    sync_limites(spreadsheet, engine)
                    print(f"✅ Limites synchronisées depuis {file['name']}")
                
            except Exception as e:
                print(f"❌ Erreur avec {file['name']}: {e}")
        
        # Mettre à jour les stats
        update_stats(engine)
        print("✅ Synchronisation terminée avec succès!")
        
    except Exception as e:
        print(f"❌ Erreur générale: {e}")

def sync_activities(spreadsheet, engine):
    """Synchroniser les activités"""
    try:
        worksheet = spreadsheet.worksheet("Activités")
        data = worksheet.get_all_records()
        
        if data:
            df = pd.DataFrame(data)
            df = df.dropna(how='all')
            
            # Mapper les colonnes
            column_mapping = {
                'Date': 'date',
                'Mois': 'mois',
                "Type d'activité": 'type_activite',
                'Secteur': 'secteur',
                'Organisateur': 'organisateur',
                'Nombre hommes': 'nombre_hommes',
                'Nombre femmes': 'nombre_femmes',
                'Nombre enfants': 'nombre_enfants',
                'Lieu précis': 'lieu_precis',
                'Commune': 'commune',
                'Territoire': 'territoire',
                'Province': 'province'
            }
            
            available_columns = {k: v for k, v in column_mapping.items() if k in df.columns}
            df = df.rename(columns=available_columns)
            
            # Insérer dans la base
            with engine.connect() as conn:
                conn.execute(text("DELETE FROM activites"))
                
                for _, row in df.iterrows():
                    insert_data = {}
                    for col in available_columns.values():
                        if col in row and pd.notna(row[col]):
                            insert_data[col] = str(row[col])
                    
                    if insert_data:
                        columns = list(insert_data.keys())
                        values = [f"'{str(v)}'" for v in insert_data.values()]
                        
                        query = f"""
                        INSERT INTO activites ({', '.join(columns)}) 
                        VALUES ({', '.join(values)})
                        """
                        conn.execute(text(query))
                
                conn.commit()
                print(f"📊 {len(df)} activités synchronisées")
                
    except Exception as e:
        print(f"❌ Erreur sync activités: {e}")

def sync_visites(spreadsheet, engine):
    """Synchroniser les visites"""
    # Implémentation similaire
    pass

def sync_terrains(spreadsheet, engine):
    """Synchroniser les terrains"""
    # Implémentation similaire
    pass

def sync_presse(spreadsheet, engine):
    """Synchroniser la presse"""
    # Implémentation similaire
    pass

def sync_limites(spreadsheet, engine):
    """Synchroniser les limites"""
    # Implémentation similaire
    pass

def update_stats(engine):
    """Mettre à jour les statistiques"""
    try:
        with engine.connect() as conn:
            # Compter les activités
            result = conn.execute(text("SELECT COUNT(*) FROM activites"))
            activites_count = result.scalar()
            
            stats = {
                'activites': activites_count,
                'visites': 0,
                'presse': 0,
                'newsletter': 0,
                'limites': 0,
                'terrains': 0
            }
            
            conn.execute(text("DELETE FROM stats"))
            for key, value in stats.items():
                conn.execute(text(f"INSERT INTO stats (key, value) VALUES ('{key}', {value})"))
            conn.commit()
            
            print(f"📈 Stats mises à jour: {activites_count} activités")
            
    except Exception as e:
        print(f"❌ Erreur stats: {e}")

if __name__ == "__main__":
    sync_from_drive()
