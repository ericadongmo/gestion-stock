const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const sql = `SELECT cf.*, f.nom as fournisseur_nom 
      FROM commandes_fournisseur cf 
      LEFT JOIN fournisseurs f ON cf.fournisseur_id = f.id 
      ORDER BY cf.date_commande DESC`;
    const commandes = await db.query(sql);
    res.json(commandes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/non-receptionnees', async (req, res) => {
  try {
    const sql = `SELECT cf.*, f.nom as fournisseur_nom 
      FROM commandes_fournisseur cf 
      LEFT JOIN fournisseurs f ON cf.fournisseur_id = f.id 
      WHERE cf.statut = 'CONFIRMEE'
      ORDER BY cf.date_commande DESC`;
    const commandes = await db.query(sql);
    res.json(commandes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const commandes = await db.query('SELECT * FROM commandes_fournisseur WHERE id = ?', [req.params.id]);
    if (commandes.length === 0) {
      return res.status(404).json({ error: 'Commande not found' });
    }
    const lignes = await db.query('SELECT * FROM lignes_commande_fournisseur WHERE commande_id = ?', [req.params.id]);
    res.json({ ...commandes[0], lignes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { fournisseur_id, lignes, date_commande } = req.body;
    const id = uuidv4();
    const numero = `CMD-${Date.now()}`;

    await db.query('INSERT INTO commandes_fournisseur (id, numero, fournisseur_id, date_commande, statut) VALUES (?, ?, ?, ?, ?)',
      [id, numero, fournisseur_id, date_commande || new Date().toISOString().split('T')[0], 'EN_ATTENTE']);

    let totalHT = 0;
    for (const ligne of lignes) {
      const ligneId = uuidv4();
      const totalLigne = parseFloat(ligne.quantite) * parseFloat(ligne.prix_unitaire_ht);
      totalHT += totalLigne;
      await db.query('INSERT INTO lignes_commande_fournisseur (id, commande_id, article_id, quantite, prix_unitaire_ht) VALUES (?, ?, ?, ?, ?)',
        [ligneId, id, ligne.article_id, ligne.quantite, ligne.prix_unitaire_ht]);
    }

    const commande = await db.query('SELECT * FROM commandes_fournisseur WHERE id = ?', [id]);
    res.status(201).json({ ...commande[0], lignes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { fournisseur_id, statut, date_commande } = req.body;

    await db.query('UPDATE commandes_fournisseur SET fournisseur_id = ?, statut = ?, date_commande = ? WHERE id = ?',
      [fournisseur_id, statut, date_commande, req.params.id]);

    const commande = await db.query('SELECT * FROM commandes_fournisseur WHERE id = ?', [req.params.id]);
    res.json(commande[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM lignes_commande_fournisseur WHERE commande_id = ?', [req.params.id]);
    await db.query('DELETE FROM commandes_fournisseur WHERE id = ?', [req.params.id]);
    res.json({ message: 'Commande deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
