
"""
Authentication API Views
Veterinary AI Diagnostic and Prescription Support System

Features:
- User Registration
- Email-Based JWT Login
- Authenticated User Profile
- JWT Logout
- Verified Veterinarian Directory
"""

from django.contrib.auth import get_user_model

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    RegisterSerializer,
    UserProfileSerializer,
    EmailTokenObtainPairSerializer,
)


User = get_user_model()


# ==========================================================
# 1. USER REGISTRATION
# ==========================================================

class RegisterView(generics.CreateAPIView):

    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        return Response(
            {
                "message": "Registration successful.",
                "user": UserProfileSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


# ==========================================================
# 2. EMAIL-BASED JWT LOGIN
# ==========================================================

class EmailLoginView(TokenObtainPairView):

    permission_classes = [permissions.AllowAny]
    serializer_class = EmailTokenObtainPairSerializer


# ==========================================================
# 3. AUTHENTICATED USER PROFILE
# ==========================================================

class ProfileView(generics.RetrieveAPIView):

    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


# ==========================================================
# 4. USER LOGOUT
# ==========================================================

class LogoutView(APIView):

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):

        refresh_token = request.data.get("refresh")

        if not refresh_token:

            return Response(
                {"error": "Refresh token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()

        except Exception:

            return Response(
                {"error": "Invalid refresh token."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"message": "Logged out successfully."},
            status=status.HTTP_200_OK,
        )


# ==========================================================
# 5. VERIFIED VETERINARIAN DIRECTORY
# ==========================================================

class VerifiedVeterinarianListView(APIView):
    """
    Return active, verified veterinarian accounts.

    Used by the pet owner when selecting a veterinarian
    during veterinary case submission.
    """

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):

        veterinarians = (
            User.objects.filter(
                role="veterinarian",
                is_verified=True,
                is_active=True,
            )
            .order_by("id")
        )

        results = []

        for vet in veterinarians:

            full_name = vet.get_full_name().strip()

            if not full_name:
                full_name = getattr(vet, "full_name", "") or ""

            if not full_name:
                full_name = f"Veterinarian #{vet.pk}"

            results.append(
                {
                    "id": vet.pk,
                    "fullName": full_name,
                    "name": full_name,
                }
            )

        return Response(results, status=status.HTTP_200_OK)
