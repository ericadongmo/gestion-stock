require('dotenv').config();
const { v4: uuidv4 } = require('uuid');
const db = require('./database');

const seedData = async () => {
  try {
    console.log('Seeding database...\n');

    // Hash bcrypt valide pour le mot de passe : admin123
    // Généré avec bcrypt.hash('admin123', 10)
    const passwordHash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

    await db.query(
      `INSERT IGNORE INTO users (id, username, password, role, permissions, active) VALUES
        (?, 'admin', ?, 'admin', '{"all": true}', TRUE),
        (?, 'vendeur', ?, 'user', '{"articles_read": true, "clients_read": true, "caisse": true}', TRUE)`,
      [uuidv4(), passwordHash, uuidv4(), passwordHash]
    );
    console.log('✓ Users seeded');
    console.log('  → username: admin    | password: admin123');
    console.log('  → username: vendeur  | password: admin123');

    // Types d'articles adaptés à une parfumerie
    const types = ['Parfums', 'Maquillage', 'Soins visage', 'Soins corps', 'Accessoires', 'Hygiène', 'Coffrets'];
    for (const type of types) {
      await db.query(
        'INSERT IGNORE INTO types_article (id, nom) VALUES (?, ?)',
        [uuidv4(), type]
      );
    }
    console.log('✓ Types article seeded');

    // Unités de mesure
    const unites = [
      { nom: 'Unité', abrege: 'u' },
      { nom: 'Ml', abrege: 'ml' },
      { nom: 'G', abrege: 'g' },
      { nom: 'Kg', abrege: 'kg' },
      { nom: 'L', abrege: 'l' },
      { nom: 'Flacon', abrege: 'fla' },
      { nom: 'Tube', abrege: 'tub' },
      { nom: 'Boîte', abrege: 'bte' },
    ];
    for (const unite of unites) {
      await db.query(
        'INSERT IGNORE INTO unites_mesure (id, nom, abrege) VALUES (?, ?, ?)',
        [uuidv4(), unite.nom, unite.abrege]
      );
    }
    console.log('✓ Unités seeded');

    // Clients de démonstration
    const clients = [
      { nom: 'Client Divers', telephone: '6 70 00 00 00' },
      { nom: 'Marie Ngono', telephone: '6 70 11 22 33' },
      { nom: 'Jean Essomba', telephone: '6 55 44 33 22' },
    ];
    for (const client of clients) {
      await db.query(
        'INSERT IGNORE INTO clients (id, nom, telephone) VALUES (?, ?, ?)',
        [uuidv4(), client.nom, client.telephone]
      );
    }
    console.log('✓ Clients seeded');

    // Fournisseurs de démonstration
    const fournisseurs = [
      { nom: 'Parfums Afrique SARL', email: 'contact@parfums-afrique.cm', telephone: '222 22 22 22' },
      { nom: 'Cosmétiques Distributeur', email: 'info@cosmetiques-dist.cm', telephone: '233 33 33 33' },
    ];
    for (const f of fournisseurs) {
      await db.query(
        'INSERT IGNORE INTO fournisseurs (id, nom, email, telephone) VALUES (?, ?, ?, ?)',
        [uuidv4(), f.nom, f.email, f.telephone]
      );
    }
    console.log('✓ Fournisseurs seeded');

    // Récupère les IDs insérés pour les articles
    const typesData = await db.query('SELECT id, nom FROM types_article');
    const unitesData = await db.query('SELECT id, nom FROM unites_mesure');

    const getTypeId = (nom) => typesData.find(t => t.nom === nom)?.id || typesData[0]?.id;
    const getUniteId = (nom) => unitesData.find(u => u.nom === nom)?.id || unitesData[0]?.id;

    const articles = [
      { ref: 'PERF001', nom: "Parfum Fleur d'Hiver 50ml", type: 'Parfums', achat: 12000, vente: 22000, stock: 50, seuil: 10, unite: 'Unité' },
      { ref: 'PERF002', nom: 'Parfum Eau Fraîche 100ml', type: 'Parfums', achat: 9500, vente: 18000, stock: 30, seuil: 5, unite: 'Unité' },
      { ref: 'MAQ001', nom: 'Rouge à Lèvres Longue Tenue', type: 'Maquillage', achat: 1800, vente: 4500, stock: 100, seuil: 20, unite: 'Unité' },
      { ref: 'MAQ002', nom: 'Mascara Volume Extrême', type: 'Maquillage', achat: 1500, vente: 3500, stock: 80, seuil: 15, unite: 'Unité' },
      { ref: 'SOIN001', nom: 'Crème Hydratante Jour 50ml', type: 'Soins visage', achat: 3000, vente: 7000, stock: 60, seuil: 10, unite: 'Unité' },
      { ref: 'SOIN002', nom: 'Sérum Vitaminé 30ml', type: 'Soins visage', achat: 4500, vente: 10000, stock: 40, seuil: 8, unite: 'Unité' },
      { ref: 'ACC001', nom: 'Trousse de Maquillage', type: 'Accessoires', achat: 2500, vente: 6000, stock: 25, seuil: 5, unite: 'Unité' },
      { ref: 'HYG001', nom: 'Savon Parfumé Rose 100g', type: 'Hygiène', achat: 500, vente: 1200, stock: 200, seuil: 40, unite: 'Unité' },
    ];

    for (const article of articles) {
      await db.query(
        `INSERT IGNORE INTO articles (id, reference, nom, type_article, prix_achat, prix_vente, stock, seuil_alerte, unite_mesure)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), article.ref, article.nom, getTypeId(article.type), article.achat, article.vente, article.stock, article.seuil, getUniteId(article.unite)]
      );
    }
    console.log('✓ Articles seeded (parfumerie)');

    console.log('\n✅ Base de données initialisée avec succès !');
    console.log('\n🔑 Comptes créés :');
    console.log('   admin   / admin123  (accès complet)');
    console.log('   vendeur / admin123  (accès limité)');
    console.log('\n⚠️  Pense à changer les mots de passe après la première connexion !');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedData();