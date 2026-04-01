// localStorage service for Devis
class DevisService {
  static STORAGE_KEY = 'gestion_stock_devis';

  static getAll() {
    const devis = localStorage.getItem(this.STORAGE_KEY);
    return devis ? JSON.parse(devis) : [];
  }

  static getById(id) {
    const devis = this.getAll();
    return devis.find(devis => devis.id === id);
  }

  static getEnCours() {
    return this.getAll().filter(devis => devis.status === 'en_cours');
  }

  static create(devis) {
    const allDevis = this.getAll();
    const newDevis = {
      ...devis,
      id: Date.now().toString(),
      status: devis.status || 'en_cours',
      dateCreation: new Date().toISOString(),
      montant: parseFloat(devis.montant) || 0
    };
    allDevis.push(newDevis);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allDevis));
    return newDevis;
  }

  static update(id, updates) {
    const allDevis = this.getAll();
    const index = allDevis.findIndex(devis => devis.id === id);
    if (index !== -1) {
      allDevis[index] = {
        ...allDevis[index],
        ...updates,
        montant: parseFloat(updates.montant) || allDevis[index].montant
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allDevis));
      return allDevis[index];
    }
    return null;
  }

  static delete(id) {
    const allDevis = this.getAll();
    const filteredDevis = allDevis.filter(devis => devis.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredDevis));
    return true;
  }
}

export default DevisService;