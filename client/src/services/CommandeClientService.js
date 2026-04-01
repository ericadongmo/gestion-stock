// localStorage service for CommandeClient
class CommandeClientService {
  static STORAGE_KEY = 'gestion_stock_commandes_client';

  static getAll() {
    const commandes = localStorage.getItem(this.STORAGE_KEY);
    return commandes ? JSON.parse(commandes) : [];
  }

  static getById(id) {
    const commandes = this.getAll();
    return commandes.find(commande => commande.id === id);
  }

  static getNonLivrees() {
    return this.getAll().filter(commande => !commande.livree);
  }

  static create(commande) {
    const allCommandes = this.getAll();
    const newCommande = {
      ...commande,
      id: Date.now().toString(),
      livree: commande.livree || false,
      dateCommande: new Date().toISOString(),
      montant: parseFloat(commande.montant) || 0
    };
    allCommandes.push(newCommande);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allCommandes));
    return newCommande;
  }

  static update(id, updates) {
    const allCommandes = this.getAll();
    const index = allCommandes.findIndex(commande => commande.id === id);
    if (index !== -1) {
      allCommandes[index] = {
        ...allCommandes[index],
        ...updates,
        montant: parseFloat(updates.montant) || allCommandes[index].montant
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allCommandes));
      return allCommandes[index];
    }
    return null;
  }

  static delete(id) {
    const allCommandes = this.getAll();
    const filteredCommandes = allCommandes.filter(commande => commande.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredCommandes));
    return true;
  }
}

export default CommandeClientService;