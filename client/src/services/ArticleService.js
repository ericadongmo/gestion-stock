// localStorage service for Articles
class ArticleService {
  static STORAGE_KEY = 'gestion_stock_articles';

  static getAll() {
    const articles = localStorage.getItem(this.STORAGE_KEY);
    return articles ? JSON.parse(articles) : [];
  }

  static getById(id) {
    const articles = this.getAll();
    return articles.find(article => article.id === id);
  }

  static create(article) {
    const articles = this.getAll();
    const newArticle = {
      ...article,
      id: Date.now().toString(), // Simple ID generation
      stock: parseFloat(article.stock) || 0,
      seuilAlerte: parseFloat(article.seuilAlerte) || 0,
      prixAchat: parseFloat(article.prixAchat),
      prixVente: parseFloat(article.prixVente)
    };
    articles.push(newArticle);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(articles));
    return newArticle;
  }

  static update(id, updates) {
    const articles = this.getAll();
    const index = articles.findIndex(article => article.id === id);
    if (index !== -1) {
      articles[index] = {
        ...articles[index],
        ...updates,
        stock: parseFloat(updates.stock) || articles[index].stock,
        seuilAlerte: parseFloat(updates.seuilAlerte) || articles[index].seuilAlerte,
        prixAchat: parseFloat(updates.prixAchat) || articles[index].prixAchat,
        prixVente: parseFloat(updates.prixVente) || articles[index].prixVente
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(articles));
      return articles[index];
    }
    return null;
  }

  static delete(id) {
    const articles = this.getAll();
    const filteredArticles = articles.filter(article => article.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredArticles));
    return true;
  }
}

export default ArticleService;