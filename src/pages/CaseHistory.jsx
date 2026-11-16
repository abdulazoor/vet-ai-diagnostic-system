
import React, { useEffect, useMemo, useState } from "react";
import CaseHistoryCard from "../components/CaseHistoryCard";
import "./CaseHistory.css";

// =====================================================
// PREMIUM PET PHOTOGRAPHY
// =====================================================

const PHOTOS = {
  hero: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1000&q=85",
  cat: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=400&q=85",
  rabbit: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=400&q=85",
  bird: "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=400&q=85",
};

const STATUS_OPTIONS = [
  "Pending Review",
  "Under Review",
  "Treatment Recommended",
  "Completed",
  "Cancelled",
];

const petNameOf = (record) =>
  record?.petName ||
  record?.pet?.petName ||
  record?.pet?.name ||
  "";

const symptomName = (symptom) =>
  typeof symptom === "string"
    ? symptom
    : symptom?.name ||
      symptom?.symptom ||
      symptom?.title ||
      "";

// =====================================================
// SECURE OWNER PRESCRIPTION LOADING
// =====================================================

const PRESCRIPTIONS_URL = "http://127.0.0.1:8000/api/prescriptions/";

const prescriptionCaseId = (item) => {
  const value =
    item?.caseId ??
    item?.case_id ??
    item?.veterinary_case_id ??
    item?.veterinaryCaseId ??
    item?.veterinary_case ??
    item?.case;
  return value && typeof value === "object" ? value.id : value;
};

const sameId = (left, right) =>
  left != null && right != null && String(left) === String(right);

const extractApiError = (data, status) => {
  if (typeof data?.detail === "string") return data.detail;
  if (data && typeof data === "object") {
    const message = Object.entries(data)
      .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`)
      .join("; ");
    if (message) return message;
  }
  return `Unable to load prescriptions (HTTP ${status}).`;
};

async function fetchOwnerPrescriptions(signal) {
  const token = sessionStorage.getItem("access_token");
  if (!token) throw new Error("Your session has expired. Please log in again.");

  const base = new URL(PRESCRIPTIONS_URL);
  let next = base.href;
  const seen = new Set();
  const items = [];

  while (next) {
    const url = new URL(next, base);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
      throw new Error("The server returned an unsafe prescription pagination URL.");
    }
    if (seen.has(url.href)) throw new Error("The prescription API returned a pagination loop.");
    seen.add(url.href);

    const response = await fetch(url.href, {
      signal,
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(extractApiError(data, response.status));

    if (Array.isArray(data)) {
      items.push(...data);
      next = null;
    } else if (data && Array.isArray(data.results)) {
      items.push(...data.results);
      next = data.next || null;
    } else {
      throw new Error("Unexpected prescription API response format.");
    }
  }

  return items;
}

const prescriptionFields = [
  ["Medication", "medication"],
  ["Dosage", "dosage"],
  ["Frequency", "frequency"],
  ["Duration", "duration"],
  ["Treatment instructions", "instructions"],
];

function OwnerPrescriptionPanel({ prescriptions, caseId }) {
  const [expanded, setExpanded] = useState(false);
  if (!prescriptions.length) return null;

  return (
    <section
      aria-label={`Prescriptions for case ${caseId}`}
      style={{
        marginTop: 12,
        padding: "18px 20px",
        border: "1px solid #d7e9dd",
        borderRadius: 20,
        background: "#f7fcf8",
        boxShadow: "0 5px 18px rgba(20, 80, 52, 0.04)",
      }}
    >
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          border: 0,
          background: "transparent",
          color: "#205c43",
          fontWeight: 800,
          fontSize: 15,
          textAlign: "left",
          cursor: "pointer",
        }}
      >
        <span>💊 Veterinary Prescription{prescriptions.length === 1 ? "" : "s"} ({prescriptions.length})</span>
        <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>

      {expanded && (
        <div style={{ display: "grid", gap: 14, marginTop: 16 }}>
          {prescriptions.map((prescription, index) => (
            <article
              key={prescription.id ?? index}
              style={{
                padding: 16,
                borderRadius: 14,
                background: "#fff",
                border: "1px solid #e2ece5",
                overflowWrap: "anywhere",
              }}
            >
              <div style={{ fontWeight: 800, color: "#235c45", marginBottom: 12 }}>
                Prescription {index + 1}
              </div>
              <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
                {prescriptionFields.map(([label, key]) => (
                  <div key={key} style={key === "instructions" ? { gridColumn: "1 / -1" } : undefined}>
                    <dt style={{ fontSize: 12, fontWeight: 700, color: "#688575", marginBottom: 4 }}>{label}</dt>
                    <dd style={{ margin: 0, whiteSpace: "pre-wrap", color: "#244938", fontWeight: 600 }}>
                      {prescription[key] || "Not provided"}
                    </dd>
                  </div>
                ))}
              </dl>
              {(prescription.created_at || prescription.createdAt) && (
                <p style={{ fontSize: 12, color: "#668273", marginBottom: 0 }}>
                  Issued: {new Date(prescription.created_at || prescription.createdAt).toLocaleString()}
                </p>
              )}
            </article>
          ))}
          <p style={{ margin: 0, color: "#637d6d", fontSize: 12 }}>
            Follow the prescribing veterinarian's instructions. Contact your veterinarian if anything is unclear.
          </p>
        </div>
      )}
    </section>
  );
}

// =====================================================
// CASE HISTORY PAGE
// =====================================================

export default function CaseHistory({
  caseRecords = [],
  onViewCase,
  onBack,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [petFilter, setPetFilter] = useState("All");

  const [prescriptions, setPrescriptions] = useState([]);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(true);
  const [prescriptionsError, setPrescriptionsError] = useState("");
  const [prescriptionsRefresh, setPrescriptionsRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setPrescriptionsLoading(true);
    setPrescriptionsError("");
    fetchOwnerPrescriptions(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setPrescriptions(items);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPrescriptions([]);
          setPrescriptionsError(error.message || "Unable to load prescriptions.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setPrescriptionsLoading(false);
      });
    return () => controller.abort();
  }, [prescriptionsRefresh]);

  const prescriptionsByCase = useMemo(() => {
    const grouped = new Map();
    for (const item of prescriptions) {
      const id = prescriptionCaseId(item);
      if (id == null) continue;
      const key = String(id);
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(item);
    }
    return grouped;
  }, [prescriptions]);



  const records = Array.isArray(caseRecords)
    ? caseRecords
    : [];

  // =====================================================
  // AVAILABLE PETS
  // =====================================================

  const petNames = useMemo(
    () =>
      [
        ...new Set(
          records.map(petNameOf).filter(Boolean)
        ),
      ].sort(),
    [records]
  );

  // =====================================================
  // SEARCH AND FILTERING
  // =====================================================

  const filteredCases = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return records.filter((record) => {
      const pet = record?.pet || {};

      const searchableText = [
        petNameOf(record),
        record?.species || pet.species,
        record?.breed || pet.breed,
        record?.diagnosis,
        record?.clinicalAssessment,
        record?.aiSuggestion,
        record?.aiResult?.condition,
        record?.veterinarianName,
        typeof record?.veterinarian === "string"
          ? record.veterinarian
          : record?.veterinarian?.name,
        ...(Array.isArray(record?.symptoms)
          ? record.symptoms.map(symptomName)
          : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        (record?.status || "Pending Review") ===
          statusFilter;

      const matchesPet =
        petFilter === "All" ||
        petNameOf(record) === petFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPet
      );
    });
  }, [
    records,
    searchTerm,
    statusFilter,
    petFilter,
  ]);

  // =====================================================
  // STATISTICS
  // =====================================================

  const stats = useMemo(
    () => ({
      total: records.length,

      completed: records.filter(
        (record) => record?.status === "Completed"
      ).length,

      reviewing: records.filter(
        (record) =>
          !record?.status ||
          ["Pending Review", "Under Review"].includes(
            record.status
          )
      ).length,

      treatment: records.filter(
        (record) =>
          record?.status === "Treatment Recommended"
      ).length,
    }),
    [records]
  );

  const hasFilters = Boolean(
    searchTerm ||
    statusFilter !== "All" ||
    petFilter !== "All"
  );

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setPetFilter("All");
  };

  const statistics = [
    {
      icon: "📋",
      label: "Total Cases",
      value: stats.total,
      tone: "mint",
      hint: "Your health records",
    },
    {
      icon: "✓",
      label: "Completed",
      value: stats.completed,
      tone: "sage",
      hint: "Care journeys finished",
    },
    {
      icon: "🔎",
      label: "Under Review",
      value: stats.reviewing,
      tone: "peach",
      hint: "Awaiting professional review",
    },
    {
      icon: "💊",
      label: "Treatment",
      value: stats.treatment,
      tone: "lavender",
      hint: "Recommendations shared",
    },
  ];

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <main className="ch-page">
      <div className="ch-shell">

        {/* ==========================================
            TOP NAVIGATION
        ========================================== */}

        <header className="ch-topbar">
          <div className="ch-brand">
            <span className="ch-brand-mark">
              🐾
            </span>

            <span>
              <strong>Happy Paws</strong>
              <small>YOUR PET HEALTH JOURNEY</small>
            </span>
          </div>

          {typeof onBack === "function" && (
            <button
              type="button"
              className="ch-back"
              onClick={onBack}
            >
              <span aria-hidden="true">←</span>
              Back to Dashboard
            </button>
          )}
        </header>

        {/* ==========================================
            ANIMATED HERO SECTION
        ========================================== */}

        <section
          className="ch-hero"
          aria-labelledby="ch-heading"
        >
          <div className="ch-hero-copy">

            <span className="ch-eyebrow">
              <span className="ch-live-dot" />
              YOUR PET'S HEALTH, ALL IN ONE PLACE
            </span>

            <h1 id="ch-heading">
              Every paw has
              <br />
              <em>a story.</em>{" "}
              <span aria-hidden="true">🐾</span>
            </h1>

            <p>
              Keep every veterinary visit, assessment,
              and care milestone together. A little
              history, a lot of love.
            </p>

            <div className="ch-hero-foot">
              <span className="ch-hero-icon">
                ♡
              </span>

              <span>
                Thoughtful care for every companion
              </span>
            </div>
          </div>

          <div
            className="ch-hero-art"
            aria-hidden="true"
          >
            <div className="ch-hero-ring" />

            <div className="ch-hero-ring ch-hero-ring-two" />

            <img
              className="ch-hero-dog"
              src={PHOTOS.hero}
              alt=""
            />

            <span className="ch-float ch-float-paw">
              🐾
            </span>

            <span className="ch-float ch-float-heart">
              💚
            </span>

            <div className="ch-hero-sticker">
              <span>✦</span>
              Loved & cared for
            </div>
          </div>
        </section>

        {/* ==========================================
            ANIMATED STATISTICS
        ========================================== */}

        <section
          className="ch-stats"
          aria-label="Case history statistics"
        >
          {statistics.map((item) => (
            <article
              className={`ch-stat ch-${item.tone}`}
              key={item.label}
            >
              <span className="ch-stat-icon">
                {item.icon}
              </span>

              <div>
                <p>{item.label}</p>
                <strong>{item.value}</strong>
                <small>{item.hint}</small>
              </div>
            </article>
          ))}
        </section>

        {/* ==========================================
            PREVIOUS CASE RECORDS
        ========================================== */}

        <section
          className="ch-records"
          aria-labelledby="ch-records-heading"
        >

          <div className="ch-section-heading">
            <div>
              <span className="ch-kicker">
                ✦ YOUR CARE ARCHIVE
              </span>

              <h2 id="ch-records-heading">
                Previous Cases{" "}
                <span aria-hidden="true">🌿</span>
              </h2>

              <p>
                All the little details that make
                a big difference.
              </p>
            </div>

            <span className="ch-count">
              {filteredCases.length}{" "}
              {filteredCases.length === 1
                ? "record"
                : "records"}
            </span>
          </div>

          {/* ======================================
              SEARCH AND FILTER TOOLBAR
          ====================================== */}

          <div className="ch-toolbar">

            <label className="ch-search">
              <span aria-hidden="true">⌕</span>

              <span className="ch-sr-only">
                Search case history
              </span>

              <input
                type="search"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search pets, symptoms, assessments..."
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </label>

            <label className="ch-select">
              <span>Status</span>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="All">
                  All statuses
                </option>

                {STATUS_OPTIONS.map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="ch-select">
              <span>Pet</span>

              <select
                value={petFilter}
                onChange={(event) =>
                  setPetFilter(event.target.value)
                }
              >
                <option value="All">
                  All pets
                </option>

                {petNames.map((name) => (
                  <option
                    key={name}
                    value={name}
                  >
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* ======================================
              ACTIVE FILTERS
          ====================================== */}

          {hasFilters && (
            <div className="ch-active-filters">

              <span>Active filters</span>

              {searchTerm && (
                <span className="ch-filter-chip">
                  Search: {searchTerm}
                </span>
              )}

              {statusFilter !== "All" && (
                <span className="ch-filter-chip">
                  {statusFilter}
                </span>
              )}

              {petFilter !== "All" && (
                <span className="ch-filter-chip">
                  {petFilter}
                </span>
              )}

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear all ×
              </button>

            </div>
          )}

          {/* ======================================
              CASE CARDS
          ====================================== */}

          {prescriptionsLoading && (
            <p role="status" style={{ color: "#527965", margin: "12px 0" }}>
              Checking for veterinary prescriptions…
            </p>
          )}
          {prescriptionsError && (
            <div role="alert" style={{ padding: 14, margin: "12px 0", borderRadius: 12, background: "#fff5ef", color: "#923f30" }}>
              Prescriptions could not be loaded: {prescriptionsError}{" "}
              <button type="button" onClick={() => setPrescriptionsRefresh((value) => value + 1)}>
                Retry
              </button>
            </div>
          )}
          {!prescriptionsLoading && !prescriptionsError && (
            <div style={{ textAlign: "right", marginBottom: 12 }}>
              <button type="button" onClick={() => setPrescriptionsRefresh((value) => value + 1)}
                style={{ border: "1px solid #cfe4d7", borderRadius: 10, background: "#fff", color: "#24634a", padding: "8px 12px", cursor: "pointer" }}>
                ↻ Refresh prescriptions
              </button>
            </div>
          )}

          {filteredCases.length > 0 ? (
            <div className="ch-grid">

              {filteredCases.map((record, index) => {
                const matched = prescriptionsByCase.get(String(record?.id)) || [];
                // Preserve all existing case fields and enrich only after the
                // authenticated prescription request has succeeded.
                const enrichedRecord = prescriptionsLoading || prescriptionsError
                  ? record
                  : {
                      ...record,
                      prescriptions: matched,
                      prescription: matched[0] ?? null,
                      hasPrescription: matched.length > 0,
                    };
                return (
                  <div key={record?.id ?? `record-${index}`} style={{ minWidth: 0 }}>
                    <CaseHistoryCard
                      caseRecord={enrichedRecord}
                      onView={
                        typeof onViewCase === "function"
                          ? onViewCase
                          : undefined
                      }
                    />
                    <OwnerPrescriptionPanel
                      caseId={record?.id}
                      prescriptions={matched}
                    />
                  </div>
                );
              })}

            </div>
          ) : (

            /* ====================================
                PREMIUM PET EMPTY STATE
            ==================================== */

            <div className="ch-empty">

              <div
                className="ch-empty-visual"
                aria-hidden="true"
              >
                <div className="ch-empty-glow" />

                <img
                  className="ch-empty-cat"
                  src={PHOTOS.cat}
                  alt=""
                  loading="lazy"
                />

                <img
                  className="ch-empty-rabbit"
                  src={PHOTOS.rabbit}
                  alt=""
                  loading="lazy"
                />

                <img
                  className="ch-empty-bird"
                  src={PHOTOS.bird}
                  alt=""
                  loading="lazy"
                />

                <span className="ch-empty-sparkle ch-sparkle-one">
                  ✦
                </span>

                <span className="ch-empty-sparkle ch-sparkle-two">
                  ✧
                </span>
              </div>

              <span className="ch-empty-eyebrow">
                {records.length
                  ? "NO MATCHING RECORDS"
                  : "A FRESH START"}
              </span>

              <h3>
                {records.length
                  ? "No matching cases, yet."
                  : "Your pet's story starts here."}
              </h3>

              <p>
                {records.length
                  ? "Try another pet, status, or search term to find the record you're looking for."
                  : "Once you submit a veterinary case, its journey will appear here — from the first concern to professional care."}
              </p>

              {hasFilters ? (
                <button
                  className="ch-primary-action"
                  type="button"
                  onClick={clearFilters}
                >
                  Clear filters
                  <span>↗</span>
                </button>
              ) : (
                <span className="ch-empty-note">
                  <span>♡</span>
                  A happy place for every pet's
                  care history
                </span>
              )}

            </div>
          )}

        </section>

        {/* ==========================================
            PRIVACY NOTICE
        ========================================== */}

        <aside className="ch-privacy">
          <div className="ch-privacy-icon">
            🔐
          </div>

          <div>
            <h3>Care with confidence</h3>

            <p>
              Your case history brings together
              submitted symptoms, images, assessments,
              and veterinary reviews. Access to these
              records should be limited to authorized
              users.
            </p>
          </div>

          <span
            className="ch-privacy-paw"
            aria-hidden="true"
          >
            🐾
          </span>
        </aside>

        {/* ==========================================
            FOOTER
        ========================================== */}

        <footer className="ch-footer">
          Made with <span>♥</span> for every little paw{" "}
          <span aria-hidden="true">🐾</span>
        </footer>

      </div>
    </main>
  );
}
