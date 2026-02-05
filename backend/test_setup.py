# backend/test_setup.py
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from dms_api.models import Department, DocumentCategory

# Create test data
if not Department.objects.exists():
    Department.objects.create(name="IT Directorate", code="ITD")
    print("✓ Created IT Department")

if not DocumentCategory.objects.exists():
    DocumentCategory.objects.create(name="Policy", description="IT Policies", color="#00205B")
    print("✓ Created Policy Category")

print("\n✅ Django setup is working!")
