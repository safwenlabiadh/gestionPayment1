const mongoose = require("mongoose");

const ComptableSchema = new mongoose.Schema({
  cin: { type: Number, required: true, unique: true },
  nom: { type: String, required: true },
  prenom: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  pwd: { type: String, required: true }
});

module.exports = mongoose.model("Comptable", ComptableSchema);
