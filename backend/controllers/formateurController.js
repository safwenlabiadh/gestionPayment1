const Formateur = require("../models/Formateur");

exports.updateBank = async (req, res) => {
  try {
    const { rib, banque,banque_autre } = req.body;
    const user = await Formateur.findOneAndUpdate(
      { cin: req.params.cin },
      { rib, banque, banque: banque === "Autre" ? banque_autre : banque },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
