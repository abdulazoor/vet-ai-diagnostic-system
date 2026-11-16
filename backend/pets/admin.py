from django.contrib import admin, messages
from django.core.exceptions import ValidationError
from django import forms

from .models import Pet, PetImageAnalysis, SymptomRecord, VeterinaryCase


@admin.register(Pet)
class PetAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "species", "breed", "owner", "created_at")
    list_filter = ("species", "sex", "created_at")
    search_fields = ("name", "breed", "owner__username")
    readonly_fields = ("created_at", "updated_at")
    list_select_related = ("owner",)


@admin.register(PetImageAnalysis)
class PetImageAnalysisAdmin(admin.ModelAdmin):
    list_display = ("id", "pet", "owner", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("pet__name", "owner__username", "original_filename")
    readonly_fields = ("created_at", "updated_at")
    list_select_related = ("pet", "owner")


@admin.register(SymptomRecord)
class SymptomRecordAdmin(admin.ModelAdmin):
    list_display = ("id", "pet", "owner", "severity", "duration", "created_at")
    list_filter = ("severity", "created_at")
    search_fields = ("pet__name", "owner__username")
    readonly_fields = ("created_at", "updated_at")
    list_select_related = ("pet", "owner")


class VeterinaryCaseAdminForm(forms.ModelForm):
    class Meta:
        model = VeterinaryCase
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if "veterinarian" in self.fields:
            user_model = VeterinaryCase._meta.get_field("veterinarian").remote_field.model
            self.fields["veterinarian"].queryset = user_model.objects.filter(
                role="veterinarian", is_verified=True
            )
            self.fields["veterinarian"].help_text = (
                "Assign this case to the exact verified veterinarian account "
                "that will log in to the dashboard."
            )

    def clean(self):
        cleaned = super().clean()
        owner = cleaned.get("owner")
        pet = cleaned.get("pet")
        veterinarian = cleaned.get("veterinarian")
        if owner and pet and pet.owner_id != owner.pk:
            self.add_error("pet", "This pet does not belong to the selected owner.")
        if veterinarian and (
            veterinarian.role != "veterinarian" or not veterinarian.is_verified
        ):
            self.add_error("veterinarian", "Select a verified veterinarian.")
        return cleaned


@admin.register(VeterinaryCase)
class VeterinaryCaseAdmin(admin.ModelAdmin):
    form = VeterinaryCaseAdminForm
    list_display = (
        "id", "pet", "owner", "veterinarian", "status", "created_at"
    )
    list_filter = ("status", "created_at")
    search_fields = ("pet__name", "owner__username", "veterinarian__username")
    readonly_fields = ("created_at", "updated_at", "reviewed_at")
    list_select_related = ("pet", "owner", "veterinarian")
    filter_horizontal = ("symptom_records", "image_analyses")
    fieldsets = (
        ("Case and assignment", {"fields": (
            "owner", "pet", "veterinarian", "status", "chief_complaint"
        )}),
        ("Submitted evidence", {"fields": ("symptom_records", "image_analyses")}),
        ("Clinical review", {"fields": (
            "assessment_status", "ai_suggestion", "clinical_assessment",
            "veterinarian_notes", "reviewed_at"
        )}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )

    def save_related(self, request, form, formsets, change):
        super().save_related(request, form, formsets, change)
        case = form.instance
        invalid_symptoms = case.symptom_records.exclude(
            owner_id=case.owner_id, pet_id=case.pet_id
        ).exists()
        invalid_images = case.image_analyses.exclude(
            owner_id=case.owner_id, pet_id=case.pet_id
        ).exists()
        if invalid_symptoms or invalid_images:
            # Do not leave mismatched medical evidence attached to the case.
            case.symptom_records.remove(*list(case.symptom_records.exclude(
                owner_id=case.owner_id, pet_id=case.pet_id
            )))
            case.image_analyses.remove(*list(case.image_analyses.exclude(
                owner_id=case.owner_id, pet_id=case.pet_id
            )))
            self.message_user(
                request,
                "Evidence belonging to a different owner or pet was excluded.",
                level=messages.WARNING,
            )
