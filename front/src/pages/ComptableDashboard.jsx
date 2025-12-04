import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ComptableDashboard() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState(""); // 🔍 recherche ajoutée
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/comptable/users");
      const data = await res.json();
      
      const allUsers = [
        ...data.formateurs.map((f) => ({ 
          ...f, 
          type: "formateur",
          etat: f.etat || "desactive"
        })),
        ...data.coordinateurs.map((c) => ({ 
          ...c, 
          type: "coordinateur",
          etat: c.etat || "desactive"
        })),
      ];

      setUsers(allUsers);
    } catch (err) {
      console.error("Erreur fetch :", err);
    }
  };

  const toggleStatus = async (id, type) => {
    try {
      const res = await fetch(
        `http://localhost:5000/comptable/toggle/${type}/${id}`,
        { method: "PUT" }
      );

      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.message || "Erreur modification");
        return;
      }

      const result = await res.json();

      setUsers(prev =>
        prev.map(u =>
          u._id === result.user._id ? { ...u, etat: result.user.etat } : u
        )
      );

      fetchUsers();

    } catch (error) {
      console.error("Erreur toggle :", error);
      alert("Erreur connexion");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  // 🔍 Recherche
  const filteredUsers = users.filter((u) =>
    `${u.nom} ${u.prenom} ${u.email} ${u.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-primary">Tableau de bord du comptable</h2>

        <button 
          className="btn btn-outline-danger"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          Déconnexion
        </button>
      </div>

      {/* 🔍 Barre de recherche */}
      <input
        type="text"
        className="form-control mb-3"
        placeholder="Rechercher un utilisateur..."
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="card shadow rounded-4 p-3">
        <h5 className="fw-semibold mb-3">Gestion des comptes utilisateurs</h5>

        <table className="table table-bordered align-middle">
          <thead className="table-light">
            <tr>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center text-muted">
                  Aucun utilisateur trouvé
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => (
                <tr key={u._id}>
                  <td>{u.nom}</td>
                  <td>{u.prenom}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge bg-primary text-capitalize">
                      {u.type}
                    </span>
                  </td>
                  <td>
                    {u.etat === "active" ? (
                      <span className="badge bg-success">Activé</span>
                    ) : (
                      <span className="badge bg-danger">Désactivé</span>
                    )}
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${
                        u.etat === "active"
                          ? "btn-outline-danger"
                          : "btn-outline-success"
                      }`}
                      onClick={() => toggleStatus(u._id, u.type)}
                    >
                      {u.etat === "active" ? "Désactiver" : "Activer"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
