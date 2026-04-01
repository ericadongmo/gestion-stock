const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const fournisseurs = await db.query('SELECT * FROM fournisseurs ORDER BY nom');
    res.json(fournisseurs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const fournisseurs = await db.query('SELECT * FROM fournisseurs WHERE id = ?', [req.params.id]);
    if (fournisseurs.length === 0) {
      return res.status(404).json({ error: 'Fournisseur not found' });
    }
    res.json(fournisseurs[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { nom, email, telephone, adresse } = req.body;
    const id = uuidv4();

    await db.query('INSERT INTO fournisseurs (id, nom, email, telephone, adresse) VALUES (?, ?, ?, ?, ?)',
      [id, nom, email, telephone, adresse]);

    const fournisseur = await db.query('SELECT * FROM fournisseurs WHERE id = ?', [id]);
    res.status(201).json(fournisseur[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { nom, email, telephone, adresse } = req.body;

    await db.query('UPDATE fournisseurs SET nom = ?, email = ?, telephone = ?, adresse = ? WHERE id = ?',
      [nom, email, telephone, adresse, req.params.id]);

    const fournisseur = await db.query('SELECT * FROM fournisseurs WHERE id = ?', [req.params.id]);
    res.json(fournisseur[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM fournisseurs WHERE id = ?', [req.params.id]);
    res.json({ message: 'Fournisseur deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
