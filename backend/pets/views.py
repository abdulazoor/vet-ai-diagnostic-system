
import mimetypes

from django.http import FileResponse, Http404

from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import (
    JSONParser,
    MultiPartParser,
    FormParser,
)

from .models import (
    Pet,
    PetImageAnalysis,
    SymptomRecord,
)

from .serializers import (
    PetSerializer,
    PetImageAnalysisSerializer,
    SymptomRecordSerializer,
)


# =====================================================
# 1. PET PROFILE API
# =====================================================

class PetViewSet(viewsets.ModelViewSet):

    serializer_class = PetSerializer

    permission_classes = [
        permissions.IsAuthenticated,
    ]

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]

    def get_queryset(self):

        user = self.request.user

        if user.role != "pet_owner":
            return Pet.objects.none()

        return Pet.objects.filter(
            owner=user
        ).order_by("-created_at")

    def perform_create(self, serializer):

        if self.request.user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can register pets."
            )

        serializer.save(
            owner=self.request.user
        )


# =====================================================
# 2. PET IMAGE ANALYSIS API
# =====================================================

class PetImageAnalysisViewSet(viewsets.ModelViewSet):

    serializer_class = PetImageAnalysisSerializer

    permission_classes = [
        permissions.IsAuthenticated,
    ]

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]

    http_method_names = [
        "get",
        "post",
        "delete",
        "head",
        "options",
    ]

    def get_queryset(self):

        user = self.request.user

        if user.role != "pet_owner":
            return PetImageAnalysis.objects.none()

        return (
            PetImageAnalysis.objects
            .filter(
                owner=user,
                pet__owner=user,
            )
            .select_related("pet")
            .order_by("-created_at")
        )

    def perform_create(self, serializer):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can upload images."
            )

        pet = serializer.validated_data["pet"]

        if pet.owner_id != user.id:
            raise PermissionDenied(
                "You can only upload images for your own pets."
            )

        serializer.save(
            owner=user
        )

    @action(
        detail=True,
        methods=["get"],
        url_path="image",
    )
    def image(self, request, pk=None):

        # The owner-filtered queryset protects private images.
        record = self.get_object()

        if not record.image:
            raise Http404("Image not found.")

        try:
            image_file = record.image.open("rb")

        except (FileNotFoundError, OSError, ValueError):
            raise Http404("Image file not found.")

        content_type = (
            mimetypes.guess_type(record.image.name)[0]
            or "application/octet-stream"
        )

        response = FileResponse(
            image_file,
            content_type=content_type,
        )

        response["Cache-Control"] = "private, no-store"
        response["X-Content-Type-Options"] = "nosniff"
        response["Content-Disposition"] = "inline"

        return response

    def perform_destroy(self, instance):

        image_field = instance.image

        instance.delete()

        if image_field:
            image_field.delete(save=False)


# =====================================================
# 3. PET SYMPTOM RECORD API
# =====================================================

class SymptomRecordViewSet(viewsets.ModelViewSet):

    serializer_class = SymptomRecordSerializer

    permission_classes = [
        permissions.IsAuthenticated,
    ]

    parser_classes = [
        JSONParser,
    ]

    http_method_names = [
        "get",
        "post",
        "put",
        "patch",
        "delete",
        "head",
        "options",
    ]

    # Only retrieve symptom records owned by the
    # currently authenticated pet owner.
    def get_queryset(self):

        user = self.request.user

        if user.role != "pet_owner":
            return SymptomRecord.objects.none()

        return (
            SymptomRecord.objects
            .filter(
                owner=user,
                pet__owner=user,
            )
            .select_related("pet")
            .order_by("-created_at")
        )

    # Create a new symptom record.
    def perform_create(self, serializer):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can submit symptoms."
            )

        pet = serializer.validated_data["pet"]

        if pet.owner_id != user.id:
            raise PermissionDenied(
                "You can only submit symptoms for your own pets."
            )

        serializer.save(
            owner=user
        )

    # Update an existing symptom record.
    def perform_update(self, serializer):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can update symptoms."
            )

        # Prevent an existing record from being moved
        # to another pet.
        existing_pet = serializer.instance.pet

        requested_pet = serializer.validated_data.get(
            "pet",
            existing_pet,
        )

        if requested_pet.id != existing_pet.id:
            raise PermissionDenied(
                "You cannot change the pet associated "
                "with an existing symptom record."
            )

        if existing_pet.owner_id != user.id:
            raise PermissionDenied(
                "You can only update symptoms "
                "for your own pets."
            )

        serializer.save()

    # Delete an existing symptom record.
    def perform_destroy(self, instance):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can delete symptoms."
            )

        if (
            instance.owner_id != user.id
            or instance.pet.owner_id != user.id
        ):
            raise PermissionDenied(
                "You can only delete your own "
                "symptom records."
            )

        instance.delete()
