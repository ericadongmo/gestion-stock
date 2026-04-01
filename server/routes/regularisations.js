const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const sql = `SELECT r.*, a.nom as article_nom, a.reference as article_reference 
      FROM regularisations r 
      LEFT JOIN articles a ON r.article_id = a.id 
      ORDER BY r.date_regularisation DESC`;
    const regularisations = await db.query(sql);
    res.json(regularisations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const regularisations = await db.query('SELECT * FROM regularisations WHERE id = ?', [req.params.id]);
    if (regularisations.length === 0) {
      return res.status(404).json({ error: 'Regularisation not found' });
    }
    res.json(regularisations[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { article_id, stock_theorique, stock_reel, motif } = req.body;

    const articles = await db.query('SELECT stock FROM articles WHERE id = ?', [article_id]);
    if (articles.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const ecart = parseFloat(stock_reel) - parseFloat(stock_theorique);
    const id = uuidv4();

    await db.query(`INSERT INTO regularisations (id, article_id, stock_theorique, stock_reel, ecart, motif, date_regularisation) VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [id, article_id, stock_theorique, stock_reel, ecart, motif]);

    await db.query('UPDATE articles SET stock = ? WHERE id = ?', [stock_reel, article_id]);

    const regularisation = await db.query('SELECT * FROM regularisations WHERE id = ?', [id]);
    res.status(201).json(regularisation[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
