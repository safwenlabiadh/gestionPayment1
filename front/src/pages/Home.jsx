import { Link } from "react-router-dom";
import "../CSS/Home.css";

export default function Home() {
  return (
    <div className="home-container">
      <header className="home-header">
        <div className="logo">
          <i className="fas fa-file-invoice-dollar"></i>
          <span>Paiement</span>
        </div>
      </header>
      <main className="home-main">
        <div className="hero-section">
          <div className="hero-icon">
            <i className="fas fa-chart-line"></i>
          </div>
          <h1 className="welcome-title">
            Solution de Gestion de Paie
          </h1>
          <p className="welcome-subtitle">
            Simplifiez la gestion de votre paie avec notre plateforme intuitive. 
            Automatisez les calculs, générez les bulletins et respectez les obligations légales.
          </p>
        </div>
        <div className="auth-section">
          <div className="auth-buttons">
            <Link to="/login" className="btn btn-login">
              <i className="fas fa-sign-in-alt"></i>
              <span>Se connecter</span>
            </Link>
            <Link to="/signup" className="btn btn-signup">
              <i className="fas fa-user-plus"></i>
              <span>Créer un compte</span>
            </Link>
          </div>
        </div>
      </main>
      <footer className="home-footer">
        <p>&copy; 2024 PaySoft - Solution de Gestion de Paie. Tous droits réservés.</p>
      </footer>
    </div>
  );
}