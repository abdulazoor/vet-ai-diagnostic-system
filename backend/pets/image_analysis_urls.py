
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import PetImageAnalysisViewSet


# =====================================================
# PET IMAGE ANALYSIS API ROUTES
# =====================================================
# Preserves the existing upload, list, retrieve,
# delete, and secure image access endpoints.
#
# The AI prediction endpoint is registered
# automatically from the @action in views.py.
# =====================================================

router = DefaultRouter()

router.register(
    "",
    PetImageAnalysisViewSet,
    basename="image-analysis",
)

urlpatterns = [
    path("", include(router.urls)),
]
