const express = require("express");
const router = express.Router();
const controller = require("../controllers/formateurController");

router.put("/updateBank/:cin", controller.updateBank);


module.exports = router;
