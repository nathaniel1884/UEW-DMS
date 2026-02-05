# backend/dms_api/views.py
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.models import User
from django.db.models import Q, Count
from django.utils import timezone

from .models import Department, DocumentCategory, Document, DocumentShare
from .serializers import (
    UserSerializer, DepartmentSerializer, DocumentCategorySerializer,
    DocumentSerializer, DocumentShareSerializer, ShareDocumentSerializer
)

# ============== USER VIEWSET ==============
class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return User.objects.all()
        return User.objects.filter(id=self.request.user.id)

# ============== DEPARTMENT VIEWSET ==============
class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.IsAuthenticated]

# ============== CATEGORY VIEWSET ==============
class DocumentCategoryViewSet(viewsets.ModelViewSet):
    queryset = DocumentCategory.objects.all()
    serializer_class = DocumentCategorySerializer
    permission_classes = [permissions.IsAuthenticated]

# ============== DOCUMENT VIEWSET (UPDATED WITH SHARING) ==============
class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        
        # Get documents created by user
        user_documents = Document.objects.filter(created_by=user)
        
        # Get documents shared with user
        shared_document_ids = DocumentShare.objects.filter(
            shared_with=user,
            expires_at__gt=timezone.now()
        ).values_list('document_id', flat=True)
        
        shared_documents = Document.objects.filter(id__in=shared_document_ids)
        
        # Combine both querysets
        return (user_documents | shared_documents).distinct().order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['GET'])
    def shared_with(self, request, pk=None):
        """Get list of users a document is shared with"""
        try:
            document = self.get_object()
            
            # Check if user has permission to view sharing info
            if document.created_by != request.user:
                return Response(
                    {'error': 'You do not have permission to view sharing information for this document'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            shares = DocumentShare.objects.filter(document=document)
            serializer = DocumentShareSerializer(shares, many=True)
            return Response(serializer.data)
        except Document.DoesNotExist:
            return Response(
                {'error': 'Document not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    @action(detail=True, methods=['POST'])
    def share(self, request, pk=None):
        """Share document with users"""
        try:
            document = self.get_object()
            
            # Check if user owns the document
            if document.created_by != request.user:
                return Response(
                    {'error': 'You can only share documents that you own'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            serializer = ShareDocumentSerializer(data=request.data)
            
            if serializer.is_valid():
                user_ids = serializer.validated_data['user_ids']
                permission = serializer.validated_data['permission']
                expires_at = serializer.validated_data.get('expires_at')
                
                # Validate user IDs
                valid_user_ids = []
                invalid_user_ids = []
                
                for user_id in user_ids:
                    try:
                        user = User.objects.get(id=user_id)
                        if user != request.user:  # Can't share with yourself
                            valid_user_ids.append(user_id)
                    except User.DoesNotExist:
                        invalid_user_ids.append(user_id)
                
                if invalid_user_ids:
                    return Response(
                        {'error': f'Invalid user IDs: {invalid_user_ids}'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                # Create share records
                shares = []
                for user_id in valid_user_ids:
                    user = User.objects.get(id=user_id)
                    
                    # Check if already shared
                    share, created = DocumentShare.objects.get_or_create(
                        document=document,
                        shared_with=user,
                        defaults={
                            'shared_by': request.user,
                            'permission': permission,
                            'expires_at': expires_at
                        }
                    )
                    
                    if not created:
                        # Update existing share
                        share.permission = permission
                        share.expires_at = expires_at
                        share.save()
                    
                    shares.append(share)
                
                # Return created shares
                share_serializer = DocumentShareSerializer(shares, many=True)
                return Response(share_serializer.data, status=status.HTTP_201_CREATED)
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except Document.DoesNotExist:
            return Response(
                {'error': 'Document not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        except User.DoesNotExist:
            return Response(
                {'error': 'One or more users not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    @action(detail=True, methods=['DELETE'])
    def remove_share(self, request, pk=None):
        """Remove sharing from document"""
        try:
            document = self.get_object()
            
            # Check if user owns the document
            if document.created_by != request.user:
                return Response(
                    {'error': 'You can only remove sharing from documents that you own'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            user_ids = request.data.get('user_ids', [])
            
            if not user_ids:
                return Response(
                    {'error': 'No user IDs provided'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Remove shares
            deleted_count, _ = DocumentShare.objects.filter(
                document=document,
                shared_with__id__in=user_ids
            ).delete()
            
            return Response({
                'message': f'Successfully removed sharing for {deleted_count} user(s)',
                'deleted_count': deleted_count
            })
            
        except Document.DoesNotExist:
            return Response(
                {'error': 'Document not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    @action(detail=False, methods=['GET'])
    def shared(self, request):
        """Get documents shared with current user"""
        shares = DocumentShare.objects.filter(
            shared_with=request.user,
            expires_at__gt=timezone.now()
        )
        
        # Get unique documents from shares
        documents = []
        seen_document_ids = set()
        
        for share in shares:
            if share.document_id not in seen_document_ids:
                documents.append(share.document)
                seen_document_ids.add(share.document_id)
        
        # Add share information to each document
        document_data = []
        for doc in documents:
            doc_serializer = self.get_serializer(doc)
            doc_data = doc_serializer.data
            
            # Get share info for this document
            doc_shares = shares.filter(document=doc)
            if doc_shares.exists():
                share_info = DocumentShareSerializer(doc_shares.first()).data
                doc_data['share_info'] = share_info
            
            document_data.append(doc_data)
        
        return Response(document_data)

    @action(detail=True, methods=['POST'])
    def change_status(self, request, pk=None):
        """Change document status"""
        try:
            document = self.get_object()
            new_status = request.data.get('status')
            
            if not new_status:
                return Response(
                    {'error': 'Status is required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Validate status
            valid_statuses = [choice[0] for choice in Document.STATUS_CHOICES]
            if new_status not in valid_statuses:
                return Response(
                    {'error': f'Invalid status. Valid options: {valid_statuses}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check permissions (only owner or admin can change status)
            if document.created_by != request.user and not request.user.is_superuser:
                return Response(
                    {'error': 'You do not have permission to change this document status'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            document.status = new_status
            document.save()
            
            return Response({
                'message': f'Document status changed to {new_status}',
                'status': new_status
            })
            
        except Document.DoesNotExist:
            return Response(
                {'error': 'Document not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    @action(detail=False, methods=['GET'])
    def stats(self, request):
        """Get document statistics"""
        user = request.user
        
        # User's documents
        user_documents = Document.objects.filter(created_by=user)
        
        # Documents shared with user
        shared_document_ids = DocumentShare.objects.filter(
            shared_with=user,
            expires_at__gt=timezone.now()
        ).values_list('document_id', flat=True)
        
        total_documents = user_documents.count() + len(shared_document_ids)
        
        # Status breakdown for user's documents
        status_counts = {}
        for status_choice in Document.STATUS_CHOICES:
            count = user_documents.filter(status=status_choice[0]).count()
            status_counts[status_choice[0]] = count
        
        # Department breakdown
        department_counts = {}
        for dept in Department.objects.all():
            count = user_documents.filter(department=dept).count()
            if count > 0:
                department_counts[dept.name] = count
        
        # Recent activity
        recent_documents = user_documents.order_by('-updated_at')[:5]
        recent_serializer = self.get_serializer(recent_documents, many=True)
        
        return Response({
            'total_documents': total_documents,
            'my_documents': user_documents.count(),
            'shared_with_me': len(shared_document_ids),
            'status_breakdown': status_counts,
            'department_breakdown': department_counts,
            'recent_documents': recent_serializer.data
        })

# ============== AUTHENTICATION VIEWS ==============
class CustomTokenObtainPairView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            # Add user info to response
            user = User.objects.get(username=request.data['username'])
            user_serializer = UserSerializer(user)
            response.data['user'] = user_serializer.data
        return response

class UserRegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            user.set_password(request.data['password'])
            user.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        
        if not old_password or not new_password:
            return Response(
                {'error': 'Both old and new passwords are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not user.check_password(old_password):
            return Response(
                {'error': 'Old password is incorrect'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user.set_password(new_password)
        user.save()
        
        return Response({'message': 'Password changed successfully'})

class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        # Clear refresh token
        refresh_token = request.data.get('refresh')
        # In a real app, you would blacklist the token here
        return Response({'message': 'Logged out successfully'})

# ============== DASHBOARD VIEWS ==============
class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        # Document counts
        total_documents = Document.objects.filter(created_by=user).count()
        
        # Documents shared with user
        shared_count = DocumentShare.objects.filter(
            shared_with=user,
            expires_at__gt=timezone.now()
        ).count()
        
        # Recent documents
        recent_documents = Document.objects.filter(
            created_by=user
        ).order_by('-created_at')[:5].count()
        
        return Response({
            'total_documents': total_documents,
            'shared_with_me': shared_count,
            'recent_uploads': recent_documents
        })

# ============== UTILITY VIEWS ==============
class HealthCheckView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        return Response({
            'status': 'healthy',
            'timestamp': timezone.now().isoformat()
        })

class DebugView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        return Response({
            'user': request.user.username,
            'is_authenticated': request.user.is_authenticated,
            'is_staff': request.user.is_staff,
            'is_superuser': request.user.is_superuser,
            'timestamp': timezone.now().isoformat()
        })