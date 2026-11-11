import React, { useMemo, useState } from "react";
import ReportPreview from "../components/ReportPreview";

const Reports = ({
  reports = [],
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReport, setSelectedReport] =
    useState(null);

  const [dateFilter, setDateFilter] =
    useState("All");

  const filteredReports = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    return reports.filter((report) => {
      const pet = report?.pet || {};

      const petName =
        report?.petName ||
        pet?.name ||
        pet?.petName ||
        "";

      const diagnosis =
        report?.diagnosis ||
        report?.aiSuggestion ||
        report?.aiResult?.condition ||
        "";

      const reportId =
        report?.id ||
        report?.reportId ||
        "";

      const veterinarian =
        report?.veterinarianName ||
        report?.veterinarian ||
        "";

      const searchableText = [
        petName,
        diagnosis,
        reportId,
        veterinarian,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search ||
        searchableText.includes(search);

      let matchesDate = true;

      if (
        dateFilter !== "All" &&
        report?.createdAt
      ) {
        const reportDate = new Date(
          report.createdAt
        );

        const now = new Date();

        if (
          dateFilter === "7" &&
          reportDate <
            new Date(
              now.getTime() -
                7 * 24 * 60 * 60 * 1000
            )
        ) {
          matchesDate = false;
        }

        if (
          dateFilter === "30" &&
          reportDate <
            new Date(
              now.getTime() -
                30 * 24 * 60 * 60 * 1000
            )
        ) {
          matchesDate = false;
        }

        if (
          dateFilter === "90" &&
          reportDate <
            new Date(
              now.getTime() -
                90 * 24 * 60 * 60 * 1000
            )
        ) {
          matchesDate = false;
        }
      }

      return (
        matchesSearch &&
        matchesDate
      );
    });
  }, [
    reports,
    searchTerm,
    dateFilter,
  ]);

  const formatDate = (value) => {
    if (!value) {
      return "Date unavailable";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getPetName = (report) => {
    const pet = report?.pet || {};

    return (
      report?.petName ||
      pet?.name ||
      pet?.petName ||
      "Unnamed Pet"
    );
  };

  const getSpecies = (report) => {
    const pet = report?.pet || {};

    return (
      report?.species ||
      pet?.species ||
      "Unknown"
    );
  };

  const getDiagnosis = (report) => {
    return (
      report?.diagnosis ||
      report?.aiSuggestion ||
      report?.aiResult?.condition ||
      "Assessment unavailable"
    );
  };

  const getReportId = (report) => {
    if (report?.reportId) {
      return report.reportId;
    }

    if (report?.id) {
      return `RPT-${String(
        report.id
      ).slice(-6)}`;
    }

    return "RPT-PENDING";
  };

  const getReportStatus = (report) => {
    return (
      report?.status ||
      "Generated"
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="page-container reports-page">
      <div className="page-content">

        {!selectedReport ? (
          <>
            {/* Header */}

            <div className="reports-page-header">

              <div>

                <p className="page-label">
                  Pet Owner
                </p>

                <h1>
                  Diagnostic Reports
                </h1>

                <p>
                  Generate, review, and access
                  diagnostic reports containing
                  symptoms, image analysis,
                  veterinary assessments, and
                  prescription information.
                </p>

              </div>

              <div className="reports-header-icon">
                📄
              </div>

            </div>

            {/* Summary */}

            <section className="reports-summary">

              <div className="report-summary-card">

                <div className="report-summary-icon">
                  📄
                </div>

                <div>

                  <span>
                    Total Reports
                  </span>

                  <strong>
                    {reports.length}
                  </strong>

                </div>

              </div>

              <div className="report-summary-card">

                <div className="report-summary-icon">
                  🩺
                </div>

                <div>

                  <span>
                    Diagnostic Cases
                  </span>

                  <strong>
                    {reports.length}
                  </strong>

                </div>

              </div>

              <div className="report-summary-card">

                <div className="report-summary-icon">
                  💊
                </div>

                <div>

                  <span>
                    Treatment Records
                  </span>

                  <strong>
                    {
                      reports.filter(
                        (report) =>
                          Boolean(
                            report?.prescription
                          )
                      ).length
                    }
                  </strong>

                </div>

              </div>

            </section>

            {/* Reports Section */}

            <section className="reports-list-section">

              <div className="reports-list-heading">

                <div>

                  <p className="page-label">
                    Documentation
                  </p>

                  <h2>
                    Available Reports
                  </h2>

                </div>

                <span className="reports-count-badge">
                  {filteredReports.length}{" "}
                  {filteredReports.length === 1
                    ? "Report"
                    : "Reports"}
                </span>

              </div>

              {/* Search and Filter */}

              <div className="reports-filters">

                <div className="reports-search-wrapper">

                  <span className="reports-search-icon">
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
                    placeholder="Search by pet, diagnosis, veterinarian, or report ID..."
                    className="reports-search-input"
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

                <div className="reports-filter-group">

                  <label htmlFor="report-date-filter">
                    Date
                  </label>

                  <select
                    id="report-date-filter"
                    value={dateFilter}
                    onChange={(event) =>
                      setDateFilter(
                        event.target.value
                      )
                    }
                  >
                    <option value="All">
                      All Time
                    </option>

                    <option value="7">
                      Last 7 Days
                    </option>

                    <option value="30">
                      Last 30 Days
                    </option>

                    <option value="90">
                      Last 90 Days
                    </option>
                  </select>

                </div>

              </div>

              {/* Report Cards */}

              {filteredReports.length > 0 ? (

                <div className="reports-grid">

                  {filteredReports.map(
                    (report, index) => (

                      <article
                        className="report-list-card"
                        key={
                          report?.id ||
                          report?.reportId ||
                          `report-${index}`
                        }
                      >

                        <div className="report-list-card-header">

                          <div className="report-list-icon">
                            📄
                          </div>

                          <div>

                            <span>
                              {getReportId(
                                report
                              )}
                            </span>

                            <h3>
                              {getPetName(
                                report
                              )}
                            </h3>

                          </div>

                        </div>

                        <div className="report-list-details">

                          <div>

                            <span>
                              Species
                            </span>

                            <strong>
                              {getSpecies(
                                report
                              )}
                            </strong>

                          </div>

                          <div>

                            <span>
                              Assessment
                            </span>

                            <strong>
                              {getDiagnosis(
                                report
                              )}
                            </strong>

                          </div>

                          <div>

                            <span>
                              Date
                            </span>

                            <strong>
                              {formatDate(
                                report?.createdAt
                              )}
                            </strong>

                          </div>

                          <div>

                            <span>
                              Status
                            </span>

                            <strong>
                              {getReportStatus(
                                report
                              )}
                            </strong>

                          </div>

                        </div>

                        <div className="report-list-card-footer">

                          <span>
                            Veterinary diagnostic
                            record
                          </span>

                          <button
                            type="button"
                            className="auth-button"
                            onClick={() =>
                              setSelectedReport(
                                report
                              )
                            }
                          >
                            View Report
                          </button>

                        </div>

                      </article>

                    )
                  )}

                </div>

              ) : (

                <div className="reports-empty-state">

                  <div className="reports-empty-icon">
                    📄
                  </div>

                  <h2>
                    No Reports Found
                  </h2>

                  {reports.length === 0 ? (
                    <p>
                      Diagnostic reports will
                      appear here when cases have
                      been assessed and report
                      information becomes
                      available.
                    </p>
                  ) : (
                    <p>
                      No reports match your
                      current search or date
                      filter.
                    </p>
                  )}

                  {(searchTerm ||
                    dateFilter !==
                      "All") && (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => {
                        setSearchTerm("");
                        setDateFilter("All");
                      }}
                    >
                      Clear Filters
                    </button>
                  )}

                </div>

              )}

            </section>

            {/* Information Notice */}

            <section className="reports-information-card">

              <div className="reports-information-icon">
                ℹ️
              </div>

              <div>

                <h3>
                  Diagnostic Report Information
                </h3>

                <p>
                  Reports may contain
                  AI-assisted analysis,
                  symptom information,
                  uploaded images, veterinary
                  assessments, and treatment
                  recommendations. AI-generated
                  information is intended to
                  support veterinary decision
                  making and should not replace
                  professional veterinary
                  assessment.
                </p>

              </div>

            </section>
          </>
        ) : (

          <ReportPreview
            report={selectedReport}
            onClose={() =>
              setSelectedReport(null)
            }
            onPrint={handlePrint}
          />

        )}

      </div>
    </div>
  );
};

export default Reports;
