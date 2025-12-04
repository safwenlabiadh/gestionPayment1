import React, { useState, useRef } from "react";
import Tesseract from 'tesseract.js';

export default function FormateurProfile() {
  const initialUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch (e) {
      return null;
    }
  })();

  const [user, setUser] = useState(initialUser);
  const [editMode, setEditMode] = useState(false);
  const [rib, setRib] = useState(user?.rib || "");
  const [banque, setBanque] = useState(user?.banque || "");
  const [banqueAutre, setBanqueAutre] = useState(user?.banque_autre || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  // Fonction pour traiter l'image avec OCR
  const processImageWithOCR = async (imageFile) => {
    setOcrLoading(true);
    setOcrProgress(0);
    setError(null);

    try {
      const { data: { text } } = await Tesseract.recognize(
        imageFile,
        'fra+eng', // Français et Anglais
        {
        
          logger: m => {
            if (m.status === 'recognizing text') {
              setOcrProgress(Math.round(m.progress * 100));
            }
          }
        }
      );

      console.log("Texte extrait par OCR:", text); // Debug

      // Extraire le RIB du texte (20 ou 24 chiffres)
      const ribMatch = text.match(/\b\d{20,24}\b/);
      const extractedRIB = ribMatch ? ribMatch[0] : null;

      // Détection automatique des banques
      const bankKeywords = {
        'BIAT': ['biat', 'BIAT'],
        'BNA': ['bna', 'BNA', 'banque nationale'],
        'ATB': ['atb', 'ATB', 'arab tunisian bank'],
        'Amen Bank': ['amen', 'Amen', 'amen bank']
      };
      
      let detectedBank = '';
      for (const [bank, keywords] of Object.entries(bankKeywords)) {// Parcourir chaque banque et ses mots-clés
        if (keywords.some(keyword => text.toLowerCase().includes(keyword.toLowerCase()))) {
          detectedBank = bank;
          break;
        }
      }

      // Si aucune banque connue n'est détectée, chercher "Autre"
      if (!detectedBank) {
        const otherBankMatch = text.match(/(banque|bank)\s+([a-zA-Z\s]{3,})/i);
        if (otherBankMatch) {// Correspondance trouvée pour une banque autre
          detectedBank = "Autre";
          const autreBanqueNom = otherBankMatch[2].trim();// Nom de la banque après "banque" ou "bank"
          setBanqueAutre(autreBanqueNom);
          console.log("Banque autre détectée:", autreBanqueNom);
        }
      }

      console.log("Banque détectée:", detectedBank); 
      console.log("RIB détecté:", extractedRIB); 


      if (extractedRIB) {
        setRib(extractedRIB);
      }

      if (detectedBank) {
        setBanque(detectedBank);
      }

      if (!extractedRIB && !detectedBank) {
        setError("Aucun RIB ou information bancaire détecté dans l'image. Veuillez saisir manuellement.");
      } else {
        const successMsg = [];
        if (extractedRIB) successMsg.push(`RIB détecté: ${extractedRIB}`);
        if (detectedBank) successMsg.push(`Banque détectée: ${detectedBank}`);
        if (detectedBank === "Autre" && banqueAutre) successMsg.push(`Nom banque: ${banqueAutre}`);
        
        setError(`OCR réussi! ${successMsg.join(' | ')}`);
      }

    } catch (err) {
      console.error("Erreur OCR:", err);
      setError("Erreur lors de l'analyse de l'image. Veuillez saisir manuellement.");
    } finally {
      setOcrLoading(false);
      setOcrProgress(0);
    }
  };

  // Gestion du fichier image
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Vérification du type de fichier
    if (!file.type.startsWith('image/')) {
      setError("Veuillez sélectionner un fichier image valide.");
      return;
    }

    // Vérification de la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("L'image ne doit pas dépasser 5MB.");
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);

    // Lancer l'OCR automatiquement
    processImageWithOCR(file);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setError(null);
  };

  const handleSave = async () => {
    setError(null);
    
    // Validation
    if (!rib) {
      setError("Le RIB est obligatoire.");
      return;
    }
    
    if (!banque) {
      setError("La banque est obligatoire.");
      return;
    }
    
    if (banque === "Autre" && !banqueAutre) {
      setError("Veuillez spécifier le nom de votre banque.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        rib: rib.trim(),
        banque: banque.trim(),
        banque_autre: banque === "Autre" ? banqueAutre.trim() : "",
      };

      console.log("Données envoyées:", payload); // Debug

      const res = await fetch(`http://localhost:5000/formateur/updateBank/${user.cin}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      
      if (!res.ok) {
        const msg = data?.message || "Erreur lors de la mise à jour";
        setError(msg);
        setLoading(false);
        return;
      }

      console.log("Réponse du serveur:", data); // Debug

      // Vérifier que les données sont bien mises à jour
      const updatedUser = {
        ...user,
        rib: data.rib || payload.rib,
        banque: data.banque || payload.banque,
        banque_autre: data.banque_autre || payload.banque_autre
      };

      // Update local state + localStorage
      setUser(updatedUser);
      setRib(updatedUser.rib || "");
      setBanque(updatedUser.banque || "");
      setBanqueAutre(updatedUser.banque_autre || "");
      
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setEditMode(false);
      handleRemoveImage(); // Supprimer l'image après sauvegarde
      
      setError("Informations bancaires mises à jour avec succès!");
      
    } catch (err) {
      console.error("Erreur lors de la mise à jour des informations bancaires :", err);
      setError("Erreur réseau. Réessayez plus tard.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    setRib(user.rib || "");
    setBanque(user.banque || "");
    setBanqueAutre(user.banque_autre || "");
    setSelectedImage(null);
    setImagePreview(null);
    setError(null);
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

  return (
    <div className="container mt-5">
      {/* En-tête avec bouton de déconnexion */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary mb-0">
          <i className="bi bi-person-video3 me-2"></i>
          Profil Formateur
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
          <li className="list-group-item"><strong>Spécialité :</strong> {user.specialite}</li>
        </ul>

        <h5 className="text-secondary mt-4 mb-3">
          <i className="bi bi-bank me-2"></i>Informations bancaires
        </h5>

        {!editMode ? (
          <ul className="list-group list-group-flush">
            <li className="list-group-item">
              <strong>RIB :</strong> {rib || "Non renseigné"}
            </li>
            <li className="list-group-item">
              <strong>Banque :</strong> {banque || "Non renseignée"}
            </li>
            {banque === "Autre" && banqueAutre && (
              <li className="list-group-item">
                <strong>Nom Banque :</strong> {banqueAutre}
              </li>
            )}
          </ul>
        ) : (
          <div>
            {/* Section Importation d'image */}
            <div className="mb-4 p-3 border rounded bg-light">
              <h6 className="text-primary mb-3">
                <i className="bi bi-camera me-2"></i>
                Importation automatique depuis une image
              </h6>
              
              {!imagePreview ? (
                <div className="text-center border-dashed p-4 rounded">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*" // permet d'accepter uniquement les images
                    className="d-none"
                    id="imageUpload"
                    capture="environment" // Permet d'utiliser l'appareil photo sur mobile
                  />
                  <label htmlFor="imageUpload" className="btn btn-outline-primary mb-2">
                    <i className="bi bi-upload me-2"></i>
                    Choisir une image de RIB
                  </label>
                  <p className="text-muted small mb-0">
                    Formats supportés: JPG, PNG, JPEG (max 5MB)
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="mb-3">
                    <img 
                      src={imagePreview} 
                      alt="Aperçu RIB" 
                      className="img-fluid rounded shadow-sm"
                      style={{maxHeight: '200px'}}
                    />
                  </div>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={handleRemoveImage}
                    disabled={ocrLoading}
                  >
                    <i className="bi bi-trash me-1"></i>
                    Supprimer l'image
                  </button>
                </div>
              )}

              {ocrLoading && (
                <div className="mt-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <small className="text-muted">Analyse OCR en cours...</small>
                    <small className="text-primary">{ocrProgress}%</small>
                  </div>
                  <div className="progress" style={{height: '6px'}}>
                    <div 
                      className="progress-bar progress-bar-striped progress-bar-animated" 
                      style={{width: `${ocrProgress}%`}}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Séparateur */}
            <div className="d-flex align-items-center my-4">
              <hr className="flex-grow-1" />
              <span className="mx-3 text-muted">ou</span>
              <hr className="flex-grow-1" />
            </div>

            {/* Saisie manuelle */}
            <div className="mb-3">
              <label className="form-label">
                RIB <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                value={rib}
                onChange={(e) => setRib(e.target.value)}
                disabled={loading}
                placeholder="Saisir le RIB manuellement (20-24 chiffres)"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Banque <span className="text-danger">*</span>
              </label>
              <select
                className="form-select"
                value={banque}
                onChange={(e) => {
                  setBanque(e.target.value);
                  if (e.target.value !== "Autre") {
                    setBanqueAutre(""); // Réinitialiser le champ autre si on change de banque
                  }
                }}
                disabled={loading}
              >
                <option value="">-- Choisir --</option>
                <option value="BIAT">BIAT</option>
                <option value="BNA">BNA</option>
                <option value="ATB">ATB</option>
                <option value="Amen Bank">Amen Bank</option>
                <option value="Autre">Autre</option>
              </select>
            </div>

            {banque === "Autre" && (
              <div className="mb-3">
                <label className="form-label">
                  Nom de la Banque <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={banqueAutre}
                  onChange={(e) => setBanqueAutre(e.target.value)}
                  disabled={loading}
                  placeholder="Saisir le nom de votre banque"
                />
              </div>
            )}
          </div>
        )}

        {error && (
          <div className={`alert ${
            error.includes('réussi') || error.includes('succès') 
              ? 'alert-success' 
              : 'alert-danger'
          } mt-3`}>
            {error}
          </div>
        )}
      </div>

      <div className="mt-3 text-center">
        {!editMode ? (
          <div className="d-flex justify-content-center gap-2">
            <button
              className="btn btn-outline-primary fw-semibold"
              onClick={() => setEditMode(true)}
            >
              ✏️ Modifier les informations bancaires
            </button>
          </div>
        ) : (
          <div className="d-flex justify-content-center gap-2">
            <button
              className="btn btn-success fw-semibold"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  En cours...
                </>
              ) : (
                "💾 Enregistrer"
              )}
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