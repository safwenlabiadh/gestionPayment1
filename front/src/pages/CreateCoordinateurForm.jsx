import { Form, InputGroup, Row, Col } from "react-bootstrap";

const CreateCoordinateurForm = ({ formData, handleChange }) => {
  return (
    <div className="coordinateur-form-section">
      {/* Informations Bancaires */}
      <div className="bank-info-section mt-4">
        <h6 className="section-title mb-4 text-primary">
          <i className="bi bi-bank me-2"></i>
          Informations Bancaires
        </h6>

        <Row>
          {/* RIB */}
          <Col md={8}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                <i className="bi bi-credit-card-2-front me-1"></i>
                RIB
              </Form.Label>

              <InputGroup>
                <InputGroup.Text className="input-icon">
                  <i className="bi bi-file-earmark-binary"></i>
                </InputGroup.Text>

                <Form.Control
                  type="text"
                  name="rib"
                  className="modern-input"
                  value={formData.rib
                    ?.replace(/\D/g, "")
                    .slice(0, 20)
                    .replace(/(.{4})/g, "$1 ")
                    .trim() || ""}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, "");
                    if (raw.length <= 20) {
                      handleChange({
                        target: { name: "rib", value: raw },
                      });
                    }
                  }}
                  placeholder="20 caractères du RIB"
                  maxLength="24" // 20 chiffres + espaces auto
                  required
                />
              </InputGroup>

              <Form.Text className="text-muted">
                Format: 20 chiffres (sans espaces)
              </Form.Text>
            </Form.Group>
          </Col>

          {/* Banque */}
          <Col md={4}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                <i className="bi bi-building me-1"></i>
                Banque
              </Form.Label>

              <InputGroup>
                <InputGroup.Text className="input-icon">
                  <i className="bi bi-bank2"></i>
                </InputGroup.Text>

                <Form.Select
                  name="banque"
                  className="modern-input"
                  value={formData.banque}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choisir la banque</option>
                  <option value="BH">BH</option>
                  <option value="AttijariBank">AttijariBank</option>
                  <option value="STB">STB</option>
                  <option value="ATB">ATB</option>
                  <option value="BNA">BNA</option>
                  <option value="UIB">UIB</option>
                  <option value="ZITOUNA">Zitouna</option>
                  <option value="Autre">Autre</option>
                </Form.Select>
              </InputGroup>
            </Form.Group>
          </Col>
        </Row>

        {/* Banque Autre */}
        {formData.banque === "Autre" && (
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              <i className="bi bi-pencil me-1"></i>
              Nom de la banque
            </Form.Label>
            <InputGroup>
              <InputGroup.Text className="input-icon">
                <i className="bi bi-building"></i>
              </InputGroup.Text>

              <Form.Control
                type="text"
                name="banque_autre"
                className="modern-input"
                value={formData.banque_autre}
                onChange={handleChange}
                placeholder="Précisez le nom de votre banque"
              />
            </InputGroup>
          </Form.Group>
        )}
      </div>

      {/* Informations Coordinateur */}
      <h6 className="section-title mb-4 text-primary">
        <i className="bi bi-person-badge me-2"></i>
        Informations du Coordinateur
      </h6>

      <Row>
        {/* CIN */}
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              <i className="bi bi-credit-card me-1"></i>
              CIN
            </Form.Label>

            <InputGroup>
              <InputGroup.Text className="input-icon">
                <i className="bi bi-card-text"></i>
              </InputGroup.Text>

              <Form.Control
                type="text"
                name="cin"
                className="modern-input"
                value={formData.cin}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "");
                  if (raw.length <= 8) {
                    handleChange({ target: { name: "cin", value: raw } });
                  }
                }}
                placeholder="Numéro de CIN"
                required
              />
            </InputGroup>

            <Form.Text className="text-muted">Format: 8 chiffres</Form.Text>
          </Form.Group>
        </Col>

        {/* Fonction */}
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              <i className="bi bi-briefcase me-1"></i>
              Fonction
            </Form.Label>

            <InputGroup>
              <InputGroup.Text className="input-icon">
                <i className="bi bi-person-gear"></i>
              </InputGroup.Text>

              <Form.Control
                type="text"
                name="fonction"
                className="modern-input"
                value={formData.fonction}
                onChange={handleChange}
                placeholder="Ex: Coordinateur Pédagogique"
                required
              />
            </InputGroup>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        {/* Nom */}
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              <i className="bi bi-person me-1"></i>
              Nom
            </Form.Label>

            <InputGroup>
              <InputGroup.Text className="input-icon">
                <i className="bi bi-person-vcard"></i>
              </InputGroup.Text>

              <Form.Control
                type="text"
                name="nom"
                className="modern-input"
                value={formData.nom}
                onChange={handleChange}
                placeholder="Votre nom de famille"
                required
              />
            </InputGroup>
          </Form.Group>
        </Col>

        {/* Prénom */}
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              <i className="bi bi-person me-1"></i>
              Prénom
            </Form.Label>

            <InputGroup>
              <InputGroup.Text className="input-icon">
                <i className="bi bi-person-vcard"></i>
              </InputGroup.Text>

              <Form.Control
                type="text"
                name="prenom"
                className="modern-input"
                value={formData.prenom}
                onChange={handleChange}
                placeholder="Votre prénom"
                required
              />
            </InputGroup>
          </Form.Group>
        </Col>
      </Row>
    </div>
  );
};

export default CreateCoordinateurForm;
