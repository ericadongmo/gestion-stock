// localStorage service for Caisse transactions
class CaisseService {
  static STORAGE_KEY = 'gestion_stock_caisse';

  static getAll() {
    const transactions = localStorage.getItem(this.STORAGE_KEY);
    return transactions ? JSON.parse(transactions) : [];
  }

  static getById(id) {
    const transactions = this.getAll();
    return transactions.find(t => t.id === id);
  }

  static getTodayTransactions() {
    const today = new Date().toDateString();
    return this.getAll().filter(t => new Date(t.date).toDateString() === today);
  }

  static getCaJournalier() {
    const today = new Date().toDateString();
    const transactions = this.getAll();
    if (!transactions || transactions.length === 0) return 0;
    return transactions
      .filter(t => new Date(t.date).toDateString() === today && t.type === 'vente')
      .reduce((sum, t) => sum + t.montant, 0) || 0;
  }

  static create(transaction) {
    const transactions = this.getAll();
    const newTransaction = {
      ...transaction,
      id: Date.now().toString(),
      date: new Date().toISOString(),
      montant: parseFloat(transaction.montant) || 0,
    };
    transactions.push(newTransaction);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(transactions));
    return newTransaction;
  }

  static getStats(periode = 'today') {
    const transactions = this.getAll();
    let filtered = transactions;

    if (periode === 'today') {
      const today = new Date().toDateString();
      filtered = transactions.filter(t => new Date(t.date).toDateString() === today);
    } else if (periode === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      filtered = transactions.filter(t => new Date(t.date) >= weekAgo);
    } else if (periode === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      filtered = transactions.filter(t => new Date(t.date) >= monthAgo);
    }

    const ventes = filtered.filter(t => t.type === 'vente');
    const retours = filtered.filter(t => t.type === 'retour');
    const depenses = filtered.filter(t => t.type === 'depense');

    return {
      caTotal: ventes.reduce((sum, t) => sum + t.montant, 0),
      nbTransactions: ventes.length,
      retoursTotal: retours.reduce((sum, t) => sum + t.montant, 0),
      depensesTotal: depenses.reduce((sum, t) => sum + t.montant, 0),
      net: ventes.reduce((sum, t) => sum + t.montant, 0) 
            - retours.reduce((sum, t) => sum + t.montant, 0)
            - depenses.reduce((sum, t) => sum + t.montant, 0),
    };
  }

  static exportComptable(format = 'csv') {
    const articles = JSON.parse(localStorage.getItem('gestion_stock_articles') || '[]');
    const transactions = this.getAll();
    const clients = JSON.parse(localStorage.getItem('gestion_stock_clients') || '[]');

    let csvContent = '';

    if (format === 'csv') {
      csvContent += '=== EXPORT COMPTABLE - ' + new Date().toLocaleDateString('fr-FR') + ' ===\n\n';

      csvContent += '--- CAISSE - TRANSACTIONS ---\n';
      csvContent += 'Date;Type;Description;Montant\n';
      transactions.forEach(t => {
        csvContent += `${new Date(t.date).toLocaleDateString('fr-FR')};${t.type};${t.description || ''};${t.montant}\n`;
      });

      csvContent += '\n--- INVENTAIRE ---\n';
      csvContent += 'Référence;Article;Quantité;Prix Unitaire;Valeur Stock\n';
      let valeurTotale = 0;
      articles.forEach(a => {
        const valeur = a.stock * a.prixAchat;
        valeurTotale += valeur;
        csvContent += `${a.reference};${a.nom};${a.stock};${a.prixAchat};${valeur.toFixed(2)}\n`;
      });
      csvContent += `;;;TOTAL;${valeurTotale.toFixed(2)}\n`;

      const caTotal = transactions.filter(t => t.type === 'vente').reduce((sum, t) => sum + t.montant, 0);
      csvContent += `\n--- RÉSUMÉ ---\n`;
      csvContent += `Total CA:${caTotal}\n`;
      csvContent += `Nombre de transactions:${transactions.filter(t => t.type === 'vente').length}\n`;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `export_comptable_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return true;
  }
}

export default CaisseService;
