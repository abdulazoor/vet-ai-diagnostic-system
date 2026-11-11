
import React, { useCallback, useEffect, useRef, useState } from "react";
import ImageUploadForm from "../components/ImageUploadForm";
import PetImageCard from "../components/PetImageCard";

// These endpoints will be created in Django in the next backend step.
const API_URL = "http://127.0.0.1:8000/api/image-analyses/";

const getAccessToken = () => sessionStorage.getItem("access_token");

const readApiError = async (response) => {
  try {
    const body = await response.json();
    if (typeof body.detail === "string") return body.detail;
    if (typeof body.error === "string") return body.error;
    return Object.entries(body)
      .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`)
      .join("; ") || `Request failed (${response.status}).`;
  } catch {
    return `Request failed (${response.status}).`;
  }
};

const ImageAnalysis = ({ pets = [], onBack }) => {
  const [selectedPet, setSelectedPet] = useState(null);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const objectUrls = useRef(new Set());

  // Keep browser blob URLs only for display; the original image is saved by Django.
  const clearPreviews = useCallback(() => {
    for (const url of objectUrls.current) URL.revokeObjectURL(url);
    objectUrls.current.clear();
  }, []);

  const loadImages = useCallback(async (signal) => {
    const token = getAccessToken();
    if (!token) throw new Error("Please log in again to view pet images.");

    let nextUrl = API_URL;
    const records = [];
    // Support Django REST Framework paginated and non-paginated responses.
    while (nextUrl) {
      const response = await fetch(nextUrl, {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const body = await response.json();
      records.push(...(Array.isArray(body) ? body : body.results || []));
      nextUrl = Array.isArray(body) ? null : body.next;
    }

    const mapped = await Promise.all(records.map(async (record) => {
      // Images are served by an authenticated endpoint, NOT a public /media/ URL.
      const response = await fetch(`${API_URL}${record.id}/image/`, {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const previewUrl = URL.createObjectURL(await response.blob());
      objectUrls.current.add(previewUrl);
      return {
        id: record.id,
        petId: record.pet,
        petName: record.pet_name || "Pet",
        fileName: record.file_name || "Pet image",
        previewUrl,
        uploadedAt: new Date(record.created_at).toLocaleString(),
        status: record.status || "Waiting for AI analysis",
      };
    }));
    return mapped;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const initialize = async () => {
      setIsLoading(true);
      setError("");
      try {
        const records = await loadImages(controller.signal);
        if (active) {
          setUploadedImages(records);
        }
      } catch (err) {
        if (active && err.name !== "AbortError") setError(err.message);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    initialize();
    return () => {
      active = false;
      controller.abort();
      clearPreviews();
    };
  }, [loadImages, clearPreviews]);

  const handleSelectPet = (pet) => {
    setError("");
    setSelectedPet(pet);
    setShowUploadForm(true);
  };

  const handleSubmitImage = async ({ petId, file }) => {
    if (isUploading) return;
    const pet = pets.find((item) => String(item.id) === String(petId));
    if (!pet || !file) {
      setError("Please select a registered pet and an image.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Please choose a valid image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      return;
    }

    const token = getAccessToken();
    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    setIsUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("pet", String(pet.id));
      form.append("image", file);
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (!response.ok) throw new Error(await readApiError(response));

      // Re-fetch the authoritative database records, including protected previews.
      clearPreviews();
      const records = await loadImages();
      setUploadedImages(records);
      setSelectedPet(null);
      setShowUploadForm(false);
    } catch (err) {
      setError(err.message || "Could not upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancelUpload = () => {
    if (isUploading) return;
    setSelectedPet(null);
    setShowUploadForm(false);
    setError("");
  };

  // VISUAL ONLY — SELECT A PET ILLUSTRATION

  const getPetVisual = (speciesValue) => {
    const species = String(speciesValue || "")
      .trim()
      .toLowerCase();

    if (species.includes("dog") || species.includes("canine")) {
      return { emoji: "🐶", theme: "peach" };
    }

    if (species.includes("cat") || species.includes("feline")) {
      return { emoji: "🐱", theme: "lavender" };
    }

    if (species.includes("rabbit") || species.includes("bunny")) {
      return { emoji: "🐰", theme: "pink" };
    }

    if (species.includes("bird") || species.includes("parrot")) {
      return { emoji: "🐦", theme: "sky" };
    }

    if (species.includes("hamster")) {
      return { emoji: "🐹", theme: "peach" };
    }

    if (species.includes("fish")) {
      return { emoji: "🐠", theme: "sky" };
    }

    if (species.includes("turtle")) {
      return { emoji: "🐢", theme: "mint" };
    }

    if (species.includes("horse")) {
      return { emoji: "🐴", theme: "peach" };
    }

    return { emoji: "🐾", theme: "mint" };
  };

  return (
    <div className="ia-premium-page">
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Nunito:wght@400;500;600;700;800;900&display=swap");

        /* =========================================
           PAGE FOUNDATION
        ========================================= */

        .ia-premium-page {
          --ia-green: #27866b;
          --ia-green-dark: #1f7059;
          --ia-ink: #223c33;
          --ia-muted: #74877c;
          --ia-cream: #fcfbf6;

          position: relative;
          isolation: isolate;
          width: 100%;
          min-height: 100vh;
          min-height: 100dvh;
          overflow-x: clip;
          background: var(--ia-cream);
          color: var(--ia-ink);
          font-family: "DM Sans", system-ui, sans-serif;
        }

        .ia-premium-page *,
        .ia-premium-page *::before,
        .ia-premium-page *::after {
          box-sizing: border-box;
        }

        .ia-premium-page button {
          font-family: inherit;
        }

        .ia-premium-page button:focus-visible {
          outline: 3px solid #27866b;
          outline-offset: 4px;
        }

        .ia-premium-page::before {
          content: "";
          position: absolute;
          z-index: -1;
          top: -250px;
          right: -200px;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: #e4f5e9;
          filter: blur(75px);
          pointer-events: none;
        }

        .ia-premium-container {
          width: min(100%, 1440px);
          margin: 0 auto;
          padding: 30px clamp(20px, 5vw, 72px) 80px;
        }

        /* =========================================
           TOP NAVIGATION
        ========================================= */

        .ia-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 27px;
          animation: iaFadeDown .7s ease both;
        }

        .ia-back-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 44px;
          padding: 11px 19px;
          border: 1px solid #dce9df;
          border-radius: 100px;
          background: #fff;
          color: var(--ia-green);
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition:
            transform .25s ease,
            background .25s ease,
            box-shadow .25s ease;
        }

        .ia-back-button:hover {
          transform: translateX(-4px);
          background: #eaf7ee;
          box-shadow: 0 8px 20px rgba(39,103,68,.08);
        }

        .ia-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--ia-green);
          font-family: "Nunito", sans-serif;
          font-size: 14px;
          font-weight: 900;
        }

        .ia-brand-icon {
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
          border-radius: 13px;
          background: #e2f4e8;
          font-size: 20px;
          animation: iaWiggle 5s ease-in-out infinite;
        }

        /* =========================================
           HERO BANNER
        ========================================= */

        .ia-hero {
          position: relative;
          isolation: isolate;
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr);
          align-items: center;
          min-height: 355px;
          overflow: hidden;
          border: 1px solid #d8e9da;
          border-radius: 32px;
          background: linear-gradient(
            115deg,
            #e2f3e7 0%,
            #f0f9ed 56%,
            #d3ecdc 100%
          );
          box-shadow: 0 15px 45px rgba(50,95,65,.055);
          animation: iaRise .8s ease both;
        }

        .ia-hero::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 460px;
          height: 460px;
          right: -140px;
          bottom: -210px;
          border: 2px dashed rgba(255,255,255,.75);
          border-radius: 50%;
          animation: iaSpin 50s linear infinite;
        }

        .ia-hero-copy {
          position: relative;
          z-index: 3;
          padding: clamp(30px, 5vw, 62px);
        }

        .ia-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 20px;
          padding: 10px 15px;
          border: 1px solid #c6e5cf;
          border-radius: 100px;
          background: rgba(255,255,255,.8);
          color: var(--ia-green);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .ia-hero h1 {
          margin: 0 0 17px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(38px, 4.8vw, 65px);
          font-weight: 900;
          letter-spacing: -2.3px;
          line-height: 1.12;
        }

        .ia-hero h1 span {
          color: #32977c;
        }

        .ia-hero-copy > p {
          max-width: 490px;
          margin: 0;
          color: #698076;
          font-size: 15px;
          line-height: 1.85;
        }

        /* =========================================
           HERO PET PHOTOGRAPHY
        ========================================= */

        .ia-hero-visual {
          position: relative;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          min-width: 0;
          min-height: 355px;
        }

        .ia-photo-backdrop {
          position: absolute;
          width: 330px;
          height: 330px;
          right: 10%;
          bottom: -110px;
          border-radius: 50%;
          background: rgba(255,255,255,.43);
        }

        .ia-hero-photo {
          position: absolute;
          z-index: 2;
          right: 15%;
          bottom: -12px;
          width: 245px;
          height: 290px;
          border: 7px solid rgba(255,255,255,.9);
          border-radius: 145px 145px 28px 28px;
          background: #e6f4e8;
          object-fit: cover;
          object-position: center 35%;
          box-shadow: 0 20px 45px rgba(42,92,61,.18);
          transform: rotate(6deg);
          animation: iaPhotoEnter 1s .2s both;
        }

        .ia-hero-photo-secondary {
          position: absolute;
          z-index: 3;
          left: 0;
          bottom: 16px;
          width: 165px;
          height: 190px;
          border: 6px solid #fff;
          border-radius: 100px 100px 24px 24px;
          background: #f4e8f4;
          object-fit: cover;
          box-shadow: 0 14px 35px rgba(42,92,61,.14);
          transform: rotate(-9deg);
          animation: iaPhotoSecondaryEnter 1s .4s both;
        }

        .ia-floating {
          position: absolute;
          z-index: 4;
          display: grid;
          place-items: center;
          border-radius: 17px;
          background: white;
          box-shadow: 0 12px 28px rgba(40,90,60,.12);
          animation: iaFloat 4s ease-in-out infinite;
        }

        .ia-floating-one {
          top: 40px;
          left: 10%;
          width: 56px;
          height: 56px;
          font-size: 26px;
        }

        .ia-floating-two {
          top: 60px;
          right: 8%;
          width: 51px;
          height: 51px;
          font-size: 24px;
          animation-delay: -2s;
        }

        .ia-photo-fallback {
          position: absolute;
          z-index: 2;
          right: 15%;
          bottom: 5px;
          display: grid;
          place-items: center;
          width: 245px;
          height: 280px;
          border: 7px solid rgba(255,255,255,.9);
          border-radius: 145px 145px 28px 28px;
          background: #dff2e5;
          font-size: 105px;
          transform: rotate(6deg);
          box-shadow: 0 20px 45px rgba(42,92,61,.12);
        }

        .ia-cat-fallback {
          position: absolute;
          z-index: 3;
          left: 0;
          bottom: 16px;
          display: grid;
          place-items: center;
          width: 165px;
          height: 190px;
          border: 6px solid white;
          border-radius: 100px 100px 24px 24px;
          background: #f6e7f5;
          font-size: 75px;
          transform: rotate(-9deg);
          box-shadow: 0 14px 35px rgba(42,92,61,.12);
        }

        /* =========================================
           SECTION HEADING
        ========================================= */

        .ia-section-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin: 42px 0 22px;
          animation: iaRise .8s .15s both;
        }

        .ia-section-label {
          display: block;
          margin-bottom: 9px;
          color: var(--ia-green);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.4px;
          text-transform: uppercase;
        }

        .ia-section-heading h2 {
          margin: 0 0 8px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(26px, 3vw, 36px);
          font-weight: 900;
          letter-spacing: -1px;
        }

        .ia-section-heading p {
          margin: 0;
          color: var(--ia-muted);
          font-size: 14px;
          line-height: 1.7;
        }

        .ia-count {
          flex-shrink: 0;
          padding: 10px 15px;
          border: 1px solid #dcebe0;
          border-radius: 100px;
          background: #fff;
          color: #37846c;
          font-size: 12px;
          font-weight: 800;
        }

        /* =========================================
           PET SELECTION GRID
        ========================================= */

        .ia-pet-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .ia-pet-card {
          --ia-pet-accent: #dff3e7;
          --ia-pet-accent-light: #f0faf3;

          display: flex;
          flex-direction: column;
          align-items: stretch;
          width: 100%;
          min-width: 0;
          overflow: hidden;
          padding: 0;
          border: 1px solid #e1ece4;
          border-radius: 24px;
          background: #fff;
          color: var(--ia-ink);
          text-align: left;
          cursor: pointer;
          box-shadow: 0 8px 28px rgba(38,83,58,.055);
          transition:
            transform .35s ease,
            box-shadow .35s ease,
            border-color .35s ease;
          animation: iaRise .65s ease both;
        }

        .ia-pet-card.ia-peach {
          --ia-pet-accent: #ffe7d1;
          --ia-pet-accent-light: #fff4e9;
        }

        .ia-pet-card.ia-lavender {
          --ia-pet-accent: #eee2ff;
          --ia-pet-accent-light: #f8f1ff;
        }

        .ia-pet-card.ia-pink {
          --ia-pet-accent: #ffe4ed;
          --ia-pet-accent-light: #fff3f7;
        }

        .ia-pet-card.ia-sky {
          --ia-pet-accent: #ddf0ff;
          --ia-pet-accent-light: #f0f8ff;
        }

        .ia-pet-card:hover {
          transform: translateY(-7px);
          border-color: #b8ddc6;
          box-shadow: 0 24px 50px rgba(38,83,58,.12);
        }

        .ia-pet-card-visual {
          position: relative;
          display: grid;
          place-items: center;
          height: 170px;
          overflow: hidden;
          background: linear-gradient(
            135deg,
            var(--ia-pet-accent-light),
            var(--ia-pet-accent)
          );
        }

        .ia-pet-card-visual::before {
          content: "";
          position: absolute;
          width: 175px;
          height: 175px;
          border: 2px dashed rgba(255,255,255,.75);
          border-radius: 50%;
        }

        .ia-pet-card-emoji {
          position: relative;
          z-index: 2;
          display: grid;
          place-items: center;
          width: 115px;
          height: 115px;
          border: 3px solid rgba(255,255,255,.85);
          border-radius: 50%;
          background: rgba(255,255,255,.5);
          font-size: 66px;
          box-shadow: 0 10px 25px rgba(38,83,58,.08);
          transition: transform .4s ease;
        }

        .ia-pet-card:hover .ia-pet-card-emoji {
          transform: translateY(-8px) rotate(-5deg) scale(1.06);
        }

        .ia-pet-card-paw {
          position: absolute;
          z-index: 3;
          right: 15px;
          bottom: 13px;
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 12px;
          background: rgba(255,255,255,.9);
          font-size: 19px;
        }

        .ia-pet-card-content {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
          padding: 21px;
        }

        .ia-pet-card-label {
          display: block;
          margin-bottom: 7px;
          color: #2b9879;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.2px;
          text-transform: uppercase;
        }

        .ia-pet-card h3 {
          margin: 0 0 6px;
          color: #233e34;
          font-family: "Nunito", sans-serif;
          font-size: 24px;
          font-weight: 900;
          line-height: 1.3;
          overflow-wrap: anywhere;
        }

        .ia-pet-card p {
          margin: 0 0 20px;
          color: #84948a;
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .ia-pet-card-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: auto;
          padding-top: 15px;
          border-top: 1px solid #edf1eb;
          color: var(--ia-green);
          font-size: 13px;
          font-weight: 900;
        }

        .ia-pet-card-arrow {
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          border-radius: 11px;
          background: #e7f6eb;
          transition:
            transform .3s ease,
            background .3s ease;
        }

        .ia-pet-card:hover .ia-pet-card-arrow {
          transform: translateX(4px);
          background: #d6f0df;
        }

        /* =========================================
           EMPTY PET STATE
        ========================================= */

        .ia-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 335px;
          padding: 40px 25px;
          border: 1px dashed #cbded0;
          border-radius: 26px;
          background: #fff;
          text-align: center;
          animation: iaRise .7s ease both;
        }

        .ia-empty-icon {
          display: grid;
          place-items: center;
          width: 105px;
          height: 105px;
          margin-bottom: 22px;
          border: 5px solid white;
          border-radius: 50%;
          background: #e6f6eb;
          font-size: 55px;
          box-shadow: 0 12px 30px rgba(38,83,58,.08);
          animation: iaFloat 4s ease-in-out infinite;
        }

        .ia-empty h3 {
          margin: 0 0 11px;
          font-family: "Nunito", sans-serif;
          font-size: 25px;
          font-weight: 900;
        }

        .ia-empty p {
          max-width: 450px;
          margin: 0;
          color: #788b80;
          font-size: 14px;
          line-height: 1.75;
        }

        /* =========================================
           UPLOADED IMAGE GALLERY
        ========================================= */

        .ia-uploaded-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 23px;
          align-items: stretch;
        }

        .ia-uploaded-grid > * {
          min-width: 0;
        }

        /* =========================================
           UPLOAD FORM VIEW
        ========================================= */

        .ia-form-view {
          animation: iaRise .65s ease both;
        }

        .ia-form-heading {
          display: flex;
          align-items: center;
          gap: 17px;
          margin: 30px 0 24px;
        }

        .ia-form-pet-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 65px;
          height: 65px;
          border: 1px solid #d6e9dc;
          border-radius: 20px;
          background: #e5f5e9;
          font-size: 33px;
        }

        .ia-form-heading h1 {
          margin: 0 0 5px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(27px, 3vw, 38px);
          font-weight: 900;
        }

        .ia-form-heading p {
          margin: 0;
          color: var(--ia-muted);
          font-size: 14px;
        }

        .ia-form-wrapper {
          width: 100%;
          min-width: 0;
          padding: clamp(18px, 3vw, 38px);
          border: 1px solid #e0ece3;
          border-radius: 28px;
          background: #fff;
          box-shadow: 0 15px 45px rgba(40,80,53,.055);
        }

        .ia-form-wrapper input,
        .ia-form-wrapper select,
        .ia-form-wrapper textarea {
          max-width: 100%;
          min-width: 0;
        }

        /* =========================================
           FOOTER
        ========================================= */

        .ia-footer {
          margin-top: 50px;
          color: #95a198;
          font-size: 12px;
          text-align: center;
        }

        /* =========================================
           ANIMATIONS
        ========================================= */

        @keyframes iaRise {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes iaFadeDown {
          from {
            opacity: 0;
            transform: translateY(-15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes iaFloat {
          0%,100% { translate: 0 0; }
          50% { translate: 0 -12px; }
        }

        @keyframes iaSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes iaWiggle {
          0%,88%,100% { transform: rotate(0); }
          92% { transform: rotate(-12deg); }
          96% { transform: rotate(10deg); }
        }

        @keyframes iaPhotoEnter {
          from {
            opacity: 0;
            transform: translateY(40px) rotate(0);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(6deg);
          }
        }

        @keyframes iaPhotoSecondaryEnter {
          from {
            opacity: 0;
            transform: translateY(35px) rotate(0);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(-9deg);
          }
        }

        /* =========================================
           LAPTOP
        ========================================= */

        @media (max-width: 1100px) {
          .ia-pet-grid,
          .ia-uploaded-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .ia-hero-photo {
            right: 8%;
          }

          .ia-hero-photo-secondary {
            left: -10px;
          }
        }

        /* =========================================
           TABLET
        ========================================= */

        @media (max-width: 800px) {
          .ia-hero {
            grid-template-columns: 1fr;
          }

          .ia-hero-copy {
            padding: 35px 32px 0;
          }

          .ia-hero h1 {
            font-size: clamp(39px, 6vw, 53px);
          }

          .ia-hero-visual {
            min-height: 265px;
          }

          .ia-hero-photo,
          .ia-photo-fallback {
            width: 210px;
            height: 235px;
            right: 25%;
          }

          .ia-hero-photo-secondary,
          .ia-cat-fallback {
            width: 140px;
            height: 165px;
            left: 20%;
          }
        }

        /* =========================================
           MOBILE
        ========================================= */

        @media (max-width: 600px) {
          .ia-premium-container {
            padding: 20px 15px 55px;
          }

          .ia-topbar {
            margin-bottom: 20px;
          }

          .ia-back-button {
            padding: 10px 14px;
            font-size: 12px;
          }

          .ia-brand {
            font-size: 12px;
          }

          .ia-brand-icon {
            width: 34px;
            height: 34px;
          }

          .ia-hero {
            border-radius: 25px;
          }

          .ia-hero-copy {
            padding: 29px 24px 0;
          }

          .ia-hero h1 {
            font-size: clamp(36px, 9vw, 46px);
            letter-spacing: -1.5px;
          }

          .ia-hero-copy > p {
            font-size: 13px;
          }

          .ia-hero-visual {
            min-height: 240px;
          }

          .ia-hero-photo,
          .ia-photo-fallback {
            width: 175px;
            height: 210px;
            right: 16%;
          }

          .ia-hero-photo-secondary,
          .ia-cat-fallback {
            width: 115px;
            height: 140px;
            left: 7%;
          }

          .ia-floating-one,
          .ia-floating-two {
            width: 43px;
            height: 43px;
            font-size: 20px;
          }

          .ia-section-heading {
            flex-direction: column;
            align-items: flex-start;
            margin-top: 32px;
          }

          .ia-section-heading h2 {
            font-size: 29px;
          }

          .ia-pet-grid,
          .ia-uploaded-grid {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .ia-pet-card-visual {
            height: 155px;
          }

          .ia-form-wrapper {
            padding: 18px 15px;
            border-radius: 22px;
          }

          .ia-form-heading h1 {
            font-size: 26px;
          }
        }

        @media (max-width: 380px) {
          .ia-brand {
            font-size: 10px;
          }

          .ia-hero-photo,
          .ia-photo-fallback {
            right: 9%;
          }

          .ia-hero-photo-secondary,
          .ia-cat-fallback {
            left: 3%;
          }
        }

        /* =========================================
           ACCESSIBILITY
        ========================================= */

        @media (prefers-reduced-motion: reduce) {
          .ia-premium-page *,
          .ia-premium-page *::before,
          .ia-premium-page *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="ia-premium-container">
        {/* TOP NAVIGATION */}
        <div className="ia-topbar">
          <button
            type="button"
            className="ia-back-button"
            onClick={onBack}
          >
            ← Dashboard
          </button>

          <div className="ia-brand">
            <span className="ia-brand-icon">🐾</span>
            Pet Care Portal
          </div>
        </div>

        {error && (
          <div role="alert" style={{ marginBottom: 20, padding: 16, borderRadius: 14, background: "#fff0ed", color: "#9a3228" }}>
            {error}
          </div>
        )}
        {isLoading && <p role="status">Loading your saved pet images...</p>}
        {isUploading && <p role="status">Uploading image securely, please wait...</p>}

        {!showUploadForm && (
          <>
            {/* HERO BANNER */}
            <section className="ia-hero">
              <div className="ia-hero-copy">
                <span className="ia-eyebrow">
                  ✨ AI Image Analysis
                </span>

                <h1>
                  Pet Image
                  <br />
                  <span>Analysis 📷</span>
                </h1>

                <p>
                  Upload images of your pets for processing
                  by the artificial intelligence image
                  analysis module.
                </p>
              </div>

              <div className="ia-hero-visual">
                <div
                  className="ia-photo-backdrop"
                  aria-hidden="true"
                />

                {/* FALLBACKS REMAIN VISIBLE BEHIND PHOTOS */}
                <div
                  className="ia-photo-fallback"
                  aria-hidden="true"
                >
                  🐶
                </div>

                <div
                  className="ia-cat-fallback"
                  aria-hidden="true"
                >
                  🐱
                </div>

                <img
                  className="ia-hero-photo"
                  src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=700&q=85"
                  alt=""
                  aria-hidden="true"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />

                <img
                  className="ia-hero-photo-secondary"
                  src="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=600&q=85"
                  alt=""
                  aria-hidden="true"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />

                <div
                  className="ia-floating ia-floating-one"
                  aria-hidden="true"
                >
                  🐾
                </div>

                <div
                  className="ia-floating ia-floating-two"
                  aria-hidden="true"
                >
                  💚
                </div>
              </div>
            </section>

            {/* SELECT PET */}
            <section className="ia-select-section">
              <div className="ia-section-heading">
                <div>
                  <span className="ia-section-label">
                    Step 01 · Choose Your Companion
                  </span>

                  <h2>Select a Pet 🐾</h2>

                  <p>
                    Choose the pet whose image you want
                    to upload.
                  </p>
                </div>

                <span className="ia-count">
                  {pets.length}{" "}
                  {pets.length === 1 ? "Pet" : "Pets"}
                </span>
              </div>

              {pets.length === 0 ? (
                <div className="ia-empty">
                  <div
                    className="ia-empty-icon"
                    aria-hidden="true"
                  >
                    🐾
                  </div>

                  <h3>No Pet Profiles Available</h3>

                  <p>
                    Create a pet profile before uploading
                    an image.
                  </p>
                </div>
              ) : (
                <div className="ia-pet-grid">
                  {pets.map((pet) => {
                    const visual = getPetVisual(pet.species);

                    return (
                      <button
                        type="button"
                        className={`ia-pet-card ia-${visual.theme}`}
                        key={pet.id}
                        onClick={() => handleSelectPet(pet)}
                      >
                        <div className="ia-pet-card-visual">
                          <div
                            className="ia-pet-card-emoji"
                            aria-hidden="true"
                          >
                            {visual.emoji}
                          </div>

                          <span
                            className="ia-pet-card-paw"
                            aria-hidden="true"
                          >
                            📷
                          </span>
                        </div>

                        <div className="ia-pet-card-content">
                          <span className="ia-pet-card-label">
                            Pet Profile
                          </span>

                          <h3>{pet.name}</h3>

                          <p>
                            {pet.species} • {pet.breed}
                          </p>

                          <span className="ia-pet-card-link">
                            Upload Image
                            <span
                              className="ia-pet-card-arrow"
                              aria-hidden="true"
                            >
                              →
                            </span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* UPLOADED IMAGES */}
            {uploadedImages.length > 0 && (
              <section className="ia-uploaded-section">
                <div className="ia-section-heading">
                  <div>
                    <span className="ia-section-label">
                      Your Image Gallery
                    </span>

                    <h2>Uploaded Images 📸</h2>

                    <p>
                      Saved images belonging to your account.
                    </p>
                  </div>

                  <span className="ia-count">
                    {uploadedImages.length}{" "}
                    {uploadedImages.length === 1
                      ? "Image"
                      : "Images"}
                  </span>
                </div>

                <div className="ia-uploaded-grid">
                  {uploadedImages.map((imageRecord) => (
                    <PetImageCard
                      key={imageRecord.id}
                      imageRecord={imageRecord}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* UPLOAD FORM */}
        {showUploadForm && selectedPet && (
          <section className="ia-form-view">
            <div className="ia-form-heading">
              <div
                className="ia-form-pet-icon"
                aria-hidden="true"
              >
                {getPetVisual(selectedPet.species).emoji}
              </div>

              <div>
                <h1>Upload Pet Image 📷</h1>
                <p>
                  Selected pet: {selectedPet.name}
                </p>
              </div>
            </div>

            <div className="ia-form-wrapper">
              <ImageUploadForm
                pet={selectedPet}
                onSubmit={handleSubmitImage}
                onCancel={handleCancelUpload}
              />
            </div>
          </section>
        )}

        {/* FOOTER */}
        <div className="ia-footer">
          Made with 💚 for every little paw
        </div>
      </div>
    </div>
  );
};

export default ImageAnalysis;
