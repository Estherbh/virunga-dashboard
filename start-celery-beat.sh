#!/bin/bash

# Script pour démarrer Celery Beat (scheduler)
# Utilisation: ./start-celery-beat.sh

echo "Démarrage du scheduler Celery Beat..."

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

# Démarrer Celery Beat
echo "Lancement du scheduler Celery Beat..."
celery -A app.core.celery_app beat --loglevel=info --scheduler django_celery_beat.schedulers:DatabaseScheduler

echo "Scheduler Celery Beat arrêté."