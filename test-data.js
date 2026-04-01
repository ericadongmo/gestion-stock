// Script pour créer des données de test
// À exécuter dans la console du navigateur

// 1. Créer un fournisseur de test
const fournisseurTest = {
  nom: "Parfums du Cameroun",
  email: "contact@parfumscameroun.cm",
  telephone: "699123456",
  adresse: "Douala, Cameroun"
};
localStorage.setItem('gestion_stock_fournisseurs', JSON.stringify([fournisseurTest]));

// 2. Créer un article de test
const articleTest = {
  reference: "PARF001",
  nom: "Eau de Parfum Chanel N°5",
  prixAchat: 25000,
  prixVente: 45000,
  uniteMesure: "flacon",
  stock: 50,
  seuilAlerte: 10
};
localStorage.setItem('gestion_stock_articles', JSON.stringify([articleTest]));

// 3. Créer une commande fournisseur CONFIRMEE
const commandeTest = {
  id: "1",
  numero: "CF-1234567890",
  fournisseurId: "1", // ID du fournisseur créé
  dateCreation: new Date().toISOString(),
  statut: "CONFIRMEE", // Important: doit être CONFIRMEE pour apparaître dans les réceptions
  lignes: [{
    articleId: "1", // ID de l'article créé
    quantite: 20,
    prixUnitaireHT: 25000,
    totalHT: 500000
  }],
  totalHT: 500000,
  totalTVA: 100000,
  totalTTC: 600000
};
localStorage.setItem('gestion_stock_commandes_fournisseur', JSON.stringify([commandeTest]));

// 4. Créer une réception non facturée
const receptionTest = {
  id: "1",
  numero: "REC-1234567890",
  fournisseurId: "1",
  commandeId: "1",
  dateReception: new Date().toISOString(),
  statut: "RECEPTIONNEE", // Important: doit être RECEPTIONNEE pour apparaître dans les factures
  lignes: [{
    articleId: "1",
    quantiteRecue: 20,
    prixUnitaireHT: 25000,
    totalHT: 500000
  }],
  totalHT: 500000,
  totalTVA: 100000,
  totalTTC: 600000
};
localStorage.setItem('gestion_stock_receptions', JSON.stringify([receptionTest]));

console.log("Données de test créées ! Rafraîchissez la page pour voir les changements.");