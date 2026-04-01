const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const unites = await db.query('SELECT * FROM unites_mesure ORDER BY nom');
    res.json(unites);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { nom, abrege } = req.body;
    const id = uuidv4();

    await db.query('INSERT INTO unites_mesure (id, nom, abrege) VALUES (?, ?, ?)',
      [id, nom, abrege]);

    const unite = await db.query('SELECT * FROM unites_mesure WHERE id = ?', [id]);
    res.status(201).json(unite[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM unites_mesure WHERE id = ?', [req.params.id]);
    res.json({ message: 'Unite deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
