
import React, { useEffect, useState } from "react";

const emptyPet = {
  name: "",
  species: "",
  breed: "",
  age: "",
  gender: "",
  medicalHistory: "",
};

const PetProfileForm = ({ petToEdit, onSave, onCancel }) => {
  const [formData, setFormData] = useState(emptyPet);
  const [error, setError] = useState("");

  // ============================================
  // ORIGINAL FUNCTIONALITY — PRESERVED
  // ============================================

  useEffect(() => {
    if (petToEdit) {
      setFormData({
        name: petToEdit.name || "",
        species: petToEdit.species || "",
        breed: petToEdit.breed || "",
        age: petToEdit.age || "",
        gender: petToEdit.gender || "",
        medicalHistory: petToEdit.medicalHistory || "",
      });
    } else {
      setFormData(emptyPet);
    }

    setError("");
  }, [petToEdit]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !formData.name ||
      !formData.species ||
      !formData.breed ||
      !formData.age ||
      !formData.gender
    ) {
      setError("Please complete all required pet information.");
      return;
    }

    onSave(formData);
  };

  // ============================================
  // DECORATIVE PET VISUAL ONLY
  // ============================================

  const getPetEmoji = (speciesValue) => {
    const species = String(speciesValue || "")
      .trim()
      .toLowerCase();

    if (species.includes("dog") || species.includes("canine")) {
      return "🐶";
    }

    if (species.includes("cat") || species.includes("feline")) {
      return "🐱";
    }

    if (species.includes("rabbit") || species.includes("bunny")) {
      return "🐰";
    }

    if (species.includes("bird") || species.includes("parrot")) {
      return "🐦";
    }

    if (species.includes("hamster")) {
      return "🐹";
    }

    if (species.includes("fish")) {
      return "🐠";
    }

    if (species.includes("turtle") || species.includes("tortoise")) {
      return "🐢";
    }

    if (species.includes("horse")) {
      return "🐴";
    }

    return "🐾";
  };

  const petEmoji = getPetEmoji(formData.species);

  return (
    <div className="ppf-card">
      <style>{`
        /* ============================================
           PREMIUM PET PROFILE FORM
           Fully scoped / No external dependencies
        ============================================ */

        .ppf-card {
          --ppf-green: #27876b;
          --ppf-dark-green: #1e7058;
          --ppf-ink: #213d34;
          --ppf-muted: #788b80;
          --ppf-border: #e0ebe2;

          position: relative;
          isolation: isolate;
          width: 100%;
          max-width: 1050px;
          min-width: 0;
          margin: 0 auto;
          overflow: hidden;
          border: 1px solid #dce9df;
          border-radius: 30px;
          background: #ffffff;
          color: var(--ppf-ink);
          font-family:
            "Nunito", "DM Sans", system-ui, sans-serif;
          box-shadow:
            0 25px 70px rgba(34, 83, 55, .09),
            0 5px 15px rgba(34, 83, 55, .035);
          animation: ppfEnter .7s ease both;
        }

        .ppf-card *,
        .ppf-card *::before,
        .ppf-card *::after {
          box-sizing: border-box;
        }

        .ppf-card button,
        .ppf-card input,
        .ppf-card select,
        .ppf-card textarea {
          font: inherit;
        }

        .ppf-card button:focus-visible,
        .ppf-card input:focus-visible,
        .ppf-card select:focus-visible,
        .ppf-card textarea:focus-visible {
          outline: 3px solid rgba(39, 135, 107, .35);
          outline-offset: 3px;
        }

        /* ============================================
           HEADER
        ============================================ */

        .ppf-header {
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          min-height: 215px;
          overflow: hidden;
          padding: 38px 44px;
          background: linear-gradient(
            115deg,
            #e0f3e6 0%,
            #f0f9ed 55%,
            #d7eddf 100%
          );
          border-bottom: 1px solid #dbeade;
        }

        .ppf-header::before {
          content: "";
          position: absolute;
          z-index: -1;
          right: -75px;
          bottom: -145px;
          width: 350px;
          height: 350px;
          border: 2px dashed rgba(255,255,255,.9);
          border-radius: 50%;
          animation: ppfRotate 45s linear infinite;
        }

        .ppf-header-copy {
          position: relative;
          z-index: 3;
          max-width: 620px;
          min-width: 0;
        }

        .ppf-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 14px;
          padding: 8px 13px;
          border: 1px solid #c9e6d0;
          border-radius: 100px;
          background: rgba(255,255,255,.82);
          color: #27876b;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .ppf-header h2 {
          margin: 0 0 10px;
          color: #213d34;
          font-size: clamp(28px, 3.5vw, 42px);
          font-weight: 900;
          line-height: 1.15;
          letter-spacing: -1.3px;
        }

        .ppf-header p {
          max-width: 470px;
          margin: 0;
          color: #6c8174;
          font-size: 14px;
          line-height: 1.75;
        }

        /* ============================================
           ANIMATED PET ILLUSTRATION
        ============================================ */

        .ppf-header-visual {
          position: relative;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 190px;
          height: 165px;
        }

        .ppf-pet-circle {
          display: grid;
          place-items: center;
          width: 145px;
          height: 145px;
          border: 5px solid rgba(255,255,255,.92);
          border-radius: 50%;
          background: rgba(255,255,255,.5);
          box-shadow: 0 15px 35px rgba(38,83,58,.1);
          font-size: 78px;
          animation: ppfFloat 4s ease-in-out infinite;
          transition: transform .3s ease;
        }

        .ppf-floating-icon {
          position: absolute;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 8px 22px rgba(38,83,58,.1);
          animation: ppfFloat 4s ease-in-out infinite;
        }

        .ppf-floating-one {
          top: 3px;
          right: 0;
          width: 42px;
          height: 42px;
          font-size: 21px;
          animation-delay: -1.4s;
        }

        .ppf-floating-two {
          bottom: 5px;
          left: 0;
          width: 41px;
          height: 41px;
          font-size: 20px;
          animation-delay: -2.3s;
        }

        /* ============================================
           FORM BODY
        ============================================ */

        .ppf-form {
          display: flex;
          flex-direction: column;
          gap: 0;
          padding: 40px 44px 36px;
        }

        .ppf-section-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }

        .ppf-section-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 43px;
          height: 43px;
          border-radius: 14px;
          background: #e7f6ec;
          font-size: 22px;
        }

        .ppf-section-title {
          margin: 0 0 4px;
          color: #254637;
          font-size: 18px;
          font-weight: 900;
        }

        .ppf-section-description {
          margin: 0;
          color: #8b9a90;
          font-size: 12px;
          line-height: 1.5;
        }

        .ppf-form-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 22px;
        }

        .ppf-form-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }

        .ppf-form-group-full {
          margin-bottom: 22px;
        }

        .ppf-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #365547;
          font-size: 13px;
          font-weight: 900;
        }

        .ppf-required {
          color: #e47d70;
          font-weight: 900;
        }

        .ppf-optional {
          color: #9aa99e;
          font-size: 11px;
          font-weight: 700;
        }

        /* ============================================
           INPUT FIELDS
        ============================================ */

        .ppf-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
          min-width: 0;
        }

        .ppf-input-icon {
          position: absolute;
          z-index: 2;
          left: 16px;
          display: grid;
          place-items: center;
          width: 23px;
          height: 23px;
          font-size: 18px;
          pointer-events: none;
          transition: transform .3s ease;
        }

        .ppf-input-wrap:focus-within .ppf-input-icon {
          transform: scale(1.15) rotate(-7deg);
        }

        .ppf-input,
        .ppf-select,
        .ppf-textarea {
          display: block;
          width: 100%;
          min-width: 0;
          border: 1.5px solid #e0ebe3;
          border-radius: 15px;
          background: #f9fcf9;
          color: #27483a;
          font-size: 14px;
          font-weight: 600;
          transition:
            border-color .25s ease,
            background .25s ease,
            box-shadow .25s ease,
            transform .25s ease;
        }

        .ppf-input,
        .ppf-select {
          min-height: 56px;
          padding: 15px 16px 15px 49px;
        }

        .ppf-input::placeholder,
        .ppf-textarea::placeholder {
          color: #a0afa4;
          font-weight: 500;
        }

        .ppf-input:hover,
        .ppf-select:hover,
        .ppf-textarea:hover {
          border-color: #bddfc8;
          background: #fff;
        }

        .ppf-input:focus,
        .ppf-select:focus,
        .ppf-textarea:focus {
          outline: none;
          border-color: #49aa89;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(73,170,137,.1);
        }

        .ppf-select {
          appearance: none;
          cursor: pointer;
          padding-right: 45px;
        }

        .ppf-select-arrow {
          position: absolute;
          right: 17px;
          color: #67917a;
          font-size: 16px;
          pointer-events: none;
        }

        .ppf-textarea-wrap {
          position: relative;
        }

        .ppf-textarea {
          min-height: 155px;
          padding: 17px 18px;
          resize: vertical;
          line-height: 1.75;
        }

        .ppf-helper {
          margin: 0;
          color: #93a298;
          font-size: 11px;
          line-height: 1.5;
        }

        /* ============================================
           DIVIDER
        ============================================ */

        .ppf-divider {
          height: 1px;
          margin: 10px 0 29px;
          background: linear-gradient(
            90deg,
            transparent,
            #dcebe0 15%,
            #dcebe0 85%,
            transparent
          );
        }

        /* ============================================
           ERROR MESSAGE
        ============================================ */

        .ppf-error {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 22px;
          padding: 15px 17px;
          border: 1px solid #f2d5d0;
          border-radius: 14px;
          background: #fff1ee;
          color: #bc5149;
          font-size: 13px;
          font-weight: 800;
          line-height: 1.5;
          animation: ppfShake .35s ease;
        }

        .ppf-error-icon {
          font-size: 19px;
          flex-shrink: 0;
        }

        /* ============================================
           FORM ACTIONS
        ============================================ */

        .ppf-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 13px;
          padding-top: 7px;
        }

        .ppf-button {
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

        .ppf-button:hover {
          transform: translateY(-3px);
        }

        .ppf-button:active {
          transform: translateY(0);
        }

        .ppf-cancel {
          border: 1px solid #dce8df;
          background: #f8faf7;
          color: #667f6e;
        }

        .ppf-cancel:hover {
          background: #edf5ef;
        }

        .ppf-submit {
          border: 1px solid #27876b;
          background: linear-gradient(
            135deg,
            #329a7b,
            #237c61
          );
          color: #fff;
          box-shadow: 0 8px 20px rgba(39,135,107,.18);
        }

        .ppf-submit:hover {
          background: linear-gradient(
            135deg,
            #278b6d,
            #1b6c54
          );
          box-shadow: 0 12px 25px rgba(39,135,107,.25);
        }

        /* ============================================
           CLOSE BUTTON
        ============================================ */

        .ppf-close {
          position: absolute;
          z-index: 5;
          top: 18px;
          right: 18px;
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          padding: 0;
          border: 1px solid rgba(255,255,255,.9);
          border-radius: 12px;
          background: rgba(255,255,255,.85);
          color: #628473;
          font-size: 24px;
          line-height: 1;
          cursor: pointer;
          transition:
            transform .25s ease,
            background .25s ease;
        }

        .ppf-close:hover {
          transform: rotate(90deg);
          background: #fff;
        }

        /* ============================================
           ANIMATIONS
        ============================================ */

        @keyframes ppfEnter {
          from {
            opacity: 0;
            transform: translateY(25px) scale(.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes ppfFloat {
          0%,100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes ppfRotate {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes ppfShake {
          0%,100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-5px);
          }
          75% {
            transform: translateX(5px);
          }
        }

        /* ============================================
           TABLET
        ============================================ */

        @media (max-width: 800px) {
          .ppf-header {
            padding: 32px 30px;
          }

          .ppf-form {
            padding: 32px 30px;
          }

          .ppf-header-visual {
            width: 145px;
          }

          .ppf-pet-circle {
            width: 115px;
            height: 115px;
            font-size: 62px;
          }
        }

        /* ============================================
           MOBILE
        ============================================ */

        @media (max-width: 600px) {
          .ppf-card {
            border-radius: 23px;
          }

          .ppf-header {
            min-height: auto;
            padding: 30px 22px 26px;
          }

          .ppf-header-copy {
            padding-right: 10px;
          }

          .ppf-header h2 {
            font-size: 28px;
          }

          .ppf-header p {
            font-size: 12px;
          }

          .ppf-header-visual {
            display: none;
          }

          .ppf-form {
            padding: 26px 20px;
          }

          .ppf-form-row {
            grid-template-columns: 1fr;
            gap: 20px;
            margin-bottom: 20px;
          }

          .ppf-form-group-full {
            margin-bottom: 20px;
          }

          .ppf-section-heading {
            margin-bottom: 22px;
          }

          .ppf-section-title {
            font-size: 16px;
          }

          .ppf-input,
          .ppf-select {
            min-height: 53px;
          }

          .ppf-actions {
            flex-direction: column-reverse;
            align-items: stretch;
          }

          .ppf-button {
            width: 100%;
          }

          .ppf-close {
            top: 12px;
            right: 12px;
            width: 33px;
            height: 33px;
          }
        }

        /* ============================================
           REDUCED MOTION
        ============================================ */

        @media (prefers-reduced-motion: reduce) {
          .ppf-card,
          .ppf-card *,
          .ppf-card *::before,
          .ppf-card *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* ========================================
          FORM HEADER
      ======================================== */}

      <div className="ppf-header">
        <div className="ppf-header-copy">
          <span className="ppf-eyebrow">
            🐾 Pet Profile Management
          </span>

          <h2>
            {petToEdit
              ? "Update Pet Profile"
              : "Add Pet Profile"}
          </h2>

          <p>
            {petToEdit
              ? "Update the information maintained for this pet."
              : "Create a profile for your pet."}
          </p>
        </div>

        <div
          className="ppf-header-visual"
          aria-hidden="true"
        >
          <div className="ppf-pet-circle">
            {petEmoji}
          </div>

          <div className="ppf-floating-icon ppf-floating-one">
            💚
          </div>

          <div className="ppf-floating-icon ppf-floating-two">
            ✨
          </div>
        </div>

        <button
          type="button"
          className="ppf-close"
          onClick={onCancel}
          aria-label="Close"
        >
          ×
        </button>
      </div>

      {/* ========================================
          PET PROFILE FORM
      ======================================== */}

      <form className="ppf-form" onSubmit={handleSubmit}>
        {/* BASIC INFORMATION */}
        <div className="ppf-section-heading">
          <div
            className="ppf-section-icon"
            aria-hidden="true"
          >
            🐾
          </div>

          <div>
            <h3 className="ppf-section-title">
              Basic Information
            </h3>

            <p className="ppf-section-description">
              Tell us a little about your furry friend.
            </p>
          </div>
        </div>

        {/* NAME / SPECIES */}
        <div className="ppf-form-row">
          <div className="ppf-form-group">
            <label className="ppf-label" htmlFor="petName">
              Pet Name <span className="ppf-required">*</span>
            </label>

            <div className="ppf-input-wrap">
              <span
                className="ppf-input-icon"
                aria-hidden="true"
              >
                💚
              </span>

              <input
                className="ppf-input"
                id="petName"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter pet name"
              />
            </div>
          </div>

          <div className="ppf-form-group">
            <label className="ppf-label" htmlFor="species">
              Species <span className="ppf-required">*</span>
            </label>

            <div className="ppf-input-wrap">
              <span
                className="ppf-input-icon"
                aria-hidden="true"
              >
                🐾
              </span>

              <input
                className="ppf-input"
                id="species"
                type="text"
                name="species"
                value={formData.species}
                onChange={handleChange}
                placeholder="e.g. Dog, Cat, Rabbit"
              />
            </div>
          </div>
        </div>

        {/* BREED / AGE */}
        <div className="ppf-form-row">
          <div className="ppf-form-group">
            <label className="ppf-label" htmlFor="breed">
              Breed <span className="ppf-required">*</span>
            </label>

            <div className="ppf-input-wrap">
              <span
                className="ppf-input-icon"
                aria-hidden="true"
              >
                🐶
              </span>

              <input
                className="ppf-input"
                id="breed"
                type="text"
                name="breed"
                value={formData.breed}
                onChange={handleChange}
                placeholder="Enter breed"
              />
            </div>
          </div>

          <div className="ppf-form-group">
            <label className="ppf-label" htmlFor="age">
              Age <span className="ppf-required">*</span>
            </label>

            <div className="ppf-input-wrap">
              <span
                className="ppf-input-icon"
                aria-hidden="true"
              >
                🎂
              </span>

              <input
                className="ppf-input"
                id="age"
                type="text"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="Enter age"
              />
            </div>
          </div>
        </div>

        {/* GENDER */}
        <div className="ppf-form-group ppf-form-group-full">
          <label className="ppf-label" htmlFor="gender">
            Gender <span className="ppf-required">*</span>
          </label>

          <div className="ppf-input-wrap">
            <span
              className="ppf-input-icon"
              aria-hidden="true"
            >
              💚
            </span>

            <select
              className="ppf-select"
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>

            <span
              className="ppf-select-arrow"
              aria-hidden="true"
            >
              ▾
            </span>
          </div>
        </div>

        {/* DIVIDER */}
        <div className="ppf-divider" />

        {/* MEDICAL HISTORY */}
        <div className="ppf-section-heading">
          <div
            className="ppf-section-icon"
            aria-hidden="true"
          >
            🩺
          </div>

          <div>
            <h3 className="ppf-section-title">
              Medical Information
            </h3>

            <p className="ppf-section-description">
              Keep important health information together.
            </p>
          </div>
        </div>

        <div className="ppf-form-group ppf-form-group-full">
          <label className="ppf-label" htmlFor="medicalHistory">
            Medical History
            <span className="ppf-optional">(Optional)</span>
          </label>

          <div className="ppf-textarea-wrap">
            <textarea
              className="ppf-textarea"
              id="medicalHistory"
              name="medicalHistory"
              value={formData.medicalHistory}
              onChange={handleChange}
              placeholder="Enter relevant medical history"
              rows="5"
            />
          </div>

          <p className="ppf-helper">
            Include any relevant medical history you wish to
            maintain for your pet.
          </p>
        </div>

        {/* VALIDATION ERROR */}
        {error && (
          <div className="ppf-error" role="alert">
            <span
              className="ppf-error-icon"
              aria-hidden="true"
            >
              ⚠️
            </span>

            {error}
          </div>
        )}

        {/* FORM ACTIONS */}
        <div className="ppf-actions">
          <button
            type="button"
            className="ppf-button ppf-cancel"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="ppf-button ppf-submit"
          >
            <span aria-hidden="true">💚</span>
            {petToEdit
              ? "Update Profile"
              : "Save Pet Profile"}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PetProfileForm;
