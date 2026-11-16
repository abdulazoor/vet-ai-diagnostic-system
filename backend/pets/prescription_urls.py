
"""
=====================================================
VETERINARY PRESCRIPTION API URLS
=====================================================

Happy Paws - Veterinary Prescription Management

Endpoints:
GET  /api/prescriptions/
POST /api/prescriptions/
GET  /api/prescriptions/<id>/

=====================================================
"""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import PrescriptionViewSet


# =====================================================
# PRESCRIPTION ROUTER
# =====================================================

router = DefaultRouter()

router.register(
    "",
    PrescriptionViewSet,
    basename="prescription",
)


# =====================================================
# URL PATTERNS
# =====================================================

urlpatterns = [
    path("", include(router.urls)),
]
