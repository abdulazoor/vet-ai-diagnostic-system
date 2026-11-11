
from rest_framework import serializers

from .models import Pet, PetImageAnalysis, SymptomRecord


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
