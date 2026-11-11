
import React, { useState } from "react";

const PetImageCard = ({ imageRecord }) => {
  const [imageFailed, setImageFailed] = useState(false);

  // Visual status styling only.
  // The actual status value is never changed.
  const status = String(imageRecord.status || "")
    .trim()
    .toLowerCase();

  const getStatusTheme = () => {
    if (
      status.includes("completed") ||
      status.includes("complete") ||
      status.includes("success") ||
      status.includes("analysed") ||
      status.includes("analyzed")
    ) {
      return "success";
    }

    if (
      status.includes("failed") ||
      status.includes("error")
    ) {
      return "error";
    }

    if (
      status.includes("waiting") ||
      status.includes("pending") ||
      status.includes("processing") ||
      status.includes("progress")
    ) {
      return "pending";
    }

    return "neutral";
  };

  const statusTheme = getStatusTheme();

  return (
    <article className="pic-card">
      <style>{`
        /* ==========================================
           PREMIUM PET IMAGE CARD
           Scoped styles / No external dependencies
        ========================================== */

        .pic-card {
          --pic-green: #27876b;
          --pic-ink: #233e34;
          --pic-muted: #7b8e82;

          position: relative;
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          height: 100%;
          overflow: hidden;
          border: 1px solid #e1ece4;
          border-radius: 25px;
          background: #fff;
          color: var(--pic-ink);
          font-family:
            "Nunito", "DM Sans", system-ui, sans-serif;
          box-shadow:
            0 8px 28px rgba(38, 83, 58, .06),
            0 2px 6px rgba(38, 83, 58, .025);
          transition:
            transform .35s ease,
            box-shadow .35s ease,
            border-color .35s ease;
          animation: picEnter .65s ease both;
        }

        .pic-card *,
        .pic-card *::before,
        .pic-card *::after {
          box-sizing: border-box;
        }

        .pic-card:hover {
          transform: translateY(-7px);
          border-color: #b7ddc5;
          box-shadow:
            0 24px 55px rgba(38, 83, 58, .13),
            0 5px 14px rgba(38, 83, 58, .05);
        }

        /* ==========================================
           UPLOADED IMAGE
        ========================================== */

        .pic-photo-area {
          position: relative;
          isolation: isolate;
          width: 100%;
          aspect-ratio: 16 / 11;
          min-height: 180px;
          overflow: hidden;
          background: linear-gradient(
            135deg,
            #e1f3e7,
            #f4f9ef
          );
        }

        .pic-photo-area::after {
          content: "";
          position: absolute;
          z-index: 1;
          inset: 45% 0 0;
          background: linear-gradient(
            to bottom,
            transparent,
            rgba(19, 57, 39, .22)
          );
          pointer-events: none;
        }

        .pic-photo {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          transition:
            transform .65s cubic-bezier(.2,.7,.2,1),
            filter .4s ease;
        }

        .pic-card:hover .pic-photo {
          transform: scale(1.065);
          filter: saturate(1.08);
        }

        /* ==========================================
           IMAGE FALLBACK
        ========================================== */

        .pic-fallback {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          width: 100%;
          height: 100%;
          min-height: 200px;
          padding: 24px;
          background:
            radial-gradient(
              circle at center,
              rgba(255,255,255,.7),
              transparent 65%
            ),
            linear-gradient(
              135deg,
              #e1f3e7,
              #f4f9ef
            );
          text-align: center;
        }

        .pic-fallback-icon {
          display: grid;
          place-items: center;
          width: 105px;
          height: 105px;
          border: 3px solid rgba(255,255,255,.9);
          border-radius: 50%;
          background: rgba(255,255,255,.55);
          font-size: 56px;
          box-shadow: 0 12px 30px rgba(38,83,58,.08);
          animation: picFloat 4s ease-in-out infinite;
        }

        .pic-fallback-text {
          color: #5c8c73;
          font-size: 12px;
          font-weight: 800;
        }

        /* ==========================================
           FLOATING PHOTO BADGES
        ========================================== */

        .pic-photo-badge {
          position: absolute;
          z-index: 3;
          top: 15px;
          left: 15px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          max-width: calc(100% - 30px);
          padding: 9px 13px;
          border: 1px solid rgba(255,255,255,.8);
          border-radius: 100px;
          background: rgba(255,255,255,.92);
          color: #287d63;
          font-size: 11px;
          font-weight: 900;
          box-shadow: 0 6px 18px rgba(25,65,43,.08);
          backdrop-filter: blur(10px);
        }

        .pic-floating-paw {
          position: absolute;
          z-index: 3;
          right: 16px;
          bottom: 16px;
          display: grid;
          place-items: center;
          width: 44px;
          height: 44px;
          border: 1px solid rgba(255,255,255,.75);
          border-radius: 15px;
          background: rgba(255,255,255,.93);
          font-size: 22px;
          box-shadow: 0 7px 20px rgba(25,65,43,.1);
          transition: transform .35s ease;
        }

        .pic-card:hover .pic-floating-paw {
          transform: rotate(-12deg) scale(1.1);
        }

        /* ==========================================
           CONTENT
        ========================================== */

        .pic-content {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
          padding: 22px;
        }

        .pic-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .pic-heading-copy {
          min-width: 0;
        }

        .pic-eyebrow {
          display: block;
          margin-bottom: 7px;
          color: #2b9879;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.3px;
          text-transform: uppercase;
        }

        .pic-pet-name {
          display: block;
          margin: 0;
          color: #233e34;
          font-size: clamp(22px, 2vw, 27px);
          font-weight: 900;
          line-height: 1.25;
          overflow-wrap: anywhere;
        }

        .pic-heading-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 47px;
          height: 47px;
          border-radius: 16px;
          background: #e7f5eb;
          font-size: 23px;
          transition: transform .3s ease;
        }

        .pic-card:hover .pic-heading-icon {
          transform: rotate(9deg);
        }

        /* ==========================================
           DETAILS
        ========================================== */

        .pic-details {
          overflow: hidden;
          border: 1px solid #e7efe8;
          border-radius: 17px;
          background: #f9fcf9;
        }

        .pic-detail-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-width: 0;
          padding: 15px;
        }

        .pic-detail-row + .pic-detail-row {
          border-top: 1px solid #e7efe8;
        }

        .pic-detail-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
          color: #819388;
          font-size: 12px;
          font-weight: 700;
        }

        .pic-detail-value {
          min-width: 0;
          color: #344f40;
          font-size: 12px;
          font-weight: 900;
          line-height: 1.5;
          overflow-wrap: anywhere;
          text-align: right;
        }

        /* ==========================================
           STATUS BADGE
        ========================================== */

        .pic-status {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          max-width: 100%;
          padding: 8px 11px;
          border-radius: 100px;
          font-size: 11px;
          font-weight: 900;
          line-height: 1.4;
          overflow-wrap: anywhere;
          text-align: center;
        }

        .pic-status-dot {
          width: 7px;
          height: 7px;
          flex-shrink: 0;
          border-radius: 50%;
          background: currentColor;
        }

        .pic-status-success {
          background: #e3f6e9;
          color: #23845b;
        }

        .pic-status-pending {
          background: #fff3dc;
          color: #a7771e;
        }

        .pic-status-error {
          background: #fff0ed;
          color: #c45a4e;
        }

        .pic-status-neutral {
          background: #eef2f6;
          color: #637387;
        }

        .pic-status-pending .pic-status-dot {
          animation: picPulse 2s ease-in-out infinite;
        }

        /* ==========================================
           FOOTER
        ========================================== */

        .pic-bottom {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: auto;
          padding-top: 20px;
          color: #95a298;
          font-size: 11px;
          font-weight: 700;
          text-align: center;
        }

        /* ==========================================
           ANIMATIONS
        ========================================== */

        @keyframes picEnter {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes picFloat {
          0%,100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-9px);
          }
        }

        @keyframes picPulse {
          0%,100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: .4;
            transform: scale(.7);
          }
        }

        /* ==========================================
           TABLET / MOBILE
        ========================================== */

        @media (max-width: 600px) {
          .pic-card {
            border-radius: 21px;
          }

          .pic-photo-area {
            aspect-ratio: 16 / 10;
          }

          .pic-content {
            padding: 18px;
          }

          .pic-pet-name {
            font-size: 24px;
          }

          .pic-detail-row {
            padding: 13px;
          }

          .pic-detail-label,
          .pic-detail-value {
            font-size: 11px;
          }
        }

        @media (max-width: 350px) {
          .pic-detail-row {
            align-items: flex-start;
            flex-direction: column;
            gap: 7px;
          }

          .pic-detail-value {
            text-align: left;
          }
        }

        /* ==========================================
           ACCESSIBILITY
        ========================================== */

        @media (prefers-reduced-motion: reduce) {
          .pic-card,
          .pic-card *,
          .pic-card *::before,
          .pic-card *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* =========================================
          ACTUAL UPLOADED PET IMAGE
      ========================================= */}

      <div className="pic-photo-area">
        {!imageFailed && imageRecord.previewUrl ? (
          <img
            key={imageRecord.previewUrl}
            className="pic-photo"
            src={imageRecord.previewUrl}
            alt={`Uploaded image for ${imageRecord.petName}`}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="pic-fallback">
            <div
              className="pic-fallback-icon"
              aria-hidden="true"
            >
              🐾
            </div>

            <span className="pic-fallback-text">
              Pet image preview unavailable
            </span>
          </div>
        )}

        <div className="pic-photo-badge">
          📷 Uploaded Photo
        </div>

        <div
          className="pic-floating-paw"
          aria-hidden="true"
        >
          🐾
        </div>
      </div>

      {/* =========================================
          PET IMAGE INFORMATION
      ========================================= */}

      <div className="pic-content">
        <div className="pic-heading">
          <div className="pic-heading-copy">
            <span className="pic-eyebrow">
              Pet Image Record
            </span>

            <strong className="pic-pet-name">
              {imageRecord.petName}
            </strong>
          </div>

          <div
            className="pic-heading-icon"
            aria-hidden="true"
          >
            📸
          </div>
        </div>

        <div className="pic-details">
          <div className="pic-detail-row">
            <span className="pic-detail-label">
              🐾 Pet
            </span>

            <strong className="pic-detail-value">
              {imageRecord.petName}
            </strong>
          </div>

          <div className="pic-detail-row">
            <span className="pic-detail-label">
              📅 Uploaded
            </span>

            <strong className="pic-detail-value">
              {imageRecord.uploadedAt}
            </strong>
          </div>

          <div className="pic-detail-row">
            <span className="pic-detail-label">
              ✨ Status
            </span>

            <strong
              className={`pic-status pic-status-${statusTheme}`}
            >
              <span
                className="pic-status-dot"
                aria-hidden="true"
              />
              {imageRecord.status}
            </strong>
          </div>
        </div>

        <div className="pic-bottom">
          <span>💚</span>
          <span>Every little paw matters</span>
        </div>
      </div>
    </article>
  );
};

export default PetImageCard;
