import React from "react";

const PrescriptionCard = ({
  prescription = {},
  onView,
  onEdit,
}) => {
  const medication =
    prescription.medication ||
    prescription.medicine ||
    "Medication not specified";

  const dosage =
    prescription.dosage ||
    "Not specified";

  const frequency =
    prescription.frequency ||
    "Not specified";

  const duration =
    prescription.duration ||
    "Not specified";

  const instructions =
    prescription.instructions ||
    prescription.treatmentInstructions ||
    "No additional instructions provided.";

  const veterinarian =
    prescription.veterinarianName ||
    prescription.veterinarian ||
    "Veterinary Professional";

  const createdAt = prescription.createdAt
    ? new Date(prescription.createdAt)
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

  const status =
    prescription.status ||
    "Active";

  const getStatusClass = (value) => {
    const normalized = String(value)
      .toLowerCase()
      .replace(/\s+/g, "-");

    if (
      normalized.includes("active") ||
      normalized.includes("ongoing")
    ) {
      return "prescription-status active";
    }

    if (
      normalized.includes("complete") ||
      normalized.includes("completed")
    ) {
      return "prescription-status completed";
    }

    if (
      normalized.includes("cancel") ||
      normalized.includes("expired")
    ) {
      return "prescription-status inactive";
    }

    return "prescription-status";
  };

  const handleView = () => {
    if (typeof onView === "function") {
      onView(prescription);
    }
  };

  const handleEdit = () => {
    if (typeof onEdit === "function") {
      onEdit(prescription);
    }
  };

  return (
    <article className="prescription-card">

      {/* Header */}

      <div className="prescription-card-header">

        <div className="prescription-icon">
          💊
        </div>

        <div className="prescription-header-info">

          <span>
            Prescription
          </span>

          <h3>
            {medication}
          </h3>

        </div>

        <span className={getStatusClass(status)}>
          {status}
        </span>

      </div>

      {/* Prescription Information */}

      <div className="prescription-information">

        <div className="prescription-information-item">

          <span>
            Dosage
          </span>

          <strong>
            {dosage}
          </strong>

        </div>

        <div className="prescription-information-item">

          <span>
            Frequency
          </span>

          <strong>
            {frequency}
          </strong>

        </div>

        <div className="prescription-information-item">

          <span>
            Duration
          </span>

          <strong>
            {duration}
          </strong>

        </div>

        <div className="prescription-information-item">

          <span>
            Issued
          </span>

          <strong>
            {formattedDate}
          </strong>

        </div>

      </div>

      {/* Treatment Instructions */}

      <div className="prescription-instructions">

        <div className="prescription-section-heading">

          <span>
            Treatment Instructions
          </span>

        </div>

        <p>
          {instructions}
        </p>

      </div>

      {/* Veterinarian */}

      <div className="prescription-veterinarian">

        <div className="prescription-veterinarian-icon">
          🩺
        </div>

        <div>

          <span>
            Issued by
          </span>

          <strong>
            {veterinarian}
          </strong>

        </div>

      </div>

      {/* Actions */}

      {(typeof onView === "function" ||
        typeof onEdit === "function") && (
        <div className="prescription-card-actions">

          {typeof onView === "function" && (
            <button
              type="button"
              className="secondary-button"
              onClick={handleView}
            >
              View Prescription
            </button>
          )}

          {typeof onEdit === "function" && (
            <button
              type="button"
              className="auth-button"
              onClick={handleEdit}
            >
              Edit
            </button>
          )}

        </div>
      )}

    </article>
  );
};

export default PrescriptionCard;

