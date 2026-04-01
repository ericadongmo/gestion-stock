# ─────────────────────────────────────────────
# Étape 1 : Build React
# ─────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# L'URL de l'API est injectée au moment du build (baked in le JS)
ARG REACT_APP_API_URL=http://localhost:5000/api
ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV NODE_OPTIONS=--max-old-space-size=4096
ENV CI=false

# Dépendances en premier (cache Docker)
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Code source
COPY . .
RUN npm run build

# ─────────────────────────────────────────────
# Étape 2 : Serveur Nginx léger
# ─────────────────────────────────────────────
FROM nginx:alpine

# Copier le build React
COPY --from=builder /app/build /usr/share/nginx/html

# ✅ CORRIGÉ : fichier nginx.conf externe (plus fiable que l'inline)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]