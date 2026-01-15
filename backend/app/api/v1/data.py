"""
Routes pour les données du dashboard
"""
from fastapi import APIRouter

router = APIRouter()

@router.get("/stats")
async def get_stats():
    """Statistiques globales"""
    return {
        "stats": {
            "activites": 127,
            "visites": 2847,
            "presse": 34,
            "newsletter": 1256,
            "limites": 89,
            "terrains": 156
        }
    }

@router.get("/activites")
async def get_activites():
    """Liste des activités terrain"""
    from sqlalchemy import text
    from app.core.database import get_db

    try:
        db = next(get_db())
        # Vérifier si la table existe et contient des données
        result = db.execute(text("SELECT COUNT(*) as count FROM activities"))
        count = result.fetchone()[0] if result else 0

        if count > 0:
            # Lire les vraies données depuis PostgreSQL
            result = db.execute(text("SELECT * FROM activities ORDER BY date DESC LIMIT 1000"))
            rows = result.fetchall()
            
            # Transformer en format attendu par le frontend
            data = []
            for row in rows:
                # Convertir la row en dictionnaire
                row_dict = dict(row._mapping) if hasattr(row, '_mapping') else dict(zip(result.keys(), row))
                
                data.append({
                    'Date': row_dict.get('date', ''),
                    'Mois': row_dict.get('mois', ''),
                    "Type d'activité": row_dict.get('type_activite', ''),
                    'Secteur': row_dict.get('secteur', ''),
                    'Organisateur': row_dict.get('organisateur', ''),
                    'Nombre hommes': row_dict.get('nombre_hommes', 0),
                    'Nombre femmes': row_dict.get('nombre_femmes', 0),
                    'Nombre enfants': row_dict.get('nombre_enfants', 0),
                    'Lieu précis': row_dict.get('lieu_precis', ''),
                    'Observations': row_dict.get('observations', '')
                })
            
            return {"data": data}
        else:
            # Retourner des données de test si la table est vide
            return {
                "data": [
                    {
                        'Date': '2025-01-15',
                        'Mois': '2025-01',
                        "Type d'activité": 'Sensibilisation',
                        'Secteur': 'Mikeno',
                        'Organisateur': 'PNVi',
                        'Nombre hommes': 45,
                        'Nombre femmes': 38,
                        'Nombre enfants': 22,
                        'Lieu précis': 'École primaire Mikeno',
                        'Observations': 'Session très participative'
                    }
                ],
                "message": "Aucune donnée synchronisée. Utilisez /api/v1/sync-google-data pour synchroniser."
            }
    except Exception as e:
        # En cas d'erreur (table n'existe pas, etc.), retourner des données de test
        print(f"Erreur récupération activités: {e}")
        return {
            "data": [
                {
                    'Date': '2025-01-15',
                    'Mois': '2025-01',
                    "Type d'activité": 'Sensibilisation',
                    'Secteur': 'Mikeno',
                    'Organisateur': 'PNVi',
                    'Nombre hommes': 45,
                    'Nombre femmes': 38,
                    'Nombre enfants': 22,
                    'Lieu précis': 'École primaire Mikeno',
                    'Observations': 'Session très participative'
                }
            ],
            "error": str(e),
            "message": "Erreur de connexion à la base. Utilisez /api/v1/sync-google-data pour synchroniser."
        }

@router.get("/visites")
async def get_visites():
    """Liste des visites"""
    return {
        "data": [
            {
                'Date': '2025-01-18',
                'Mois': '2025-01',
                'Type': 'Touristes',
                'Groupe': 'International',
                'Nombre': 145,
                'Durée': '3 jours',
                'Secteur': 'Mikeno',
                'Organisation': 'Gorilla trekking',
                'Guide': 'Jean-Pierre',
                'Observations': 'Très satisfait du séjour'
            },
            {
                'Date': '2025-01-12',
                'Mois': '2025-01',
                'Type': 'Stagiaires',
                'Groupe': 'Universitaires',
                'Nombre': 22,
                'Durée': '2 semaines',
                'Secteur': 'Nyiragongo',
                'Organisation': 'Université de Kinshasa',
                'Guide': 'Marie-Claire',
                'Observations': 'Programme de recherche'
            }
        ]
    }

@router.get("/presse")
async def get_presse():
    """Revue de presse"""
    return {
        "data": [
            {
                'Date': '2025-01-15',
                'Sujet': 'Protection des gorilles de montagne',
                'Media': 'BBC Africa',
                'Zone': 'Mikeno',
                'Thematique': 'Conservation',
                'Ton': 'Positif',
                'Lien': 'https://bbc.com/africa/gorillas',
                'Auteur': 'Sarah Johnson',
                'Impact': 'Haute visibilité internationale'
            },
            {
                'Date': '2025-01-10',
                'Sujet': 'Tourisme durable au Parc National des Virunga',
                'Media': 'Le Monde Afrique',
                'Zone': 'Nyiragongo',
                'Thematique': 'Tourisme',
                'Ton': 'Positif',
                'Lien': 'https://lemonde.fr/virunga-tourisme',
                'Auteur': 'Pierre Dubois',
                'Impact': 'Promotion touristique'
            }
        ]
    }

@router.get("/terrains")
async def get_terrains():
    """Données terrain"""
    return {
        "data": [
            {
                'numero': '001',
                'nom': 'Centre de sensibilisation Mikeno',
                'entite': 'PNVi',
                'usage': 'Centre éducatif',
                'superficie': '2.5 ha',
                'statut': 'Actif',
                'echeance': '2030-12-31',
                'dateEmission': '2020-01-15',
                'documentManquants': 'Certificat cadastral',
                'precision': 'GPS',
                'altitude': '2500m',
                'duree': '99 ans'
            },
            {
                'numero': '002',
                'nom': 'Station de recherche Nyiragongo',
                'entite': 'Université de Kinshasa',
                'usage': 'Recherche scientifique',
                'superficie': '1.8 ha',
                'statut': 'Actif',
                'echeance': '2028-06-15',
                'dateEmission': '2018-03-20',
                'documentManquants': '',
                'precision': 'GPS',
                'altitude': '1800m',
                'duree': '25 ans'
            }
        ]
    }

@router.get("/limites")
async def get_limites():
    """Limites GPS du parc"""
    return {
        "data": [
            {
                'Wpt_Id': 'WPT001',
                'Site': 'Mikeno',
                'Secteur': 'Nord',
                'Catégorie': 'Borne principale',
                'Latitude': -1.4567,
                'Longitude': 29.3456,
                'Date': '2025-01-10',
                'Précision': '±2m',
                'Altitude': '2500m'
            },
            {
                'Wpt_Id': 'WPT002',
                'Site': 'Nyiragongo',
                'Secteur': 'Sud',
                'Catégorie': 'Borne secondaire',
                'Latitude': -1.5234,
                'Longitude': 29.4567,
                'Date': '2025-01-12',
                'Précision': '±1.5m',
                'Altitude': '1800m'
            }
        ]
    }
