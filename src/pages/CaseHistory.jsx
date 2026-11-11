import React, { useMemo, useState } from "react";
import CaseHistoryCard from "../components/CaseHistoryCard";

const CaseHistory = ({
  caseRecords = [],
  onViewCase,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [petFilter, setPetFilter] = useState("All");

  const petNames = useMemo(() => {
    const names = caseRecords
      .map((caseRecord) => {
        const pet = caseRecord?.pet || {};

        return (
          caseRecord?.petName ||
          pet?.petName ||
          pet?.name ||
          ""
        );
      })
      .filter(Boolean);

    return [...new Set(names)];
  }, [caseRecords]);

  const filteredCases = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    return caseRecords.filter((caseRecord) => {
      const pet = caseRecord?.pet || {};

      const petName =
        caseRecord?.petName ||
        pet?.petName ||
        pet?.name ||
        "";

      const species =
        caseRecord?.species ||
        pet?.species ||
        "";

      const breed =
        caseRecord?.breed ||
        pet?.breed ||
        "";

      const diagnosis =
        caseRecord?.diagnosis ||
        caseRecord?.aiSuggestion ||
        caseRecord?.aiResult?.condition ||
        "";

      const veterinarian =
        caseRecord?.veterinarianName ||
        caseRecord?.veterinarian ||
        "";

      const status =
        caseRecord?.status ||
        "Under Review";

      const symptoms = Array.isArray(
        caseRecord?.symptoms
      )
        ? caseRecord.symptoms
            .map((symptom) => {
              if (typeof symptom === "string") {
                return symptom;
              }

              return (
                symptom?.name ||
                symptom?.symptom ||
                symptom?.title ||
                ""
              );
            })
            .join(" ")
        : "";

      const searchableText = [
        petName,
        species,
        breed,
        diagnosis,
        veterinarian,
        symptoms,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search ||
        searchableText.includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        status === statusFilter;

      const matchesPet =
        petFilter === "All" ||
        petName === petFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPet
      );
    });
  }, [
    caseRecords,
    searchTerm,
    statusFilter,
    petFilter,
  ]);

  const statistics = useMemo(() => {
    const completed = caseRecords.filter(
      (caseRecord) =>
        caseRecord?.status === "Completed"
    ).length;

    const underReview = caseRecords.filter(
      (caseRecord) =>
        !caseRecord?.status ||
        caseRecord.status ===
          "Under Review" ||
        caseRecord.status ===
          "Pending Review"
    ).length;

    const treatment = caseRecords.filter(
      (caseRecord) =>
        caseRecord?.status ===
        "Treatment Recommended"
    ).length;

    return {
      total: caseRecords.length,
      completed,
      underReview,
      treatment,
    };
  }, [caseRecords]);

  const handleViewCase = (caseRecord) => {
    if (typeof onViewCase === "function") {
      onViewCase(caseRecord);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setPetFilter("All");
  };

  return (
    <div className="page-container case-history-page">
      <div className="page-content">

        {/* Header */}

        <div className="case-history-page-header">

          <div>

            <p className="page-label">
              Pet Owner
            </p>

            <h1>
              Case History
            </h1>

            <p>
              View previous diagnostic assessments,
              symptoms, AI-assisted results,
              veterinary reviews, and treatment
              records.
            </p>

          </div>

          <div className="case-history-header-icon">
            📋
          </div>

        </div>

        {/* Statistics */}

        <section className="case-history-statistics">

          <div className="case-history-stat-card">

            <div className="case-history-stat-icon">
              📋
            </div>

            <div>

              <span>
                Total Cases
              </span>

              <strong>
                {statistics.total}
              </strong>

            </div>

          </div>

          <div className="case-history-stat-card">

            <div className="case-history-stat-icon">
              ✓
            </div>

            <div>

              <span>
                Completed
              </span>

              <strong>
                {statistics.completed}
              </strong>

            </div>

          </div>

          <div className="case-history-stat-card">

            <div className="case-history-stat-icon">
              🔎
            </div>

            <div>

              <span>
                Under Review
              </span>

              <strong>
                {statistics.underReview}
              </strong>

            </div>

          </div>

          <div className="case-history-stat-card">

            <div className="case-history-stat-icon">
              💊
            </div>

            <div>

              <span>
                Treatment
              </span>

              <strong>
                {statistics.treatment}
              </strong>

            </div>

          </div>

        </section>

        {/* Records */}

        <section className="case-history-list-section">

          <div className="case-history-list-heading">

            <div>

              <p className="page-label">
                Historical Records
              </p>

              <h2>
                Previous Cases
              </h2>

            </div>

            <div className="case-history-count-badge">
              {filteredCases.length}{" "}
              {filteredCases.length === 1
                ? "Case"
                : "Cases"}
            </div>

          </div>

          {/* Filters */}

          <div className="case-history-filters">

            <div className="case-history-search-wrapper">

              <span className="case-history-search-icon">
                🔎
              </span>

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(
                    event.target.value
                  )
                }
                placeholder="Search pet, diagnosis, symptoms, or veterinarian..."
                className="case-history-search-input"
              />

              {searchTerm && (
                <button
                  type="button"
                  className="clear-search-button"
                  onClick={() =>
                    setSearchTerm("")
                  }
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}

            </div>

            <div className="case-history-filter-group">

              <label htmlFor="case-status-filter">
                Status
              </label>

              <select
                id="case-status-filter"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
              >
                <option value="All">
                  All Cases
                </option>

                <option value="Pending Review">
                  Pending Review
                </option>

                <option value="Under Review">
                  Under Review
                </option>

                <option value="Treatment Recommended">
                  Treatment Recommended
                </option>

                <option value="Completed">
                  Completed
                </option>

                <option value="Cancelled">
                  Cancelled
                </option>

              </select>

            </div>

            <div className="case-history-filter-group">

              <label htmlFor="case-pet-filter">
                Pet
              </label>

              <select
                id="case-pet-filter"
                value={petFilter}
                onChange={(event) =>
                  setPetFilter(
                    event.target.value
                  )
                }
              >
                <option value="All">
                  All Pets
                </option>

                {petNames.map((petName) => (
                  <option
                    key={petName}
                    value={petName}
                  >
                    {petName}
                  </option>
                ))}

              </select>

            </div>

          </div>

          {/* Active Filters */}

          {(searchTerm ||
            statusFilter !== "All" ||
            petFilter !== "All") && (
            <div className="case-history-active-filters">

              <span>
                Active filters:
              </span>

              {searchTerm && (
                <span className="case-history-filter-tag">
                  Search: "{searchTerm}"
                </span>
              )}

              {statusFilter !== "All" && (
                <span className="case-history-filter-tag">
                  Status: {statusFilter}
                </span>
              )}

              {petFilter !== "All" && (
                <span className="case-history-filter-tag">
                  Pet: {petFilter}
                </span>
              )}

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear all
              </button>

            </div>
          )}

          {/* Case Cards */}

          {filteredCases.length > 0 ? (

            <div className="case-history-grid">

              {filteredCases.map(
                (caseRecord, index) => (
                  <CaseHistoryCard
                    key={
                      caseRecord?.id ||
                      `case-${index}`
                    }
                    caseRecord={caseRecord}
                    onView={onViewCase
                      ? handleViewCase
                      : undefined}
                  />
                )
              )}

            </div>

          ) : (

            <div className="case-history-empty-state">

              <div className="case-history-empty-icon">
                📋
              </div>

              <h2>
                No Case Records Found
              </h2>

              {caseRecords.length === 0 ? (
                <p>
                  Your previous veterinary cases
                  will appear here after diagnostic
                  assessments are submitted.
                </p>
              ) : (
                <p>
                  No case records match your current
                  search or filter criteria.
                </p>
              )}

              {(searchTerm ||
                statusFilter !== "All" ||
                petFilter !== "All") && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              )}

            </div>

          )}

        </section>

        {/* Information Notice */}

        <section className="case-history-information-card">

          <div className="case-history-information-icon">
            🔐
          </div>

          <div>

            <h3>
              Your Veterinary Records
            </h3>

            <p>
              Case history records contain
              information related to your pet's
              submitted symptoms, images,
              AI-assisted analysis, veterinary
              assessments, and treatment
              recommendations. Records should only
              be accessible to authorised users.
            </p>

          </div>

        </section>

      </div>
    </div>
  );
};

export default CaseHistory;

