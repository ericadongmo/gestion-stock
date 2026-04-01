require('dotenv').config();
const db = require('./database');

const createTables = async () => {
  try {
    console.log('Creating database tables...');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Articles table created');

    await db.query(`
      CREATE TABLE IF NOT EXISTS clients (
        id VARCHAR(36) PRIMARY KEY,
        nom VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        telephone VARCHAR(50),
        adresse TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Clients table created');

    await db.query(`
      CREATE TABLE IF NOT EXISTS fournisseurs (
        id VARCHAR(36) PRIMARY KEY,
        nom VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        telephone VARCHAR(50),
        adresse TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Fournisseurs table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Commandes Fournisseur table created');

    await db.query(`
      CREATE TABLE IF NOT EXISTS lignes_commande_fournisseur (
        id VARCHAR(36) PRIMARY KEY,
        commande_id VARCHAR(36) NOT NULL,
        article_id VARCHAR(36) NOT NULL,
        quantite DECIMAL(15, 2) DEFAULT 1,
        prix_unitaire_ht DECIMAL(15, 2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_commande (commande_id),
        INDEX idx_article (article_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Lignes Commande Fournisseur table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Réceptions table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Lignes Reception table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Factures Fournisseur table created');

    await db.query(`
      CREATE TABLE IF NOT EXISTS paiements_fournisseur (
        id VARCHAR(36) PRIMARY KEY,
        facture_id VARCHAR(36) NOT NULL,
        montant DECIMAL(15, 2) DEFAULT 0,
        mode_paiement ENUM('VIREMENT', 'CHEQUE', 'ESPECES', 'CARTE') DEFAULT 'ESPECES',
        reference VARCHAR(255),
        date_paiement DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_facture (facture_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Paiements Fournisseur table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Devis table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Lignes Devis table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Commandes Client table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Lignes Commande Client table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Livraisons table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Factures Client table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Caisse table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Mouvement Stock table created');

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Régularisations table created');

    await db.query(`
      CREATE TABLE IF NOT EXISTS types_article (
        id VARCHAR(36) PRIMARY KEY,
        nom VARCHAR(100) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Types Article table created');

    await db.query(`
      CREATE TABLE IF NOT EXISTS unites_mesure (
        id VARCHAR(36) PRIMARY KEY,
        nom VARCHAR(50) NOT NULL,
        abrege VARCHAR(10),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Unites Mesure table created');

    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'user') DEFAULT 'user',
        permissions JSON,
        active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ Users table created');

    console.log('\n✓ All tables created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
};

createTables();
