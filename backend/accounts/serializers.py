
"""
Authentication Serializers
Veterinary AI Diagnostic and Prescription Support System

Features:
1. User Registration
2. Email-Based JWT Login
3. User Profile
4. Password Validation
5. Veterinarian Verification Protection
"""

from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


User = get_user_model()


# ==========================================================
# 1. USER REGISTRATION SERIALIZER
# ==========================================================

class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        style={"input_type": "password"},
    )

    password_confirm = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
    )

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "role",
            "password",
            "password_confirm",
        ]

        read_only_fields = ["id"]

    # ------------------------------------------------------
    # VALIDATE USER ROLE
    # ------------------------------------------------------

    def validate_role(self, value):

        allowed_roles = [
            User.Role.PET_OWNER,
            User.Role.VETERINARIAN,
        ]

        if value not in allowed_roles:
            raise serializers.ValidationError(
                "Please select a valid account type."
            )

        return value

    # ------------------------------------------------------
    # VALIDATE EMAIL
    # ------------------------------------------------------

    def validate_email(self, value):

        email = value.strip().lower()

        if User.objects.filter(
            email__iexact=email
        ).exists():

            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return email

    # ------------------------------------------------------
    # VALIDATE PASSWORD
    # ------------------------------------------------------

    def validate_password(self, value):

        try:
            validate_password(value)

        except DjangoValidationError as error:
            raise serializers.ValidationError(
                error.messages
            )

        return value

    # ------------------------------------------------------
    # CONFIRM PASSWORD
    # ------------------------------------------------------

    def validate(self, attrs):

        if attrs["password"] != attrs["password_confirm"]:

            raise serializers.ValidationError({
                "password_confirm": [
                    "Passwords do not match."
                ]
            })

        return attrs

    # ------------------------------------------------------
    # CREATE USER ACCOUNT
    # ------------------------------------------------------

    def create(self, validated_data):

        validated_data.pop("password_confirm")

        password = validated_data.pop("password")

        user = User(**validated_data)

        # Public registration must never grant
        # administrative or veterinarian approval.

        user.is_verified = False
        user.is_staff = False
        user.is_superuser = False

        # Securely hash the password
        user.set_password(password)

        # Validate model fields before saving
        try:
            user.full_clean(exclude=["password"])

        except DjangoValidationError as error:
            raise serializers.ValidationError(
                error.message_dict
            )

        user.save()

        return user


# ==========================================================
# 2. USER PROFILE SERIALIZER
# ==========================================================

class UserProfileSerializer(serializers.ModelSerializer):

    class Meta:

        model = User

        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "role",
            "is_verified",
        ]

        read_only_fields = fields


# ==========================================================
# 3. EMAIL-BASED JWT LOGIN SERIALIZER
# ==========================================================

class EmailTokenObtainPairSerializer(
    TokenObtainPairSerializer
):

    # Replace SimpleJWT's default username
    # login field with the email field.

    username_field = "email"

    email = serializers.EmailField(
        write_only=True
    )

    # ------------------------------------------------------
    # VALIDATE EMAIL AND PASSWORD
    # ------------------------------------------------------

    def validate(self, attrs):

        email = attrs.get(
            "email", ""
        ).strip().lower()

        password = attrs.get(
            "password", ""
        )

        # Find the user by email address
        try:

            user = User.objects.get(
                email__iexact=email
            )

        except (
            User.DoesNotExist,
            User.MultipleObjectsReturned,
        ):

            raise serializers.ValidationError({
                "detail": "Invalid email or password."
            })

        # Authenticate using Django's existing
        # username/password authentication backend.

        authenticated_user = authenticate(
            request=self.context.get("request"),
            username=user.username,
            password=password,
        )

        # Reject incorrect credentials
        # and inactive accounts.

        if (
            authenticated_user is None
            or not authenticated_user.is_active
        ):

            raise serializers.ValidationError({
                "detail": "Invalid email or password."
            })

        # Generate JWT tokens
        refresh = self.get_token(
            authenticated_user
        )

        access = refresh.access_token

        # Return tokens and profile information
        return {
            "refresh": str(refresh),
            "access": str(access),
            "user": UserProfileSerializer(
                authenticated_user
            ).data,
        }
