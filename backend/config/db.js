const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/gestion-payment", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(" MongoDB Connectée avec succès !");
  } catch (error) {
    console.error(" Erreur de connexion MongoDB :", error.message);
    process.exit(1); 
  }
};

module.exports = connectDB;
