// frontend/src/components/documents/ShareDocumentModal.jsx
import React, { useState, useEffect } from 'react';
import { X, Check, Users } from 'lucide-react';
import { documentAPI, userAPI } from '../../services/api.js'; // FIXED: Added .js
import toast from 'react-hot-toast';

const ShareDocumentModal = ({ isOpen, onClose, documentId, documentTitle, onSuccess }) => {
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [permission, setPermission] = useState('view');
  const [expiresAt, setExpiresAt] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getAll();
      setUsers(response.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    }
  };

  const handleShare = async () => {
    // Debug: Check if APIs are available
    console.log('DEBUG: documentAPI:', documentAPI);
    console.log('DEBUG: userAPI:', userAPI);
    
    if (selectedUsers.length === 0) {
      toast.error('Please select at least one user');
      return;
    }

    setLoading(true);
    try {
      console.log('Sharing document:', documentId, 'with users:', selectedUsers);
      
      const response = await documentAPI.share(documentId, {
        user_ids: selectedUsers,
        permission,
        expires_at: expiresAt || null
      });
      
      console.log('Share response:', response);
      toast.success('Document shared successfully');
      onSuccess();
      handleClose();
    } catch (error) {
      console.error('Error sharing document:', error);
      console.error('Error details:', error.response?.data);
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to share document');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedUsers([]);
    setPermission('view');
    setExpiresAt('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h3 className="text-lg font-semibold">Share Document</h3>
            <p className="text-sm text-gray-600 mt-1">{documentTitle}</p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* User Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Users
            </label>
            <div className="border rounded-lg max-h-48 overflow-y-auto p-2">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users size={14} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{user.username}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedUsers(prev =>
                        prev.includes(user.id)
                          ? prev.filter(id => id !== user.id)
                          : [...prev, user.id]
                      );
                    }}
                    className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                      selectedUsers.includes(user.id)
                        ? 'bg-blue-600 border-blue-600'
                        : 'border-gray-300'
                    }`}
                  >
                    {selectedUsers.includes(user.id) && (
                      <Check size={12} className="text-white" />
                    )}
                  </button>
                </div>
              ))}
            </div>
            {selectedUsers.length > 0 && (
              <p className="text-xs text-gray-500 mt-2">
                {selectedUsers.length} user(s) selected
              </p>
            )}
          </div>

          {/* Permission Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Permission Level
            </label>
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
              className="w-full border rounded-lg p-3"
            >
              <option value="view">Can View</option>
              <option value="edit">Can Edit</option>
              <option value="comment">Can Comment</option>
            </select>
          </div>

          {/* Expiration Date */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expiration Date (Optional)
            </label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full border rounded-lg p-3"
            />
            <p className="text-xs text-gray-500 mt-1">
              Leave empty for no expiration
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t">
          <button
            onClick={handleClose}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleShare}
            disabled={loading || selectedUsers.length === 0}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Sharing...' : 'Share Document'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareDocumentModal;