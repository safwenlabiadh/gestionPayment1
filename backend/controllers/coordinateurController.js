const Coordinateur = require("../models/Coordinateur");


exports.updateFonction = async (req, res) => {
  const { fonction } = req.body;
  const user = await Coordinateur.findOneAndUpdate(
    { cin: req.params.cin },
    { fonction },
    { new: true }
  );
  res.json(user);
};

