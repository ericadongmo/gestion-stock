// localStorage service for Fournisseurs
class FournisseurService {
  static STORAGE_KEY = 'gestion_stock_fournisseurs';

  static getAll() {
    const fournisseurs = localStorage.getItem(this.STORAGE_KEY);
    return fournisseurs ? JSON.parse(fournisseurs) : [];
  }

  static getById(id) {
    const fournisseurs = this.getAll();
    return fournisseurs.find(fournisseur => fournisseur.id === id);
  }

  static create(fournisseur) {
    const fournisseurs = this.getAll();
    const newFournisseur = {
      ...fournisseur,
      id: Date.now().toString(), // Simple ID generation
      historiqueVentes: []
    };
    fournisseurs.push(newFournisseur);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(fournisseurs));
    return newFournisseur;
  }

  static update(id, updates) {
    const fournisseurs = this.getAll();
    const index = fournisseurs.findIndex(fournisseur => fournisseur.id === id);
    if (index !== -1) {
      fournisseurs[index] = { ...fournisseurs[index], ...updates };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(fournisseurs));
      return fournisseurs[index];
    }
    return null;
  }

  static delete(id) {
    const fournisseurs = this.getAll();
    const filteredFournisseurs = fournisseurs.filter(fournisseur => fournisseur.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredFournisseurs));
    return true;
  }
}

export default FournisseurService;