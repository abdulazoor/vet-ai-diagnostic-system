
from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import (
    Pet,
    PetImageAnalysis,
    SymptomRecord,
    VeterinaryCase,
    Prescription,
)


# =====================================================
# 1. PET PROFILE SERIALIZER
# =====================================================

class PetSerializer(serializers.ModelSerializer):

    owner = serializers.PrimaryKeyRelatedField(
        read_only=True
    )

    class Meta:
        model = Pet

        fields = [
            "id",
            "owner",
            "name",
            "species",
            "breed",
            "age",
            "sex",
            "weight",
            "image",
            "medical_history",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "owner",
            "created_at",
            "updated_at",
        ]

    def validate_image(self, value):

        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                "Image must be 5 MB or smaller."
            )

        return value


# =====================================================
# 2. PET IMAGE ANALYSIS SERIALIZER
# =====================================================

class PetImageAnalysisSerializer(serializers.ModelSerializer):

    owner = serializers.PrimaryKeyRelatedField(
        read_only=True
    )

    pet = serializers.PrimaryKeyRelatedField(
        queryset=Pet.objects.none()
    )

    pet_name = serializers.CharField(
        source="pet.name",
        read_only=True
    )

    image = serializers.ImageField(
        write_only=True
    )

    image_url = serializers.SerializerMethodField()

    class Meta:
        model = PetImageAnalysis

        fields = [
            "id",
            "owner",
            "pet",
            "pet_name",
            "image",
            "image_url",
            "original_filename",
            "status",
            "ai_prediction",
            "confidence_score",
            "analysis_notes",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "owner",
            "pet_name",
            "image_url",
            "original_filename",
            "status",
            "ai_prediction",
            "confidence_score",
            "analysis_notes",
            "created_at",
            "updated_at",
        ]

    def get_fields(self):

        fields = super().get_fields()

        request = self.context.get("request")

        if request and request.user.is_authenticated:
            fields["pet"].queryset = Pet.objects.filter(
                owner=request.user
            )

        return fields

    def validate_image(self, value):

        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                "Image must be 5 MB or smaller."
            )

        allowed_types = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ]

        if value.content_type not in allowed_types:
            raise serializers.ValidationError(
                "Only JPG, PNG, and WebP images are allowed."
            )

        return value

    def get_image_url(self, obj):

        request = self.context.get("request")

        if not request:
            return None

        return request.build_absolute_uri(
            f"/api/image-analyses/{obj.pk}/image/"
        )

    def create(self, validated_data):

        request = self.context["request"]

        uploaded_image = validated_data["image"]

        validated_data["owner"] = request.user

        validated_data["original_filename"] = (
            uploaded_image.name[:255]
        )

        return super().create(validated_data)


# =====================================================
# 3. PET SYMPTOM RECORD SERIALIZER
# =====================================================

class SymptomRecordSerializer(serializers.ModelSerializer):

    # The owner is assigned by the backend, never the frontend.
    owner = serializers.PrimaryKeyRelatedField(
        read_only=True
    )

    # Accept React's petId field and map it to the pet FK.
    petId = serializers.PrimaryKeyRelatedField(
        source="pet",
        queryset=Pet.objects.none(),
    )

    # Return the associated pet's name.
    petName = serializers.CharField(
        source="pet.name",
        read_only=True
    )

    # Map the React camelCase field to Django's snake_case.
    additionalDetails = serializers.CharField(
        source="additional_details",
        required=False,
        allow_blank=True,
        max_length=10000,
    )

    createdAt = serializers.DateTimeField(
        source="created_at",
        read_only=True
    )

    updatedAt = serializers.DateTimeField(
        source="updated_at",
        read_only=True
    )

    class Meta:

        model = SymptomRecord

        fields = [
            "id",
            "owner",
            "petId",
            "petName",
            "symptoms",
            "duration",
            "severity",
            "additionalDetails",
            "createdAt",
            "updatedAt",
        ]

        read_only_fields = [
            "id",
            "owner",
            "petName",
            "createdAt",
            "updatedAt",
        ]

    # Only allow pets belonging to the authenticated user.
    def get_fields(self):

        fields = super().get_fields()

        request = self.context.get("request")

        if request and request.user.is_authenticated:
            fields["petId"].queryset = Pet.objects.filter(
                owner=request.user
            )

        return fields

    # Validate the selected symptoms.
    def validate_symptoms(self, value):

        if not isinstance(value, list) or not value:
            raise serializers.ValidationError(
                "Please select at least one symptom."
            )

        allowed_symptoms = {
            "vomiting",
            "appetite_loss",
            "skin_infection",
            "abnormal_behaviour",
            "other",
        }

        if any(
            not isinstance(symptom, str)
            or symptom not in allowed_symptoms
            for symptom in value
        ):
            raise serializers.ValidationError(
                "One or more selected symptoms are invalid."
            )

        if len(value) != len(set(value)):
            raise serializers.ValidationError(
                "Duplicate symptoms are not allowed."
            )

        return value

    # Validate symptom duration.
    def validate_duration(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Please enter the symptom duration."
            )

        return value

    # Cross-field validation.
    def validate(self, attrs):

        symptoms = attrs.get(
            "symptoms",
            getattr(self.instance, "symptoms", [])
        )

        additional_details = attrs.get(
            "additional_details",
            getattr(
                self.instance,
                "additional_details",
                ""
            )
        )

        if (
            "other" in symptoms
            and not additional_details.strip()
        ):
            raise serializers.ValidationError({
                "additionalDetails":
                    "Please describe the other medical concern."
            })

        return attrs

    # Save the authenticated user as the owner.
    def create(self, validated_data):

        request = self.context["request"]

        validated_data["owner"] = request.user

        return super().create(validated_data)


# =====================================================
# 4. VETERINARY CASE SERIALIZER
# =====================================================

class VeterinaryCaseSerializer(serializers.ModelSerializer):

    # React-friendly output fields
    petId = serializers.PrimaryKeyRelatedField(
        source="pet",
        queryset=Pet.objects.none(),
    )

    pet = PetSerializer(read_only=True)

    owner = serializers.PrimaryKeyRelatedField(
        read_only=True
    )

    veterinarianName = serializers.SerializerMethodField()

    # Required on case creation. Only active, verified veterinarians qualify.
    veterinarianId = serializers.PrimaryKeyRelatedField(
        source="veterinarian",
        queryset=get_user_model().objects.filter(
            role="veterinarian",
            is_verified=True,
            is_active=True,
        ),
        required=True,
    )

    symptomRecordIds = serializers.PrimaryKeyRelatedField(
        source="symptom_records",
        queryset=SymptomRecord.objects.none(),
        many=True,
        required=False,
        write_only=True,
    )

    imageAnalysisIds = serializers.PrimaryKeyRelatedField(
        source="image_analyses",
        queryset=PetImageAnalysis.objects.none(),
        many=True,
        required=False,
        write_only=True,
    )

    symptoms = serializers.SerializerMethodField()
    images = serializers.SerializerMethodField()

    chiefComplaint = serializers.CharField(
        source="chief_complaint",
        required=False,
        allow_blank=True,
    )

    assessmentStatus = serializers.CharField(
        source="assessment_status",
        read_only=True,
    )

    aiSuggestion = serializers.CharField(
        source="ai_suggestion",
        read_only=True,
    )

    clinicalAssessment = serializers.CharField(
        source="clinical_assessment",
        read_only=True,
    )

    veterinarianNotes = serializers.CharField(
        source="veterinarian_notes",
        read_only=True,
    )

    createdAt = serializers.DateTimeField(
        source="created_at",
        read_only=True,
    )

    updatedAt = serializers.DateTimeField(
        source="updated_at",
        read_only=True,
    )

    reviewedAt = serializers.DateTimeField(
        source="reviewed_at",
        read_only=True,
    )

    class Meta:
        model = VeterinaryCase

        fields = [
            "id",
            "owner",
            "petId",
            "pet",
            "veterinarianId",
            "veterinarianName",
            "symptomRecordIds",
            "imageAnalysisIds",
            "symptoms",
            "images",
            "chiefComplaint",
            "status",
            "assessmentStatus",
            "aiSuggestion",
            "clinicalAssessment",
            "veterinarianNotes",
            "createdAt",
            "updatedAt",
            "reviewedAt",
        ]

        read_only_fields = [
            "id",
            "owner",
            "pet",
            "veterinarianName",
            "symptoms",
            "images",
            "status",
            "assessmentStatus",
            "aiSuggestion",
            "clinicalAssessment",
            "veterinarianNotes",
            "createdAt",
            "updatedAt",
            "reviewedAt",
        ]

    # -------------------------------------------------
    # Restrict submitted records to the current owner
    # -------------------------------------------------

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")

        # The selected veterinarian is fixed after creation; reassignment
        # must be performed through a separate, authorized backend workflow.
        if self.instance is not None:
            fields["veterinarianId"].read_only = True
            fields["veterinarianId"].required = False

        if request and request.user.is_authenticated:
            user = request.user

            if getattr(user, "role", None) == "pet_owner":
                fields["petId"].queryset = Pet.objects.filter(
                    owner=user
                )

                fields["symptomRecordIds"].child_relation.queryset = (
                    SymptomRecord.objects.filter(
                        owner=user,
                        pet__owner=user,
                    )
                )

                fields["imageAnalysisIds"].child_relation.queryset = (
                    PetImageAnalysis.objects.filter(
                        owner=user,
                        pet__owner=user,
                    )
                )

        return fields

    # -------------------------------------------------
    # Display assigned veterinarian
    # -------------------------------------------------

    def get_veterinarianName(self, obj):
        veterinarian = obj.veterinarian

        if veterinarian is None:
            return "Not assigned"

        full_name = veterinarian.get_full_name().strip()
        return (
            full_name
            or getattr(veterinarian, "full_name", "")
            or getattr(veterinarian, "username", "")
            or f"Veterinarian #{veterinarian.pk}"
        )

    # -------------------------------------------------
    # Display linked symptoms
    # -------------------------------------------------

    def get_symptoms(self, obj):
        symptom_names = dict(SymptomRecord.SYMPTOM_CHOICES)
        results = []

        for record in obj.symptom_records.all():
            for symptom_id in record.symptoms:
                results.append({
                    "name": symptom_names.get(
                        symptom_id,
                        symptom_id,
                    ),
                    "recordId": record.pk,
                    "severity": record.severity,
                    "duration": record.duration,
                })

        return results

    # -------------------------------------------------
    # Display linked image analyses
    # -------------------------------------------------

    def get_images(self, obj):
        request = self.context.get("request")
        results = []

        for analysis in obj.image_analyses.all():
            image_url = None

            if request is not None:
                image_url = request.build_absolute_uri(
                    f"/api/image-analyses/{analysis.pk}/image/"
                )

            results.append({
                "id": analysis.pk,
                "imageUrl": image_url,
                "status": analysis.status,
                "aiPrediction": analysis.ai_prediction,
                "confidenceScore": analysis.confidence_score,
                "analysisNotes": analysis.analysis_notes,
                "createdAt": analysis.created_at,
            })

        return results

    # -------------------------------------------------
    # Validate case submission
    # -------------------------------------------------

    def validate(self, attrs):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            raise serializers.ValidationError(
                "Authentication is required."
            )

        if getattr(request.user, "role", None) != "pet_owner":
            raise serializers.ValidationError(
                "Only pet owners can submit veterinary cases."
            )

        pet = attrs.get(
            "pet",
            getattr(self.instance, "pet", None),
        )

        if pet is None or pet.owner_id != request.user.pk:
            raise serializers.ValidationError({
                "petId": "Please select one of your registered pets."
            })

        symptom_records = attrs.get("symptom_records", [])
        image_analyses = attrs.get("image_analyses", [])

        for record in symptom_records:
            if record.owner_id != request.user.pk or record.pet_id != pet.pk:
                raise serializers.ValidationError({
                    "symptomRecordIds":
                        "All selected symptom records must belong to the selected pet."
                })

        for analysis in image_analyses:
            if analysis.owner_id != request.user.pk or analysis.pet_id != pet.pk:
                raise serializers.ValidationError({
                    "imageAnalysisIds":
                        "All selected images must belong to the selected pet."
                })

        if self.instance is None:
            if attrs.get("veterinarian") is None:
                raise serializers.ValidationError({
                    "veterinarianId": "Please select a verified veterinarian."
                })
            if not symptom_records and not image_analyses:
                raise serializers.ValidationError(
                    "Please select at least one symptom record or image analysis."
                )

        return attrs

    # -------------------------------------------------
    # Save owner automatically
    # -------------------------------------------------

    def create(self, validated_data):
        request = self.context["request"]
        validated_data["owner"] = request.user

        return super().create(validated_data)


# =====================================================
# 5. VETERINARY PRESCRIPTION SERIALIZER
# =====================================================

class PrescriptionSerializer(serializers.ModelSerializer):
    # The case is selected by ID. Pet and veterinarian are always
    # derived from that case and the authenticated account.
    caseId = serializers.PrimaryKeyRelatedField(
        source="case",
        queryset=VeterinaryCase.objects.none(),
    )

    petId = serializers.IntegerField(source="pet_id", read_only=True)
    veterinarianId = serializers.IntegerField(
        source="veterinarian_id", read_only=True
    )
    petName = serializers.CharField(source="pet.name", read_only=True)
    createdAt = serializers.DateTimeField(
        source="created_at", read_only=True
    )
    updatedAt = serializers.DateTimeField(
        source="updated_at", read_only=True
    )

    class Meta:
        model = Prescription
        fields = [
            "id",
            "caseId",
            "petId",
            "petName",
            "veterinarianId",
            "medication",
            "dosage",
            "frequency",
            "duration",
            "instructions",
            "createdAt",
            "updatedAt",
        ]
        read_only_fields = [
            "id", "petId", "petName", "veterinarianId",
            "createdAt", "updatedAt",
        ]

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            user = request.user
            if (
                getattr(user, "role", None) == "veterinarian"
                and getattr(user, "is_verified", False)
                and user.is_active
            ):
                fields["caseId"].queryset = VeterinaryCase.objects.filter(
                    veterinarian=user,
                )
        # Reassigning a prescription to another case is prohibited.
        if self.instance is not None:
            fields["caseId"].read_only = True
            fields["caseId"].required = False
        return fields

    def validate(self, attrs):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication is required.")

        user = request.user
        if (
            getattr(user, "role", None) != "veterinarian"
            or not getattr(user, "is_verified", False)
            or not user.is_active
        ):
            raise serializers.ValidationError(
                "Only active, verified veterinarians can issue prescriptions."
            )

        case = attrs.get("case") or getattr(self.instance, "case", None)
        if case is None or case.veterinarian_id != user.pk:
            raise serializers.ValidationError({
                "caseId": "This case is not assigned to you."
            })
        if case.status == "Cancelled":
            raise serializers.ValidationError({
                "caseId": "Cannot issue a prescription for a cancelled case."
            })
        if case.owner_id != case.pet.owner_id:
            raise serializers.ValidationError({
                "caseId": "The case and pet ownership do not match."
            })

        for field in ("medication", "dosage", "frequency", "duration"):
            value = attrs.get(field, getattr(self.instance, field, ""))
            if not isinstance(value, str) or not value.strip():
                raise serializers.ValidationError({
                    field: "This field cannot be empty."
                })
            attrs[field] = value.strip()

        if "instructions" in attrs:
            attrs["instructions"] = attrs["instructions"].strip()

        return attrs

    def create(self, validated_data):
        request = self.context["request"]
        case = validated_data["case"]
        # Never accept pet or veterinarian identity from the client.
        validated_data["pet"] = case.pet
        validated_data["veterinarian"] = request.user
        return super().create(validated_data)
