
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, VeterinarianProfile


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    list_display = (
        "username",
        "email",
        "role",
        "is_verified",
        "is_staff",
        "is_active",
    )

    list_filter = (
        "role",
        "is_verified",
        "is_staff",
        "is_active",
    )

    search_fields = (
        "username",
        "email",
        "first_name",
        "last_name",
    )

    fieldsets = UserAdmin.fieldsets + (
        (
            "Veterinary System Information",
            {
                "fields": (
                    "role",
                    "phone_number",
                    "is_verified",
                )
            },
        ),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        (
            "Veterinary System Information",
            {
                "fields": (
                    "email",
                    "role",
                    "phone_number",
                    "is_verified",
                )
            },
        ),
    )


@admin.register(VeterinarianProfile)
class VeterinarianProfileAdmin(admin.ModelAdmin):

    list_display = (
        "user",
        "registration_number",
        "qualification",
        "specialization",
        "clinic_name",
    )

    search_fields = (
        "user__username",
        "registration_number",
        "clinic_name",
    )
