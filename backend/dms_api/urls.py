# backend/dms_api/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    UserViewSet,
    DepartmentViewSet,
    DocumentCategoryViewSet,
    DocumentViewSet,
    CustomTokenObtainPairView,
    UserRegisterView,
    UserProfileView,
    ChangePasswordView,
    LogoutView,
    DashboardStatsView,
    HealthCheckView,
    DebugView
)

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'departments', DepartmentViewSet)
router.register(r'categories', DocumentCategoryViewSet)
router.register(r'documents', DocumentViewSet)

# These URLs will be available:
# GET /documents/ - list documents
# POST /documents/ - create document
# GET /documents/{id}/ - retrieve document
# PUT /documents/{id}/ - update document
# DELETE /documents/{id}/ - delete document
# GET /documents/{id}/shared_with/ - get shared users
# POST /documents/{id}/share/ - share document
# DELETE /documents/{id}/remove_share/ - remove sharing
# GET /documents/shared/ - get documents shared with me
# POST /documents/{id}/change_status/ - change status
# GET /documents/stats/ - get document stats

urlpatterns = [
    path('', include(router.urls)),

    # Authentication
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('auth/register/', UserRegisterView.as_view(), name='register'),
    path('auth/profile/', UserProfileView.as_view(), name='profile'),
    path('auth/change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Dashboard
    path('dashboard/stats/', DashboardStatsView.as_view(), name='dashboard-stats'),

    # Health
    path('health/', HealthCheckView.as_view(), name='health-check'),

    # Debug
    path('debug/', DebugView.as_view(), name='debug'),
]