
"""
=====================================================
MAIN URL CONFIGURATION
=====================================================

Project:
AI-Powered Veterinary Diagnostic and
Prescription Support System

API Modules:
1. Authentication
2. Pet Profile Management
3. Pet Image Analysis and AI Prediction
4. Pet Symptom Data Management
5. Veterinary Case Management
6. Veterinary Prescription Management

Framework:
Django REST Framework

AI Integration:
The image analysis router automatically exposes
the AI prediction endpoint defined in views.py.

All existing URL routes are preserved.
=====================================================
"""

from django.contrib import admin
from django.urls import include, path


urlpatterns = [

    # =====================================================
    # 1. DJANGO ADMINISTRATION
    # =====================================================

    path(
        "admin/",
        admin.site.urls,
    ),

    # =====================================================
    # 2. AUTHENTICATION APIs
    # =====================================================

    # Registration, login, JWT token refresh,
    # user profile, logout, and verified
    # veterinarian directory.

    path(
        "api/auth/",
        include("accounts.urls"),
    ),

    # =====================================================
    # 3. PET PROFILE APIs
    # =====================================================

    # Register, retrieve, update, and delete pets.

    path(
        "api/pets/",
        include("pets.urls"),
    ),

    # =====================================================
    # 4. PET IMAGE ANALYSIS AND AI PREDICTION APIs
    # =====================================================

    # Existing image APIs:
    # - Upload diagnostic images
    # - List uploaded images
    # - Retrieve image analysis records
    # - Securely retrieve private images
    # - Delete uploaded images
    #
    # New AI endpoint:
    # POST /api/image-analyses/{id}/predict/
    #
    # This endpoint is registered automatically
    # through PetImageAnalysisViewSet.predict().
    #
    # IMPORTANT:
    # Preserve this route because it supports
    # the working veterinarian image display.

    path(
        "api/image-analyses/",
        include("pets.image_analysis_urls"),
    ),

    # =====================================================
    # 5. PET SYMPTOM DATA APIs
    # =====================================================

    # Create, retrieve, update, and delete
    # symptom records belonging to pet owners.

    path(
        "api/symptoms/",
        include("pets.symptom_urls"),
    ),

    # =====================================================
    # 6. VETERINARY CASE MANAGEMENT APIs
    # =====================================================

    # Submit veterinary cases, retrieve authorized
    # cases, and save assigned veterinarian reviews.

    path(
        "api/cases/",
        include("pets.case_urls"),
    ),

    # =====================================================
    # 7. VETERINARY PRESCRIPTION MANAGEMENT APIs
    # =====================================================

    # Create and retrieve veterinary prescriptions.
    #
    # Only authorized veterinarians can issue
    # prescriptions for their assigned cases.
    #
    # Pet owners can view prescriptions
    # associated with their own cases.

    path(
        "api/prescriptions/",
        include("pets.prescription_urls"),
    ),

]
