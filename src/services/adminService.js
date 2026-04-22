import { supabase } from '../lib/supabase';

/**
 * Admin Service - Handles all admin-related operations
 * Converts between snake_case (database) and camelCase (React)
 */

const adminService = {
  /**
   * Get dashboard statistics for admin overview
   * @returns {Promise<Object>} Dashboard stats with counts
   */
  async getDashboardStats() {
    try {
      const [usersResult, eventsResult, blogsResult, businessesResult, recentUsersResult] = await Promise.all([
        supabase?.from('profiles')?.select('id', { count: 'exact', head: true }),
        supabase?.from('events')?.select('id', { count: 'exact', head: true })?.eq('is_published', true),
        supabase?.from('blogs')?.select('id', { count: 'exact', head: true })?.eq('is_published', true),
        supabase?.from('businesses')?.select('id', { count: 'exact', head: true }),
        supabase?.from('profiles')?.select('id', { count: 'exact', head: true })?.gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)?.toISOString())
      ]);

      return {
        totalUsers: usersResult?.count || 0,
        activeEvents: eventsResult?.count || 0,
        publishedBlogs: blogsResult?.count || 0,
        businessProfiles: businessesResult?.count || 0,
        recentRegistrations: recentUsersResult?.count || 0
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  },

  /**
   * Get recent platform activities
   * @param {number} limit - Number of activities to fetch
   * @returns {Promise<Array>} Array of recent activities
   */
  async getRecentActivities(limit = 10) {
    try {
      const { data, error } = await supabase
        ?.from('activities')
        ?.select(`
          *,
          profiles!activities_user_id_fkey (
            full_name,
            email
          )
        `)
        ?.order('created_at', { ascending: false })
        ?.limit(limit);

      if (error) throw error;

      return data?.map(activity => ({
        id: activity?.id,
        type: activity?.type,
        title: activity?.title,
        description: activity?.description,
        userName: activity?.profiles?.full_name || activity?.profiles?.email || 'Unknown User',
        createdAt: activity?.created_at,
        metadata: activity?.metadata
      })) || [];
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      throw error;
    }
  },

  /**
   * Get all pending content for moderation
   * @returns {Promise<Object>} Pending blogs, events, and businesses
   */
  async getPendingContent() {
    try {
      const [blogsResult, eventsResult, businessesResult] = await Promise.all([
        supabase?.from('blogs')?.select(`
          id,
          title,
          profiles!blogs_author_id_fkey (
            full_name,
            email
          )
        `)?.eq('is_published', false),
        supabase?.from('events')?.select(`
          id,
          title,
          profiles!events_host_id_fkey (
            full_name,
            email
          )
        `)?.eq('is_published', false),
        supabase?.from('businesses')?.select(`
          id,
          name,
          profiles!businesses_owner_id_fkey (
            full_name,
            email
          )
        `)?.eq('status', 'pending')
      ]);

      return {
        blogs: blogsResult?.data?.map(blog => ({
          id: blog?.id,
          title: blog?.title,
          authorName: blog?.profiles?.full_name || blog?.profiles?.email || 'Unknown'
        })) || [],
        events: eventsResult?.data?.map(event => ({
          id: event?.id,
          title: event?.title,
          hostName: event?.profiles?.full_name || event?.profiles?.email || 'Unknown'
        })) || [],
        businesses: businessesResult?.data?.map(business => ({
          id: business?.id,
          name: business?.name,
          ownerName: business?.profiles?.full_name || business?.profiles?.email || 'Unknown'
        })) || []
      };
    } catch (error) {
      console.error('Error fetching pending content:', error);
      throw error;
    }
  },

  /**
   * Moderate a blog post (approve/reject)
   * @param {string} blogId - Blog ID
   * @param {boolean} approve - Whether to approve or reject
   */
  async moderateBlog(blogId, approve) {
    try {
      const { error } = await supabase
        ?.from('blogs')
        ?.update({
          is_published: approve,
          published_at: approve ? new Date()?.toISOString() : null
        })
        ?.eq('id', blogId);

      if (error) throw error;
    } catch (error) {
      console.error('Error moderating blog:', error);
      throw error;
    }
  },

  /**
   * Moderate an event (approve/reject)
   * @param {string} eventId - Event ID
   * @param {boolean} approve - Whether to approve or reject
   */
  async moderateEvent(eventId, approve) {
    try {
      const { error } = await supabase
        ?.from('events')
        ?.update({ is_published: approve })
        ?.eq('id', eventId);

      if (error) throw error;
    } catch (error) {
      console.error('Error moderating event:', error);
      throw error;
    }
  },

  /**
   * Moderate a business profile (approve/reject)
   * @param {string} businessId - Business ID
   * @param {boolean} approve - Whether to approve or reject
   */
  async moderateBusiness(businessId, approve) {
    try {
      const { error } = await supabase
        ?.from('businesses')
        ?.update({
          status: approve ? 'active' : 'suspended',
          is_verified: approve,
          verification_date: approve ? new Date()?.toISOString() : null
        })
        ?.eq('id', businessId);

      if (error) throw error;
    } catch (error) {
      console.error('Error moderating business:', error);
      throw error;
    }
  },

  /**
   * Get all users with filtering and pagination
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Users data with pagination info
   */
  async getUsers({ page = 1, limit = 20, search = '', role = null, sortBy = 'created_at', sortOrder = 'desc' }) {
    try {
      let query = supabase?.from('profiles')?.select('*', { count: 'exact' });

      // Apply search filter
      if (search) {
        query = query?.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
      }

      // Apply role filter
      if (role) {
        query = query?.eq('role', role);
      }

      // Apply sorting
      query = query?.order(sortBy, { ascending: sortOrder === 'asc' });

      // Apply pagination
      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query?.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      return {
        users: data?.map(user => ({
          id: user?.id,
          fullName: user?.full_name,
          email: user?.email,
          role: user?.role,
          isActive: user?.is_active,
          emailVerified: user?.email_verified,
          avatarUrl: user?.avatar_url,
          company: user?.company,
          designation: user?.designation,
          location: user?.location,
          createdAt: user?.created_at,
          lastLogin: user?.last_login
        })) || [],
        totalCount: count || 0,
        currentPage: page,
        totalPages: Math.ceil((count || 0) / limit)
      };
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  /**
   * Update user role
   * @param {string} userId - User ID
   * @param {string} newRole - New role (admin/business/member)
   */
  async updateUserRole(userId, newRole) {
    try {
      const { error } = await supabase
        ?.from('profiles')
        ?.update({ role: newRole })
        ?.eq('id', userId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  },

  /**
   * Toggle user active status
   * @param {string} userId - User ID
   * @param {boolean} isActive - Active status
   */
  async toggleUserStatus(userId, isActive) {
    try {
      const { error } = await supabase
        ?.from('profiles')
        ?.update({ is_active: isActive })
        ?.eq('id', userId);

      if (error) throw error;
    } catch (error) {
      console.error('Error toggling user status:', error);
      throw error;
    }
  },

  /**
   * Delete user (soft delete by deactivating)
   * @param {string} userId - User ID
   */
  async deleteUser(userId) {
    try {
      const { error } = await supabase
        ?.from('profiles')
        ?.update({ is_active: false })
        ?.eq('id', userId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }
};

export default adminService;