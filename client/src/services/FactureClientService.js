// localStorage service for FactureClient
class FactureClientService {
  static STORAGE_KEY = 'gestion_stock_factures_client';

  static getAll() {
    const factures = localStorage.getItem(this.STORAGE_KEY);
    return factures ? JSON.parse(factures) : [];
  }

  static getById(id) {
    const factures = this.getAll();
    return factures.find(facture => facture.id === id);
  }

  static getImpayees() {
    return this.getAll().filter(facture => !facture.payee);
  }

  static create(facture) {
    const allFactures = this.getAll();
    const newFacture = {
      ...facture,
      id: Date.now().toString(),
      payee: facture.payee || false,
      dateFacture: new Date().toISOString(),
      montant: parseFloat(facture.montant) || 0,
      dateEcheance: facture.dateEcheance || null
    };
    allFactures.push(newFacture);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allFactures));
    return newFacture;
  }

  static update(id, updates) {
    const allFactures = this.getAll();
    const index = allFactures.findIndex(facture => facture.id === id);
    if (index !== -1) {
      allFactures[index] = {
        ...allFactures[index],
        ...updates,
        montant: parseFloat(updates.montant) || allFactures[index].montant
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allFactures));
      return allFactures[index];
    }
    return null;
  }

  static delete(id) {
    const allFactures = this.getAll();
    const filteredFactures = allFactures.filter(facture => facture.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredFactures));
    return true;
  }
}

export default FactureClientService;