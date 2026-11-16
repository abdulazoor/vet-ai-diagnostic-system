from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import VeterinaryCaseViewSet

router = DefaultRouter()

router.register(
    "",
    VeterinaryCaseViewSet,
    basename="veterinary-case",
)

urlpatterns = [
    path("", include(router.urls)),
]