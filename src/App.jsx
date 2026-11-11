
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
  if (!["dog", "cat", "rabbit", "bird", "other"].includes(species)) {
    throw new Error("Species must be Dog, Cat, Rabbit, Bird, or Other.");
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

  const [symptomRecords, setSymptomRecords] = useState([]);

  const [notifications, setNotifications] = useState([]);

  const [reports, setReports] = useState([]);

  // =====================================================
  // VETERINARIAN DATA
  // =====================================================

  // Temporary frontend state.
  // Django case APIs will be connected later.

  const [cases, setCases] = useState([]);

  const [selectedCase, setSelectedCase] = useState(null);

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

    setNotifications([]);

    setReports([]);

    // Clear veterinarian data

    setCases([]);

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
  // UPDATE CASE STATUS
  // =====================================================

  const handleUpdateCaseStatus = (
    caseData,
    newStatus
  ) => {

    if (!canAccessVeterinarianFeatures()) {
      return;
    }

    setCases((previousCases) =>

      previousCases.map((item) =>

        item.id === caseData.id

          ? {
              ...item,
              status: newStatus,
            }

          : item

      )

    );

    setSelectedCase((previousCase) => {

      if (
        previousCase &&
        previousCase.id === caseData.id
      ) {

        return {
          ...previousCase,
          status: newStatus,
        };

      }

      return previousCase;

    });

  };

  // =====================================================
  // SAVE VETERINARY REVIEW
  // =====================================================

  const handleSaveVeterinaryReview = async (
    reviewData
  ) => {

    if (!canAccessVeterinarianFeatures()) {
      throw new Error("Veterinarian approval required.");
    }

    // Currently saved in React state only.
    // A Django review API must be added later.

    setCases((previousCases) =>

      previousCases.map((item) =>

        item.id === reviewData.caseId

          ? {
              ...item,
              status: reviewData.status,
              clinicalAssessment:
                reviewData.clinicalAssessment,
              veterinarianNotes:
                reviewData.veterinarianNotes,
            }

          : item

      )

    );

    setSelectedCase((previousCase) => {

      if (
        previousCase &&
        previousCase.id === reviewData.caseId
      ) {

        return {
          ...previousCase,
          status: reviewData.status,
          clinicalAssessment:
            reviewData.clinicalAssessment,
          veterinarianNotes:
            reviewData.veterinarianNotes,
        };

      }

      return previousCase;

    });

    alert(
      "Review updated in this browser session. Database saving is not connected yet."
    );

  };

  // =====================================================
  // PRESCRIPTION HANDLING
  // =====================================================

  const handleCreatePrescription = async (
    prescriptionData
  ) => {

    if (!canAccessVeterinarianFeatures()) {
      throw new Error("Veterinarian approval required.");
    }

    // Do not issue prescriptions until the
    // Django prescription API is implemented
    // with server-side verification.

    alert(
      "Prescription submission is not enabled yet. Backend authorization and saving must be implemented first."
    );

    console.info(
      "Prescription submission unavailable for case:",
      prescriptionData.caseId
    );

    throw new Error(
      "Prescription submission is not yet available."
    );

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
