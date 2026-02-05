# backend/dms_api/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Department, DocumentCategory, Document, DocumentShare

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'

class DocumentCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentCategory
        fields = '__all__'

class DocumentSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    
    category = serializers.PrimaryKeyRelatedField(
        queryset=DocumentCategory.objects.all(),
        required=False,
        allow_null=True
    )
    
    department = serializers.PrimaryKeyRelatedField(
        queryset=Department.objects.all(),
        required=True
    )
    
    class Meta:
        model = Document
        fields = [
            'id', 'title', 'description', 'file', 'file_size', 'file_type',
            'category', 'category_name', 'department', 'department_name',
            'created_by', 'created_at', 'updated_at', 'status', 'version',
            'tags', 'is_confidential'
        ]
        read_only_fields = [
            'id', 'created_at', 'updated_at', 'file_size', 'file_type',
            'version', 'created_by', 'category_name', 'department_name'
        ]

class DocumentShareSerializer(serializers.ModelSerializer):
    shared_by = UserSerializer(read_only=True)
    shared_with = UserSerializer(read_only=True)
    document_title = serializers.CharField(source='document.title', read_only=True)
    document_id = serializers.UUIDField(source='document.id', read_only=True)
    
    class Meta:
        model = DocumentShare
        fields = [
            'id', 'document', 'document_id', 'document_title', 
            'shared_by', 'shared_with', 'permission', 
            'shared_at', 'expires_at', 'is_expired'
        ]
        read_only_fields = ['id', 'shared_by', 'shared_at']

class ShareDocumentSerializer(serializers.Serializer):
    user_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=True,
        help_text="List of user IDs to share with"
    )
    permission = serializers.ChoiceField(
        choices=DocumentShare.PERMISSION_CHOICES,
        default='view'
    )
    expires_at = serializers.DateTimeField(required=False, allow_null=True)
    
    def validate_user_ids(self, value):
        if not value:
            raise serializers.ValidationError("At least one user must be specified")
        return value