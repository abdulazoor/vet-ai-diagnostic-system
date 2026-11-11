import React from "react";

const DiagnosticResultCard = ({
  result = {},
  onViewDetails,
  onBack,
}) => {
  const {
    condition = "Preliminary assessment pending",
    confidence = null,
    imageAnalysis = "Analysis pending",
    symptomAnalysis = "Analysis pending",
    combinedAssessment = "No integrated assessment is available yet.",
    recommendation = "Please wait for the assessment to be reviewed by a veterinary professional.",
    status = "Preliminary",
  } = result;

  const getConfidenceLabel = () => {
    if (confidence === null || confidence === undefined) {
      return "Not available";
    }

    if (typeof confidence === "string") {
      return confidence;
    }

    return `${confidence}%`;
  };

  const getStatusClass = () => {
    const normalizedStatus = String(status).toLowerCase();

    if (normalizedStatus.includes("review")) {
      return "result-status review";
    }

    if (normalizedStatus.includes("complete")) {
      return "result-status complete";
    }

    return "result-status preliminary";
  };

  return (
    <article className="diagnostic-result-card">
      <div className="diagnostic-result-header">
        <div>
          <span className="result-label">AI-ASSISTED ASSESSMENT</span>

          <h2>{condition}</h2>

          <p>
            Preliminary information generated from the available
            image and symptom data.
          </p>
        </div>

        <span className={getStatusClass()}>{status}</span>
      </div>

      <div className="result-confidence">
        <div>
          <span>Assessment Confidence</span>
          <strong>{getConfidenceLabel()}</strong>
        </div>

        {typeof confidence === "number" && (
          <div className="confidence-bar">
            <div
              className="confidence-progress"
              style={{
                width: `${Math.min(Math.max(confidence, 0), 100)}%`,
              }}
            />
          </div>
        )}
      </div>

      <div className="diagnostic-result-grid">
        <section className="result-analysis-box">
          <div className="result-box-icon">🖼️</div>

          <div>
            <span>Image Analysis</span>
            <p>{imageAnalysis}</p>
          </div>
        </section>

        <section className="result-analysis-box">
          <div className="result-box-icon">🩺</div>

          <div>
            <span>Symptom Analysis</span>
            <p>{symptomAnalysis}</p>
          </div>
        </section>
      </div>

      <section className="combined-assessment-box">
        <div className="combined-assessment-header">
          <div className="result-box-icon">✦</div>

          <div>
            <span>Integrated Diagnostic Suggestion</span>

            <h3>Combined Assessment</h3>
          </div>
        </div>

        <p>{combinedAssessment}</p>
      </section>

      <section className="recommendation-box">
        <div className="recommendation-icon">✓</div>

        <div>
          <h3>Recommended Next Step</h3>

          <p>{recommendation}</p>
        </div>
      </section>

      <div className="diagnostic-disclaimer">
        <div className="disclaimer-icon">!</div>

        <div>
          <strong>Important Notice</strong>

          <p>
            This AI-assisted result is intended for preliminary
            veterinary support only. It is not a confirmed diagnosis
            and should not replace assessment or treatment by a
            qualified veterinary professional.
          </p>
        </div>
      </div>

      <div className="diagnostic-result-actions">
        {onBack && (
          <button
            type="button"
            className="secondary-button"
            onClick={onBack}
          >
            ← Back
          </button>
        )}

        {onViewDetails && (
          <button
            type="button"
            className="auth-button"
            onClick={onViewDetails}
          >
            View Full Assessment →
          </button>
        )}
      </div>
    </article>
  );
};

export default DiagnosticResultCard;

