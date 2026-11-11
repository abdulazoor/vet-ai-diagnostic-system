import React, { useMemo, useState } from "react";
import PrescriptionCard from "../components/PrescriptionCard";
import "./Prescriptions.css";

const Prescriptions = ({
  prescriptions = [],
  onViewPrescription,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredPrescriptions = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return prescriptions.filter((prescription) => {
      const medication =
        prescription?.medication ||
        prescription?.medicine ||
        "";

      const veterinarian =
        prescription?.veterinarianName ||
        prescription?.veterinarian ||
        "";

      const petName =
        prescription?.petName ||
        prescription?.pet?.name ||
        prescription?.pet?.petName ||
        "";

      const status =
        prescription?.status ||
        "Active";

      const searchableText = [
        medication,
        veterinarian,
        petName,
        status,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search ||
        searchableText.includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    prescriptions,
    searchTerm,
    statusFilter,
  ]);

  const statistics = useMemo(() => {
    const active = prescriptions.filter(
      (prescription) =>
        !prescription?.status ||
        prescription.status === "Active"
    ).length;

    const completed = prescriptions.filter(
      (prescription) =>
        prescription?.status === "Completed"
    ).length;

    const inactive = prescriptions.filter(
      (prescription) =>
        prescription?.status === "Expired" ||
        prescription?.status === "Cancelled"
    ).length;

    return {
      total: prescriptions.length,
      active,
      completed,
      inactive,
    };
  }, [prescriptions]);

  const handleViewPrescription = (
    prescription
  ) => {
    if (
      typeof onViewPrescription ===
      "function"
    ) {
      onViewPrescription(prescription);
    }
  };

  return (
    <div className="page-container prescriptions-page">
      <div className="page-content">

        {/* Header */}

        <div className="prescriptions-page-header">

          <div>

            <p className="page-label">
              Pet Owner
            </p>

            <h1>
              Prescriptions & Treatment
            </h1>

            <p>
              View prescriptions and treatment
              recommendations provided by your
              veterinary professional.
            </p>

          </div>

          <div className="prescriptions-header-icon">
            💊
          </div>

        </div>

        {/* Statistics */}

        <section className="prescription-statistics">

          <div className="prescription-stat-card">

            <div className="prescription-stat-icon">
              📋
            </div>

            <div>

              <span>
                Total Prescriptions
              </span>

              <strong>
                {statistics.total}
              </strong>

            </div>

          </div>

          <div className="prescription-stat-card">

            <div className="prescription-stat-icon">
              ✓
            </div>

            <div>

              <span>
                Active
              </span>

              <strong>
                {statistics.active}
              </strong>

            </div>

          </div>

          <div className="prescription-stat-card">

            <div className="prescription-stat-icon">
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

          <div className="prescription-stat-card">

            <div className="prescription-stat-icon">
              ⏱
            </div>

            <div>

              <span>
                Inactive
              </span>

              <strong>
                {statistics.inactive}
              </strong>

            </div>

          </div>

        </section>

        {/* Search and Filters */}

        <section className="prescriptions-list-section">

          <div className="prescriptions-list-heading">

            <div>

              <p className="page-label">
                Treatment Records
              </p>

              <h2>
                Your Prescriptions
              </h2>

            </div>

            <div className="prescription-count-badge">
              {filteredPrescriptions.length}{" "}
              {filteredPrescriptions.length === 1
                ? "Prescription"
                : "Prescriptions"}
            </div>

          </div>

          <div className="prescriptions-filters">

            <div className="prescription-search-wrapper">

              <span className="prescription-search-icon">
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
                placeholder="Search medication, veterinarian, or pet..."
                className="prescription-search-input"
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

            <div className="prescription-filter-group">

              <label htmlFor="prescription-status">
                Status
              </label>

              <select
                id="prescription-status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
              >
                <option value="All">
                  All Prescriptions
                </option>

                <option value="Active">
                  Active
                </option>

                <option value="Completed">
                  Completed
                </option>

                <option value="Expired">
                  Expired
                </option>

                <option value="Cancelled">
                  Cancelled
                </option>

              </select>

            </div>

          </div>

          {/* Prescription List */}

          {filteredPrescriptions.length > 0 ? (

            <div className="prescriptions-grid">

              {filteredPrescriptions.map(
                (prescription, index) => (
                  <PrescriptionCard
                    key={
                      prescription?.id ||
                      `prescription-${index}`
                    }
                    prescription={
                      prescription
                    }
                    onView={
                      onViewPrescription
                        ? handleViewPrescription
                        : undefined
                    }
                  />
                )
              )}

            </div>

          ) : (

            <div className="prescriptions-empty-state">

              <div className="prescriptions-empty-icon">
                💊
              </div>

              <h2>
                No Prescriptions Found
              </h2>

              {prescriptions.length === 0 ? (
                <p>
                  You do not have any
                  prescriptions or treatment
                  recommendations yet.
                </p>
              ) : (
                <p>
                  No prescriptions match your
                  current search or filter.
                </p>
              )}

              {(searchTerm ||
                statusFilter !== "All") && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("All");
                  }}
                >
                  Clear Filters
                </button>
              )}

            </div>

          )}

        </section>

        {/* Important Information */}

        <section className="prescriptions-information-card">

          <div className="prescriptions-information-icon">
            🩺
          </div>

          <div>

            <h3>
              Veterinary Treatment Guidance
            </h3>

            <p>
              Prescription and treatment
              information shown here is provided
              by a veterinary professional through
              the system. Follow the instructions
              provided with your prescription and
              contact your veterinary professional
              if you have questions about your
              pet's treatment.
            </p>

          </div>

        </section>

      </div>
    </div>
  );
};

export default Prescriptions;
