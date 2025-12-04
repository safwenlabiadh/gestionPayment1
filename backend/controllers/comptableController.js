const Formateur = require("../models/Formateur");
const Coordinateur = require("../models/Coordinateur");

exports.getAllUsers = async (req, res) => {
  try {
    console.log("📥 Requête pour obtenir tous les utilisateurs");
    
    const formateurs = await Formateur.find().select('-password');
    const coordinateurs = await Coordinateur.find().select('-password');

    console.log(`📊 Formateurs trouvés: ${formateurs.length}`);
    console.log(`📊 Coordinateurs trouvés: ${coordinateurs.length}`);

    res.json({ 
      success: true,
      formateurs, 
      coordinateurs 
    });
  } catch (error) {
    console.error("❌ Erreur getAllUsers :", error);
    res.status(500).json({ 
      success: false,
      message: "Erreur serveur", 
      error: error.message 
    });
  }
};

exports.toggleStatus = async (req, res) => {
  try {
    const { id, type } = req.params;
    
    console.log(`🔄 Toggle request - ID: ${id}, Type: ${type}`);

    let user;
    let userModel;

    // Trouver l'utilisateur selon le type
    if (type === "formateur") {
      userModel = Formateur;
    } else if (type === "coordinateur") {
      userModel = Coordinateur;
    } else {
      return res.status(400).json({ 
        success: false,
        message: "Type d'utilisateur invalide" 
      });
    }

    user = await userModel.findById(id);
    
    if (!user) {
      console.log("❌ Utilisateur non trouvé");
      return res.status(404).json({ 
        success: false,
        message: "Utilisateur introuvable" 
      });
    }

    console.log(`📝 Utilisateur trouvé: ${user.nom} ${user.prenom}, État actuel: ${user.etat}`);

    // Basculer l'état
    user.etat = user.etat === "active" ? "desactive" : "active";
    await user.save();

    console.log(`✅ Nouvel état: ${user.etat}`);

    res.json({
      success: true,
      message: `Compte ${user.etat === "active" ? "activé" : "désactivé"} avec succès`,
      user: {
        _id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        type: type,
        etat: user.etat
      }
    });

  } catch (error) {
    console.error("❌ Erreur toggleStatus :", error);
    res.status(500).json({ 
      success: false,
      message: "Erreur serveur", 
      error: error.message 
    });
  }
};