
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import SymptomRecordViewSet


router = DefaultRouter()

router.register(
    "",
    SymptomRecordViewSet,
    basename="symptom",
)

urlpatterns = [
    path("", include(router.urls)),
]
