const express = require("express");
const router = express.Router();
const controller = require("../controllers/coordinateurController");

router.put("/updateFonction/:cin", controller.updateFonction);

module.exports = router;
