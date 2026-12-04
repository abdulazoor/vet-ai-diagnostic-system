import React, { useEffect, useState } from "react";

// =====================================================
// AUTHENTICATION PAGES
// =====================================================

import Login from "./pages/Login";
import Register from "./pages/Register";

// =====================================================
// PET OWNER PAGES
// =====================================================

import MyPets from "./pages/MyPets";
import PetOwnerDashboard from "./pages/PetOwnerDashboard";
import ImageAnalysis from "./pages/ImageAnalysis";
import SymptomData from "./pages/SymptomData";
import SubmitVeterinaryCase from "./pages/SubmitVeterinaryCase";
import CaseHistory from "./pages/CaseHistory";
import PetOwnerCaseReport from "./pages/PetOwnerCaseReport";
import Notifications from "./pages/Notifications";
import Reports from "./pages/Reports";

// =====================================================
// VETERINARIAN PAGES
// =====================================================

import VeterinarianDashboard from "./pages/VeterinarianDashboard";
import VeterinarianCaseDetails from "./pages/VeterinarianCaseDetails";

// =====================================================
// API CONFIGURATION
// =====================================================

const API_BASE_URL = "http://127.0.0.1:8000/api/auth";
const PETS_API_URL = "http://127.0.0.1:8000/api/pets/";
const CASES_API_URL = "http://127.0.0.1:8000/api/cases/";
const PRESCRIPTIONS_API_URL = "http://127.0.0.1:8000/api/prescriptions/";

// Convert Django fields to the names expected by existing React components.
const normalizePet = (pet) => ({
  ...pet,
  gender: pet.sex === "male" ? "Male" : pet.sex === "female" ? "Female" : "Unknown",
  medicalHistory: pet.medical_history || "",
});

const petPayload = (pet) => {
  const species = String(pet.species || "").trim().toLowerCase();
  const sex = String(pet.gender || pet.sex || "unknown").trim().toLowerCase();
  const age = pet.age === "" || pet.age == null ? null : Number(pet.age);

  if (!pet.name?.trim()) throw new Error("Please enter a pet name.");
  if (!["dog", "cat", "rabbit","hamster", "bird", "other"].includes(species)) {
    throw new Error("Species must be Dog, Cat, Rabbit, Hamster, Bird, or Other.");
  }
  if (!["male", "female", "unknown"].includes(sex)) {
    throw new Error("Please select a valid gender.");
  }
  if (age !== null && (!Number.isInteger(age) || age < 0)) {
    throw new Error("Age must be a non-negative whole number.");
  }

  return {
    name: pet.name.trim(),
    species,
    breed: pet.breed || "",
    age,
    sex,
    medical_history: pet.medicalHistory ?? pet.medical_history ?? "",
  };
};

const petRequest = async (path = "", options = {}) => {
  const token = sessionStorage.getItem("access_token");
  if (!token) throw new Error("Your login session has expired. Please log in again.");

  const response = await fetch(`${PETS_API_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail ||
      (data && typeof data === "object"
        ? Object.entries(data).map(([field, errors]) =>
            `${field}: ${Array.isArray(errors) ? errors.join(", ") : errors}`
          ).join("; ")
        : null);
    throw new Error(detail || `Pet API request failed (${response.status}).`);
  }
  return data;
};

// Retrieve every DRF page without forwarding the JWT to an untrusted host.
const fetchAllCases = async (signal) => {
  const token = sessionStorage.getItem("access_token");
  if (!token) throw new Error("Your login session has expired. Please log in again.");

  const records = [];
  let nextUrl = CASES_API_URL;
  const visited = new Set();

  while (nextUrl) {
    const url = new URL(nextUrl, CASES_API_URL);
    const base = new URL(CASES_API_URL);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
      throw new Error("The case API returned an unexpected pagination URL.");
    }
    if (visited.has(url.href)) throw new Error("The case API returned a pagination loop.");
    visited.add(url.href);

    const response = await fetch(url.href, {
      signal,
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Your session is no longer authorized. Please log out and log in again.");
      }
      if (response.status === 403) {
        throw new Error("You do not have permission to view these veterinary cases.");
      }
      const detail = typeof data?.detail === "string" ? data.detail : null;
      throw new Error(detail || `Unable to load veterinary cases (HTTP ${response.status}).`);
    }

    if (Array.isArray(data)) {
      records.push(...data);
      nextUrl = null;
    } else if (data && Array.isArray(data.results)) {
      records.push(...data.results);
      nextUrl = data.next || null;
    } else {
      throw new Error("The case API returned an unexpected response format.");
    }
  }
  return records;
};

// Preserve the original API fields while supporting the CaseHistory card's camelCase names.
const normalizeCase = (record, petList = []) => {
  const petId = record.petId ?? record.pet_id ??
    (typeof record.pet === "object" ? record.pet?.id : record.pet);
  const pet = petList.find((item) => String(item.id) === String(petId));
  return {
    ...record,
    petId,
    petName: record.petName ?? record.pet_name ?? record.pet?.name ?? pet?.name ?? "",
    species: record.species ?? record.pet?.species ?? pet?.species ?? "",
    breed: record.breed ?? record.pet?.breed ?? pet?.breed ?? "",
    chiefComplaint: record.chiefComplaint ?? record.chief_complaint ?? "",
    assessmentStatus: record.assessmentStatus ?? record.assessment_status ?? "Not Started",
    clinicalAssessment: record.clinicalAssessment ?? record.clinical_assessment ?? "",
    aiSuggestion: record.aiSuggestion ?? record.ai_suggestion ?? "",
    veterinarianNotes: record.veterinarianNotes ?? record.veterinarian_notes ?? "",
    veterinarianName: record.veterinarianName ?? record.veterinarian_name ?? "",
    createdAt: record.createdAt ?? record.created_at ?? "",
    reviewedAt: record.reviewedAt ?? record.reviewed_at ?? "",
    symptoms: record.symptoms ?? record.symptom_records ?? [],
    images: record.images ?? record.image_analyses ?? [],
  };
};

const App = () => {

  // =====================================================
  // AUTHENTICATION STATE
  // =====================================================

  const [currentPage, setCurrentPage] = useState("login");

  const [user, setUser] = useState(null);

  const [authLoading, setAuthLoading] = useState(true);

  // =====================================================
  // PET OWNER DATA
  // =====================================================

  const [pets, setPets] = useState([]);

  const [petsLoading, setPetsLoading] = useState(false);
  const [petsError, setPetsError] = useState("");

  // Load all pages, not just the first 10 results from DRF pagination.
  const loadPets = async () => {
    setPetsLoading(true);
    setPetsError("");
    try {
      const allPets = [];
      let next = "";
      do {
        const data = await petRequest(next);
        if (Array.isArray(data)) {
          allPets.push(...data);
          next = null;
        } else {
          allPets.push(...(data?.results || []));
          if (data?.next) {
            const url = new URL(data.next, PETS_API_URL);
            if (url.origin !== new URL(PETS_API_URL).origin ||
                !url.pathname.startsWith("/api/pets/")) {
              throw new Error("Unexpected pagination URL from server.");
            }
            next = `${url.pathname.replace("/api/pets/", "")}${url.search}`;
          } else {
            next = null;
          }
        }
      } while (next !== null);
      setPets(allPets.map(normalizePet));
      return allPets;
    } catch (error) {
      setPetsError(error.message);
      throw error;
    } finally {
      setPetsLoading(false);
    }
  };

  const handleSavePet = async (pet, petToEdit = null) => {
    const id = petToEdit?.id ?? pet?.id;
    const isEditing = id != null;
    const saved = await petRequest(isEditing ? `${id}/` : "", {
      method: isEditing ? "PATCH" : "POST",
      body: JSON.stringify(petPayload(pet)),
    });
    await loadPets();
    return normalizePet(saved);
  };

  const handleDeletePet = async (petOrId) => {
    const id = typeof petOrId === "object" ? petOrId?.id : petOrId;
    if (id == null) throw new Error("Missing pet ID.");
    await petRequest(`${id}/`, { method: "DELETE" });
    await loadPets();
  };

  useEffect(() => {
    if (user?.role !== "pet_owner") {
      setPets([]);
      setPetsError("");
      return;
    }
    loadPets().catch((error) => console.error("Could not load pets:", error));
    // Load on login / restored session / owner change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role]);

  // Cases are fetched from Django; they are NOT inferred from pets/images/symptoms.
  const [ownerCases, setOwnerCases] = useState([]);
  const [selectedOwnerCase, setSelectedOwnerCase] = useState(null);
  const [caseLoading, setCaseLoading] = useState(false);
  const [caseError, setCaseError] = useState("");
  const [caseRefreshKey, setCaseRefreshKey] = useState(0);

  // Fetch when Case History opens and on explicit retry. Abort stale requests
  // when leaving the page or changing accounts.
  useEffect(() => {
    if (user?.role !== "pet_owner" || currentPage !== "case-history") return;
    const controller = new AbortController();
    setCaseLoading(true);
    setCaseError("");
    fetchAllCases(controller.signal)
      .then((records) => {
        if (!controller.signal.aborted) setOwnerCases(records);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setOwnerCases([]);
          setCaseError(error.message || "Unable to load case history.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCaseLoading(false);
      });
    return () => controller.abort();
  }, [user?.id, user?.role, currentPage, caseRefreshKey]);

  const [symptomRecords, setSymptomRecords] = useState([]);

  const [notifications, setNotifications] = useState([]);

  const [reports, setReports] = useState([]);

  // =====================================================
  // VETERINARIAN DATA
  // =====================================================

  // Fetch only the cases Django permits this verified veterinarian to access.
  const [cases, setCases] = useState([]);
  const [vetCasesLoading, setVetCasesLoading] = useState(false);
  const [vetCasesError, setVetCasesError] = useState("");
  const [vetCasesRefreshKey, setVetCasesRefreshKey] = useState(0);

  const [selectedCase, setSelectedCase] = useState(null);

  useEffect(() => {
    if (user?.role !== "veterinarian" || user?.is_verified !== true || currentPage !== "dashboard") {
      return;
    }

    const controller = new AbortController();
    setVetCasesLoading(true);
    setVetCasesError("");

    fetchAllCases(controller.signal)
      .then((records) => {
        if (controller.signal.aborted) return;
        // Keep original Django fields and add the shapes used by CaseCard and dashboard.
        setCases(records.map((record) => {
          const normalized = normalizeCase(record);
          const sourcePet = record.pet && typeof record.pet === "object" ? record.pet : {};
          return {
            ...normalized,
            createdAt: normalized.createdAt,
            pet: {
              ...sourcePet,
              id: sourcePet.id ?? normalized.petId,
              petName: normalized.petName,
              name: normalized.petName,
              species: normalized.species,
              breed: normalized.breed,
            },
          };
        }));
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setCases([]);
        setVetCasesError(error.message || "Unable to load veterinarian cases.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setVetCasesLoading(false);
      });

    return () => controller.abort();
  }, [user?.id, user?.role, user?.is_verified, currentPage, vetCasesRefreshKey]);

  // =====================================================
  // RESTORE LOGIN SESSION
  // =====================================================

  useEffect(() => {

    let active = true;

    const restoreSession = async () => {

      const accessToken = sessionStorage.getItem(
        "access_token"
      );

      if (!accessToken) {

        if (active) {
          setAuthLoading(false);
        }

        return;
      }

      try {

        const response = await fetch(
          `${API_BASE_URL}/profile/`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Session expired.");
        }

        const profile = await response.json();

        if (active) {

          setUser(profile);

          setCurrentPage("dashboard");

        }

      } catch (error) {

        sessionStorage.removeItem("access_token");

        sessionStorage.removeItem("refresh_token");

        if (active) {

          setUser(null);

          setCurrentPage("login");

        }

      } finally {

        if (active) {
          setAuthLoading(false);
        }

      }

    };

    restoreSession();

    return () => {
      active = false;
    };

  }, []);

  // =====================================================
  // NAVIGATION
  // =====================================================

  const handleNavigate = (page) => {

    if (
      !user &&
      page !== "login" &&
      page !== "register"
    ) {

      setCurrentPage("login");

      return;
    }

    if ((page === "pets" || page === "image-analysis") && user?.role === "pet_owner") {
      loadPets().catch((error) => console.error("Could not refresh pets for selected page:", error));
    }
    setCurrentPage(page);
  };

  // =====================================================
  // LOGIN SUCCESS
  // =====================================================

  const handleLogin = (authenticatedUser) => {

    const accessToken = sessionStorage.getItem(
      "access_token"
    );

    if (
      !accessToken ||
      !authenticatedUser ||
      !authenticatedUser.id ||
      !authenticatedUser.role
    ) {

      alert(
        "Login could not be verified. Please try again."
      );

      return;
    }

    setUser(authenticatedUser);

    setSelectedCase(null);
    setOwnerCases([]);
    setSelectedOwnerCase(null);
    setCaseError("");

    setCurrentPage("dashboard");
  };

  // =====================================================
  // REGISTRATION SUCCESS
  // =====================================================

  const handleRegister = () => {

    setCurrentPage("login");

  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {

    const accessToken = sessionStorage.getItem(
      "access_token"
    );

    const refreshToken = sessionStorage.getItem(
      "refresh_token"
    );

    // Clear browser session

    sessionStorage.removeItem("access_token");

    sessionStorage.removeItem("refresh_token");

    // Clear user information

    setUser(null);

    setCurrentPage("login");

    // Clear pet owner data

    setPets([]);

    setSymptomRecords([]);
    setOwnerCases([]);
    setSelectedOwnerCase(null);
    setCaseError("");
    setCaseLoading(false);

    setNotifications([]);

    setReports([]);

    // Clear veterinarian data

    setCases([]);
    setVetCasesError("");
    setVetCasesLoading(false);

    setSelectedCase(null);

    // Blacklist refresh token in Django

    if (accessToken && refreshToken) {

      try {

        const response = await fetch(
          `${API_BASE_URL}/logout/`,
          {
            method: "POST",

            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },

            body: JSON.stringify({
              refresh: refreshToken,
            }),
          }
        );

        if (!response.ok) {
          console.warn(
            "Server logout did not complete."
          );
        }

      } catch (error) {

        console.error(
          "Logout request failed:",
          error
        );

      }

    }

  };

  // =====================================================
  // NOTIFICATION HANDLING
  // =====================================================

  const handleNotificationClick = (notification) => {

    setNotifications((previousNotifications) =>

      previousNotifications.map((item) =>

        item.id === notification.id

          ? {
              ...item,
              isRead: true,
            }

          : item

      )

    );

  };

  // =====================================================
  // VETERINARIAN ACCESS CHECK
  // =====================================================

  const canAccessVeterinarianFeatures = () => {

    return (
      user?.role === "veterinarian" &&
      user?.is_verified === true
    );

  };

  // =====================================================
  // VIEW VETERINARY CASE
  // =====================================================

  const handleViewCase = (caseData) => {

    if (!canAccessVeterinarianFeatures()) {
      return;
    }

    setSelectedCase(caseData);

    setCurrentPage("vet-case-details");

  };

  // =====================================================
  // AUTHENTICATED CLINICAL API REQUESTS
  // =====================================================

  const clinicalRequest = async (url, method, payload) => {
    const token = sessionStorage.getItem("access_token");
    if (!token) {
      throw new Error("Your login session has expired. Please log in again.");
    }

    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const message = typeof data?.detail === "string"
        ? data.detail
        : data && typeof data === "object"
          ? Object.entries(data).map(([key, value]) =>
              `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`
            ).join("; ")
          : null;
      throw new Error(message || `Unable to save (HTTP ${response.status}).`);
    }
    return data;
  };

  // =====================================================
  // UPDATE CASE STATUS — PERSIST IN MYSQL
  // =====================================================

  const handleUpdateCaseStatus = async (caseData, newStatus) => {
    if (!canAccessVeterinarianFeatures()) {
      throw new Error("Verified veterinarian access is required.");
    }
    const caseId = caseData?.id;
    if (!caseId) throw new Error("Missing veterinary case ID.");

    try {
      const saved = await clinicalRequest(
        `${CASES_API_URL}${encodeURIComponent(caseId)}/`,
        "PATCH",
        { status: newStatus }
      );
      if (!saved || typeof saved !== "object" || saved.id == null) {
      throw new Error("Django returned an invalid saved case response.");
    }
    const normalized = normalizeCase(saved);
      setCases((previous) => previous.map((item) =>
        String(item.id) === String(caseId) ? { ...item, ...normalized, pet: item.pet } : item
      ));
      setSelectedCase((previous) =>
        previous && String(previous.id) === String(caseId)
          ? { ...previous, ...normalized, pet: previous.pet }
          : previous
      );
      return normalized;
    } catch (error) {
      console.error("Unable to update case status:", error);
      alert(error.message || "Unable to update case status.");
      throw error;
    }
  };

  // =====================================================
  // SAVE VETERINARY REVIEW — PERSIST IN MYSQL
  // =====================================================

  const handleSaveVeterinaryReview = async (reviewData) => {
    if (!canAccessVeterinarianFeatures()) {
      throw new Error("Verified veterinarian access is required.");
    }
    const caseId = selectedCase?.id ?? reviewData?.caseId;
    if (selectedCase?.id && reviewData?.caseId && String(selectedCase.id) !== String(reviewData.caseId)) {
      throw new Error("Review case does not match the selected case.");
    }
    if (!caseId) throw new Error("Missing veterinary case ID.");

    const saved = await clinicalRequest(
      `${CASES_API_URL}${encodeURIComponent(caseId)}/`,
      "PATCH",
      {
        status: reviewData.status,
        clinicalAssessment: reviewData.clinicalAssessment ?? "",
        veterinarianNotes: reviewData.veterinarianNotes ?? "",
      }
    );

    if (!saved || typeof saved !== "object" || saved.id == null) {
      throw new Error("Django returned an invalid saved case response.");
    }
    const normalized = normalizeCase(saved);
    setCases((previous) => previous.map((item) =>
      String(item.id) === String(caseId) ? { ...item, ...normalized, pet: item.pet } : item
    ));
    setSelectedCase((previous) =>
      previous && String(previous.id) === String(caseId)
        ? { ...previous, ...normalized, pet: previous.pet }
        : previous
    );
    return normalized;
  };

  // =====================================================
  // CREATE PRESCRIPTION — PERSIST IN MYSQL
  // =====================================================

  const handleCreatePrescription = async (prescriptionData) => {
    if (!canAccessVeterinarianFeatures()) {
      throw new Error("Verified veterinarian access is required.");
    }
    const caseId = selectedCase?.id ?? prescriptionData?.caseId;
    if (selectedCase?.id && prescriptionData?.caseId && String(selectedCase.id) !== String(prescriptionData.caseId)) {
      throw new Error("Prescription case does not match the selected case.");
    }
    if (!caseId) throw new Error("Missing veterinary case ID.");

    const fields = ["medication", "dosage", "frequency", "duration"];
    for (const field of fields) {
      if (!String(prescriptionData?.[field] ?? "").trim()) {
        throw new Error(`Please enter ${field} before saving the prescription.`);
      }
    }

    // Pet and veterinarian are assigned and validated by Django, not the browser.
    const saved = await clinicalRequest(
      PRESCRIPTIONS_API_URL,
      "POST",
      {
        caseId,
        medication: String(prescriptionData.medication).trim(),
        dosage: String(prescriptionData.dosage).trim(),
        frequency: String(prescriptionData.frequency).trim(),
        duration: String(prescriptionData.duration).trim(),
        instructions: String(prescriptionData.instructions ?? "").trim(),
      }
    );
    return saved;
  };

  // =====================================================
  // LOADING SCREEN
  // =====================================================

  if (authLoading) {

    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: "Arial, sans-serif",
        }}
      >
        Loading your session...
      </div>
    );

  }

  // =====================================================
  // AUTHENTICATION STATUS
  // =====================================================

  const isAuthenticated = Boolean(user);

  // =====================================================
  // REGISTRATION PAGE
  // =====================================================

  if (
    currentPage === "register" &&
    !isAuthenticated
  ) {

    return (
      <Register
        onNavigate={handleNavigate}
        onRegister={handleRegister}
      />
    );

  }

  // =====================================================
  // LOGIN PAGE
  // =====================================================

  if (!isAuthenticated) {

    return (
      <Login
        onNavigate={handleNavigate}
        onLogin={handleLogin}
      />
    );

  }

  // =====================================================
  // VETERINARIAN PAGES
  // =====================================================

  if (user.role === "veterinarian") {

    // -------------------------------------------------
    // UNVERIFIED VETERINARIAN
    // -------------------------------------------------

    if (!user.is_verified) {

      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "18px",
            padding: "24px",
            textAlign: "center",
            background: "#f4faf6",
            fontFamily: "Arial, sans-serif",
          }}
        >

          <div style={{ fontSize: "48px" }}>
            🩺
          </div>

          <h1 style={{ color: "#245c49" }}>
            Veterinarian Account
          </h1>

          <h3>
            Account Verification Pending
          </h3>

          <p
            style={{
              maxWidth: "480px",
              lineHeight: "1.7",
              color: "#617568",
            }}
          >
            Your veterinarian account has been
            registered successfully.

            Your professional credentials must be
            reviewed and approved before you can
            access veterinary case management
            and prescription features.
          </p>

          <button
            onClick={handleLogout}
            style={{
              padding: "12px 28px",
              border: "none",
              borderRadius: "12px",
              background: "#27876b",
              color: "white",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Logout
          </button>

        </div>
      );

    }

    // -------------------------------------------------
    // VERIFIED VETERINARIAN CASE DETAILS
    // -------------------------------------------------

    if (
      currentPage === "vet-case-details" &&
      selectedCase
    ) {

      return (
        <VeterinarianCaseDetails
          caseData={selectedCase}
          onBack={() =>
            setCurrentPage("dashboard")
          }
          onSaveReview={
            handleSaveVeterinaryReview
          }
          onCreatePrescription={
            handleCreatePrescription
          }
        />
      );

    }

    // -------------------------------------------------
    // VERIFIED VETERINARIAN DASHBOARD
    // -------------------------------------------------

    return (
      <div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            padding: "12px 24px",
            background: "#f4faf6",
          }}
        >

          <button
            onClick={handleLogout}
            style={{
              padding: "10px 20px",
              border: "none",
              borderRadius: "10px",
              background: "#27876b",
              color: "#ffffff",
              cursor: "pointer",
            }}
          >
            Logout
          </button>

        </div>

        <div style={{ padding: "12px 24px", background: "#f4faf6", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            {vetCasesLoading && <span role="status" style={{ color: "#245c49" }}>Loading assigned veterinary cases...</span>}
            {vetCasesError && <span role="alert" style={{ color: "#9c3026" }}>Unable to load cases: {vetCasesError}</span>}
            {!vetCasesLoading && !vetCasesError && cases.length === 0 && (
              <span style={{ color: "#526a5c" }}>No cases assigned to your veterinarian account. Check case assignment in Django Admin.</span>
            )}
            {!vetCasesLoading && !vetCasesError && cases.length > 0 && (
              <span style={{ color: "#245c49" }}>{cases.length} assigned case(s) loaded from Django.</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setVetCasesRefreshKey((value) => value + 1)}
            disabled={vetCasesLoading}
            style={{ padding: "10px 18px", borderRadius: 10, border: "1px solid #bdd5c5", background: "white", color: "#245c49", cursor: vetCasesLoading ? "wait" : "pointer" }}
          >
            {vetCasesLoading ? "Loading..." : "Refresh Cases"}
          </button>
        </div>

        <VeterinarianDashboard
          cases={cases}
          onViewCase={handleViewCase}
          onUpdateStatus={
            handleUpdateCaseStatus
          }
        />

      </div>
    );

  }

  // =====================================================
  // UNSUPPORTED ROLE
  // =====================================================

  if (user.role !== "pet_owner") {

    return (
      <div
        style={{
          padding: "40px",
          textAlign: "center",
        }}
      >

        <h2>
          Unsupported Account Role
        </h2>

        <button onClick={handleLogout}>
          Logout
        </button>

      </div>
    );

  }

  // =====================================================
  // PET OWNER DASHBOARD
  // =====================================================

  if (currentPage === "dashboard") {

    return (
      <PetOwnerDashboard
        user={user}
        pets={pets}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />
    );

  }

  // =====================================================
  // MY PETS
  // =====================================================

  if (currentPage === "pets") {

    return (
      <MyPets
        pets={pets}
        setPets={setPets}
        onSavePet={handleSavePet}
        onDeletePet={handleDeletePet}
        petsLoading={petsLoading}
        petsError={petsError}
        onRefreshPets={loadPets}
        onBack={() =>
          setCurrentPage("dashboard")
        }
      />
    );

  }

  // =====================================================
  // IMAGE ANALYSIS
  // =====================================================

  if (currentPage === "image-analysis") {

    return (
      <ImageAnalysis
        pets={pets}
        onBack={() =>
          setCurrentPage("dashboard")
        }
      />
    );

  }

  // =====================================================
  // SYMPTOM DATA
  // =====================================================

  if (currentPage === "symptoms") {

    return (
      <SymptomData
        pets={pets}
        symptomRecords={symptomRecords}
        setSymptomRecords={setSymptomRecords}
        onBack={() =>
          setCurrentPage("dashboard")
        }
      />
    );

  }

  // =====================================================
  // SUBMIT VETERINARY CASE (PET OWNER)
  // =====================================================

  if (currentPage === "submit-case") {
    return (
      <SubmitVeterinaryCase
        pets={pets}
        onBack={() => setCurrentPage("dashboard")}
        onSubmitted={() => setCaseRefreshKey((value) => value + 1)}
      />
    );
  }

  // =====================================================
  // CASE HISTORY (PET OWNER)
  // =====================================================

  // Read-only report for any owner case, including pending and completed.
  if (currentPage === "owner-case-report") {
    if (!selectedOwnerCase) {
      return (
        <div style={{ padding: 24, textAlign: "center" }}>
          <p>No case selected. Please open a case from Case History.</p>
          <button type="button" onClick={() => setCurrentPage("case-history")}>
            Back to Case History
          </button>
        </div>
      );
    }
    return (
      <PetOwnerCaseReport
        caseRecord={selectedOwnerCase}
        onBack={() => setCurrentPage("case-history")}
      />
    );
  }

  if (currentPage === "case-history") {
    return (
      <div>
        {caseLoading && (
          <div role="status" style={{ padding: "16px 24px", background: "#eef8f1", color: "#245c49", textAlign: "center" }}>
            Loading your veterinary case history...
          </div>
        )}
        {caseError && (
          <div role="alert" style={{ padding: "16px 24px", background: "#fff3ef", color: "#8b3425", textAlign: "center" }}>
            <strong>Case History could not be loaded.</strong> {caseError}{" "}
            <button type="button" onClick={() => setCaseRefreshKey((value) => value + 1)}
              style={{ marginLeft: 12, padding: "8px 14px", borderRadius: 8, border: "1px solid currentColor", background: "white", cursor: "pointer" }}>
              Retry
            </button>
          </div>
        )}
        {!caseLoading && !caseError && (
          <CaseHistory
            caseRecords={ownerCases.map((record) => normalizeCase(record, pets))}
            onViewCase={(caseRecord) => {
              if (caseRecord?.id == null) return;
              setSelectedOwnerCase(caseRecord);
              setCurrentPage("owner-case-report");
            }}
            onBack={() => setCurrentPage("dashboard")}
          />
        )}
        {(caseLoading || caseError) && (
          <div style={{ padding: "20px", textAlign: "center" }}>
            <button type="button" onClick={() => setCurrentPage("dashboard")}
              style={{ padding: "10px 18px", borderRadius: 10, border: "1px solid #bdd5c5", background: "white", cursor: "pointer" }}>
              Back to Dashboard
            </button>
          </div>
        )}
      </div>
    );
  }

  // =====================================================
  // NOTIFICATIONS
  // =====================================================

  if (currentPage === "notifications") {

    return (
      <Notifications
        notifications={notifications}
        onNotificationClick={
          handleNotificationClick
        }
        onBack={() =>
          setCurrentPage("dashboard")
        }
      />
    );

  }

  // =====================================================
  // REPORTS
  // =====================================================

  if (currentPage === "reports") {

    return (
      <Reports
        reports={reports}
        onBack={() =>
          setCurrentPage("dashboard")
        }
      />
    );

  }

  // =====================================================
  // SAFE FALLBACK
  // =====================================================

  return (
    <PetOwnerDashboard
      user={user}
      pets={pets}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
    />
  );

};

export default App;
