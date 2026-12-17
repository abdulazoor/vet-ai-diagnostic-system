import React, { useCallback, useEffect, useState } from "react";
import "./PetOwnerCaseReport.css";

const API = "http://127.0.0.1:8000/api";
const EMPTY_IMAGES = [];
const PHOTOS = {
  dog: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=1000&auto=format&fit=crop&q=85",
  cat: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=1000&auto=format&fit=crop&q=85",
  rabbit: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=1000&auto=format&fit=crop&q=85",
  hamster: "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=1000&auto=format&fit=crop&q=85",
  bird: "https://images.unsplash.com/photo-1444464666168-49d633b86797?w=1000&auto=format&fit=crop&q=85",
  other: "https://images.unsplash.com/photo-1457140072488-0192c1e9d33a?w=1000&auto=format&fit=crop&q=85",
};
const first = (...values) => values.find((value) => value !== null && value !== undefined && value !== "") ?? "";
const text = (value, fallback = "Not available yet") => {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map((part) => text(part, "")).filter(Boolean).join(", ") || fallback;
  if (typeof value === "object") return text(first(value.description, value.summary, value.condition, value.name, value.label, value.result), fallback);
  return fallback;
};
const formatDate = (value) => {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not available" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const getCaseId = (value) => first(value?.id, value?.caseId, value?.case_id);
const prescriptionCaseId = (value) => {
  const relation = first(value?.caseId, value?.case_id, value?.veterinary_case_id, value?.veterinaryCaseId, value?.veterinary_case, value?.case);
  return relation && typeof relation === "object" ? relation.id : relation;
};
const normalize = (value) => ({
  ...value,
  petName: first(value.petName, value.pet_name, value.pet?.name),
  clinicalAssessment: first(value.clinicalAssessment, value.clinical_assessment),
  veterinarianNotes: first(value.veterinarianNotes, value.veterinarian_notes),
  aiSuggestion: first(value.aiSuggestion, value.ai_suggestion),
  veterinarianName: first(value.veterinarianName, value.veterinarian_name),
  createdAt: first(value.createdAt, value.created_at),
  reviewedAt: first(value.reviewedAt, value.reviewed_at),
  symptoms: first(value.symptoms, value.symptom_records, []),
  images: first(value.images, value.image_analyses, []),
});
const getStatus = (value) => {
  const key = String(value || "Pending Review").toLowerCase().replace(/[_-]/g, " ").trim();
  if (key === "completed") return { label: "Completed", tone: "complete", icon: "✓", message: "Your veterinarian's recorded findings are ready to explore." };
  if (key === "under review") return { label: "Under Review", tone: "review", icon: "◉", message: "Your case is being reviewed. Check back to see new findings." };
  if (key === "treatment recommended") return { label: "Treatment Recommended", tone: "treatment", icon: "✚", message: "A treatment recommendation has been recorded for this case." };
  if (key === "cancelled") return { label: "Cancelled", tone: "cancelled", icon: "×", message: "This case has been cancelled. Any existing records remain visible." };
  return { label: text(value, "Pending Review"), tone: "pending", icon: "◷", message: "Your case is safely recorded and awaiting professional assessment." };
};
const getImageAnalysisId = (item) => {
  if (typeof item === "number" || /^\d+$/.test(String(item))) return String(item);
  if (!item || typeof item !== "object") return "";
  const id = first(item.id, item.image_analysis_id, item.imageAnalysisId);
  if (id !== "" && /^\d+$/.test(String(id))) return String(id);
  const candidate = first(item.image_url, item.imageUrl, item.url, item.image);
  const match = typeof candidate === "string" ? candidate.match(/\/api\/image-analyses\/(\d+)\/image\/?(?:[?#]|$)/) : null;
  return match ? match[1] : "";
};

const relationId = (value) => value && typeof value === "object" ? first(value.id, value.pk) : value;
const getPetId = (value) => relationId(first(value.pet, value.pet_id, value.petId, value.pet?.id));
const getLinkedCaseId = (value) => relationId(first(value.case, value.case_id, value.caseId, value.veterinary_case, value.veterinary_case_id, value.veterinaryCaseId));

// Mirrors the authenticated image list + image blob workflow already working in ImageAnalysis.jsx.
async function getImageRecords(token, signal) {
  const base = `${API}/image-analyses/`;
  let next = base;
  const visited = new Set();
  const records = [];
  while (next) {
    const url = new URL(next, base);
    const root = new URL(base);
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) throw new Error("Unexpected image pagination URL.");
    if (visited.has(url.href)) throw new Error("Image pagination loop detected.");
    visited.add(url.href);
    const response = await fetch(url.href, { headers: { Authorization: `Bearer ${token}` }, signal });
    if (!response.ok) throw new Error(`Image list: HTTP ${response.status}`);
    const body = await response.json();
    records.push(...(Array.isArray(body) ? body : Array.isArray(body.results) ? body.results : []));
    next = Array.isArray(body) ? null : body.next;
  }
  return records;
}

function ProtectedPhotoDiary({ images, petName, petId, caseId, refreshKey }) {
  const [photos, setPhotos] = useState([]);
  const [loadingPhotos, setLoadingPhotos] = useState(true);
  const [error, setError] = useState("");
  const [matchingNote, setMatchingNote] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const objectUrls = [];
    const token = sessionStorage.getItem("access_token");
    setPhotos([]);
    setError("");
    setMatchingNote("");
    if (!token) {
      setLoadingPhotos(false);
      setError("Please sign in again to view your protected pet photos.");
      return () => controller.abort();
    }
    setLoadingPhotos(true);
    (async () => {
      // The case serializer may contain IDs, nested objects or unrelated case-image IDs.
      // Use the authoritative image-analysis list to resolve actual image-analysis IDs.
      const all = await getImageRecords(token, controller.signal);
      const linkedIds = new Set((Array.isArray(images) ? images : [])
        .map(getImageAnalysisId).filter(Boolean).map(String));
      const explicitCase = all.filter((item) => {
        const linked = getLinkedCaseId(item);
        return linked !== "" && linked !== undefined && linked !== null && String(linked) === String(caseId);
      });
      const explicitIds = all.filter((item) => linkedIds.has(String(item.id)));
      const selected = new Map([...explicitCase, ...explicitIds].map((item) => [String(item.id), item]));

      // ImageAnalysis.jsx records always expose `pet`, but may not expose `case`.
      // Fall back to photos for this pet ONLY when no case-linked images can be resolved.
      // Do not fall back if the API supplies case relationships, which would mix cases.
      if (!selected.size && petId !== "" && petId !== undefined && petId !== null) {
        const hasCaseRelations = all.some((item) => getLinkedCaseId(item) !== "");
        if (!hasCaseRelations) {
          all.filter((item) => String(getPetId(item)) === String(petId))
            .forEach((item) => selected.set(String(item.id), item));
          if (selected.size) setMatchingNote("Showing images uploaded for this pet. The image API does not identify which case each photo belongs to.");
        }
      }
      const results = await Promise.allSettled([...selected.values()].map(async (item) => {
        const response = await fetch(`${API}/image-analyses/${encodeURIComponent(item.id)}/image/`, {
          headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Image ${item.id}: HTTP ${response.status}`);
        const blob = await response.blob();
        if (!blob.type.startsWith("image/")) throw new Error(`Image ${item.id} returned an unexpected file type.`);
        if (controller.signal.aborted) return null;
        const url = URL.createObjectURL(blob);
        objectUrls.push(url);
        return { id: item.id, url };
      }));
      if (controller.signal.aborted) return;
      setPhotos(results.filter((result) => result.status === "fulfilled" && result.value).map((result) => result.value));
      const failed = results.filter((result) => result.status === "rejected");
      if (failed.length) setError(`${failed.length} photo(s) could not be loaded. ${failed[0].reason?.message || ""}`);
    })().catch((err) => {
      if (!controller.signal.aborted) setError(err.message || "Unable to load pet photos.");
    }).finally(() => {
      if (!controller.signal.aborted) setLoadingPhotos(false);
    });
    return () => {
      controller.abort();
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images, petId, caseId, refreshKey]);

  if (loadingPhotos) return <div className="pocr-empty" role="status"><span>🐾</span><p>Fetching your pet's precious photos...</p></div>;
  return <>
    {photos.length ? <div className="pocr-gallery">{photos.map((photo, index) => (
      <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer" aria-label={`Open pet image ${index + 1}`}>
        <img src={photo.url} alt={`${petName} veterinary image ${index + 1}`} loading="lazy" />
        <span>Photo {index + 1} ↗</span>
      </a>
    ))}</div> : <div className="pocr-empty"><span>📷</span><p>{error || "No images linked to this case were found."}</p></div>}
    {photos.length > 0 && error && <p className="pocr-section-intro" role="status" style={{ marginTop: 12 }}>{error}</p>}
    {matchingNote && <p className="pocr-section-intro" style={{ marginTop: 12 }}>{matchingNote}</p>}
  </>;
}
const tokenAvailable = () => Boolean(sessionStorage.getItem("access_token"));

const safeImageUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";
  if (/^(https?:\/\/|blob:|data:image\/)/i.test(value)) return value;
  if (value.startsWith("/")) return `${new URL(API).origin}${value}`;
  return "";
};
async function getJSON(url, token, signal) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    signal,
  });
  if (!response.ok) throw new Error(response.status === 401 ? "Your session has expired. Please sign in again." : `Request failed (HTTP ${response.status}).`);
  return response.json();
}
async function fetchAllPrescriptions(token, signal) {
  const base = `${API}/prescriptions/`;
  const records = [];
  let next = base;
  const visited = new Set();
  while (next) {
    const url = new URL(next, base);
    const root = new URL(base);
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) throw new Error("Unexpected prescription pagination URL.");
    if (visited.has(url.href)) throw new Error("Prescription pagination loop.");
    visited.add(url.href);
    const data = await getJSON(url.href, token, signal);
    if (Array.isArray(data)) {
      records.push(...data);
      break;
    }
    if (!Array.isArray(data?.results)) throw new Error("Unexpected prescription response.");
    records.push(...data.results);
    next = data.next || null;
  }
  return records;
}
function Detail({ label, value }) {
  return <div className="pocr-detail"><span>{label}</span><strong>{text(value)}</strong></div>;
}
function Section({ icon, kicker, title, children, className = "" }) {
  return <section className={`pocr-panel ${className}`}><div className="pocr-section-head"><div className="pocr-section-icon">{icon}</div><div><span className="pocr-kicker">{kicker}</span><h2>{title}</h2></div></div>{children}</section>;
}
export default function PetOwnerCaseReport({ caseRecord = {}, onBack }) {
  const [record, setRecord] = useState(() => normalize(caseRecord));
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [caseError, setCaseError] = useState("");
  const [prescriptionError, setPrescriptionError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const caseId = getCaseId(caseRecord);
  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    setRecord(normalize(caseRecord));
    setPrescriptions([]);
    setImageFailed(false);
  }, [caseRecord]);

  useEffect(() => {
    if (caseId === null || caseId === undefined || caseId === "") {
      setCaseError("This case does not have an ID, so it cannot be refreshed.");
      return;
    }
    const controller = new AbortController();
    const token = sessionStorage.getItem("access_token");
    if (!token) {
      setCaseError("Please sign in again to view the latest case information.");
      return;
    }
    setLoading(true);
    setCaseError("");
    setPrescriptionError("");
    Promise.allSettled([
      getJSON(`${API}/cases/${encodeURIComponent(caseId)}/`, token, controller.signal),
      fetchAllPrescriptions(token, controller.signal),
    ]).then(([caseResult, prescriptionResult]) => {
      if (controller.signal.aborted) return;
      if (caseResult.status === "fulfilled") {
        setRecord(normalize({ ...caseRecord, ...caseResult.value }));
      } else {
        setCaseError("Could not refresh this case. Showing previously loaded information. " + (caseResult.reason?.message || ""));
      }
      if (prescriptionResult.status === "fulfilled") {
        setPrescriptions(prescriptionResult.value.filter((p) => String(prescriptionCaseId(p)) === String(caseId)));
      } else {
        setPrescriptions([]);
        setPrescriptionError("Prescriptions could not be loaded. Please try refreshing.");
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [caseId, caseRecord, refreshKey]);

  const pet = record.pet && typeof record.pet === "object" ? record.pet : {};
  const petName = text(first(record.petName, pet.petName, pet.name), "Your little companion");
  const species = String(first(record.species, pet.species, "other")).toLowerCase();
  const breed = text(first(record.breed, pet.breed), "Beloved companion");
  const status = getStatus(record.status);
  const symptoms = Array.isArray(record.symptoms) ? record.symptoms : [];
  const images = Array.isArray(record.images) ? record.images : EMPTY_IMAGES;
  const petId = getPetId(record);
  const ai = first(record.aiResult, record.ai_result, {});
  const clinical = first(record.clinicalAssessment, record.clinical_assessment);
  const notes = first(record.veterinarianNotes, record.veterinarian_notes);
  const veterinarian = text(first(record.veterinarianName, typeof record.veterinarian === "string" ? record.veterinarian : record.veterinarian?.name), "Awaiting assignment");
  const petPhoto = safeImageUrl(first(record.petImage, record.pet_image, pet.image_url, pet.imageUrl, pet.image));
  const heroPhoto = !imageFailed && petPhoto ? petPhoto : (PHOTOS[species] || PHOTOS.other);
  const aiImage = first(ai.imageAnalysis, ai.image_analysis, record.imageAnalysis);
  const aiSymptoms = first(ai.symptomAnalysis, ai.symptom_analysis, record.symptomAnalysis);
  const aiCombined = first(ai.combinedAssessment, ai.combined_assessment, record.combinedAssessment, record.aiSuggestion);
  const hasAI = Boolean(aiImage || aiSymptoms || aiCombined);
  const hasVetReview = Boolean(clinical || notes);

  return (
    <main className="pocr-page">
      <div className="pocr-bg-paw pocr-bg-paw-one" aria-hidden="true">🐾</div>
      <div className="pocr-bg-paw pocr-bg-paw-two" aria-hidden="true">🐾</div>
      <div className="pocr-shell">
        <nav className="pocr-topbar" aria-label="Case report navigation">
          <div className="pocr-brand"><span className="pocr-brand-icon">🐾</span><span><strong>Happy Paws</strong><small>YOUR PET'S CARE JOURNEY</small></span></div>
          <div className="pocr-actions">
            <button type="button" className="pocr-button pocr-button-outline" onClick={onBack}>← <span>Case History</span></button>
            <button type="button" className="pocr-button pocr-button-solid" onClick={refresh} disabled={loading} aria-busy={loading}>↻ {loading ? "Refreshing..." : "Refresh Status"}</button>
          </div>
        </nav>

        <header className="pocr-hero">
          <div className="pocr-hero-decoration pocr-hero-decoration-one" aria-hidden="true" />
          <div className="pocr-hero-decoration pocr-hero-decoration-two" aria-hidden="true" />
          <div className="pocr-hero-copy">
            <span className="pocr-eyebrow">✦ A LITTLE LOVE, A LOT OF CARE ✦</span>
            <h1>{petName}'s <em>care story.</em> <span className="pocr-heart" aria-hidden="true">♡</span></h1>
            <p>Every symptom, every update, every step toward feeling better — all in one happy place.</p>
            <div className="pocr-hero-pills">
              <span className={`pocr-status pocr-status-${status.tone}`}><span>{status.icon}</span> {status.label}</span>
              <span className="pocr-case-number">CASE-{String(caseId ?? "PENDING").padStart(6, "0")}</span>
            </div>
            <div className="pocr-hero-petline">🐾 {species.charAt(0).toUpperCase() + species.slice(1)} <span>•</span> {breed}</div>
          </div>
          <div className="pocr-hero-visual">
            <div className="pocr-photo-halo" />
            <div className="pocr-photo-wrap"><img src={heroPhoto} alt={`${petName}, your ${species}`} onError={() => setImageFailed(true)} /></div>
            <span className="pocr-float pocr-float-heart" aria-hidden="true">💚</span>
            <span className="pocr-float pocr-float-paw" aria-hidden="true">🐾</span>
            <span className="pocr-photo-label">♡ Loved & cared for</span>
          </div>
        </header>

        {(caseError || prescriptionError) && <div className="pocr-alert" role="alert">{caseError && <p>{caseError}</p>}{prescriptionError && <p>{prescriptionError}</p>}</div>}
        <div className="pocr-status-banner"><span className="pocr-status-banner-icon">{status.tone === "complete" ? "🎉" : "💌"}</span><div><strong>{status.tone === "complete" ? "A care milestone reached!" : "We're keeping track of every little step."}</strong><p>{status.message}</p></div><span className="pocr-banner-sparkle" aria-hidden="true">✦</span></div>

        <div className="pocr-summary-grid">
          <div className="pocr-summary-card"><span className="pocr-summary-emoji">📅</span><span>Submitted on</span><strong>{formatDate(record.createdAt)}</strong></div>
          <div className="pocr-summary-card"><span className="pocr-summary-emoji">🩺</span><span>Veterinary professional</span><strong>{veterinarian}</strong></div>
          <div className="pocr-summary-card"><span className="pocr-summary-emoji">🌿</span><span>Case status</span><strong>{status.label}</strong></div>
        </div>

        <div className="pocr-content-grid">
          <div className="pocr-main-column">
            <Section icon="🩺" kicker="THE FIRST CHAPTER" title="Symptoms & observations">
              <p className="pocr-section-intro">The details you shared about {petName}'s health.</p>
              {record.chiefComplaint || record.chief_complaint ? <div className="pocr-soft-note"><strong>Reason for visit</strong><p>{text(first(record.chiefComplaint, record.chief_complaint))}</p></div> : null}
              {symptoms.length ? <div className="pocr-symptoms">{symptoms.map((symptom, index) => <div className="pocr-symptom" key={index}><span>✿</span>{text(typeof symptom === "string" ? symptom.replace(/_/g, " ") : first(symptom.name, symptom.symptom, symptom.title), "Recorded symptom")}</div>)}</div> : <div className="pocr-empty"><span>🌼</span><p>No symptoms are listed for this case yet.</p></div>}
            </Section>

            <Section icon="📸" kicker="A PICTURE TELLS A STORY" title="Photo diary">
              <p className="pocr-section-intro">Images submitted with this case, when available.</p>
              <ProtectedPhotoDiary images={images} petName={petName} petId={petId} caseId={caseId} refreshKey={refreshKey} />
            </Section>

            <Section icon="✨" kicker="PRELIMINARY INSIGHTS" title="AI-assisted observations">
              <p className="pocr-section-intro">Helpful preliminary information, never a confirmed diagnosis.</p>
              {hasAI ? <div className="pocr-info-grid"><Detail label="Image analysis" value={aiImage} /><Detail label="Symptom analysis" value={aiSymptoms} /><div className="pocr-info-wide"><Detail label="Combined assessment" value={aiCombined} /></div></div> : <div className="pocr-empty"><span>🔎</span><p>No AI-assisted findings have been recorded for this case.</p></div>}
              <div className="pocr-disclaimer">✦ AI suggestions support, but do not replace, professional veterinary judgment.</div>
            </Section>

            <Section icon="👩‍⚕️" kicker="A PROFESSIONAL'S CARE" title="Veterinary assessment">
              {hasVetReview ? <div className="pocr-info-grid"><Detail label="Clinical assessment" value={clinical} /><Detail label="Veterinarian notes" value={notes} /></div> : <div className="pocr-awaiting"><span className="pocr-awaiting-emoji">💌</span><h3>Good things take a little care.</h3><p>Your veterinarian's assessment hasn't been recorded yet. Come back soon to check for updates.</p></div>}
              {record.reviewedAt && <p className="pocr-review-date">Last reviewed: {formatDate(record.reviewedAt)}</p>}
            </Section>

            <Section icon="💊" kicker="THE ROAD TO RECOVERY" title="Prescriptions & treatment">
              {loading && prescriptions.length === 0 ? <p className="pocr-section-intro">Checking your prescription records...</p> : prescriptions.length ? <div className="pocr-prescriptions">{prescriptions.map((prescription, index) => <article className="pocr-prescription" key={prescription.id ?? index}><div className="pocr-prescription-heading"><span>💊</span><div><small>MEDICATION {index + 1}</small><h3>{text(first(prescription.medication, prescription.medicine), "Medication")}</h3></div></div><div className="pocr-info-grid"><Detail label="Dosage" value={prescription.dosage} /><Detail label="Frequency" value={prescription.frequency} /><Detail label="Duration" value={prescription.duration} /><Detail label="Instructions" value={first(prescription.instructions, prescription.treatmentInstructions)} /></div></article>)}</div> : <div className="pocr-empty"><span>🌷</span><p>{prescriptionError ? "Prescription information is temporarily unavailable." : "No prescription is currently recorded for this case."}</p></div>}
            </Section>
          </div>
          <aside className="pocr-side-column">
            <div className="pocr-side-card pocr-side-care"><span className="pocr-side-emoji">💚</span><h3>Every little paw matters.</h3><p>All of {petName}'s important case updates are collected here, ready whenever you need them.</p><div className="pocr-side-paws" aria-hidden="true">🐾 🐾 🐾</div></div>
            <div className="pocr-side-card"><span className="pocr-side-kicker">YOUR CARE CHECKLIST</span><div className="pocr-checkline"><span>✓</span> Case submitted</div><div className="pocr-checkline"><span>{veterinarian === "Awaiting assignment" ? "◷" : "✓"}</span> Veterinarian assigned</div><div className="pocr-checkline"><span>{hasVetReview ? "✓" : "◷"}</span> Clinical assessment</div><div className="pocr-checkline"><span>{prescriptions.length ? "✓" : "—"}</span> Prescription, if needed</div><p className="pocr-side-hint">A prescription isn't required for every completed case.</p></div>
            <div className="pocr-side-card pocr-side-refresh"><span className="pocr-side-emoji">🌼</span><h3>Checking for updates?</h3><p>Tap refresh to see the latest information saved by your veterinary team.</p><button type="button" onClick={refresh} disabled={loading} className="pocr-button pocr-button-solid">{loading ? "Checking..." : "↻ Check for Updates"}</button></div>
          </aside>
        </div>

        <footer className="pocr-footer"><span>🐾 Happy Paws</span><p>Made with care for the companions who make life brighter. ♡</p><small>This report is read-only. For medical decisions, consult your veterinarian.</small></footer>
      </div>
    </main>
  );
}
