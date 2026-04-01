const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const clients = await db.query('SELECT * FROM clients ORDER BY nom');
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const clients = await db.query('SELECT * FROM clients WHERE id = ?', [req.params.id]);
    if (clients.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json(clients[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { nom, email, telephone, adresse } = req.body;
    const id = uuidv4();

    await db.query('INSERT INTO clients (id, nom, email, telephone, adresse) VALUES (?, ?, ?, ?, ?)',
      [id, nom, email, telephone, adresse]);

    const client = await db.query('SELECT * FROM clients WHERE id = ?', [id]);
    res.status(201).json(client[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { nom, email, telephone, adresse } = req.body;

    await db.query('UPDATE clients SET nom = ?, email = ?, telephone = ?, adresse = ? WHERE id = ?',
      [nom, email, telephone, adresse, req.params.id]);

    const client = await db.query('SELECT * FROM clients WHERE id = ?', [req.params.id]);
    res.json(client[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM clients WHERE id = ?', [req.params.id]);
    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
