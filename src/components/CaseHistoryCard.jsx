import React from "react";

const CaseHistoryCard = ({
  caseRecord = {},
  onView,
}) => {
  const pet = caseRecord.pet || {};

  const petName =
    caseRecord.petName ||
    pet.petName ||
    pet.name ||
    "Unnamed Pet";

  const species =
    caseRecord.species ||
    pet.species ||
    "Not provided";

  const breed =
    caseRecord.breed ||
    pet.breed ||
    "Not provided";

  const diagnosis =
    caseRecord.diagnosis ||
    caseRecord.aiSuggestion ||
    caseRecord.aiResult?.condition ||
    "Assessment unavailable";

  const veterinarian =
    caseRecord.veterinarianName ||
    caseRecord.veterinarian ||
    "Veterinary professional";

  const status =
    caseRecord.status ||
    "Under Review";

  const symptoms = Array.isArray(
    caseRecord.symptoms
  )
    ? caseRecord.symptoms
    : [];

  const imageCount = Array.isArray(
    caseRecord.images
  )
    ? caseRecord.images.length
    : Number(caseRecord.imageCount || 0);

  const hasPrescription =
    Boolean(
      caseRecord.prescription ||
      caseRecord.prescriptionId ||
      caseRecord.hasPrescription
    );

  const createdAt = caseRecord.createdAt
    ? new Date(caseRecord.createdAt)
    : null;

  const formattedDate =
    createdAt &&
    !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "Date unavailable";

  const getStatusClass = (value) => {
    const normalized = String(value)
      .toLowerCase()
      .replace(/\s+/g, "-");

    if (
      normalized.includes("complete") ||
      normalized.includes("completed")
    ) {
      return "case-history-status completed";
    }

    if (
      normalized.includes("review")
    ) {
      return "case-history-status review";
    }

    if (
      normalized.includes("treatment")
    ) {
      return "case-history-status treatment";
    }

    if (
      normalized.includes("cancel")
    ) {
      return "case-history-status cancelled";
    }

    return "case-history-status";
  };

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

  const handleView = () => {
    if (typeof onView === "function") {
      onView(caseRecord);
    }
  };

  return (
    <article className="case-history-card">

      {/* Header */}

      <div className="case-history-card-header">

        <div className="case-history-pet">

          <div className="case-history-pet-icon">
            🐾
          </div>

          <div>

            <span>
              Pet
            </span>

            <h3>
              {petName}
            </h3>

            <p>
              {species}
              {breed !== "Not provided"
                ? ` • ${breed}`
                : ""}
            </p>

          </div>

        </div>

        <div className="case-history-header-right">

          <span className="case-history-date">
            {formattedDate}
          </span>

          <span
            className={getStatusClass(status)}
          >
            {status}
          </span>

        </div>

      </div>

      {/* Case ID */}

      <div className="case-history-case-id">

        <span>
          Case ID
        </span>

        <strong>
          {caseRecord.id
            ? `CASE-${String(
                caseRecord.id
              ).slice(-6)}`
            : "CASE-PENDING"}
        </strong>

      </div>

      {/* Case Summary */}

      <div className="case-history-summary">

        <div className="case-history-summary-item">

          <span className="case-history-summary-icon">
            🩺
          </span>

          <div>

            <span>
              Preliminary Assessment
            </span>

            <strong>
              {diagnosis}
            </strong>

          </div>

        </div>

        <div className="case-history-summary-item">

          <span className="case-history-summary-icon">
            🖼️
          </span>

          <div>

            <span>
              Images Submitted
            </span>

            <strong>
              {imageCount}
            </strong>

          </div>

        </div>

        <div className="case-history-summary-item">

          <span className="case-history-summary-icon">
            💊
          </span>

          <div>

            <span>
              Prescription
            </span>

            <strong>
              {hasPrescription
                ? "Available"
                : "Not issued"}
            </strong>

          </div>

        </div>

      </div>

      {/* Symptoms */}

      <div className="case-history-symptoms">

        <div className="case-history-section-title">

          <span>
            Reported Symptoms
          </span>

          <strong>
            {symptoms.length}
          </strong>

        </div>

        {symptoms.length > 0 ? (

          <div className="case-history-symptom-list">

            {symptoms
              .slice(0, 4)
              .map((symptom, index) => (

                <span
                  key={`${getSymptomName(
                    symptom
                  )}-${index}`}
                  className="case-history-symptom"
                >
                  {getSymptomName(symptom)}
                </span>

              ))}

            {symptoms.length > 4 && (
              <span className="case-history-symptom-more">
                +{symptoms.length - 4} more
              </span>
            )}

          </div>

        ) : (

          <p className="case-history-no-data">
            No symptoms recorded.
          </p>

        )}

      </div>

      {/* Veterinarian */}

      <div className="case-history-veterinarian">

        <div className="case-history-veterinarian-icon">
          🩺
        </div>

        <div>

          <span>
            Reviewed by
          </span>

          <strong>
            {veterinarian}
          </strong>

        </div>

      </div>

      {/* Footer */}

      <div className="case-history-card-footer">

        <p>
          Historical case record
        </p>

        {typeof onView === "function" && (
          <button
            type="button"
            className="secondary-button"
            onClick={handleView}
          >
            View Full Case
          </button>
        )}

      </div>

    </article>
  );
};

export default CaseHistoryCard;
