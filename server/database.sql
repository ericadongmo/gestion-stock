-- ============================================
-- Base de données : Gestion Stock
-- Created: 2024
-- ============================================

-- Créer la base de données
CREATE DATABASE IF NOT EXISTS gestion_stock;
USE gestion_stock;

-- ============================================
-- Table : types_article
-- ============================================
CREATE TABLE IF NOT EXISTS types_article (
  id VARCHAR(36) PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : unites_mesure
-- ============================================
CREATE TABLE IF NOT EXISTS unites_mesure (
  id VARCHAR(36) PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  abrege VARCHAR(10),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : clients
-- ============================================
CREATE TABLE IF NOT EXISTS clients (
  id VARCHAR(36) PRIMARY KEY,
  nom VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telephone VARCHAR(50),
  adresse TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : fournisseurs
-- ============================================
CREATE TABLE IF NOT EXISTS fournisseurs (
  id VARCHAR(36) PRIMARY KEY,
  nom VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telephone VARCHAR(50),
  adresse TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : articles
-- ============================================
CREATE TABLE IF NOT EXISTS articles (
  id VARCHAR(36) PRIMARY KEY,
  reference VARCHAR(50) NOT NULL,
  nom VARCHAR(255) NOT NULL,
  type_article VARCHAR(100),
  prix_achat DECIMAL(15, 2) DEFAULT 0,
  prix_vente DECIMAL(15, 2) DEFAULT 0,
  stock DECIMAL(15, 2) DEFAULT 0,
  seuil_alerte DECIMAL(15, 2) DEFAULT 0,
  unite_mesure VARCHAR(50),
  fournisseur_id VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reference (reference),
  INDEX idx_type (type_article),
  INDEX idx_fournisseur (fournisseur_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user') DEFAULT 'user',
  permissions JSON,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : commandes_fournisseur
-- ============================================
CREATE TABLE IF NOT EXISTS commandes_fournisseur (
  id VARCHAR(36) PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  fournisseur_id VARCHAR(36) NOT NULL,
  statut ENUM('EN_ATTENTE', 'CONFIRMEE', 'RECEPTIONNEE', 'ANNULEE') DEFAULT 'EN_ATTENTE',
  date_commande DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_numero (numero),
  INDEX idx_fournisseur (fournisseur_id),
  INDEX idx_statut (statut)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : lignes_commande_fournisseur
-- ============================================
CREATE TABLE IF NOT EXISTS lignes_commande_fournisseur (
  id VARCHAR(36) PRIMARY KEY,
  commande_id VARCHAR(36) NOT NULL,
  article_id VARCHAR(36) NOT NULL,
  quantite DECIMAL(15, 2) DEFAULT 1,
  prix_unitaire_ht DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_commande (commande_id),
  INDEX idx_article (article_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : receptions
-- ============================================
CREATE TABLE IF NOT EXISTS receptions (
  id VARCHAR(36) PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  commande_id VARCHAR(36),
  fournisseur_id VARCHAR(36) NOT NULL,
  date_reception DATE,
  statut ENUM('RECEPTIONNEE', 'FACTUREE') DEFAULT 'RECEPTIONNEE',
  total_ht DECIMAL(15, 2) DEFAULT 0,
  total_tva DECIMAL(15, 2) DEFAULT 0,
  total_ttc DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_numero (numero),
  INDEX idx_fournisseur (fournisseur_id),
  INDEX idx_commande (commande_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : lignes_reception
-- ============================================
CREATE TABLE IF NOT EXISTS lignes_reception (
  id VARCHAR(36) PRIMARY KEY,
  reception_id VARCHAR(36) NOT NULL,
  article_id VARCHAR(36) NOT NULL,
  quantite_recue DECIMAL(15, 2) DEFAULT 0,
  prix_unitaire_ht DECIMAL(15, 2) DEFAULT 0,
  total_ht DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_reception (reception_id),
  INDEX idx_article (article_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : factures_fournisseur
-- ============================================
CREATE TABLE IF NOT EXISTS factures_fournisseur (
  id VARCHAR(36) PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  reception_id VARCHAR(36) NOT NULL,
  fournisseur_id VARCHAR(36) NOT NULL,
  numero_facture_fournisseur VARCHAR(50),
  date_facture DATE,
  date_echeance DATE,
  total_ht DECIMAL(15, 2) DEFAULT 0,
  total_tva DECIMAL(15, 2) DEFAULT 0,
  total_ttc DECIMAL(15, 2) DEFAULT 0,
  montant_paye DECIMAL(15, 2) DEFAULT 0,
  montant_restant DECIMAL(15, 2) DEFAULT 0,
  statut ENUM('NON_PAYEE', 'PAYEE_PARTIELLEMENT', 'PAYEE') DEFAULT 'NON_PAYEE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_numero (numero),
  INDEX idx_fournisseur (fournisseur_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : paiements_fournisseur
-- ============================================
CREATE TABLE IF NOT EXISTS paiements_fournisseur (
  id VARCHAR(36) PRIMARY KEY,
  facture_id VARCHAR(36) NOT NULL,
  montant DECIMAL(15, 2) DEFAULT 0,
  mode_paiement ENUM('VIREMENT', 'CHEQUE', 'ESPECES', 'CARTE') DEFAULT 'ESPECES',
  reference VARCHAR(255),
  date_paiement DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_facture (facture_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : devis
-- ============================================
CREATE TABLE IF NOT EXISTS devis (
  id VARCHAR(36) PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  client_id VARCHAR(36),
  date_devis DATE,
  montant DECIMAL(15, 2) DEFAULT 0,
  validite_jours INT DEFAULT 30,
  statut ENUM('EN_ATTENTE', 'ACCEPTE', 'REFUSE', 'EXPIRE') DEFAULT 'EN_ATTENTE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_numero (numero),
  INDEX idx_client (client_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : lignes_devis
-- ============================================
CREATE TABLE IF NOT EXISTS lignes_devis (
  id VARCHAR(36) PRIMARY KEY,
  devis_id VARCHAR(36) NOT NULL,
  article_id VARCHAR(36),
  description VARCHAR(255),
  quantite DECIMAL(15, 2) DEFAULT 1,
  prix_unitaire DECIMAL(15, 2) DEFAULT 0,
  total DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_devis (devis_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : commandes_client
-- ============================================
CREATE TABLE IF NOT EXISTS commandes_client (
  id VARCHAR(36) PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  client_id VARCHAR(36) NOT NULL,
  date_commande DATE,
  montant DECIMAL(15, 2) DEFAULT 0,
  livree BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_numero (numero),
  INDEX idx_client (client_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : lignes_commande_client
-- ============================================
CREATE TABLE IF NOT EXISTS lignes_commande_client (
  id VARCHAR(36) PRIMARY KEY,
  commande_id VARCHAR(36) NOT NULL,
  article_id VARCHAR(36),
  description VARCHAR(255),
  quantite DECIMAL(15, 2) DEFAULT 1,
  prix_unitaire DECIMAL(15, 2) DEFAULT 0,
  total DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_commande (commande_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : livraisons
-- ============================================
CREATE TABLE IF NOT EXISTS livraisons (
  id VARCHAR(36) PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  commande_client_id VARCHAR(36) NOT NULL,
  date_livraison DATE,
  montant DECIMAL(15, 2) DEFAULT 0,
  facturee BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_numero (numero),
  INDEX idx_commande (commande_client_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : factures_client
-- ============================================
CREATE TABLE IF NOT EXISTS factures_client (
  id VARCHAR(36) PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  client_id VARCHAR(36) NOT NULL,
  livraison_id VARCHAR(36),
  date_facture DATE,
  montant DECIMAL(15, 2) DEFAULT 0,
  payee BOOLEAN DEFAULT FALSE,
  montant_paye DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_numero (numero),
  INDEX idx_client (client_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : caisse
-- ============================================
CREATE TABLE IF NOT EXISTS caisse (
  id VARCHAR(36) PRIMARY KEY,
  type ENUM('vente', 'retour', 'depense') NOT NULL,
  montant DECIMAL(15, 2) DEFAULT 0,
  mode_paiement ENUM('especes', 'carte', 'virement') DEFAULT 'especes',
  description TEXT,
  client_id VARCHAR(36),
  articles JSON,
  date DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_type (type),
  INDEX idx_client (client_id),
  INDEX idx_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : mouvements_stock
-- ============================================
CREATE TABLE IF NOT EXISTS mouvements_stock (
  id VARCHAR(36) PRIMARY KEY,
  article_id VARCHAR(36) NOT NULL,
  type ENUM('entree', 'sortie', 'ajustement') NOT NULL,
  quantite DECIMAL(15, 2) DEFAULT 0,
  stock_avant DECIMAL(15, 2) DEFAULT 0,
  stock_apres DECIMAL(15, 2) DEFAULT 0,
  motif VARCHAR(255),
  date_mouvement DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_article (article_id),
  INDEX idx_type (type),
  INDEX idx_date (date_mouvement)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : regularisations
-- ============================================
CREATE TABLE IF NOT EXISTS regularisations (
  id VARCHAR(36) PRIMARY KEY,
  article_id VARCHAR(36) NOT NULL,
  stock_theorique DECIMAL(15, 2) DEFAULT 0,
  stock_reel DECIMAL(15, 2) DEFAULT 0,
  ecart DECIMAL(15, 2) DEFAULT 0,
  motif TEXT,
  date_regularisation DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_article (article_id),
  INDEX idx_date (date_regularisation)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Données de seed (exemples)
-- ============================================

-- Types d'articles
INSERT INTO types_article (id, nom) VALUES
('type-001', 'Parfums'),
('type-002', 'Maquillage'),
('type-003', 'Soins'),
('type-004', 'Accessoires'),
('type-005', 'Hygiène');

-- Unités de mesure
INSERT INTO unites_mesure (id, nom, abrege) VALUES
('unite-001', 'Unité', 'u'),
('unite-002', 'Ml', 'ml'),
('unite-003', 'G', 'g'),
('unite-004', 'Kg', 'kg'),
('unite-005', 'L', 'l'),
('unite-006', 'Boîte', 'bx'),
('unite-007', 'Flacon', 'fl'),
('unite-008', 'Tube', 'tb');

-- Users par défaut (mot de pass: password123)
INSERT INTO users (id, username, password, role, permissions) VALUES
('user-001', 'admin', '$2a$10$XQxBtZmXEQxMJQO3QQX0XuPZ.P7G3XQQ0XuPZ.P7G3XQQ0XuPZ.P7', 'admin', '{"all": true}'),
('user-002', 'user', '$2a$10$XQxBtZmXEQxMJQO3QQX0XuPZ.P7G3XQQ0XuPZ.P7G3XQQ0XuPZ.P7', 'user', '{"articles_read": true, "clients_read": true, "caisse": true}');

-- Clients exemples
INSERT INTO clients (id, nom, telephone) VALUES
('cli-001', 'Client Divers 1', '01 23 45 67 89'),
('cli-002', 'Client Divers 2', '01 23 45 67 90'),
('cli-003', 'Client Divers 3', '01 23 45 67 91');

-- Fournisseurs exemples
INSERT INTO fournisseurs (id, nom, email, telephone) VALUES
('four-001', 'Fournisseur Parfums SARL', 'contact@fournisseur1.com', '01 11 11 11 11'),
('four-002', 'Cosmétiques Plus', 'contact@fournisseur2.com', '01 22 22 22 22');

-- Articles exemples
INSERT INTO articles (id, reference, nom, type_article, prix_achat, prix_vente, stock, seuil_alerte, unite_mesure) VALUES
('art-001', 'PERF001', 'Parfum Fleur d''Hiver', 'type-001', 45.00, 89.00, 50, 10, 'unite-001'),
('art-002', 'PERF002', 'Parfum Eau Fraîche', 'type-001', 35.00, 69.00, 30, 5, 'unite-001'),
('art-003', 'MAQ001', 'Rouge à lèvres Longue Tenue', 'type-002', 8.00, 19.00, 100, 20, 'unite-001'),
('art-004', 'MAQ002', 'Mascara Volume Extrême', 'type-002', 6.00, 15.00, 80, 15, 'unite-001'),
('art-005', 'SOIN001', 'Crème Hydratante Jour', 'type-003', 12.00, 29.00, 60, 10, 'unite-001'),
('art-006', 'SOIN002', 'Sérum Vitaminé', 'type-003', 18.00, 45.00, 40, 8, 'unite-001'),
('art-007', 'ACC001', 'Pinceau Maillage Professionnel', 'type-004', 5.00, 12.00, 50, 10, 'unite-001'),
('art-008', 'HYG001', 'Gel Hydroalcoolique 500ml', 'type-005', 2.00, 5.00, 200, 50, 'unite-001');

-- ============================================
-- Fin du script SQL
-- ============================================
