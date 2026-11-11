
"""
Main URL Configuration
Veterinary AI Diagnostic and Prescription Support System
"""

from django.contrib import admin
from django.urls import include, path


urlpatterns = [

    # Django Administration
    path(
        "admin/",
        admin.site.urls,
    ),

    # Pet Owner and Veterinarian Authentication APIs
    path(
        "api/auth/",
        include("accounts.urls"),
    ),

]
