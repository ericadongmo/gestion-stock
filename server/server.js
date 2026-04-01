require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { pool } = require('./config/database');
const authenticateToken = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ CORRIGÉ : CORS restreint aux origines connues
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Autoriser les requêtes sans Origin (Postman, scripts, même serveur)
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Origine non autorisée par CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '5mb' }));

// Santé de l'API (accessible sans token, utilisé par le healthcheck Docker)
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Gestion Stock API', timestamp: new Date().toISOString() });
});

// Routes publiques
app.use('/api/auth', require('./routes/auth'));

// Routes protégées par JWT
app.use('/api/articles',              authenticateToken, require('./routes/articles'));
app.use('/api/clients',               authenticateToken, require('./routes/clients'));
app.use('/api/fournisseurs',          authenticateToken, require('./routes/fournisseurs'));
app.use('/api/commandes-fournisseur', authenticateToken, require('./routes/commandesFournisseur'));
app.use('/api/receptions',            authenticateToken, require('./routes/receptions'));
app.use('/api/factures-fournisseur',  authenticateToken, require('./routes/facturesFournisseur'));
app.use('/api/devis',                 authenticateToken, require('./routes/devis'));
app.use('/api/commandes-client',      authenticateToken, require('./routes/commandesClient'));
app.use('/api/livraisons',            authenticateToken, require('./routes/livraisons'));
app.use('/api/factures-client',       authenticateToken, require('./routes/facturesClient'));
app.use('/api/caisse',                authenticateToken, require('./routes/caisse'));
app.use('/api/mouvements-stock',      authenticateToken, require('./routes/mouvementsStock'));
app.use('/api/regularisations',       authenticateToken, require('./routes/regularisations'));
app.use('/api/types',                 authenticateToken, require('./routes/types'));
app.use('/api/unites',                authenticateToken, require('./routes/unites'));

// Middleware d'erreur global (attrape tout ce qui n'a pas été géré)
app.use((err, req, res, next) => {
  console.error('[Erreur non gérée]', err.message);
  res.status(500).json({ error: 'Erreur serveur interne' });
});

// ✅ CORRIGÉ : conn.release() pour ne pas épuiser le pool
const startServer = async () => {
  let conn;
  try {
    conn = await pool.getConnection();
    console.log('✅ MySQL connecté avec succès');
    conn.release(); // ← CRUCIAL : relâcher immédiatement après le test
  } catch (err) {
    if (conn) conn.release();
    console.error('❌ Connexion MySQL échouée :', err.message);
    console.error('   Vérifiez DB_HOST, DB_USER, DB_PASSWORD, DB_NAME dans .env');
    process.exit(1);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Serveur démarré → http://localhost:${PORT}`);
    console.log(`   Health : http://localhost:${PORT}/api/health`);
  });
};

startServer();
module.exports = app;