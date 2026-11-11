
import React from "react";

const PetProfileCard = ({ pet, onEdit, onDelete }) => {
  // Decorative illustration based on the existing species.
  // No changes to pet data or application functionality.
  const species = String(pet.species || "").trim().toLowerCase();

  const getPetVisual = () => {
    if (species.includes("dog") || species.includes("canine")) {
      return { emoji: "🐶", label: "DOG", color: "peach" };
    }

    if (species.includes("cat") || species.includes("feline")) {
      return { emoji: "🐱", label: "CAT", color: "lavender" };
    }

    if (species.includes("rabbit") || species.includes("bunny")) {
      return { emoji: "🐰", label: "RABBIT", color: "pink" };
    }

    if (
      species.includes("bird") ||
      species.includes("parrot") ||
      species.includes("canary")
    ) {
      return { emoji: "🐦", label: "BIRD", color: "sky" };
    }

    if (species.includes("hamster")) {
      return { emoji: "🐹", label: "HAMSTER", color: "peach" };
    }

    if (species.includes("fish")) {
      return { emoji: "🐠", label: "FISH", color: "sky" };
    }

    if (species.includes("turtle") || species.includes("tortoise")) {
      return { emoji: "🐢", label: "TURTLE", color: "mint" };
    }

    if (species.includes("horse")) {
      return { emoji: "🐴", label: "HORSE", color: "peach" };
    }

    return { emoji: "🐾", label: "PET", color: "mint" };
  };

  const visual = getPetVisual();

  return (
    <article className={`ppc-card ppc-${visual.color}`}>
      <style>{`
        /* =========================================
           PREMIUM PET PROFILE CARD
           No external image or font dependencies
        ========================================= */

        .ppc-card {
          --ppc-dark: #213e34;
          --ppc-green: #25856a;
          --ppc-muted: #788b80;
          --ppc-border: #e0ece3;
          --ppc-accent: #dff3e7;
          --ppc-accent-light: #f0faf3;

          position: relative;
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          height: 100%;
          overflow: hidden;
          border: 1px solid var(--ppc-border);
          border-radius: 26px;
          background: #ffffff;
          color: var(--ppc-dark);
          font-family: "Nunito", "DM Sans", system-ui, sans-serif;
          box-shadow: 0 8px 28px rgba(30, 78, 53, .06);
          transition:
            transform .35s ease,
            box-shadow .35s ease,
            border-color .35s ease;
          animation: ppcEnter .65s ease both;
        }

        .ppc-card *,
        .ppc-card *::before,
        .ppc-card *::after {
          box-sizing: border-box;
        }

        .ppc-card.ppc-peach {
          --ppc-accent: #ffe7d1;
          --ppc-accent-light: #fff4e9;
        }

        .ppc-card.ppc-lavender {
          --ppc-accent: #eee2ff;
          --ppc-accent-light: #f8f1ff;
        }

        .ppc-card.ppc-pink {
          --ppc-accent: #ffe4ed;
          --ppc-accent-light: #fff3f7;
        }

        .ppc-card.ppc-sky {
          --ppc-accent: #ddf0ff;
          --ppc-accent-light: #f0f8ff;
        }

        .ppc-card:hover {
          transform: translateY(-7px);
          border-color: #b9dfc8;
          box-shadow: 0 24px 55px rgba(38, 83, 58, .13);
        }

        /* =========================================
           PET ILLUSTRATION HEADER
        ========================================= */

        .ppc-hero {
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 218px;
          min-height: 218px;
          overflow: hidden;
          background:
            radial-gradient(
              circle at 50% 115%,
              rgba(255,255,255,.85) 0%,
              transparent 60%
            ),
            linear-gradient(
              135deg,
              var(--ppc-accent-light),
              var(--ppc-accent)
            );
        }

        .ppc-hero::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 260px;
          height: 260px;
          border: 2px dashed rgba(255,255,255,.75);
          border-radius: 50%;
          animation: ppcRotate 35s linear infinite;
        }

        .ppc-hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          width: 190px;
          height: 190px;
          border-radius: 50%;
          background: rgba(255,255,255,.34);
        }

        .ppc-hero-label {
          position: absolute;
          z-index: 3;
          top: 16px;
          left: 16px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          max-width: calc(100% - 32px);
          padding: 9px 13px;
          border: 1px solid rgba(255,255,255,.85);
          border-radius: 100px;
          background: rgba(255,255,255,.88);
          color: #287b62;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .2px;
          box-shadow: 0 5px 16px rgba(36,80,52,.05);
        }

        .ppc-illustration {
          position: relative;
          z-index: 2;
          display: grid;
          place-items: center;
          width: 150px;
          height: 150px;
          border: 3px solid rgba(255,255,255,.9);
          border-radius: 50%;
          background: rgba(255,255,255,.55);
          box-shadow:
            0 15px 35px rgba(41,83,60,.1),
            inset 0 3px 12px rgba(255,255,255,.5);
          animation: ppcFloat 4s ease-in-out infinite;
          transition: transform .35s ease;
        }

        .ppc-illustration-emoji {
          display: block;
          font-size: 83px;
          line-height: 1;
          filter: drop-shadow(0 8px 8px rgba(45,70,50,.12));
          user-select: none;
        }

        .ppc-sparkle {
          position: absolute;
          z-index: 3;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 8px 20px rgba(38,83,58,.1);
          animation: ppcFloat 4s ease-in-out infinite;
        }

        .ppc-sparkle-one {
          top: 75px;
          left: 11%;
          width: 39px;
          height: 39px;
          font-size: 19px;
          animation-delay: -1.5s;
        }

        .ppc-sparkle-two {
          right: 10%;
          bottom: 28px;
          width: 44px;
          height: 44px;
          font-size: 21px;
          animation-delay: -2.5s;
        }

        .ppc-species-tag {
          position: absolute;
          z-index: 3;
          right: 15px;
          top: 17px;
          padding: 7px 11px;
          border-radius: 9px;
          background: rgba(255,255,255,.7);
          color: #547b69;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        /* =========================================
           CARD CONTENT
        ========================================= */

        .ppc-content {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
          padding: 23px;
        }

        .ppc-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .ppc-heading-info {
          min-width: 0;
        }

        .ppc-eyebrow {
          display: block;
          margin-bottom: 7px;
          color: #2b9979;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.4px;
          text-transform: uppercase;
        }

        .ppc-name {
          margin: 0 0 6px;
          color: #223e34;
          font-size: clamp(23px, 2vw, 29px);
          font-weight: 900;
          line-height: 1.25;
          overflow-wrap: anywhere;
        }

        .ppc-breed {
          margin: 0;
          color: #84958b;
          font-size: 13px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .ppc-small-avatar {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 47px;
          height: 47px;
          border-radius: 16px;
          background: #e6f5eb;
          font-size: 24px;
          transition: transform .3s ease;
        }

        .ppc-card:hover .ppc-small-avatar {
          transform: rotate(10deg) scale(1.08);
        }

        /* =========================================
           AGE / GENDER
        ========================================= */

        .ppc-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 17px;
        }

        .ppc-detail {
          min-width: 0;
          padding: 15px;
          border: 1px solid #e7efe8;
          border-radius: 16px;
          background: #f8fbf8;
          transition:
            transform .25s ease,
            background .25s ease;
        }

        .ppc-detail:hover {
          transform: translateY(-2px);
          background: #edf8ef;
        }

        .ppc-detail-label {
          display: block;
          margin-bottom: 8px;
          color: #82968a;
          font-size: 11px;
          font-weight: 800;
        }

        .ppc-detail-value {
          display: block;
          color: #2b4b3c;
          font-size: 16px;
          font-weight: 900;
          line-height: 1.4;
          overflow-wrap: anywhere;
        }

        /* =========================================
           MEDICAL HISTORY
        ========================================= */

        .ppc-history {
          min-width: 0;
          margin-bottom: 22px;
          padding: 16px;
          border: 1px solid #dfede3;
          border-radius: 17px;
          background: linear-gradient(
            135deg,
            #f0faf3,
            #fbfdf9
          );
        }

        .ppc-history-label {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 10px;
          color: #298569;
          font-size: 12px;
          font-weight: 900;
        }

        .ppc-history p {
          margin: 0;
          color: #708276;
          font-size: 13px;
          line-height: 1.75;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
        }

        /* =========================================
           EDIT / DELETE
        ========================================= */

        .ppc-actions {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 11px;
          margin-top: auto;
        }

        .ppc-action {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-width: 0;
          min-height: 47px;
          padding: 11px 13px;
          border-radius: 13px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 900;
          cursor: pointer;
          transition:
            transform .25s ease,
            background .25s ease,
            box-shadow .25s ease;
        }

        .ppc-action:hover {
          transform: translateY(-3px);
        }

        .ppc-action:active {
          transform: translateY(0);
        }

        .ppc-action:focus-visible {
          outline: 3px solid #27876d;
          outline-offset: 3px;
        }

        .ppc-edit {
          border: 1px solid #c8e8d3;
          background: #e8f7ed;
          color: #247e61;
        }

        .ppc-edit:hover {
          background: #d8f1e0;
          box-shadow: 0 8px 18px rgba(39,135,109,.1);
        }

        .ppc-delete {
          border: 1px solid #f2d5d1;
          background: #fff0ee;
          color: #c65a50;
        }

        .ppc-delete:hover {
          background: #ffe3df;
          box-shadow: 0 8px 18px rgba(197,91,80,.1);
        }

        /* =========================================
           ANIMATIONS
        ========================================= */

        @keyframes ppcEnter {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes ppcFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-9px);
          }
        }

        @keyframes ppcRotate {
          to {
            transform: rotate(360deg);
          }
        }

        /* =========================================
           MOBILE
        ========================================= */

        @media (max-width: 600px) {
          .ppc-card {
            border-radius: 22px;
          }

          .ppc-hero {
            height: 195px;
            min-height: 195px;
          }

          .ppc-illustration {
            width: 135px;
            height: 135px;
          }

          .ppc-illustration-emoji {
            font-size: 73px;
          }

          .ppc-content {
            padding: 19px;
          }

          .ppc-name {
            font-size: 25px;
          }

          .ppc-detail {
            padding: 13px;
          }
        }

        @media (max-width: 360px) {
          .ppc-actions {
            grid-template-columns: 1fr;
          }
        }

        /* =========================================
           ACCESSIBILITY
        ========================================= */

        @media (prefers-reduced-motion: reduce) {
          .ppc-card,
          .ppc-card *,
          .ppc-card *::before,
          .ppc-card *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* OFFLINE PET ILLUSTRATION */}
      <div className="ppc-hero">
        <div className="ppc-hero-label">
          💚 Your Little Companion
        </div>

        <span className="ppc-species-tag">
          {visual.label}
        </span>

        <div
          className="ppc-sparkle ppc-sparkle-one"
          aria-hidden="true"
        >
          ✨
        </div>

        <div
          className="ppc-illustration"
          aria-hidden="true"
        >
          <span className="ppc-illustration-emoji">
            {visual.emoji}
          </span>
        </div>

        <div
          className="ppc-sparkle ppc-sparkle-two"
          aria-hidden="true"
        >
          💚
        </div>
      </div>

      {/* PET INFORMATION */}
      <div className="ppc-content">
        <div className="ppc-heading">
          <div className="ppc-heading-info">
            <span className="ppc-eyebrow">
              Pet Profile
            </span>

            <h3 className="ppc-name">
              {pet.name}
            </h3>

            <p className="ppc-breed">
              {pet.species} • {pet.breed}
            </p>
          </div>

          <div
            className="ppc-small-avatar"
            aria-hidden="true"
          >
            {visual.emoji}
          </div>
        </div>

        {/* AGE AND GENDER */}
        <div className="ppc-details">
          <div className="ppc-detail">
            <span className="ppc-detail-label">
              🎂 Age
            </span>

            <strong className="ppc-detail-value">
              {pet.age}
            </strong>
          </div>

          <div className="ppc-detail">
            <span className="ppc-detail-label">
              💚 Gender
            </span>

            <strong className="ppc-detail-value">
              {pet.gender}
            </strong>
          </div>
        </div>

        {/* MEDICAL HISTORY */}
        <div className="ppc-history">
          <span className="ppc-history-label">
            🩺 Medical History
          </span>

          <p>
            {pet.medicalHistory
              ? pet.medicalHistory
              : "No medical history recorded."}
          </p>
        </div>

        {/* ORIGINAL EDIT / DELETE FUNCTIONALITY */}
        <div className="ppc-actions">
          <button
            type="button"
            className="ppc-action ppc-edit"
            onClick={() => onEdit(pet)}
          >
            ✏️ Edit
          </button>

          <button
            type="button"
            className="ppc-action ppc-delete"
            onClick={() => onDelete(pet.id)}
          >
            🗑️ Delete
          </button>
        </div>
      </div>
    </article>
  );
};

export default PetProfileCard;
