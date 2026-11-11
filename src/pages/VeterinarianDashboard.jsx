
import React, { useMemo, useState } from "react";
import CaseCard from "../components/CaseCard";
import "./VeterinarianDashboard.css";

const STATS = [
  { key: "total", label: "Total Cases", icon: "📁", tone: "mint" },
  { key: "pending", label: "Pending Review", icon: "⏳", tone: "amber" },
  { key: "underReview", label: "Under Review", icon: "🔎", tone: "blue" },
  { key: "treatment", label: "Treatment", icon: "💊", tone: "violet" },
  { key: "completed", label: "Completed", icon: "✓", tone: "green" },
];

const VeterinarianDashboard = ({
  cases = [],
  onViewCase,
  onUpdateStatus,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  const safeCases = Array.isArray(cases) ? cases : [];

  const statistics = useMemo(() => ({
    total: safeCases.length,
    pending: safeCases.filter(
      (item) => !item?.status || item.status === "Pending Review"
    ).length,
    underReview: safeCases.filter(
      (item) => item?.status === "Under Review"
    ).length,
    treatment: safeCases.filter(
      (item) => item?.status === "Treatment Recommended"
    ).length,
    completed: safeCases.filter(
      (item) => item?.status === "Completed"
    ).length,
  }), [cases]);

  const filteredCases = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return safeCases
      .filter((item) => {
        const pet = item?.pet || {};
        const text = [
          pet.petName,
          pet.name,
          pet.species,
          pet.breed,
          item?.id,
          item?.status || "Pending Review",
        ].filter(Boolean).join(" ").toLowerCase();

        return (
          (!query || text.includes(query)) &&
          (statusFilter === "All" ||
            (item?.status || "Pending Review") === statusFilter)
        );
      })
      .sort((a, b) => {
        const getDate = (item) => {
          const time = new Date(item?.createdAt || 0).getTime();
          return Number.isFinite(time) ? time : 0;
        };

        return sortOrder === "newest"
          ? getDate(b) - getDate(a)
          : getDate(a) - getDate(b);
      });
  }, [cases, searchTerm, statusFilter, sortOrder]);

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
  };

  return (
    <main className="vet-pro-page">
      <div className="vet-pro-shell">

        <section className="vet-pro-hero">
          <div className="vet-pro-hero-copy">
            <div className="vet-pro-eyebrow">
              <span className="vet-pro-live-dot" />
              VETERINARY WORKSPACE
            </div>

            <h1>
              Caring for pets,
              <span> powered by insight.</span>
            </h1>

            <p>
              Your clinical workspace for reviewing pet health cases,
              assessing preliminary AI insights, and managing care.
            </p>

            <div className="vet-pro-hero-actions">
              <a href="#vet-case-management" className="vet-pro-primary">
                Explore Cases <span aria-hidden="true">↗</span>
              </a>
              <span className="vet-pro-hero-note">
                🛡️ Professional review required
              </span>
            </div>
          </div>

          <div className="vet-pro-hero-art" aria-hidden="true">
            <div className="vet-pro-orbit orbit-one" />
            <div className="vet-pro-orbit orbit-two" />
            <div className="vet-pro-pet-emoji">🐶</div>
            <div className="vet-pro-floating-tag tag-top">
              🩺 Compassionate care
            </div>
            <div className="vet-pro-floating-tag tag-bottom">
              🐾 Every pet matters
            </div>
          </div>
        </section>

        <section className="vet-pro-overview">
          <div className="vet-pro-section-intro">
            <div>
              <span className="vet-pro-kicker">AT A GLANCE</span>
              <h2>Clinical overview</h2>
              <p>Monitor your current case workload.</p>
            </div>
            <span className="vet-pro-overview-pill">
              ● Dashboard overview
            </span>
          </div>

          <div className="vet-pro-stat-grid">
            {STATS.map((stat, index) => (
              <div
                key={stat.key}
                className={`vet-pro-stat vet-pro-tone-${stat.tone}`}
                style={{ animationDelay: `${index * 85}ms` }}
              >
                <div className="vet-pro-stat-top">
                  <span className="vet-pro-stat-icon">{stat.icon}</span>
                  <span className="vet-pro-stat-decoration">✦</span>
                </div>
                <strong>{statistics[stat.key]}</strong>
                <span className="vet-pro-stat-label">{stat.label}</span>
                <div className="vet-pro-stat-line" />
              </div>
            ))}
          </div>
        </section>

        <section id="vet-case-management" className="vet-pro-cases">
          <div className="vet-pro-section-intro">
            <div>
              <span className="vet-pro-kicker">YOUR WORKSPACE</span>
              <h2>Patient case management</h2>
              <p>Find, organize, and review submitted cases.</p>
            </div>
            <span className="vet-pro-count">
              {filteredCases.length} {filteredCases.length === 1 ? "case" : "cases"}
            </span>
          </div>

          <div className="vet-pro-toolbar">
            <div className="vet-pro-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                aria-label="Search veterinary cases"
                placeholder="Search pets, species, breed, or case ID..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <div className="vet-pro-select-wrap">
              <label htmlFor="vet-status">Status</label>
              <select
                id="vet-status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="All">All Cases</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Under Review">Under Review</option>
                <option value="Treatment Recommended">Treatment Recommended</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="vet-pro-select-wrap">
              <label htmlFor="vet-sort">Sort by</label>
              <select
                id="vet-sort"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          {filteredCases.length > 0 ? (
            <div className="vet-pro-case-grid">
              {filteredCases.map((item, index) => (
                <CaseCard
                  key={item?.id || `case-${index}`}
                  caseData={item}
                  onViewCase={onViewCase}
                  onUpdateStatus={onUpdateStatus}
                />
              ))}
            </div>
          ) : (
            <div className="vet-pro-empty">
              <div className="vet-pro-empty-visual">
                <span className="vet-pro-empty-paw">🐾</span>
                <span className="vet-pro-empty-heart">♡</span>
              </div>
              <h3>
                {safeCases.length === 0
                  ? "A little quiet around here!"
                  : "No matching cases"}
              </h3>
              <p>
                {safeCases.length === 0
                  ? "No pet health cases have been submitted yet. New cases will appear here when they become available."
                  : "Try changing your search or filters to find what you're looking for."}
              </p>
              {(searchTerm || statusFilter !== "All") && (
                <button
                  type="button"
                  className="vet-pro-clear"
                  onClick={clearFilters}
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </section>

        <aside className="vet-pro-ai-note">
          <div className="vet-pro-ai-icon">✦</div>
          <div>
            <h3>Technology supporting compassionate care</h3>
            <p>
              AI-assisted image and symptom analysis provides preliminary
              decision support only. Clinical assessment, diagnosis, and
              treatment decisions remain the responsibility of a qualified
              veterinary professional.
            </p>
          </div>
          <span className="vet-pro-ai-paw" aria-hidden="true">🐾</span>
        </aside>

        <footer className="vet-pro-footer">
          <span>🐾 VetAI · Veterinary Clinical Workspace</span>
          <span>Made for better pet care</span>
        </footer>
      </div>
    </main>
  );
};

export default VeterinarianDashboard;
