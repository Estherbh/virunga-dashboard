#!/usr/bin/env python3
"""
Script de synchronisation corrigé pour éviter les erreurs de colonnes manquantes
"""

import os
import sys
sys.path.append('/app')

from sqlalchemy import create_engine, text
from app.core.database import get_database_url
import gspread
from google.oauth2.service_account import Credentials
import pandas as pd
from sqlalchemy.orm import sessionmaker

def sync_data_fix():
    """Synchronisation corrigée qui ignore les colonnes manquantes"""
    
    # Configuration Google Sheets
    SCOPE = ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive']
    SERVICE_ACCOUNT_FILE = '/app/credentials/service-account.json'
    
    try:
        # Connexion à la base de données
        database_url = get_database_url()
        engine = create_engine(database_url)
        
        # Connexion Google Sheets
        creds = Credentials.from_service_account_file(SERVICE_ACCOUNT_FILE, scopes=SCOPE)
        client = gspread.authorize(creds)
        
        # Ouvrir le spreadsheet
        SPREADSHEET_ID = os.getenv('SPREADSHEET_ID')
        if not SPREADSHEET_ID:
            print("❌ SPREADSHEET_ID non configuré")
            return
            
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        
        # Synchroniser les activités
        print("📊 Synchronisation des activités...")
        try:
            worksheet = spreadsheet.worksheet("Activités")
            data = worksheet.get_all_records()
            
            if data:
                # Créer DataFrame et nettoyer
                df = pd.DataFrame(data)
                df = df.dropna(how='all')
                
                # Renommer les colonnes pour correspondre à la base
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
                with engine.connect() as conn:
                    # Vider la table
                    conn.execute(text("DELETE FROM activites"))
                    
                    # Insérer les données
                    for _, row in df.iterrows():
                        # Créer un dictionnaire avec les colonnes disponibles
                        insert_data = {}
                        for col in available_columns.values():
                            if col in row and pd.notna(row[col]):
                                insert_data[col] = str(row[col])
                        
                        if insert_data:
                            # Construire la requête INSERT dynamiquement
                            columns = list(insert_data.keys())
                            values = list(insert_data.values())
                            placeholders = [f"'{v}'" for v in values]
                            
                            query = f"""
                            INSERT INTO activites ({', '.join(columns)}) 
                            VALUES ({', '.join(placeholders)})
                            """
                            conn.execute(text(query))
                    
                    conn.commit()
                print(f"✅ {len(df)} activités synchronisées")
            else:
                print("⚠️ Aucune donnée trouvée dans la feuille 'Activités'")
                
        except gspread.WorksheetNotFound:
            print("⚠️ Feuille 'Activités' non trouvée")
        except Exception as e:
            print(f"❌ Erreur lors de la synchronisation des activités: {e}")
        
        print("✅ Synchronisation terminée avec succès!")
        
    except Exception as e:
        print(f"❌ Erreur générale: {e}")

if __name__ == "__main__":
    sync_data_fix()
