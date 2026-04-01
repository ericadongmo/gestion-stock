const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const sql = `SELECT d.*, c.nom as client_nom 
      FROM devis d 
      LEFT JOIN clients c ON d.client_id = c.id 
      ORDER BY d.date_devis DESC`;
    const devis = await db.query(sql);
    res.json(devis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/en-cours', async (req, res) => {
  try {
    const sql = `SELECT d.*, c.nom as client_nom 
      FROM devis d 
      LEFT JOIN clients c ON d.client_id = c.id 
      WHERE d.statut = 'EN_ATTENTE'
      ORDER BY d.date_devis DESC`;
    const devis = await db.query(sql);
    res.json(devis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const devis = await db.query('SELECT * FROM devis WHERE id = ?', [req.params.id]);
    if (devis.length === 0) {
      return res.status(404).json({ error: 'Devis not found' });
    }
    const lignes = await db.query('SELECT * FROM lignes_devis WHERE devis_id = ?', [req.params.id]);
    res.json({ ...devis[0], lignes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { client_id, lignes, validite_jours } = req.body;
    const id = uuidv4();
    const numero = `DEV-${Date.now()}`;
    const date_devis = new Date().toISOString().split('T')[0];

    let total = 0;
    for (const ligne of lignes) {
      const totalLigne = parseFloat(ligne.quantite) * parseFloat(ligne.prix_unitaire);
      total += totalLigne;
    }

    await db.query('INSERT INTO devis (id, numero, client_id, date_devis, montant, validite_jours, statut) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, numero, client_id, date_devis, total, validite_jours || 30, 'EN_ATTENTE']);

    for (const ligne of lignes) {
      const ligneId = uuidv4();
      const totalLigne = parseFloat(ligne.quantite) * parseFloat(ligne.prix_unitaire);
      await db.query('INSERT INTO lignes_devis (id, devis_id, article_id, description, quantite, prix_unitaire, total) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [ligneId, id, ligne.article_id, ligne.description, ligne.quantite, ligne.prix_unitaire, totalLigne]);
    }

    const devis = await db.query('SELECT * FROM devis WHERE id = ?', [id]);
    res.status(201).json({ ...devis[0], lignes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/statut', async (req, res) => {
  try {
    const { statut } = req.body;
    await db.query('UPDATE devis SET statut = ? WHERE id = ?', [statut, req.params.id]);
    const devis = await db.query('SELECT * FROM devis WHERE id = ?', [req.params.id]);
    res.json(devis[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM lignes_devis WHERE devis_id = ?', [req.params.id]);
    await db.query('DELETE FROM devis WHERE id = ?', [req.params.id]);
    res.json({ message: 'Devis deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
