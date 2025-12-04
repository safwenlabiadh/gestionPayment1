import React, { useState } from 'react';
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Form, InputGroup, Button } from 'react-bootstrap';
import CreateFormateurForm from "./CreateFormateurForm";
import CreateCoordinateurForm from "./CreateCoordinateurForm";

const ModernAuth = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: '',
    cin: '',
    nom: '',
    prenom: '',
    rib: '',
    banque: '',
    banque_autre: '',
    fonction: '',
    specialite: ''
  });
  
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Les mots de passe ne correspondent pas !");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setErrors({});

      const response = await axios.post("http://localhost:5000/api/register", formData);

      console.log("Réponse backend :", response.data);
      alert("Compte créé avec succès, en attente d'activation par le comptable !");
      navigate("/login");
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        userType: '',
        cin: '',
        nom: '',
        prenom: '',
        rib: '',
        banque: '',
        banque_autre: '',
        fonction: '',
        specialite: ''
      });

    } catch (error) {
      console.error("Erreur :", error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else if (error.response?.data?.message) {
        setMessage(error.response.data.message);
      } else {
        setMessage("Erreur de connexion au serveur !");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReturnToHome = () => {
    navigate("/");
  };

  return (
    <div className="modern-auth-container">
      <Container fluid>
        <Row className="justify-content-center align-items-center vh-100">
          <Col xl={6} lg={7} md={9}>
            {/* Bouton de retour */}
            <div className="mb-3">
              <Button 
                variant="outline-secondary" 
                onClick={handleReturnToHome}
                className="d-flex align-items-center"
              >
                <i className="bi bi-arrow-left me-2"></i>
                Retour à l'accueil
              </Button>
            </div>

            <Card className="glass-card p-4">
              <div className="text-center mb-4">
                <h4 className="fw-bold text-dark">
                  <i className="bi bi-person-plus me-2"></i>
                  Créer un compte
                </h4>
                <p className="text-muted">
                  Remplissez le formulaire pour créer votre compte
                </p>
              </div>

              <Form onSubmit={handleSubmit}>
                
                {/* TYPE UTILISATEUR */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <i className="bi bi-person-rolodex me-1"></i>
                    Type d'utilisateur
                  </Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <i className="bi bi-people"></i>
                    </InputGroup.Text>
                    <Form.Select
                      name="userType"
                      value={formData.userType}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Choisir type utilisateur</option>
                      <option value="formateur">Formateur</option>
                      <option value="coordinateur">Coordinateur</option>
                    </Form.Select>
                  </InputGroup>
                </Form.Group>

                {/* FORMULAIRE FORMATEUR */}
                {formData.userType === "formateur" && (
                  <CreateFormateurForm
                    formData={formData}
                    handleChange={handleChange}
                    errors={errors}
                  />
                )}

                {/* FORMULAIRE COORDINATEUR */}
                {formData.userType === "coordinateur" && (
                  <CreateCoordinateurForm
                    formData={formData}
                    handleChange={handleChange}
                    errors={errors}
                  />
                )}

                {/* EMAIL */}
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <i className="bi bi-at"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="votre@email.com"
                      required
                    />
                  </InputGroup>
                </Form.Group>

                {/* MOT DE PASSE */}
                <Form.Group className="mb-3">
                  <Form.Label>Mot de passe</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <i className="bi bi-key"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Entrez votre mot de passe"
                      required
                    />
                  </InputGroup>
                </Form.Group>

                {/* CONFIRMATION */}
                <Form.Group className="mb-4">
                  <Form.Label>Confirmer mot de passe</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <i className="bi bi-shield-check"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirmez votre mot de passe"
                      required
                    />
                  </InputGroup>
                </Form.Group>

                <button type="submit" className="auth-btn w-100 py-2" disabled={loading}>
                  {loading ? "Envoi en cours..." : "Créer mon compte"}
                </button>
              </Form>

              {message && (
                <div className="alert alert-info mt-3 text-center">{message}</div>
              )}
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default ModernAuth;