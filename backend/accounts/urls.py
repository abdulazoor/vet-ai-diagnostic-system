
"""
Authentication API URLs
==========================================================
Project:
Happy Paws - AI-Powered Veterinary Diagnostic and
Prescription Support System Using Image Analysis
and Symptom Data

Features:
- Pet Owner and Veterinarian Registration
- Email-Based JWT Login
- JWT Access Token Refresh
- Authenticated User Profile
- JWT Logout with Refresh Token Blacklisting
- Verified Veterinarian Directory

==========================================================
"""

from django.urls import path

from rest_framework_simplejwt.views import (
    TokenRefreshView,
)

from .views import (
    RegisterView,
    EmailLoginView,
    ProfileView,
    LogoutView,
    VerifiedVeterinarianListView,
)


# ==========================================================
# APPLICATION NAMESPACE
# ==========================================================

app_name = "accounts"


# ==========================================================
# AUTHENTICATION API ROUTES
# ==========================================================

urlpatterns = [

    # ------------------------------------------------------
    # 1. USER REGISTRATION
    # POST /api/auth/register/
    # ------------------------------------------------------
    path(
        "register/",
        RegisterView.as_view(),
        name="register",
    ),

    # ------------------------------------------------------
    # 2. EMAIL-BASED JWT LOGIN
    # POST /api/auth/login/
    # ------------------------------------------------------
    path(
        "login/",
        EmailLoginView.as_view(),
        name="login",
    ),

    # ------------------------------------------------------
    # 3. JWT ACCESS TOKEN REFRESH
    # POST /api/auth/token/refresh/
    # ------------------------------------------------------
    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),

    # ------------------------------------------------------
    # 4. AUTHENTICATED USER PROFILE
    # GET /api/auth/profile/
    # ------------------------------------------------------
    path(
        "profile/",
        ProfileView.as_view(),
        name="profile",
    ),

    # ------------------------------------------------------
    # 5. USER LOGOUT
    # POST /api/auth/logout/
    # ------------------------------------------------------
    path(
        "logout/",
        LogoutView.as_view(),
        name="logout",
    ),

    # ------------------------------------------------------
    # 6. VERIFIED VETERINARIAN DIRECTORY
    # GET /api/auth/veterinarians/
    #
    # Retrieves active and verified veterinarians
    # for the searchable veterinarian selector
    # in SubmitVeterinaryCase.jsx.
    #
    # Requires JWT authentication.
    # ------------------------------------------------------
    path(
        "veterinarians/",
        VerifiedVeterinarianListView.as_view(),
        name="verified-veterinarians",
    ),

]
