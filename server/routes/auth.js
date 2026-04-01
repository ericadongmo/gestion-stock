const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const authenticateToken = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'gestion-stock-secret-key';

// POST /api/auth/login — connexion (public)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username et password requis' });
    }

    const users = await db.query(
      'SELECT * FROM users WHERE username = ? AND active = TRUE',
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const user = users[0];
    const passwordValid = await bcrypt.compare(password, user.password);

    if (!passwordValid) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: typeof user.permissions === 'string'
          ? JSON.parse(user.permissions)
          : user.permissions,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/auth/me — profil connecté (token requis)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const users = await db.query(
      'SELECT id, username, role, permissions FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    res.json({
      ...users[0],
      permissions: typeof users[0].permissions === 'string'
        ? JSON.parse(users[0].permissions)
        : users[0].permissions,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/auth/register — créer un utilisateur (ADMIN SEULEMENT)
router.post('/register', authenticateToken, async (req, res) => {
  try {
    // Seul un admin peut créer des comptes
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
    }

    const { username, password, role, permissions } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username et password requis' });
    }

    // Vérifie si le username existe déjà
    const existing = await db.query('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Ce nom d\'utilisateur existe déjà' });
    }

    const id = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 10);
    // Un admin ne peut pas créer un autre admin (sauf s'il est lui-même admin)
    const assignedRole = role === 'admin' ? 'admin' : 'user';
    const assignedPermissions = permissions || '{}';

    await db.query(
      'INSERT INTO users (id, username, password, role, permissions, active) VALUES (?, ?, ?, ?, ?, TRUE)',
      [id, username, hashedPassword, assignedRole, JSON.stringify(assignedPermissions)]
    );

    const user = await db.query(
      'SELECT id, username, role, permissions FROM users WHERE id = ?',
      [id]
    );
    res.status(201).json(user[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;