import { supabase } from '../lib/supabase';

/**
 * Dashboard Service - Handles dashboard data operations
 * Converts between snake_case (database) and camelCase (React)
 */

export const dashboardService = {
  /**
   * Get all notifications for current user
   * @param {string} userId - User ID from authenticated context
   * @param {boolean} unreadOnly - Fetch only unread notifications
   * @returns {Promise<Array>} Array of notification objects
   */
  async getNotifications(userId, unreadOnly = false) {
    try {
      if (!userId) throw new Error('User ID is required');

      let query = supabase?.from('notifications')?.select('*')?.eq('user_id', userId)?.order('created_at', { ascending: false })?.limit(50);

      if (unreadOnly) {
        query = query?.eq('is_read', false);
      }

      const { data, error } = await query;
      
      if (error) throw error;

      return data?.map(notif => ({
        id: notif?.id,
        type: notif?.type,
        title: notif?.title,
        message: notif?.message,
        relatedId: notif?.related_id,
        isRead: notif?.is_read,
        createdAt: notif?.created_at
      }));
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },

  /**
   * Mark notification as read
   * @param {string} notificationId - Notification ID
   * @returns {Promise<void>}
   */
  async markNotificationAsRead(notificationId) {
    try {
      const { error } = await supabase?.from('notifications')?.update({ is_read: true })?.eq('id', notificationId);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },

  /**
   * Mark all notifications as read
   * @returns {Promise<void>}
   */
  async markAllNotificationsAsRead() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase?.from('notifications')?.update({ is_read: true })?.eq('user_id', user?.id)?.eq('is_read', false);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  },

  /**
   * Get recent activities for current user
   * @param {number} limit - Number of activities to fetch
   * @returns {Promise<Array>} Array of activity objects
   */
  async getRecentActivities(limit = 20) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('activities')?.select('*')?.eq('user_id', user?.id)?.order('created_at', { ascending: false })?.limit(limit);
      
      if (error) throw error;

      return data?.map(activity => ({
        id: activity?.id,
        type: activity?.type,
        title: activity?.title,
        description: activity?.description,
        relatedId: activity?.related_id,
        metadata: activity?.metadata,
        createdAt: activity?.created_at
      }));
    } catch (error) {
      console.error('Error fetching activities:', error);
      throw error;
    }
  },

  /**
   * Get recent connections (accepted)
   * @param {number} limit - Number of connections to fetch
   * @returns {Promise<Array>} Array of connection objects
   */
  async getRecentConnections(limit = 5) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('connections')?.select(`
          *,
          requester:requester_id (
            id,
            full_name,
            avatar_url,
            designation
          ),
          receiver:receiver_id (
            id,
            full_name,
            avatar_url,
            designation
          )
        `)?.or(`requester_id.eq.${user?.id},receiver_id.eq.${user?.id}`)?.eq('status', 'accepted')?.order('updated_at', { ascending: false })?.limit(limit);
      
      if (error) throw error;

      return data?.map(conn => {
        const isRequester = conn?.requester_id === user?.id;
        const otherUser = isRequester ? conn?.receiver : conn?.requester;

        return {
          id: conn?.id,
          connectedAt: conn?.updated_at,
          user: {
            id: otherUser?.id,
            fullName: otherUser?.full_name,
            avatarUrl: otherUser?.avatar_url,
            designation: otherUser?.designation
          }
        };
      });
    } catch (error) {
      console.error('Error fetching recent connections:', error);
      throw error;
    }
  },

  /**
   * Get pending connection requests (received)
   * @returns {Promise<Array>} Array of pending connection requests
   */
  async getPendingConnectionRequests() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) {
        console.warn('User not authenticated for pending connection requests');
        return []; // Return empty array instead of throwing
      }

      const { data, error } = await supabase?.from('connections')?.select(`
          *,
          requester:requester_id (
            id,
            full_name,
            avatar_url,
            designation,
            company
          )
        `)?.eq('receiver_id', user?.id)?.eq('status', 'pending')?.order('created_at', { ascending: false });
      
      if (error) throw error;

      return data?.map(conn => ({
        id: conn?.id,
        message: conn?.message,
        createdAt: conn?.created_at,
        requester: {
          id: conn?.requester?.id,
          fullName: conn?.requester?.full_name,
          avatarUrl: conn?.requester?.avatar_url,
          designation: conn?.requester?.designation,
          company: conn?.requester?.company
        }
      }));
    } catch (error) {
      console.error('Error fetching pending connection requests:', error);
      throw error;
    }
  },

  /**
   * Fetch upcoming events for dashboard
   * @returns {Promise<Array>} Array of upcoming event objects
   */
  async getUpcomingEvents() {
    try {
      const now = new Date()?.toISOString();
      
      // Fetch events starting from now, ordered by start date
      const { data, error } = await supabase
        ?.from('events')
        ?.select(`
          id,
          title,
          description,
          start_date,
          end_date,
          location,
          event_type,
          banner_image_url,
          host_id,
          profiles:host_id (
            full_name,
            avatar_url
          )
        `)
        ?.gte('start_date', now)
        ?.eq('is_published', true)
        ?.order('start_date', { ascending: true })
        ?.limit(5);

      if (error) throw error;

      // Convert to camelCase
      return data?.map(event => ({
        id: event?.id,
        title: event?.title,
        description: event?.description,
        startDate: event?.start_date,
        endDate: event?.end_date,
        location: event?.location,
        eventType: event?.event_type,
        bannerImageUrl: event?.banner_image_url,
        host: {
          id: event?.host_id,
          fullName: event?.profiles?.full_name,
          avatarUrl: event?.profiles?.avatar_url
        }
      })) || [];
    } catch (error) {
      // Handle AbortError gracefully (occurs during auth session refresh)
      if (error?.name === 'AbortError') {
        console.warn('Upcoming events fetch aborted (likely auth refresh)');
        return [];
      }
      
      console.error('Error fetching upcoming events:', error);
      return []; // Return empty array instead of throwing
    }
  },

  /**
   * Get platform-wide statistics for home page
   * @returns {Promise<Object>} Platform statistics
   */
  async getPlatformStats() {
    try {
      // Get total active users (profiles)
      const { count: totalUsers, error: usersError } = await supabase
        ?.from('profiles')
        ?.select('*', { count: 'exact', head: true })
        ?.eq('is_active', true);

      if (usersError) throw usersError;

      // Get active events (published and upcoming)
      const now = new Date()?.toISOString();
      const { count: activeEvents, error: eventsError } = await supabase
        ?.from('events')
        ?.select('*', { count: 'exact', head: true })
        ?.eq('is_published', true)
        ?.gte('start_date', now);

      if (eventsError) throw eventsError;

      // Get published blogs
      const { count: publishedBlogs, error: blogsError } = await supabase
        ?.from('blogs')
        ?.select('*', { count: 'exact', head: true })
        ?.eq('is_published', true);

      if (blogsError) throw blogsError;

      // Get active business profiles
      const { count: businessProfiles, error: businessError } = await supabase
        ?.from('businesses')
        ?.select('*', { count: 'exact', head: true })
        ?.eq('status', 'active');

      if (businessError) throw businessError;

      return {
        totalUsers: totalUsers || 0,
        activeEvents: activeEvents || 0,
        publishedBlogs: publishedBlogs || 0,
        businessProfiles: businessProfiles || 0
      };
    } catch (error) {
      console.error('Error fetching platform stats:', error);
      throw error;
    }
  },

  /**
   * Get dashboard analytics for current user
   * @returns {Promise<Object>} User analytics data
   */
  async getDashboardAnalytics() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) {
        console.warn('User not authenticated for dashboard analytics');
        return {}; // Return empty object instead of throwing
      }

      // Get profile views count
      const { count: profileViews, error: viewsError } = await supabase
        ?.from('profile_views')
        ?.select('*', { count: 'exact', head: true })
        ?.eq('profile_id', user?.id);

      if (viewsError) throw viewsError;

      // Get connections count
      const { count: connections, error: connectionsError } = await supabase
        ?.from('connections')
        ?.select('*', { count: 'exact', head: true })
        ?.or(`requester_id.eq.${user?.id},receiver_id.eq.${user?.id}`)
        ?.eq('status', 'accepted');

      if (connectionsError) throw connectionsError;

      // Get events attended count
      const { count: eventsAttended, error: eventsError } = await supabase
        ?.from('event_rsvps')
        ?.select('*', { count: 'exact', head: true })
        ?.eq('user_id', user?.id)
        ?.in('status', ['registered', 'attended']);

      if (eventsError) throw eventsError;

      // Get blogs published count
      const { count: blogsPublished, error: blogsError } = await supabase
        ?.from('blogs')
        ?.select('*', { count: 'exact', head: true })
        ?.eq('author_id', user?.id)
        ?.eq('is_published', true);

      if (blogsError) throw blogsError;

      return {
        profileViews: profileViews || 0,
        connections: connections || 0,
        eventsAttended: eventsAttended || 0,
        blogsPublished: blogsPublished || 0
      };
    } catch (error) {
      console.error('Error fetching dashboard analytics:', error);
      throw error;
    }
  },

  /**
   * Get collaboration requests for current user
   * @param {Object} user - Current authenticated user object
   * @returns {Promise<Array>} Array of collaboration request objects
   */
  async getCollaborationRequests(user) {
    try {
      if (!user?.id) {
        console.warn('User not authenticated for collaboration requests');
        return []; // Return empty array instead of throwing
      }

      // Get user's businesses
      const { data: businesses, error: businessError } = await supabase
        ?.from('businesses')
        ?.select('id')
        ?.eq('owner_id', user?.id);

      if (businessError) {
        console.error('Error fetching businesses:', businessError);
        return [];
      }

      if (!businesses || businesses?.length === 0) {
        return [];
      }

      const businessIds = businesses?.map(b => b?.id);

      // Get pending collaboration requests for user's businesses
      const { data, error } = await supabase
        ?.from('collaboration_requests')
        ?.select(`
          *,
          requester:requester_id (
            id,
            full_name,
            avatar_url,
            designation,
            company
          ),
          business:business_id (
            id,
            name
          )
        `)
        ?.in('business_id', businessIds)
        ?.eq('status', 'pending')
        ?.order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching collaboration requests:', error);
        return [];
      }

      return data?.map(req => ({
        id: req?.id,
        proposal: req?.proposal,
        status: req?.status,
        createdAt: req?.created_at,
        requester: {
          id: req?.requester?.id,
          fullName: req?.requester?.full_name,
          avatarUrl: req?.requester?.avatar_url,
          designation: req?.requester?.designation,
          company: req?.requester?.company
        },
        business: {
          id: req?.business?.id,
          name: req?.business?.name
        }
      })) || [];
    } catch (error) {
      // Handle AbortError specifically - this happens during auth session refresh
      if (error?.name === 'AbortError' || error?.message?.includes('AbortError')) {
        console.warn('Request aborted during auth refresh, returning empty array');
        return [];
      }
      console.error('Error fetching collaboration requests:', error);
      return []; // Return empty array instead of throwing
    }
  }
};

// Export named function for backward compatibility
export const getPlatformStats = dashboardService?.getPlatformStats?.bind(dashboardService);