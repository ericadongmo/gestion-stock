// localStorage service for Factures Fournisseur
class FactureFournisseurService {
  static STORAGE_KEY = 'gestion_stock_factures_fournisseur';

  static getAll() {
    const factures = localStorage.getItem(this.STORAGE_KEY);
    return factures ? JSON.parse(factures) : [];
  }

  static getById(id) {
    const factures = this.getAll();
    return factures.find(fac => fac.id === id);
  }

  static create(facture) {
    const factures = this.getAll();
    const newFacture = {
      ...facture,
      id: Date.now().toString(),
      numero: `FF-${Date.now()}`,
      dateEmission: new Date().toISOString(),
      dateEcheance: facture.dateEcheance || this.calculerDateEcheance(),
      statut: 'NON_PAYEE', // NON_PAYEE, PAYEE_PARTIELLEMENT, PAYEE
      montantRestant: facture.totalTTC,
      paiements: [],
    };

    factures.push(newFacture);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(factures));
    return newFacture;
  }

  static update(id, updates) {
    const factures = this.getAll();
    const index = factures.findIndex(fac => fac.id === id);
    if (index !== -1) {
      factures[index] = { ...factures[index], ...updates };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(factures));
      return factures[index];
    }
    return null;
  }

  static delete(id) {
    const factures = this.getAll();
    const filteredFactures = factures.filter(fac => fac.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredFactures));
    return true;
  }

  static ajouterPaiement(id, paiement) {
    const factures = this.getAll();
    const index = factures.findIndex(fac => fac.id === id);
    if (index !== -1) {
      const facture = factures[index];
      facture.paiements.push({
        ...paiement,
        id: Date.now().toString(),
        date: new Date().toISOString(),
      });

      // Recalculer le montant restant
      const totalPaye = facture.paiements.reduce((sum, p) => sum + p.montant, 0);
      facture.montantRestant = facture.totalTTC - totalPaye;

      // Mettre à jour le statut
      if (facture.montantRestant <= 0) {
        facture.statut = 'PAYEE';
      } else if (totalPaye > 0) {
        facture.statut = 'PAYEE_PARTIELLEMENT';
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(factures));
      return facture;
    }
    return null;
  }

  static calculerDateEcheance() {
    const date = new Date();
    date.setDate(date.getDate() + 30); // 30 jours par défaut
    return date.toISOString();
  }

  static getImpayees() {
    return this.getAll().filter(fac => fac.statut !== 'PAYEE');
  }

  static lierReception(receptionId, factureData) {
    const reception = require('./ReceptionService').default.getById(receptionId);
    if (reception) {
      const facture = this.create({
        ...factureData,
        receptionId,
        fournisseurId: reception.fournisseurId,
        totalHT: reception.totalHT,
        totalTVA: reception.totalTVA,
        totalTTC: reception.totalTTC,
      });

      // Mettre à jour le statut de la réception
      require('./ReceptionService').default.update(receptionId, {
        statut: 'FACTUREE',
        factureId: facture.id,
      });

      return facture;
    }
    return null;
  }
}

export default FactureFournisseurService;