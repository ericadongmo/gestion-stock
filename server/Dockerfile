# ── Étape 1 : image de base Node.js légère
FROM node:20-alpine

# Répertoire de travail dans le conteneur
WORKDIR /app

# Copie uniquement les fichiers de dépendances d'abord (cache Docker)
COPY package*.json ./

# Installation des dépendances de production uniquement
RUN npm install --omit=dev --legacy-peer-deps

# Copie du reste du code source
COPY . .

# Expose le port du serveur
EXPOSE 5000

# Sanity check : vérifie que l'API répond avant de déclarer le conteneur "sain"
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1

# Démarrage du serveur
CMD ["node", "server.js"]