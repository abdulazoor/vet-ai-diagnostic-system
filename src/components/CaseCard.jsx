import React from "react";
import "./CaseCard.css";

const CaseCard = ({
  caseData = {},
  onViewCase,
  onUpdateStatus,
}) => {
  const pet = caseData.pet || {};

  const petName =
    pet.petName ||
    pet.name ||
    "Unnamed Pet";

  const species =
    pet.species ||
    "Unknown species";

  const breed =
    pet.breed ||
    "Breed not provided";

  const symptoms = Array.isArray(caseData.symptoms)
    ? caseData.symptoms
    : [];

  const images = Array.isArray(caseData.images)
    ? caseData.images
    : [];

  const caseStatus =
    caseData.status ||
    "Pending Review";

  const assessmentStatus =
    caseData.assessmentStatus ||
    "Preliminary";

  const createdAt = caseData.createdAt
    ? new Date(caseData.createdAt)
    : null;

  const formattedDate =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "Date unavailable";

  const formattedTime =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";

  const getStatusClass = (status) => {
    const normalizedStatus = String(status)
      .toLowerCase()
      .replace(/\s+/g, "-");

    if (
      normalizedStatus.includes("review") ||
      normalizedStatus.includes("pending")
    ) {
      return "case-status pending";
    }

    if (
      normalizedStatus.includes("progress") ||
      normalizedStatus.includes("processing")
    ) {
      return "case-status progress";
    }

    if (
      normalizedStatus.includes("complete") ||
      normalizedStatus.includes("resolved")
    ) {
      return "case-status completed";
    }

    return "case-status";
  };

  const handleViewCase = () => {
    if (typeof onViewCase === "function") {
      onViewCase(caseData);
    }
  };

  const handleStatusChange = (event) => {
    const newStatus = event.target.value;

    if (typeof onUpdateStatus === "function") {
      onUpdateStatus(caseData, newStatus);
    }
  };

  return (
    <article className="case-card">

      {/* Card Header */}
      <div className="case-card-header">

        <div className="case-card-id">

          <span>Case ID</span>

          <strong>
            {caseData.id
              ? `CASE-${String(caseData.id).slice(-6)}`
              : "CASE-PENDING"}
          </strong>

        </div>

        <span className={getStatusClass(caseStatus)}>
          {caseStatus}
        </span>

      </div>

      {/* Pet Information */}
      <div className="case-pet-section">

        <div className="case-pet-avatar">
          🐾
        </div>

        <div className="case-pet-details">

          <h3>{petName}</h3>

          <p>
            {species}
            {" • "}
            {breed}
          </p>

        </div>

      </div>

      {/* Case Metadata */}
      <div className="case-meta-grid">

        <div className="case-meta-item">

          <span>Submitted</span>

          <strong>{formattedDate}</strong>

          {formattedTime && (
            <small>{formattedTime}</small>
          )}

        </div>

        <div className="case-meta-item">

          <span>Symptoms</span>

          <strong>
            {symptoms.length}
          </strong>

          <small>
            {symptoms.length === 1
              ? "Recorded symptom"
              : "Recorded symptoms"}
          </small>

        </div>

        <div className="case-meta-item">

          <span>Images</span>

          <strong>
            {images.length}
          </strong>

          <small>
            {images.length === 1
              ? "Uploaded image"
              : "Uploaded images"}
          </small>

        </div>

        <div className="case-meta-item">

          <span>AI Status</span>

          <strong>
            {assessmentStatus}
          </strong>

          <small>
            Preliminary support
          </small>

        </div>

      </div>

      {/* Symptoms Preview */}
      <div className="case-symptoms-preview">

        <div className="case-section-title">

          <span>Symptoms</span>

          <span>
            {symptoms.length}
          </span>

        </div>

        {symptoms.length > 0 ? (
          <div className="case-symptom-tags">

            {symptoms.slice(0, 4).map((symptom, index) => {

              const symptomName =
                typeof symptom === "string"
                  ? symptom
                  : symptom?.name ||
                    symptom?.symptom ||
                    symptom?.title ||
                    "Unnamed symptom";

              return (
                <span
                  className="case-symptom-tag"
                  key={`${symptomName}-${index}`}
                >
                  {symptomName}
                </span>
              );
            })}

            {symptoms.length > 4 && (
              <span className="case-symptom-more">
                +{symptoms.length - 4} more
              </span>
            )}

          </div>
        ) : (
          <p className="case-no-data">
            No symptoms recorded.
          </p>
        )}

      </div>

      {/* AI Assessment Preview */}
      <div className="case-ai-preview">

        <div className="case-ai-icon">
          ✦
        </div>

        <div>

          <span>
            AI-Assisted Assessment
          </span>

          <p>
            {caseData.aiSuggestion ||
              "Preliminary AI assessment available for veterinary review."}
          </p>

        </div>

      </div>

      {/* Footer Actions */}
      <div className="case-card-footer">

        <div className="case-status-control">

          <label htmlFor={`status-${caseData.id}`}>
            Status
          </label>

          <select
            id={`status-${caseData.id}`}
            value={caseStatus}
            onChange={handleStatusChange}
          >
            <option value="Pending Review">
              Pending Review
            </option>

            <option value="Under Review">
              Under Review
            </option>

            <option value="Treatment Recommended">
              Treatment Recommended
            </option>

            <option value="Completed">
              Completed
            </option>
          </select>

        </div>

        <button
          type="button"
          className="auth-button case-view-button"
          onClick={handleViewCase}
        >
          Review Case →
        </button>

      </div>

    </article>
  );
};

export default CaseCard;

