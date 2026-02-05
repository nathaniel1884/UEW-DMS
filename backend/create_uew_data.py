# create_uew_data.py
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from dms_api.models import Department, DocumentCategory

def create_data():
    # Departments
    departments = [
        {"name": "IT Infrastructure", "code": "IT-INF"},
        {"name": "Networking & Communications", "code": "IT-NET"},
        {"name": "Information Security", "code": "IT-SEC"},
        {"name": "Human Resource Management", "code": "HRM"},
        {"name": "Procurement Office", "code": "PROC"},
        {"name": "Academic Affairs", "code": "ACAD"},
        {"name": "Finance Department", "code": "FIN"},
        {"name": "Campus Security", "code": "SEC"},
    ]
    
    for dept in departments:
        Department.objects.get_or_create(
            name=dept["name"],
            code=dept["code"]
        )
        print(f"Department: {dept['name']}")
    
    # Categories
    categories = [
        {"name": "Policy Documents", "description": "University policies", "color": "#00205B"},
        {"name": "Procedural Manuals", "description": "Operating procedures", "color": "#C8102E"},
        {"name": "Technical Specifications", "description": "Technical docs", "color": "#0056B3"},
        {"name": "Financial Records", "description": "Budget and finance", "color": "#008000"},
        {"name": "HR Documents", "description": "Staff records", "color": "#FF6B00"},
        {"name": "Academic Records", "description": "Student documents", "color": "#6A0DAD"},
        {"name": "Security Protocols", "description": "Security procedures", "color": "#2F4F4F"},
        {"name": "Project Reports", "description": "Project documentation", "color": "#20B2AA"},
    ]
    
    for cat in categories:
        DocumentCategory.objects.get_or_create(
            name=cat["name"],
            defaults={
                "description": cat["description"],
                "color": cat["color"]
            }
        )
        print(f"Category: {cat['name']}")
    
    print(f"\n✅ Created {Department.objects.count()} departments")
    print(f"✅ Created {DocumentCategory.objects.count()} categories")

if __name__ == "__main__":
    create_data()