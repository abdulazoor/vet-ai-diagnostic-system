import React, { useMemo, useState } from "react";

const DiagnosticAssessment = ({
  pets = [],
  selectedPet = null,
  onBack,
  onContinue,
}) => {
  const [currentPetId, setCurrentPetId] = useState(
    selectedPet?.id || pets[0]?.id || ""
  );

  const [additionalNotes, setAdditionalNotes] = useState("");

  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState({});

  const activePet = useMemo(() => {
    if (selectedPet) {
      return selectedPet;
    }

    return pets.find((pet) => String(pet.id) === String(currentPetId));
  }, [pets, selectedPet, currentPetId]);

  const getSymptoms = () => {
    if (!activePet) {
      return [];
    }

    if (Array.isArray(activePet.symptoms)) {
      return activePet.symptoms;
    }

    return [];
  };

  const getImages = () => {
    if (!activePet) {
      return [];
    }

    if (Array.isArray(activePet.images)) {
      return activePet.images;
    }

    return [];
  };

  const symptoms = getSymptoms();
  const images = getImages();

  const validateAssessment = () => {
    const newErrors = {};

    if (!activePet) {
      newErrors.pet = "Please select a pet before continuing.";
    }

    if (symptoms.length === 0) {
      newErrors.symptoms =
        "Please add at least one symptom before starting the assessment.";
    }

    if (images.length === 0) {
      newErrors.images =
        "Please upload at least one image before starting the assessment.";
    }

    if (!consent) {
      newErrors.consent =
        "Please confirm that you understand the purpose of the assessment.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validateAssessment()) {
      return;
    }

    const assessmentData = {
      id: Date.now(),
      pet: activePet,
      symptoms,
      images,
      additionalNotes: additionalNotes.trim(),
      status: "Pending Analysis",
      createdAt: new Date().toISOString(),
    };

    if (typeof onContinue === "function") {
      onContinue(assessmentData);
    } else {
      console.log("Diagnostic assessment submitted:", assessmentData);
      alert("Assessment prepared successfully.");
    }
  };

  const handleBack = () => {
    if (typeof onBack === "function") {
      onBack();
      return;
    }

    window.history.back();
  };

  const getPetName = () => {
    return activePet?.petName || activePet?.name || "Selected Pet";
  };

  const getPetSpecies = () => {
    return activePet?.species || "Not provided";
  };

  const getPetBreed = () => {
    return activePet?.breed || "Not provided";
  };

  const getPetAge = () => {
    if (activePet?.age !== undefined && activePet?.age !== null) {
      return activePet.age;
    }

    return "Not provided";
  };

  const getPetGender = () => {
    return activePet?.gender || "Not provided";
  };

  const getImageSource = (image) => {
    if (typeof image === "string") {
      return image;
    }

    if (image?.preview) {
      return image.preview;
    }

    if (image?.url) {
      return image.url;
    }

    if (image?.src) {
      return image.src;
    }

    return "";
  };

  return (
    <div className="page-container diagnostic-assessment-page">
      <div className="page-content">
        <button
          type="button"
          className="back-button"
          onClick={handleBack}
        >
          ← Back
        </button>

        <div className="assessment-header">
          <div>
            <p className="page-label">Pet Owner</p>

            <h1>Diagnostic Assessment</h1>

            <p>
              Review your pet information, symptoms, and uploaded images
              before submitting the case for preliminary AI-assisted
              assessment.
            </p>
          </div>
        </div>

        {pets.length > 0 && !selectedPet && (
          <section className="assessment-section">
            <div className="section-heading">
              <div>
                <span className="section-number">01</span>
                <div>
                  <h2>Select Pet</h2>
                  <p>
                    Select the pet for this diagnostic assessment.
                  </p>
                </div>
              </div>
            </div>

            <select
              className="assessment-select"
              value={currentPetId}
              onChange={(event) => {
                setCurrentPetId(event.target.value);
                setErrors((previous) => ({
                  ...previous,
                  pet: "",
                }));
              }}
            >
              <option value="">Select a pet</option>

              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.petName || pet.name || "Unnamed Pet"}
                </option>
              ))}
            </select>

            {errors.pet && (
              <p className="field-error">{errors.pet}</p>
            )}
          </section>
        )}

        {pets.length === 0 && (
          <section className="assessment-empty">
            <div className="empty-pets-icon">🐾</div>

            <h2>No Pet Profile Available</h2>

            <p>
              Please create a pet profile before starting a diagnostic
              assessment.
            </p>

            <button
              type="button"
              className="auth-button"
              onClick={handleBack}
            >
              ← Return to My Pets
            </button>
          </section>
        )}

        {activePet && (
          <>
            <section className="assessment-section">
              <div className="section-heading">
                <div>
                  <span className="section-number">02</span>

                  <div>
                    <h2>Pet Information</h2>
                    <p>
                      Confirm the pet information associated with this
                      assessment.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pet-summary-card">
                <div className="pet-summary-icon">🐾</div>

                <div className="pet-summary-main">
                  <h3>{getPetName()}</h3>

                  <p>
                    {getPetSpecies()} • {getPetBreed()}
                  </p>
                </div>

                <div className="pet-summary-details">
                  <div>
                    <span>Age</span>
                    <strong>{getPetAge()}</strong>
                  </div>

                  <div>
                    <span>Gender</span>
                    <strong>{getPetGender()}</strong>
                  </div>
                </div>
              </div>
            </section>

            <section className="assessment-section">
              <div className="section-heading">
                <div>
                  <span className="section-number">03</span>

                  <div>
                    <h2>Symptoms</h2>
                    <p>
                      Review the symptoms submitted for this pet.
                    </p>
                  </div>
                </div>

                <span className="count-badge">
                  {symptoms.length}{" "}
                  {symptoms.length === 1 ? "Symptom" : "Symptoms"}
                </span>
              </div>

              {symptoms.length > 0 ? (
                <div className="assessment-symptoms">
                  {symptoms.map((symptom, index) => {
                    const symptomName =
                      typeof symptom === "string"
                        ? symptom
                        : symptom?.name ||
                          symptom?.symptom ||
                          symptom?.title ||
                          "Unnamed symptom";

                    const symptomDescription =
                      typeof symptom === "object"
                        ? symptom?.description ||
                          symptom?.details ||
                          ""
                        : "";

                    return (
                      <div
                        className="assessment-symptom-card"
                        key={`${symptomName}-${index}`}
                      >
                        <div className="symptom-check">✓</div>

                        <div>
                          <strong>{symptomName}</strong>

                          {symptomDescription && (
                            <p>{symptomDescription}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="section-empty">
                  <span>!</span>

                  <div>
                    <strong>No symptoms have been recorded.</strong>
                    <p>
                      Add symptom information before submitting the
                      assessment.
                    </p>
                  </div>
                </div>
              )}

              {errors.symptoms && (
                <p className="field-error">{errors.symptoms}</p>
              )}
            </section>

            <section className="assessment-section">
              <div className="section-heading">
                <div>
                  <span className="section-number">04</span>

                  <div>
                    <h2>Uploaded Images</h2>
                    <p>
                      Review the images that will be considered for
                      image-based analysis.
                    </p>
                  </div>
                </div>

                <span className="count-badge">
                  {images.length}{" "}
                  {images.length === 1 ? "Image" : "Images"}
                </span>
              </div>

              {images.length > 0 ? (
                <div className="assessment-images-grid">
                  {images.map((image, index) => {
                    const source = getImageSource(image);

                    return (
                      <div
                        className="assessment-image-card"
                        key={`${source}-${index}`}
                      >
                        {source ? (
                          <img
                            src={source}
                            alt={`Uploaded pet image ${index + 1}`}
                          />
                        ) : (
                          <div className="image-placeholder">
                            🖼️
                          </div>
                        )}

                        <div className="image-card-footer">
                          <span>Image {index + 1}</span>

                          <span className="image-status">
                            Ready
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="section-empty">
                  <span>!</span>

                  <div>
                    <strong>No images have been uploaded.</strong>
                    <p>
                      Upload a relevant pet image before submitting
                      the assessment.
                    </p>
                  </div>
                </div>
              )}

              {errors.images && (
                <p className="field-error">{errors.images}</p>
              )}
            </section>

            <section className="assessment-section">
              <div className="section-heading">
                <div>
                  <span className="section-number">05</span>

                  <div>
                    <h2>Additional Information</h2>
                    <p>
                      Add any other observations that may help provide
                      context for the assessment.
                    </p>
                  </div>
                </div>
              </div>

              <textarea
                className="assessment-textarea"
                value={additionalNotes}
                onChange={(event) =>
                  setAdditionalNotes(event.target.value)
                }
                placeholder="Describe any additional observations, recent changes, or concerns about your pet..."
                rows={5}
              />
            </section>

            <section className="assessment-information">
              <div className="information-icon">ⓘ</div>

              <div>
                <h3>About AI-Assisted Assessment</h3>

                <p>
                  The submitted image and symptom information will be
                  used as inputs for the proposed AI-assisted
                  diagnostic workflow. The resulting information is
                  intended to provide preliminary support and should
                  not be considered a confirmed veterinary diagnosis.
                </p>
              </div>
            </section>

            <section className="assessment-consent">
              <label className="consent-label">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => {
                    setConsent(event.target.checked);

                    if (event.target.checked) {
                      setErrors((previous) => ({
                        ...previous,
                        consent: "",
                      }));
                    }
                  }}
                />

                <span>
                  I understand that this assessment is intended for
                  preliminary veterinary support and that the result
                  does not replace professional veterinary evaluation.
                </span>
              </label>

              {errors.consent && (
                <p className="field-error">{errors.consent}</p>
              )}
            </section>

            <div className="assessment-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={handleBack}
              >
                ← Back
              </button>

              <button
                type="button"
                className="auth-button"
                onClick={handleContinue}
              >
                Continue to Analysis →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DiagnosticAssessment;

