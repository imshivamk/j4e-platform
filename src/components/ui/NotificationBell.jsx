import React, { useState, useEffect, useRef } from 'react';
import { Bell, X, Check, UserPlus, Calendar, MessageSquare, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { realtimeService } from '../../services/realtimeService';
import { supabase } from '../../lib/supabase';

export default function NotificationBell() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState({});
  const dropdownRef = useRef(null);

  // Add this block - Define handler functions before useEffect
  const handleNewNotification = (newNotification) => {
    setNotifications(prev => [newNotification, ...prev]);
    setUnreadCount(prev => prev + 1);
    
    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
      new Notification(newNotification.title, {
        body: newNotification.message,
        icon: '/favicon.ico'
      });
    }
  };

  const handleNotificationUpdate = (updatedNotification) => {
    setNotifications(prev =>
      prev?.map(n => n?.id === updatedNotification?.id ? updatedNotification : n)
    );
    
    if (updatedNotification?.is_read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const handleConnectionUpdate = (payload) => {
    // Create notification for connection updates
    if (payload?.eventType === 'INSERT' || payload?.eventType === 'UPDATE') {
      loadNotifications(); // Refresh notifications
    }
  };

  const handleEventUpdate = (payload) => {
    // Create notification for event RSVP updates
    if (payload?.eventType === 'INSERT' || payload?.eventType === 'UPDATE') {
      loadNotifications(); // Refresh notifications
    }
  };

  const loadNotifications = async () => {
    // Guard clause: Don't fetch if no user
    if (!user?.id) {
      console.log('No authenticated user, skipping notification fetch');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase
        ?.from('notifications')
        ?.select('*')
        ?.eq('user_id', user?.id)
        ?.order('created_at', { ascending: false })
        ?.limit(20);

      if (error) {
        // Check if error is due to missing table or authentication
        if (error?.message?.includes('relation') || error?.message?.includes('does not exist')) {
          console.warn('Notifications table not available yet');
          setNotifications([]);
          setUnreadCount(0);
        } else {
          throw error;
        }
      } else {
        setNotifications(data || []);
        setUnreadCount(data?.filter(n => !n?.is_read)?.length || 0);
      }
    } catch (error) {
      console.error('Error loading notifications:', error?.message || error);
      setError('Failed to load notifications');
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only load notifications if user is authenticated and auth is not loading
    if (user?.id && !authLoading) {
      loadNotifications();
      
      // Subscribe to new notifications
      const notificationSub = realtimeService?.subscribeToNotifications(
        user?.id,
        handleNewNotification
      );

      // Subscribe to notification updates (mark as read)
      const updateSub = realtimeService?.subscribeToNotificationUpdates(
        user?.id,
        handleNotificationUpdate
      );

      // Subscribe to connection requests for real-time updates
      const connectionSub = realtimeService?.subscribeToConnectionRequests(
        user?.id,
        handleConnectionUpdate
      );

      // Subscribe to event RSVPs for real-time updates
      const eventSub = realtimeService?.subscribeToEventRSVPs(
        user?.id,
        handleEventUpdate
      );

      return () => {
        realtimeService?.unsubscribe(`notifications:${user?.id}`);
        realtimeService?.unsubscribe(`notification-updates:${user?.id}`);
        realtimeService?.unsubscribe(`connection-requests:${user?.id}`);
        realtimeService?.unsubscribe(`event-rsvps:${user?.id}`);
      };
    }
  }, [user?.id, authLoading]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef?.current && !dropdownRef?.current?.contains(event?.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAsRead = async (notificationId) => {
    if (!user?.id) return;
    
    try {
      const { error } = await supabase
        ?.from('notifications')
        ?.update({ is_read: true })
        ?.eq('id', notificationId);

      if (error) throw error;
    } catch (error) {
      console.error('Error marking notification as read:', error?.message || error);
    }
  };

  const markAllAsRead = async () => {
    if (!user?.id) return;
    
    try {
      const { error } = await supabase
        ?.from('notifications')
        ?.update({ is_read: true })
        ?.eq('user_id', user?.id)
        ?.eq('is_read', false);

      if (error) throw error;
      
      setUnreadCount(0);
      setNotifications(prev => prev?.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error('Error marking all as read:', error?.message || error);
    }
  };

  const handleAcceptConnection = async (notificationId, relatedId) => {
    if (!relatedId) return;
    
    setActionLoading(prev => ({ ...prev, [notificationId]: 'accept' }));
    
    try {
      const { error } = await supabase
        ?.from('connections')
        ?.update({ status: 'accepted' })
        ?.eq('id', relatedId);

      if (error) throw error;
      
      markAsRead(notificationId);
      loadNotifications(); // Refresh to update UI
    } catch (error) {
      console.error('Error accepting connection:', error?.message || error);
      alert('Failed to accept connection');
    } finally {
      setActionLoading(prev => ({ ...prev, [notificationId]: null }));
    }
  };

  const handleRejectConnection = async (notificationId, relatedId) => {
    if (!relatedId) return;
    
    setActionLoading(prev => ({ ...prev, [notificationId]: 'reject' }));
    
    try {
      const { error } = await supabase
        ?.from('connections')
        ?.update({ status: 'rejected' })
        ?.eq('id', relatedId);

      if (error) throw error;
      
      markAsRead(notificationId);
      loadNotifications(); // Refresh to update UI
    } catch (error) {
      console.error('Error rejecting connection:', error?.message || error);
      alert('Failed to reject connection');
    } finally {
      setActionLoading(prev => ({ ...prev, [notificationId]: null }));
    }
  };

  const handleViewEvent = (notificationId, relatedId) => {
    markAsRead(notificationId);
    setIsOpen(false);
    navigate(`/events/${relatedId}`);
  };

  const handleViewMessage = (notificationId) => {
    markAsRead(notificationId);
    setIsOpen(false);
    navigate('/messages');
  };

  const handleViewActivity = (notificationId, relatedId) => {
    markAsRead(notificationId);
    setIsOpen(false);
    navigate('/dashboard');
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'connection_request': case'connection_accepted':
        return <UserPlus className="w-5 h-5 text-blue-600" />;
      case 'event_invitation':
        return <Calendar className="w-5 h-5 text-green-600" />;
      case 'blog_comment': case'collaboration_request':
        return <MessageSquare className="w-5 h-5 text-purple-600" />;
      case 'system':
        return <Activity className="w-5 h-5 text-gray-600" />;
      default:
        return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  const renderActionButtons = (notification) => {
    const isLoading = actionLoading?.[notification?.id];
    
    switch (notification?.type) {
      case 'connection_request':
        return (
          <div className="flex gap-2 mt-2">
            <button
              onClick={(e) => {
                e?.stopPropagation();
                handleAcceptConnection(notification?.id, notification?.related_id);
              }}
              disabled={!!isLoading}
              className="flex-1 px-3 py-1.5 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading === 'accept' ? 'Accepting...' : 'Accept'}
            </button>
            <button
              onClick={(e) => {
                e?.stopPropagation();
                handleRejectConnection(notification?.id, notification?.related_id);
              }}
              disabled={!!isLoading}
              className="flex-1 px-3 py-1.5 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading === 'reject' ? 'Rejecting...' : 'Reject'}
            </button>
          </div>
        );
      
      case 'event_invitation':
        return (
          <div className="flex gap-2 mt-2">
            <button
              onClick={(e) => {
                e?.stopPropagation();
                handleViewEvent(notification?.id, notification?.related_id);
              }}
              className="flex-1 px-3 py-1.5 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
            >
              View Event
            </button>
          </div>
        );
      
      case 'blog_comment': case'collaboration_request':
        return (
          <div className="flex gap-2 mt-2">
            <button
              onClick={(e) => {
                e?.stopPropagation();
                handleViewMessage(notification?.id);
              }}
              className="flex-1 px-3 py-1.5 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 transition-colors"
            >
              View Message
            </button>
          </div>
        );
      
      default:
        return null;
    }
  };

  // Don't render if user is not authenticated or still loading
  if (!user || authLoading) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
        disabled={loading}
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-blue-600 hover:text-blue-700"
                  disabled={loading}
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="max-h-[32rem] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2">Loading notifications...</p>
              </div>
            ) : error ? (
              <div className="p-8 text-center text-red-500">
                <Bell className="w-12 h-12 mx-auto mb-2 text-red-300" />
                <p>{error}</p>
              </div>
            ) : notifications?.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications?.map((notification) => (
                <div
                  key={notification?.id}
                  className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                    !notification?.is_read ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification?.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${!notification?.is_read ? 'text-gray-900' : 'text-gray-600'}`}>
                        {notification?.title}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {notification?.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(notification?.created_at)?.toLocaleString()}
                      </p>
                      {renderActionButtons(notification)}
                    </div>
                    {!notification?.is_read && (
                      <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-2"></div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}