const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const { article_id, type } = req.query;
    let sql = `SELECT m.*, a.nom as article_nom, a.reference as article_reference 
      FROM mouvements_stock m 
      LEFT JOIN articles a ON m.article_id = a.id WHERE 1=1`;
    const params = [];

    if (article_id) {
      sql += ' AND m.article_id = ?';
      params.push(article_id);
    }
    if (type) {
      sql += ' AND m.type = ?';
      params.push(type);
    }

    sql += ' ORDER BY m.date_mouvement DESC';
    const mouvements = await db.query(sql, params);
    res.json(mouvements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const mouvements = await db.query('SELECT * FROM mouvements_stock WHERE id = ?', [req.params.id]);
    if (mouvements.length === 0) {
      return res.status(404).json({ error: 'Mouvement not found' });
    }
    res.json(mouvements[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { article_id, type, quantite, motif } = req.body;

    const articles = await db.query('SELECT stock FROM articles WHERE id = ?', [article_id]);
    if (articles.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const stockAvant = parseFloat(articles[0].stock);
    let stockApres = stockAvant;

    if (type === 'entree') {
      stockApres = stockAvant + parseFloat(quantite);
    } else if (type === 'sortie') {
      stockApres = stockAvant - parseFloat(quantite);
    } else {
      stockApres = parseFloat(quantite);
    }

    const id = uuidv4();
    await db.query(`INSERT INTO mouvements_stock (id, article_id, type, quantite, stock_avant, stock_apres, motif, date_mouvement) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, article_id, type, quantite, stockAvant, stockApres, motif]);

    await db.query('UPDATE articles SET stock = ? WHERE id = ?', [stockApres, article_id]);

    const mouvement = await db.query('SELECT * FROM mouvements_stock WHERE id = ?', [id]);
    res.status(201).json(mouvement[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
