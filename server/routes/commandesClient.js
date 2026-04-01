const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const sql = `SELECT cc.*, c.nom as client_nom 
      FROM commandes_client cc 
      LEFT JOIN clients c ON cc.client_id = c.id 
      ORDER BY cc.date_commande DESC`;
    const commandes = await db.query(sql);
    res.json(commandes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/non-livrees', async (req, res) => {
  try {
    const sql = `SELECT cc.*, c.nom as client_nom 
      FROM commandes_client cc 
      LEFT JOIN clients c ON cc.client_id = c.id 
      WHERE cc.livree = FALSE
      ORDER BY cc.date_commande DESC`;
    const commandes = await db.query(sql);
    res.json(commandes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const commandes = await db.query('SELECT * FROM commandes_client WHERE id = ?', [req.params.id]);
    if (commandes.length === 0) {
      return res.status(404).json({ error: 'Commande not found' });
    }
    const lignes = await db.query('SELECT * FROM lignes_commande_client WHERE commande_id = ?', [req.params.id]);
    res.json({ ...commandes[0], lignes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { client_id, lignes } = req.body;
    const id = uuidv4();
    const numero = `CMD-CLI-${Date.now()}`;
    const date_commande = new Date().toISOString().split('T')[0];

    let total = 0;
    for (const ligne of lignes) {
      const totalLigne = parseFloat(ligne.quantite) * parseFloat(ligne.prix_unitaire);
      total += totalLigne;
    }

    await db.query('INSERT INTO commandes_client (id, numero, client_id, date_commande, montant, livree) VALUES (?, ?, ?, ?, ?, ?)',
      [id, numero, client_id, date_commande, total, false]);

    for (const ligne of lignes) {
      const ligneId = uuidv4();
      const totalLigne = parseFloat(ligne.quantite) * parseFloat(ligne.prix_unitaire);
      await db.query('INSERT INTO lignes_commande_client (id, commande_id, article_id, description, quantite, prix_unitaire, total) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [ligneId, id, ligne.article_id, ligne.description, ligne.quantite, ligne.prix_unitaire, totalLigne]);
    }

    const commande = await db.query('SELECT * FROM commandes_client WHERE id = ?', [id]);
    res.status(201).json({ ...commande[0], lignes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/livree', async (req, res) => {
  try {
    await db.query('UPDATE commandes_client SET livree = TRUE WHERE id = ?', [req.params.id]);
    const commande = await db.query('SELECT * FROM commandes_client WHERE id = ?', [req.params.id]);
    res.json(commande[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM lignes_commande_client WHERE commande_id = ?', [req.params.id]);
    await db.query('DELETE FROM commandes_client WHERE id = ?', [req.params.id]);
    res.json({ message: 'Commande deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
