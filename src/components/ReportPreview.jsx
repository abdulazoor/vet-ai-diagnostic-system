import React from "react";

const ReportPreview = ({
  report = {},
  onClose,
  onPrint,
}) => {
  const pet = report.pet || {};

  const petName =
    report.petName ||
    pet.name ||
    pet.petName ||
    "Not provided";

  const species =
    report.species ||
    pet.species ||
    "Not provided";

  const breed =
    report.breed ||
    pet.breed ||
    "Not provided";

  const age =
    report.age ||
    pet.age ||
    "Not provided";

  const gender =
    report.gender ||
    pet.gender ||
    "Not provided";

  const medicalHistory =
    report.medicalHistory ||
    pet.medicalHistory ||
    "No medical history provided.";

  const diagnosis =
    report.diagnosis ||
    report.aiSuggestion ||
    report.aiResult?.condition ||
    "No diagnostic suggestion available.";

  const confidence =
    report.confidence ??
    report.aiResult?.confidence;

  const veterinarian =
    report.veterinarianName ||
    report.veterinarian ||
    "Not reviewed by a veterinarian";

  const veterinarianAssessment =
    report.veterinarianAssessment ||
    report.assessment ||
    "No veterinarian assessment has been recorded.";

  const prescription =
    report.prescription || null;

  const symptoms = Array.isArray(
    report.symptoms
  )
    ? report.symptoms
    : [];

  const images = Array.isArray(
    report.images
  )
    ? report.images
    : [];

  const reportId =
    report.id ||
    report.reportId ||
    "Pending";

  const createdAt = report.createdAt
    ? new Date(report.createdAt)
    : null;

  const formattedDate =
    createdAt &&
    !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : "Date unavailable";

  const getSymptomName = (symptom) => {
    if (typeof symptom === "string") {
      return symptom;
    }

    return (
      symptom?.name ||
      symptom?.symptom ||
      symptom?.title ||
      "Unnamed symptom"
    );
  };

  const getPrescriptionValue = (
    field,
    fallback = "Not provided"
  ) => {
    if (!prescription) {
      return fallback;
    }

    return (
      prescription[field] ||
      fallback
    );
  };

  return (
    <div className="report-preview-wrapper">

      {/* Report Toolbar */}

      <div className="report-preview-toolbar">

        <div>
          <span className="page-label">
            Diagnostic Documentation
          </span>

          <h2>
            Veterinary Diagnostic Report
          </h2>
        </div>

        <div className="report-preview-actions">

          {typeof onPrint === "function" && (
            <button
              type="button"
              className="auth-button"
              onClick={onPrint}
            >
              🖨 Print Report
            </button>
          )}

          {typeof onClose === "function" && (
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
            >
              Close
            </button>
          )}

        </div>

      </div>

      {/* Printable Report */}

      <article
        className="report-preview-document"
        id="veterinary-report"
      >

        {/* Report Header */}

        <header className="report-document-header">

          <div>

            <p className="report-document-label">
              AI-POWERED VETERINARY DIAGNOSTIC
              AND PRESCRIPTION SUPPORT SYSTEM
            </p>

            <h1>
              Veterinary Diagnostic Report
            </h1>

            <p>
              Case and diagnostic assessment
              summary
            </p>

          </div>

          <div className="report-document-reference">

            <span>
              Report ID
            </span>

            <strong>
              {reportId}
            </strong>

            <span>
              Generated
            </span>

            <strong>
              {formattedDate}
            </strong>

          </div>

        </header>

        {/* Pet Information */}

        <section className="report-section">

          <div className="report-section-heading">

            <span>
              🐾
            </span>

            <h2>
              Pet Information
            </h2>

          </div>

          <div className="report-information-grid">

            <div className="report-information-item">

              <span>
                Pet Name
              </span>

              <strong>
                {petName}
              </strong>

            </div>

            <div className="report-information-item">

              <span>
                Species
              </span>

              <strong>
                {species}
              </strong>

            </div>

            <div className="report-information-item">

              <span>
                Breed
              </span>

              <strong>
                {breed}
              </strong>

            </div>

            <div className="report-information-item">

              <span>
                Age
              </span>

              <strong>
                {age}
              </strong>

            </div>

            <div className="report-information-item">

              <span>
                Gender
              </span>

              <strong>
                {gender}
              </strong>

            </div>

          </div>

        </section>

        {/* Medical History */}

        <section className="report-section">

          <div className="report-section-heading">

            <span>
              📋
            </span>

            <h2>
              Medical History
            </h2>

          </div>

          <p className="report-paragraph">
            {medicalHistory}
          </p>

        </section>

        {/* Symptoms */}

        <section className="report-section">

          <div className="report-section-heading">

            <span>
              🩺
            </span>

            <h2>
              Reported Symptoms
            </h2>

          </div>

          {symptoms.length > 0 ? (

            <ul className="report-symptom-list">

              {symptoms.map(
                (symptom, index) => (
                  <li
                    key={`${getSymptomName(
                      symptom
                    )}-${index}`}
                  >
                    {getSymptomName(
                      symptom
                    )}
                  </li>
                )
              )}

            </ul>

          ) : (

            <p className="report-paragraph">
              No symptoms were recorded.
            </p>

          )}

        </section>

        {/* Uploaded Images */}

        <section className="report-section">

          <div className="report-section-heading">

            <span>
              🖼️
            </span>

            <h2>
              Submitted Images
            </h2>

          </div>

          {images.length > 0 ? (

            <div className="report-image-grid">

              {images.map(
                (image, index) => {

                  const imageSource =
                    typeof image === "string"
                      ? image
                      : image?.url ||
                        image?.imageUrl ||
                        image?.preview;

                  return (
                    <div
                      className="report-image-item"
                      key={
                        image?.id ||
                        `report-image-${index}`
                      }
                    >

                      {imageSource ? (
                        <img
                          src={imageSource}
                          alt={`Submitted pet image ${
                            index + 1
                          }`}
                        />
                      ) : (
                        <div className="report-image-placeholder">
                          Image unavailable
                        </div>
                      )}

                    </div>
                  );
                }
              )}

            </div>

          ) : (

            <p className="report-paragraph">
              No images were submitted for this
              case.
            </p>

          )}

        </section>

        {/* AI Analysis */}

        <section className="report-section report-ai-section">

          <div className="report-section-heading">

            <span>
              🤖
            </span>

            <h2>
              AI-Assisted Analysis
            </h2>

          </div>

          <div className="report-ai-result">

            <div>

              <span>
                Preliminary Diagnostic Suggestion
              </span>

              <strong>
                {diagnosis}
              </strong>

            </div>

            {confidence !== undefined &&
              confidence !== null && (
                <div className="report-confidence">

                  <span>
                    Model Confidence
                  </span>

                  <strong>
                    {typeof confidence ===
                    "number"
                      ? `${Math.round(
                          confidence > 1
                            ? confidence
                            : confidence * 100
                        )}%`
                      : confidence}
                  </strong>

                </div>
              )}

          </div>

          <div className="report-warning">

            <strong>
              Important:
            </strong>

            <span>
              AI-generated results are intended
              to provide preliminary decision
              support and should not replace
              professional veterinary assessment.
            </span>

          </div>

        </section>

        {/* Veterinarian Assessment */}

        <section className="report-section">

          <div className="report-section-heading">

            <span>
              👨‍⚕️
            </span>

            <h2>
              Veterinary Assessment
            </h2>

          </div>

          <div className="report-veterinarian">

            <div className="report-information-item">

              <span>
                Veterinary Professional
              </span>

              <strong>
                {veterinarian}
              </strong>

            </div>

          </div>

          <p className="report-paragraph">
            {veterinarianAssessment}
          </p>

        </section>

        {/* Prescription */}

        <section className="report-section">

          <div className="report-section-heading">

            <span>
              💊
            </span>

            <h2>
              Prescription and Treatment
            </h2>

          </div>

          {prescription ? (

            <div className="report-prescription">

              <div className="report-prescription-grid">

                <div className="report-information-item">

                  <span>
                    Medication
                  </span>

                  <strong>
                    {getPrescriptionValue(
                      "medication"
                    )}
                  </strong>

                </div>

                <div className="report-information-item">

                  <span>
                    Dosage
                  </span>

                  <strong>
                    {getPrescriptionValue(
                      "dosage"
                    )}
                  </strong>

                </div>

                <div className="report-information-item">

                  <span>
                    Frequency
                  </span>

                  <strong>
                    {getPrescriptionValue(
                      "frequency"
                    )}
                  </strong>

                </div>

                <div className="report-information-item">

                  <span>
                    Duration
                  </span>

                  <strong>
                    {getPrescriptionValue(
                      "duration"
                    )}
                  </strong>

                </div>

              </div>

              <div className="report-treatment-notes">

                <span>
                  Treatment Instructions
                </span>

                <p>
                  {getPrescriptionValue(
                    "instructions",
                    "No additional treatment instructions provided."
                  )}
                </p>

              </div>

            </div>

          ) : (

            <p className="report-paragraph">
              No prescription or treatment
              recommendation has been issued for
              this case.
            </p>

          )}

        </section>

        {/* Report Footer */}

        <footer className="report-document-footer">

          <p>
            This report contains AI-assisted
            veterinary diagnostic support
            information and should be interpreted
            by an appropriately qualified veterinary
            professional.
          </p>

          <span>
            AI-Powered Veterinary Diagnostic and
            Prescription Support System
          </span>

        </footer>

      </article>

    </div>
  );
};

export default ReportPreview;

