import React, { useEffect, useMemo, useState } from "react";
import "./VeterinarianCaseDetails.css";

const VeterinarianCaseDetails = ({
  caseData = null,
  onBack,
  onSaveReview,
  onCreatePrescription,
}) => {
  const [reviewNotes, setReviewNotes] = useState(
    caseData?.veterinarianNotes || ""
  );

  const [clinicalAssessment, setClinicalAssessment] =
    useState(caseData?.clinicalAssessment || "");

  const [caseStatus, setCaseStatus] = useState(
    caseData?.status || "Under Review"
  );

  const [isSaving, setIsSaving] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [imageSources, setImageSources] = useState({});
  const [imageErrors, setImageErrors] = useState({});

  const [showPrescriptionForm, setShowPrescriptionForm] =
    useState(false);

  const [prescriptionMessage, setPrescriptionMessage] = useState("");
  const [prescriptionError, setPrescriptionError] = useState("");
  const [isSubmittingPrescription, setIsSubmittingPrescription] = useState(false);

  const [prescription, setPrescription] = useState({
    medication: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
  });

  const pet = caseData?.pet || {};

  const petName =
    pet.petName ||
    pet.name ||
    "Unnamed Pet";

  const species =
    pet.species ||
    "Not provided";

  const breed =
    pet.breed ||
    "Not provided";

  const age =
    pet.age !== undefined &&
    pet.age !== null
      ? pet.age
      : "Not provided";

  const gender =
    pet.gender ||
    "Not provided";

  const symptoms = Array.isArray(caseData?.symptoms)
    ? caseData.symptoms
    : [];

  const images = Array.isArray(caseData?.images)
    ? caseData.images
    : [];

  const aiResult = caseData?.aiResult || {};

  const imageAnalysis =
    aiResult.imageAnalysis ||
    caseData?.imageAnalysis ||
    "Image analysis information is not available.";

  const symptomAnalysis =
    aiResult.symptomAnalysis ||
    caseData?.symptomAnalysis ||
    "Symptom analysis information is not available.";

  const combinedAssessment =
    aiResult.combinedAssessment ||
    caseData?.combinedAssessment ||
    "No integrated AI assessment is available.";

  const aiCondition =
    aiResult.condition ||
    caseData?.aiSuggestion ||
    "Preliminary assessment unavailable";

  const confidence =
    aiResult.confidence !== undefined &&
    aiResult.confidence !== null
      ? aiResult.confidence
      : null;

  const createdAt = useMemo(() => {
    if (!caseData?.createdAt) {
      return "Date unavailable";
    }

    const date = new Date(caseData.createdAt);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, [caseData]);

  // Image URLs are private Django endpoints. Browser <img> requests do not
  // attach the JWT header, so fetch each image as a Blob first.
  const imageRequests = useMemo(() => images.map((image, index) => {
    const id = typeof image === "object" ? (image?.id ?? image?.analysisId ?? image?.imageAnalysisId) : null;
    const supplied = typeof image === "string" ? image : (
      image?.imageUrl || image?.image_url || image?.preview || image?.url || image?.src || ""
    );
    const endpoint = id != null ? `/api/image-analyses/${encodeURIComponent(id)}/image/` : supplied;
    return { key: String(id ?? index), endpoint };
  }), [caseData?.images]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const createdUrls = [];
    setImageSources({});
    setImageErrors({});

    async function loadImages() {
      const token = sessionStorage.getItem("access_token");
      await Promise.all(imageRequests.map(async ({ key, endpoint }) => {
        if (!endpoint) {
          if (!cancelled) setImageErrors(old => ({ ...old, [key]: "Image address unavailable." }));
          return;
        }
        if (endpoint.startsWith("blob:") || endpoint.startsWith("data:")) {
          if (!cancelled) setImageSources(old => ({ ...old, [key]: endpoint }));
          return;
        }
        try {
          if (!token) throw new Error("Please log in again to view protected images.");
          const url = new URL(endpoint, "http://127.0.0.1:8000");
          if (url.origin !== "http://127.0.0.1:8000" || !url.pathname.startsWith("/api/image-analyses/")) {
            throw new Error("Unrecognized private image URL.");
          }
          const response = await fetch(url.href, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          });
          if (!response.ok) throw new Error(`Image access failed (${response.status}).`);
          const blob = await response.blob();
          if (!blob.type.startsWith("image/")) throw new Error("Server did not return an image.");
          if (cancelled) return;
          const objectUrl = URL.createObjectURL(blob);
          createdUrls.push(objectUrl);
          setImageSources(old => ({ ...old, [key]: objectUrl }));
        } catch (error) {
          if (!cancelled && error.name !== "AbortError") {
            setImageErrors(old => ({ ...old, [key]: error.message }));
          }
        }
      }));
    }
    loadImages();
    return () => {
      cancelled = true;
      controller.abort();
      createdUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [imageRequests]);

  useEffect(() => {
    setReviewNotes(caseData?.veterinarianNotes || "");
    setClinicalAssessment(caseData?.clinicalAssessment || "");
    setCaseStatus(caseData?.status || "Pending Review");
    setReviewMessage("");
    setReviewError("");
    setPrescriptionMessage("");
    setPrescriptionError("");
    setShowPrescriptionForm(false);
    setPrescription({ medication: "", dosage: "", frequency: "", duration: "", instructions: "" });
  }, [caseData?.id]);

  // The parent App.jsx owns the authenticated PATCH request and state sync.
  // Calling it exactly once prevents duplicate writes and inconsistent messages.
  const handleSaveReview = async () => {
    if (isSaving) return;
    setReviewError("");
    setReviewMessage("");

    if (!caseData?.id) {
      setReviewError("Case ID is missing.");
      return;
    }
    if (caseStatus === "Completed" && !clinicalAssessment.trim()) {
      setReviewError("Enter a clinical assessment before completing the case.");
      return;
    }
    if (typeof onSaveReview !== "function") {
      setReviewError("Review saving is unavailable. Check the App.jsx integration.");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await onSaveReview({
        caseId: caseData.id,
        status: caseStatus,
        clinicalAssessment: clinicalAssessment.trim(),
        veterinarianNotes: reviewNotes.trim(),
      });
      if (!saved || typeof saved !== "object") {
        throw new Error("The server did not confirm the saved veterinary review.");
      }
      setCaseStatus(saved.status ?? caseStatus);
      setClinicalAssessment(saved.clinicalAssessment ?? clinicalAssessment);
      setReviewNotes(saved.veterinarianNotes ?? reviewNotes);
      setReviewMessage("Veterinary review saved successfully to the database.");
    } catch (error) {
      setReviewError(error?.message || "Unable to save veterinary review.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrescriptionChange = (event) => {
    const { name, value } = event.target;

    setPrescription((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // App.jsx sends one authenticated POST and Django verifies case assignment.
  const handleCreatePrescription = async (event) => {
    event.preventDefault();
    if (isSubmittingPrescription) return;
    setPrescriptionMessage("");
    setPrescriptionError("");

    if (!caseData?.id) {
      setPrescriptionError("Case ID is missing.");
      return;
    }
    if (caseStatus === "Cancelled") {
      setPrescriptionError("Prescriptions cannot be issued for cancelled cases.");
      return;
    }
    if (typeof onCreatePrescription !== "function") {
      setPrescriptionError("Prescription saving is unavailable. Check the App.jsx integration.");
      return;
    }

    const payload = Object.fromEntries(
      Object.entries(prescription).map(([key, value]) => [key, String(value ?? "").trim()])
    );
    for (const field of ["medication", "dosage", "frequency", "duration"]) {
      if (!payload[field]) {
        setPrescriptionError(`Please enter ${field} before issuing the prescription.`);
        return;
      }
    }

    setIsSubmittingPrescription(true);
    try {
      const saved = await onCreatePrescription({ caseId: caseData.id, ...payload });
      if (!saved || saved.id == null) {
        throw new Error("The server did not confirm the saved prescription.");
      }
      setPrescriptionMessage(`Prescription #${saved.id} issued and saved successfully.`);
      setPrescription({ medication: "", dosage: "", frequency: "", duration: "", instructions: "" });
      setShowPrescriptionForm(false);
    } catch (error) {
      setPrescriptionError(error?.message || "Unable to issue prescription.");
    } finally {
      setIsSubmittingPrescription(false);
    }
  };

  const handleBack = () => {
    if (typeof onBack === "function") {
      onBack();
      return;
    }

    window.history.back();
  };

  if (!caseData) {
    return (
      <div className="page-container veterinarian-case-details-page">
        <div className="page-content">

          <button
            type="button"
            className="back-button"
            onClick={handleBack}
          >
            ← Back to Cases
          </button>

          <div className="case-not-found">

            <div className="case-not-found-icon">
              📋
            </div>

            <h1>
              Case Not Found
            </h1>

            <p>
              The selected veterinary case could
              not be loaded.
            </p>

            <button
              type="button"
              className="auth-button"
              onClick={handleBack}
            >
              Return to Cases
            </button>

          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="page-container veterinarian-case-details-page">
      <div className="page-content">

        {/* Page Header */}

        <button
          type="button"
          className="back-button"
          onClick={handleBack}
        >
          ← Back to Cases
        </button>

        <div className="case-details-header">

          <div>

            <p className="page-label">
              Veterinary Professional
            </p>

            <h1>
              Case Review
            </h1>

            <p>
              Review the submitted pet information,
              symptoms, images, and AI-assisted
              assessment.
            </p>

          </div>

          <div className="case-details-header-status">

            <span className="case-id-label">
              Case ID
            </span>

            <strong>
              {caseData.id
                ? `CASE-${String(
                    caseData.id
                  ).slice(-6)}`
                : "CASE-PENDING"}
            </strong>

            <span className="case-status-badge">
              {caseStatus}
            </span>

          </div>

        </div>

        {/* Pet Information */}

        <section className="case-details-section">

          <div className="case-details-section-heading">

            <span className="section-number">
              01
            </span>

            <div>
              <h2>
                Pet Information
              </h2>

              <p>
                Basic information associated with
                the submitted case.
              </p>
            </div>

          </div>

          <div className="pet-details-card">

            <div className="pet-details-avatar">
              🐾
            </div>

            <div className="pet-details-main">

              <span>
                Pet Name
              </span>

              <h3>
                {petName}
              </h3>

              <p>
                {species} • {breed}
              </p>

            </div>

            <div className="pet-details-grid">

              <div>
                <span>
                  Species
                </span>

                <strong>
                  {species}
                </strong>
              </div>

              <div>
                <span>
                  Breed
                </span>

                <strong>
                  {breed}
                </strong>
              </div>

              <div>
                <span>
                  Age
                </span>

                <strong>
                  {age}
                </strong>
              </div>

              <div>
                <span>
                  Gender
                </span>

                <strong>
                  {gender}
                </strong>
              </div>

              <div>
                <span>
                  Submitted
                </span>

                <strong>
                  {createdAt}
                </strong>
              </div>

            </div>

          </div>

        </section>

        {/* Symptoms */}

        <section className="case-details-section">

          <div className="case-details-section-heading">

            <span className="section-number">
              02
            </span>

            <div>
              <h2>
                Reported Symptoms
              </h2>

              <p>
                Symptoms provided by the pet owner.
              </p>
            </div>

          </div>

          <div className="reported-symptoms-card">

            {symptoms.length > 0 ? (

              <div className="reported-symptoms-list">

                {symptoms.map(
                  (symptom, index) => {

                    const symptomName =
                      typeof symptom === "string"
                        ? symptom
                        : symptom?.name ||
                          symptom?.symptom ||
                          symptom?.title ||
                          "Unnamed symptom";

                    const severity =
                      typeof symptom === "object"
                        ? symptom?.severity
                        : null;

                    const notes =
                      typeof symptom === "object"
                        ? symptom?.notes ||
                          symptom?.description
                        : null;

                    return (
                      <div
                        className="reported-symptom-item"
                        key={`${symptomName}-${index}`}
                      >

                        <div className="symptom-check">
                          ✓
                        </div>

                        <div className="reported-symptom-content">

                          <div className="reported-symptom-title">

                            <h3>
                              {symptomName}
                            </h3>

                            {severity && (
                              <span>
                                {severity}
                              </span>
                            )}

                          </div>

                          {notes && (
                            <p>
                              {notes}
                            </p>
                          )}

                        </div>

                      </div>
                    );
                  }
                )}

              </div>

            ) : (

              <div className="case-empty-information">
                No symptoms were submitted
                with this case.
              </div>

            )}

          </div>

        </section>

        {/* Images */}

        <section className="case-details-section">

          <div className="case-details-section-heading">

            <span className="section-number">
              03
            </span>

            <div>
              <h2>
                Submitted Images
              </h2>

              <p>
                Images submitted for AI-assisted
                visual analysis.
              </p>
            </div>

          </div>

          {images.length > 0 ? (

            <div className="case-images-gallery">

              {images.map(
                (image, index) => {

                  const imageId = typeof image === "object"
                    ? (image?.id ?? image?.analysisId ?? image?.imageAnalysisId)
                    : null;
                  const imageKey = String(imageId ?? index);
                  const source = imageSources[imageKey];

                  return (
                    <div
                      className="case-image-preview"
                      key={`${source}-${index}`}
                    >

                      {source ? (
                        <img
                          src={source}
                          alt={`Pet case image ${
                            index + 1
                          }`}
                        />
                      ) : (
                        <div className="case-image-placeholder" role="status">
                          🖼️ {imageErrors[imageKey] || "Loading protected image…"}
                        </div>
                      )}

                      <span>
                        Image {index + 1}
                      </span>

                    </div>
                  );
                }
              )}

            </div>

          ) : (

            <div className="case-empty-information">
              No images were submitted
              with this case.
            </div>

          )}

        </section>

        {/* AI Analysis */}

        <section className="case-details-section">

          <div className="case-details-section-heading">

            <span className="section-number">
              04
            </span>

            <div>
              <h2>
                AI-Assisted Analysis
              </h2>

              <p>
                Preliminary analysis generated from
                image and symptom information.
              </p>
            </div>

          </div>

          <div className="ai-case-analysis-card">

            <div className="ai-analysis-header">

              <div className="ai-analysis-icon">
                ✦
              </div>

              <div>

                <span>
                  Preliminary AI Suggestion
                </span>

                <h3>
                  {aiCondition}
                </h3>

              </div>

              {confidence !== null && (
                <div className="ai-confidence">

                  <span>
                    Confidence
                  </span>

                  <strong>
                    {typeof confidence === "number"
                      ? `${confidence}%`
                      : confidence}
                  </strong>

                </div>
              )}

            </div>

            <div className="ai-analysis-grid">

              <div className="ai-analysis-box">

                <div className="ai-analysis-box-icon">
                  🖼️
                </div>

                <div>

                  <span>
                    Image Analysis
                  </span>

                  <p>
                    {imageAnalysis}
                  </p>

                </div>

              </div>

              <div className="ai-analysis-box">

                <div className="ai-analysis-box-icon">
                  🩺
                </div>

                <div>

                  <span>
                    Symptom Analysis
                  </span>

                  <p>
                    {symptomAnalysis}
                  </p>

                </div>

              </div>

            </div>

            <div className="ai-combined-assessment">

              <span>
                Integrated Assessment
              </span>

              <p>
                {combinedAssessment}
              </p>

            </div>

            <div className="ai-review-warning">

              <span>
                !
              </span>

              <p>
                AI-generated information is
                preliminary decision-support
                information and must be reviewed
                by a qualified veterinary
                professional.
              </p>

            </div>

          </div>

        </section>

        {/* Veterinarian Review */}

        <section className="case-details-section">

          <div className="case-details-section-heading">

            <span className="section-number">
              05
            </span>

            <div>
              <h2>
                Veterinary Review
              </h2>

              <p>
                Record your professional assessment
                and case decision.
              </p>
            </div>

          </div>

          <div className="veterinarian-review-card">
            {reviewError && <p role="alert" style={{color:"#a12828",fontWeight:700}}>{reviewError}</p>}
            {reviewMessage && <p role="status" style={{color:"#176b45",fontWeight:700}}>{reviewMessage}</p>}

            <div className="review-form-field">

              <label htmlFor="case-status">
                Case Status
              </label>

              <select
                id="case-status"
                value={caseStatus}
                onChange={(event) =>
                  setCaseStatus(
                    event.target.value
                  )
                }
              >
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
              </select>

            </div>

            <div className="review-form-field">

              <label htmlFor="clinical-assessment">
                Clinical Assessment
              </label>

              <textarea
                id="clinical-assessment"
                value={clinicalAssessment}
                onChange={(event) =>
                  setClinicalAssessment(
                    event.target.value
                  )
                }
                placeholder="Enter your professional clinical assessment..."
                rows={6}
              />

            </div>

            <div className="review-form-field">

              <label htmlFor="veterinarian-notes">
                Veterinary Notes
              </label>

              <textarea
                id="veterinarian-notes"
                value={reviewNotes}
                onChange={(event) =>
                  setReviewNotes(
                    event.target.value
                  )
                }
                placeholder="Add relevant observations, recommendations, or follow-up notes..."
                rows={5}
              />

            </div>

            <div className="review-actions">

              <button
                type="button"
                className="secondary-button"
                onClick={handleBack}
              >
                Cancel
              </button>

              <button
                type="button"
                className="auth-button"
                onClick={handleSaveReview}
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving..."
                  : "Save Veterinary Review"}
              </button>

            </div>

          </div>

        </section>

        {/* Prescription */}

        <section className="case-details-section">

          <div className="case-details-section-heading">

            <span className="section-number">
              06
            </span>

            <div>
              <h2>
                Prescription & Treatment
              </h2>

              <p>
                Provide treatment recommendations
                and digital prescription information.
              </p>
            </div>

          </div>

          {prescriptionMessage && (
            <p role="status" style={{ color: "#176b45", fontWeight: 700, marginBottom: 16 }}>
              {prescriptionMessage}
            </p>
          )}

          {!showPrescriptionForm ? (

            <div className="prescription-start-card">

              <div className="prescription-start-icon">
                💊
              </div>

              <div>

                <h3>
                  Create Treatment Recommendation
                </h3>

                <p>
                  Enter medication, dosage, frequency, duration, and
                  treatment instructions. Your prescription will be saved
                  securely to the veterinary case after submission.
                </p>

              </div>

              <button
                type="button"
                className="auth-button"
                onClick={() => { setPrescriptionError(""); setPrescriptionMessage(""); setShowPrescriptionForm(true); }}
              >
                + Create Prescription
              </button>

            </div>

          ) : (

            <form
              className="prescription-form-card"
              onSubmit={
                handleCreatePrescription
              }
            >

              <div className="prescription-form-header">

                <div>
                  <span className="page-label">
                    Treatment Management
                  </span>

                  <h3>
                    Digital Prescription
                  </h3>
                </div>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowPrescriptionForm(false)}
                  disabled={isSubmittingPrescription}
                >
                  Cancel
                </button>

              </div>

              <div className="prescription-form-grid">

                <div className="review-form-field">

                  <label htmlFor="medication">
                    Medication
                  </label>

                  <input
                    id="medication"
                    name="medication"
                    type="text"
                    value={
                      prescription.medication
                    }
                    onChange={
                      handlePrescriptionChange
                    }
                    placeholder="Enter medication name"
                    required
                  />

                </div>

                <div className="review-form-field">

                  <label htmlFor="dosage">
                    Dosage
                  </label>

                  <input
                    id="dosage"
                    name="dosage"
                    type="text"
                    value={
                      prescription.dosage
                    }
                    onChange={
                      handlePrescriptionChange
                    }
                    placeholder="e.g. 5 mg"
                    required
                  />

                </div>

                <div className="review-form-field">

                  <label htmlFor="frequency">
                    Frequency
                  </label>

                  <input
                    id="frequency"
                    name="frequency"
                    type="text"
                    value={
                      prescription.frequency
                    }
                    onChange={
                      handlePrescriptionChange
                    }
                    placeholder="e.g. Twice daily"
                    required
                  />

                </div>

                <div className="review-form-field">

                  <label htmlFor="duration">
                    Duration
                  </label>

                  <input
                    id="duration"
                    name="duration"
                    type="text"
                    value={
                      prescription.duration
                    }
                    onChange={
                      handlePrescriptionChange
                    }
                    placeholder="e.g. 7 days"
                    required
                  />

                </div>

              </div>

              <div className="review-form-field">

                <label htmlFor="instructions">
                  Treatment Instructions
                </label>

                <textarea
                  id="instructions"
                  name="instructions"
                  value={
                    prescription.instructions
                  }
                  onChange={
                    handlePrescriptionChange
                  }
                  placeholder="Enter treatment instructions and relevant guidance..."
                  rows={5}
                  required
                />

              </div>

              <div className="prescription-disclaimer">

                <span>
                  !
                </span>

                <p>
                  Prescription information should
                  only be issued and finalised by an
                  appropriately qualified veterinary
                  professional.
                </p>

              </div>

              {prescriptionError && (
                <p role="alert" style={{ color: "#a12828", fontWeight: 700 }}>
                  {prescriptionError}
                </p>
              )}

              <div className="review-actions">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowPrescriptionForm(false)}
                  disabled={isSubmittingPrescription}
                >
                  Close Draft
                </button>

                <button
                  type="submit"
                  className="auth-button"
                  disabled={isSubmittingPrescription}
                >
                  {isSubmittingPrescription ? "Saving Prescription..." : "Issue & Save Prescription"}
                </button>

              </div>

            </form>

          )}

        </section>

        {/* Final Notice */}

        <section className="case-final-notice">

          <div className="case-final-notice-icon">
            🩺
          </div>

          <div>

            <h3>
              Professional Veterinary Oversight
            </h3>

            <p>
              This platform is designed to support
              veterinary professionals by providing
              preliminary AI-assisted analysis,
              organised case information, and
              treatment-management functionality.
              Clinical decisions remain the
              responsibility of the qualified
              veterinary professional.
            </p>

          </div>

        </section>

      </div>
    </div>
  );
};

export default VeterinarianCaseDetails;

