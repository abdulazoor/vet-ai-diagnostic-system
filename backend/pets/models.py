
from django.conf import settings
from django.db import models

from .storage import PrivateImageStorage


# =====================================================
# 1. PET PROFILE MODEL
# =====================================================

class Pet(models.Model):

    SPECIES_CHOICES = [
        ("dog", "Dog"),
        ("cat", "Cat"),
        ("rabbit", "Rabbit"),
        ("bird", "Bird"),
        ("other", "Other"),
    ]

    SEX_CHOICES = [
        ("male", "Male"),
        ("female", "Female"),
        ("unknown", "Unknown"),
    ]

    # Registered owner of the pet
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="pets",
    )

    name = models.CharField(
        max_length=100,
    )

    species = models.CharField(
        max_length=20,
        choices=SPECIES_CHOICES,
    )

    breed = models.CharField(
        max_length=100,
        blank=True,
    )

    age = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Age in years",
    )

    sex = models.CharField(
        max_length=10,
        choices=SEX_CHOICES,
        default="unknown",
    )

    weight = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Weight in kilograms",
    )

    # Existing pet profile image storage
    # Preserved to maintain My Pets functionality
    image = models.ImageField(
        upload_to="pets/",
        null=True,
        blank=True,
    )

    medical_history = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]

        verbose_name = "Pet"
        verbose_name_plural = "Pets"

    def __str__(self):
        return f"{self.name} - {self.owner.username}"


# =====================================================
# 2. PET IMAGE ANALYSIS MODEL
# =====================================================

class PetImageAnalysis(models.Model):

    STATUS_CHOICES = [
        ("pending", "Waiting for AI analysis"),
        ("processing", "Processing"),
        ("completed", "Completed"),
        ("failed", "Failed"),
    ]

    # Owner who uploaded the image
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="pet_image_analyses",
    )

    # Pet associated with the image
    pet = models.ForeignKey(
        Pet,
        on_delete=models.CASCADE,
        related_name="image_analyses",
    )

    # Store diagnostic images privately
    image = models.ImageField(
        upload_to="pet_analysis/",
        storage=PrivateImageStorage(),
    )

    # Original uploaded filename
    original_filename = models.CharField(
        max_length=255,
        blank=True,
    )

    # AI processing status
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending",
    )

    # Reserved for future AI predictions
    ai_prediction = models.CharField(
        max_length=255,
        blank=True,
    )

    # Reserved for future confidence scores
    confidence_score = models.FloatField(
        null=True,
        blank=True,
    )

    # Reserved for AI analysis explanations
    analysis_notes = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]

        verbose_name = "Pet Image Analysis"
        verbose_name_plural = "Pet Image Analyses"

    def __str__(self):
        return (
            f"Image analysis #{self.pk} - "
            f"{self.pet.name}"
        )


# =====================================================
# 3. PET SYMPTOM RECORD MODEL
# =====================================================

class SymptomRecord(models.Model):

    # Severity options from SymptomForm.jsx
    SEVERITY_CHOICES = [
        ("Mild", "Mild"),
        ("Moderate", "Moderate"),
        ("Severe", "Severe"),
    ]

    # Allowed symptom identifiers from SymptomForm.jsx
    SYMPTOM_CHOICES = [
        ("vomiting", "Vomiting"),
        ("appetite_loss", "Appetite Loss"),
        ("skin_infection", "Skin Infection"),
        ("abnormal_behaviour", "Abnormal Behaviour"),
        ("other", "Other Medical Concern"),
    ]

    # Authenticated pet owner
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="symptom_records",
    )

    # Registered pet associated with symptoms
    pet = models.ForeignKey(
        Pet,
        on_delete=models.CASCADE,
        related_name="symptom_records",
    )

    # Multiple symptoms selected in the frontend
    #
    # Example:
    # ["vomiting", "appetite_loss"]
    #
    # Django JSONField is supported by MySQL.
    symptoms = models.JSONField(
        default=list,
        help_text="List of selected symptom identifiers",
    )

    # Duration entered by the pet owner
    #
    # Examples:
    # "2 days", "1 week", "3 hours"
    duration = models.CharField(
        max_length=255,
    )

    # Observed severity
    severity = models.CharField(
        max_length=20,
        choices=SEVERITY_CHOICES,
    )

    # Additional medical concerns
    additional_details = models.TextField(
        blank=True,
    )

    # Date and time of initial submission
    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    # Date and time of latest update
    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]

        verbose_name = "Pet Symptom Record"
        verbose_name_plural = "Pet Symptom Records"

    def __str__(self):
        return (
            f"Symptom record #{self.pk} - "
            f"{self.pet.name} - "
            f"{self.severity}"
        )
