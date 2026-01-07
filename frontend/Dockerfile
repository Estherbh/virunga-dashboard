# ==========================================
# FRONTEND DOCKERFILE - Next.js (Development)
# ==========================================
FROM node:20-alpine

# Définir le répertoire de travail
WORKDIR /app

# Variables d'environnement
ENV NODE_ENV=development \
    NEXT_TELEMETRY_DISABLED=1

# Copier package.json et package-lock.json
COPY package*.json ./

# Installer les dépendances
RUN npm install

# Copier le reste du code source
COPY . .

# Exposer le port
EXPOSE 3000

# Commande de démarrage en mode développement
CMD ["npm", "run", "dev"]
