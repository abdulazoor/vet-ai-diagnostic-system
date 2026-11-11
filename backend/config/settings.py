
"""
Django Settings
==========================================================
Project:
AI-Powered Veterinary Diagnostic and Prescription
Support System Using Image Analysis and Symptom Data

Frontend: React.js + Vite
Backend: Python Django 5.2 + Django REST Framework
Database: MySQL (WAMP Server)
Authentication: JWT
==========================================================
"""

import os
from datetime import timedelta
from pathlib import Path


# ==========================================================
# 1. BASE DIRECTORY
# ==========================================================

BASE_DIR = Path(__file__).resolve().parent.parent


# ==========================================================
# 2. SECURITY SETTINGS
# ==========================================================

# Development only.
# Set a strong DJANGO_SECRET_KEY environment variable
# before deployment.

SECRET_KEY = os.environ.get(
    "DJANGO_SECRET_KEY",
    "development-only-replace-before-deployment"
)

DEBUG = os.environ.get(
    "DJANGO_DEBUG", "True"
).lower() == "true"

ALLOWED_HOSTS = [
    "127.0.0.1",
    "localhost",
]


# ==========================================================
# 3. INSTALLED APPLICATIONS
# ==========================================================

INSTALLED_APPS = [

    # Default Django applications
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",

    # Third-party applications
    "rest_framework",
    "corsheaders",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",

    # Veterinary AI application
    "accounts.apps.AccountsConfig",

]


# ==========================================================
# 4. MIDDLEWARE
# ==========================================================

MIDDLEWARE = [

    "django.middleware.security.SecurityMiddleware",

    # CORS middleware should run before CommonMiddleware.
    "corsheaders.middleware.CorsMiddleware",

    "django.contrib.sessions.middleware.SessionMiddleware",

    "django.middleware.common.CommonMiddleware",

    "django.middleware.csrf.CsrfViewMiddleware",

    "django.contrib.auth.middleware.AuthenticationMiddleware",

    "django.contrib.messages.middleware.MessageMiddleware",

    "django.middleware.clickjacking.XFrameOptionsMiddleware",

]


# ==========================================================
# 5. ROOT URL CONFIGURATION
# ==========================================================

ROOT_URLCONF = "config.urls"


# ==========================================================
# 6. TEMPLATE CONFIGURATION
# ==========================================================

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",

        "DIRS": [],

        "APP_DIRS": True,

        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]


# ==========================================================
# 7. WSGI APPLICATION
# ==========================================================

WSGI_APPLICATION = "config.wsgi.application"


# ==========================================================
# 8. MYSQL DATABASE CONFIGURATION
# ==========================================================

# MySQL database hosted locally through WAMP.
# The connection uses InnoDB and MySQL Strict Mode.
#
# Environment variables can override the development
# database credentials.

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.mysql",

        "NAME": os.environ.get(
            "MYSQL_DATABASE", "vet_ai_db"
        ),

        "USER": os.environ.get(
            "MYSQL_USER", "root"
        ),

        "PASSWORD": os.environ.get(
            "MYSQL_PASSWORD", ""
        ),

        "HOST": os.environ.get(
            "MYSQL_HOST", "127.0.0.1"
        ),

        "PORT": os.environ.get(
            "MYSQL_PORT", "3306"
        ),

        "OPTIONS": {
            "charset": "utf8mb4",

            "init_command": (
                "SET SESSION "
                "sql_mode='STRICT_TRANS_TABLES', "
                "default_storage_engine=InnoDB"
            ),
        },
    }
}


# ==========================================================
# 9. CUSTOM USER MODEL
# ==========================================================

# Supports Pet Owners and Veterinarians.
# The model is defined in accounts/models.py.

AUTH_USER_MODEL = "accounts.User"


# ==========================================================
# 10. PASSWORD VALIDATION
# ==========================================================

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": (
            "django.contrib.auth.password_validation."
            "UserAttributeSimilarityValidator"
        ),
    },
    {
        "NAME": (
            "django.contrib.auth.password_validation."
            "MinimumLengthValidator"
        ),
    },
    {
        "NAME": (
            "django.contrib.auth.password_validation."
            "CommonPasswordValidator"
        ),
    },
    {
        "NAME": (
            "django.contrib.auth.password_validation."
            "NumericPasswordValidator"
        ),
    },
]


# ==========================================================
# 11. LANGUAGE AND TIME ZONE
# ==========================================================

LANGUAGE_CODE = "en-us"

TIME_ZONE = "Asia/Colombo"

USE_I18N = True

USE_TZ = True


# ==========================================================
# 12. STATIC FILES
# ==========================================================

STATIC_URL = "static/"

STATIC_ROOT = BASE_DIR / "staticfiles"


# ==========================================================
# 13. MEDIA FILES
# ==========================================================

# Development storage for uploaded pet images.
# Access control must be enforced before storing
# sensitive veterinary records in production.

MEDIA_URL = "media/"

MEDIA_ROOT = BASE_DIR / "media"


# ==========================================================
# 14. DEFAULT PRIMARY KEY
# ==========================================================

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


# ==========================================================
# 15. REACT FRONTEND CONNECTION
# ==========================================================

# React Vite development server origins.

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

CSRF_TRUSTED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


# ==========================================================
# 16. DJANGO REST FRAMEWORK
# ==========================================================

REST_FRAMEWORK = {

    # JWT authentication for React API requests.
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],

    # Require authentication unless a view explicitly
    # allows public access, such as registration/login.
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],

    # Default API pagination.
    "DEFAULT_PAGINATION_CLASS": (
        "rest_framework.pagination.PageNumberPagination"
    ),

    "PAGE_SIZE": 10,

}


# ==========================================================
# 17. JWT AUTHENTICATION SETTINGS
# ==========================================================

SIMPLE_JWT = {

    # Access token expires after 30 minutes.
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=30),

    # Refresh token expires after 1 day.
    "REFRESH_TOKEN_LIFETIME": timedelta(days=1),

    # Refresh tokens are not rotated automatically.
    "ROTATE_REFRESH_TOKENS": False,

    # Enables refresh-token revocation via blacklist.
    "BLACKLIST_AFTER_ROTATION": False,

    # Bearer token format.
    "AUTH_HEADER_TYPES": ("Bearer",),

    # Use Django's existing user ID.
    "USER_ID_FIELD": "id",

    "USER_ID_CLAIM": "user_id",

}


# ==========================================================
# 18. FILE UPLOAD LIMITS
# ==========================================================

# Maximum size of in-memory uploads: 5 MB.
# This is not a complete per-image upload restriction.
# Image validation will be implemented in serializers.

FILE_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024

DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024


# ==========================================================
# END OF SETTINGS
# ==========================================================
