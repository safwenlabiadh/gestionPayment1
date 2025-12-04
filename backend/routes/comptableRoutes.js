const express = require("express");
const router = express.Router();
const comptableController = require("../controllers/comptableController");


// Liste des utilisateurs
router.get("/users", comptableController.getAllUsers);

// Activer / désactiver
router.put("/toggle/:type/:id", comptableController.toggleStatus);

module.exports = router;
