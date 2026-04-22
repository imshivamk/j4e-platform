import { supabase } from '../lib/supabase';

export const analyticsService = {
  // Get platform statistics
  async getPlatformStats() {
    try {
      // Get member count
      const { count: memberCount } = await supabase?.from('members')?.select('*', { count: 'exact', head: true });

      // Get business count
      const { count: businessCount } = await supabase?.from('businesses')?.select('*', { count: 'exact', head: true })?.eq('status', 'active');

      // Get event count
      const { count: eventCount } = await supabase?.from('events')?.select('*', { count: 'exact', head: true })?.eq('is_published', true);

      // Get connection count
      const { count: connectionCount } = await supabase?.from('connections')?.select('*', { count: 'exact', head: true })?.eq('status', 'accepted');

      return {
        memberCount: memberCount || 0,
        businessCount: businessCount || 0,
        eventCount: eventCount || 0,
        connectionCount: connectionCount || 0
      };
    } catch (error) {
      console.error('Error fetching platform stats:', error);
      throw error;
    }
  },

  // Get user dashboard analytics
  async getUserAnalytics(userId) {
    try {
      // Get profile views
      const { count: profileViews } = await supabase?.from('profile_views')?.select('*', { count: 'exact', head: true })?.eq('profile_id', userId);

      // Get connection count
      const { count: connections } = await supabase?.from('connections')?.select('*', { count: 'exact', head: true })?.or(`requester_id.eq.${userId},receiver_id.eq.${userId}`)?.eq('status', 'accepted');

      // Get events attended
      const { count: eventsAttended } = await supabase?.from('event_rsvps')?.select('*', { count: 'exact', head: true })?.eq('user_id', userId)?.in('status', ['registered', 'attended']);

      // Get blogs published
      const { count: blogsPublished } = await supabase?.from('blogs')?.select('*', { count: 'exact', head: true })?.eq('author_id', userId)?.eq('is_published', true);

      return {
        profileViews: profileViews || 0,
        connections: connections || 0,
        eventsAttended: eventsAttended || 0,
        blogsPublished: blogsPublished || 0
      };
    } catch (error) {
      console.error('Error fetching user analytics:', error);
      throw error;
    }
  },

  // Track profile view
  async trackProfileView(profileId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      
      const { error } = await supabase?.from('profile_views')?.insert({
          profile_id: profileId,
          viewer_id: user?.id || null
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error tracking profile view:', error);
      // Don't throw - tracking failures shouldn't break the app
    }
  },

  // Get profile view history
  async getProfileViewHistory(profileId, limit = 10) {
    try {
      const { data, error } = await supabase?.from('profile_views')?.select(`
          *,
          viewer:viewer_id(id, full_name, avatar_url, designation)
        `)?.eq('profile_id', profileId)?.order('viewed_at', { ascending: false })?.limit(limit);

      if (error) throw error;

      return data?.map(view => ({
        id: view?.id,
        viewer: view?.viewer ? {
          id: view?.viewer?.id,
          fullName: view?.viewer?.full_name,
          avatarUrl: view?.viewer?.avatar_url,
          designation: view?.viewer?.designation
        } : null,
        viewedAt: view?.viewed_at
      })) || [];
    } catch (error) {
      console.error('Error fetching profile view history:', error);
      throw error;
    }
  },

  // Get trending content (most viewed profiles, popular blogs, etc.)
  async getTrendingProfiles(limit = 5) {
    try {
      const { data, error } = await supabase?.from('profile_views')?.select('profile_id, count')?.order('count', { ascending: false })?.limit(limit);

      if (error) throw error;

      if (!data?.length) return [];

      const profileIds = data?.map(v => v?.profile_id);
      const { data: profiles } = await supabase?.from('profiles')?.select('id, full_name, avatar_url, designation, location')?.in('id', profileIds);

      return profiles?.map(profile => ({
        id: profile?.id,
        fullName: profile?.full_name,
        avatarUrl: profile?.avatar_url,
        designation: profile?.designation,
        location: profile?.location
      })) || [];
    } catch (error) {
      console.error('Error fetching trending profiles:', error);
      return [];
    }
  },

  // Get recent activities for a user
  async getRecentActivities(userId, limit = 20) {
    try {
      const { data, error } = await supabase
        ?.from('activities')
        ?.select('*')
        ?.eq('user_id', userId)
        ?.order('created_at', { ascending: false })
        ?.limit(limit);

      if (error) throw error;

      return data?.map(activity => ({
        id: activity?.id,
        activity_type: activity?.type,
        title: activity?.title,
        description: activity?.description,
        metadata: activity?.metadata,
        related_id: activity?.related_id,
        created_at: activity?.created_at,
        user_id: activity?.user_id
      })) || [];
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      return [];
    }
  }
};