import React, { useEffect, useMemo, useRef, useState } from "react";
import "./SubmitVeterinaryCase.css";

const BASE = "http://127.0.0.1:8000/api/";
const VETERINARIANS_ENDPOINT = "auth/veterinarians/";

async function api(path, options = {}) {
  const token = sessionStorage.getItem("access_token");
  if (!token) throw new Error("Your session has expired. Please log in again.");

  const response = await fetch(new URL(path, BASE), {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof data?.detail === "string"
        ? data.detail
        : data && typeof data === "object"
          ? Object.entries(data)
              .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`)
              .join("; ")
          : `Request failed (${response.status})`;
    throw new Error(message || `Request failed (${response.status})`);
  }
  return data;
}

async function getAll(path, signal) {
  const results = [];
  let next = new URL(path, BASE).href;
  const seen = new Set();
  const base = new URL(BASE);

  while (next) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const url = new URL(next, BASE);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
      throw new Error("Unexpected API pagination address.");
    }
    if (seen.has(url.href)) throw new Error("Pagination loop detected.");
    seen.add(url.href);
    const relative = url.pathname.slice(base.pathname.length) + url.search;
    const data = await api(relative, { signal });
    if (Array.isArray(data)) {
      results.push(...data);
      break;
    }
    if (!Array.isArray(data?.results)) throw new Error("Unexpected API response.");
    results.push(...data.results);
    next = data.next ? new URL(data.next, BASE).href : null;
  }
  return results;
}

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString("en-GB");
}

function symptomLabel(record) {
  return (Array.isArray(record.symptoms) ? record.symptoms : [])
    .map((s) => (typeof s === "string" ? s : s?.name || s?.symptom || ""))
    .filter(Boolean)
    .join(", ") || "Symptom record";
}

function veterinarianName(vet) {
  const name = [vet.first_name ?? vet.firstName, vet.last_name ?? vet.lastName]
    .filter(Boolean).join(" ").trim();
  return vet.full_name || vet.fullName || name || vet.username || `Veterinarian #${vet.id}`;
}

function normalizeVet(vet) {
  return {
    id: vet.id,
    name: veterinarianName(vet),
    specialty: vet.specialty || vet.specialization || "Veterinary professional",
    email: vet.email || "",
  };
}

export default function SubmitVeterinaryCase({ pets = [], onBack, onSubmitted }) {
  const [petId, setPetId] = useState("");
  const [symptoms, setSymptoms] = useState([]);
  const [images, setImages] = useState([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [complaint, setComplaint] = useState("");
  const [veterinarians, setVeterinarians] = useState([]);
  const [vetId, setVetId] = useState("");
  const [vetQuery, setVetQuery] = useState("");
  const [vetOpen, setVetOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [activeOption, setActiveOption] = useState(0);
  const dropdownRef = useRef(null);
  const submitLock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    Promise.all([
      getAll("symptoms/", controller.signal),
      getAll("image-analyses/", controller.signal),
      getAll(VETERINARIANS_ENDPOINT, controller.signal),
    ])
      .then(([symptomData, imageData, vetData]) => {
        if (!active) return;
        setSymptoms(symptomData);
        setImages(imageData);
        // Backend must return verified veterinarian accounts only.
        setVeterinarians(vetData.filter((v) => v.id != null).map(normalizeVet));
      })
      .catch((e) => {
        if (active && e.name !== "AbortError") setError(e.message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, []);

  useEffect(() => {
    function closeOutside(event) {
      if (!dropdownRef.current?.contains(event.target)) setVetOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  const filteredSymptoms = useMemo(
    () => symptoms.filter((r) => String(r.petId ?? r.pet?.id ?? r.pet) === String(petId)),
    [symptoms, petId]
  );
  const filteredImages = useMemo(
    () => images.filter((r) => String(r.petId ?? r.pet?.id ?? r.pet) === String(petId)),
    [images, petId]
  );
  const matchingVets = useMemo(() => {
    const query = vetQuery.trim().toLowerCase();
    return veterinarians.filter((v) =>
      `${v.name} ${v.specialty} ${v.email}`.toLowerCase().includes(query)
    );
  }, [veterinarians, vetQuery]);
  const selectedVet = veterinarians.find((v) => String(v.id) === String(vetId));
  const selectedPet = pets.find((p) => String(p.id) === String(petId));

  function toggle(id, setter) {
    setter((old) => old.some((value) => String(value) === String(id))
      ? old.filter((value) => String(value) !== String(id))
      : [...old, id]);
  }

  function selectVet(vet) {
    setVetId(String(vet.id));
    setVetQuery("");
    setVetOpen(false);
    setActiveOption(0);
    setError("");
  }

  function onVetKeyDown(event) {
    if (event.key === "Escape") {
      setVetOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setVetOpen(true);
      setActiveOption((current) => matchingVets.length
        ? (current + (event.key === "ArrowDown" ? 1 : -1) + matchingVets.length) % matchingVets.length
        : 0);
    }
    if (event.key === "Enter" && vetOpen && matchingVets.length) {
      event.preventDefault();
      selectVet(matchingVets[activeOption] || matchingVets[0]);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (submitLock.current) return;
    setError("");
    if (!petId) return setError("Please select a pet.");
    if (!selectedSymptoms.length && !selectedImages.length)
      return setError("Select at least one saved symptom record or uploaded image.");
    if (!vetId || !selectedVet) return setError("Please select a verified veterinarian.");

    submitLock.current = true;
    setSaving(true);
    try {
      const created = await api("cases/", {
        method: "POST",
        body: JSON.stringify({
          petId: Number(petId),
          symptomRecordIds: selectedSymptoms.map(Number),
          imageAnalysisIds: selectedImages.map(Number),
          chiefComplaint: complaint.trim(),
          veterinarianId: Number(vetId),
        }),
      });
      setSuccess({ ...created, selectedVeterinarianName: selectedVet.name });
      onSubmitted?.(created);
    } catch (e) {
      setError(e.message);
    } finally {
      submitLock.current = false;
      setSaving(false);
    }
  }

  const canSubmit = !loading && !saving && !!petId && !!vetId &&
    (selectedSymptoms.length > 0 || selectedImages.length > 0);

  return (
    <div className="svc-page">
      <div className="svc-shell">
        <button type="button" className="svc-back" onClick={onBack}>← Back to Dashboard</button>
        <header className="svc-heading">
          <span className="svc-eyebrow">🐾 HAPPY PAWS · VETERINARY CARE</span>
          <h1>Submit a Veterinary Case</h1>
          <p>Share your pet's symptoms and images with the verified veterinarian you choose.</p>
        </header>

        {success ? (
          <section className="svc-panel svc-success" role="status">
            <div className="svc-success-icon" aria-hidden="true">✓</div>
            <h2>Case submitted successfully!</h2>
            <p>Case <strong>#{success.id}</strong> was submitted for <strong>{selectedPet?.name || "your pet"}</strong>.</p>
            <p>Selected veterinarian: <strong>{success.selectedVeterinarianName}</strong></p>
            <p>Status: <strong>{success.status || "Pending Review"}</strong></p>
            <p className="svc-hint">Your veterinarian can now review the case once the backend assignment is saved.</p>
            <button type="button" className="svc-primary" onClick={onBack}>Return to Dashboard →</button>
          </section>
        ) : (
          <form className="svc-panel" onSubmit={submit} noValidate>
            {error && <div className="svc-error" role="alert">{error}</div>}
            <label className="svc-field">
              <span>1. Select your pet <span aria-hidden="true">*</span></span>
              <select value={petId} onChange={(e) => {
                setPetId(e.target.value);
                setSelectedSymptoms([]);
                setSelectedImages([]);
                setError("");
              }} required disabled={saving}>
                <option value="">Choose a registered pet</option>
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>{pet.name} ({pet.species})</option>
                ))}
              </select>
            </label>
            {!pets.length && <p className="svc-hint">No pets found. Add a pet in My Pets first.</p>}

            <section className="svc-section" aria-labelledby="svc-symptom-heading">
              <h2 id="svc-symptom-heading">2. Select saved symptom records</h2>
              <p>Select any records you want the veterinarian to consider.</p>
              {loading ? <p className="svc-hint">Loading symptom records…</p>
                : !petId ? <p className="svc-hint">Choose a pet first.</p>
                : !filteredSymptoms.length ? <p className="svc-hint">No symptom records saved for this pet. Add them from Symptom Data.</p>
                : filteredSymptoms.map((record) => (
                  <label className="svc-option" key={record.id}>
                    <input type="checkbox" disabled={saving}
                      checked={selectedSymptoms.some((id) => String(id) === String(record.id))}
                      onChange={() => toggle(record.id, setSelectedSymptoms)} />
                    <span><strong>{symptomLabel(record)}</strong>
                      <small>{record.severity || "Severity not recorded"} · {formatDate(record.createdAt ?? record.created_at)}</small>
                    </span>
                  </label>
                ))}
            </section>

            <section className="svc-section" aria-labelledby="svc-image-heading">
              <h2 id="svc-image-heading">3. Select uploaded images</h2>
              <p>Images must already have been uploaded through Image Analysis.</p>
              {loading ? <p className="svc-hint">Loading images…</p>
                : !petId ? <p className="svc-hint">Choose a pet first.</p>
                : !filteredImages.length ? <p className="svc-hint">No images saved for this pet. Upload one from Image Analysis.</p>
                : filteredImages.map((record) => (
                  <label className="svc-option" key={record.id}>
                    <input type="checkbox" disabled={saving}
                      checked={selectedImages.some((id) => String(id) === String(record.id))}
                      onChange={() => toggle(record.id, setSelectedImages)} />
                    <span><strong>{record.original_filename || `Image #${record.id}`}</strong>
                      <small>Analysis: {record.status || "Pending"} · {formatDate(record.created_at ?? record.createdAt)}</small>
                    </span>
                  </label>
                ))}
            </section>

            <label className="svc-field">
              <span>4. Chief complaint / reason for consultation</span>
              <textarea rows={4} maxLength={2000} value={complaint} disabled={saving}
                onChange={(e) => setComplaint(e.target.value)}
                placeholder="Describe what concerns you about your pet, when it started, and any changes you've noticed..." />
              <small className="svc-character-count">{complaint.length} / 2000 characters</small>
            </label>

            <section className="svc-section svc-vet-section" aria-labelledby="svc-vet-heading">
              <div className="svc-vet-heading-row">
                <div>
                  <h2 id="svc-vet-heading">5. Choose your veterinarian <span aria-hidden="true">*</span></h2>
                  <p>Search and select a verified veterinarian to receive this case.</p>
                </div>
                <span className="svc-vet-icon" aria-hidden="true">🩺</span>
              </div>
              <div className="svc-vet-combobox" ref={dropdownRef}>
                <label className="svc-vet-search-label" htmlFor="svc-vet-search">Search veterinarians</label>
                <div className="svc-vet-input-wrap">
                  <span aria-hidden="true">⌕</span>
                  <input id="svc-vet-search" type="text" role="combobox"
                    aria-autocomplete="list" aria-expanded={vetOpen}
                    aria-controls="svc-vet-options"
                    aria-activedescendant={vetOpen && matchingVets.length ? `svc-vet-option-${matchingVets[activeOption]?.id}` : undefined}
                    placeholder={selectedVet ? selectedVet.name : "Search by veterinarian name or specialty..."}
                    value={vetQuery} disabled={loading || saving || !veterinarians.length}
                    onChange={(e) => {
                      setVetQuery(e.target.value);
                      setVetOpen(true);
                      setActiveOption(0);
                    }}
                    onFocus={() => setVetOpen(true)} onKeyDown={onVetKeyDown} />
                  <button type="button" className="svc-vet-toggle"
                    disabled={loading || saving || !veterinarians.length}
                    aria-label={vetOpen ? "Close veterinarian list" : "Open veterinarian list"}
                    onClick={() => setVetOpen((open) => !open)}>{vetOpen ? "▴" : "▾"}</button>
                </div>
                {vetOpen && !loading && (
                  <div className="svc-vet-options" id="svc-vet-options" role="listbox" aria-label="Verified veterinarians">
                    {matchingVets.length ? matchingVets.map((vet, index) => (
                      <button type="button" role="option" key={vet.id}
                        id={`svc-vet-option-${vet.id}`}
                        aria-selected={String(vet.id) === String(vetId)}
                        className={`svc-vet-option ${index === activeOption ? "is-active" : ""}`}
                        onMouseEnter={() => setActiveOption(index)}
                        onClick={() => selectVet(vet)}>
                        <span className="svc-vet-avatar" aria-hidden="true">🩺</span>
                        <span className="svc-vet-option-copy"><strong>{vet.name}</strong><small>{vet.specialty}</small></span>
                        {String(vet.id) === String(vetId) && <span className="svc-vet-check" aria-hidden="true">✓</span>}
                      </button>
                    )) : <p className="svc-vet-empty">No matching veterinarians found.</p>}
                  </div>
                )}
              </div>
              {loading ? <p className="svc-hint">Loading verified veterinarians…</p>
                : !veterinarians.length ? <p className="svc-hint" role="status">No verified veterinarians are available. Please try again later.</p>
                : <p className="svc-hint">{veterinarians.length} verified veterinarian{veterinarians.length !== 1 ? "s" : ""} available.</p>}
              {selectedVet && (
                <div className="svc-vet-selected" role="status">
                  <span className="svc-vet-avatar" aria-hidden="true">🩺</span>
                  <div><strong>{selectedVet.name}</strong><small>{selectedVet.specialty} · Selected veterinarian</small></div>
                  <button type="button" disabled={saving} aria-label="Remove selected veterinarian"
                    onClick={() => { setVetId(""); setVetQuery(""); setVetOpen(false); }}>✕</button>
                </div>
              )}
            </section>

            <p className="svc-hint svc-care-notice">AI diagnosis is not yet available. This submission is for professional veterinary review, not emergency care.</p>
            <button type="submit" className="svc-primary" disabled={!canSubmit}>
              {saving ? "Submitting your case…" : "Submit Veterinary Case →"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
