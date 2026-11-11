
import React from "react";

const symptomLabels = {
  vomiting: "Vomiting",
  appetite_loss: "Appetite Loss",
  skin_infection: "Skin Infection",
  abnormal_behaviour: "Abnormal Behaviour",
  other: "Other Medical Concern",
};

const symptomIcons = {
  vomiting: "🤢",
  appetite_loss: "🍽️",
  skin_infection: "🩹",
  abnormal_behaviour: "🐾",
  other: "🩺",
};

const symptomColors = {
  vomiting: "peach",
  appetite_loss: "yellow",
  skin_infection: "pink",
  abnormal_behaviour: "purple",
  other: "mint",
};

const SymptomRecordCard = ({
  record,
  onEdit,
  onDelete,
}) => {
  const severity = String(record.severity || "")
    .trim()
    .toLowerCase();

  const severityClass =
    severity === "mild"
      ? "src-severity-mild"
      : severity === "moderate"
      ? "src-severity-moderate"
      : severity === "severe"
      ? "src-severity-severe"
      : "src-severity-default";

  const severityIcon =
    severity === "mild"
      ? "🟢"
      : severity === "moderate"
      ? "🟡"
      : severity === "severe"
      ? "🔴"
      : "🩺";

  const symptoms = Array.isArray(record.symptoms)
    ? record.symptoms
    : [];

  return (
    <article className="src-card">
      <style>{`
        /* ============================================
           PREMIUM SYMPTOM RECORD CARD
           Scoped CSS / No external dependencies
        ============================================ */

        .src-card {
          --src-green: #27876b;
          --src-dark: #254437;
          --src-muted: #829489;

          position: relative;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          overflow: hidden;
          border: 1px solid #deebe1;
          border-radius: 25px;
          background: #ffffff;
          color: var(--src-dark);
          font-family:
            "Nunito", "DM Sans", system-ui, sans-serif;
          box-shadow:
            0 10px 35px rgba(39,83,55,.055),
            0 2px 8px rgba(39,83,55,.025);
          transition:
            transform .3s ease,
            border-color .3s ease,
            box-shadow .3s ease;
          animation: srcEnter .55s ease both;
        }

        .src-card:hover {
          transform: translateY(-5px);
          border-color: #c7e3d0;
          box-shadow:
            0 20px 45px rgba(39,83,55,.105),
            0 4px 12px rgba(39,83,55,.04);
        }

        .src-card *,
        .src-card *::before,
        .src-card *::after {
          box-sizing: border-box;
        }

        .src-card button {
          font: inherit;
        }

        .src-card button:focus-visible {
          outline: 3px solid rgba(39,135,107,.4);
          outline-offset: 3px;
        }

        /* ============================================
           HEADER
        ============================================ */

        .src-header {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          min-height: 155px;
          overflow: hidden;
          padding: 25px 26px;
          background: linear-gradient(
            115deg,
            #e4f5e9 0%,
            #f3faef 58%,
            #deefe4 100%
          );
          border-bottom: 1px solid #dcebe0;
        }

        .src-header::before {
          content: "";
          position: absolute;
          right: -85px;
          bottom: -140px;
          width: 270px;
          height: 270px;
          border: 2px dashed rgba(255,255,255,.85);
          border-radius: 50%;
          pointer-events: none;
          animation: srcRotate 50s linear infinite;
        }

        .src-header-copy {
          position: relative;
          z-index: 2;
          min-width: 0;
          flex: 1;
        }

        .src-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 11px;
          padding: 7px 11px;
          border: 1px solid #c9e6d2;
          border-radius: 100px;
          background: rgba(255,255,255,.82);
          color: #27876b;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: .7px;
          text-transform: uppercase;
        }

        .src-header h3 {
          margin: 0 0 7px;
          color: #234235;
          font-size: clamp(21px, 2.5vw, 27px);
          font-weight: 900;
          line-height: 1.2;
          letter-spacing: -.6px;
          overflow-wrap: anywhere;
        }

        .src-date {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #799082;
          font-size: 11px;
          font-weight: 700;
          line-height: 1.5;
        }

        .src-header-art {
          position: relative;
          z-index: 1;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 94px;
          height: 94px;
        }

        .src-header-circle {
          display: grid;
          place-items: center;
          width: 87px;
          height: 87px;
          border: 4px solid rgba(255,255,255,.95);
          border-radius: 50%;
          background: rgba(255,255,255,.55);
          box-shadow: 0 10px 24px rgba(38,83,58,.09);
          font-size: 45px;
          animation: srcFloat 4s ease-in-out infinite;
        }

        .src-art-heart {
          position: absolute;
          top: -7px;
          right: -8px;
          display: grid;
          place-items: center;
          width: 31px;
          height: 31px;
          border-radius: 11px;
          background: #fff;
          font-size: 15px;
          box-shadow: 0 5px 14px rgba(38,83,58,.1);
          animation: srcFloat 4s ease-in-out infinite;
          animation-delay: -1.5s;
        }

        /* ============================================
           CONTENT
        ============================================ */

        .src-content {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 23px;
          padding: 25px 26px 24px;
        }

        .src-section {
          min-width: 0;
        }

        .src-section-label {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 13px;
          color: #758d7d;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: .9px;
          text-transform: uppercase;
        }

        .src-section-label-icon {
          font-size: 15px;
        }

        /* ============================================
           SYMPTOM BADGES
        ============================================ */

        .src-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .src-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          max-width: 100%;
          min-height: 36px;
          padding: 9px 12px;
          border: 1px solid transparent;
          border-radius: 11px;
          font-size: 11px;
          font-weight: 900;
          line-height: 1.4;
          overflow-wrap: anywhere;
          transition:
            transform .25s ease,
            box-shadow .25s ease;
        }

        .src-tag:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 12px rgba(39,83,55,.07);
        }

        .src-tag-icon {
          font-size: 15px;
          flex-shrink: 0;
        }

        .src-tag-peach {
          border-color: #f5dfcd;
          background: #fff2e8;
          color: #a76c40;
        }

        .src-tag-yellow {
          border-color: #f1e5b9;
          background: #fff9e5;
          color: #a1802d;
        }

        .src-tag-pink {
          border-color: #f4dce2;
          background: #fff0f3;
          color: #b46e83;
        }

        .src-tag-purple {
          border-color: #e6dff6;
          background: #f5f0ff;
          color: #8068aa;
        }

        .src-tag-mint {
          border-color: #cde9d7;
          background: #ebf8ef;
          color: #368a65;
        }

        .src-tag-default {
          border-color: #e0e8e1;
          background: #f5f8f5;
          color: #6f8475;
        }

        .src-empty {
          color: #9baa9e;
          font-size: 12px;
          font-style: italic;
        }

        /* ============================================
           DURATION / SEVERITY GRID
        ============================================ */

        .src-details-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
        }

        .src-detail-box {
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
          min-height: 106px;
          padding: 17px;
          border: 1px solid #e2ece4;
          border-radius: 16px;
          background: #f9fcf9;
          transition:
            border-color .25s ease,
            background .25s ease;
        }

        .src-detail-box:hover {
          border-color: #c5e1cf;
          background: #f4faf5;
        }

        .src-detail-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 12px;
          color: #84988a;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: .6px;
          text-transform: uppercase;
        }

        .src-detail-value {
          display: block;
          color: #2a493a;
          font-size: 15px;
          font-weight: 900;
          line-height: 1.4;
          overflow-wrap: anywhere;
        }

        /* ============================================
           SEVERITY BADGE
        ============================================ */

        .src-severity {
          display: inline-flex;
          align-items: center;
          align-self: flex-start;
          gap: 7px;
          max-width: 100%;
          padding: 8px 11px;
          border: 1px solid transparent;
          border-radius: 100px;
          font-size: 11px;
          font-weight: 900;
          line-height: 1.3;
        }

        .src-severity-mild {
          border-color: #cde9d5;
          background: #e7f7ec;
          color: #28865a;
        }

        .src-severity-moderate {
          border-color: #f0dfaf;
          background: #fff6dd;
          color: #a47a23;
        }

        .src-severity-severe {
          border-color: #f2d3cf;
          background: #fff0ed;
          color: #bf5c51;
        }

        .src-severity-default {
          border-color: #dce8df;
          background: #eef5ef;
          color: #6b8775;
        }

        /* ============================================
           ADDITIONAL MEDICAL CONCERNS
        ============================================ */

        .src-notes {
          padding: 18px 19px;
          border: 1px solid #e0ece3;
          border-radius: 17px;
          background: linear-gradient(
            135deg,
            #f7fcf8,
            #fcfdf9
          );
        }

        .src-notes-heading {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 11px;
          color: #38634d;
          font-size: 12px;
          font-weight: 900;
        }

        .src-notes p {
          margin: 0;
          color: #6f8476;
          font-size: 12px;
          line-height: 1.85;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        /* ============================================
           FOOTER ACTIONS
        ============================================ */

        .src-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 18px 26px;
          border-top: 1px solid #edf1ec;
          background: #fcfdfb;
        }

        .src-footer-note {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #91a296;
          font-size: 10px;
          font-weight: 800;
        }

        .src-actions {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .src-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 40px;
          padding: 10px 15px;
          border-radius: 11px;
          font-size: 11px;
          font-weight: 900;
          cursor: pointer;
          transition:
            transform .25s ease,
            background .25s ease,
            box-shadow .25s ease;
        }

        .src-button:hover {
          transform: translateY(-2px);
        }

        .src-edit {
          border: 1px solid #cce5d5;
          background: #eaf7ee;
          color: #27876b;
        }

        .src-edit:hover {
          background: #dff2e5;
          box-shadow: 0 5px 14px rgba(39,135,107,.1);
        }

        .src-delete {
          border: 1px solid #f2d7d3;
          background: #fff2ef;
          color: #c46659;
        }

        .src-delete:hover {
          background: #ffe6e1;
          box-shadow: 0 5px 14px rgba(196,102,89,.1);
        }

        /* ============================================
           ANIMATIONS
        ============================================ */

        @keyframes srcEnter {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes srcFloat {
          0%,100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes srcRotate {
          to {
            transform: rotate(360deg);
          }
        }

        /* ============================================
           TABLET
        ============================================ */

        @media (max-width: 850px) {
          .src-header {
            padding: 23px;
          }

          .src-content {
            padding: 23px;
          }

          .src-footer {
            padding: 17px 23px;
          }
        }

        /* ============================================
           MOBILE
        ============================================ */

        @media (max-width: 600px) {
          .src-card {
            border-radius: 21px;
          }

          .src-header {
            min-height: 140px;
            padding: 21px 19px;
          }

          .src-header h3 {
            font-size: 22px;
          }

          .src-header-art {
            width: 72px;
            height: 72px;
          }

          .src-header-circle {
            width: 68px;
            height: 68px;
            font-size: 35px;
          }

          .src-art-heart {
            width: 26px;
            height: 26px;
            font-size: 13px;
          }

          .src-content {
            gap: 20px;
            padding: 22px 18px;
          }

          .src-detail-box {
            min-height: 100px;
            padding: 13px;
          }

          .src-detail-value {
            font-size: 13px;
          }

          .src-footer {
            flex-direction: column;
            align-items: stretch;
            padding: 17px 18px;
          }

          .src-footer-note {
            justify-content: center;
          }

          .src-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
          }

          .src-button {
            width: 100%;
          }
        }

        @media (max-width: 350px) {
          .src-details-grid {
            grid-template-columns: 1fr;
          }

          .src-header-art {
            display: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .src-card,
          .src-card *,
          .src-card *::before,
          .src-card *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* ============================================
          HEADER
      ============================================ */}

      <div className="src-header">
        <div className="src-header-copy">
          <span className="src-eyebrow">
            🩺 Symptom Record
          </span>

          <h3>{record.petName}</h3>

          <small className="src-date">
            <span aria-hidden="true">📅</span>
            Recorded on {record.createdAt}
          </small>
        </div>

        <div className="src-header-art" aria-hidden="true">
          <div className="src-header-circle">
            🐾
          </div>

          <div className="src-art-heart">
            💚
          </div>
        </div>
      </div>

      {/* ============================================
          RECORD CONTENT
      ============================================ */}

      <div className="src-content">
        {/* OBSERVABLE SYMPTOMS */}
        <section className="src-section">
          <div className="src-section-label">
            <span
              className="src-section-label-icon"
              aria-hidden="true"
            >
              🩹
            </span>
            Observable Symptoms
          </div>

          <div className="src-tags">
            {symptoms.length > 0 ? (
              symptoms.map((symptomId) => (
                <span
                  key={symptomId}
                  className={`src-tag src-tag-${
                    symptomColors[symptomId] || "default"
                  }`}
                >
                  <span
                    className="src-tag-icon"
                    aria-hidden="true"
                  >
                    {symptomIcons[symptomId] || "🐾"}
                  </span>

                  {symptomLabels[symptomId] || symptomId}
                </span>
              ))
            ) : (
              <span className="src-empty">
                No symptoms recorded.
              </span>
            )}
          </div>
        </section>

        {/* DURATION & SEVERITY */}
        <div className="src-details-grid">
          <div className="src-detail-box">
            <span className="src-detail-label">
              <span aria-hidden="true">⏱️</span>
              Duration
            </span>

            <strong className="src-detail-value">
              {record.duration}
            </strong>
          </div>

          <div className="src-detail-box">
            <span className="src-detail-label">
              <span aria-hidden="true">📊</span>
              Severity
            </span>

            <span
              className={`src-severity ${severityClass}`}
            >
              <span aria-hidden="true">
                {severityIcon}
              </span>
              {record.severity}
            </span>
          </div>
        </div>

        {/* ADDITIONAL MEDICAL CONCERNS */}
        {record.additionalDetails && (
          <section className="src-notes">
            <div className="src-notes-heading">
              <span aria-hidden="true">📝</span>
              Additional Medical Concerns
            </div>

            <p>{record.additionalDetails}</p>
          </section>
        )}
      </div>

      {/* ============================================
          FOOTER ACTIONS
      ============================================ */}

      <div className="src-footer">
        <span className="src-footer-note">
          <span aria-hidden="true">💚</span>
          Health Information
        </span>

        <div className="src-actions">
          <button
            type="button"
            className="src-button src-edit"
            onClick={() => onEdit(record)}
            aria-label={`Edit symptom record for ${record.petName}`}
          >
            <span aria-hidden="true">✏️</span>
            Edit
          </button>

          <button
            type="button"
            className="src-button src-delete"
            onClick={() => onDelete(record.id)}
            aria-label={`Delete symptom record for ${record.petName}`}
          >
            <span aria-hidden="true">🗑️</span>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
};

export default SymptomRecordCard;
