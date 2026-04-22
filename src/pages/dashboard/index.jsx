import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import QuickActions from './components/QuickActions';
import AnalyticsWidgets from './components/AnalyticsWidgets';
import RecentConnections from './components/RecentConnections';
import UpcomingEventsWidget from './components/UpcomingEventsWidget';
import RecentActivityFeed from './components/RecentActivityFeed';
import CollaborationRequests from './components/CollaborationRequests';
import ConnectionRequests from './components/ConnectionRequests';
import Recommendations from './components/Recommendations';
import { dashboardService } from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext';
import { Bell, BellOff, Loader2, AlertCircle } from 'lucide-react';

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // ✅ Remove ALL mock data - fetch from Supabase
  const [notifications, setNotifications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [connections, setConnections] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [collaborationRequests, setCollaborationRequests] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load dashboard data on mount - ONLY when user is authenticated
  useEffect(() => {
    // CRITICAL: Only load data if user is authenticated
    if (!user) {
      setLoading(false);
      return;
    }

    loadDashboardData();
    
    // Set up real-time updates for notifications
    const interval = setInterval(() => {
      if (user) {
        loadNotifications();
      }
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [user]); // Add user as dependency

  const loadDashboardData = async () => {
    // Double-check user exists before making any API calls
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Create AbortController for timeout management
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller?.abort(), 15000);

      try {
        // Load all dashboard data in parallel
        const [
          notificationsData,
          activitiesData,
          connectionsData,
          eventsData,
          collaborationData,
          analyticsData
        ] = await Promise.all([
          dashboardService?.getNotifications(user?.id, true)?.catch(err => { console.error('Error fetching notifications:', err); return []; }),
          dashboardService?.getRecentActivities(10)?.catch(err => { console.error('Error fetching activities:', err); return []; }),
          dashboardService?.getRecentConnections(5)?.catch(err => { console.error('Error fetching connections:', err); return []; }),
          dashboardService?.getUpcomingEvents(5)?.catch(err => { console.error('Error fetching upcoming events:', err); return []; }),
          dashboardService?.getCollaborationRequests()?.catch(err => { console.error('Error fetching collaboration requests:', err); return []; }),
          dashboardService?.getDashboardAnalytics()?.catch(err => { console.error('Error fetching analytics:', err); return {}; })
        ]);

        clearTimeout(timeoutId);

        setNotifications(notificationsData);
        setActivities(activitiesData);
        setConnections(connectionsData);
        setUpcomingEvents(eventsData);
        setCollaborationRequests(collaborationData);
        setAnalytics(analyticsData);
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setError(err?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadNotifications = async () => {
    try {
      const data = await dashboardService?.getNotifications(user?.id, true);
      setNotifications(data);
    } catch (err) {
      console.error('Error loading notifications:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await dashboardService?.markNotificationAsRead(notificationId);
      setNotifications(notifications?.filter(n => n?.id !== notificationId));
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await dashboardService?.markAllNotificationsAsRead();
      setNotifications([]);
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  return (
    <>
      <Helmet>
        <title>Dashboard | J4E Network</title>
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <main className="max-w-7xl mx-auto px-4 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {user?.user_metadata?.full_name || user?.email?.split('@')?.[0] || 'Member'}!
            </h1>
            <p className="text-gray-600">Here's what's happening with your network today</p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="ml-3 text-gray-600">Loading dashboard...</span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">Error</span>
              </div>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
          )}

          {/* Dashboard Content */}
          {!loading && !error && (
            <>
              {/* Quick Actions */}
              <div className="mb-8">
                <QuickActions />
              </div>

              {/* Notifications Bar */}
              {notifications?.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-blue-600" />
                      <div>
                        <h3 className="font-medium text-blue-900">
                          You have {notifications?.length} unread notification{notifications?.length !== 1 ? 's' : ''}
                        </h3>
                        <div className="mt-2 space-y-1">
                          {notifications?.slice(0, 3)?.map((notif) => (
                            <div key={notif?.id} className="text-sm text-blue-800">
                              <span className="font-medium">{notif?.title}:</span> {notif?.message}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={handleMarkAllAsRead}
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <BellOff className="w-4 h-4" />
                      Mark all as read
                    </button>
                  </div>
                </div>
              )}

              {/* Analytics Widgets */}
              <div className="mb-8">
                <AnalyticsWidgets analytics={analytics} />
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                  <RecentActivityFeed activities={activities} />
                  <ConnectionRequests />
                  <CollaborationRequests requests={collaborationRequests} onUpdate={loadDashboardData} />
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  <RecentConnections connections={connections} />
                  <UpcomingEventsWidget events={upcomingEvents} />
                  <Recommendations />
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
}

export default Dashboard;