
import React, { useState } from "react";
import "./CaseHistoryCard.css";

// =====================================================
// PET IMAGE FALLBACKS
// =====================================================

const PET_IMAGES = {
  dog: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=600&auto=format&fit=crop&q=85",
  cat: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600&auto=format&fit=crop&q=85",
  rabbit: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=600&auto=format&fit=crop&q=85",
  hamster: "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=600&auto=format&fit=crop&q=85",
  bird: "https://images.unsplash.com/photo-1444464666168-49d633b86797?w=600&auto=format&fit=crop&q=85",
  other: "https://images.unsplash.com/photo-1457140072488-0192c1e9d33a?w=600&auto=format&fit=crop&q=85",
};

const STATUS_CONFIG = {
  "Pending Review": {
    label: "Pending Review",
    className: "pending",
    icon: "◷",
  },
  "Under Review": {
    label: "Under Review",
    className: "review",
    icon: "◉",
  },
  "Treatment Recommended": {
    label: "Treatment Recommended",
    className: "treatment",
    icon: "✚",
  },
  Completed: {
    label: "Completed",
    className: "completed",
    icon: "✓",
  },
  Cancelled: {
    label: "Cancelled",
    className: "cancelled",
    icon: "×",
  },
};

const getSymptomName = (symptom) => {
  if (typeof symptom === "string") {
    return symptom.replace(/_/g, " ");
  }

  return (
    symptom?.name ||
    symptom?.symptom ||
    symptom?.title ||
    "Unnamed symptom"
  );
};

const formatDate = (dateValue) => {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// =====================================================
// CASE HISTORY CARD
// =====================================================

const CaseHistoryCard = ({
  caseRecord = {},
  onView,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const pet = caseRecord.pet || {};

  const petName =
    caseRecord.petName ||
    pet.petName ||
    pet.name ||
    "Unnamed Pet";

  const species = String(
    caseRecord.species ||
    pet.species ||
    "other"
  ).toLowerCase();

  const breed =
    caseRecord.breed ||
    pet.breed ||
    "Breed not provided";

  const status =
    caseRecord.status ||
    "Pending Review";

  const statusInfo = STATUS_CONFIG[status] || {
    label: status,
    className: "pending",
    icon: "◷",
  };

  const diagnosis =
    caseRecord.diagnosis ||
    caseRecord.clinicalAssessment ||
    caseRecord.aiSuggestion ||
    caseRecord.aiResult?.condition ||
    "Awaiting veterinary assessment";

  const veterinarian =
    caseRecord.veterinarianName ||
    caseRecord.veterinarian ||
    "Not assigned yet";

  const symptoms = Array.isArray(caseRecord.symptoms)
    ? caseRecord.symptoms
    : [];

  const imageCount = Array.isArray(caseRecord.images)
    ? caseRecord.images.length
    : Number(caseRecord.imageCount || 0);

  const hasPrescription = Boolean(
    caseRecord.prescription ||
    caseRecord.prescriptionId ||
    caseRecord.hasPrescription
  );

  const createdAt =
    caseRecord.createdAt ||
    caseRecord.created_at;

  const formattedDate = formatDate(createdAt);

  const caseId = caseRecord.id
    ? `CASE-${String(caseRecord.id).padStart(6, "0")}`
    : "CASE-PENDING";

  // Prefer actual uploaded pet photos.
  const uploadedImage =
    caseRecord.petImage ||
    pet.image_url ||
    pet.imageUrl ||
    pet.image ||
    "";

  const fallbackImage =
    PET_IMAGES[species] ||
    PET_IMAGES.other;

  const petImage =
    !imageFailed && uploadedImage
      ? uploadedImage
      : fallbackImage;

  const handleView = () => {
    if (typeof onView === "function") {
      onView(caseRecord);
    }
  };

  return (
    <article className="premium-case-card">

      {/* ==========================================
          PET PHOTO HEADER
      ========================================== */}

      <div className="premium-case-image-section">

        <img
          src={petImage}
          alt={`${petName} - ${species}`}
          className="premium-case-pet-image"
          loading="lazy"
          onError={(event) => {
            if (!imageFailed && uploadedImage) {
              setImageFailed(true);
            } else {
              event.currentTarget.style.opacity = "0";
            }
          }}
        />

        <div className="premium-case-image-overlay" />

        <div className="premium-case-image-top">

          <span className="premium-case-id">
            <span className="premium-case-id-dot" />
            {caseId}
          </span>

          <span
            className={`premium-case-status ${statusInfo.className}`}
          >
            <span className="premium-case-status-icon">
              {statusInfo.icon}
            </span>
            {statusInfo.label}
          </span>

        </div>

        <div className="premium-case-image-bottom">

          <div className="premium-case-pet-heading">
            <span className="premium-case-pet-label">
              YOUR COMPANION
            </span>

            <h3>{petName}</h3>

            <p>
              <span className="premium-case-paw">🐾</span>
              {species.charAt(0).toUpperCase() +
                species.slice(1)}
              {" · "}
              {breed}
            </p>
          </div>

          <div className="premium-case-date-pill">
            <span>◷</span>
            {formattedDate}
          </div>

        </div>

      </div>

      {/* ==========================================
          CARD CONTENT
      ========================================== */}

      <div className="premium-case-content">

        {/* Assessment */}

        <div className="premium-case-assessment">

          <div className="premium-case-assessment-icon">
            ✦
          </div>

          <div className="premium-case-assessment-text">

            <span className="premium-case-section-label">
              CLINICAL OVERVIEW
            </span>

            <h4>{diagnosis}</h4>

            <p>
              {caseRecord.clinicalAssessment
                ? "Veterinary assessment recorded"
                : caseRecord.aiSuggestion
                  ? "AI-assisted preliminary information"
                  : "Professional review pending"}
            </p>

          </div>

        </div>

        {/* Summary Metrics */}

        <div className="premium-case-metrics">

          <div className="premium-case-metric">

            <div className="premium-case-metric-icon symptoms">
              🩺
            </div>

            <strong>{symptoms.length}</strong>

            <span>Symptoms</span>

          </div>

          <div className="premium-case-metric-divider" />

          <div className="premium-case-metric">

            <div className="premium-case-metric-icon images">
              🖼️
            </div>

            <strong>{imageCount}</strong>

            <span>Images</span>

          </div>

          <div className="premium-case-metric-divider" />

          <div className="premium-case-metric">

            <div className="premium-case-metric-icon prescription">
              💊
            </div>

            <strong>
              {hasPrescription ? "Yes" : "No"}
            </strong>

            <span>Prescription</span>

          </div>

        </div>

        {/* Symptoms */}

        <div className="premium-case-symptoms-section">

          <div className="premium-case-section-heading">
            <span>Reported Symptoms</span>

            <span className="premium-case-symptom-count">
              {symptoms.length}
            </span>
          </div>

          {symptoms.length > 0 ? (
            <div className="premium-case-symptom-tags">

              {symptoms.slice(0, 4).map((symptom, index) => (
                <span
                  className="premium-case-symptom-tag"
                  key={`${getSymptomName(symptom)}-${index}`}
                >
                  <span className="premium-case-symptom-dot" />
                  {getSymptomName(symptom)}
                </span>
              ))}

              {symptoms.length > 4 && (
                <span className="premium-case-symptom-more">
                  +{symptoms.length - 4} more
                </span>
              )}

            </div>
          ) : (
            <p className="premium-case-no-symptoms">
              No symptoms linked to this case.
            </p>
          )}

        </div>

        {/* Veterinarian */}

        <div className="premium-case-vet-section">

          <div className="premium-case-vet-avatar">
            <span>✚</span>
          </div>

          <div className="premium-case-vet-info">
            <span>VETERINARY PROFESSIONAL</span>
            <strong>{veterinarian}</strong>
          </div>

          <span className="premium-case-vet-indicator">
            {veterinarian === "Not assigned yet"
              ? "Awaiting"
              : "Assigned"}
          </span>

        </div>

        {/* Footer */}

        <div className="premium-case-footer">

          <div className="premium-case-footer-note">
            <span className="premium-case-footer-dot" />
            Veterinary case record
          </div>

          {typeof onView === "function" && (
            <button
              type="button"
              className="premium-case-view-button"
              onClick={handleView}
            >
              Read More
              <span className="premium-case-button-arrow">
                →
              </span>
            </button>
          )}

        </div>

      </div>

    </article>
  );
};

export default CaseHistoryCard;
