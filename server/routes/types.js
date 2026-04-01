const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const types = await db.query('SELECT * FROM types_article ORDER BY nom');
    res.json(types);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { nom, description } = req.body;
    const id = uuidv4();

    await db.query('INSERT INTO types_article (id, nom, description) VALUES (?, ?, ?)',
      [id, nom, description]);

    const type = await db.query('SELECT * FROM types_article WHERE id = ?', [id]);
    res.status(201).json(type[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM types_article WHERE id = ?', [req.params.id]);
    res.json({ message: 'Type deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
