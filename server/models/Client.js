const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  email: { type: String, required: true },
  telephone: { type: String },
  adresse: { type: String },
  historiqueAchats: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vente' }],
});

module.exports = mongoose.model('Client', ClientSchema);