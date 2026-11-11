
import React, { useEffect, useState } from "react";

const availableSymptoms = [
  {
    id: "vomiting",
    label: "Vomiting",
    description: "The pet has experienced vomiting.",
    icon: "🤢",
    color: "peach",
  },
  {
    id: "appetite_loss",
    label: "Appetite Loss",
    description: "The pet is eating less than usual or refusing food.",
    icon: "🍽️",
    color: "yellow",
  },
  {
    id: "skin_infection",
    label: "Skin Infection",
    description: "The pet has signs of a possible skin infection.",
    icon: "🩹",
    color: "pink",
  },
  {
    id: "abnormal_behaviour",
    label: "Abnormal Behaviour",
    description: "The pet is behaving differently from normal.",
    icon: "🐾",
    color: "purple",
  },
  {
    id: "other",
    label: "Other Medical Concern",
    description: "Describe another health concern.",
    icon: "🩺",
    color: "mint",
  },
];

const severityOptions = ["Mild", "Moderate", "Severe"];

const getPetEmoji = (value) => {
  const species = String(value || "").toLowerCase();

  if (species.includes("dog") || species.includes("canine")) return "🐶";
  if (species.includes("cat") || species.includes("feline")) return "🐱";
  if (species.includes("rabbit") || species.includes("bunny")) return "🐰";
  if (species.includes("bird") || species.includes("parrot")) return "🐦";
  if (species.includes("hamster")) return "🐹";
  if (species.includes("fish")) return "🐠";
  if (species.includes("turtle") || species.includes("tortoise")) return "🐢";
  if (species.includes("horse")) return "🐴";

  return "🐾";
};

const SymptomForm = ({
  pet,
  symptomToEdit,
  onSave,
  onCancel,
  saving = false,
}) => {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [duration, setDuration] = useState("");
  const [severity, setSeverity] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ==========================================
  // ORIGINAL DATA LOADING
  // ==========================================

  useEffect(() => {
    if (symptomToEdit) {
      setSelectedSymptoms(symptomToEdit.symptoms || []);
      setDuration(symptomToEdit.duration || "");
      setSeverity(symptomToEdit.severity || "");
      setAdditionalDetails(symptomToEdit.additionalDetails || "");
    } else {
      setSelectedSymptoms([]);
      setDuration("");
      setSeverity("");
      setAdditionalDetails("");
    }

    setError("");
  }, [symptomToEdit]);

  // ==========================================
  // ORIGINAL SYMPTOM SELECTION
  // ==========================================

  const handleSymptomChange = (symptomId) => {
    setSelectedSymptoms((previousSymptoms) => {
      if (previousSymptoms.includes(symptomId)) {
        return previousSymptoms.filter((id) => id !== symptomId);
      }

      return [...previousSymptoms, symptomId];
    });

    setError("");
  };

  // ==========================================
  // ORIGINAL VALIDATION & SAVE
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || saving) return;

    setError("");

    if (selectedSymptoms.length === 0) {
      setError(
        "Please select at least one symptom or medical concern."
      );
      return;
    }

    if (!duration.trim()) {
      setError(
        "Please provide how long the symptoms have been present."
      );
      return;
    }

    if (!severity) {
      setError(
        "Please select the severity of the symptoms."
      );
      return;
    }

    if (
      selectedSymptoms.includes("other") &&
      !additionalDetails.trim()
    ) {
      setError("Please describe the other medical concern.");
      return;
    }

    const symptomData = {
      petId: pet.id,
      symptoms: selectedSymptoms,
      duration: duration.trim(),
      severity,
      additionalDetails: additionalDetails.trim(),
    };

    setSubmitting(true);
    try {
      const saved = await onSave(symptomData);
      if (saved === false) {
        setError("Could not save the symptom record. Check the message above and try again.");
      }
    } catch (saveError) {
      setError(saveError?.message || "Unable to save symptoms. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const petEmoji = getPetEmoji(pet.species);

  return (
    <div className="sf-premium">
      <style>{`
        /* ============================================
           PREMIUM SYMPTOM FORM
           Scoped CSS / No external dependencies
        ============================================ */

        .sf-premium {
          --sf-green: #27876b;
          --sf-dark: #223e34;
          --sf-muted: #819286;

          position: relative;
          isolation: isolate;
          width: 100%;
          max-width: 1080px;
          min-width: 0;
          margin: 0 auto;
          overflow: hidden;
          border: 1px solid #deebe1;
          border-radius: 30px;
          background: #ffffff;
          color: var(--sf-dark);
          font-family: "Nunito", "DM Sans", system-ui, sans-serif;
          box-shadow: 0 24px 70px rgba(34,83,55,.09);
          animation: sfEnter .65s ease both;
        }

        .sf-premium *,
        .sf-premium *::before,
        .sf-premium *::after {
          box-sizing: border-box;
        }

        .sf-premium button,
        .sf-premium input,
        .sf-premium textarea {
          font: inherit;
        }

        .sf-premium button:focus-visible,
        .sf-premium input:focus-visible,
        .sf-premium textarea:focus-visible {
          outline: 3px solid rgba(39,135,107,.38);
          outline-offset: 3px;
        }

        /* HEADER */

        .sf-header {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          min-height: 220px;
          padding: 39px 44px;
          overflow: hidden;
          background: linear-gradient(
            115deg,
            #dff3e6 0%,
            #f1f9ec 55%,
            #d8eee0 100%
          );
          border-bottom: 1px solid #d9e9dd;
        }

        .sf-header::before {
          content: "";
          position: absolute;
          right: -75px;
          bottom: -150px;
          width: 350px;
          height: 350px;
          border: 2px dashed rgba(255,255,255,.9);
          border-radius: 50%;
          animation: sfRotate 45s linear infinite;
        }

        .sf-header-copy {
          position: relative;
          z-index: 2;
          max-width: 620px;
          min-width: 0;
        }

        .sf-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 14px;
          padding: 8px 14px;
          border: 1px solid #c8e6d1;
          border-radius: 100px;
          background: rgba(255,255,255,.85);
          color: #27876b;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .sf-header h2 {
          margin: 0 0 11px;
          color: #233f34;
          font-size: clamp(29px, 3.5vw, 42px);
          font-weight: 900;
          letter-spacing: -1.3px;
          line-height: 1.15;
        }

        .sf-header p {
          max-width: 510px;
          margin: 0;
          color: #6d8374;
          font-size: 14px;
          line-height: 1.8;
        }

        .sf-header p strong {
          color: #27876b;
        }

        /* HEADER ILLUSTRATION */

        .sf-header-art {
          position: relative;
          z-index: 1;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 180px;
          height: 160px;
        }

        .sf-pet-circle {
          display: grid;
          place-items: center;
          width: 145px;
          height: 145px;
          border: 5px solid #fff;
          border-radius: 50%;
          background: rgba(255,255,255,.5);
          font-size: 78px;
          box-shadow: 0 15px 35px rgba(38,83,58,.1);
          animation: sfFloat 4s ease-in-out infinite;
        }

        .sf-float-icon {
          position: absolute;
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          border-radius: 14px;
          background: #fff;
          font-size: 22px;
          box-shadow: 0 8px 22px rgba(38,83,58,.1);
          animation: sfFloat 4s ease-in-out infinite;
        }

        .sf-float-one {
          top: 0;
          right: 0;
          animation-delay: -1.5s;
        }

        .sf-float-two {
          bottom: 0;
          left: 0;
          animation-delay: -2.5s;
        }

        .sf-close {
          position: absolute;
          z-index: 5;
          top: 18px;
          right: 18px;
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
          border: 1px solid rgba(255,255,255,.9);
          border-radius: 12px;
          background: rgba(255,255,255,.9);
          color: #638474;
          font-size: 25px;
          cursor: pointer;
          transition: transform .25s ease;
        }

        .sf-close:hover {
          transform: rotate(90deg);
        }

        /* MAIN BODY */

        .sf-body {
          padding: 36px 44px 40px;
        }

        /* SELECTED PET */

        .sf-pet-summary {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 34px;
          padding: 16px 19px;
          border: 1px solid #e0ece3;
          border-radius: 19px;
          background: #f8fcf8;
        }

        .sf-pet-avatar {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 66px;
          height: 66px;
          border: 3px solid #fff;
          border-radius: 20px;
          background: #e4f4e9;
          font-size: 35px;
          box-shadow: 0 6px 18px rgba(38,83,58,.07);
        }

        .sf-pet-info {
          min-width: 0;
        }

        .sf-pet-info span {
          display: block;
          margin-bottom: 5px;
          color: #2b9879;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .sf-pet-info strong {
          display: block;
          margin-bottom: 4px;
          color: #294838;
          font-size: 19px;
          font-weight: 900;
          overflow-wrap: anywhere;
        }

        .sf-pet-info small {
          color: #8a9c90;
          font-size: 12px;
          font-weight: 700;
        }

        .sf-pet-badge {
          margin-left: auto;
          padding: 9px 13px;
          border-radius: 100px;
          background: #e3f4e9;
          color: #27876b;
          font-size: 11px;
          font-weight: 900;
          white-space: nowrap;
        }

        /* SECTION HEADINGS */

        .sf-section-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .sf-section-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 46px;
          height: 46px;
          border-radius: 15px;
          background: #e7f6ec;
          font-size: 23px;
        }

        .sf-section-heading h3 {
          margin: 0 0 5px;
          color: #294838;
          font-size: 19px;
          font-weight: 900;
        }

        .sf-section-heading p {
          margin: 0;
          color: #8a9a8e;
          font-size: 12px;
          line-height: 1.6;
        }

        /* SYMPTOM GRID */

        .sf-symptom-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 15px;
          margin-bottom: 34px;
        }

        .sf-symptom-option {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          min-width: 0;
          min-height: 124px;
          padding: 18px;
          border: 1.5px solid #e3ece5;
          border-radius: 19px;
          background: #fff;
          cursor: pointer;
          transition:
            transform .3s ease,
            border-color .3s ease,
            background .3s ease,
            box-shadow .3s ease;
        }

        .sf-symptom-option:hover {
          transform: translateY(-4px);
          border-color: #b6dfc5;
          box-shadow: 0 12px 28px rgba(39,83,55,.07);
        }

        .sf-symptom-option-selected {
          border-color: #47a985;
          background: #f1faf3;
          box-shadow: 0 0 0 3px rgba(71,169,133,.07);
        }

        .sf-symptom-input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
        }

        .sf-symptom-option:focus-within {
          outline: 3px solid rgba(39,135,107,.3);
          outline-offset: 3px;
        }

        .sf-symptom-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 52px;
          height: 52px;
          border-radius: 16px;
          font-size: 26px;
          transition: transform .3s ease;
        }

        .sf-symptom-option:hover .sf-symptom-icon {
          transform: rotate(-8deg) scale(1.08);
        }

        .sf-icon-peach { background: #fff0e5; }
        .sf-icon-yellow { background: #fff7df; }
        .sf-icon-pink { background: #ffedf0; }
        .sf-icon-purple { background: #f1edff; }
        .sf-icon-mint { background: #e5f5ea; }

        .sf-symptom-copy {
          flex: 1;
          min-width: 0;
          padding-right: 16px;
        }

        .sf-symptom-copy strong {
          display: block;
          margin-bottom: 7px;
          color: #2e493c;
          font-size: 14px;
          font-weight: 900;
        }

        .sf-symptom-copy small {
          display: block;
          color: #899a8e;
          font-size: 11px;
          line-height: 1.65;
        }

        .sf-check {
          position: absolute;
          top: 15px;
          right: 15px;
          display: grid;
          place-items: center;
          width: 23px;
          height: 23px;
          border: 2px solid #d3e3d7;
          border-radius: 8px;
          background: #fff;
          color: #fff;
          font-size: 13px;
          font-weight: 900;
          transition:
            transform .25s ease,
            background .25s ease,
            border-color .25s ease;
        }

        .sf-symptom-option-selected .sf-check {
          border-color: #27876b;
          background: #27876b;
          transform: scale(1.08);
        }

        /* DIVIDER */

        .sf-divider {
          height: 1px;
          margin: 0 0 30px;
          background: linear-gradient(
            90deg,
            transparent,
            #dcebe0 15%,
            #dcebe0 85%,
            transparent
          );
        }

        /* FORM FIELDS */

        .sf-field-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 20px;
          margin-bottom: 26px;
        }

        .sf-field {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }

        .sf-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #355747;
          font-size: 13px;
          font-weight: 900;
        }

        .sf-required {
          color: #e17f75;
        }

        .sf-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .sf-input-icon {
          position: absolute;
          left: 16px;
          z-index: 2;
          font-size: 19px;
          pointer-events: none;
          transition: transform .3s ease;
        }

        .sf-input-wrap:focus-within .sf-input-icon {
          transform: scale(1.12);
        }

        .sf-input {
          display: block;
          width: 100%;
          min-width: 0;
          min-height: 55px;
          padding: 14px 16px 14px 49px;
          border: 1.5px solid #e0ebe3;
          border-radius: 15px;
          background: #f9fcf9;
          color: #294939;
          font-size: 14px;
          font-weight: 700;
          outline: none;
          transition:
            border-color .25s ease,
            background .25s ease,
            box-shadow .25s ease;
        }

        .sf-input::placeholder,
        .sf-textarea::placeholder {
          color: #a1afa5;
          font-weight: 500;
        }

        .sf-input:hover,
        .sf-textarea:hover {
          border-color: #bfdcca;
          background: #fff;
        }

        .sf-input:focus,
        .sf-textarea:focus {
          border-color: #47a887;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(71,168,135,.11);
        }

        .sf-field-hint {
          color: #94a297;
          font-size: 11px;
          line-height: 1.5;
        }

        /* SEVERITY CARDS */

        .sf-severity-options {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 8px;
        }

        .sf-severity-option {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 55px;
          padding: 9px 6px;
          border: 1.5px solid #e1eae2;
          border-radius: 13px;
          background: #f9fcf9;
          color: #7a8e80;
          text-align: center;
          cursor: pointer;
          transition:
            transform .25s ease,
            background .25s ease,
            border-color .25s ease,
            box-shadow .25s ease;
        }

        .sf-severity-option:hover {
          transform: translateY(-2px);
          border-color: #b9dac5;
        }

        .sf-severity-option:focus-within {
          outline: 3px solid rgba(39,135,107,.3);
          outline-offset: 2px;
        }

        .sf-severity-option input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
        }

        .sf-severity-option strong {
          font-size: 12px;
          font-weight: 900;
        }

        .sf-severity-mild-selected {
          border-color: #53ae83;
          background: #e8f8ed;
          color: #25865a;
        }

        .sf-severity-moderate-selected {
          border-color: #e2b251;
          background: #fff5dd;
          color: #a87819;
        }

        .sf-severity-severe-selected {
          border-color: #e48c81;
          background: #fff0ed;
          color: #bf5c51;
        }

        /* TEXTAREA */

        .sf-textarea {
          display: block;
          width: 100%;
          min-height: 155px;
          padding: 17px 18px;
          border: 1.5px solid #e0ebe3;
          border-radius: 16px;
          background: #f9fcf9;
          color: #294939;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.8;
          resize: vertical;
          outline: none;
          transition:
            border-color .25s ease,
            background .25s ease,
            box-shadow .25s ease;
        }

        /* INFO NOTE */

        .sf-info-note {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-top: 26px;
          padding: 17px 19px;
          border: 1px solid #dcece2;
          border-radius: 16px;
          background: #f1faf4;
        }

        .sf-info-note-icon {
          flex-shrink: 0;
          font-size: 21px;
        }

        .sf-info-note p {
          margin: 0;
          color: #658574;
          font-size: 12px;
          line-height: 1.7;
        }

        /* ERROR */

        .sf-error {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 22px;
          padding: 15px 17px;
          border: 1px solid #f2d5d0;
          border-radius: 14px;
          background: #fff1ee;
          color: #bc5149;
          font-size: 13px;
          font-weight: 800;
          line-height: 1.5;
          animation: sfShake .35s ease;
        }

        /* ACTIONS */

        .sf-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 13px;
          margin-top: 30px;
          padding-top: 24px;
          border-top: 1px solid #edf1ec;
        }

        .sf-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 52px;
          padding: 14px 25px;
          border-radius: 14px;
          font-size: 13px;
          font-weight: 900;
          cursor: pointer;
          transition:
            transform .25s ease,
            background .25s ease,
            box-shadow .25s ease;
        }

        .sf-button:hover {
          transform: translateY(-3px);
        }

        .sf-cancel {
          border: 1px solid #dce8df;
          background: #f8faf7;
          color: #667f6e;
        }

        .sf-cancel:hover {
          background: #edf5ef;
        }

        .sf-submit {
          border: 1px solid #27876b;
          background: linear-gradient(
            135deg,
            #329a7b,
            #237b61
          );
          color: #fff;
          box-shadow: 0 8px 20px rgba(39,135,107,.18);
        }

        .sf-submit:hover {
          box-shadow: 0 13px 27px rgba(39,135,107,.27);
        }

        /* ANIMATIONS */

        @keyframes sfEnter {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes sfFloat {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        @keyframes sfRotate {
          to { transform: rotate(360deg); }
        }

        @keyframes sfShake {
          0%,100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        /* TABLET */

        @media (max-width: 800px) {
          .sf-header {
            padding: 32px 30px;
          }

          .sf-body {
            padding: 30px;
          }

          .sf-header-art {
            width: 135px;
          }

          .sf-pet-circle {
            width: 115px;
            height: 115px;
            font-size: 61px;
          }
        }

        /* MOBILE */

        @media (max-width: 650px) {
          .sf-premium {
            border-radius: 23px;
          }

          .sf-header {
            min-height: auto;
            padding: 32px 22px 28px;
          }

          .sf-header h2 {
            font-size: 29px;
          }

          .sf-header p {
            font-size: 12px;
          }

          .sf-header-art {
            display: none;
          }

          .sf-body {
            padding: 24px 18px 28px;
          }

          .sf-pet-summary {
            padding: 13px;
            gap: 11px;
          }

          .sf-pet-avatar {
            width: 53px;
            height: 53px;
            font-size: 29px;
            border-radius: 16px;
          }

          .sf-pet-info strong {
            font-size: 16px;
          }

          .sf-pet-badge {
            display: none;
          }

          .sf-symptom-grid,
          .sf-field-row {
            grid-template-columns: 1fr;
          }

          .sf-symptom-option {
            min-height: 105px;
          }

          .sf-actions {
            flex-direction: column-reverse;
            align-items: stretch;
          }

          .sf-button {
            width: 100%;
          }

          .sf-close {
            top: 12px;
            right: 12px;
            width: 34px;
            height: 34px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sf-premium,
          .sf-premium *,
          .sf-premium *::before,
          .sf-premium *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* ==========================================
          HEADER
      ========================================== */}

      <div className="sf-header">
        <div className="sf-header-copy">
          <span className="sf-eyebrow">
            🩺 Health Information
          </span>

          <h2>
            {symptomToEdit
              ? "Edit Symptom Information"
              : "Enter Symptom Information"}
          </h2>

          <p>
            Provide observable symptoms and other relevant
            health concerns for <strong>{pet.name}</strong>.
          </p>
        </div>

        <div className="sf-header-art" aria-hidden="true">
          <div className="sf-pet-circle">
            {petEmoji}
          </div>

          <div className="sf-float-icon sf-float-one">
            💚
          </div>

          <div className="sf-float-icon sf-float-two">
            🩺
          </div>
        </div>

        <button
          type="button"
          className="sf-close"
          onClick={onCancel}
          disabled={submitting || saving}
          aria-label="Close symptom form"
        >
          ×
        </button>
      </div>

      {/* ==========================================
          MAIN CONTENT
      ========================================== */}

      <div className="sf-body">
        {/* SELECTED PET */}
        <div className="sf-pet-summary">
          <div className="sf-pet-avatar" aria-hidden="true">
            {petEmoji}
          </div>

          <div className="sf-pet-info">
            <span>Selected Pet</span>
            <strong>{pet.name}</strong>
            <small>
              {pet.species} • {pet.breed}
            </small>
          </div>

          <span className="sf-pet-badge">
            🐾 Health Record
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          {/* SYMPTOMS */}
          <section>
            <div className="sf-section-heading">
              <div className="sf-section-icon" aria-hidden="true">
                🩹
              </div>

              <div>
                <h3>Observable Symptoms</h3>
                <p>
                  Select all symptoms that currently apply to
                  your pet.
                </p>
              </div>
            </div>

            <div className="sf-symptom-grid">
              {availableSymptoms.map((symptom) => {
                const isSelected = selectedSymptoms.includes(
                  symptom.id
                );

                return (
                  <label
                    key={symptom.id}
                    className={`sf-symptom-option ${
                      isSelected
                        ? "sf-symptom-option-selected"
                        : ""
                    }`}
                  >
                    <input
                      className="sf-symptom-input"
                      type="checkbox"
                      checked={isSelected}
                      onChange={() =>
                        handleSymptomChange(symptom.id)
                      }
                    />

                    <span
                      className={`sf-symptom-icon sf-icon-${symptom.color}`}
                      aria-hidden="true"
                    >
                      {symptom.icon}
                    </span>

                    <span className="sf-symptom-copy">
                      <strong>{symptom.label}</strong>
                      <small>{symptom.description}</small>
                    </span>

                    <span className="sf-check" aria-hidden="true">
                      {isSelected ? "✓" : ""}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <div className="sf-divider" />

          {/* DURATION AND SEVERITY */}
          <section>
            <div className="sf-section-heading">
              <div className="sf-section-icon" aria-hidden="true">
                📋
              </div>

              <div>
                <h3>Symptom Details</h3>
                <p>
                  Tell us how long the symptoms have been
                  present and their observed severity.
                </p>
              </div>
            </div>

            <div className="sf-field-row">
              <div className="sf-field">
                <label className="sf-label" htmlFor="symptomDuration">
                  Duration <span className="sf-required">*</span>
                </label>

                <div className="sf-input-wrap">
                  <span
                    className="sf-input-icon"
                    aria-hidden="true"
                  >
                    ⏱️
                  </span>

                  <input
                    className="sf-input"
                    id="symptomDuration"
                    type="text"
                    value={duration}
                    onChange={(event) =>
                      setDuration(event.target.value)
                    }
                    placeholder="e.g. 2 days, 1 week"
                  />
                </div>

                <small className="sf-field-hint">
                  How long have the symptoms been present?
                </small>
              </div>

              <div className="sf-field">
                <span className="sf-label" id="sfSeverityLabel">
                  Severity <span className="sf-required">*</span>
                </span>

                <div
                  className="sf-severity-options"
                  role="radiogroup"
                  aria-labelledby="sfSeverityLabel"
                >
                  {severityOptions.map((option) => {
                    const isSelected = severity === option;

                    return (
                      <label
                        key={option}
                        className={`sf-severity-option ${
                          isSelected
                            ? `sf-severity-${option.toLowerCase()}-selected`
                            : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="symptomSeverity"
                          value={option}
                          checked={isSelected}
                          onChange={(event) =>
                            setSeverity(event.target.value)
                          }
                        />

                        <strong>
                          {option === "Mild"
                            ? "🟢"
                            : option === "Moderate"
                            ? "🟡"
                            : "🔴"}{" "}
                          {option}
                        </strong>
                      </label>
                    );
                  })}
                </div>

                <small className="sf-field-hint">
                  Select the observed severity.
                </small>
              </div>
            </div>
          </section>

          {/* ADDITIONAL DETAILS */}
          <section>
            <div className="sf-section-heading">
              <div className="sf-section-icon" aria-hidden="true">
                📝
              </div>

              <div>
                <h3>Additional Medical Concerns</h3>
                <p>
                  Add observations that could help provide
                  context to the symptoms.
                </p>
              </div>
            </div>

            <div className="sf-field">
              <label className="sf-label" htmlFor="additionalDetails">
                Additional Medical Concerns
                {selectedSymptoms.includes("other") && (
                  <span className="sf-required">*</span>
                )}
              </label>

              <textarea
                className="sf-textarea"
                id="additionalDetails"
                value={additionalDetails}
                onChange={(event) =>
                  setAdditionalDetails(event.target.value)
                }
                placeholder="Describe any other observable symptoms, behaviour changes, or medical concerns..."
                rows={6}
              />

              <small className="sf-field-hint">
                {selectedSymptoms.includes("other")
                  ? "Please describe the other medical concern you selected."
                  : "Provide additional information that may be relevant to your pet's health."}
              </small>
            </div>
          </section>

          {/* INFORMATION NOTE */}
          <div className="sf-info-note">
            <span
              className="sf-info-note-icon"
              aria-hidden="true"
            >
              💚
            </span>

            <p>
              This form records your observations to support
              veterinary assessment. It does not provide a
              diagnosis or replace professional veterinary care.
              If your pet is seriously unwell, seek veterinary
              attention promptly.
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div className="sf-error" role="alert">
              <span aria-hidden="true">⚠️</span>
              {error}
            </div>
          )}

          {/* ACTIONS */}
          <div className="sf-actions">
            <button
              type="button"
              className="sf-button sf-cancel"
              onClick={onCancel}
              disabled={submitting || saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="sf-button sf-submit"
              disabled={submitting || saving}
              aria-busy={submitting || saving}
            >
              <span aria-hidden="true">💚</span>
              {submitting || saving
                ? "Saving Symptoms..."
                : symptomToEdit
                ? "Update Symptoms"
                : "Save Symptoms"}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SymptomForm;
