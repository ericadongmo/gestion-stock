const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const sql = `SELECT r.*, f.nom as fournisseur_nom 
      FROM receptions r 
      LEFT JOIN fournisseurs f ON r.fournisseur_id = f.id 
      ORDER BY r.date_reception DESC`;
    const receptions = await db.query(sql);
    res.json(receptions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/non-facturees', async (req, res) => {
  try {
    const sql = `SELECT r.*, f.nom as fournisseur_nom 
      FROM receptions r 
      LEFT JOIN fournisseurs f ON r.fournisseur_id = f.id 
      WHERE r.statut = 'RECEPTIONNEE'
      ORDER BY r.date_reception DESC`;
    const receptions = await db.query(sql);
    res.json(receptions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const receptions = await db.query('SELECT * FROM receptions WHERE id = ?', [req.params.id]);
    if (receptions.length === 0) {
      return res.status(404).json({ error: 'Reception not found' });
    }
    const lignes = await db.query('SELECT * FROM lignes_reception WHERE reception_id = ?', [req.params.id]);
    res.json({ ...receptions[0], lignes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { commande_id, fournisseur_id, lignes } = req.body;
    const id = uuidv4();
    const numero = `REC-${Date.now()}`;
    const date_reception = new Date().toISOString().split('T')[0];

    await db.query('INSERT INTO receptions (id, numero, commande_id, fournisseur_id, date_reception, statut) VALUES (?, ?, ?, ?, ?, ?)',
      [id, numero, commande_id, fournisseur_id, date_reception, 'RECEPTIONNEE']);

    let totalHT = 0;
    for (const ligne of lignes) {
      const ligneId = uuidv4();
      const totalLigne = parseFloat(ligne.quantite_recue) * parseFloat(ligne.prix_unitaire_ht);
      totalHT += totalLigne;
      await db.query('INSERT INTO lignes_reception (id, reception_id, article_id, quantite_recue, prix_unitaire_ht, total_ht) VALUES (?, ?, ?, ?, ?, ?)',
        [ligneId, id, ligne.article_id, ligne.quantite_recue, ligne.prix_unitaire_ht, totalLigne]);

      const articles = await db.query('SELECT stock FROM articles WHERE id = ?', [ligne.article_id]);
      if (articles.length > 0) {
        const nouveauStock = parseFloat(articles[0].stock) + parseFloat(ligne.quantite_recue);
        await db.query('UPDATE articles SET stock = ? WHERE id = ?', [nouveauStock, ligne.article_id]);
      }
    }

    const totalTVA = totalHT * 0.2;
    const totalTTC = totalHT + totalTVA;

    await db.query('UPDATE receptions SET total_ht = ?, total_tva = ?, total_ttc = ? WHERE id = ?',
      [totalHT, totalTVA, totalTTC, id]);

    const reception = await db.query('SELECT * FROM receptions WHERE id = ?', [id]);
    res.status(201).json({ ...reception[0], lignes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const lignes = await db.query('SELECT * FROM lignes_reception WHERE reception_id = ?', [req.params.id]);
    for (const ligne of lignes) {
      const articles = await db.query('SELECT stock FROM articles WHERE id = ?', [ligne.article_id]);
      if (articles.length > 0) {
        const nouveauStock = parseFloat(articles[0].stock) - parseFloat(ligne.quantite_recue);
        await db.query('UPDATE articles SET stock = ? WHERE id = ?', [nouveauStock, ligne.article_id]);
      }
    }
    await db.query('DELETE FROM lignes_reception WHERE reception_id = ?', [req.params.id]);
    await db.query('DELETE FROM receptions WHERE id = ?', [req.params.id]);
    res.json({ message: 'Reception deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
