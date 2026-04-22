import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { realtimeService } from '../../../services/realtimeService';
import { analyticsService } from '../../../services/analyticsService';
import { Activity, MessageCircle, Users, Calendar, TrendingUp } from 'lucide-react';



export default function RecentActivityFeed() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleNewActivity = (newActivity) => {
    setActivities(prev => [newActivity, ...prev]?.slice(0, 20));
  };

  useEffect(() => {
    if (user?.id) {
      loadActivities();
      
      // Subscribe to real-time activity updates
      const activitySub = realtimeService?.subscribeToActivities(
        user?.id,
        handleNewActivity
      );

      return () => {
        realtimeService?.unsubscribe(`activities:${user?.id}`);
      };
    }
  }, [user?.id]);

  const loadActivities = async () => {
    try {
      setLoading(true);
      const data = await analyticsService?.getRecentActivities(user?.id, 20);
      setActivities(data);
    } catch (error) {
      console.error('Error loading activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    const icons = {
      message: MessageCircle,
      connection: Users,
      event: Calendar,
      profile_view: TrendingUp,
      default: Activity
    };
    const IconComponent = icons?.[type] || icons?.default;
    return <IconComponent className="w-5 h-5" />;
  };

  const getActivityColor = (type) => {
    const colors = {
      message: 'text-blue-600 bg-blue-100',
      connection: 'text-green-600 bg-green-100',
      event: 'text-purple-600 bg-purple-100',
      profile_view: 'text-orange-600 bg-orange-100',
      default: 'text-gray-600 bg-gray-100'
    };
    return colors?.[type] || colors?.default;
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)]?.map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Recent Activity
          </h2>
          <span className="text-sm text-gray-500">Live Updates</span>
        </div>
      </div>
      <div className="divide-y divide-gray-200">
        {activities?.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Activity className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No recent activity</p>
          </div>
        ) : (
          activities?.map((activity) => (
            <div key={activity?.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full ${getActivityColor(activity?.activity_type)}`}>
                  {getActivityIcon(activity?.activity_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">
                    {activity?.description || activity?.activity_type}
                  </p>
                  {activity?.metadata && (
                    <p className="text-sm text-gray-500 mt-1">
                      {activity?.metadata?.details || activity?.metadata?.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {formatTimestamp(activity?.created_at)}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}