# backend/populate_data.py
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import User
from dms_api.models import Department, DocumentCategory, Document

print("Creating UEW IT DMS sample data...")

# 1. Create departments
departments_data = [
    {"name": "IT Infrastructure", "code": "ITI"},
    {"name": "Applications Development", "code": "APD"},
    {"name": "Network Security", "code": "NS"},
    {"name": "Database Administration", "code": "DBA"},
    {"name": "Support Services", "code": "SS"},
    {"name": "Project Management Office", "code": "PMO"},
]

print("\nCreating departments:")
for dept_data in departments_data:
    dept, created = Department.objects.get_or_create(
        code=dept_data["code"],
        defaults={"name": dept_data["name"]}
    )
    if created:
        print(f"  ✓ {dept.name} ({dept.code})")

# 2. Create document categories
categories_data = [
    {"name": "Policy", "description": "Official IT policies and guidelines", "color": "#C8102E"},
    {"name": "Procedure", "description": "Standard operating procedures", "color": "#00205B"},
    {"name": "Technical Specification", "description": "System and network specifications", "color": "#0056B3"},
    {"name": "Project Plan", "description": "Project documentation and plans", "color": "#10B981"},
    {"name": "Incident Report", "description": "Security and incident reports", "color": "#F59E0B"},
    {"name": "Configuration", "description": "System configuration files", "color": "#8B5CF6"},
    {"name": "License", "description": "Software licenses and agreements", "color": "#EC4899"},
    {"name": "Contract", "description": "Vendor contracts and agreements", "color": "#6366F1"},
]

print("\nCreating document categories:")
for cat_data in categories_data:
    cat, created = DocumentCategory.objects.get_or_create(
        name=cat_data["name"],
        defaults={
            "description": cat_data["description"],
            "color": cat_data["color"]
        }
    )
    if created:
        print(f"  ✓ {cat.name}")

# 3. Create sample documents (if you have users)
try:
    admin_user = User.objects.get(username='admin')
    it_dept = Department.objects.get(code='ITI')
    policy_cat = DocumentCategory.objects.get(name='Policy')
    
    print("\nCreating sample documents:")
    
    sample_documents = [
        {
            "title": "Network Security Policy 2024",
            "description": "Official network security guidelines for UEW IT infrastructure",
            "department": it_dept,
            "category": policy_cat,
            "status": "approved",
            "is_confidential": True,
            "tags": "security,network,policy"
        },
        {
            "title": "Data Backup Procedure",
            "description": "Standard procedure for daily data backup operations",
            "department": Department.objects.get(code='DBA'),
            "category": DocumentCategory.objects.get(name='Procedure'),
            "status": "approved",
            "is_confidential": False,
            "tags": "backup,database,procedure"
        },
        {
            "title": "Campus WiFi Upgrade Project Plan",
            "description": "Project plan for upgrading campus-wide WiFi infrastructure",
            "department": Department.objects.get(code='PMO'),
            "category": DocumentCategory.objects.get(name='Project Plan'),
            "status": "pending_review",
            "is_confidential": False,
            "tags": "wifi,upgrade,project"
        },
    ]
    
    for doc_data in sample_documents:
        doc, created = Document.objects.get_or_create(
            title=doc_data["title"],
            defaults={
                "description": doc_data["description"],
                "department": doc_data["department"],
                "category": doc_data["category"],
                "created_by": admin_user,
                "status": doc_data["status"],
                "is_confidential": doc_data["is_confidential"],
                "tags": doc_data["tags"],
                "file_size": 0,  # Placeholder
                "file_type": "text/plain"  # Placeholder
            }
        )
        if created:
            print(f"  ✓ {doc.title}")
            
except User.DoesNotExist:
    print("\n⚠ Admin user not found. Run 'python manage.py createsuperuser' first.")
except Exception as e:
    print(f"\n⚠ Error creating documents: {e}")

print("\n✅ Sample data creation complete!")
