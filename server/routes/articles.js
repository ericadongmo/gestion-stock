const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const { type, search } = req.query;
    let sql = 'SELECT a.*, t.nom as type_nom, u.nom as unite_nom FROM articles a';
    sql += ' LEFT JOIN types_article t ON a.type_article = t.id';
    sql += ' LEFT JOIN unites_mesure u ON a.unite_mesure = u.id WHERE 1=1';
    const params = [];

    if (type) {
      sql += ' AND a.type_article = ?';
      params.push(type);
    }
    if (search) {
      sql += ' AND (a.nom LIKE ? OR a.reference LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY a.nom';
    const articles = await db.query(sql, params);
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/alerte', async (req, res) => {
  try {
    const sql = 'SELECT * FROM articles WHERE stock <= seuil_alerte ORDER BY stock ASC';
    const articles = await db.query(sql);
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/valorisation', async (req, res) => {
  try {
    const articles = await db.query('SELECT id, reference, nom, stock, prix_achat FROM articles');
    const valorisation = articles.map(a => ({
      ...a,
      valeur: parseFloat(a.stock) * parseFloat(a.prix_achat)
    }));
    const valeurTotale = valorisation.reduce((sum, a) => sum + a.valeur, 0);
    res.json({ articles: valorisation, valeurTotale });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const articles = await db.query('SELECT * FROM articles WHERE id = ?', [req.params.id]);
    if (articles.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }
    res.json(articles[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { reference, nom, type_article, prix_achat, prix_vente, stock, seuil_alerte, unite_mesure, fournisseur_id } = req.body;
    const id = uuidv4();

    await db.query(`INSERT INTO articles (id, reference, nom, type_article, prix_achat, prix_vente, stock, seuil_alerte, unite_mesure, fournisseur_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, reference, nom, type_article, prix_achat || 0, prix_vente || 0, stock || 0, seuil_alerte || 0, unite_mesure, fournisseur_id]);

    const article = await db.query('SELECT * FROM articles WHERE id = ?', [id]);
    res.status(201).json(article[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { reference, nom, type_article, prix_achat, prix_vente, stock, seuil_alerte, unite_mesure, fournisseur_id } = req.body;

    await db.query(`UPDATE articles SET reference = ?, nom = ?, type_article = ?, prix_achat = ?, prix_vente = ?, stock = ?, seuil_alerte = ?, unite_mesure = ?, fournisseur_id = ?
      WHERE id = ?`,
      [reference, nom, type_article, prix_achat || 0, prix_vente || 0, stock || 0, seuil_alerte || 0, unite_mesure, fournisseur_id, req.params.id]);

    const article = await db.query('SELECT * FROM articles WHERE id = ?', [req.params.id]);
    res.json(article[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM articles WHERE id = ?', [req.params.id]);
    res.json({ message: 'Article deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/stock', async (req, res) => {
  try {
    const { stock, motif, type_mouvement } = req.body;

    const articles = await db.query('SELECT stock FROM articles WHERE id = ?', [req.params.id]);
    if (articles.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const stockAvant = parseFloat(articles[0].stock);
    const stockApres = parseFloat(stock);

    await db.query('UPDATE articles SET stock = ? WHERE id = ?', [stock, req.params.id]);

    if (motif) {
      const mouvementId = uuidv4();
      await db.query(`INSERT INTO mouvements_stock (id, article_id, type, quantite, stock_avant, stock_apres, motif, date_mouvement)
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
        [mouvementId, req.params.id, type_mouvement || 'ajustement', stockApres - stockAvant, stockAvant, stockApres, motif]);
    }

    const article = await db.query('SELECT * FROM articles WHERE id = ?', [req.params.id]);
    res.json(article[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
