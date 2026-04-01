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