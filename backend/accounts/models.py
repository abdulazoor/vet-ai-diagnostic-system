
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    class Role(models.TextChoices):
        PET_OWNER = "pet_owner", "Pet Owner"
        VETERINARIAN = "veterinarian", "Veterinarian"

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.PET_OWNER
    )

    phone_number = models.CharField(
        max_length=20,
        blank=True
    )

    is_verified = models.BooleanField(
        default=False
    )

    email = models.EmailField(
        unique=True
    )

    def __str__(self):
        return f"{self.username} - {self.role}"

    @property
    def can_practise_as_veterinarian(self):
        return (
            self.is_active
            and self.role == self.Role.VETERINARIAN
            and self.is_verified
        )


class VeterinarianProfile(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="veterinarian_profile"
    )

    registration_number = models.CharField(
        max_length=100,
        unique=True
    )

    qualification = models.CharField(
        max_length=255
    )

    specialization = models.CharField(
        max_length=150,
        blank=True
    )

    clinic_name = models.CharField(
        max_length=255,
        blank=True
    )

    years_of_experience = models.PositiveIntegerField(
        default=0
    )

    def __str__(self):
        return f"Veterinarian Profile - {self.user.username}"
