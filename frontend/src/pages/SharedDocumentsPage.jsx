// frontend/src/pages/SharedDocumentsPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Eye, Download, Calendar, FileText, AlertCircle } from 'lucide-react';
import { documentAPI } from '../services/api.js';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';

const SharedDocumentsPage = () => {
  const [sharedDocuments, setSharedDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSharedDocuments();
  }, []);

  const fetchSharedDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await documentAPI.getSharedDocuments();
      setSharedDocuments(response.data || []);
    } catch (error) {
      console.error('Error fetching shared documents:', error);
      setError('Failed to load shared documents');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
          <h2 className="text-2xl font-bold mb-2">Error Loading Documents</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchSharedDocuments}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <Users className="text-blue-600" size={24} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Shared with Me</h1>
            <p className="text-gray-600 mt-1">Documents others have shared with you</p>
          </div>
        </div>
      </div>

      {sharedDocuments.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">
                {sharedDocuments.length} shared document{sharedDocuments.length !== 1 ? 's' : ''}
              </h2>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {sharedDocuments.map((doc) => (
              <div key={doc.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <Link 
                      to={`/documents/${doc.id}`}
                      className="font-medium text-gray-900 hover:text-blue-600 truncate block"
                    >
                      {doc.title || 'Untitled Document'}
                    </Link>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Users size={14} />
                        <span>Shared by: {doc.created_by?.username || doc.share_info?.shared_by?.username || 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        <span>{formatDate(doc.created_at)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FileText size={14} />
                        <span>{doc.category_name || 'Uncategorized'}</span>
                      </div>
                      {doc.share_info?.permission && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                          {doc.share_info.permission} access
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 ml-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      doc.status === 'approved' ? 'bg-green-100 text-green-800' :
                      doc.status === 'pending_review' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {doc.status ? doc.status.replace('_', ' ').toUpperCase() : 'Unknown'}
                    </span>
                    <button
                      onClick={() => doc.file && window.open(doc.file, '_blank')}
                      className="p-2 text-gray-400 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Download"
                      disabled={!doc.file}
                    >
                      <Download size={16} />
                    </button>
                    <Link
                      to={`/documents/${doc.id}`}
                      className="p-2 text-gray-400 hover:text-green-600"
                      title="View"
                    >
                      <Eye size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Users className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No shared documents</h3>
          <p className="text-gray-600 mb-6">No one has shared any documents with you yet</p>
          <Link
            to="/documents"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium inline-flex items-center gap-2"
          >
            <FileText size={18} />
            Browse Documents
          </Link>
        </div>
      )}
    </div>
  );
};

export default SharedDocumentsPage;