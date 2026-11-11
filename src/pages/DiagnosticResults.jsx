import React, { useMemo } from "react";
import DiagnosticResultCard from "../components/DiagnosticResultCard";

const DiagnosticResults = ({
  assessment = null,
  result = null,
  onBack,
  onViewCase,
}) => {
  const assessmentData = useMemo(() => {
    if (assessment) {
      return assessment;
    }

    return {
      id: null,
      pet: null,
      symptoms: [],
      images: [],
      additionalNotes: "",
      status: "Preliminary",
      createdAt: new Date().toISOString(),
    };
  }, [assessment]);

  const resultData = useMemo(() => {
    if (result) {
      return result;
    }

    /*
     * Temporary frontend demonstration data.
     *
     * This is NOT a real AI diagnosis.
     * Django + the actual AI/image-analysis workflow
     * will replace this data later.
     */
    return {
      condition: "Preliminary Assessment",
      confidence: null,
      imageAnalysis:
        "The uploaded image has been received and is ready for image-analysis processing.",
      symptomAnalysis:
        "The submitted symptom information has been received and is ready for symptom-based analysis.",
      combinedAssessment:
        "A combined preliminary assessment will be generated after the image-analysis and symptom-analysis modules process the submitted case.",
      recommendation:
        "Submit the case for veterinary review. A qualified veterinary professional should evaluate the pet before any diagnosis or treatment decision is made.",
      status: "Preliminary",
    };
  }, [result]);

  const pet = assessmentData?.pet || null;

  const petName =
    pet?.petName ||
    pet?.name ||
    "Selected Pet";

  const species =
    pet?.species ||
    "Not provided";

  const breed =
    pet?.breed ||
    "Not provided";

  const age =
    pet?.age !== undefined && pet?.age !== null
      ? pet.age
      : "Not provided";

  const gender =
    pet?.gender ||
    "Not provided";

  const symptoms = Array.isArray(assessmentData?.symptoms)
    ? assessmentData.symptoms
    : [];

  const images = Array.isArray(assessmentData?.images)
    ? assessmentData.images
    : [];

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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

  const handleBack = () => {
    if (typeof onBack === "function") {
      onBack();
      return;
    }

    window.history.back();
  };

  const handleViewCase = () => {
    if (typeof onViewCase === "function") {
      onViewCase(assessmentData);
      return;
    }

    console.log("Assessment case:", assessmentData);
  };

  return (
    <div className="page-container diagnostic-results-page">
      <div className="page-content">

        <button
          type="button"
          className="back-button"
          onClick={handleBack}
        >
          ← Back
        </button>

        <div className="results-page-header">
          <div>
            <p className="page-label">Pet Owner</p>

            <h1>Diagnostic Results</h1>

            <p>
              Review the preliminary AI-assisted assessment generated
              from the submitted pet image and symptom information.
            </p>
          </div>

          <div className="results-status-badge">
            <span className="status-dot" />
            Preliminary Assessment
          </div>
        </div>

        <section className="case-summary-section">

          <div className="case-summary-heading">
            <div>
              <span className="section-number">01</span>

              <div>
                <h2>Assessment Summary</h2>

                <p>
                  Information associated with this diagnostic
                  assessment.
                </p>
              </div>
            </div>
          </div>

          <div className="case-summary-card">

            <div className="case-pet-icon">
              🐾
            </div>

            <div className="case-pet-information">
              <span>Pet</span>

              <h3>{petName}</h3>

              <p>
                {species} • {breed}
              </p>
            </div>

            <div className="case-summary-details">

              <div>
                <span>Age</span>
                <strong>{age}</strong>
              </div>

              <div>
                <span>Gender</span>
                <strong>{gender}</strong>
              </div>

              <div>
                <span>Assessment Date</span>
                <strong>
                  {formatDate(assessmentData.createdAt)}
                </strong>
              </div>

              <div>
                <span>Case Status</span>
                <strong>
                  {assessmentData.status || "Preliminary"}
                </strong>
              </div>

            </div>
          </div>
        </section>

        <section className="submitted-information-section">

          <div className="case-summary-heading">
            <div>
              <span className="section-number">02</span>

              <div>
                <h2>Submitted Information</h2>

                <p>
                  Symptoms and images submitted for the assessment.
                </p>
              </div>
            </div>
          </div>

          <div className="submitted-information-grid">

            <div className="submitted-info-card">

              <div className="submitted-info-header">
                <div className="submitted-info-icon">
                  🩺
                </div>

                <div>
                  <h3>Symptoms</h3>

                  <span>
                    {symptoms.length}{" "}
                    {symptoms.length === 1
                      ? "symptom"
                      : "symptoms"}
                  </span>
                </div>
              </div>

              {symptoms.length > 0 ? (
                <div className="submitted-symptoms-list">
                  {symptoms.map((symptom, index) => {

                    const name =
                      typeof symptom === "string"
                        ? symptom
                        : symptom?.name ||
                          symptom?.symptom ||
                          symptom?.title ||
                          "Unnamed symptom";

                    return (
                      <div
                        className="submitted-symptom-item"
                        key={`${name}-${index}`}
                      >
                        <span>✓</span>

                        <p>{name}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="submitted-empty-state">
                  No symptom information available.
                </div>
              )}

            </div>

            <div className="submitted-info-card">

              <div className="submitted-info-header">
                <div className="submitted-info-icon">
                  🖼️
                </div>

                <div>
                  <h3>Images</h3>

                  <span>
                    {images.length}{" "}
                    {images.length === 1
                      ? "image"
                      : "images"}
                  </span>
                </div>
              </div>

              {images.length > 0 ? (
                <div className="submitted-images-grid">
                  {images.slice(0, 4).map((image, index) => {

                    const source = getImageSource(image);

                    return (
                      <div
                        className="submitted-image-item"
                        key={`${source}-${index}`}
                      >
                        {source ? (
                          <img
                            src={source}
                            alt={`Submitted pet image ${index + 1}`}
                          />
                        ) : (
                          <div className="submitted-image-placeholder">
                            🖼️
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="submitted-empty-state">
                  No image information available.
                </div>
              )}

            </div>

          </div>
        </section>

        <section className="ai-results-section">

          <div className="case-summary-heading">
            <div>
              <span className="section-number">03</span>

              <div>
                <h2>AI-Assisted Analysis</h2>

                <p>
                  Preliminary analysis based on the submitted
                  information.
                </p>
              </div>
            </div>
          </div>

          <DiagnosticResultCard
            result={resultData}
            onBack={handleBack}
            onViewDetails={handleViewCase}
          />

        </section>

        {assessmentData.additionalNotes && (
          <section className="additional-notes-section">

            <div className="case-summary-heading">
              <div>
                <span className="section-number">04</span>

                <div>
                  <h2>Additional Information</h2>

                  <p>
                    Additional observations submitted with the case.
                  </p>
                </div>
              </div>
            </div>

            <div className="additional-notes-card">
              <p>{assessmentData.additionalNotes}</p>
            </div>

          </section>
        )}

        <section className="veterinary-review-notice">

          <div className="review-notice-icon">
            🩺
          </div>

          <div>
            <h3>Veterinary Review</h3>

            <p>
              The preliminary AI-assisted assessment is intended to
              support, not replace, professional veterinary
              decision-making. The case should be reviewed by a
              qualified veterinary professional before diagnosis or
              treatment decisions are made.
            </p>
          </div>

        </section>

        <div className="results-bottom-actions">

          <button
            type="button"
            className="secondary-button"
            onClick={handleBack}
          >
            ← Back to Assessment
          </button>

          <button
            type="button"
            className="auth-button"
            onClick={handleViewCase}
          >
            Continue to Case →
          </button>

        </div>

      </div>
    </div>
  );
};

export default DiagnosticResults;
