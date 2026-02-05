import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Get CSRF token from cookie
function getCSRFToken() {
  const name = 'csrftoken';
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    const [key, value] = cookie.trim().split('=');
    if (key === name) return value;
  }
  return null;
}

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
  timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add CSRF token for non-GET requests
    if (config.method !== 'get' && config.method !== 'GET') {
      const csrfToken = getCSRFToken();
      if (csrfToken) {
        config.headers['X-CSRFToken'] = csrfToken;
      }
    }
    
    // If it's a FormData request, let browser set Content-Type
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken') || localStorage.getItem('refresh_token');

      if (refreshToken) {
        try {
          const response = await axios.post(
            `${API_BASE_URL}/auth/refresh/`, 
            { refresh: refreshToken },
            { 
              withCredentials: true,
              headers: { 'Content-Type': 'application/json' }
            }
          );
          
          const { access } = response.data;

          localStorage.setItem('accessToken', access);
          localStorage.setItem('access_token', access);
          
          originalRequest.headers.Authorization = `Bearer ${access}`;
          
          return api(originalRequest);
        } catch (refreshError) {
          console.error('Token refresh failed:', refreshError);
          
          // Clear all auth data
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
          
          // Redirect to login if not already there
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        }
      } else {
        // No refresh token, clear everything
        localStorage.clear();
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }

    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message);
      throw new Error('Network error. Please check your connection.');
    }

    return Promise.reject(error);
  }
);

// ===========================
// AUTHENTICATION API
// ===========================
export const authAPI = {
  login: (credentials) => {
    const payload = { 
      username: credentials.email || credentials.username, 
      password: credentials.password 
    };
    return api.post('/auth/login/', payload);
  },
  
  logout: () => {
    const refreshToken = localStorage.getItem('refreshToken') || localStorage.getItem('refresh_token');
    return api.post('/auth/logout/', { refresh: refreshToken })
      .catch(err => {
        console.warn('Logout API call completed:', err?.message || 'No error message');
        return { data: { message: 'Client-side logout complete' } };
      })
      .finally(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
      });
  },
  
  profile: () => api.get('/auth/profile/'),
  
  refreshToken: (refreshToken) => api.post('/auth/refresh/', { refresh: refreshToken }),
  
  changePassword: (oldPassword, newPassword) => 
    api.post('/auth/change-password/', { 
      old_password: oldPassword, 
      new_password: newPassword 
    }),
    
  register: (userData) => api.post('/auth/register/', userData),
  
  verifyEmail: (token) => api.post('/auth/verify-email/', { token }),
  
  resendVerification: (email) => api.post('/auth/resend-verification/', { email }),
  
  forgotPassword: (email) => api.post('/auth/forgot-password/', { email }),
  
  resetPassword: (token, newPassword) => api.post('/auth/reset-password/', { 
    token, 
    new_password: newPassword 
  }),
};

// ===========================
// DOCUMENT API (COMPLETE)
// ===========================
export const documentAPI = {
  // Basic CRUD
  getAll: (params = {}) => api.get('/documents/', { params }),
  getById: (id) => api.get(`/documents/${id}/`),
  getBySlug: (slug) => api.get(`/documents/slug/${slug}/`),
  
  create: (data) => {
    if (data instanceof FormData) {
      const token = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
      const headers = {};
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      
      const csrfToken = getCSRFToken();
      if (csrfToken) {
        headers['X-CSRFToken'] = csrfToken;
      }
      
      return axios.post(`${API_BASE_URL}/documents/`, data, {
        headers,
        withCredentials: true,
        timeout: 60000,
        onUploadProgress: (progressEvent) => {
          if (data.onProgress) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            data.onProgress(percentCompleted);
          }
        },
      });
    }
    return api.post('/documents/', data);
  },
  
  update: (id, data) => api.put(`/documents/${id}/`, data),
  patch: (id, data) => api.patch(`/documents/${id}/`, data),
  delete: (id) => api.delete(`/documents/${id}/`),
  
  // Document Status
  changeStatus: (id, status) => api.post(`/documents/${id}/change-status/`, { status }),
  getStatusHistory: (id) => api.get(`/documents/${id}/status-history/`),
  
  // Document Stats & Analytics
  getStats: () => api.get('/documents/stats/'),
  getActivity: (id) => api.get(`/documents/${id}/activity/`),
  getRecentActivity: () => api.get('/documents/recent-activity/'),
  
  // Document Sharing (COMPLETE)
  share: (documentId, userData) => api.post(`/documents/${documentId}/share/`, userData),
  getSharedWith: (documentId) => api.get(`/documents/${documentId}/shared-with/`),
  getSharedDocuments: () => api.get('/documents/shared/'),
  updateSharePermission: (documentId, userId, permission) => 
    api.patch(`/documents/${documentId}/share/${userId}/`, { permission }),
  removeShare: (documentId, userIds) => api.delete(`/documents/${documentId}/share/`, { 
    data: { user_ids: userIds } 
  }),
  
  // Document Versioning
  getVersions: (id) => api.get(`/documents/${id}/versions/`),
  uploadNewVersion: (documentId, data) => {
    if (data instanceof FormData) {
      const token = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
      const headers = {};
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      
      const csrfToken = getCSRFToken();
      if (csrfToken) {
        headers['X-CSRFToken'] = csrfToken;
      }
      
      return axios.post(`${API_BASE_URL}/documents/${documentId}/upload-version/`, data, {
        headers,
        withCredentials: true,
        timeout: 60000,
      });
    }
    return api.post(`/documents/${documentId}/upload-version/`, data);
  },
  restoreVersion: (documentId, versionId) => 
    api.post(`/documents/${documentId}/restore-version/${versionId}/`),
  
  // Document Comments
  getComments: (documentId) => api.get(`/documents/${documentId}/comments/`),
  addComment: (documentId, comment) => api.post(`/documents/${documentId}/comments/`, { comment }),
  updateComment: (documentId, commentId, comment) => 
    api.put(`/documents/${documentId}/comments/${commentId}/`, { comment }),
  deleteComment: (documentId, commentId) => 
    api.delete(`/documents/${documentId}/comments/${commentId}/`),
  
  // Document Tags
  getTags: () => api.get('/documents/tags/'),
  updateTags: (documentId, tags) => api.put(`/documents/${documentId}/tags/`, { tags }),
  
  // Document Search & Filter
  search: (query, params = {}) => api.get('/documents/search/', { 
    params: { ...params, q: query } 
  }),
  filter: (filters = {}) => api.get('/documents/filter/', { params: filters }),
  
  // Document Export
  exportToPDF: (id) => api.get(`/documents/${id}/export/pdf/`, { responseType: 'blob' }),
  exportToCSV: () => api.get('/documents/export/csv/', { responseType: 'blob' }),
  
  // Document Bulk Operations
  bulkDelete: (documentIds) => api.post('/documents/bulk-delete/', { document_ids: documentIds }),
  bulkUpdate: (documentIds, updates) => 
    api.post('/documents/bulk-update/', { document_ids: documentIds, updates }),
  
  // Document Templates
  getTemplates: () => api.get('/documents/templates/'),
  createFromTemplate: (templateId, data) => 
    api.post(`/documents/templates/${templateId}/create/`, data),
};

// ===========================
// DEPARTMENT API
// ===========================
export const departmentAPI = {
  getAll: (params = {}) => api.get('/departments/', { params }),
  getById: (id) => api.get(`/departments/${id}/`),
  create: (data) => api.post('/departments/', data),
  update: (id, data) => api.put(`/departments/${id}/`, data),
  delete: (id) => api.delete(`/departments/${id}/`),
  getDocuments: (id, params = {}) => api.get(`/departments/${id}/documents/`, { params }),
  getStats: (id) => api.get(`/departments/${id}/stats/`),
  getUsers: (id) => api.get(`/departments/${id}/users/`),
};

// ===========================
// CATEGORY API
// ===========================
export const categoryAPI = {
  getAll: (params = {}) => api.get('/categories/', { params }),
  getById: (id) => api.get(`/categories/${id}/`),
  create: (data) => api.post('/categories/', data),
  update: (id, data) => api.put(`/categories/${id}/`, data),
  delete: (id) => api.delete(`/categories/${id}/`),
  getDocuments: (id, params = {}) => api.get(`/categories/${id}/documents/`, { params }),
  getStats: (id) => api.get(`/categories/${id}/stats/`),
};

// ===========================
// USER API (COMPLETE)
// ===========================
export const userAPI = {
  getAll: (params = {}) => api.get('/users/', { params }),
  getById: (id) => api.get(`/users/${id}/`),
  getCurrent: () => api.get('/auth/profile/'),
  create: (data) => api.post('/users/', data),
  update: (id, data) => api.put(`/users/${id}/`, data),
  delete: (id) => api.delete(`/users/${id}/`),
  
  // User Documents
  getDocuments: (id, params = {}) => api.get(`/users/${id}/documents/`, { params }),
  getSharedDocuments: (id) => api.get(`/users/${id}/shared-documents/`),
  
  // User Profile
  updateProfile: (id, data) => api.put(`/users/${id}/profile/`, data),
  updateAvatar: (id, avatarFile) => {
    const formData = new FormData();
    formData.append('avatar', avatarFile);
    
    const token = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
    const headers = {};
    
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const csrfToken = getCSRFToken();
    if (csrfToken) {
      headers['X-CSRFToken'] = csrfToken;
    }
    
    return axios.put(`${API_BASE_URL}/users/${id}/avatar/`, formData, {
      headers,
      withCredentials: true,
    });
  },
  
  // User Permissions
  getPermissions: (id) => api.get(`/users/${id}/permissions/`),
  updatePermissions: (id, permissions) => 
    api.put(`/users/${id}/permissions/`, { permissions }),
  
  // User Activity
  getActivity: (id) => api.get(`/users/${id}/activity/`),
  getNotifications: (id) => api.get(`/users/${id}/notifications/`),
  markNotificationsRead: (id) => api.post(`/users/${id}/notifications/mark-read/`),
  
  // User Search
  search: (query) => api.get('/users/search/', { params: { q: query } }),
};

// ===========================
// DASHBOARD API
// ===========================
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats/'),
  getRecentDocuments: () => api.get('/dashboard/recent-documents/'),
  getActivityFeed: () => api.get('/dashboard/activity-feed/'),
  getStorageUsage: () => api.get('/dashboard/storage-usage/'),
  getUserActivity: () => api.get('/dashboard/user-activity/'),
  getDepartmentStats: () => api.get('/dashboard/department-stats/'),
};

// ===========================
// NOTIFICATION API
// ===========================
export const notificationAPI = {
  getAll: (params = {}) => api.get('/notifications/', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count/'),
  markAsRead: (id) => api.post(`/notifications/${id}/mark-read/`),
  markAllAsRead: () => api.post('/notifications/mark-all-read/'),
  delete: (id) => api.delete(`/notifications/${id}/`),
  deleteAll: () => api.delete('/notifications/delete-all/'),
};

// ===========================
// AUDIT LOG API
// ===========================
export const auditAPI = {
  getAll: (params = {}) => api.get('/audit-logs/', { params }),
  getById: (id) => api.get(`/audit-logs/${id}/`),
  getUserActivity: (userId) => api.get(`/audit-logs/user/${userId}/`),
  getDocumentActivity: (documentId) => api.get(`/audit-logs/document/${documentId}/`),
  exportLogs: (params = {}) => api.get('/audit-logs/export/', { 
    params,
    responseType: 'blob' 
  }),
};

// ===========================
// SETTINGS API
// ===========================
export const settingsAPI = {
  getSystemSettings: () => api.get('/settings/system/'),
  updateSystemSettings: (data) => api.put('/settings/system/', data),
  getStorageSettings: () => api.get('/settings/storage/'),
  updateStorageSettings: (data) => api.put('/settings/storage/', data),
  getNotificationSettings: () => api.get('/settings/notifications/'),
  updateNotificationSettings: (data) => api.put('/settings/notifications/', data),
  getSecuritySettings: () => api.get('/settings/security/'),
  updateSecuritySettings: (data) => api.put('/settings/security/', data),
  backupDatabase: () => api.post('/settings/backup/'),
  restoreDatabase: (backupFile) => {
    const formData = new FormData();
    formData.append('backup_file', backupFile);
    
    const token = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
    const headers = {};
    
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const csrfToken = getCSRFToken();
    if (csrfToken) {
      headers['X-CSRFToken'] = csrfToken;
    }
    
    return axios.post(`${API_BASE_URL}/settings/restore/`, formData, {
      headers,
      withCredentials: true,
    });
  },
};

// ===========================
// UTILITY FUNCTIONS
// ===========================

// Health check
export const healthCheck = () => api.get('/health/');

// Test connection
export const testConnection = async () => {
  try {
    const startTime = Date.now();
    const res = await healthCheck();
    const responseTime = Date.now() - startTime;
    
    return { 
      success: true, 
      data: res.data,
      responseTime,
      timestamp: new Date().toISOString()
    };
  } catch (err) {
    return { 
      success: false, 
      error: err.message,
      status: err.response?.status,
      timestamp: new Date().toISOString()
    };
  }
};

// Get authentication status
export const getAuthStatus = () => {
  const accessToken = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
  const refreshToken = localStorage.getItem('refreshToken') || localStorage.getItem('refresh_token');
  const user = localStorage.getItem('user');
  
  return {
    isAuthenticated: !!accessToken,
    hasAccessToken: !!accessToken,
    hasRefreshToken: !!refreshToken,
    hasUser: !!user,
    user: user ? JSON.parse(user) : null,
    accessToken,
    refreshToken,
  };
};

// File upload utility
export const uploadFile = async (file, endpoint, onProgress = null) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const token = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
  const headers = {};
  
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  
  const csrfToken = getCSRFToken();
  if (csrfToken) {
    headers['X-CSRFToken'] = csrfToken;
  }
  
  return axios.post(`${API_BASE_URL}${endpoint}`, formData, {
    headers,
    withCredentials: true,
    timeout: 60000,
    onUploadProgress: onProgress ? (progressEvent) => {
      const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      onProgress(percentCompleted);
    } : undefined,
  });
};

// Download file utility
export const downloadFile = async (url, filename) => {
  const token = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
  const headers = {};
  
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  
  const response = await axios.get(url, {
    headers,
    responseType: 'blob',
    withCredentials: true,
  });
  
  const downloadUrl = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(downloadUrl);
};

// Set default error handler
api.defaults.onError = (error) => {
  console.error('API Error:', error);
  
  if (error.response) {
    // Server responded with error
    switch (error.response.status) {
      case 400:
        return Promise.reject(new Error('Bad request. Please check your data.'));
      case 401:
        return Promise.reject(new Error('Session expired. Please login again.'));
      case 403:
        return Promise.reject(new Error('You do not have permission to perform this action.'));
      case 404:
        return Promise.reject(new Error('Resource not found.'));
      case 409:
        return Promise.reject(new Error('Conflict. The resource already exists.'));
      case 422:
        return Promise.reject(new Error('Validation error. Please check your input.'));
      case 429:
        return Promise.reject(new Error('Too many requests. Please try again later.'));
      case 500:
        return Promise.reject(new Error('Server error. Please try again later.'));
      case 503:
        return Promise.reject(new Error('Service unavailable. Please try again later.'));
      default:
        return Promise.reject(new Error(`Error ${error.response.status}: ${error.response.data?.message || 'Unknown error'}`));
    }
  } else if (error.request) {
    // Request made but no response
    return Promise.reject(new Error('Network error. Please check your connection.'));
  } else {
    // Something else happened
    return Promise.reject(new Error('An unexpected error occurred.'));
  }
};

// Export the axios instance
export default api;