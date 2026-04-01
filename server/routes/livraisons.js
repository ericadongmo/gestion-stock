const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const sql = `SELECT l.*, cc.numero as commande_numero, c.nom as client_nom 
      FROM livraisons l 
      LEFT JOIN commandes_client cc ON l.commande_client_id = cc.id 
      LEFT JOIN clients c ON cc.client_id = c.id 
      ORDER BY l.date_livraison DESC`;
    const livraisons = await db.query(sql);
    res.json(livraisons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/non-facturees', async (req, res) => {
  try {
    const sql = `SELECT l.*, cc.numero as commande_numero, c.nom as client_nom 
      FROM livraisons l 
      LEFT JOIN commandes_client cc ON l.commande_client_id = cc.id 
      LEFT JOIN clients c ON cc.client_id = c.id 
      WHERE l.facturee = FALSE
      ORDER BY l.date_livraison DESC`;
    const livraisons = await db.query(sql);
    res.json(livraisons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const livraisons = await db.query('SELECT * FROM livraisons WHERE id = ?', [req.params.id]);
    if (livraisons.length === 0) {
      return res.status(404).json({ error: 'Livraison not found' });
    }
    res.json(livraisons[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { commande_client_id, montant } = req.body;
    const id = uuidv4();
    const numero = `LIV-${Date.now()}`;
    const date_livraison = new Date().toISOString().split('T')[0];

    await db.query('INSERT INTO livraisons (id, numero, commande_client_id, date_livraison, montant, facturee) VALUES (?, ?, ?, ?, ?, ?)',
      [id, numero, commande_client_id, date_livraison, montant || 0, false]);

    const livraison = await db.query('SELECT * FROM livraisons WHERE id = ?', [id]);
    res.status(201).json(livraison[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/facturee', async (req, res) => {
  try {
    await db.query('UPDATE livraisons SET facturee = TRUE WHERE id = ?', [req.params.id]);
    const livraison = await db.query('SELECT * FROM livraisons WHERE id = ?', [req.params.id]);
    res.json(livraison[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM livraisons WHERE id = ?', [req.params.id]);
    res.json({ message: 'Livraison deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
