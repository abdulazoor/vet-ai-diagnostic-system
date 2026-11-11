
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
3. Pet Image Analysis
4. Pet Symptom Data Management

Framework:
Django REST Framework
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

    # User registration, login, JWT token refresh,
    # profile management, and logout.

    path(
        "api/auth/",
        include("accounts.urls"),
    ),

    # =====================================================
    # 3. PET PROFILE APIs
    # =====================================================

    # Register, retrieve, update, and delete pet profiles.

    path(
        "api/pets/",
        include("pets.urls"),
    ),

    # =====================================================
    # 4. PET IMAGE ANALYSIS APIs
    # =====================================================

    # Upload and retrieve diagnostic images.
    # Private images are accessed through authenticated APIs.

    path(
        "api/image-analyses/",
        include("pets.image_analysis_urls"),
    ),

    # =====================================================
    # 5. PET SYMPTOM DATA APIs
    # =====================================================

    # Save, retrieve, update, and delete symptom records.
    # Records are restricted to the authenticated pet owner.

    path(
        "api/symptoms/",
        include("pets.symptom_urls"),
    ),

]
