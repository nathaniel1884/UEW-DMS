import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Eye, 
  Download, 
  Calendar, 
  FileText, 
  AlertCircle,
  File,
  Shield,
  Clock,
  User,
  ArrowRight
} from 'lucide-react';
import { documentAPI } from '../services/api.js';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';
import toast from 'react-hot-toast';

const SharedDocumentsPage = () => {
  const [sharedDocuments, setSharedDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    byPermission: {
      view: 0,
      edit: 0,
      comment: 0
    }
  });

  useEffect(() => {
    fetchSharedDocuments();
  }, []);

  const fetchSharedDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching shared documents...');
      
      const response = await documentAPI.getSharedDocuments();
      console.log('Shared documents response:', response.data);
      
      const documents = response.data || [];
      setSharedDocuments(documents);
      
      // Calculate stats
      const statsData = {
        total: documents.length,
        byPermission: {
          view: documents.filter(doc => doc.share_info?.permission === 'view').length,
          edit: documents.filter(doc => doc.share_info?.permission === 'edit').length,
          comment: documents.filter(doc => doc.share_info?.permission === 'comment').length
        }
      };
      setStats(statsData);
      
    } catch (error) {
      console.error('Error fetching shared documents:', error);
      console.error('Error details:', error.response?.data);
      setError('Failed to load shared documents. Please try again.');
      toast.error('Failed to load shared documents');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (err) {
      return 'Invalid date';
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getPermissionBadgeColor = (permission) => {
    switch (permission) {
      case 'view': return 'bg-blue-100 text-blue-800';
      case 'edit': return 'bg-green-100 text-green-800';
      case 'comment': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending_review': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDownload = async (documentId, filename) => {
    try {
      const response = await documentAPI.getById(documentId);
      const document = response.data;
      
      if (document.file) {
        window.open(document.file, '_blank');
      } else {
        toast.error('File not available for download');
      }
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error('Failed to download document');
    }
  };

  const handleRefresh = () => {
    fetchSharedDocuments();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="large" text="Loading shared documents..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg shadow">
              <Users className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Shared with Me</h1>
              <p className="text-gray-600 mt-1">Documents that have been shared with you by other users</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
            <Link
              to="/documents"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <FileText size={18} />
              All Documents
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Shared</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Users className="text-blue-500" size={24} />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">View Access</p>
                <p className="text-3xl font-bold text-gray-900">{stats.byPermission.view}</p>
              </div>
              <Eye className="text-blue-500" size={24} />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Edit Access</p>
                <p className="text-3xl font-bold text-gray-900">{stats.byPermission.edit}</p>
              </div>
              <File className="text-green-500" size={24} />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Comment Access</p>
                <p className="text-3xl font-bold text-gray-900">{stats.byPermission.comment}</p>
              </div>
              <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-start">
            <AlertCircle className="text-red-500 mr-3 mt-1" size={24} />
            <div>
              <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Documents</h3>
              <p className="text-red-700 mb-4">{error}</p>
              <button
                onClick={handleRefresh}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Documents List */}
      {sharedDocuments.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Table Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-5">
                <h3 className="font-semibold text-gray-900">Document</h3>
              </div>
              <div className="col-span-2">
                <h3 className="font-semibold text-gray-900">Shared By</h3>
              </div>
              <div className="col-span-2">
                <h3 className="font-semibold text-gray-900">Permission</h3>
              </div>
              <div className="col-span-2">
                <h3 className="font-semibold text-gray-900">Shared Date</h3>
              </div>
              <div className="col-span-1">
                <h3 className="font-semibold text-gray-900">Actions</h3>
              </div>
            </div>
          </div>

          {/* Documents List */}
          <div className="divide-y divide-gray-200">
            {sharedDocuments.map((doc) => (
              <div key={doc.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="grid grid-cols-12 gap-4 items-center">
                  {/* Document Info */}
                  <div className="col-span-5">
                    <Link 
                      to={`/documents/${doc.id}`}
                      className="group block"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <FileText className="text-blue-600" size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 group-hover:text-blue-600 truncate">
                            {doc.title || 'Untitled Document'}
                          </h4>
                          <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                            {doc.category_name && (
                              <span className="flex items-center gap-1">
                                <FileText size={12} />
                                {doc.category_name}
                              </span>
                            )}
                            {doc.file_type && (
                              <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                                {doc.file_type.toUpperCase()}
                              </span>
                            )}
                            {doc.file_size && (
                              <span className="text-xs">
                                {formatFileSize(doc.file_size)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>

                  {/* Shared By */}
                  <div className="col-span-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {doc.share_info?.shared_by?.username?.charAt(0) || 
                         doc.created_by?.username?.charAt(0) || 
                         'U'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {doc.share_info?.shared_by?.username || 
                           doc.created_by?.username || 
                           'Unknown'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {doc.share_info?.shared_by?.email || 
                           doc.created_by?.email || 
                           ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Permission */}
                  <div className="col-span-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPermissionBadgeColor(doc.share_info?.permission)}`}>
                      {doc.share_info?.permission?.toUpperCase() || 'VIEW'} ACCESS
                    </span>
                    {doc.share_info?.expires_at && (
                      <p className="text-xs text-gray-500 mt-1">
                        Expires: {formatDate(doc.share_info.expires_at)}
                      </p>
                    )}
                  </div>

                  {/* Shared Date */}
                  <div className="col-span-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar size={14} />
                      {formatDate(doc.share_info?.shared_at || doc.created_at)}
                    </div>
                    {doc.status && (
                      <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${getStatusBadgeColor(doc.status)}`}>
                        {doc.status.replace('_', ' ').toUpperCase()}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="col-span-1">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDownload(doc.id, doc.title)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Download"
                        disabled={!doc.file}
                      >
                        <Download size={18} />
                      </button>
                      <Link
                        to={`/documents/${doc.id}`}
                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-600">
                Showing {sharedDocuments.length} shared document{sharedDocuments.length !== 1 ? 's' : ''}
              </p>
              <div className="flex items-center gap-4">
                {sharedDocuments.some(doc => doc.share_info?.expires_at) && (
                  <div className="flex items-center gap-2 text-sm text-amber-600">
                    <Clock size={14} />
                    <span>Some documents have expiration dates</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Empty State
        <div className="bg-white rounded-lg shadow-xl p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="p-4 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
              <Users className="text-blue-600" size={48} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No shared documents yet</h3>
            <p className="text-gray-600 mb-8">
              When other users share documents with you, they will appear here. 
              You'll be able to view, download, or work on them based on the permissions granted.
            </p>
            <div className="space-y-4">
              <Link
                to="/documents"
                className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold transition-colors"
              >
                <FileText size={20} />
                Browse All Documents
                <ArrowRight size={20} />
              </Link>
              <p className="text-sm text-gray-500">
                Need help? Contact your administrator to request document access
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Tips */}
      {sharedDocuments.length > 0 && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-5">
            <div className="flex items-start gap-3">
              <Shield className="text-blue-600 mt-1" size={20} />
              <div>
                <h4 className="font-semibold text-blue-900 mb-2">Permission Levels</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• <strong>View:</strong> Can only view the document</li>
                  <li>• <strong>Edit:</strong> Can modify the document</li>
                  <li>• <strong>Comment:</strong> Can add comments only</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 border border-green-100 rounded-lg p-5">
            <div className="flex items-start gap-3">
              <Clock className="text-green-600 mt-1" size={20} />
              <div>
                <h4 className="font-semibold text-green-900 mb-2">Expiration Dates</h4>
                <p className="text-sm text-green-800">
                  Some shared documents may have expiration dates. After the expiration date, 
                  you will no longer have access to the document.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-purple-50 border border-purple-100 rounded-lg p-5">
            <div className="flex items-start gap-3">
              <User className="text-purple-600 mt-1" size={20} />
              <div>
                <h4 className="font-semibold text-purple-900 mb-2">Document Ownership</h4>
                <p className="text-sm text-purple-800">
                  Shared documents remain owned by the original uploader. 
                  You cannot share these documents further unless you have edit permissions.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SharedDocumentsPage;