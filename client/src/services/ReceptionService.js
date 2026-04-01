import ArticleService from './ArticleService';

// localStorage service for Reception
class ReceptionService {
  static STORAGE_KEY = 'gestion_stock_receptions';

  static getAll() {
    const receptions = localStorage.getItem(this.STORAGE_KEY);
    return receptions ? JSON.parse(receptions) : [];
  }

  static getById(id) {
    const receptions = this.getAll();
    return receptions.find(rec => rec.id === id);
  }

  static create(reception) {
    const receptions = this.getAll();
    const newReception = {
      ...reception,
      id: Date.now().toString(),
      numero: `REC-${Date.now()}`,
      dateReception: new Date().toISOString(),
      statut: 'RECEPTIONNEE', // RECEPTIONNEE, FACTUREE
      lignes: reception.lignes || [],
      totalHT: 0,
      totalTTC: 0,
      totalTVA: 0,
    };

    // Calculer les totaux
    this.calculerTotaux(newReception);

    // Mettre à jour le stock des articles
    this.mettreAJourStock(newReception);

    receptions.push(newReception);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(receptions));
    return newReception;
  }

  static update(id, updates) {
    const receptions = this.getAll();
    const index = receptions.findIndex(rec => rec.id === id);
    if (index !== -1) {
      receptions[index] = { ...receptions[index], ...updates };
      this.calculerTotaux(receptions[index]);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(receptions));
      return receptions[index];
    }
    return null;
  }

  static delete(id) {
    const receptions = this.getAll();
    const filteredReceptions = receptions.filter(rec => rec.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredReceptions));
    return true;
  }

  static calculerTotaux(reception) {
    let totalHT = 0;
    reception.lignes.forEach(ligne => {
      ligne.totalHT = ligne.quantiteRecue * ligne.prixUnitaireHT;
      totalHT += ligne.totalHT;
    });

    reception.totalHT = totalHT;
    reception.totalTVA = totalHT * 0.20; // TVA 20%
    reception.totalTTC = reception.totalHT + reception.totalTVA;
  }

  static mettreAJourStock(reception) {
    reception.lignes.forEach(ligne => {
      const article = ArticleService.getById(ligne.articleId);
      if (article) {
        const newStock = article.stock + ligne.quantiteRecue;
        ArticleService.update(article.id, { stock: newStock });
      }
    });
  }

  static getNonFacturees() {
    return this.getAll().filter(rec => rec.statut === 'RECEPTIONNEE');
  }
}

export default ReceptionService;