const mongoose = require('mongoose');

const FournisseurSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  email: { type: String, required: true },
  telephone: { type: String },
  adresse: { type: String },
  historiqueVentes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achat' }],
});

module.exports = mongoose.model('Fournisseur', FournisseurSchema);