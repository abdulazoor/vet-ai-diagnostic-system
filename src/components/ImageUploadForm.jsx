
import React, { useEffect, useRef, useState } from "react";

const ImageUploadForm = ({ pet, onSubmit, onCancel }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const inputRef = useRef(null);
  const previewRef = useRef("");

  const maxSize = 10 * 1024 * 1024;

  // ==========================================
  // PET ILLUSTRATION
  // ==========================================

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

  const petEmoji = getPetEmoji(pet.species);

  // ==========================================
  // PREVIEW URL MANAGEMENT
  // ==========================================

  const clearPreview = () => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = "";
    }

    setPreviewUrl("");
  };

  useEffect(() => {
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
      }
    };
  }, []);

  // ==========================================
  // FILE VALIDATION
  // ==========================================

  const processFile = (file) => {
    setError("");

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > maxSize) {
      setError("Image size must be 10 MB or smaller.");
      return;
    }

    clearPreview();

    const newPreviewUrl = URL.createObjectURL(file);

    previewRef.current = newPreviewUrl;
    setSelectedFile(file);
    setPreviewUrl(newPreviewUrl);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    processFile(file);
  };

  // ==========================================
  // DRAG AND DROP
  // ==========================================

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    processFile(file);
  };

  // ==========================================
  // ORIGINAL SUBMISSION FUNCTIONALITY
  // ==========================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!selectedFile) {
      setError("Please select an image before submitting.");
      return;
    }

    onSubmit({
      petId: pet.id,
      file: selectedFile,
    });
  };

  const handleRemoveImage = () => {
    clearPreview();
    setSelectedFile(null);
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="iuf-card">
      <style>{`
        /* ==========================================
           PREMIUM IMAGE UPLOAD FORM
           Fully scoped CSS
        ========================================== */

        .iuf-card {
          --iuf-green: #27876b;
          --iuf-ink: #233e34;
          --iuf-muted: #7c8e82;

          position: relative;
          width: 100%;
          max-width: 1020px;
          min-width: 0;
          margin: 0 auto;
          overflow: hidden;
          border: 1px solid #deebe1;
          border-radius: 30px;
          background: #fff;
          color: var(--iuf-ink);
          font-family:
            "Nunito", "DM Sans", system-ui, sans-serif;
          box-shadow:
            0 22px 65px rgba(39,83,55,.08),
            0 5px 16px rgba(39,83,55,.03);
          animation: iufEnter .7s ease both;
        }

        .iuf-card *,
        .iuf-card *::before,
        .iuf-card *::after {
          box-sizing: border-box;
        }

        .iuf-card button,
        .iuf-card input {
          font: inherit;
        }

        .iuf-card button:focus-visible,
        .iuf-card input:focus-visible,
        .iuf-card .iuf-dropzone:focus-visible {
          outline: 3px solid #74c6a1;
          outline-offset: 4px;
        }

        /* ==========================================
           HEADER
        ========================================== */

        .iuf-header {
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          min-height: 210px;
          overflow: hidden;
          padding: 38px 45px;
          background: linear-gradient(
            115deg,
            #e0f3e6 0%,
            #f0f9ed 55%,
            #d7eddf 100%
          );
          border-bottom: 1px solid #dbeade;
        }

        .iuf-header::before {
          content: "";
          position: absolute;
          z-index: -1;
          right: -80px;
          bottom: -160px;
          width: 360px;
          height: 360px;
          border: 2px dashed rgba(255,255,255,.9);
          border-radius: 50%;
          animation: iufRotate 45s linear infinite;
        }

        .iuf-header-copy {
          position: relative;
          z-index: 2;
          min-width: 0;
          max-width: 590px;
        }

        .iuf-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 14px;
          padding: 9px 14px;
          border: 1px solid #c9e6d0;
          border-radius: 100px;
          background: rgba(255,255,255,.85);
          color: #27876b;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.1px;
          text-transform: uppercase;
        }

        .iuf-header h2 {
          margin: 0 0 12px;
          font-size: clamp(29px, 3.5vw, 43px);
          font-weight: 900;
          letter-spacing: -1.4px;
          line-height: 1.15;
        }

        .iuf-header-description {
          max-width: 500px;
          margin: 0;
          color: #6e8275;
          font-size: 14px;
          line-height: 1.8;
        }

        .iuf-header-description strong {
          color: #27876b;
          font-weight: 900;
        }

        /* ==========================================
           ANIMATED HEADER PET
        ========================================== */

        .iuf-header-art {
          position: relative;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 170px;
          height: 150px;
        }

        .iuf-header-pet {
          display: grid;
          place-items: center;
          width: 135px;
          height: 135px;
          border: 5px solid rgba(255,255,255,.92);
          border-radius: 50%;
          background: rgba(255,255,255,.55);
          font-size: 73px;
          box-shadow: 0 15px 35px rgba(38,83,58,.1);
          animation: iufFloat 4s ease-in-out infinite;
        }

        .iuf-float-icon {
          position: absolute;
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          border-radius: 14px;
          background: #fff;
          font-size: 22px;
          box-shadow: 0 8px 22px rgba(38,83,58,.1);
          animation: iufFloat 4s ease-in-out infinite;
        }

        .iuf-float-one {
          top: 0;
          right: 0;
          animation-delay: -1.5s;
        }

        .iuf-float-two {
          bottom: 0;
          left: 0;
          animation-delay: -2.4s;
        }

        /* ==========================================
           CLOSE BUTTON
        ========================================== */

        .iuf-close {
          position: absolute;
          z-index: 5;
          top: 18px;
          right: 18px;
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
          padding: 0;
          border: 1px solid rgba(255,255,255,.9);
          border-radius: 12px;
          background: rgba(255,255,255,.9);
          color: #628473;
          font-size: 25px;
          line-height: 1;
          cursor: pointer;
          transition:
            transform .25s ease,
            background .25s ease;
        }

        .iuf-close:hover {
          transform: rotate(90deg);
          background: #fff;
        }

        /* ==========================================
           MAIN BODY
        ========================================== */

        .iuf-body {
          padding: 36px 44px 40px;
        }

        /* ==========================================
           SELECTED PET SUMMARY
        ========================================== */

        .iuf-pet-summary {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 30px;
          padding: 16px 19px;
          border: 1px solid #e1ece3;
          border-radius: 19px;
          background: #f8fcf8;
        }

        .iuf-pet-avatar {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 66px;
          height: 66px;
          border: 3px solid #fff;
          border-radius: 20px;
          background: #e5f4e9;
          font-size: 36px;
          box-shadow: 0 6px 18px rgba(38,83,58,.07);
        }

        .iuf-pet-info {
          min-width: 0;
        }

        .iuf-pet-info span {
          display: block;
          margin-bottom: 5px;
          color: #2b9879;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .iuf-pet-info strong {
          display: block;
          margin-bottom: 3px;
          color: #2a4939;
          font-size: 19px;
          font-weight: 900;
          overflow-wrap: anywhere;
        }

        .iuf-pet-info small {
          color: #8a9c90;
          font-size: 12px;
          font-weight: 700;
        }

        .iuf-pet-summary-badge {
          margin-left: auto;
          padding: 9px 13px;
          border-radius: 100px;
          background: #e3f4e9;
          color: #27876b;
          font-size: 11px;
          font-weight: 900;
          white-space: nowrap;
        }

        /* ==========================================
           SECTION HEADING
        ========================================== */

        .iuf-section-heading {
          margin-bottom: 18px;
        }

        .iuf-section-heading h3 {
          margin: 0 0 6px;
          color: #294838;
          font-size: 21px;
          font-weight: 900;
        }

        .iuf-section-heading p {
          margin: 0;
          color: #849589;
          font-size: 12px;
          line-height: 1.7;
        }

        /* ==========================================
           DROPZONE
        ========================================== */

        .iuf-dropzone {
          position: relative;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 340px;
          width: 100%;
          overflow: hidden;
          padding: 35px 24px;
          border: 2px dashed #b7dcc5;
          border-radius: 24px;
          background: linear-gradient(
            135deg,
            #f3fbf5,
            #fdfdf8
          );
          text-align: center;
          cursor: pointer;
          transition:
            border-color .3s ease,
            background .3s ease,
            transform .3s ease,
            box-shadow .3s ease;
        }

        .iuf-dropzone::before {
          content: "";
          position: absolute;
          z-index: -1;
          top: -100px;
          right: -100px;
          width: 230px;
          height: 230px;
          border-radius: 50%;
          background: rgba(210,240,218,.35);
        }

        .iuf-dropzone::after {
          content: "";
          position: absolute;
          z-index: -1;
          bottom: -110px;
          left: -80px;
          width: 240px;
          height: 240px;
          border-radius: 50%;
          background: rgba(255,231,211,.35);
        }

        .iuf-dropzone:hover,
        .iuf-dropzone-active {
          border-color: #48a984;
          background: #edf9f0;
          box-shadow: 0 0 0 5px rgba(72,169,132,.07);
        }

        .iuf-dropzone-active {
          transform: scale(1.01);
        }

        .iuf-upload-art {
          position: relative;
          display: grid;
          place-items: center;
          width: 115px;
          height: 115px;
          margin-bottom: 21px;
          border: 5px solid #fff;
          border-radius: 32px;
          background: linear-gradient(
            145deg,
            #dff3e5,
            #eef9ee
          );
          box-shadow: 0 13px 32px rgba(38,83,58,.1);
          font-size: 55px;
          animation: iufFloat 4s ease-in-out infinite;
        }

        .iuf-art-small {
          position: absolute;
          top: -10px;
          right: -12px;
          display: grid;
          place-items: center;
          width: 37px;
          height: 37px;
          border: 3px solid #fff;
          border-radius: 13px;
          background: #ffe8d7;
          font-size: 18px;
        }

        .iuf-dropzone h3 {
          margin: 0 0 10px;
          color: #294838;
          font-size: 25px;
          font-weight: 900;
        }

        .iuf-dropzone p {
          max-width: 400px;
          margin: 0 0 21px;
          color: #829587;
          font-size: 13px;
          line-height: 1.7;
        }

        .iuf-choose-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 47px;
          margin-bottom: 17px;
          padding: 12px 23px;
          border-radius: 13px;
          background: linear-gradient(
            135deg,
            #329a7b,
            #237b61
          );
          color: #fff;
          font-size: 13px;
          font-weight: 900;
          box-shadow: 0 8px 20px rgba(39,135,107,.18);
          transition: transform .25s ease;
        }

        .iuf-dropzone:hover .iuf-choose-button {
          transform: translateY(-3px);
        }

        .iuf-file-hint {
          color: #98a99d;
          font-size: 11px;
          font-weight: 700;
        }

        .iuf-hidden-input {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          opacity: 0;
          overflow: hidden;
          clip-path: inset(50%);
        }

        /* ==========================================
           IMAGE PREVIEW
        ========================================== */

        .iuf-preview {
          overflow: hidden;
          border: 1px solid #dce9df;
          border-radius: 23px;
          background: #f9fcf9;
          animation: iufEnter .5s ease both;
        }

        .iuf-preview-image-area {
          position: relative;
          display: grid;
          place-items: center;
          min-height: 240px;
          max-height: 440px;
          overflow: hidden;
          background:
            linear-gradient(
              45deg,
              #edf4ed 25%,
              transparent 25%
            ),
            linear-gradient(
              -45deg,
              #edf4ed 25%,
              transparent 25%
            ),
            #f7faf7;
          background-size: 28px 28px;
        }

        .iuf-preview-image {
          display: block;
          width: 100%;
          max-height: 440px;
          object-fit: contain;
        }

        .iuf-preview-badge {
          position: absolute;
          top: 16px;
          left: 16px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 13px;
          border: 1px solid #d4ebda;
          border-radius: 100px;
          background: rgba(255,255,255,.95);
          color: #27876b;
          font-size: 11px;
          font-weight: 900;
          box-shadow: 0 6px 18px rgba(38,83,58,.08);
        }

        .iuf-file-details {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 19px 22px;
          border-top: 1px solid #e1ece3;
          background: #fff;
        }

        .iuf-file-left {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .iuf-file-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          border-radius: 15px;
          background: #e7f6eb;
          font-size: 24px;
        }

        .iuf-file-copy {
          min-width: 0;
        }

        .iuf-file-copy span {
          display: block;
          margin-bottom: 5px;
          color: #8a9c90;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: .8px;
          text-transform: uppercase;
        }

        .iuf-file-copy strong {
          display: block;
          max-width: 420px;
          color: #294838;
          font-size: 13px;
          font-weight: 900;
          overflow-wrap: anywhere;
        }

        .iuf-file-copy small {
          display: block;
          margin-top: 4px;
          color: #91a195;
          font-size: 11px;
        }

        .iuf-remove {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          flex-shrink: 0;
          min-height: 42px;
          padding: 10px 15px;
          border: 1px solid #f2d7d3;
          border-radius: 12px;
          background: #fff4f2;
          color: #c46659;
          font-size: 12px;
          font-weight: 900;
          cursor: pointer;
          transition:
            transform .25s ease,
            background .25s ease;
        }

        .iuf-remove:hover {
          transform: translateY(-2px);
          background: #ffe9e5;
        }

        /* ==========================================
           ERROR
        ========================================== */

        .iuf-error {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 20px;
          padding: 15px 17px;
          border: 1px solid #f2d5d0;
          border-radius: 14px;
          background: #fff1ee;
          color: #bc5149;
          font-size: 13px;
          font-weight: 800;
          line-height: 1.5;
          animation: iufShake .35s ease;
        }

        /* ==========================================
           ACTIONS
        ========================================== */

        .iuf-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 13px;
          margin-top: 28px;
          padding-top: 23px;
          border-top: 1px solid #edf1ec;
        }

        .iuf-button {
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

        .iuf-button:hover:not(:disabled) {
          transform: translateY(-3px);
        }

        .iuf-cancel {
          border: 1px solid #dce8df;
          background: #f8faf7;
          color: #667f6e;
        }

        .iuf-cancel:hover {
          background: #edf5ef;
        }

        .iuf-submit {
          border: 1px solid #27876b;
          background: linear-gradient(
            135deg,
            #329a7b,
            #237b61
          );
          color: #fff;
          box-shadow: 0 8px 20px rgba(39,135,107,.18);
        }

        .iuf-submit:hover:not(:disabled) {
          box-shadow: 0 13px 27px rgba(39,135,107,.27);
        }

        .iuf-submit:disabled {
          border-color: #d9e5db;
          background: #e4ebe5;
          color: #a0b0a3;
          box-shadow: none;
          cursor: not-allowed;
        }

        /* ==========================================
           ANIMATIONS
        ========================================== */

        @keyframes iufEnter {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes iufFloat {
          0%,100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes iufRotate {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes iufShake {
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

        /* ==========================================
           TABLET
        ========================================== */

        @media (max-width: 800px) {
          .iuf-header {
            padding: 32px 30px;
          }

          .iuf-body {
            padding: 30px;
          }

          .iuf-header-art {
            width: 130px;
          }

          .iuf-header-pet {
            width: 110px;
            height: 110px;
            font-size: 60px;
          }
        }

        /* ==========================================
           MOBILE
        ========================================== */

        @media (max-width: 600px) {
          .iuf-card {
            border-radius: 23px;
          }

          .iuf-header {
            min-height: auto;
            padding: 32px 22px 28px;
          }

          .iuf-header h2 {
            font-size: 29px;
          }

          .iuf-header-description {
            font-size: 12px;
          }

          .iuf-header-art {
            display: none;
          }

          .iuf-body {
            padding: 23px 18px 28px;
          }

          .iuf-pet-summary {
            padding: 13px;
            gap: 11px;
          }

          .iuf-pet-avatar {
            width: 53px;
            height: 53px;
            font-size: 29px;
            border-radius: 16px;
          }

          .iuf-pet-info strong {
            font-size: 16px;
          }

          .iuf-pet-summary-badge {
            display: none;
          }

          .iuf-dropzone {
            min-height: 300px;
            padding: 25px 16px;
          }

          .iuf-dropzone h3 {
            font-size: 22px;
          }

          .iuf-file-details {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
            padding: 16px;
          }

          .iuf-remove {
            width: 100%;
          }

          .iuf-actions {
            flex-direction: column-reverse;
            align-items: stretch;
          }

          .iuf-button {
            width: 100%;
          }

          .iuf-close {
            top: 12px;
            right: 12px;
            width: 34px;
            height: 34px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .iuf-card,
          .iuf-card *,
          .iuf-card *::before,
          .iuf-card *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* ========================================
          HEADER
      ======================================== */}

      <div className="iuf-header">
        <div className="iuf-header-copy">
          <span className="iuf-eyebrow">
            🩺 Image Analysis
          </span>

          <h2>Upload Pet Image</h2>

          <p className="iuf-header-description">
            Upload an image of{" "}
            <strong>{pet.name}</strong> for processing
            by the AI image analysis module.
          </p>
        </div>

        <div className="iuf-header-art" aria-hidden="true">
          <div className="iuf-header-pet">
            {petEmoji}
          </div>

          <div className="iuf-float-icon iuf-float-one">
            💚
          </div>

          <div className="iuf-float-icon iuf-float-two">
            📷
          </div>
        </div>

        <button
          type="button"
          className="iuf-close"
          onClick={onCancel}
          aria-label="Close image upload"
        >
          ×
        </button>
      </div>

      <div className="iuf-body">
        {/* ====================================
            SELECTED PET
        ==================================== */}

        <div className="iuf-pet-summary">
          <div className="iuf-pet-avatar" aria-hidden="true">
            {petEmoji}
          </div>

          <div className="iuf-pet-info">
            <span>Selected Pet</span>

            <strong>{pet.name}</strong>

            <small>
              {pet.species} • {pet.breed}
            </small>
          </div>

          <span className="iuf-pet-summary-badge">
            🐾 Ready to Upload
          </span>
        </div>

        {/* ====================================
            UPLOAD FORM
        ==================================== */}

        <form onSubmit={handleSubmit}>
          <div className="iuf-section-heading">
            <h3>Pet Image 📸</h3>

            <p>
              Select a clear photo from your device.
              Maximum file size: 10 MB.
            </p>
          </div>

          {/* FILE INPUT — ALWAYS MOUNTED */}
          <input
            ref={inputRef}
            id="petImage"
            className="iuf-hidden-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            tabIndex={-1}
          />

          {/* ====================================
              UPLOAD DROPZONE
          ==================================== */}

          {!previewUrl && (
            <div
              className={`iuf-dropzone ${
                isDragging ? "iuf-dropzone-active" : ""
              }`}
              role="button"
              tabIndex={0}
              aria-label="Choose or drop a pet image"
              onClick={() => inputRef.current?.click()}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();
                  inputRef.current?.click();
                }
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="iuf-upload-art" aria-hidden="true">
                📷
                <div className="iuf-art-small">
                  🐾
                </div>
              </div>

              <h3>
                {isDragging
                  ? "Drop your image here!"
                  : "Select Pet Image"}
              </h3>

              <p>
                Drag and drop an image here, or browse
                your device to choose a photo.
              </p>

              <span className="iuf-choose-button">
                📁 Choose Image
              </span>

              <small className="iuf-file-hint">
                Image files only • Maximum 10 MB
              </small>
            </div>
          )}

          {/* ====================================
              IMAGE PREVIEW
          ==================================== */}

          {previewUrl && (
            <div className="iuf-preview">
              <div className="iuf-preview-image-area">
                <img
                  src={previewUrl}
                  alt={`Selected image of ${pet.name}`}
                  className="iuf-preview-image"
                />

                <span className="iuf-preview-badge">
                  ✓ Image Selected
                </span>
              </div>

              <div className="iuf-file-details">
                <div className="iuf-file-left">
                  <div
                    className="iuf-file-icon"
                    aria-hidden="true"
                  >
                    🖼️
                  </div>

                  <div className="iuf-file-copy">
                    <span>Selected Image</span>

                    <strong>
                      {selectedFile?.name}
                    </strong>

                    <small>
                      {selectedFile
                        ? `${(
                            selectedFile.size /
                            1024 /
                            1024
                          ).toFixed(2)} MB`
                        : ""}
                    </small>
                  </div>
                </div>

                <button
                  type="button"
                  className="iuf-remove"
                  onClick={handleRemoveImage}
                >
                  🗑️ Remove
                </button>
              </div>
            </div>
          )}

          {/* ERROR */}
          {error && (
            <div className="iuf-error" role="alert">
              <span aria-hidden="true">⚠️</span>
              {error}
            </div>
          )}

          {/* ACTION BUTTONS */}
          <div className="iuf-actions">
            <button
              type="button"
              className="iuf-button iuf-cancel"
              onClick={onCancel}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="iuf-button iuf-submit"
              disabled={!selectedFile}
            >
              <span aria-hidden="true">✨</span>
              Submit for Analysis
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ImageUploadForm;
