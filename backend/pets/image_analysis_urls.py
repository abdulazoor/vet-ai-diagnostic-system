
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import PetImageAnalysisViewSet


router = DefaultRouter()

router.register(
    "",
    PetImageAnalysisViewSet,
    basename="image-analysis",
)

urlpatterns = [
    path("", include(router.urls)),
]
