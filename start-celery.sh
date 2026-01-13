#!/bin/bash

# Script pour démarrer Celery Worker
# Utilisation: ./start-celery.sh

echo "Démarrage du worker Celery..."

# Vérifier si on est dans le bon répertoire
if [ ! -d "backend" ]; then
    echo "Erreur: Le dossier 'backend' n'existe pas. Veuillez exécuter ce script depuis la racine du projet."
    exit 1
fi

cd backend

# Activer l'environnement virtuel
if [ -f "venv/bin/activate" ]; then
    source venv/bin/activate
elif [ -f "venv/Scripts/activate" ]; then
    source venv/Scripts/activate
else
    echo "Environnement virtuel non trouvé. Veuillez l'installer d'abord."
    exit 1
fi

# Démarrer le worker Celery
echo "Lancement du worker Celery..."
celery -A app.core.celery_app worker --loglevel=info --concurrency=2

echo "Worker Celery arrêté."