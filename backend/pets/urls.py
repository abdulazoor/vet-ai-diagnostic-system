
"""
=====================================================
PET PROFILE MANAGEMENT API URLS
=====================================================

Project:
Happy Paws - AI-Powered Veterinary Diagnostic
and Prescription Support System

Endpoints:
GET     /api/pets/
POST    /api/pets/
GET     /api/pets/<id>/
PUT     /api/pets/<id>/
PATCH   /api/pets/<id>/
DELETE  /api/pets/<id>/

=====================================================
"""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import PetViewSet


# =====================================================
# PET PROFILE ROUTER
# =====================================================

router = DefaultRouter()

router.register(
    "",
    PetViewSet,
    basename="pet",
)


# =====================================================
# URL PATTERNS
# =====================================================

urlpatterns = [
    path("", include(router.urls)),
]
