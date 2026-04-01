// localStorage service for Livraison
class LivraisonService {
  static STORAGE_KEY = 'gestion_stock_livraisons';

  static getAll() {
    const livraisons = localStorage.getItem(this.STORAGE_KEY);
    return livraisons ? JSON.parse(livraisons) : [];
  }

  static getById(id) {
    const livraisons = this.getAll();
    return livraisons.find(livraison => livraison.id === id);
  }

  static getNonFacturees() {
    return this.getAll().filter(livraison => !livraison.facturee);
  }

  static create(livraison) {
    const allLivraisons = this.getAll();
    const newLivraison = {
      ...livraison,
      id: Date.now().toString(),
      facturee: livraison.facturee || false,
      dateLivraison: new Date().toISOString(),
      montant: parseFloat(livraison.montant) || 0
    };
    allLivraisons.push(newLivraison);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allLivraisons));
    return newLivraison;
  }

  static update(id, updates) {
    const allLivraisons = this.getAll();
    const index = allLivraisons.findIndex(livraison => livraison.id === id);
    if (index !== -1) {
      allLivraisons[index] = {
        ...allLivraisons[index],
        ...updates,
        montant: parseFloat(updates.montant) || allLivraisons[index].montant
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allLivraisons));
      return allLivraisons[index];
    }
    return null;
  }

  static delete(id) {
    const allLivraisons = this.getAll();
    const filteredLivraisons = allLivraisons.filter(livraison => livraison.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredLivraisons));
    return true;
  }
}

export default LivraisonService;