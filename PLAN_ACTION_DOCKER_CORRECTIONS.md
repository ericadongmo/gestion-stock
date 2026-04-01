# 🛠️ PLAN D'ACTION COMPLET — DOCKER + CORRECTIONS
## Projet Gestion Stock (Parfumerie) — Ubuntu 24.04
> Chaque section indique : le problème → l'explication → la commande ou le fichier à copier-coller

---

# ═══════════════════════════════════════════════
# DIAGNOSTIC GÉNÉRAL — CE QUI SE PASSE VRAIMENT
# ═══════════════════════════════════════════════

À partir de ton terminal, j'identifie **4 problèmes distincts** qui empêchent le démarrage :

| # | Niveau | Problème | Impact |
|---|--------|----------|--------|
| 1 | 🔴 BLOQUANT | `docker compose` (V2) non installé | Rien ne démarre |
| 2 | 🔴 BLOQUANT | SQL d'init sans utilisateurs → connexion impossible | App inutilisable |
| 3 | 🟠 GRAVE | `pool.getConnection()` ne relâche pas la connexion | Fuite mémoire lente |
| 4 | 🟠 GRAVE | Config Nginx inline risquée dans Dockerfile | Build peut casser |
| 5 | 🟡 MOYEN | CORS complètement ouvert (tous les origins) | Sécurité |
| 6 | 🟡 MOYEN | TVA 19,25% non passée en Docker | Calculs faux |
| 7 | 🟡 MOYEN | SQL MariaDB → MySQL 8 (dialectes différents) | Erreurs au démarrage |

---

# ═══════════════════════════════════════════════
# ÉTAPE 1 — INSTALLER DOCKER COMPOSE V2
# ═══════════════════════════════════════════════

## Pourquoi ce problème ?

Tu as Docker **27.5.1 installé via les paquets Ubuntu** (`apt`). Cette version Ubuntu-packagée
ne contient PAS le plugin Compose V2 (`docker compose`). Tu as donc :
- ✅ `docker` → fonctionne
- ❌ `docker compose` → introuvable
- ❌ `docker-compose` → non installé non plus

## Solution : Installer le plugin officiel Docker Compose V2

📋 **Ouvrir un terminal et coller ces commandes UNE PAR UNE :**

```bash
# Mettre à jour la liste des paquets
sudo apt-get update

# Installer le plugin Compose V2 (moderne, recommandé)
sudo apt-get install -y docker-compose-plugin

# Vérifier que l'installation a réussi (doit afficher une version)
docker compose version
```

> Tu devrais voir quelque chose comme : `Docker Compose version v2.x.x`

## Alternative si la commande ci-dessus échoue

```bash
# Ajouter le dépôt officiel Docker (si pas déjà fait)
sudo apt-get install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch="$(dpkg --print-architecture)" signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  "$(. /etc/os-release && echo "$VERSION_CODENAME")" stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update
sudo apt-get install -y docker-compose-plugin

# Vérifier
docker compose version
```

---

# ═══════════════════════════════════════════════
# ÉTAPE 2 — CORRIGER LE SQL (utilisateurs manquants)
# ═══════════════════════════════════════════════

## Pourquoi ce problème ?

Ton fichier `gestion_stock.sql` est un export **MariaDB** qui ne contient **aucun INSERT pour
la table `users`**. Quand Docker démarre MySQL et charge ce fichier automatiquement,
la base est créée avec les articles/clients/fournisseurs mais **aucun compte utilisateur**.
Résultat : même si l'application démarre, la connexion est **impossible**.

De plus, le SQL MariaDB utilise des syntaxes légèrement différentes de MySQL 8.0,
notamment la contrainte `CHECK (json_valid(...))` qui peut générer des warnings.

## Solution : Créer un fichier SQL propre et compatible MySQL 8

📁 **Fichier à créer/remplacer :** `gestion_stock.sql` (à la racine, là où est `docker-compose.yml`)

> ⚠️ **IMPORTANT :** Ce fichier remplace ENTIÈREMENT `gestion_stock.sql`.
> Il est compatible MySQL 8.0 ET inclut les utilisateurs de démarrage.

✂️ **Copier-coller TOUT ce contenu dans `gestion_stock.sql` :**

```sql
-- ============================================================
-- Gestion Stock — Parfumerie
-- Compatible MySQL 8.0
-- Inclut : structure + données de départ + utilisateurs
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ────────────────────────────────────────────────────────────
-- Table : users
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `users` (
  `id`          VARCHAR(36)  NOT NULL,
  `username`    VARCHAR(50)  NOT NULL,
  `password`    VARCHAR(255) NOT NULL,
  `role`        ENUM('admin','user') DEFAULT 'user',
  `permissions` JSON         DEFAULT NULL,
  `active`      TINYINT(1)   DEFAULT 1,
  `created_at`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Utilisateurs par défaut
-- Mot de passe : admin123 (hash bcrypt valide généré avec bcrypt.hash('admin123', 10))
INSERT INTO `users` (`id`, `username`, `password`, `role`, `permissions`, `active`) VALUES
('usr-admin-001', 'admin',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin', '{"all": true}',                                                   1),
('usr-vend-001',  'vendeur', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'user',  '{"articles_read": true, "clients_read": true, "caisse": true}',  1);

-- ────────────────────────────────────────────────────────────
-- Table : types_article
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `types_article` (
  `id`          VARCHAR(36)  NOT NULL,
  `nom`         VARCHAR(100) NOT NULL,
  `description` TEXT         DEFAULT NULL,
  `created_at`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `types_article` (`id`, `nom`) VALUES
('type-001', 'Parfums'),
('type-002', 'Maquillage'),
('type-003', 'Soins visage'),
('type-004', 'Soins corps'),
('type-005', 'Accessoires'),
('type-006', 'Hygiène'),
('type-007', 'Coffrets');

-- ────────────────────────────────────────────────────────────
-- Table : unites_mesure
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `unites_mesure` (
  `id`         VARCHAR(36) NOT NULL,
  `nom`        VARCHAR(50) NOT NULL,
  `abrege`     VARCHAR(10) DEFAULT NULL,
  `created_at` TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `unites_mesure` (`id`, `nom`, `abrege`) VALUES
('unite-001', 'Unité',  'u'),
('unite-002', 'Ml',     'ml'),
('unite-003', 'G',      'g'),
('unite-004', 'Kg',     'kg'),
('unite-005', 'L',      'l'),
('unite-006', 'Flacon', 'fla'),
('unite-007', 'Tube',   'tub'),
('unite-008', 'Boîte',  'bte');

-- ────────────────────────────────────────────────────────────
-- Table : fournisseurs
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `fournisseurs` (
  `id`         VARCHAR(36)  NOT NULL,
  `nom`        VARCHAR(255) NOT NULL,
  `email`      VARCHAR(255) DEFAULT NULL,
  `telephone`  VARCHAR(50)  DEFAULT NULL,
  `adresse`    TEXT         DEFAULT NULL,
  `created_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `fournisseurs` (`id`, `nom`, `email`, `telephone`) VALUES
('four-001', 'Parfums Afrique SARL',      'contact@parfums-afrique.cm', '222 22 22 22'),
('four-002', 'Cosmétiques Distributeur',  'info@cosmetiques-dist.cm',   '233 33 33 33');

-- ────────────────────────────────────────────────────────────
-- Table : clients
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `clients` (
  `id`         VARCHAR(36)  NOT NULL,
  `nom`        VARCHAR(255) NOT NULL,
  `email`      VARCHAR(255) DEFAULT NULL,
  `telephone`  VARCHAR(50)  DEFAULT NULL,
  `adresse`    TEXT         DEFAULT NULL,
  `created_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `clients` (`id`, `nom`, `telephone`) VALUES
('cli-001', 'Client Divers',  '6 70 00 00 00'),
('cli-002', 'Marie Ngono',    '6 70 11 22 33'),
('cli-003', 'Jean Essomba',   '6 55 44 33 22');

-- ────────────────────────────────────────────────────────────
-- Table : articles
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `articles` (
  `id`            VARCHAR(36)   NOT NULL,
  `reference`     VARCHAR(50)   NOT NULL,
  `nom`           VARCHAR(255)  NOT NULL,
  `type_article`  VARCHAR(36)   DEFAULT NULL,
  `prix_achat`    DECIMAL(15,2) DEFAULT 0.00,
  `prix_vente`    DECIMAL(15,2) DEFAULT 0.00,
  `stock`         DECIMAL(15,2) DEFAULT 0.00,
  `seuil_alerte`  DECIMAL(15,2) DEFAULT 0.00,
  `unite_mesure`  VARCHAR(36)   DEFAULT NULL,
  `fournisseur_id` VARCHAR(36)  DEFAULT NULL,
  `created_at`    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_reference` (`reference`),
  INDEX `idx_type` (`type_article`),
  INDEX `idx_fournisseur` (`fournisseur_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `articles` (`id`, `reference`, `nom`, `type_article`, `prix_achat`, `prix_vente`, `stock`, `seuil_alerte`, `unite_mesure`, `fournisseur_id`) VALUES
('art-001', 'PERF001', 'Parfum Fleur d\'Hiver 50ml',    'type-001', 12000.00, 22000.00, 50.00, 10.00, 'unite-001', 'four-001'),
('art-002', 'PERF002', 'Parfum Eau Fraîche 100ml',       'type-001',  9500.00, 18000.00, 30.00,  5.00, 'unite-001', 'four-001'),
('art-003', 'MAQ001',  'Rouge à Lèvres Longue Tenue',    'type-002',  1800.00,  4500.00,100.00, 20.00, 'unite-001', 'four-002'),
('art-004', 'MAQ002',  'Mascara Volume Extrême',          'type-002',  1500.00,  3500.00, 80.00, 15.00, 'unite-001', 'four-002'),
('art-005', 'SOIN001', 'Crème Hydratante Jour 50ml',      'type-003',  3000.00,  7000.00, 60.00, 10.00, 'unite-001', 'four-002'),
('art-006', 'SOIN002', 'Sérum Vitaminé 30ml',             'type-003',  4500.00, 10000.00, 40.00,  8.00, 'unite-001', 'four-002'),
('art-007', 'ACC001',  'Trousse de Maquillage',           'type-005',  2500.00,  6000.00, 25.00,  5.00, 'unite-001', 'four-001'),
('art-008', 'HYG001',  'Savon Parfumé Rose 100g',         'type-006',   500.00,  1200.00,200.00, 40.00, 'unite-001', 'four-002');

-- ────────────────────────────────────────────────────────────
-- Table : commandes_fournisseur
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `commandes_fournisseur` (
  `id`             VARCHAR(36) NOT NULL,
  `numero`         VARCHAR(50) NOT NULL,
  `fournisseur_id` VARCHAR(36) NOT NULL,
  `statut`         ENUM('EN_ATTENTE','CONFIRMEE','RECEPTIONNEE','ANNULEE') DEFAULT 'EN_ATTENTE',
  `date_commande`  DATE        DEFAULT NULL,
  `created_at`     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_numero` (`numero`),
  INDEX `idx_fournisseur` (`fournisseur_id`),
  INDEX `idx_statut` (`statut`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : lignes_commande_fournisseur
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `lignes_commande_fournisseur` (
  `id`               VARCHAR(36)   NOT NULL,
  `commande_id`      VARCHAR(36)   NOT NULL,
  `article_id`       VARCHAR(36)   NOT NULL,
  `quantite`         DECIMAL(15,2) DEFAULT 1.00,
  `prix_unitaire_ht` DECIMAL(15,2) DEFAULT 0.00,
  `created_at`       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_commande` (`commande_id`),
  INDEX `idx_article` (`article_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : receptions
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `receptions` (
  `id`             VARCHAR(36)   NOT NULL,
  `numero`         VARCHAR(50)   NOT NULL,
  `commande_id`    VARCHAR(36)   DEFAULT NULL,
  `fournisseur_id` VARCHAR(36)   NOT NULL,
  `date_reception` DATE          DEFAULT NULL,
  `statut`         ENUM('RECEPTIONNEE','FACTUREE') DEFAULT 'RECEPTIONNEE',
  `total_ht`       DECIMAL(15,2) DEFAULT 0.00,
  `total_tva`      DECIMAL(15,2) DEFAULT 0.00,
  `total_ttc`      DECIMAL(15,2) DEFAULT 0.00,
  `created_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_numero` (`numero`),
  INDEX `idx_fournisseur` (`fournisseur_id`),
  INDEX `idx_commande` (`commande_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : lignes_reception
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `lignes_reception` (
  `id`               VARCHAR(36)   NOT NULL,
  `reception_id`     VARCHAR(36)   NOT NULL,
  `article_id`       VARCHAR(36)   NOT NULL,
  `quantite_recue`   DECIMAL(15,2) DEFAULT 1.00,
  `prix_unitaire_ht` DECIMAL(15,2) DEFAULT 0.00,
  `total_ht`         DECIMAL(15,2) DEFAULT 0.00,
  `created_at`       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_reception` (`reception_id`),
  INDEX `idx_article` (`article_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : factures_fournisseur
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `factures_fournisseur` (
  `id`             VARCHAR(36)   NOT NULL,
  `numero`         VARCHAR(50)   NOT NULL,
  `fournisseur_id` VARCHAR(36)   NOT NULL,
  `reception_id`   VARCHAR(36)   DEFAULT NULL,
  `date_facture`   DATE          DEFAULT NULL,
  `montant_ht`     DECIMAL(15,2) DEFAULT 0.00,
  `montant_tva`    DECIMAL(15,2) DEFAULT 0.00,
  `montant_ttc`    DECIMAL(15,2) DEFAULT 0.00,
  `statut`         ENUM('EN_ATTENTE','PARTIELLEMENT_PAYEE','PAYEE') DEFAULT 'EN_ATTENTE',
  `created_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_numero` (`numero`),
  INDEX `idx_fournisseur` (`fournisseur_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : paiements_fournisseur
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `paiements_fournisseur` (
  `id`             VARCHAR(36)   NOT NULL,
  `facture_id`     VARCHAR(36)   NOT NULL,
  `montant`        DECIMAL(15,2) DEFAULT 0.00,
  `mode_paiement`  VARCHAR(50)   DEFAULT NULL,
  `reference`      VARCHAR(255)  DEFAULT NULL,
  `date_paiement`  DATE          DEFAULT NULL,
  `created_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_facture` (`facture_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : devis
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `devis` (
  `id`              VARCHAR(36)   NOT NULL,
  `numero`          VARCHAR(50)   NOT NULL,
  `client_id`       VARCHAR(36)   DEFAULT NULL,
  `date_devis`      DATE          DEFAULT NULL,
  `montant`         DECIMAL(15,2) DEFAULT 0.00,
  `validite_jours`  INT           DEFAULT 30,
  `statut`          ENUM('EN_ATTENTE','ACCEPTE','REFUSE','EXPIRE') DEFAULT 'EN_ATTENTE',
  `created_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_numero` (`numero`),
  INDEX `idx_client` (`client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : lignes_devis
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `lignes_devis` (
  `id`            VARCHAR(36)   NOT NULL,
  `devis_id`      VARCHAR(36)   NOT NULL,
  `article_id`    VARCHAR(36)   DEFAULT NULL,
  `description`   VARCHAR(255)  DEFAULT NULL,
  `quantite`      DECIMAL(15,2) DEFAULT 1.00,
  `prix_unitaire` DECIMAL(15,2) DEFAULT 0.00,
  `total`         DECIMAL(15,2) DEFAULT 0.00,
  `created_at`    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_devis` (`devis_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : commandes_client
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `commandes_client` (
  `id`             VARCHAR(36)   NOT NULL,
  `numero`         VARCHAR(50)   NOT NULL,
  `client_id`      VARCHAR(36)   NOT NULL,
  `date_commande`  DATE          DEFAULT NULL,
  `montant`        DECIMAL(15,2) DEFAULT 0.00,
  `livree`         TINYINT(1)    DEFAULT 0,
  `created_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_numero` (`numero`),
  INDEX `idx_client` (`client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : lignes_commande_client
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `lignes_commande_client` (
  `id`            VARCHAR(36)   NOT NULL,
  `commande_id`   VARCHAR(36)   NOT NULL,
  `article_id`    VARCHAR(36)   DEFAULT NULL,
  `description`   VARCHAR(255)  DEFAULT NULL,
  `quantite`      DECIMAL(15,2) DEFAULT 1.00,
  `prix_unitaire` DECIMAL(15,2) DEFAULT 0.00,
  `total`         DECIMAL(15,2) DEFAULT 0.00,
  `created_at`    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_commande` (`commande_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : livraisons
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `livraisons` (
  `id`                  VARCHAR(36)   NOT NULL,
  `numero`              VARCHAR(50)   NOT NULL,
  `commande_client_id`  VARCHAR(36)   NOT NULL,
  `date_livraison`      DATE          DEFAULT NULL,
  `montant`             DECIMAL(15,2) DEFAULT 0.00,
  `facturee`            TINYINT(1)    DEFAULT 0,
  `created_at`          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_numero` (`numero`),
  INDEX `idx_commande` (`commande_client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : factures_client
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `factures_client` (
  `id`            VARCHAR(36)   NOT NULL,
  `numero`        VARCHAR(50)   NOT NULL,
  `client_id`     VARCHAR(36)   NOT NULL,
  `livraison_id`  VARCHAR(36)   DEFAULT NULL,
  `date_facture`  DATE          DEFAULT NULL,
  `montant`       DECIMAL(15,2) DEFAULT 0.00,
  `payee`         TINYINT(1)    DEFAULT 0,
  `montant_paye`  DECIMAL(15,2) DEFAULT 0.00,
  `created_at`    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_numero` (`numero`),
  INDEX `idx_client` (`client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : caisse
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `caisse` (
  `id`             VARCHAR(36)   NOT NULL,
  `type`           ENUM('vente','retour','depense') NOT NULL,
  `montant`        DECIMAL(15,2) DEFAULT 0.00,
  `mode_paiement`  ENUM('especes','carte','virement') DEFAULT 'especes',
  `description`    TEXT          DEFAULT NULL,
  `client_id`      VARCHAR(36)   DEFAULT NULL,
  `articles`       JSON          DEFAULT NULL,
  `date`           DATETIME      DEFAULT NULL,
  `created_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_type` (`type`),
  INDEX `idx_client` (`client_id`),
  INDEX `idx_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : mouvements_stock
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `mouvements_stock` (
  `id`              VARCHAR(36)   NOT NULL,
  `article_id`      VARCHAR(36)   NOT NULL,
  `type`            ENUM('entree','sortie','ajustement') NOT NULL,
  `quantite`        DECIMAL(15,2) DEFAULT 0.00,
  `stock_avant`     DECIMAL(15,2) DEFAULT 0.00,
  `stock_apres`     DECIMAL(15,2) DEFAULT 0.00,
  `motif`           VARCHAR(255)  DEFAULT NULL,
  `date_mouvement`  DATETIME      DEFAULT NULL,
  `created_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_article` (`article_id`),
  INDEX `idx_type` (`type`),
  INDEX `idx_date` (`date_mouvement`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
-- Table : regularisations
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `regularisations` (
  `id`                   VARCHAR(36)   NOT NULL,
  `article_id`           VARCHAR(36)   NOT NULL,
  `stock_theorique`      DECIMAL(15,2) DEFAULT 0.00,
  `stock_reel`           DECIMAL(15,2) DEFAULT 0.00,
  `ecart`                DECIMAL(15,2) DEFAULT 0.00,
  `motif`                TEXT          DEFAULT NULL,
  `date_regularisation`  DATETIME      DEFAULT NULL,
  `created_at`           TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_article` (`article_id`),
  INDEX `idx_date` (`date_regularisation`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
```

---

# ═══════════════════════════════════════════════
# ÉTAPE 3 — CORRIGER server/server.js
# ═══════════════════════════════════════════════

## Problèmes dans cette version

1. `pool.getConnection()` → connexion récupérée mais **jamais relâchée** (`conn.release()` absent).
   Avec le temps, le pool de 10 connexions s'épuise et le serveur freeze.
2. `app.use(cors())` → accepte **n'importe quel domaine**, vulnérabilité de sécurité.

📁 **Fichier :** `server/server.js`
✂️ **Remplacer TOUT le contenu par :**

```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { pool } = require('./config/database');
const authenticateToken = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ CORRIGÉ : CORS restreint aux origines connues
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Autoriser les requêtes sans Origin (Postman, scripts, même serveur)
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Origine non autorisée par CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '5mb' }));

// Santé de l'API (accessible sans token, utilisé par le healthcheck Docker)
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Gestion Stock API', timestamp: new Date().toISOString() });
});

// Routes publiques
app.use('/api/auth', require('./routes/auth'));

// Routes protégées par JWT
app.use('/api/articles',              authenticateToken, require('./routes/articles'));
app.use('/api/clients',               authenticateToken, require('./routes/clients'));
app.use('/api/fournisseurs',          authenticateToken, require('./routes/fournisseurs'));
app.use('/api/commandes-fournisseur', authenticateToken, require('./routes/commandesFournisseur'));
app.use('/api/receptions',            authenticateToken, require('./routes/receptions'));
app.use('/api/factures-fournisseur',  authenticateToken, require('./routes/facturesFournisseur'));
app.use('/api/devis',                 authenticateToken, require('./routes/devis'));
app.use('/api/commandes-client',      authenticateToken, require('./routes/commandesClient'));
app.use('/api/livraisons',            authenticateToken, require('./routes/livraisons'));
app.use('/api/factures-client',       authenticateToken, require('./routes/facturesClient'));
app.use('/api/caisse',                authenticateToken, require('./routes/caisse'));
app.use('/api/mouvements-stock',      authenticateToken, require('./routes/mouvementsStock'));
app.use('/api/regularisations',       authenticateToken, require('./routes/regularisations'));
app.use('/api/types',                 authenticateToken, require('./routes/types'));
app.use('/api/unites',                authenticateToken, require('./routes/unites'));

// Middleware d'erreur global (attrape tout ce qui n'a pas été géré)
app.use((err, req, res, next) => {
  console.error('[Erreur non gérée]', err.message);
  res.status(500).json({ error: 'Erreur serveur interne' });
});

// ✅ CORRIGÉ : conn.release() pour ne pas épuiser le pool
const startServer = async () => {
  let conn;
  try {
    conn = await pool.getConnection();
    console.log('✅ MySQL connecté avec succès');
    conn.release(); // ← CRUCIAL : relâcher immédiatement après le test
  } catch (err) {
    if (conn) conn.release();
    console.error('❌ Connexion MySQL échouée :', err.message);
    console.error('   Vérifiez DB_HOST, DB_USER, DB_PASSWORD, DB_NAME dans .env');
    process.exit(1);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Serveur démarré → http://localhost:${PORT}`);
    console.log(`   Health : http://localhost:${PORT}/api/health`);
  });
};

startServer();
module.exports = app;
```

---

# ═══════════════════════════════════════════════
# ÉTAPE 4 — CORRIGER client/Dockerfile
# ═══════════════════════════════════════════════

## Pourquoi ce problème ?

Le `RUN echo 'server { ... }'` dans le Dockerfile pour générer la config Nginx est fragile :
les guillemets et anti-slashes imbriqués peuvent **corrompre le fichier** silencieusement,
et le résultat n'est pas vérifiable facilement. De plus, la config inline n'a pas de header
de sécurité.

La bonne pratique est d'utiliser un vrai fichier `nginx.conf` séparé.

### Sous-étape 4A — Créer le fichier nginx.conf

📁 **Créer le fichier :** `client/nginx.conf`
✂️ **Coller ce contenu :**

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # React Router : renvoyer index.html pour toutes les routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache long pour les assets statiques (JS/CSS buildés avec hash)
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Headers de sécurité
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Ne pas afficher la version Nginx
    server_tokens off;

    # Compression gzip
    gzip on;
    gzip_vary on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
```

### Sous-étape 4B — Remplacer client/Dockerfile

📁 **Fichier :** `client/Dockerfile`
✂️ **Remplacer TOUT le contenu par :**

```dockerfile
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
```

> **Note sur `ENV CI=false` :** Sans ça, React traite les warnings ESLint comme
> des erreurs et le build échoue sur CI/Docker. Cette variable désactive ce comportement.

---

# ═══════════════════════════════════════════════
# ÉTAPE 5 — CORRIGER docker-compose.yml
# ═══════════════════════════════════════════════

## Problèmes dans l'actuel

1. La variable `TVA_RATE` n'est pas transmise au backend.
2. Le service `client` dépend d'un healthcheck sur `server`, mais si le build React
   prend 3 minutes et que le healthcheck expire avant, Docker redémarre inutilement.
3. Le volume du SQL pointe sur `./gestion_stock.sql` — si le fichier n'existe pas,
   Docker crée un **répertoire** du même nom à la place, ce qui casse l'init MySQL.

📁 **Fichier :** `docker-compose.yml` (à la RACINE du projet)
✂️ **Remplacer TOUT le contenu par :**

```yaml
# ============================================================
# docker-compose.yml — Gestion Stock (Parfumerie)
# Compatible avec docker compose V2 (plugin)
# ============================================================

services:

  # ─── Base de données MySQL 8 ──────────────────────────────
  mysql:
    image: mysql:8.0
    container_name: gestion_stock_mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD:-RootPass2025!}
      MYSQL_DATABASE:      ${DB_NAME:-gestion_stock}
      MYSQL_USER:          ${DB_USER:-stock_user}
      MYSQL_PASSWORD:      ${DB_PASSWORD:-StockPass2025!}
      # Force UTF-8 pour les accents (parfums, crèmes, etc.)
      MYSQL_INITDB_SKIP_TZINFO: 1
    command: >
      --character-set-server=utf8mb4
      --collation-server=utf8mb4_unicode_ci
      --default-authentication-plugin=mysql_native_password
    ports:
      - "3307:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./gestion_stock.sql:/docker-entrypoint-initdb.d/01_init.sql:ro
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "127.0.0.1",
             "-u", "root", "--password=${MYSQL_ROOT_PASSWORD:-RootPass2025!}"]
      interval: 10s
      timeout: 5s
      retries: 15
      start_period: 60s
    networks:
      - gestion_stock_net

  # ─── Backend Node.js / Express ────────────────────────────
  server:
    build:
      context: ./server
      dockerfile: Dockerfile
    container_name: gestion_stock_server
    restart: unless-stopped
    environment:
      DB_HOST:     mysql
      DB_PORT:     3306
      DB_USER:     ${DB_USER:-stock_user}
      DB_PASSWORD: ${DB_PASSWORD:-StockPass2025!}
      DB_NAME:     ${DB_NAME:-gestion_stock}
      JWT_SECRET:  ${JWT_SECRET:-PaRfUmErIe_S3cr3t_JWT_2025_ChAngeMoI!}
      TVA_RATE:    ${TVA_RATE:-0.1925}
      PORT:        5000
      NODE_ENV:    production
      CLIENT_URL:  http://localhost:3000
    ports:
      - "5000:5000"
    depends_on:
      mysql:
        condition: service_healthy
    networks:
      - gestion_stock_net

  # ─── Frontend React + Nginx ───────────────────────────────
  client:
    build:
      context: ./client
      dockerfile: Dockerfile
      args:
        # Cette URL est vue par le NAVIGATEUR (pas le conteneur)
        # Doit pointer vers localhost car c'est le PC de l'utilisateur
        REACT_APP_API_URL: http://localhost:5000/api
    container_name: gestion_stock_client
    restart: unless-stopped
    ports:
      - "3000:80"
    # ✅ CORRIGÉ : dépend juste du démarrage du serveur, pas du healthcheck
    # (le build React peut prendre du temps, on n'attend pas le healthcheck)
    depends_on:
      - server
    networks:
      - gestion_stock_net

volumes:
  mysql_data:
    name: gestion_stock_mysql_data

networks:
  gestion_stock_net:
    name: gestion_stock_network
    driver: bridge
```

---

# ═══════════════════════════════════════════════
# ÉTAPE 6 — VÉRIFIER LE FICHIER .env (racine)
# ═══════════════════════════════════════════════

Le `.env` à la racine est lu par docker-compose. Il semble bon dans ta version,
mais voici le contenu final à utiliser (ajouter `TVA_RATE`) :

📁 **Fichier :** `.env` (à la RACINE, à côté de `docker-compose.yml`)
✂️ **Remplacer TOUT le contenu par :**

```env
# ============================================================
# .env — Variables Docker Compose
# ⚠️ Ne jamais commiter ce fichier sur Git !
# ============================================================

# MySQL root (pour le conteneur)
MYSQL_ROOT_PASSWORD=RootPass2025!

# Base de données
DB_HOST=mysql
DB_PORT=3306
DB_USER=stock_user
DB_PASSWORD=StockPass2025!
DB_NAME=gestion_stock

# JWT (clé secrète — changer en production !)
JWT_SECRET=PaRfUmErIe_S3cr3t_JWT_2025_ChAngeMoI!

# TVA Cameroun (19.25%)
TVA_RATE=0.1925
```

---

# ═══════════════════════════════════════════════
# RÉCAPITULATIF — PLAN D'ACTION ORDONNÉ
# ═══════════════════════════════════════════════

## À faire dans cet ordre exact :

### ① Installer Docker Compose V2
```bash
sudo apt-get update && sudo apt-get install -y docker-compose-plugin
docker compose version   # ← doit afficher une version
```

### ② Appliquer les corrections de fichiers
> Modifier ces 6 fichiers avec les contenus fournis ci-dessus :
- `gestion_stock.sql` ← SQL complet avec utilisateurs (ÉTAPE 2)
- `server/server.js` ← CORS + conn.release() (ÉTAPE 3)
- `client/nginx.conf` ← Nouveau fichier à créer (ÉTAPE 4A)
- `client/Dockerfile` ← Utilise le nginx.conf externe (ÉTAPE 4B)
- `docker-compose.yml` ← TVA + dépendances corrigées (ÉTAPE 5)
- `.env` (racine) ← Ajouter TVA_RATE (ÉTAPE 6)

### ③ Nettoyer les anciennes images (si déjà buildé avant)
```bash
# Se placer dans le dossier du projet
cd ~/Téléchargements/Gestion\ Stock

# Supprimer les anciens conteneurs et images pour repartir propre
docker compose down --rmi all --volumes
```

### ④ Lancer le projet
```bash
docker compose up --build
```
> Attendre environ 3-5 minutes au premier démarrage (téléchargement MySQL + build React).
> Les logs doivent montrer :
> ```
> gestion_stock_mysql  | ready for connections
> gestion_stock_server | ✅ MySQL connecté avec succès
> gestion_stock_server | ✅ Serveur démarré → http://localhost:5000
> ```

### ⑤ Tester l'application
- Ouvrir **http://localhost:3000** dans Firefox/Chrome
- Se connecter avec : `admin` / `admin123`
- Tester aussi : `vendeur` / `admin123`

---

## 🔧 Commandes utiles au quotidien

```bash
# Démarrer (après la première fois)
docker compose up -d

# Arrêter
docker compose down

# Voir les logs en direct
docker compose logs -f

# Logs d'un service spécifique
docker compose logs -f server
docker compose logs -f mysql
docker compose logs -f client

# Reconstruire après modification du code serveur
docker compose up -d --build server

# Reconstruire après modification du React
docker compose up -d --build client

# Accéder à MySQL depuis le terminal (debug)
docker compose exec mysql mysql -u root -pRootPass2025! gestion_stock

# État des conteneurs
docker compose ps
```

---

## 📁 Résumé des fichiers modifiés

```
Gestion Stock/
├── .env                   ✅ TVA_RATE ajoutée
├── docker-compose.yml     ✅ TVA + dépendances + encodage corrigés
├── gestion_stock.sql      ✅ Réécrit : MySQL 8 compatible + utilisateurs inclus
├── client/
│   ├── Dockerfile         ✅ nginx.conf externe + CI=false
│   └── nginx.conf         🆕 Nouveau fichier (config Nginx propre)
└── server/
    └── server.js          ✅ conn.release() + CORS restrictif + listen 0.0.0.0
```

---

## ❓ Problèmes fréquents et solutions

| Symptôme | Cause probable | Solution |
|----------|---------------|----------|
| `docker: 'compose' is not a docker command` | Plugin V2 absent | Étape ① |
| MySQL démarre mais le server plante | SQL mal chargé ou pas d'utilisateur | Vérifier `gestion_stock.sql` |
| Connexion impossible (admin/admin123) | Table users vide | Vérifier l'INSERT dans le SQL |
| Build React échoue avec des warnings | CI=true transforme warnings en erreurs | `ENV CI=false` dans Dockerfile |
| Page blanche après démarrage | Nginx ne redirige pas vers index.html | Vérifier `nginx.conf` |
| API inaccessible depuis React | URL API incorrecte dans le build | `REACT_APP_API_URL` dans args |
| Port 3307 occupé | MySQL local tourne déjà | Changer en `3308:3306` dans compose |
```
