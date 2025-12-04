const express = require("express");
const app = express();
require("dotenv").config();
const connectDB = require("./config/db");
const cors = require("cors");

connectDB();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173' 
}));
app.use(express.json());

// Routes
app.use("/formateur", require("./routes/formateurRoutes"));
app.use("/coordinateur", require("./routes/coordinateurRoutes"));
app.use("/comptable", require("./routes/comptableRoutes"));
app.use("/api", require("./routes/authRoutes")); 

// Démarrage du serveur
app.listen(5000, () => console.log("Server running on port 5000"));
