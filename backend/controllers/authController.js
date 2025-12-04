const crypto = require("crypto");
const Formateur = require("../models/Formateur");
const Coordinateur = require("../models/Coordinateur");
const Comptable = require("../models/Comptable");

let nodemailer;
try {
  nodemailer = require("nodemailer");
} catch (e) {
  nodemailer = null; // optional dependency
}

exports.register = async (req, res) => {
  try {
    const {
      userType,
      cin,
      nom,
      prenom,
      rib,
      banque,
      banque_autre,
      email,
      password,
      fonction,
      specialite,
    } = req.body;

    if (!userType || !email || !password) {
      return res.status(400).json({ message: "Champs obligatoires manquants" });
    }

    const existingFormateur = await Formateur.findOne({ email });
    const existingCoordinateur = await Coordinateur.findOne({ email });
    const existingComptable = await Comptable.findOne({ email });

    if (existingFormateur || existingCoordinateur || existingComptable) {
      return res.status(400).json({ message: "Email déjà utilisé" });
    }

    const banqueFinale = banque === "Autre" ? banque_autre : banque;

    let user;

    if (userType === "formateur") {
      user = await Formateur.create({
        cin,
        nom,
        prenom,
        specialite,
        rib,
        banque: banqueFinale,
        email,
        password,
        etat: "desactive",
      });
    }

    else if (userType === "coordinateur") {
      user = await Coordinateur.create({
        cin,
        nom,
        prenom,
        fonction,
        rib,
        banque: banqueFinale,
        email,
        password,
        etat: "desactive",
      });
    }

    // COMPTABLE - Pas d'inscription via cette route
    else {
      return res.status(400).json({
        message: "Ce type d'utilisateur n'a pas accès à l'inscription",
      });
    }

    res.status(201).json({
      message: "Compte créé avec succès, en attente d'activation par le comptable 🔒",
      user,
    });

  } catch (error) {
    console.error("❌ Erreur register :", error.message);
    res.status(500).json({
      message: "Erreur inscription",
      error: error.message,
    });
  }
};



exports.login = async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    if (!email || !password || !userType) {
      return res.status(400).json({ message: "Champs manquants" });
    }

    let user;

    if (userType === "formateur") {
      user = await Formateur.findOne({ email });
    } 
    else if (userType === "coordinateur") {
      user = await Coordinateur.findOne({ email });
    }
    else if (userType === "comptable") {
      user = await Comptable.findOne({ email });
    }
    else {
      return res.status(400).json({ message: "Type d'utilisateur invalide" });
    }

    if (!user) {
      return res.status(404).json({ message: "Email incorrect !" });
    }

    // Vérification du statut pour formateur et coordinateur
    if ((userType === "formateur" || userType === "coordinateur")) {
      if (user.etat === "desactive") {
        return res.status(403).json({ 
          message: "Votre compte n'est pas encore activé. attendre l'activation par le comptable ❌" 
        });
      }
    }

    // Vérification du mot de passe
    const passwordField = userType === "comptable" ? user.pwd : user.password;

    if (passwordField !== password) {
      return res.status(400).json({ message: "Mot de passe incorrect !" });
    }

    res.json({
      message: "Connexion réussie ",
      user,
    });

  } catch (error) {
    console.error(" Erreur Connexion :", error.message);
    res.status(500).json({
      message: "Erreur serveur",
      error: error.message,
    });
  }
};


// ================= Forgot Password ==================
exports.forgotPassword = async (req, res) => {
  try {
    const { email, userType } = req.body;
    if (!email || !userType) return res.status(400).json({ message: "Email et userType requis" });

    let UserModel;
    if (userType === "formateur") UserModel = Formateur;
    else if (userType === "coordinateur") UserModel = Coordinateur;
    else if (userType === "comptable") UserModel = Comptable;
    else return res.status(400).json({ message: "Type d'utilisateur invalide" });

    const user = await UserModel.findOne({ email });
    if (!user) {
      // Security: always return same message to prevent email enumeration
      return res.status(200).json({ message: "Si l'adresse e-mail existe, un lien de réinitialisation sera envoyé." });
    }

    const token = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000; // 1h
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password/${token}`;

    // If nodemailer available and SMTP configured, try to send email
    if (nodemailer && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const mailOptions = {
        from: process.env.FROM_EMAIL || process.env.SMTP_USER,
        to: user.email,
        subject: "Réinitialisation de votre mot de passe",
        text: `Vous avez demandé la réinitialisation du mot de passe. Cliquez sur ce lien pour réinitialiser : ${resetUrl}`,
        html: `<p>Vous avez demandé la réinitialisation du mot de passe.</p><p>Cliquez sur <a href="${resetUrl}">ce lien</a> pour réinitialiser.</p>`,
      };

      try {
        await transporter.sendMail(mailOptions);
        return res.json({ message: "Si l'adresse e-mail existe, un lien de réinitialisation sera envoyé." });
      } catch (emailErr) {
        console.error("Email send error", emailErr);
        // Fallback: return token for dev (remove in production)
        return res.json({ message: "Token de réinitialisation (dev mode)", token, resetUrl });
      }
    }

    // Fallback: return token in response (useful for dev)
    return res.json({ message: "Token de réinitialisation (dev)", token, resetUrl });
  } catch (err) {
    console.error("forgotPassword error", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};


// ================= Reset Password ==================
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword, userType } = req.body;
    if (!token || !newPassword || !userType) return res.status(400).json({ message: "Token, newPassword et userType requis" });

    let UserModel;
    if (userType === "formateur") UserModel = Formateur;
    else if (userType === "coordinateur") UserModel = Coordinateur;
    else if (userType === "comptable") UserModel = Comptable;
    else return res.status(400).json({ message: "Type d'utilisateur invalide" });

    const user = await UserModel.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: "Token invalide ou expiré" });

    // Set password field according to model
    if (userType === "comptable") {
      user.pwd = newPassword;
    } else {
      user.password = newPassword;
    }

    // Clear reset token and expiry
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    
    try {
      await user.save();
      return res.json({ message: "Mot de passe réinitialisé avec succès ✅" });
    } catch (saveErr) {
      console.error("resetPassword save error", saveErr);
      return res.status(500).json({ message: "Erreur lors de la sauvegarde", error: saveErr.message });
    }
  } catch (err) {
    console.error("resetPassword error", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};