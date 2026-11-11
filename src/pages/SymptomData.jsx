import React, { useCallback, useEffect, useState } from "react";
import SymptomForm from "../components/SymptomForm";
import SymptomRecordCard from "../components/SymptomRecordCard";

// Matches backend/config/urls.py and SymptomRecordSerializer.
const SYMPTOMS_API_URL = "http://127.0.0.1:8000/api/symptoms/";

const parseError = (data, status) => {
  if (typeof data === "string" && data.trim()) return data;
  if (data && typeof data === "object") {
    const message = data.detail || data.error || data.message;
    if (typeof message === "string") return message;
    const first = Object.entries(data)[0];
    if (first) {
      const value = Array.isArray(first[1])
        ? first[1].map(String).join(", ")
        : typeof first[1] === "object"
          ? JSON.stringify(first[1])
          : String(first[1]);
      return `${first[0]}: ${value}`;
    }
  }
  return `Request failed (${status}).`;
};

const symptomRequest = async (url, options = {}) => {
  const token = sessionStorage.getItem("access_token");
  if (!token) throw new Error("Please log in again to access symptom records.");

  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) {
    if (!response.ok) throw new Error(`Request failed (${response.status}).`);
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();
  if (!response.ok) throw new Error(parseError(body, response.status));
  return body;
};

// Django serializer returns camelCase keys matching SymptomForm and SymptomRecordCard.
const toUiRecord = (item) => ({
  id: item.id,
  petId: item.petId,
  petName: item.petName || "Pet",
  symptoms: Array.isArray(item.symptoms) ? item.symptoms : [],
  duration: item.duration || "",
  severity: item.severity || "",
  additionalDetails: item.additionalDetails || "",
  createdAt: item.createdAt
    ? new Date(item.createdAt).toLocaleString()
    : "",
  updatedAt: item.updatedAt || "",
});

const SymptomData = ({ pets = [], setSymptomRecords, onBack }) => {
  const [selectedPet, setSelectedPet] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [symptomToEdit, setSymptomToEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [records, setRecords] = useState([]);

  const refreshSymptoms = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let url = SYMPTOMS_API_URL;
      const collected = [];
      const visited = new Set();
      while (url) {
        if (visited.has(url)) throw new Error("Unexpected pagination loop.");
        visited.add(url);
        const response = await symptomRequest(url);
        const page = Array.isArray(response) ? response : response?.results;
        if (!Array.isArray(page)) {
          throw new Error("Unexpected symptom API response.");
        }
        collected.push(...page);
        url = Array.isArray(response) ? null : response.next;
      }
      const normalized = collected.map(toUiRecord);
      setRecords(normalized);
      if (typeof setSymptomRecords === "function") {
        setSymptomRecords(normalized);
      }
      return normalized;
    } catch (err) {
      setError(err.message || "Unable to load symptom records.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [setSymptomRecords]);

  useEffect(() => {
    refreshSymptoms();
  }, [refreshSymptoms]);

  const handleAddSymptoms = (pet) => {
    setError("");
    setSelectedPet(pet);
    setSymptomToEdit(null);
    setShowForm(true);
  };

  const handleSaveSymptoms = async (symptomData) => {
    if (saving) return false;
    const petId = selectedPet?.id;
    if (!petId || !pets.some((pet) => String(pet.id) === String(petId))) {
      setError("Please select a valid registered pet.");
      return false;
    }

    setSaving(true);
    setError("");
    try {
      const fields = {
        symptoms: symptomData.symptoms,
        duration: symptomData.duration,
        severity: symptomData.severity,
        additionalDetails: symptomData.additionalDetails || "",
      };
      const isEditing = Boolean(symptomToEdit);
      const url = isEditing
        ? `${SYMPTOMS_API_URL}${symptomToEdit.id}/`
        : SYMPTOMS_API_URL;

      // PATCH does not change the pet. POST requires petId.
      const payload = isEditing ? fields : { petId, ...fields };
      await symptomRequest(url, {
        method: isEditing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      const refreshed = await refreshSymptoms();
      if (refreshed === null) {
        setError("Saved to the database, but the list could not reload. Use Retry.");
        return false;
      }

      setSelectedPet(null);
      setSymptomToEdit(null);
      setShowForm(false);
      return true;
    } catch (err) {
      setError(err.message || "Could not save symptom data.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleEditSymptoms = (record) => {
    const pet = pets.find((item) => String(item.id) === String(record.petId));
    if (!pet) {
      setError("This pet is not available in your account.");
      return;
    }
    setError("");
    setSelectedPet(pet);
    setSymptomToEdit(record);
    setShowForm(true);
  };

  const handleDeleteSymptoms = async (recordId) => {
    if (deletingId !== null) return;
    if (!window.confirm("Are you sure you want to delete this symptom record?")) return;
    setDeletingId(recordId);
    setError("");
    try {
      await symptomRequest(`${SYMPTOMS_API_URL}${recordId}/`, {
        method: "DELETE",
      });
      await refreshSymptoms();
    } catch (err) {
      setError(err.message || "Could not delete symptom record.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCancelForm = () => {
    if (saving) return;
    setSelectedPet(null);
    setSymptomToEdit(null);
    setShowForm(false);
    setError("");
  };

  // ============================================
  // DECORATIVE PET VISUALS ONLY
  // ============================================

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

    if (species.includes("turtle") || species.includes("tortoise")) {
      return { emoji: "🐢", theme: "mint" };
    }

    if (species.includes("horse")) {
      return { emoji: "🐴", theme: "peach" };
    }

    return { emoji: "🐾", theme: "mint" };
  };

  return (
    <div className="sd-page">
      <style>{`
        /* ============================================
           SYMPTOM DATA — PREMIUM PET CARE DESIGN
           Scoped CSS to avoid global conflicts
        ============================================ */

        .sd-page {
          --sd-ink: #213d34;
          --sd-green: #27876b;
          --sd-muted: #73877b;
          --sd-border: #e0ebe2;

          min-height: 100vh;
          min-height: 100dvh;
          width: 100%;
          overflow-x: clip;
          background:
            radial-gradient(
              circle at 95% 3%,
              rgba(208, 241, 217, .55),
              transparent 29%
            ),
            radial-gradient(
              circle at 5% 85%,
              rgba(255, 233, 214, .45),
              transparent 28%
            ),
            #fcfbf7;
          color: var(--sd-ink);
          font-family:
            "Nunito", "DM Sans", system-ui, sans-serif;
        }

        .sd-page *,
        .sd-page *::before,
        .sd-page *::after {
          box-sizing: border-box;
        }

        .sd-page button {
          font-family: inherit;
        }

        .sd-page button:focus-visible {
          outline: 3px solid #2a987a;
          outline-offset: 4px;
        }

        .sd-container {
          width: min(100%, 1440px);
          margin: 0 auto;
          padding: 30px clamp(20px, 5vw, 72px) 80px;
        }

        /* ============================================
           TOP NAVIGATION
        ============================================ */

        .sd-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 28px;
          animation: sdFadeDown .65s ease both;
        }

        .sd-back {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 45px;
          padding: 11px 19px;
          border: 1px solid #dce9df;
          border-radius: 100px;
          background: #fff;
          color: var(--sd-green);
          font-size: 13px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 5px 16px rgba(38, 83, 58, .035);
          transition:
            transform .25s ease,
            background .25s ease,
            box-shadow .25s ease;
        }

        .sd-back:hover {
          transform: translateX(-4px);
          background: #eaf7ee;
          box-shadow: 0 8px 20px rgba(39, 103, 68, .09);
        }

        .sd-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #27876b;
          font-size: 13px;
          font-weight: 900;
        }

        .sd-brand-icon {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          border-radius: 13px;
          background: #e1f4e7;
          font-size: 21px;
          animation: sdWiggle 5s ease-in-out infinite;
        }

        /* ============================================
           HERO BANNER
        ============================================ */

        .sd-hero {
          position: relative;
          isolation: isolate;
          display: grid;
          grid-template-columns:
            minmax(0, 1.1fr) minmax(0, .9fr);
          align-items: center;
          min-height: 355px;
          overflow: hidden;
          border: 1px solid #d8e9da;
          border-radius: 32px;
          background: linear-gradient(
            115deg,
            #e0f3e5 0%,
            #f0f9ed 57%,
            #d5ecdd 100%
          );
          box-shadow: 0 16px 45px rgba(50, 95, 65, .06);
          animation: sdRise .8s ease both;
        }

        .sd-hero::before {
          content: "";
          position: absolute;
          z-index: -1;
          right: -135px;
          bottom: -210px;
          width: 460px;
          height: 460px;
          border: 2px dashed rgba(255, 255, 255, .8);
          border-radius: 50%;
          animation: sdRotate 45s linear infinite;
        }

        .sd-hero-copy {
          position: relative;
          z-index: 3;
          padding: clamp(30px, 5vw, 60px);
        }

        .sd-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 20px;
          padding: 10px 15px;
          border: 1px solid #c8e5d0;
          border-radius: 100px;
          background: rgba(255, 255, 255, .85);
          color: var(--sd-green);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .sd-hero h1 {
          margin: 0 0 17px;
          color: #213d34;
          font-size: clamp(38px, 4.8vw, 65px);
          font-weight: 900;
          letter-spacing: -2.1px;
          line-height: 1.12;
        }

        .sd-hero h1 span {
          color: #31977b;
        }

        .sd-hero-description {
          max-width: 500px;
          margin: 0;
          color: #6b8074;
          font-size: 15px;
          font-weight: 500;
          line-height: 1.85;
        }

        /* ============================================
           CUTE ANIMATED PET HERO
           No external images required
        ============================================ */

        .sd-hero-visual {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 0;
          min-height: 355px;
        }

        .sd-visual-circle {
          position: absolute;
          width: 305px;
          height: 305px;
          border: 2px dashed rgba(255,255,255,.9);
          border-radius: 50%;
          animation: sdRotate 38s linear infinite;
        }

        .sd-visual-inner {
          position: absolute;
          width: 255px;
          height: 255px;
          border-radius: 50%;
          background: rgba(255,255,255,.4);
        }

        .sd-hero-dog {
          position: absolute;
          z-index: 2;
          right: 15%;
          bottom: 25px;
          display: grid;
          place-items: center;
          width: 205px;
          height: 220px;
          border: 6px solid rgba(255,255,255,.92);
          border-radius: 110px 110px 30px 30px;
          background: linear-gradient(
            145deg,
            #ffe5cd,
            #fff3e6
          );
          font-size: 110px;
          box-shadow: 0 18px 40px rgba(47, 94, 64, .12);
          transform: rotate(7deg);
          animation: sdDogEnter 1s .2s both;
        }

        .sd-hero-cat {
          position: absolute;
          z-index: 3;
          left: 3%;
          bottom: 17px;
          display: grid;
          place-items: center;
          width: 155px;
          height: 170px;
          border: 6px solid white;
          border-radius: 90px 90px 25px 25px;
          background: linear-gradient(
            145deg,
            #eee0ff,
            #f9f1ff
          );
          font-size: 84px;
          box-shadow: 0 15px 35px rgba(47, 94, 64, .12);
          transform: rotate(-10deg);
          animation: sdCatEnter 1s .4s both;
        }

        .sd-float {
          position: absolute;
          z-index: 4;
          display: grid;
          place-items: center;
          border-radius: 16px;
          background: white;
          box-shadow: 0 12px 28px rgba(40, 90, 60, .12);
          animation: sdFloat 4s ease-in-out infinite;
        }

        .sd-float-one {
          top: 35px;
          left: 10%;
          width: 55px;
          height: 55px;
          font-size: 26px;
        }

        .sd-float-two {
          top: 55px;
          right: 10%;
          width: 53px;
          height: 53px;
          font-size: 25px;
          animation-delay: -2s;
        }

        .sd-float-three {
          right: 8%;
          bottom: 22px;
          width: 42px;
          height: 42px;
          font-size: 20px;
          animation-delay: -1s;
        }

        /* ============================================
           SECTION HEADINGS
        ============================================ */

        .sd-section-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin: 42px 0 22px;
          animation: sdRise .75s .15s both;
        }

        .sd-section-label {
          display: block;
          margin-bottom: 9px;
          color: var(--sd-green);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.3px;
          text-transform: uppercase;
        }

        .sd-section-heading h2 {
          margin: 0 0 8px;
          font-size: clamp(26px, 3vw, 36px);
          font-weight: 900;
          letter-spacing: -1px;
        }

        .sd-section-heading p {
          margin: 0;
          color: var(--sd-muted);
          font-size: 14px;
          line-height: 1.7;
        }

        .sd-count {
          flex-shrink: 0;
          padding: 10px 15px;
          border: 1px solid #dcebe0;
          border-radius: 100px;
          background: white;
          color: #37846c;
          font-size: 12px;
          font-weight: 900;
        }

        /* ============================================
           PET SELECTION CARDS
        ============================================ */

        .sd-pet-grid {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .sd-pet-card {
          --sd-accent: #dff3e7;
          --sd-accent-light: #f0faf3;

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
          color: var(--sd-ink);
          text-align: left;
          cursor: pointer;
          box-shadow: 0 8px 28px rgba(38,83,58,.055);
          transition:
            transform .35s ease,
            box-shadow .35s ease,
            border-color .35s ease;
          animation: sdRise .65s ease both;
        }

        .sd-pet-card.sd-peach {
          --sd-accent: #ffe7d1;
          --sd-accent-light: #fff4e9;
        }

        .sd-pet-card.sd-lavender {
          --sd-accent: #eee2ff;
          --sd-accent-light: #f8f1ff;
        }

        .sd-pet-card.sd-pink {
          --sd-accent: #ffe4ed;
          --sd-accent-light: #fff3f7;
        }

        .sd-pet-card.sd-sky {
          --sd-accent: #ddf0ff;
          --sd-accent-light: #f0f8ff;
        }

        .sd-pet-card:hover {
          transform: translateY(-7px);
          border-color: #b9dfc8;
          box-shadow: 0 24px 50px rgba(38,83,58,.12);
        }

        .sd-pet-visual {
          position: relative;
          display: grid;
          place-items: center;
          height: 170px;
          overflow: hidden;
          background: linear-gradient(
            135deg,
            var(--sd-accent-light),
            var(--sd-accent)
          );
        }

        .sd-pet-visual::before {
          content: "";
          position: absolute;
          width: 178px;
          height: 178px;
          border: 2px dashed rgba(255,255,255,.85);
          border-radius: 50%;
        }

        .sd-pet-emoji {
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

        .sd-pet-card:hover .sd-pet-emoji {
          transform:
            translateY(-8px)
            rotate(-5deg)
            scale(1.06);
        }

        .sd-pet-visual-badge {
          position: absolute;
          z-index: 3;
          right: 15px;
          bottom: 13px;
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
          border-radius: 12px;
          background: rgba(255,255,255,.92);
          font-size: 20px;
        }

        .sd-pet-content {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
          padding: 21px;
        }

        .sd-pet-label {
          display: block;
          margin-bottom: 7px;
          color: #2b9879;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.2px;
          text-transform: uppercase;
        }

        .sd-pet-content h3 {
          margin: 0 0 6px;
          color: #233e34;
          font-size: 24px;
          font-weight: 900;
          line-height: 1.3;
          overflow-wrap: anywhere;
        }

        .sd-pet-content p {
          margin: 0 0 20px;
          color: #84948a;
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .sd-pet-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: auto;
          padding-top: 15px;
          border-top: 1px solid #edf1eb;
          color: var(--sd-green);
          font-size: 13px;
          font-weight: 900;
        }

        .sd-pet-arrow {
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

        .sd-pet-card:hover .sd-pet-arrow {
          transform: translateX(5px);
          background: #d6f0df;
        }

        /* ============================================
           EMPTY STATE
        ============================================ */

        .sd-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 320px;
          padding: 40px 25px;
          border: 1px dashed #cbded0;
          border-radius: 26px;
          background: #fff;
          text-align: center;
          animation: sdRise .7s ease both;
        }

        .sd-empty-icon {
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
          animation: sdFloat 4s ease-in-out infinite;
        }

        .sd-empty h3 {
          margin: 0 0 11px;
          font-size: 25px;
          font-weight: 900;
        }

        .sd-empty p {
          max-width: 450px;
          margin: 0;
          color: #788b80;
          font-size: 14px;
          line-height: 1.75;
        }

        /* ============================================
           RECORDED SYMPTOMS
        ============================================ */

        .sd-records-grid {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          align-items: stretch;
          gap: 23px;
        }

        .sd-records-grid > * {
          min-width: 0;
        }

        /* ============================================
           SYMPTOM FORM VIEW
        ============================================ */

        .sd-form-view {
          animation: sdRise .65s ease both;
        }

        .sd-form-heading {
          display: flex;
          align-items: center;
          gap: 17px;
          margin: 30px 0 24px;
        }

        .sd-form-pet-icon {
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

        .sd-form-heading h1 {
          margin: 0 0 5px;
          font-size: clamp(27px, 3vw, 38px);
          font-weight: 900;
          letter-spacing: -.8px;
        }

        .sd-form-heading p {
          margin: 0;
          color: var(--sd-muted);
          font-size: 14px;
        }

        .sd-form-wrapper {
          width: 100%;
          min-width: 0;
          padding: clamp(18px, 3vw, 38px);
          border: 1px solid #e0ece3;
          border-radius: 28px;
          background: #fff;
          box-shadow: 0 15px 45px rgba(40,80,53,.055);
        }

        .sd-form-wrapper input,
        .sd-form-wrapper select,
        .sd-form-wrapper textarea {
          max-width: 100%;
          min-width: 0;
        }

        /* ============================================
           FOOTER
        ============================================ */

        .sd-footer {
          margin-top: 50px;
          color: #95a198;
          font-size: 12px;
          text-align: center;
        }

        /* ============================================
           ANIMATIONS
        ============================================ */

        @keyframes sdRise {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes sdFadeDown {
          from {
            opacity: 0;
            transform: translateY(-15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes sdFloat {
          0%,100% { translate: 0 0; }
          50% { translate: 0 -12px; }
        }

        @keyframes sdRotate {
          to { transform: rotate(360deg); }
        }

        @keyframes sdWiggle {
          0%,88%,100% { transform: rotate(0); }
          92% { transform: rotate(-12deg); }
          96% { transform: rotate(10deg); }
        }

        @keyframes sdDogEnter {
          from {
            opacity: 0;
            transform: translateY(40px) rotate(0);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(7deg);
          }
        }

        @keyframes sdCatEnter {
          from {
            opacity: 0;
            transform: translateY(35px) rotate(0);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(-10deg);
          }
        }

        /* ============================================
           LAPTOP
        ============================================ */

        @media (max-width: 1100px) {
          .sd-pet-grid,
          .sd-records-grid {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .sd-hero-dog {
            right: 8%;
          }

          .sd-hero-cat {
            left: 0;
          }
        }

        /* ============================================
           TABLET
        ============================================ */

        @media (max-width: 800px) {
          .sd-hero {
            grid-template-columns: 1fr;
          }

          .sd-hero-copy {
            padding: 35px 32px 0;
          }

          .sd-hero h1 {
            font-size: clamp(39px, 6vw, 53px);
          }

          .sd-hero-visual {
            min-height: 270px;
          }

          .sd-hero-dog {
            right: 25%;
            width: 195px;
            height: 220px;
          }

          .sd-hero-cat {
            left: 20%;
            width: 145px;
            height: 160px;
          }
        }

        /* ============================================
           MOBILE
        ============================================ */

        @media (max-width: 600px) {
          .sd-container {
            padding: 20px 15px 55px;
          }

          .sd-topbar {
            margin-bottom: 20px;
          }

          .sd-back {
            padding: 10px 14px;
            font-size: 12px;
          }

          .sd-brand {
            font-size: 12px;
          }

          .sd-brand-icon {
            width: 34px;
            height: 34px;
          }

          .sd-hero {
            border-radius: 25px;
          }

          .sd-hero-copy {
            padding: 29px 24px 0;
          }

          .sd-hero h1 {
            font-size: clamp(36px, 9vw, 46px);
            letter-spacing: -1.5px;
          }

          .sd-hero-description {
            font-size: 13px;
          }

          .sd-hero-visual {
            min-height: 235px;
          }

          .sd-hero-dog {
            right: 16%;
            width: 175px;
            height: 195px;
            font-size: 91px;
          }

          .sd-hero-cat {
            left: 7%;
            width: 115px;
            height: 135px;
            font-size: 65px;
          }

          .sd-visual-circle {
            width: 240px;
            height: 240px;
          }

          .sd-visual-inner {
            width: 200px;
            height: 200px;
          }

          .sd-float-one,
          .sd-float-two {
            width: 43px;
            height: 43px;
            font-size: 20px;
          }

          .sd-section-heading {
            flex-direction: column;
            align-items: flex-start;
            margin-top: 32px;
          }

          .sd-section-heading h2 {
            font-size: 29px;
          }

          .sd-pet-grid,
          .sd-records-grid {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .sd-pet-visual {
            height: 155px;
          }

          .sd-form-wrapper {
            padding: 18px 15px;
            border-radius: 22px;
          }

          .sd-form-heading h1 {
            font-size: 26px;
          }
        }

        @media (max-width: 380px) {
          .sd-brand {
            font-size: 10px;
          }

          .sd-hero-dog {
            right: 9%;
          }

          .sd-hero-cat {
            left: 3%;
          }
        }

        /* ============================================
           REDUCED MOTION
        ============================================ */

        @media (prefers-reduced-motion: reduce) {
          .sd-page *,
          .sd-page *::before,
          .sd-page *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="sd-container">
        {/* ========================================
            TOP NAVIGATION
        ======================================== */}

        <div className="sd-topbar">
          <button
            type="button"
            className="sd-back"
            onClick={onBack}
          >
            ← Dashboard
          </button>

          <div className="sd-brand">
            <span className="sd-brand-icon">
              🐾
            </span>
            Pet Health Portal
          </div>
        </div>

        {error && (
          <div role="alert" style={{ marginBottom: 18, padding: "14px 18px", background: "#fff0ee", color: "#a72d25", border: "1px solid #f0c8c3", borderRadius: 14 }}>
            {error} <button type="button" onClick={refreshSymptoms} style={{ marginLeft: 10, cursor: "pointer" }}>Retry</button>
          </div>
        )}
        {deletingId !== null && <p role="status">Deleting symptom record...</p>}
        {!showForm && (
          <>
            {/* ====================================
                HERO BANNER
            ==================================== */}

            <section className="sd-hero">
              <div className="sd-hero-copy">
                <span className="sd-eyebrow">
                  💚 Pet Health & Wellness
                </span>

                <h1>
                  Symptom
                  <br />
                  <span>Data 🩺</span>
                </h1>

                <p className="sd-hero-description">
                  Record observable symptoms and other
                  medical concerns associated with your
                  pet's health condition.
                </p>
              </div>

              <div
                className="sd-hero-visual"
                aria-hidden="true"
              >
                <div className="sd-visual-circle" />
                <div className="sd-visual-inner" />

                <div className="sd-hero-dog">
                  🐶
                </div>

                <div className="sd-hero-cat">
                  🐱
                </div>

                <div className="sd-float sd-float-one">
                  💚
                </div>

                <div className="sd-float sd-float-two">
                  🐾
                </div>

                <div className="sd-float sd-float-three">
                  ✨
                </div>
              </div>
            </section>

            {/* ====================================
                SELECT PET
            ==================================== */}

            <section className="sd-select-section">
              <div className="sd-section-heading">
                <div>
                  <span className="sd-section-label">
                    Step 01 · Choose Your Companion
                  </span>

                  <h2>Select a Pet 🐾</h2>

                  <p>
                    Choose a pet to enter or update
                    symptom information.
                  </p>
                </div>

                <span className="sd-count">
                  {pets.length}{" "}
                  {pets.length === 1 ? "Pet" : "Pets"}
                </span>
              </div>

              {pets.length === 0 ? (
                <div className="sd-empty">
                  <div
                    className="sd-empty-icon"
                    aria-hidden="true"
                  >
                    🐾
                  </div>

                  <h3>
                    No Pet Profiles Available
                  </h3>

                  <p>
                    Create a pet profile before
                    entering symptom information.
                  </p>
                </div>
              ) : (
                <div className="sd-pet-grid">
                  {pets.map((pet) => {
                    const visual = getPetVisual(
                      pet.species
                    );

                    return (
                      <button
                        type="button"
                        className={`sd-pet-card sd-${visual.theme}`}
                        key={pet.id}
                        onClick={() =>
                          handleAddSymptoms(pet)
                        }
                      >
                        <div className="sd-pet-visual">
                          <div
                            className="sd-pet-emoji"
                            aria-hidden="true"
                          >
                            {visual.emoji}
                          </div>

                          <span
                            className="sd-pet-visual-badge"
                            aria-hidden="true"
                          >
                            🩺
                          </span>
                        </div>

                        <div className="sd-pet-content">
                          <span className="sd-pet-label">
                            Pet Profile
                          </span>

                          <h3>{pet.name}</h3>

                          <p>
                            {pet.species} • {pet.breed}
                          </p>

                          <span className="sd-pet-link">
                            Enter Symptoms
                            <span
                              className="sd-pet-arrow"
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

            {/* ====================================
                RECORDED SYMPTOMS
            ==================================== */}

            {loading && <p role="status">Loading saved symptom records...</p>}
            {records.length > 0 && (
              <section className="sd-records-section">
                <div className="sd-section-heading">
                  <div>
                    <span className="sd-section-label">
                      Pet Health Records
                    </span>

                    <h2>
                      Recorded Symptoms 📋
                    </h2>

                    <p>
                      Previously entered health
                      information for your pets.
                    </p>
                  </div>

                  <span className="sd-count">
                    {records.length}{" "}
                    {records.length === 1
                      ? "Record"
                      : "Records"}
                  </span>
                </div>

                <div className="sd-records-grid">
                  {records.map((record) => (
                    <SymptomRecordCard
                      key={record.id}
                      record={record}
                      onEdit={handleEditSymptoms}
                      onDelete={handleDeleteSymptoms}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* ========================================
            SYMPTOM FORM
        ======================================== */}

        {showForm && selectedPet && (
          <section className="sd-form-view">
            <div className="sd-form-heading">
              <div
                className="sd-form-pet-icon"
                aria-hidden="true"
              >
                {
                  getPetVisual(
                    selectedPet.species
                  ).emoji
                }
              </div>

              <div>
                <h1>
                  {symptomToEdit
                    ? "Edit Symptom Record"
                    : "Enter Symptoms"}{" "}
                  🩺
                </h1>

                <p>
                  Selected pet: {selectedPet.name}
                </p>
              </div>
            </div>

            <div className="sd-form-wrapper">
              <SymptomForm
                pet={selectedPet}
                symptomToEdit={symptomToEdit}
                onSave={handleSaveSymptoms}
                onCancel={handleCancelForm}
                saving={saving}
              />
              {saving && <p role="status" style={{ marginTop: 12 }}>Saving symptoms to your account...</p>}
            </div>
          </section>
        )}

        {/* FOOTER */}
        <div className="sd-footer">
          Made with 💚 for every little paw
        </div>
      </div>
    </div>
  );
};

export default SymptomData;
