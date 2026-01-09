# ==========================================
# ORA AI ASSISTANT DOCKERFILE
# ==========================================
FROM python:3.11-slim

# Définir le répertoire de travail
WORKDIR /app

# Variables d'environnement
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Installer les dépendances système
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# Copier les requirements et installer les dépendances Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Créer les répertoires nécessaires
RUN mkdir -p /app/credentials

# Copier le code source
COPY api/ ./api/

# Exposer le port (Cloud Run utilise PORT=8080 par défaut)
EXPOSE 8080

# Commande de démarrage - Utilise la variable d'environnement PORT
CMD uvicorn api.main:app --host 0.0.0.0 --port ${PORT:-8080}
