const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true },
  nom: { type: String, required: true },
  prixAchat: { type: Number, required: true },
  prixVente: { type: Number, required: true },
  uniteMesure: { type: String, required: true },
  stock: { type: Number, default: 0 },
  seuilAlerte: { type: Number, default: 0 },
});

module.exports = mongoose.model('Article', ArticleSchema);