import React, { useState, useEffect } from 'react';
import { Upload, X, File, Eye, Lock } from 'lucide-react';
import axios from 'axios';
import { departmentAPI, categoryAPI } from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../shared/LoadingSpinner';

const UploadDocument = ({ isOpen, onClose, onUpload }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    department: '',
    status: 'draft',
    is_confidential: false
  });

  // Load departments and categories
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadingData(true);
        
        // Load departments
        const deptResponse = await departmentAPI.getAll();
        console.log('Departments response:', deptResponse.data);
        
        let deptData = [];
        if (Array.isArray(deptResponse.data)) {
          deptData = deptResponse.data;
        } else if (deptResponse.data?.results) {
          deptData = deptResponse.data.results;
        } else if (deptResponse.data) {
          // Try to parse if it's a single object or different structure
          deptData = Object.values(deptResponse.data);
        }
        
        setDepartments(deptData);
        console.log('Departments loaded:', deptData);
        
        // Load categories
        const catResponse = await categoryAPI.getAll();
        console.log('Categories response:', catResponse.data);
        
        let catData = [];
        if (Array.isArray(catResponse.data)) {
          catData = catResponse.data;
        } else if (catResponse.data?.results) {
          catData = catResponse.data.results;
        } else if (catResponse.data) {
          catData = Object.values(catResponse.data);
        }
        
        setCategories(catData);
        console.log('Categories loaded:', catData);
        
      } catch (error) {
        console.error('Error loading form data:', error);
        toast.error('Failed to load form options');
      } finally {
        setLoadingData(false);
      }
    };

    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setFile(selectedFile);

    if (!formData.title.trim()) {
      const filename = selectedFile.name.replace(/\.[^/.]+$/, "");
      setFormData(prev => ({
        ...prev,
        title: filename
      }));
    }
  };

  const getCSRFToken = () => {
    const name = 'csrftoken';
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const [key, value] = cookie.trim().split('=');
      if (key === name) return value;
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      toast.error("Please select a file to upload");
      return;
    }

    if (!formData.title.trim()) {
      toast.error("Please enter a document title");
      return;
    }

    if (!formData.department) {
      toast.error("Please select a department");
      return;
    }

    console.log('Form data before submit:', formData);
    console.log('Selected department ID:', formData.department);
    console.log('Selected category ID:', formData.category);

    try {
      setLoading(true);

      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("title", formData.title.trim());
      
      if (formData.description.trim()) {
        uploadData.append("description", formData.description.trim());
      }
      
      if (formData.category) {
        uploadData.append("category", formData.category);
      }
      
      if (formData.department) {
        uploadData.append("department", formData.department);
      }
      
      uploadData.append("status", formData.status);
      uploadData.append("is_confidential", formData.is_confidential.toString());

      // Debug: Log FormData content
      console.log('FormData entries:');
      for (let pair of uploadData.entries()) {
        console.log(pair[0] + ': ', pair[1]);
      }

      // Prepare headers
      const token = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
      const headers = {};
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      
      const csrfToken = getCSRFToken();
      if (csrfToken) {
        headers['X-CSRFToken'] = csrfToken;
      }

      const response = await axios.post(
        'http://127.0.0.1:8000/api/documents/',
        uploadData,
        {
          headers,
          withCredentials: true,
          timeout: 60000,
        }
      );

      console.log('Upload successful:', response.data);
      
      
      if (onUpload) onUpload();
      onClose();
      
      // Reset form
      setFile(null);
      setFormData({
        title: '',
        description: '',
        category: '',
        department: '',
        status: 'draft',
        is_confidential: false
      });

    } catch (error) {
      console.error('Full upload error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      let errorMessage = 'Upload failed. Please try again.';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response?.status === 400) {
        errorMessage = 'Invalid data. Please check all fields.';
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/50" 
        onClick={onClose}
      />

      <div className="relative bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Upload size={22} />
            Upload Document
          </h2>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document File *
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <File className="text-blue-500" />
                  <div className="text-left">
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <div className="space-y-2">
                    <Upload className="mx-auto text-gray-400" size={24} />
                    <div>
                      <span className="text-blue-600 font-medium">Click to upload</span>
                      <span className="text-gray-500"> or drag and drop</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      PDF, DOC, DOCX, PPT, XLS up to 10MB
                    </p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt"
                  />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document Title *
            </label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter document title"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Department Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department *
              </label>
              {loadingData ? (
                <div className="border border-gray-300 rounded-lg px-3 py-2">
                  <LoadingSpinner size="small" />
                </div>
              ) : departments.length > 0 ? (
                <select
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  disabled={loading}
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-sm text-yellow-600 bg-yellow-50 p-2 rounded">
                  No departments found. Please create departments first.
                </div>
              )}
            </div>

            {/* Category Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              {loadingData ? (
                <div className="border border-gray-300 rounded-lg px-3 py-2">
                  <LoadingSpinner size="small" />
                </div>
              ) : categories.length > 0 ? (
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  disabled={loading}
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-sm text-yellow-600 bg-yellow-50 p-2 rounded">
                  No categories found. Category is optional.
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
              placeholder="Enter document description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
              disabled={loading}
            >
              <option value="draft">Draft</option>
              <option value="pending_review">Pending Review</option>
              <option value="approved">Approved</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Confidentiality Level
            </label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={!formData.is_confidential}
                  onChange={() => setFormData({...formData, is_confidential: false})}
                  className="text-blue-600"
                  disabled={loading}
                />
                <div className="flex items-center gap-1">
                  <Eye size={16} />
                  <span>Public</span>
                </div>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={formData.is_confidential}
                  onChange={() => setFormData({...formData, is_confidential: true})}
                  className="text-blue-600"
                  disabled={loading}
                />
                <div className="flex items-center gap-1">
                  <Lock size={16} />
                  <span>Confidential</span>
                </div>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              disabled={loading}
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={loading || !file || !formData.department}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="small" color="white" />
                  Uploading...
                </>
              ) : (
                'Upload Document'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadDocument;