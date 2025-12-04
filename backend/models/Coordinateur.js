const mongoose = require("mongoose");

const CoordinateurSchema = new mongoose.Schema({
  cin: { type: Number, required: true, unique: true },
  nom: { type: String, required: true },
  prenom: { type: String, required: true },
  fonction: { type: String, required: true },
  rib: { type: Number, required: true },
  banque: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  etat: { type: String, enum: ["active", "desactive"], default: "desactive" },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date }
});

module.exports = mongoose.model("Coordinateur", CoordinateurSchema);
