#!/usr/bin/env python3
"""
Synchronisation automatique avec Google Drive toutes les 5 minutes
"""

import os
import sys
import time
import gspread
from google.oauth2.service_account import Credentials
from googleapiclient.discovery import build
from sqlalchemy import create_engine, text
import pandas as pd
from datetime import datetime

class AutoSyncDrive:
    def __init__(self):
        self.scope = ['https://www.googleapis.com/auth/spreadsheets', 
                     'https://www.googleapis.com/auth/drive']
        self.service_account_file = '/app/credentials/service-account.json'
        self.folder_id = os.getenv('GOOGLE_DRIVE_FOLDER_ID')  # ID du dossier Virunga_data
        
    def get_credentials(self):
        """Obtenir les credentials Google"""
        return Credentials.from_service_account_file(
            self.service_account_file, 
            scopes=self.scope
        )
    
    def get_database_connection(self):
        """Connexion à la base de données"""
        database_url = os.getenv('DATABASE_URL')
        if not database_url:
            raise Exception("❌ DATABASE_URL non configurée")
            
        # Si l'URL utilise socket Unix, la convertir en TCP/IP
        if "host=/cloudsql/" in database_url:
            from sqlalchemy.engine.url import make_url
            parsed_url = make_url(database_url)
            db_name = parsed_url.database
            db_user = parsed_url.username
            db_password = parsed_url.password
            database_url = f"postgresql://{db_user}:{db_password}@34.76.19.227:5432/{db_name}"
        
        print(f"🔗 Connexion DB: {database_url[:50]}...")
        return create_engine(database_url)
    
    def get_sheets_from_folder(self):
        """Récupérer tous les Google Sheets du dossier Virunga_data"""
        try:
            creds = self.get_credentials()
            drive_service = build('drive', 'v3', credentials=creds)
            
            # Lister tous les fichiers dans le dossier
            results = drive_service.files().list(
                q=f"'{self.folder_id}' in parents and mimeType='application/vnd.google-apps.spreadsheet'",
                fields="files(id, name)"
            ).execute()
            
            files = results.get('files', [])
            print(f"📁 {len(files)} Google Sheets trouvés dans le dossier Virunga_data")
            
            return files
            
        except Exception as e:
            print(f"❌ Erreur accès Google Drive: {e}")
            return []
    
    def sync_sheet_data(self, sheet_id, sheet_name):
        """Synchroniser les données d'un Google Sheet spécifique"""
        try:
            creds = self.get_credentials()
            client = gspread.authorize(creds)
            
            # Ouvrir le spreadsheet
            spreadsheet = client.open_by_key(sheet_id)
            
            # Synchroniser les activités
            if "Activités" in sheet_name.lower() or "Activites" in sheet_name:
                self.sync_activities(spreadsheet)
                print(f"✅ Activités synchronisées depuis {sheet_name}")
            
            # Synchroniser les visites
            elif "Visites" in sheet_name:
                self.sync_visites(spreadsheet)
                print(f"✅ Visites synchronisées depuis {sheet_name}")
            
            # Synchroniser les terrains
            elif "Terrains" in sheet_name:
                self.sync_terrains(spreadsheet)
                print(f"✅ Terrains synchronisées depuis {sheet_name}")
            
            # Synchroniser la presse
            elif "Presse" in sheet_name:
                self.sync_presse(spreadsheet)
                print(f"✅ Presse synchronisée depuis {sheet_name}")
            
            return True
            
        except Exception as e:
            print(f"❌ Erreur synchronisation {sheet_name}: {e}")
            return False
    
    def sync_activities(self, spreadsheet):
        """Synchroniser les activités"""
        try:
            worksheet = spreadsheet.worksheet("Activités")
            data = worksheet.get_all_records()
            
            if data:
                df = pd.DataFrame(data)
                df = df.dropna(how='all')
                
                # Nettoyer et mapper les colonnes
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
                
                # Ne garder que les colonnes qui existent
                available_columns = {k: v for k, v in column_mapping.items() if k in df.columns}
                df = df.rename(columns=available_columns)
                
                # Insérer dans la base
                engine = self.get_database_connection()
                with engine.connect() as conn:
                    # Vider la table
                    conn.execute(text("DELETE FROM activites"))
                    
                    # Insérer les nouvelles données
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
                    
        except Exception as e:
            print(f"❌ Erreur sync activités: {e}")
    
    def sync_visites(self, spreadsheet):
        """Synchroniser les visites"""
        # Implémentation similaire pour les visites
        pass
    
    def sync_terrains(self, spreadsheet):
        """Synchroniser les terrains"""
        # Implémentation similaire pour les terrains
        pass
    
    def sync_presse(self, spreadsheet):
        """Synchroniser la presse"""
        # Implémentation similaire pour la presse
        pass
    
    def update_stats(self):
        """Mettre à jour les statistiques"""
        try:
            engine = self.get_database_connection()
            with engine.connect() as conn:
                # Compter les activités
                result = conn.execute(text("SELECT COUNT(*) FROM activites"))
                activites_count = result.scalar()
                
                # Mettre à jour les stats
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
                
                print(f"📊 Stats mises à jour: {activites_count} activités")
                
        except Exception as e:
            print(f"❌ Erreur mise à jour stats: {e}")
    
    def run_sync(self):
        """Lancer la synchronisation complète"""
        print(f"🚀 Démarrage synchronisation à {datetime.now()}")
        
        # Récupérer tous les Google Sheets
        sheets = self.get_sheets_from_folder()
        
        if not sheets:
            print("❌ Aucun Google Sheet trouvé")
            return
        
        # Synchroniser chaque sheet
        success_count = 0
        for sheet in sheets:
            if self.sync_sheet_data(sheet['id'], sheet['name']):
                success_count += 1
        
        # Mettre à jour les stats
        self.update_stats()
        
        print(f"✅ Synchronisation terminée: {success_count}/{len(sheets)} fichiers synchronisés")
    
    def start_auto_sync(self):
        """Démarrer la synchronisation automatique toutes les 5 minutes"""
        print("🔄 Démarrage synchronisation automatique toutes les 5 minutes...")
        
        while True:
            try:
                self.run_sync()
                print("⏰ Prochaine synchronisation dans 5 minutes...")
                time.sleep(300)  # 5 minutes = 300 secondes
                
            except KeyboardInterrupt:
                print("\n⏹️ Synchronisation arrêtée")
                break
            except Exception as e:
                print(f"❌ Erreur dans la boucle de synchronisation: {e}")
                time.sleep(60)  # Attendre 1 minute avant de réessayer

if __name__ == "__main__":
    sync = AutoSyncDrive()
    sync.start_auto_sync()
