import React, { useState, useEffect } from 'react';
import AppIcon from '../../../components/AppIcon';
import { analyticsService } from '../../../services/analyticsService';
import { useAuth } from '../../../context/AuthContext';

const AnalyticsWidgets = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await analyticsService?.getUserAnalytics(user?.id);
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const widgets = analytics ? [
    {
      id: 1,
      icon: 'Eye',
      label: 'Profile Views',
      value: analytics?.profileViews,
      change: '+12%',
      trend: 'up',
      color: 'text-primary'
    },
    {
      id: 2,
      icon: 'Users',
      label: 'Connections',
      value: analytics?.connections,
      change: '+8%',
      trend: 'up',
      color: 'text-success'
    },
    {
      id: 3,
      icon: 'Calendar',
      label: 'Events Attended',
      value: analytics?.eventsAttended,
      change: '+15%',
      trend: 'up',
      color: 'text-warning'
    },
    {
      id: 4,
      icon: 'FileText',
      label: 'Blogs Published',
      value: analytics?.blogsPublished,
      change: '+5%',
      trend: 'up',
      color: 'text-accent'
    }
  ] : [];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4]?.map((i) => (
          <div key={i} className="bg-card rounded-lg border border-border p-4 animate-pulse">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-muted rounded-full"></div>
              <div className="h-4 bg-muted rounded w-24"></div>
            </div>
            <div className="h-8 bg-muted rounded w-16 mb-2"></div>
            <div className="h-3 bg-muted rounded w-20"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {widgets?.map((widget) => (
        <div
          key={widget?.id}
          className="bg-card rounded-lg border border-border p-4 hover:shadow-card transition-smooth"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center ${widget?.color}`}>
              <AppIcon name={widget?.icon} size={20} />
            </div>
            <span className="text-sm text-muted-foreground">{widget?.label}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-foreground">{widget?.value}</span>
            <span className={`text-sm ${widget?.trend === 'up' ? 'text-success' : 'text-destructive'}`}>
              {widget?.change}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AnalyticsWidgets;