# 🏪 Gestion Stock - Application de Gestion Commerciale

Gestion Stock est un système complet de gestion de stock, clients, fournisseurs et caisse pour les commerces.

## 📋 Fonctionnalités

### 📦 Gestion du Stock
- **Articles** : Gestion complète des articles avec référence, prix, stock
- **Catégories** : Types d'articles et unités de mesure
- **Mouvements** : Entrées et sorties de stock
- **Alertes** : Notifications pour stock bas

### 👥 Gestion Commerciale
- **Clients** : Gestion des clients
- **Fournisseurs** : Gestion des fournisseurs
- **Commandes** : Commandes fournisseurs et clients
- **Livraisons** : Suivi des livraisons

### 💰 Gestion Financière
- **Caisse** : Encaissement et suivi journalier
- **Factures** : Factures fournisseurs et clients
- **Devis** : Gestion des devis
- **Paiements** : Suivi des règlements

## 🚀 Installation et Démarrage

### 🪟 Installation Windows

**Méthode automatique :**
```cmd
install-windows.bat
```

**Méthode manuelle :**
```cmd
npm run install:all
```

### Prérequis
- Node.js (version 18 ou supérieure)
- npm
- MySQL

### Démarrage

**Mode développement (recommandé) :**
```cmd
npm run dev:full
```

**Ou séparément :**
```cmd
Terminal 1: npm run server
Terminal 2: npm run dev
```

### Accès à l'application
- Frontend : http://localhost:3000
- Backend API : http://localhost:5000

## 📁 Structure du Projet

```
gestion-stock/
├── client/                 # Application React
│   ├── src/
│   │   ├── components/    # Composants partagés
│   │   ├── contexts/       # Contextes React
│   │   ├── pages/         # Pages de l'application
│   │   ├── services/      # Services API
│   │   └── utils/         # Utilitaires
│   └── public/
├── server/                 # Serveur Express
│   ├── routes/            # Routes API
│   ├── middleware/        # Middlewares
│   ├── models/            # Modèles de données
│   └── config/            # Configuration
├── install-windows.bat     # Script d'installation
├── start.bat              # Script de démarrage
└── package.json           # Configuration principale
```

## 🛠️ Technologies Utilisées

- **Frontend** : React 19, Material UI, Recharts
- **Backend** : Express.js, MySQL
- **Authentification** : JWT (JSON Web Tokens)

## 📝 Scripts Disponibles

| Script | Description |
|--------|-------------|
| `npm run dev` | Démarre client et serveur |
| `npm run dev:full` | Démarre tout avec arrêt automatique |
| `npm run server` | Serveur uniquement (port 5000) |
| `npm run client` | Client uniquement (port 3000) |
| `npm run install:all` | Installe toutes les dépendances |

## 📄 Licence

Ce projet est développé pour la gestion commerciale.
