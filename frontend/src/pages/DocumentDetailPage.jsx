import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ShareDocumentModal from '../components/documents/ShareDocumentModal';
import {
  ArrowLeft,
  Download,
  Share2,
  Trash2,
  Clock,
  User,
  FileText,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { documentAPI } from '../services/api';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import toast from 'react-hot-toast';
import UploadDocument from '../components/documents/UploadDocument';

const DocumentDetailPage = () => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [sharedWith, setSharedWith] = useState([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      fetchDocument();
    }
  }, [id]);

  useEffect(() => {
    if (document) {
      loadSharedWith();
    }
  }, [document]);

  const fetchDocument = async () => {
    try {
      setLoading(true);
      const response = await documentAPI.getById(id);
      setDocument(response.data);
      setError(null);
    } catch (err) {
      console.error("Fetch document error:", err);
      setError("Failed to load document");
      setDocument(null);
      toast.error("Failed to load document");
    } finally {
      setLoading(false);
    }
  };

  const loadSharedWith = async () => {
    if (!id) return;
    try {
      const response = await documentAPI.getSharedWith(id);
      setSharedWith(response.data || []);
    } catch (error) {
      console.error('Error loading shared users:', error);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this document permanently?")) return;

    try {
      await documentAPI.delete(id);
      toast.success("Document deleted successfully");
      navigate("/documents");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete document");
    }
  };

  const handleDownload = () => {
    if (document?.file) {
      window.open(document.file, "_blank");
    } else {
      toast.error("File not available");
    }
  };

  const handleUploadSuccess = () => {
    fetchDocument();
    toast.success("Document list refreshed");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
          <h2 className="text-2xl font-bold mb-2">Document Not Found</h2>
          <p className="text-gray-600 mb-6">
            {error || "The document does not exist"}
          </p>

          <Link
            to="/documents"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg inline-flex items-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft size={18} />
            Back to Documents
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Upload Modal */}
      {isUploadOpen && (
        <UploadDocument
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onUpload={handleUploadSuccess}
        />
      )}

      {/* Share Modal */}
      {isShareModalOpen && document && (
        <ShareDocumentModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          documentId={document.id}
          documentTitle={document.title}
          onSuccess={() => {
            loadSharedWith();
            toast.success('Document shared successfully');
          }}
        />
      )}

      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <Link
          to="/documents"
          className="text-blue-600 flex items-center gap-2 font-semibold hover:text-blue-700 transition-colors"
        >
          <ArrowLeft size={18} />
          Back to Documents
        </Link>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Upload New Document
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT SIDE */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow">
            <div className="bg-gray-100 aspect-video flex items-center justify-center">
              <FileText size={64} className="text-gray-400" />
            </div>

            <div className="p-8">
              <h1 className="text-3xl font-bold mb-2">
                {document.title || "Untitled Document"}
              </h1>

              <p className="text-gray-600 mb-6">
                {document.description || "No description"}
              </p>

              {/* Status + Category */}
              <div className="flex gap-3 mb-6">
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                  document.status === "approved"
                    ? "bg-green-100 text-green-800"
                    : document.status === "pending_review"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-gray-100 text-gray-800"
                }`}>
                  {document.status === "approved" && <CheckCircle size={14} className="inline mr-1" />}
                  {document.status ? document.status.replace('_', ' ').toUpperCase() : "Unknown"}
                </span>

                {document.category && (
                  <span className="px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm">
                    {document.category_name || document.category.name || document.category}
                  </span>
                )}

                {document.is_confidential && (
                  <span className="px-4 py-2 rounded-full bg-red-100 text-red-800 text-sm">
                    CONFIDENTIAL
                  </span>
                )}
              </div>

              {/* Shared With Section */}
              {sharedWith.length > 0 && (
                <div className="mb-6 border-t pt-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Shared With</h4>
                  <div className="space-y-3">
                    {sharedWith.map((share) => (
                      <div key={share.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-semibold">
                              {share.shared_with?.first_name?.[0] || share.shared_with?.username?.[0] || 'U'}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {share.shared_with?.first_name} {share.shared_with?.last_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {share.shared_with?.username || share.shared_with}
                              <span className="ml-2 capitalize">({share.permission} access)</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">
                            {new Date(share.shared_at).toLocaleDateString()}
                          </p>
                          {share.expires_at && (
                            <p className="text-xs text-gray-400 mt-1">
                              Expires: {new Date(share.expires_at).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* META */}
              <div className="grid grid-cols-2 gap-6 border-t pt-6">
                <div>
                  <p className="text-sm text-gray-500">Uploaded By</p>
                  <p className="flex items-center gap-2">
                    <User size={16} />
                    {document.created_by?.username || document.created_by || "Unknown"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Upload Date</p>
                  <p className="flex items-center gap-2">
                    <Clock size={16} />
                    {new Date(document.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">File Type</p>
                  <p>{document.file_type ? document.file_type.toUpperCase() : "Unknown"}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">File Size</p>
                  <p>
                    {document.file_size
                      ? document.file_size < 1024 * 1024
                        ? `${(document.file_size / 1024).toFixed(1)} KB`
                        : `${(document.file_size / 1024 / 1024).toFixed(2)} MB`
                      : "Unknown"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div>
          <div className="bg-white rounded-lg shadow p-6 sticky top-8">
            <h3 className="text-lg font-semibold mb-4">Actions</h3>
            <div className="space-y-3">
              <button
                onClick={handleDownload}
                className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
                disabled={!document?.file}
              >
                <Download size={18} />
                Download
                {!document?.file && " (Unavailable)"}
              </button>

              <button
                onClick={() => setIsShareModalOpen(true)}
                className="w-full bg-green-600 text-white px-4 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-green-700 transition-colors"
              >
                <Share2 size={18} />
                Share Document
              </button>

              <button
                onClick={handleDelete}
                className="w-full bg-red-600 text-white px-4 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-red-700 transition-colors"
              >
                <Trash2 size={18} />
                Delete Document
              </button>
            </div>

            {/* Document Info */}
            <div className="mt-8 pt-6 border-t">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Document Info</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Version:</span>
                  <span className="font-medium">v{document.version || 1}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Department:</span>
                  <span className="font-medium">{document.department_name || document.department?.name || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Category:</span>
                  <span className="font-medium">{document.category_name || document.category?.name || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Confidential:</span>
                  <span className={`font-medium ${document.is_confidential ? 'text-red-600' : 'text-green-600'}`}>
                    {document.is_confidential ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Updated:</span>
                  <span className="font-medium">
                    {new Date(document.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* File Link */}
            {document.file && (
              <div className="mt-6 pt-6 border-t">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">File</h4>
                <a
                  href={document.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 text-sm break-all"
                >
                  View Original File →
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentDetailPage;