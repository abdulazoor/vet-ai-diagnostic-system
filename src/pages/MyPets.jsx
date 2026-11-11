
import React, { useState } from "react";
import PetProfileCard from "../components/PetProfileCard";
import PetProfileForm from "../components/PetProfileForm";

const MyPets = ({
  pets = [],
  onSavePet,
  onDeletePet,
  petsLoading = false,
  petsError = "",
  onRefreshPets,
  onBack,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [petToEdit, setPetToEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleAddPet = () => {
    setActionError("");
    setSuccessMessage("");
    setPetToEdit(null);
    setShowForm(true);
  };

  const handleSavePet = async (petData) => {
    if (saving) return;
    setSaving(true);
    setActionError("");
    setSuccessMessage("");
    try {
      if (typeof onSavePet !== "function") {
        throw new Error("Pet saving is not connected. Update App.jsx first.");
      }
      await onSavePet(petData, petToEdit);
      setSuccessMessage(petToEdit ? "Pet profile updated successfully." : "Pet profile saved to the database.");
      setPetToEdit(null);
      setShowForm(false);
    } catch (error) {
      setActionError(error?.message || "Could not save pet profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditPet = (pet) => {
    setActionError("");
    setSuccessMessage("");
    setPetToEdit(pet);
    setShowForm(true);
  };

  const handleDeletePet = async (petId) => {
    if (!window.confirm("Are you sure you want to delete this pet profile?")) return;
    setActionError("");
    setSuccessMessage("");
    setDeletingId(petId);
    try {
      if (typeof onDeletePet !== "function") {
        throw new Error("Pet deletion is not connected. Update App.jsx first.");
      }
      await onDeletePet(petId);
      setSuccessMessage("Pet profile deleted from the database.");
    } catch (error) {
      setActionError(error?.message || "Could not delete pet profile.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCancelForm = () => {
    if (saving) return;
    setPetToEdit(null);
    setShowForm(false);
    setActionError("");
  };

  return (
    <div className="my-pets-premium">
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Nunito:wght@400;500;600;700;800;900&display=swap");

        /* ===================================
           BASE
        =================================== */

        .my-pets-premium {
          --pets-green: #287e69;
          --pets-green-dark: #1d6956;
          --pets-ink: #233c36;
          --pets-muted: #72847a;
          --pets-cream: #fbfaf5;

          width: 100%;
          min-height: 100vh;
          min-height: 100dvh;
          position: relative;
          isolation: isolate;
          background: var(--pets-cream);
          color: var(--pets-ink);
          font-family: "DM Sans", sans-serif;
          overflow-x: clip;
        }

        .my-pets-premium *,
        .my-pets-premium *::before,
        .my-pets-premium *::after {
          box-sizing: border-box;
        }

        .my-pets-premium button {
          font-family: inherit;
        }

        .my-pets-premium button:focus-visible {
          outline: 3px solid #287e69;
          outline-offset: 4px;
        }

        .my-pets-premium::before {
          content: "";
          position: absolute;
          z-index: -1;
          top: -250px;
          right: -220px;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: #e4f5e8;
          filter: blur(70px);
          pointer-events: none;
        }

        .my-pets-premium::after {
          content: "";
          position: absolute;
          z-index: -1;
          bottom: -250px;
          left: -200px;
          width: 500px;
          height: 500px;
          border-radius: 50%;
          background: #fff0dd;
          filter: blur(70px);
          pointer-events: none;
        }

        /* ===================================
           MAIN CONTAINER
        =================================== */

        .my-pets-container {
          width: min(100%, 1440px);
          margin: 0 auto;
          padding: 32px clamp(20px, 5vw, 72px) 80px;
        }

        /* ===================================
           TOP NAVIGATION
        =================================== */

        .my-pets-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 28px;
          animation: petsFadeDown .7s ease both;
        }

        .my-pets-back {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 44px;
          padding: 11px 19px;
          border: 1px solid #dce9dd;
          border-radius: 100px;
          background: #fff;
          color: var(--pets-green);
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition:
            transform .3s ease,
            background .3s ease,
            box-shadow .3s ease;
        }

        .my-pets-back:hover {
          transform: translateX(-4px);
          background: #e9f6ed;
          box-shadow: 0 8px 20px rgba(39,103,68,.08);
        }

        .my-pets-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: var(--pets-green);
          font-family: "Nunito", sans-serif;
          font-size: 14px;
          font-weight: 900;
        }

        .my-pets-brand-icon {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #e3f4e8;
          font-size: 20px;
          animation: petsWiggle 5s ease-in-out infinite;
        }

        /* ===================================
           HERO BANNER
        =================================== */

        .my-pets-hero {
          position: relative;
          isolation: isolate;
          display: grid;
          grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr);
          align-items: center;
          min-height: 350px;
          border: 1px solid #d6e9d9;
          border-radius: 32px;
          background: linear-gradient(
            115deg,
            #e0f2e4 0%,
            #edf8e9 55%,
            #d2ecdb 100%
          );
          box-shadow: 0 15px 45px rgba(50,95,65,.055);
          overflow: hidden;
          animation: petsRise .85s ease both;
        }

        .my-pets-hero::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 450px;
          height: 450px;
          right: -130px;
          bottom: -210px;
          border: 2px dashed rgba(255,255,255,.7);
          border-radius: 50%;
          animation: petsSpin 50s linear infinite;
        }

        .my-pets-hero-copy {
          position: relative;
          z-index: 2;
          padding: clamp(30px, 5vw, 62px);
        }

        .my-pets-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 20px;
          padding: 10px 16px;
          border: 1px solid #c6e5cf;
          border-radius: 100px;
          background: rgba(255,255,255,.75);
          color: var(--pets-green);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.1px;
          text-transform: uppercase;
        }

        .my-pets-hero h1 {
          margin: 0 0 16px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(42px, 5vw, 70px);
          font-weight: 900;
          letter-spacing: -2.5px;
          line-height: 1.1;
        }

        .my-pets-hero h1 span {
          color: #32977c;
        }

        .my-pets-hero-copy > p {
          max-width: 480px;
          margin: 0;
          color: #688076;
          font-size: 15px;
          line-height: 1.85;
        }

        /* ===================================
           HERO PET PHOTOS
        =================================== */

        .my-pets-hero-visual {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: flex-end;
          min-width: 0;
          min-height: 350px;
        }

        .my-pets-photo-backdrop {
          position: absolute;
          width: 330px;
          height: 330px;
          right: 10%;
          bottom: -115px;
          border-radius: 50%;
          background: rgba(255,255,255,.4);
        }

        .my-pets-hero-dog {
          position: absolute;
          z-index: 2;
          right: 20%;
          bottom: -15px;
          width: 230px;
          height: 270px;
          border: 7px solid rgba(255,255,255,.85);
          border-radius: 130px 130px 25px 25px;
          object-fit: cover;
          object-position: center 35%;
          box-shadow: 0 18px 40px rgba(44,94,61,.17);
          transform: rotate(7deg);
          animation: petsDogEnter 1s .2s both;
        }

        .my-pets-hero-cat {
          position: absolute;
          z-index: 3;
          left: 0;
          bottom: 15px;
          width: 165px;
          height: 195px;
          border: 6px solid white;
          border-radius: 100px 100px 23px 23px;
          object-fit: cover;
          box-shadow: 0 14px 35px rgba(44,94,61,.14);
          transform: rotate(-9deg);
          animation: petsCatEnter 1s .4s both;
        }

        .my-pets-floating {
          position: absolute;
          z-index: 4;
          display: grid;
          place-items: center;
          border-radius: 18px;
          background: white;
          box-shadow: 0 12px 28px rgba(40,90,60,.12);
          animation: petsFloat 4s ease-in-out infinite;
        }

        .my-pets-floating-one {
          top: 40px;
          left: 10%;
          width: 56px;
          height: 56px;
          font-size: 26px;
        }

        .my-pets-floating-two {
          top: 65px;
          right: 8%;
          width: 50px;
          height: 50px;
          font-size: 23px;
          animation-delay: -2s;
        }

        /* ===================================
           SECTION HEADER
        =================================== */

        .my-pets-section-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin: 42px 0 24px;
          animation: petsRise .8s .15s both;
        }

        .my-pets-section-label {
          display: block;
          margin: 0 0 9px;
          color: var(--pets-green);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.4px;
          text-transform: uppercase;
        }

        .my-pets-section-header h2 {
          margin: 0 0 8px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(27px, 3vw, 37px);
          font-weight: 900;
          letter-spacing: -1px;
        }

        .my-pets-section-header p {
          margin: 0;
          color: var(--pets-muted);
          font-size: 14px;
          line-height: 1.7;
        }

        /* ===================================
           ADD PET BUTTON
        =================================== */

        .my-pets-add-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          flex-shrink: 0;
          min-height: 50px;
          padding: 13px 24px;
          border: none;
          border-radius: 14px;
          background: linear-gradient(135deg,#36a184,#24785f);
          color: white;
          font-size: 14px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 10px 24px rgba(40,126,105,.2);
          transition:
            transform .3s ease,
            box-shadow .3s ease;
        }

        .my-pets-add-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 15px 30px rgba(40,126,105,.27);
        }

        .my-pets-add-button:active {
          transform: translateY(-1px);
        }

        /* ===================================
           EMPTY STATE
        =================================== */

        .my-pets-empty {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 410px;
          padding: 45px 25px;
          border: 1px dashed #cbded0;
          border-radius: 28px;
          background: rgba(255,255,255,.85);
          text-align: center;
          overflow: hidden;
          animation: petsRise .8s .2s both;
        }

        .my-pets-empty::before {
          content: "";
          position: absolute;
          width: 260px;
          height: 260px;
          top: -145px;
          right: -90px;
          border-radius: 50%;
          background: #edf8ee;
          pointer-events: none;
        }

        .my-pets-empty-visual {
          position: relative;
          width: 150px;
          height: 150px;
          margin-bottom: 25px;
        }

        .my-pets-empty-image {
          width: 100%;
          height: 100%;
          border: 7px solid #fff;
          border-radius: 50%;
          object-fit: cover;
          box-shadow: 0 12px 35px rgba(45,95,63,.14);
          animation: petsGentleFloat 5s ease-in-out infinite;
        }

        .my-pets-empty-paw {
          position: absolute;
          right: -13px;
          bottom: 0;
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          border: 4px solid white;
          border-radius: 15px;
          background: #dff4e5;
          font-size: 23px;
          animation: petsWiggle 5s ease-in-out infinite;
        }

        .my-pets-empty h2 {
          margin: 0 0 13px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(24px, 3vw, 32px);
          font-weight: 900;
          letter-spacing: -.7px;
        }

        .my-pets-empty p {
          max-width: 500px;
          margin: 0 0 25px;
          color: #78897d;
          font-size: 14px;
          line-height: 1.8;
        }

        /* ===================================
           PET PROFILE GRID
        =================================== */

        .my-pets-profile-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 24px;
          animation: petsRise .8s .2s both;
        }

        .my-pets-profile-grid > * {
          min-width: 0;
          transition:
            transform .35s ease,
            filter .35s ease;
        }

        .my-pets-profile-grid > *:hover {
          transform: translateY(-6px);
        }

        /* ===================================
           PET FORM WRAPPER
        =================================== */

        .my-pets-form-section {
          min-width: 0;
          padding: clamp(18px, 3vw, 36px);
          border: 1px solid #e1ebe2;
          border-radius: 28px;
          background: rgba(255,255,255,.95);
          box-shadow: 0 15px 45px rgba(40,80,53,.055);
          animation: petsRise .65s ease both;
        }

        .my-pets-form-intro {
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 1px solid #edf1eb;
        }

        .my-pets-form-intro h3 {
          margin: 0 0 8px;
          font-family: "Nunito", sans-serif;
          font-size: 25px;
          font-weight: 900;
        }

        .my-pets-form-intro p {
          margin: 0;
          color: #7b8a80;
          font-size: 13px;
          line-height: 1.7;
        }

        .my-pets-form-section input:not([type="checkbox"]):not([type="radio"]),
        .my-pets-form-section select,
        .my-pets-form-section textarea {
          max-width: 100%;
          min-width: 0;
          transition:
            border-color .25s ease,
            box-shadow .25s ease;
        }

        .my-pets-form-section input:not([type="checkbox"]):not([type="radio"]):focus,
        .my-pets-form-section select:focus,
        .my-pets-form-section textarea:focus {
          outline: none;
          border-color: #45ac88;
          box-shadow: 0 0 0 4px rgba(69,172,136,.12);
        }

        /* ===================================
           FOOTER
        =================================== */

        .my-pets-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding-top: 45px;
          color: #95a198;
          font-size: 12px;
          text-align: center;
        }

        .my-pets-footer-heart {
          display: inline-block;
          animation: petsHeartbeat 2.5s ease-in-out infinite;
        }

        /* ===================================
           ANIMATIONS
        =================================== */

        @keyframes petsRise {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes petsFadeDown {
          from {
            opacity: 0;
            transform: translateY(-15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes petsSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes petsFloat {
          0%,100% { translate: 0 0; }
          50% { translate: 0 -13px; }
        }

        @keyframes petsGentleFloat {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        @keyframes petsWiggle {
          0%,88%,100% { transform: rotate(0deg); }
          92% { transform: rotate(-12deg); }
          96% { transform: rotate(10deg); }
        }

        @keyframes petsHeartbeat {
          0%,100% { transform: scale(1); }
          15% { transform: scale(1.2); }
          30% { transform: scale(1); }
          45% { transform: scale(1.12); }
        }

        @keyframes petsDogEnter {
          from {
            opacity: 0;
            transform: translateY(40px) rotate(0deg);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(7deg);
          }
        }

        @keyframes petsCatEnter {
          from {
            opacity: 0;
            transform: translateY(35px) rotate(0deg);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(-9deg);
          }
        }

        /* ===================================
           LAPTOP
        =================================== */

        @media (max-width: 1100px) {
          .my-pets-profile-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .my-pets-hero-dog {
            right: 10%;
          }

          .my-pets-hero-cat {
            left: -10px;
          }
        }

        /* ===================================
           TABLET
        =================================== */

        @media (max-width: 800px) {
          .my-pets-hero {
            grid-template-columns: 1fr;
          }

          .my-pets-hero-copy {
            padding: 35px 32px 0;
          }

          .my-pets-hero h1 {
            font-size: 50px;
          }

          .my-pets-hero-visual {
            min-height: 265px;
          }

          .my-pets-hero-dog {
            width: 210px;
            height: 235px;
            right: 25%;
          }

          .my-pets-hero-cat {
            width: 140px;
            height: 165px;
            left: 20%;
          }

          .my-pets-floating-one {
            left: 15%;
          }

          .my-pets-floating-two {
            right: 18%;
          }
        }

        /* ===================================
           MOBILE
        =================================== */

        @media (max-width: 600px) {
          .my-pets-container {
            padding: 20px 15px 55px;
          }

          .my-pets-topbar {
            margin-bottom: 20px;
          }

          .my-pets-back {
            padding: 10px 14px;
            font-size: 12px;
          }

          .my-pets-brand {
            font-size: 12px;
          }

          .my-pets-brand-icon {
            width: 34px;
            height: 34px;
          }

          .my-pets-hero {
            border-radius: 25px;
          }

          .my-pets-hero-copy {
            padding: 28px 24px 0;
          }

          .my-pets-hero h1 {
            font-size: clamp(38px, 9vw, 48px);
            letter-spacing: -1.5px;
          }

          .my-pets-hero-copy > p {
            font-size: 13px;
          }

          .my-pets-hero-visual {
            min-height: 245px;
          }

          .my-pets-hero-dog {
            width: 175px;
            height: 210px;
            right: 16%;
          }

          .my-pets-hero-cat {
            width: 115px;
            height: 140px;
            left: 7%;
          }

          .my-pets-floating-one {
            width: 43px;
            height: 43px;
            font-size: 20px;
            left: 12%;
          }

          .my-pets-floating-two {
            width: 43px;
            height: 43px;
            font-size: 20px;
            right: 10%;
          }

          .my-pets-section-header {
            flex-direction: column;
            align-items: stretch;
            margin-top: 32px;
          }

          .my-pets-section-header h2 {
            font-size: 29px;
          }

          .my-pets-add-button {
            width: 100%;
          }

          .my-pets-profile-grid {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .my-pets-empty {
            min-height: 390px;
            padding: 35px 20px;
          }

          .my-pets-empty h2 {
            font-size: 25px;
          }

          .my-pets-empty p {
            font-size: 13px;
          }

          .my-pets-form-section {
            padding: 20px 15px;
            border-radius: 22px;
          }
        }

        @media (max-width: 380px) {
          .my-pets-brand {
            font-size: 10px;
          }

          .my-pets-hero-dog {
            right: 9%;
          }

          .my-pets-hero-cat {
            left: 3%;
          }
        }

        /* ===================================
           ACCESSIBILITY
        =================================== */

        @media (prefers-reduced-motion: reduce) {
          .my-pets-premium *,
          .my-pets-premium *::before,
          .my-pets-premium *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="my-pets-container">
        {/* TOP NAVIGATION */}
        <div className="my-pets-topbar">
          <button
            type="button"
            className="my-pets-back"
            onClick={onBack}
          >
            ← Dashboard
          </button>

          <div className="my-pets-brand">
            <span className="my-pets-brand-icon">🐾</span>
            Pet Care Portal
          </div>
        </div>

        {/* HERO BANNER */}
        <section className="my-pets-hero">
          <div className="my-pets-hero-copy">
            <span className="my-pets-eyebrow">
              🐾 Pet Owner
            </span>

            <h1>
              My <span>Pets</span> 🐶
            </h1>

            <p>
              Create and maintain pet profiles for future
              diagnostic assessments and case tracking.
              Every little paw has a special story!
            </p>
          </div>

          <div className="my-pets-hero-visual">
            <div
              className="my-pets-photo-backdrop"
              aria-hidden="true"
            />

            <img
              className="my-pets-hero-dog"
              src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=700&q=85"
              alt="Happy golden retriever"
            />

            <img
              className="my-pets-hero-cat"
              src="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=600&q=85"
              alt="Cute cat"
            />

            <div
              className="my-pets-floating my-pets-floating-one"
              aria-hidden="true"
            >
              🐾
            </div>

            <div
              className="my-pets-floating my-pets-floating-two"
              aria-hidden="true"
            >
              💚
            </div>
          </div>
        </section>

        {/* SECTION HEADING */}
        <div className="my-pets-section-header">
          <div>
            <span className="my-pets-section-label">
              Your Pet Profiles
            </span>

            <h2>
              {showForm
                ? petToEdit
                  ? "Edit Pet Profile"
                  : "Add a New Pet"
                : "Your Furry Family 🐾"}
            </h2>

            <p>
              {showForm
                ? "Fill in your pet's details below."
                : "Manage your companions and their information in one place."}
            </p>
          </div>

          {!showForm && (
            <button
              type="button"
              className="my-pets-add-button"
              onClick={handleAddPet}
            >
              + Add Pet
            </button>
          )}
        </div>

        {(actionError || petsError) && (
          <div role="alert" style={{ margin: "20px 0", padding: "14px 18px", borderRadius: 12, background: "#fff1ee", color: "#a6322b", fontWeight: 700 }}>
            {actionError || petsError}
            {petsError && typeof onRefreshPets === "function" && (
              <button type="button" onClick={() => onRefreshPets().catch(() => {})} style={{ marginLeft: 12, cursor: "pointer" }}>Retry</button>
            )}
          </div>
        )}
        {successMessage && (
          <div role="status" style={{ margin: "20px 0", padding: "14px 18px", borderRadius: 12, background: "#e8f6ed", color: "#236d52", fontWeight: 700 }}>
            {successMessage}
          </div>
        )}
        {petsLoading && <p role="status">Loading your saved pets...</p>}
        {saving && <p role="status">Saving your pet profile to MySQL...</p>}
        {deletingId !== null && <p role="status">Deleting pet profile...</p>}

        {/* ADD / EDIT PET FORM */}
        {showForm && (
          <div className="my-pets-form-section">
            <div className="my-pets-form-intro">
              <h3>
                {petToEdit
                  ? "Update Your Pet 🐾"
                  : "Meet Your New Friend 🐶"}
              </h3>

              <p>
                {petToEdit
                  ? "Update the information for your pet profile."
                  : "Enter your pet's information to create a new profile."}
              </p>
            </div>

            <PetProfileForm
              petToEdit={petToEdit}
              onSave={handleSavePet}
              onCancel={handleCancelForm}
            />
          </div>
        )}

        {/* EMPTY STATE */}
        {!showForm && !petsLoading && !petsError && pets.length === 0 && (
          <div className="my-pets-empty">
            <div className="my-pets-empty-visual">
              <img
                className="my-pets-empty-image"
                src="https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=500&q=85"
                alt="Adorable dog waiting to meet you"
                loading="lazy"
              />

              <div
                className="my-pets-empty-paw"
                aria-hidden="true"
              >
                🐾
              </div>
            </div>

            <h2>No Pet Profiles Yet</h2>

            <p>
              Add your first pet profile to maintain information
              for future diagnostic assessments and case tracking.
            </p>

            <button
              type="button"
              className="my-pets-add-button"
              onClick={handleAddPet}
            >
              + Add Your First Pet
            </button>
          </div>
        )}

        {/* EXISTING PET PROFILES */}
        {!showForm && pets.length > 0 && (
          <div className="my-pets-profile-grid">
            {pets.map((pet) => (
              <PetProfileCard
                key={pet.id}
                pet={pet}
                onEdit={handleEditPet}
                onDelete={handleDeletePet}
              />
            ))}
          </div>
        )}

        {/* FOOTER */}
        <div className="my-pets-footer">
          <span>Made with</span>
          <span className="my-pets-footer-heart">💚</span>
          <span>for every little paw</span>
        </div>
      </div>
    </div>
  );
};

export default MyPets;
