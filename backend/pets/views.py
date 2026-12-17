
import mimetypes
import logging


from django.http import FileResponse, Http404
from django.utils import timezone

from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import (
    PermissionDenied,
    ValidationError,
)
from rest_framework.parsers import (
    JSONParser,
    MultiPartParser,
    FormParser,
)
from rest_framework.response import Response

from .models import (
    Pet,
    PetImageAnalysis,
    SymptomRecord,
    VeterinaryCase,
    Prescription,
)

from .serializers import (
    PetSerializer,
    PetImageAnalysisSerializer,
    SymptomRecordSerializer,
    VeterinaryCaseSerializer,
    PrescriptionSerializer,
)


logger = logging.getLogger(__name__)


def _refresh_case_ai(case):
    """Update only preliminary AI fields, never clinical review or prescriptions."""
    if case.pet.species not in ("dog", "cat", "rabbit","hamster"):
        return

    images = list(case.image_analyses.filter(
        status="completed"
    ).exclude(ai_prediction="").order_by("-created_at"))
    symptoms = list(case.symptom_records.all().order_by("-created_at"))

    latest = images[0] if images else None
    confidence = (
        f"{latest.confidence_score * 100:.2f}%"
        if latest and latest.confidence_score is not None else "Unavailable"
    )
    assessment_status = "Completed" if latest else "Preliminary"
    image_lines = ([f"Predicted category: {latest.ai_prediction}",
                    f"Model confidence: {confidence}"] if latest else
                   ["No usable image classification is available."])
    for image in case.image_analyses.exclude(status="completed"):
        image_lines.append(f"Image #{image.pk}: {image.analysis_notes or image.status}")
    lines = [
        "PRELIMINARY AI-ASSISTED ASSESSMENT",
        "",
        f"Pet: {case.pet.name}",
        "",
        "IMAGE ANALYSIS",
        *image_lines,
        "",
        "OWNER-REPORTED SYMPTOMS",
    ]
    if symptoms:
        for symptom in symptoms:
            names = symptom.symptoms or []
            if not isinstance(names, list):
                names = [str(names)]
            lines.extend([
                f"Symptoms: {', '.join(map(str, names)) or 'Not specified'}",
                f"Duration: {symptom.duration or 'Not specified'}",
                f"Severity: {symptom.severity or 'Not specified'}",
                f"Additional details: {symptom.additional_details or 'None provided'}",
                "",
            ])
    else:
        lines.extend(["No symptoms linked to this case.", ""])

    lines.extend([
        "INTEGRATED OBSERVATION",
        "Any available image category is preliminary. "
        "Owner-reported symptoms are listed separately and have not been "
        "independently diagnosed by AI. These observations do not confirm "
        "a diagnosis.",
        "",
        "VETERINARY REVIEW REQUIRED",
        "A veterinarian must examine the pet and decide whether testing "
        "or treatment is appropriate. Model confidence is not clinical certainty.",
    ])
    new_summary = "\n".join(lines)
    if case.ai_suggestion != new_summary or case.assessment_status != assessment_status:
        case.ai_suggestion = new_summary
        case.assessment_status = assessment_status
        case.save(update_fields=["ai_suggestion", "assessment_status"])


def _refresh_cases_for_image(record):
    for case in VeterinaryCase.objects.filter(
        image_analyses=record,
        owner_id=record.owner_id,
        pet_id=record.pet_id,
    ).select_related("pet").distinct():
        _refresh_case_ai(case)


def _refresh_cases_for_symptom(record):
    for case in VeterinaryCase.objects.filter(
        symptom_records=record,
        owner_id=record.owner_id,
        pet_id=record.pet_id,
    ).select_related("pet").distinct():
        _refresh_case_ai(case)


def _run_image_prediction(record):
    """Validate before classification; preserve private uploads for review."""
    from .ai_inference import (
        classify_dog_skin_image, classify_cat_skin_image,
        classify_rabbit_skin_image, classify_hamster_skin_image,
        validate_pet_image, ModelInferenceError,
    )
    classifiers = {
        "dog": classify_dog_skin_image, "cat": classify_cat_skin_image,
        "rabbit": classify_rabbit_skin_image, "hamster": classify_hamster_skin_image,
    }
    species = record.pet.species
    if species not in classifiers or not record.image:
        return
    claimed = PetImageAnalysis.objects.filter(pk=record.pk).exclude(
        status="processing"
    ).update(status="processing", ai_prediction="", confidence_score=None,
             analysis_notes="", updated_at=timezone.now())
    if not claimed:
        record.refresh_from_db()
        return

    status, label, confidence = "failed", "", None
    notes = "Image analysis could not be completed. Please retry later or consult a veterinarian."
    try:
        _refresh_cases_for_image(record)
        with record.image.open("rb") as image_file:
            validation = validate_pet_image(image_file, species)
            if validation.get("decision") == "quality_error":
                raise ModelInferenceError("Image quality assessment failed.")
            if validation.get("accepted") is not True:
                notes = "Validation withheld: " + validation["message"]
            elif species in {"rabbit", "hamster"}:
                # Wound-only classifiers cannot establish whether a wound exists.
                notes = ("Validation withheld: Image quality and species checks passed, "
                         "but this wound-only model cannot establish whether a wound is present. "
                         "Veterinary review is required until wound screening is available.")
            else:
                image_file.seek(0)
                prediction = classifiers[species](image_file)
                candidate = prediction["label"]
                score = float(prediction["confidence"])
                if not isinstance(candidate, str) or not candidate.strip() or not 0 <= score <= 1:
                    raise ValueError("Invalid AI model output")
                status, label, confidence = "completed", candidate, score
                notes = ("Preliminary AI image classification only; not a diagnosis. "
                         "The model cannot establish that the pet is healthy or rule out wounds. "
                         "Veterinary review is required.")
                if validation.get("warnings"):
                    notes += " Image quality warnings: " + " ".join(validation["warnings"])
    except Exception:
        logger.exception("Automatic AI prediction failed for image %s", record.pk)
    PetImageAnalysis.objects.filter(pk=record.pk).update(
        status=status, ai_prediction=label, confidence_score=confidence,
        analysis_notes=notes, updated_at=timezone.now(),
    )
    record.refresh_from_db()
    try:
        _refresh_cases_for_image(record)
    except Exception:
        logger.exception("Could not refresh cases for image %s", record.pk)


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

        return (
            Pet.objects
            .filter(owner=user)
            .order_by("-created_at")
        )

    def perform_create(self, serializer):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can register pets."
            )

        serializer.save(owner=user)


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
        owner_images = PetImageAnalysis.objects.filter(
            owner=user, pet__owner=user
        )

        if user.role == "pet_owner":
            return owner_images.select_related("pet").order_by("-created_at")

        # Veterinarians can only read images explicitly linked to their
        # assigned cases. No upload, deletion, or owner-only listing.
        if (
            user.role == "veterinarian"
            and getattr(user, "is_verified", False)
            and user.is_active
            and self.action in ("image", "retrieve")
        ):
            allowed_ids = VeterinaryCase.objects.filter(
                veterinarian=user
            ).values_list("image_analyses__pk", flat=True)
            return (
                PetImageAnalysis.objects.filter(pk__in=allowed_ids)
                .select_related("pet")
                .order_by("-created_at")
            )

        return PetImageAnalysis.objects.none()

    def perform_create(self, serializer):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can upload images."
            )

        pet = serializer.validated_data["pet"]

        if pet.owner_id != user.pk:
            raise PermissionDenied(
                "You can only upload images "
                "for your own pets."
            )

        record = serializer.save(owner=user)
        # Upload succeeds even if species-specific AI inference is unavailable.
        _run_image_prediction(record)

    # -------------------------------------------------
    # AI IMAGE CLASSIFICATION (OWNER-ONLY)
    # POST /api/image-analyses/{id}/predict/
    # -------------------------------------------------

    @action(detail=True, methods=["post"], url_path="predict")
    def predict(self, request, pk=None):
        """Run preliminary dog/cat/rabbit skin classification on an existing private image.

        This action is owner-only. Veterinarians review saved results through
        the existing case and image APIs; they cannot initiate predictions.
        """
        user = request.user
        if getattr(user, "role", None) != "pet_owner":
            raise PermissionDenied("Only pet owners can request AI analysis.")

        record = self.get_object()
        if record.owner_id != user.pk or record.pet.owner_id != user.pk:
            raise PermissionDenied("You can only analyze images of your own pets.")

        if record.pet.species not in ("dog", "cat", "rabbit","hamster"):
            raise ValidationError({
                "pet": "The current image classifiers support dogs, cats, hamster and rabbits only."
            })

        if not record.image:
            raise ValidationError({"image": "No image has been uploaded."})

        if record.status == "processing":
            raise ValidationError({
                "status": "This image is already being processed."
            })

        _run_image_prediction(record)
        if record.status == "failed" and not record.analysis_notes.startswith("Validation withheld:"):
            return Response(
                {"detail": "AI analysis is temporarily unavailable."},
                status=503,
            )
        if record.status == "processing":
            return Response({"detail": "AI analysis is already processing."}, status=409)
        return Response(self.get_serializer(record).data)

    # -------------------------------------------------
    # SECURE PRIVATE IMAGE ACCESS
    # -------------------------------------------------

    @action(
        detail=True,
        methods=["get"],
        url_path="image",
    )
    def image(self, request, pk=None):

        # get_object() uses the owner-filtered queryset.
        # This prevents access to another owner's image.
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

    # -------------------------------------------------
    # DELETE IMAGE AND STORED FILE
    # -------------------------------------------------

    def perform_destroy(self, instance):

        image_field = instance.image
        cases = list(instance.veterinary_cases.all())

        instance.delete()
        for case in cases:
            _refresh_case_ai(case)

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

    # -------------------------------------------------
    # CREATE SYMPTOM RECORD
    # -------------------------------------------------

    def perform_create(self, serializer):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can submit symptoms."
            )

        pet = serializer.validated_data["pet"]

        if pet.owner_id != user.pk:
            raise PermissionDenied(
                "You can only submit symptoms "
                "for your own pets."
            )

        record = serializer.save(owner=user)
        _refresh_cases_for_symptom(record)

    # -------------------------------------------------
    # UPDATE SYMPTOM RECORD
    # -------------------------------------------------

    def perform_update(self, serializer):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can update symptoms."
            )

        existing_pet = serializer.instance.pet

        requested_pet = serializer.validated_data.get(
            "pet",
            existing_pet,
        )

        if requested_pet.pk != existing_pet.pk:
            raise PermissionDenied(
                "You cannot change the pet associated "
                "with an existing symptom record."
            )

        if existing_pet.owner_id != user.pk:
            raise PermissionDenied(
                "You can only update symptoms "
                "for your own pets."
            )

        record = serializer.save()
        _refresh_cases_for_symptom(record)

    # -------------------------------------------------
    # DELETE SYMPTOM RECORD
    # -------------------------------------------------

    def perform_destroy(self, instance):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can delete symptoms."
            )

        if (
            instance.owner_id != user.pk
            or instance.pet.owner_id != user.pk
        ):
            raise PermissionDenied(
                "You can only delete your own "
                "symptom records."
            )

        affected_case_ids = list(VeterinaryCase.objects.filter(
            symptom_records=instance
        ).values_list("pk", flat=True))
        instance.delete()
        for case in VeterinaryCase.objects.filter(pk__in=affected_case_ids).select_related("pet"):
            _refresh_case_ai(case)


# =====================================================
# 4. VETERINARY CASE MANAGEMENT API
# =====================================================

class VeterinaryCaseViewSet(viewsets.ModelViewSet):

    serializer_class = VeterinaryCaseSerializer

    permission_classes = [
        permissions.IsAuthenticated,
    ]

    parser_classes = [
        JSONParser,
    ]

    http_method_names = [
        "get",
        "post",
        "patch",
        "head",
        "options",
    ]

    # -------------------------------------------------
    # ROLE-BASED CASE ACCESS
    # -------------------------------------------------

    def get_queryset(self):

        user = self.request.user

        queryset = (
            VeterinaryCase.objects
            .select_related(
                "pet",
                "owner",
                "veterinarian",
            )
            .prefetch_related(
                "symptom_records",
                "image_analyses",
            )
            .order_by("-created_at")
        )

        # Pet owners see only their own cases.
        if user.role == "pet_owner":
            return queryset.filter(
                owner=user,
                pet__owner=user,
            )

        # Verified veterinarians see only
        # cases explicitly assigned to them.
        if (
            user.role == "veterinarian"
            and getattr(user, "is_verified", False)
        ):
            return queryset.filter(
                veterinarian=user,
            )

        return queryset.none()

    # -------------------------------------------------
    # VETERINARIAN ASSIGNMENT DIAGNOSTICS
    # -------------------------------------------------

    @action(detail=False, methods=["get"], url_path="assignment-check")
    def assignment_check(self, request):
        """Check only the requesting veterinarian's own case assignments."""
        user = request.user

        if user.role != "veterinarian" or not getattr(user, "is_verified", False):
            raise PermissionDenied("A verified veterinarian account is required.")

        assigned_cases = VeterinaryCase.objects.filter(veterinarian=user)

        return Response({
            "veterinarian_id": user.pk,
            "is_verified": True,
            "assigned_case_count": assigned_cases.count(),
            "assigned_case_ids": list(assigned_cases.values_list("pk", flat=True)),
            "message": (
                "These are cases explicitly assigned to this veterinarian. "
                "Pet owners select a verified veterinarian during submission."
            ),
        })

    # -------------------------------------------------
    # SUBMIT NEW VETERINARY CASE
    # -------------------------------------------------

    def perform_create(self, serializer):

        user = self.request.user

        if user.role != "pet_owner":
            raise PermissionDenied(
                "Only pet owners can submit cases."
            )

        pet = serializer.validated_data["pet"]

        if pet.owner_id != user.pk:
            raise PermissionDenied(
                "You can only submit cases "
                "for your own pets."
            )

        # The serializer validates veterinarianId against active,
        # verified veterinarian accounts and maps it to `veterinarian`.
        veterinarian = serializer.validated_data.get("veterinarian")

        if veterinarian is None:
            raise ValidationError({
                "veterinarianId": "Please select a verified veterinarian."
            })

        # Recheck eligibility at save time in case the account changed
        # after serializer validation.
        if (
            veterinarian.role != "veterinarian"
            or not veterinarian.is_verified
            or not veterinarian.is_active
        ):
            raise ValidationError({
                "veterinarianId": "The selected veterinarian is unavailable."
            })

        case = serializer.save(
            owner=user,
            veterinarian=veterinarian,
            status="Pending Review",
        )
        # The serializer has already linked the selected images and symptoms.
        # Analyze pending dog/cat/rabbit images and populate the preliminary assessment.
        if case.pet.species in ("dog", "cat", "rabbit","hamster"):
            for record in case.image_analyses.select_related("pet").all():
                if record.status in ("pending", "failed") and not record.analysis_notes.startswith("Validation withheld:"):
                    _run_image_prediction(record)
            _refresh_case_ai(case)

    # -------------------------------------------------
    # VETERINARIAN STATUS AND REVIEW UPDATE
    # -------------------------------------------------

    def partial_update(self, request, *args, **kwargs):

        user = request.user

        # get_object() checks case-level access.
        case = self.get_object()

        if user.role != "veterinarian":
            raise PermissionDenied(
                "Only veterinarians can update cases."
            )

        if not getattr(user, "is_verified", False):
            raise PermissionDenied(
                "Veterinarian verification is required."
            )

        if case.veterinarian_id != user.pk:
            raise PermissionDenied(
                "This case is not assigned to you."
            )

        # Prevent updates to owner, pet,
        # assigned veterinarian, AI output,
        # and linked medical evidence.
        allowed_fields = {
            "status",
            "clinicalAssessment",
            "veterinarianNotes",
        }

        submitted_fields = set(request.data.keys())

        if not submitted_fields:
            raise ValidationError(
                "Please provide at least one "
                "field to update."
            )

        if not submitted_fields.issubset(allowed_fields):
            raise ValidationError(
                "One or more submitted fields "
                "cannot be updated."
            )

        # ---------------------------------------------
        # VALIDATE STATUS
        # ---------------------------------------------

        new_status = request.data.get(
            "status",
            case.status,
        )

        valid_statuses = {
            choice[0]
            for choice in VeterinaryCase.STATUS_CHOICES
        }

        if new_status not in valid_statuses:
            raise ValidationError({
                "status": "Invalid case status."
            })

        if new_status == "Cancelled":
            raise ValidationError({
                "status":
                    "Case cancellation requires "
                    "a separate workflow."
            })

        # ---------------------------------------------
        # VALIDATE CLINICAL INFORMATION
        # ---------------------------------------------

        clinical_assessment = request.data.get(
            "clinicalAssessment",
            case.clinical_assessment,
        )

        veterinarian_notes = request.data.get(
            "veterinarianNotes",
            case.veterinarian_notes,
        )

        if not isinstance(clinical_assessment, str):
            raise ValidationError({
                "clinicalAssessment":
                    "Clinical assessment must be text."
            })

        if not isinstance(veterinarian_notes, str):
            raise ValidationError({
                "veterinarianNotes":
                    "Veterinarian notes must be text."
            })

        if (
            new_status == "Completed"
            and not clinical_assessment.strip()
        ):
            raise ValidationError({
                "clinicalAssessment":
                    "A clinical assessment is required "
                    "before completing the case."
            })

        # ---------------------------------------------
        # SAVE VETERINARY REVIEW TO MYSQL
        # ---------------------------------------------

        case.status = new_status

        case.clinical_assessment = clinical_assessment

        case.veterinarian_notes = veterinarian_notes

        if new_status == "Completed":

            if case.reviewed_at is None:
                case.reviewed_at = timezone.now()

        else:
            case.reviewed_at = None

        case.save()

        serializer = self.get_serializer(case)

        return Response(serializer.data)


# =====================================================
# 5. PRESCRIPTION MANAGEMENT API
# =====================================================

class PrescriptionViewSet(viewsets.ModelViewSet):
    """Issue and read prescriptions with case-level access control.

    POST /api/prescriptions/ (assigned verified veterinarian only)
    GET  /api/prescriptions/ (own cases / assigned cases)
    GET  /api/prescriptions/{id}/ (same access rules)

    Prescriptions cannot be edited or deleted through this API.
    """

    serializer_class = PrescriptionSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [JSONParser]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        queryset = Prescription.objects.select_related(
            "case", "pet", "veterinarian"
        ).order_by("-created_at")

        if getattr(user, "role", None) == "pet_owner":
            queryset = queryset.filter(
                case__owner=user,
                case__pet__owner=user,
                pet__owner=user,
            )
        elif (
            getattr(user, "role", None) == "veterinarian"
            and getattr(user, "is_verified", False)
            and user.is_active
        ):
            queryset = queryset.filter(
                case__veterinarian=user,
                veterinarian=user,
            )
        else:
            return queryset.none()

        case_id = self.request.query_params.get("caseId")
        if case_id is not None:
            if not case_id.isdecimal() or int(case_id) < 1:
                raise ValidationError({"caseId": "A valid case ID is required."})
            queryset = queryset.filter(case_id=int(case_id))

        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        if not (
            getattr(user, "role", None) == "veterinarian"
            and getattr(user, "is_verified", False)
            and user.is_active
        ):
            raise PermissionDenied(
                "Only active, verified veterinarians can issue prescriptions."
            )

        # Never trust petId or veterinarianId supplied by the browser.
        # The case determines both the patient and the authorized prescriber.
        case = serializer.validated_data.get("case")
        if case is None:
            raise ValidationError({"caseId": "Please select a veterinary case."})

        if case.veterinarian_id != user.pk:
            raise PermissionDenied("This veterinary case is not assigned to you.")

        if case.status == "Cancelled":
            raise ValidationError({"caseId": "Cannot prescribe for a cancelled case."})

        if case.pet.owner_id != case.owner_id:
            raise ValidationError({"caseId": "Case owner and pet owner do not match."})

        serializer.save(case=case, pet=case.pet, veterinarian=user)
