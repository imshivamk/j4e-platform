import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/ui/Header';
import { 
  Users, 
  Calendar, 
  FileText, 
  Briefcase, 
  UserPlus, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Activity,
  BarChart3
} from 'lucide-react';
import adminService from '../../services/adminService';
import Icon from '../../components/AppIcon';


export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeEvents: 0,
    publishedBlogs: 0,
    businessProfiles: 0,
    recentRegistrations: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [pendingContent, setPendingContent] = useState({
    blogs: [],
    events: [],
    businesses: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if user is admin
    if (user && user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }

    fetchDashboardData();
  }, [user, navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Add timeout protection
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 15000)
      );
      
      const dataPromises = Promise.all([
        adminService?.getDashboardStats(),
        adminService?.getRecentActivities(8),
        adminService?.getPendingContent()
      ]);
      
      const [statsData, activitiesData, pendingData] = await Promise.race([
        dataPromises,
        timeoutPromise
      ]);

      setStats(statsData);
      setRecentActivities(activitiesData);
      setPendingContent(pendingData);
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleModerate = async (type, id, approve) => {
    try {
      if (type === 'blog') {
        await adminService?.moderateBlog(id, approve);
      } else if (type === 'event') {
        await adminService?.moderateEvent(id, approve);
      } else if (type === 'business') {
        await adminService?.moderateBusiness(id, approve);
      }
      
      // Refresh pending content
      const pendingData = await adminService?.getPendingContent();
      setPendingContent(pendingData);
    } catch (err) {
      console.error('Error moderating content:', err);
      alert('Failed to moderate content. Please try again.');
    }
  };

  const getActivityIcon = (type) => {
    const icons = {
      profile_update: Users,
      blog_post: FileText,
      event_creation: Calendar,
      connection_made: Users,
      business_update: Briefcase
    };
    const Icon = icons?.[type] || Activity;
    return <Icon className="w-4 h-4" />;
  };

  const getActivityColor = (type) => {
    const colors = {
      profile_update: 'bg-blue-100 text-blue-600',
      blog_post: 'bg-green-100 text-green-600',
      event_creation: 'bg-purple-100 text-purple-600',
      connection_made: 'bg-orange-100 text-orange-600',
      business_update: 'bg-indigo-100 text-indigo-600'
    };
    return colors?.[type] || 'bg-gray-100 text-gray-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Monitor platform activity and manage content</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.totalUsers}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Events</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.activeEvents}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Published Blogs</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.publishedBlogs}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Business Profiles</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.businessProfiles}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Briefcase className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">New Users (7d)</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.recentRegistrations}</p>
              </div>
              <div className="p-3 bg-indigo-100 rounded-lg">
                <UserPlus className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Pending Content Moderation */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Content Moderation</h2>
                <Clock className="w-5 h-5 text-gray-400" />
              </div>
            </div>
            <div className="p-6 space-y-4">
              {pendingContent?.blogs?.length === 0 && 
               pendingContent?.events?.length === 0 && 
               pendingContent?.businesses?.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No pending content to review</p>
              ) : (
                <>
                  {pendingContent?.blogs?.slice(0, 3)?.map((blog) => (
                    <div key={blog?.id} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <FileText className="w-4 h-4 text-green-600" />
                          <span className="text-xs font-medium text-green-600 uppercase">Blog</span>
                        </div>
                        <p className="font-medium text-gray-900">{blog?.title}</p>
                        <p className="text-sm text-gray-600 mt-1">by {blog?.authorName}</p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleModerate('blog', blog?.id, true)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Approve"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleModerate('blog', blog?.id, false)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Reject"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {pendingContent?.events?.slice(0, 3)?.map((event) => (
                    <div key={event?.id} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Calendar className="w-4 h-4 text-purple-600" />
                          <span className="text-xs font-medium text-purple-600 uppercase">Event</span>
                        </div>
                        <p className="font-medium text-gray-900">{event?.title}</p>
                        <p className="text-sm text-gray-600 mt-1">by {event?.hostName}</p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleModerate('event', event?.id, true)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Approve"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleModerate('event', event?.id, false)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Reject"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {pendingContent?.businesses?.slice(0, 3)?.map((business) => (
                    <div key={business?.id} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Briefcase className="w-4 h-4 text-orange-600" />
                          <span className="text-xs font-medium text-orange-600 uppercase">Business</span>
                        </div>
                        <p className="font-medium text-gray-900">{business?.name}</p>
                        <p className="text-sm text-gray-600 mt-1">by {business?.ownerName}</p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleModerate('business', business?.id, true)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Approve"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleModerate('business', business?.id, false)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Reject"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
              
              {(pendingContent?.blogs?.length > 3 || 
                pendingContent?.events?.length > 3 || 
                pendingContent?.businesses?.length > 3) && (
                <button
                  onClick={() => navigate('/content-management')}
                  className="w-full text-center text-orange-600 hover:text-orange-700 font-medium text-sm py-2"
                >
                  View All Pending Content →
                </button>
              )}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
                <Activity className="w-5 h-5 text-gray-400" />
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentActivities?.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No recent activities</p>
                ) : (
                  recentActivities?.map((activity) => (
                    <div key={activity?.id} className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${getActivityColor(activity?.type)}`}>
                        {getActivityIcon(activity?.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{activity?.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{activity?.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          by {activity?.userName} • {new Date(activity.createdAt)?.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/content-management')}
            className="bg-white hover:bg-gray-50 border-2 border-orange-500 text-orange-600 rounded-lg p-6 text-center transition-colors"
          >
            <BarChart3 className="w-8 h-8 mx-auto mb-3" />
            <h3 className="font-semibold">Content Management</h3>
            <p className="text-sm text-gray-600 mt-1">Upload banners & manage content</p>
          </button>

          <button
            onClick={() => navigate('/content-management')}
            className="bg-white hover:bg-gray-50 border-2 border-gray-300 text-gray-700 rounded-lg p-6 text-center transition-colors"
          >
            <Users className="w-8 h-8 mx-auto mb-3" />
            <h3 className="font-semibold">User Management</h3>
            <p className="text-sm text-gray-600 mt-1">Manage users & permissions</p>
          </button>

          <button
            onClick={() => navigate('/content-management')}
            className="bg-white hover:bg-gray-50 border-2 border-gray-300 text-gray-700 rounded-lg p-6 text-center transition-colors"
          >
            <TrendingUp className="w-8 h-8 mx-auto mb-3" />
            <h3 className="font-semibold">Analytics</h3>
            <p className="text-sm text-gray-600 mt-1">View platform metrics</p>
          </button>
        </div>
      </main>
    </div>
  );
}