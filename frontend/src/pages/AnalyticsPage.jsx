import React, { useState, useEffect } from 'react';
import { 
  BarChart3, TrendingUp, Users, FileText, Calendar, Download, 
  Clock, CheckCircle, AlertCircle, Eye, PieChart, Activity,
  ArrowUp, ArrowDown, Users as UsersIcon, Database
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { documentAPI, dashboardAPI, userAPI } from '../services/api';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import toast from 'react-hot-toast';

const AnalyticsPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('month');
  const [analyticsData, setAnalyticsData] = useState({
    stats: null,
    documents: [],
    users: [],
    recentActivity: []
  });

  // Load analytics data
  useEffect(() => {
    fetchAnalyticsData();
  }, [timeframe]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Fetch dashboard stats
      const statsResponse = await dashboardAPI.getStats();
      const stats = statsResponse.data;
      
      // Fetch all documents for analytics
      const docsResponse = await documentAPI.getAll();
      let documents = [];
      
      if (Array.isArray(docsResponse.data)) {
        documents = docsResponse.data;
      } else if (docsResponse.data?.results) {
        documents = docsResponse.data.results;
      }
      
      // Fetch users
      const usersResponse = await userAPI.getAll();
      let users = [];
      
      if (Array.isArray(usersResponse.data)) {
        users = usersResponse.data;
      } else if (usersResponse.data?.results) {
        users = usersResponse.data.results;
      }
      
      // Generate activity data from documents
      const recentActivity = generateActivityData(documents);
      
      setAnalyticsData({
        stats,
        documents,
        users,
        recentActivity
      });
      
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const generateActivityData = (documents) => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayDocs = documents.filter(doc => 
        new Date(doc.created_at).toISOString().split('T')[0] === date
      );
      
      return {
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        dateFull: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        uploads: dayDocs.length,
        approvals: dayDocs.filter(d => d.status === 'approved').length,
        pending: dayDocs.filter(d => d.status === 'pending_review').length
      };
    });
  };

  const calculateDocumentStats = () => {
    const { documents, stats } = analyticsData;
    
    if (!documents || documents.length === 0) {
      return {
        totalDocuments: 0,
        approvedCount: 0,
        pendingCount: 0,
        draftCount: 0,
        averageSize: 0,
        totalSize: 0
      };
    }
    
    const totalDocuments = documents.length;
    const approvedCount = documents.filter(d => d.status === 'approved').length;
    const pendingCount = documents.filter(d => d.status === 'pending_review').length;
    const draftCount = documents.filter(d => d.status === 'draft').length;
    
    const totalSize = documents.reduce((sum, doc) => sum + (doc.file_size || 0), 0);
    const averageSize = totalDocuments > 0 ? totalSize / totalDocuments : 0;
    
    return {
      totalDocuments,
      approvedCount,
      pendingCount,
      draftCount,
      averageSize,
      totalSize
    };
  };

  const calculateUserStats = () => {
    const { users, documents } = analyticsData;
    
    if (!users || users.length === 0) {
      return {
        totalUsers: 0,
        activeUsers: 0,
        mostActiveUser: null,
        documentsPerUser: 0
      };
    }
    
    const totalUsers = users.length;
    
    // Calculate documents per user
    const userDocCounts = {};
    documents.forEach(doc => {
      const userId = doc.created_by?.id || doc.created_by;
      if (userId) {
        userDocCounts[userId] = (userDocCounts[userId] || 0) + 1;
      }
    });
    
    // Find most active user
    let mostActiveUser = null;
    let maxDocs = 0;
    
    Object.entries(userDocCounts).forEach(([userId, count]) => {
      if (count > maxDocs) {
        maxDocs = count;
        const user = users.find(u => u.id.toString() === userId.toString());
        mostActiveUser = user ? `${user.first_name} ${user.last_name}` : 'Unknown';
      }
    });
    
    const activeUsers = Object.keys(userDocCounts).length;
    const documentsPerUser = totalUsers > 0 ? documents.length / totalUsers : 0;
    
    return {
      totalUsers,
      activeUsers,
      mostActiveUser: mostActiveUser || 'No activity yet',
      documentsPerUser: documentsPerUser.toFixed(1)
    };
  };

  const getCategoryDistribution = () => {
    const { documents } = analyticsData;
    
    if (!documents || documents.length === 0) {
      return [];
    }
    
    const categoryCounts = {};
    documents.forEach(doc => {
      const categoryName = doc.category_name || doc.category?.name || 'Uncategorized';
      categoryCounts[categoryName] = (categoryCounts[categoryName] || 0) + 1;
    });
    
    const total = documents.length;
    return Object.entries(categoryCounts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: ((count / total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  };

  const getStatusDistribution = () => {
    const docStats = calculateDocumentStats();
    const total = docStats.totalDocuments;
    
    if (total === 0) {
      return [
        { status: 'approved', count: 0, percentage: 0, color: 'bg-green-500' },
        { status: 'pending_review', count: 0, percentage: 0, color: 'bg-yellow-500' },
        { status: 'draft', count: 0, percentage: 0, color: 'bg-gray-500' }
      ];
    }
    
    return [
      { 
        status: 'approved', 
        count: docStats.approvedCount, 
        percentage: ((docStats.approvedCount / total) * 100).toFixed(1),
        color: 'bg-green-500'
      },
      { 
        status: 'pending_review', 
        count: docStats.pendingCount, 
        percentage: ((docStats.pendingCount / total) * 100).toFixed(1),
        color: 'bg-yellow-500'
      },
      { 
        status: 'draft', 
        count: docStats.draftCount, 
        percentage: ((docStats.draftCount / total) * 100).toFixed(1),
        color: 'bg-gray-500'
      }
    ];
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  const docStats = calculateDocumentStats();
  const userStats = calculateUserStats();
  const categoryDistribution = getCategoryDistribution();
  const statusDistribution = getStatusDistribution();

  const mainStats = [
    { 
      label: 'Total Documents', 
      value: docStats.totalDocuments, 
      icon: FileText, 
      color: 'blue',
      change: null,
      description: 'All documents in system'
    },
    { 
      label: 'Active Users', 
      value: userStats.activeUsers, 
      icon: Users, 
      color: 'green',
      change: null,
      description: 'Users with document activity'
    },
    { 
      label: 'Documents Approved', 
      value: docStats.approvedCount, 
      icon: CheckCircle, 
      color: 'purple',
      change: docStats.totalDocuments > 0 ? 
        ((docStats.approvedCount / docStats.totalDocuments) * 100).toFixed(1) + '%' : '0%',
      description: 'Approved documents'
    },
    { 
      label: 'Average File Size', 
      value: formatFileSize(docStats.averageSize), 
      icon: Database, 
      color: 'orange',
      change: null,
      description: 'Average document size'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Real-time document management system performance and usage analytics
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="week">Last 7 Days</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <button 
            onClick={fetchAnalyticsData}
            className="bg-gray-200 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {mainStats.map((stat, index) => {
          const Icon = stat.icon;
          const iconColorClasses = {
            blue: 'text-blue-600 bg-blue-50',
            green: 'text-green-600 bg-green-50',
            purple: 'text-purple-600 bg-purple-50',
            orange: 'text-orange-600 bg-orange-50'
          };
          
          return (
            <div key={index} className="bg-white rounded-lg shadow p-4 md:p-6">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 md:p-3 rounded-lg ${iconColorClasses[stat.color]}`}>
                  <Icon size={20} />
                </div>
                {stat.change && (
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    stat.change.includes('-') ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {stat.change.includes('-') ? <ArrowDown size={12} className="inline" /> : <ArrowUp size={12} className="inline" />}
                    {stat.change}
                  </span>
                )}
              </div>
              <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-2">{stat.description}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Activity Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-4 md:p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Weekly Document Activity</h3>
            <span className="text-sm text-gray-600">Last 7 days</span>
          </div>
          
          {analyticsData.recentActivity.length > 0 ? (
            <div className="space-y-4">
              {analyticsData.recentActivity.map((day, index) => {
                const maxValue = Math.max(...analyticsData.recentActivity.map(d => d.uploads));
                const uploadWidth = maxValue > 0 ? (day.uploads / maxValue) * 100 : 0;
                const approvalWidth = maxValue > 0 ? (day.approvals / maxValue) * 100 : 0;
                const pendingWidth = maxValue > 0 ? (day.pending / maxValue) * 100 : 0;
                
                return (
                  <div key={index}>
                    <div className="flex justify-between mb-2">
                      <div>
                        <span className="text-sm font-medium text-gray-900">{day.date}</span>
                        <span className="text-xs text-gray-500 ml-2">{day.dateFull}</span>
                      </div>
                      <span className="text-xs text-gray-600">
                        {day.uploads + day.approvals + day.pending} actions
                      </span>
                    </div>
                    <div className="flex gap-1 h-8">
                      <div 
                        className="bg-blue-200 rounded flex items-center justify-center text-xs text-blue-900 font-semibold"
                        style={{ width: `${uploadWidth}%` }}
                        title={`${day.uploads} uploads`}
                      >
                        {day.uploads > 0 && day.uploads}
                      </div>
                      <div 
                        className="bg-green-200 rounded flex items-center justify-center text-xs text-green-900 font-semibold"
                        style={{ width: `${approvalWidth}%` }}
                        title={`${day.approvals} approvals`}
                      >
                        {day.approvals > 0 && day.approvals}
                      </div>
                      <div 
                        className="bg-yellow-200 rounded flex items-center justify-center text-xs text-yellow-900 font-semibold"
                        style={{ width: `${pendingWidth}%` }}
                        title={`${day.pending} pending`}
                      >
                        {day.pending > 0 && day.pending}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              <div className="flex gap-4 md:gap-6 mt-6 pt-6 border-t flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-200 rounded"></div>
                  <span className="text-sm text-gray-600">Uploads</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-200 rounded"></div>
                  <span className="text-sm text-gray-600">Approvals</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-200 rounded"></div>
                  <span className="text-sm text-gray-600">Pending Review</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Activity className="mx-auto mb-3" size={32} />
              <p>No activity data available</p>
            </div>
          )}
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Document Categories</h3>
          
          {categoryDistribution.length > 0 ? (
            <div className="space-y-4">
              {categoryDistribution.map((category, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900 truncate">{category.name}</span>
                    <span className="text-xs text-gray-600">{category.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${category.percentage}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{category.count} documents</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <PieChart className="mx-auto mb-3" size={32} />
              <p>No category data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Status and User Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Document Status Distribution */}
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Document Status Distribution</h3>
          
          <div className="space-y-4">
            {statusDistribution.map((status, index) => (
              <div key={index}>
                <div className="flex justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded ${status.color}`}></div>
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {status.status.replace('_', ' ')}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {status.count} ({status.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${status.color}`}
                    style={{ width: `${status.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-gray-600 mb-2">Total System Storage</p>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold text-gray-900">
                {formatFileSize(docStats.totalSize)}
              </span>
              <span className="text-sm text-gray-500">
                {docStats.totalDocuments} documents
              </span>
            </div>
          </div>
        </div>

        {/* User Statistics */}
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">User Statistics</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UsersIcon size={16} className="text-gray-500" />
                <span className="text-sm text-gray-600">Total Registered Users</span>
              </div>
              <span className="font-semibold text-gray-900">{userStats.totalUsers}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-gray-500" />
                <span className="text-sm text-gray-600">Active Users (Document Activity)</span>
              </div>
              <span className="font-semibold text-gray-900">{userStats.activeUsers}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-gray-500" />
                <span className="text-sm text-gray-600">Documents Per User (Average)</span>
              </div>
              <span className="font-semibold text-gray-900">{userStats.documentsPerUser}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-gray-500" />
                <span className="text-sm text-gray-600">Most Active User</span>
              </div>
              <span className="font-semibold text-gray-900 truncate max-w-[200px]" title={userStats.mostActiveUser}>
                {userStats.mostActiveUser}
              </span>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Recent Document Activity</h4>
            {analyticsData.documents.slice(0, 3).map((doc, index) => (
              <div key={index} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2">
                  <FileText size={14} className="text-gray-400" />
                  <span className="text-sm truncate max-w-[200px]" title={doc.title}>
                    {doc.title || 'Untitled'}
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  {formatDate(doc.created_at)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Add RefreshCw icon component
const RefreshCw = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={props.size || 24}
    height={props.size || 24}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 2v6h-6" />
    <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
    <path d="M3 22v-6h6" />
    <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
  </svg>
);

export default AnalyticsPage;