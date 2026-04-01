const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const sql = `SELECT ff.*, f.nom as fournisseur_nom 
      FROM factures_fournisseur ff 
      LEFT JOIN fournisseurs f ON ff.fournisseur_id = f.id 
      ORDER BY ff.date_facture DESC`;
    const factures = await db.query(sql);
    res.json(factures);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/impayees', async (req, res) => {
  try {
    const sql = `SELECT ff.*, f.nom as fournisseur_nom 
      FROM factures_fournisseur ff 
      LEFT JOIN fournisseurs f ON ff.fournisseur_id = f.id 
      WHERE ff.statut != 'PAYEE'
      ORDER BY ff.date_echeance ASC`;
    const factures = await db.query(sql);
    res.json(factures);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const factures = await db.query('SELECT * FROM factures_fournisseur WHERE id = ?', [req.params.id]);
    if (factures.length === 0) {
      return res.status(404).json({ error: 'Facture not found' });
    }
    const paiements = await db.query('SELECT * FROM paiements_fournisseur WHERE facture_id = ?', [req.params.id]);
    res.json({ ...factures[0], paiements });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/lier-reception', async (req, res) => {
  try {
    const { reception_id, numero_facture_fournisseur, date_echeance } = req.body;

    const receptions = await db.query('SELECT * FROM receptions WHERE id = ?', [reception_id]);
    if (receptions.length === 0) {
      return res.status(404).json({ error: 'Reception not found' });
    }
    const reception = receptions[0];

    const id = uuidv4();
    const numero = `FAC-${Date.now()}`;
    const date_facture = new Date().toISOString().split('T')[0];

    await db.query(`INSERT INTO factures_fournisseur (id, numero, reception_id, fournisseur_id, numero_facture_fournisseur, date_facture, date_echeance, total_ht, total_tva, total_ttc, montant_restant, statut)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, numero, reception_id, reception.fournisseur_id, numero_facture_fournisseur, date_facture, date_echeance, reception.total_ht, reception.total_tva, reception.total_ttc, reception.total_ttc, 'NON_PAYEE']);

    await db.query('UPDATE receptions SET statut = ? WHERE id = ?', ['FACTUREE', reception_id]);

    const facture = await db.query('SELECT * FROM factures_fournisseur WHERE id = ?', [id]);
    res.status(201).json(facture[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/paiement', async (req, res) => {
  try {
    const { montant, mode_paiement, reference } = req.body;

    const factures = await db.query('SELECT * FROM factures_fournisseur WHERE id = ?', [req.params.id]);
    if (factures.length === 0) {
      return res.status(404).json({ error: 'Facture not found' });
    }
    const facture = factures[0];

    const paiementId = uuidv4();
    const date_paiement = new Date().toISOString().split('T')[0];

    await db.query('INSERT INTO paiements_fournisseur (id, facture_id, montant, mode_paiement, reference, date_paiement) VALUES (?, ?, ?, ?, ?, ?)',
      [paiementId, req.params.id, montant, mode_paiement, reference, date_paiement]);

    const nouveauMontantPaye = parseFloat(facture.montant_paye) + parseFloat(montant);
    const nouveauRestant = parseFloat(facture.total_ttc) - nouveauMontantPaye;

    let nouveauStatut = 'PAYEE_PARTIELLEMENT';
    if (nouveauRestant <= 0) {
      nouveauStatut = 'PAYEE';
    }

    await db.query('UPDATE factures_fournisseur SET montant_paye = ?, montant_restant = ?, statut = ? WHERE id = ?',
      [nouveauMontantPaye, Math.max(0, nouveauRestant), nouveauStatut, req.params.id]);

    const factureMAJ = await db.query('SELECT * FROM factures_fournisseur WHERE id = ?', [req.params.id]);
    res.json(factureMAJ[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
