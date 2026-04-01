const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

// GET / — toutes les transactions (filtre par date optionnel)
router.get('/', async (req, res) => {
  try {
    const { date } = req.query;
    let sql = 'SELECT * FROM caisse';
    const params = [];

    if (date) {
      sql += ' WHERE DATE(date) = ?';
      params.push(date);
    }

    sql += ' ORDER BY date DESC';
    const transactions = await db.query(sql, params);
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /today — transactions du jour
router.get('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const transactions = await db.query(
      'SELECT * FROM caisse WHERE DATE(date) = ? ORDER BY date DESC',
      [today]
    );
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /stats — statistiques par période
router.get('/stats', async (req, res) => {
  try {
    const { periode } = req.query;
    let dateFilter = 'DATE(date) = CURDATE()';

    if (periode === 'week') {
      dateFilter = 'date >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
    } else if (periode === 'month') {
      dateFilter = 'date >= DATE_SUB(NOW(), INTERVAL 1 MONTH)';
    }

    const caTotal      = await db.query(`SELECT COALESCE(SUM(montant), 0) as total FROM caisse WHERE type = 'vente' AND ${dateFilter}`);
    const nbTrans      = await db.query(`SELECT COUNT(*) as count FROM caisse WHERE type = 'vente' AND ${dateFilter}`);
    const retoursTotal = await db.query(`SELECT COALESCE(SUM(montant), 0) as total FROM caisse WHERE type = 'retour' AND ${dateFilter}`);
    const depensesTotal= await db.query(`SELECT COALESCE(SUM(montant), 0) as total FROM caisse WHERE type = 'depense' AND ${dateFilter}`);

    const ca      = parseFloat(caTotal[0]?.total || 0);
    const retours = parseFloat(retoursTotal[0]?.total || 0);
    const depenses= parseFloat(depensesTotal[0]?.total || 0);

    res.json({
      caTotal: ca,
      nbTransactions: nbTrans[0]?.count || 0,
      retoursTotal: retours,
      depensesTotal: depenses,
      net: ca - retours - depenses,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /ca-journalier — CA du jour seulement
router.get('/ca-journalier', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT COALESCE(SUM(montant), 0) as total FROM caisse WHERE type = 'vente' AND DATE(date) = CURDATE()`
    );
    res.json({ total: parseFloat(result[0]?.total || 0) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /export/csv — export CSV
router.get('/export/csv', async (req, res) => {
  try {
    const transactions = await db.query('SELECT * FROM caisse ORDER BY date DESC');
    let csv = 'Date;Type;Montant;Mode Paiement;Description\n';
    transactions.forEach(t => {
      const desc = (t.description || '').replace(/;/g, ',');
      csv += `${new Date(t.date).toLocaleDateString('fr-FR')};${t.type};${t.montant};${t.mode_paiement};${desc}\n`;
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=export_caisse.csv');
    res.send('\uFEFF' + csv); // BOM UTF-8 pour Excel
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /:id — une transaction
router.get('/:id', async (req, res) => {
  try {
    const transactions = await db.query('SELECT * FROM caisse WHERE id = ?', [req.params.id]);
    if (transactions.length === 0) {
      return res.status(404).json({ error: 'Transaction introuvable' });
    }
    res.json(transactions[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST / — créer une transaction
router.post('/', async (req, res) => {
  try {
    const { type, montant, mode_paiement, description, client_id, articles } = req.body;

    if (!type || !montant) {
      return res.status(400).json({ error: 'type et montant sont requis' });
    }

    // CORRECTION BUG #7 : vérifier le stock AVANT de déduire
    if (type === 'vente' && articles && Array.isArray(articles)) {
      for (const article of articles) {
        const rows = await db.query('SELECT stock, nom FROM articles WHERE id = ?', [article.id]);
        if (rows.length > 0) {
          const stockDisponible = parseFloat(rows[0].stock);
          const qte = parseFloat(article.quantite);
          if (qte > stockDisponible) {
            return res.status(400).json({
              error: `Stock insuffisant pour "${rows[0].nom}" : disponible ${stockDisponible}, demandé ${qte}`,
            });
          }
        }
      }
    }

    const id = uuidv4();
    await db.query(
      `INSERT INTO caisse (id, type, montant, mode_paiement, description, client_id, articles, date) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, type, montant, mode_paiement || 'especes', description, client_id,
        articles ? JSON.stringify(articles) : null]
    );

    // Déduire le stock pour les ventes
    if (type === 'vente' && articles && Array.isArray(articles)) {
      for (const article of articles) {
        const rows = await db.query('SELECT stock FROM articles WHERE id = ?', [article.id]);
        if (rows.length > 0) {
          const nouveauStock = parseFloat(rows[0].stock) - parseFloat(article.quantite);
          await db.query('UPDATE articles SET stock = ? WHERE id = ?', [nouveauStock, article.id]);
        }
      }
    }

    const transaction = await db.query('SELECT * FROM caisse WHERE id = ?', [id]);
    res.status(201).json(transaction[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /:id — supprimer une transaction
router.delete('/:id', async (req, res) => {
  try {
    const transactions = await db.query('SELECT * FROM caisse WHERE id = ?', [req.params.id]);
    if (transactions.length === 0) {
      return res.status(404).json({ error: 'Transaction introuvable' });
    }

    const transaction = transactions[0];

    // CORRECTION BUG #6 : restaurer le stock si c'était une vente
    if (transaction.type === 'vente' && transaction.articles) {
      let articles = transaction.articles;
      if (typeof articles === 'string') {
        try { articles = JSON.parse(articles); } catch { articles = []; }
      }
      if (Array.isArray(articles)) {
        for (const article of articles) {
          const rows = await db.query('SELECT stock FROM articles WHERE id = ?', [article.id]);
          if (rows.length > 0) {
            const stockRestaure = parseFloat(rows[0].stock) + parseFloat(article.quantite);
            await db.query('UPDATE articles SET stock = ? WHERE id = ?', [stockRestaure, article.id]);
          }
        }
      }
    }

    await db.query('DELETE FROM caisse WHERE id = ?', [req.params.id]);
    res.json({ message: 'Transaction supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;