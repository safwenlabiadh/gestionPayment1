import React, { useState } from "react";

export default function CoordinateurProfile() {
  const initialUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch (e) {
      return null;
    }
  })();

  const [user, setUser] = useState(initialUser);
  const [editMode, setEditMode] = useState(false);
  const [fonction, setFonction] = useState(user?.fonction || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogout = () => {
    // Supprimer les données de l'utilisateur du localStorage
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  if (!user) {
    return (
      <div className="container mt-5">
        <div className="alert alert-warning text-center">
          <p>Aucune donnée trouvée. Veuillez vous connecter.</p>
          <button 
            className="btn btn-primary mt-2"
            onClick={() => window.location.href = "/login"}
          >
            Se connecter
          </button>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    setError(null);
    if (!fonction) {
      setError("La fonction est obligatoire.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/coordinateur/updateFonction/${user.cin}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fonction }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || "Erreur lors de la mise à jour");
        setLoading(false);
        return;
      }
      setUser(data);
      setFonction(data.fonction || "");
      localStorage.setItem("user", JSON.stringify(data));
      setEditMode(false);
    } catch (err) {
      setError("Erreur réseau. Réessayez plus tard.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFonction(user.fonction || "");
    setEditMode(false);
    setError(null);
  };

  return (
    <div className="container mt-5">
      {/* En-tête avec bouton de déconnexion */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary mb-0">
          <i className="bi bi-person-badge me-2"></i>
          Profil Coordinateur
        </h2>
        <button
          className="btn btn-outline-danger fw-semibold"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          Déconnexion
        </button>
      </div>

      <div className="card p-4 shadow-sm">
        <h5 className="text-secondary mb-3">
          <i className="bi bi-person-lines-fill me-2"></i>Informations personnelles
        </h5>

        <ul className="list-group list-group-flush">
          <li className="list-group-item"><strong>Nom :</strong> {user.nom}</li>
          <li className="list-group-item"><strong>Prénom :</strong> {user.prenom}</li>
          <li className="list-group-item"><strong>CIN :</strong> {user.cin}</li>
        </ul>

        <h5 className="text-secondary mt-4 mb-3">
          <i className="bi bi-briefcase me-2"></i>Fonction
        </h5>

        {!editMode ? (
          <ul className="list-group list-group-flush">
            <li className="list-group-item">
              <strong>Fonction :</strong> {fonction}
            </li>
          </ul>
        ) : (
          <div className="mb-3">
            <label className="form-label">Fonction</label>
            <input
              type="text"
              className="form-control"
              value={fonction}
              onChange={(e) => setFonction(e.target.value)}
              disabled={loading}
            />
          </div>
        )}

        <h5 className="text-secondary mt-4 mb-3">
          <i className="bi bi-bank me-2"></i>Informations bancaires
        </h5>

        <ul className="list-group list-group-flush">
          <li className="list-group-item"><strong>RIB :</strong> {user.rib}</li>
          <li className="list-group-item"><strong>Banque :</strong> {user.banque}</li>
          {user.banque === "Autre" && (
            <li className="list-group-item">
              <strong>Nom Banque :</strong> {user.banque_autre}
            </li>
          )}
        </ul>

        {error && <div className="alert alert-danger mt-3">{error}</div>}
      </div>

      <div className="mt-3 text-center">
        {!editMode ? (
          <button
            className="btn btn-outline-primary fw-semibold"
            onClick={() => setEditMode(true)}
          >
            ✏️ Modifier la fonction
          </button>
        ) : (
          <div className="d-flex justify-content-center gap-2">
            <button
              className="btn btn-success fw-semibold"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? "En cours..." : "💾 Enregistrer"}
            </button>
            <button
              className="btn btn-secondary fw-semibold"
              onClick={handleCancel}
              disabled={loading}
            >
              ❌ Annuler
            </button>
          </div>
        )}
      </div>
    </div>
  );
}