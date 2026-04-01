// localStorage service for CommandeFournisseur
class CommandeFournisseurService {
  static STORAGE_KEY = 'gestion_stock_commandes_fournisseur';

  static getAll() {
    const commandes = localStorage.getItem(this.STORAGE_KEY);
    return commandes ? JSON.parse(commandes) : [];
  }

  static getById(id) {
    const commandes = this.getAll();
    return commandes.find(cmd => cmd.id === id);
  }

  static create(commande) {
    const commandes = this.getAll();
    const newCommande = {
      ...commande,
      id: Date.now().toString(),
      numero: `CF-${Date.now()}`,
      dateCreation: new Date().toISOString(),
      statut: 'EN_ATTENTE', // EN_ATTENTE, CONFIRMEE, RECEPTIONNEE, ANNULEE
      lignes: commande.lignes || [],
      totalHT: 0,
      totalTTC: 0,
      totalTVA: 0,
    };

    // Calculer les totaux
    this.calculerTotaux(newCommande);

    commandes.push(newCommande);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(commandes));
    return newCommande;
  }

  static update(id, updates) {
    const commandes = this.getAll();
    const index = commandes.findIndex(cmd => cmd.id === id);
    if (index !== -1) {
      commandes[index] = { ...commandes[index], ...updates };
      this.calculerTotaux(commandes[index]);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(commandes));
      return commandes[index];
    }
    return null;
  }

  static delete(id) {
    const commandes = this.getAll();
    const filteredCommandes = commandes.filter(cmd => cmd.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredCommandes));
    return true;
  }

  static calculerTotaux(commande) {
    let totalHT = 0;
    commande.lignes.forEach(ligne => {
      ligne.totalHT = ligne.quantite * ligne.prixUnitaireHT;
      totalHT += ligne.totalHT;
    });

    commande.totalHT = totalHT;
    commande.totalTVA = totalHT * 0.20; // TVA 20%
    commande.totalTTC = commande.totalHT + commande.totalTVA;
  }

  static getNonReceptionnees() {
    return this.getAll().filter(cmd => cmd.statut === 'CONFIRMEE');
  }
}

export default CommandeFournisseurService;