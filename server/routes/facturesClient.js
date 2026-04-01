const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const sql = `SELECT fc.*, c.nom as client_nom 
      FROM factures_client fc 
      LEFT JOIN clients c ON fc.client_id = c.id 
      ORDER BY fc.date_facture DESC`;
    const factures = await db.query(sql);
    res.json(factures);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/impayees', async (req, res) => {
  try {
    const sql = `SELECT fc.*, c.nom as client_nom 
      FROM factures_client fc 
      LEFT JOIN clients c ON fc.client_id = c.id 
      WHERE fc.payee = FALSE
      ORDER BY fc.date_facture ASC`;
    const factures = await db.query(sql);
    res.json(factures);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const factures = await db.query('SELECT * FROM factures_client WHERE id = ?', [req.params.id]);
    if (factures.length === 0) {
      return res.status(404).json({ error: 'Facture not found' });
    }
    res.json(factures[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { client_id, livraison_id, montant } = req.body;
    const id = uuidv4();
    const numero = `FAC-CLI-${Date.now()}`;
    const date_facture = new Date().toISOString().split('T')[0];

    await db.query('INSERT INTO factures_client (id, numero, client_id, livraison_id, date_facture, montant, payee, montant_paye) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, numero, client_id, livraison_id, date_facture, montant || 0, false, 0]);

    if (livraison_id) {
      await db.query('UPDATE livraisons SET facturee = TRUE WHERE id = ?', [livraison_id]);
    }

    const facture = await db.query('SELECT * FROM factures_client WHERE id = ?', [id]);
    res.status(201).json(facture[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/payee', async (req, res) => {
  try {
    const { montant_paye } = req.body;
    await db.query('UPDATE factures_client SET payee = TRUE, montant_paye = ? WHERE id = ?', [montant_paye, req.params.id]);
    const facture = await db.query('SELECT * FROM factures_client WHERE id = ?', [req.params.id]);
    res.json(facture[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM factures_client WHERE id = ?', [req.params.id]);
    res.json({ message: 'Facture deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
