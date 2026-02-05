import React, { useState, useEffect } from 'react';
import { 
  Plus, Users, FolderOpen, Lock, Share2, Trash2, Settings, 
  Calendar, FileText, UserPlus, Search, Filter, MoreVertical,
  Eye, Download, Edit, ChevronRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { documentAPI, departmentAPI, userAPI } from '../services/api';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const WorkspacePage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filteredDocs, setFilteredDocs] = useState([]);
  const [activeDepartment, setActiveDepartment] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWorkspace, setNewWorkspace] = useState({
    name: '',
    description: '',
    department: '',
    is_confidential: false
  });

  // Load data on component mount
  useEffect(() => {
    fetchWorkspaceData();
  }, []);

  useEffect(() => {
    filterDocuments();
  }, [searchQuery, activeDepartment, documents]);

  const fetchWorkspaceData = async () => {
    try {
      setLoading(true);
      
      // Fetch user's documents
      const docsResponse = await documentAPI.getAll();
      let docsData = [];
      
      if (Array.isArray(docsResponse.data)) {
        docsData = docsResponse.data;
      } else if (docsResponse.data?.results) {
        docsData = docsResponse.data.results;
      }
      
      setDocuments(docsData);
      
      // Fetch departments
      const deptResponse = await departmentAPI.getAll();
      let deptData = [];
      
      if (Array.isArray(deptResponse.data)) {
        deptData = deptResponse.data;
      } else if (deptResponse.data?.results) {
        deptData = deptResponse.data.results;
      }
      
      setDepartments(deptData);
      
    } catch (error) {
      console.error('Error fetching workspace data:', error);
      toast.error('Failed to load workspace data');
    } finally {
      setLoading(false);
    }
  };

  const filterDocuments = () => {
    let filtered = documents;
    
    // Filter by department
    if (activeDepartment !== 'all') {
      filtered = filtered.filter(doc => 
        doc.department?.id?.toString() === activeDepartment || 
        doc.department?.toString() === activeDepartment
      );
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(doc =>
        doc.title?.toLowerCase().includes(query) ||
        doc.description?.toLowerCase().includes(query) ||
        doc.category_name?.toLowerCase().includes(query) ||
        doc.category?.name?.toLowerCase().includes(query)
      );
    }
    
    setFilteredDocs(filtered);
  };

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    
    if (!newWorkspace.name.trim()) {
      toast.error('Workspace name is required');
      return;
    }
    
    if (!newWorkspace.department) {
      toast.error('Please select a department');
      return;
    }
    
    try {
      // For now, create a document that represents the "workspace"
      // In a real implementation, you would have a Workspace model
      toast.success('Workspace functionality coming soon!');
      setShowCreateModal(false);
      setNewWorkspace({
        name: '',
        description: '',
        department: '',
        is_confidential: false
      });
      
    } catch (error) {
      console.error('Error creating workspace:', error);
      toast.error('Failed to create workspace');
    }
  };

  const getDocumentsByDepartment = (deptId) => {
    return documents.filter(doc => 
      doc.department?.id?.toString() === deptId.toString() ||
      doc.department?.toString() === deptId.toString()
    ).length;
  };

  const getTotalFileSize = (docs) => {
    return docs.reduce((total, doc) => total + (doc.file_size || 0), 0);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getDepartmentColor = (index) => {
    const colors = [
      'bg-blue-100 text-blue-800 border-blue-200',
      'bg-green-100 text-green-800 border-green-200',
      'bg-purple-100 text-purple-800 border-purple-200',
      'bg-amber-100 text-amber-800 border-amber-200',
      'bg-rose-100 text-rose-800 border-rose-200',
      'bg-indigo-100 text-indigo-800 border-indigo-200',
      'bg-emerald-100 text-emerald-800 border-emerald-200',
      'bg-violet-100 text-violet-800 border-violet-200',
    ];
    return colors[index % colors.length];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Document Workspaces</h1>
            <p className="text-gray-600 mt-2">
              Organized by departments • {documents.length} documents • {formatFileSize(getTotalFileSize(documents))} total
            </p>
          </div>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 w-fit"
          >
            <Plus size={18} />
            New Workspace
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search documents across workspaces..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-gray-500" />
              <select
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={activeDepartment}
                onChange={(e) => setActiveDepartment(e.target.value)}
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Department Workspaces */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
        {departments.map((dept, index) => {
          const deptDocs = documents.filter(doc => 
            doc.department?.id?.toString() === dept.id.toString() ||
            doc.department?.toString() === dept.id.toString()
          );
          
          if (deptDocs.length === 0 && activeDepartment === 'all') return null;
          
          return (
            <div 
              key={dept.id} 
              className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden border"
            >
              {/* Department Header */}
              <div className={`p-4 border-b ${getDepartmentColor(index)}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{dept.name}</h3>
                    <p className="text-sm opacity-90">{dept.code}</p>
                  </div>
                  <span className="bg-white/90 px-2 py-1 rounded text-sm font-medium">
                    {deptDocs.length} docs
                  </span>
                </div>
              </div>

              {/* Department Content */}
              <div className="p-4">
                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="text-center p-2 bg-gray-50 rounded">
                    <p className="text-2xl font-bold text-gray-900">{deptDocs.length}</p>
                    <p className="text-xs text-gray-500">Documents</p>
                  </div>
                  <div className="text-center p-2 bg-gray-50 rounded">
                    <p className="text-2xl font-bold text-gray-900">
                      {formatFileSize(getTotalFileSize(deptDocs))}
                    </p>
                    <p className="text-xs text-gray-500">Total Size</p>
                  </div>
                </div>

                {/* Recent Documents */}
                {deptDocs.length > 0 ? (
                  <div className="space-y-2 mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Documents</h4>
                    {deptDocs.slice(0, 3).map(doc => (
                      <Link
                        key={doc.id}
                        to={`/documents/${doc.id}`}
                        className="flex items-center justify-between p-2 hover:bg-gray-50 rounded group"
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <FileText size={14} className="text-gray-400" />
                          <span className="text-sm truncate">{doc.title || 'Untitled'}</span>
                        </div>
                        <ChevronRight size={14} className="text-gray-400 group-hover:text-blue-600" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    <FileText className="mx-auto mb-2" size={24} />
                    <p className="text-sm">No documents yet</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <Link
                    to={`/documents?department=${dept.id}`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-medium text-center"
                  >
                    View All
                  </Link>
                  <button
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded"
                    title="Share Department"
                  >
                    <Share2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* All Documents Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">
              All Documents {searchQuery && ` - "${searchQuery}"`}
            </h2>
            <span className="text-sm text-gray-500">
              {filteredDocs.length} of {documents.length} documents
            </span>
          </div>
        </div>

        {filteredDocs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Document
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50">
                    <td className="px-4 md:px-6 py-3 md:py-4">
                      <Link 
                        to={`/documents/${doc.id}`}
                        className="flex items-center gap-3 group"
                      >
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-50 rounded-lg flex items-center justify-center group-hover:bg-blue-100">
                          <FileText className="text-blue-600" size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-600">
                            {doc.title || 'Untitled Document'}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {doc.description || 'No description'}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {doc.department_name || departments.find(d => d.id === doc.department)?.name || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        doc.status === 'approved' ? 'bg-green-100 text-green-800' :
                        doc.status === 'pending_review' ? 'bg-yellow-100 text-yellow-800' :
                        doc.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {doc.status?.replace('_', ' ') || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-500">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-500">
                      {formatFileSize(doc.file_size || 0)}
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => window.open(doc.file, '_blank')}
                          className="p-1 text-gray-400 hover:text-blue-600"
                          title="Download"
                        >
                          <Download size={16} />
                        </button>
                        <Link
                          to={`/documents/${doc.id}`}
                          className="p-1 text-gray-400 hover:text-green-600"
                          title="View"
                        >
                          <Eye size={16} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <FolderOpen className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery || activeDepartment !== 'all' 
                ? 'Try adjusting your search or filter' 
                : 'Upload your first document to get started'}
            </p>
          </div>
        )}
      </div>

      {/* Create Workspace Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="border-b px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-900">Create New Workspace</h3>
            </div>
            
            <form onSubmit={handleCreateWorkspace} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Workspace Name *
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., IT Infrastructure Projects"
                  value={newWorkspace.name}
                  onChange={(e) => setNewWorkspace({...newWorkspace, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Describe the purpose of this workspace..."
                  value={newWorkspace.description}
                  onChange={(e) => setNewWorkspace({...newWorkspace, description: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department *
                </label>
                <select
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newWorkspace.department}
                  onChange={(e) => setNewWorkspace({...newWorkspace, department: e.target.value})}
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="confidential"
                  checked={newWorkspace.is_confidential}
                  onChange={(e) => setNewWorkspace({...newWorkspace, is_confidential: e.target.checked})}
                  className="text-blue-600"
                />
                <label htmlFor="confidential" className="text-sm text-gray-700">
                  <Lock size={14} className="inline mr-1" />
                  Confidential Workspace (Restricted Access)
                </label>
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspacePage;