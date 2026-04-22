import { supabase } from '../lib/supabase';

/**
 * Social Service for handling follows, likes, and social interactions
 */

class SocialService {
  /**
   * Follow a user
   * @param {string} userId - User ID to follow
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async followUser(userId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase?.from('user_follows')?.insert([{
          follower_id: user?.id,
          following_id: userId
        }]);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Follow user error:', error);
      return { success: false, error };
    }
  }

  /**
   * Unfollow a user
   * @param {string} userId - User ID to unfollow
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async unfollowUser(userId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase?.from('user_follows')?.delete()?.eq('follower_id', user?.id)?.eq('following_id', userId);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Unfollow user error:', error);
      return { success: false, error };
    }
  }

  /**
   * Check if current user follows another user
   * @param {string} userId - User ID to check
   * @returns {Promise<{isFollowing: boolean, error: Error|null}>}
   */
  async isFollowing(userId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) return { isFollowing: false, error: null };

      const { data, error } = await supabase?.from('user_follows')?.select('id')?.eq('follower_id', user?.id)?.eq('following_id', userId)?.single();

      if (error && error?.code !== 'PGRST116') throw error;

      return { isFollowing: !!data, error: null };
    } catch (error) {
      console.error('Check following error:', error);
      return { isFollowing: false, error };
    }
  }

  /**
   * Get user's followers
   * @param {string} userId - User ID
   * @returns {Promise<{data: Array, error: Error|null}>}
   */
  async getFollowers(userId) {
    try {
      const { data, error } = await supabase?.from('user_follows')?.select(`
          follower:profiles!user_follows_follower_id_fkey(
            id,
            full_name,
            avatar_url,
            designation,
            location
          )
        `)?.eq('following_id', userId);

      if (error) throw error;

      return { data: (data || [])?.map(item => item?.follower), error: null };
    } catch (error) {
      console.error('Get followers error:', error);
      return { data: [], error };
    }
  }

  /**
   * Get users that a user is following
   * @param {string} userId - User ID
   * @returns {Promise<{data: Array, error: Error|null}>}
   */
  async getFollowing(userId) {
    try {
      const { data, error } = await supabase?.from('user_follows')?.select(`
          following:profiles!user_follows_following_id_fkey(
            id,
            full_name,
            avatar_url,
            designation,
            location
          )
        `)?.eq('follower_id', userId);

      if (error) throw error;

      return { data: (data || [])?.map(item => item?.following), error: null };
    } catch (error) {
      console.error('Get following error:', error);
      return { data: [], error };
    }
  }

  /**
   * Get follower and following counts
   * @param {string} userId - User ID
   * @returns {Promise<{followers: number, following: number, error: Error|null}>}
   */
  async getFollowCounts(userId) {
    try {
      const [followersResult, followingResult] = await Promise.all([
        supabase?.from('user_follows')?.select('id', { count: 'exact', head: true })?.eq('following_id', userId),
        supabase?.from('user_follows')?.select('id', { count: 'exact', head: true })?.eq('follower_id', userId)
      ]);

      if (followersResult?.error) throw followersResult?.error;
      if (followingResult?.error) throw followingResult?.error;

      return {
        followers: followersResult?.count || 0,
        following: followingResult?.count || 0,
        error: null
      };
    } catch (error) {
      console.error('Get follow counts error:', error);
      return { followers: 0, following: 0, error };
    }
  }

  /**
   * Like a blog post
   * @param {string} blogId - Blog ID
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async likeBlog(blogId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase?.from('blog_likes')?.insert([{
          blog_id: blogId,
          user_id: user?.id
        }]);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Like blog error:', error);
      return { success: false, error };
    }
  }

  /**
   * Unlike a blog post
   * @param {string} blogId - Blog ID
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async unlikeBlog(blogId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase?.from('blog_likes')?.delete()?.eq('blog_id', blogId)?.eq('user_id', user?.id);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Unlike blog error:', error);
      return { success: false, error };
    }
  }

  /**
   * Check if current user liked a blog
   * @param {string} blogId - Blog ID
   * @returns {Promise<{isLiked: boolean, error: Error|null}>}
   */
  async hasLikedBlog(blogId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) return { isLiked: false, error: null };

      const { data, error } = await supabase?.from('blog_likes')?.select('id')?.eq('blog_id', blogId)?.eq('user_id', user?.id)?.single();

      if (error && error?.code !== 'PGRST116') throw error;

      return { isLiked: !!data, error: null };
    } catch (error) {
      console.error('Check blog like error:', error);
      return { isLiked: false, error };
    }
  }

  /**
   * Subscribe to newsletter
   * @param {Object} subscriptionData - Subscription data
   * @param {string} subscriptionData.email - Email address
   * @param {string} [subscriptionData.fullName] - Full name
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async subscribeNewsletter({ email, fullName }) {
    try {
      const { error } = await supabase?.from('newsletter_subscribers')?.insert([{
          email,
          full_name: fullName
        }]);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Subscribe newsletter error:', error);
      return { success: false, error };
    }
  }

  /**
   * Unsubscribe from newsletter
   * @param {string} email - Email address
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async unsubscribeNewsletter(email) {
    try {
      const { error } = await supabase?.from('newsletter_subscribers')?.update({
          is_active: false,
          unsubscribed_at: new Date()?.toISOString()
        })?.eq('email', email);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Unsubscribe newsletter error:', error);
      return { success: false, error };
    }
  }

  /**
   * Report/flag content
   * @param {Object} flagData - Flag data
   * @param {string} flagData.contentType - Type of content (blog, event, comment, profile, business)
   * @param {string} flagData.contentId - Content ID
   * @param {string} flagData.reason - Reason for flagging
   * @param {string} [flagData.description] - Additional description
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async reportContent({ contentType, contentId, reason, description }) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase?.from('content_flags')?.insert([{
          content_type: contentType,
          content_id: contentId,
          reporter_id: user?.id,
          reason,
          description
        }]);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Report content error:', error);
      return { success: false, error };
    }
  }
}

export default new SocialService();
function socialService(...args) {
  // eslint-disable-next-line no-console
  console.warn('Placeholder: socialService is not implemented yet.', args);
  return null;
}

export { socialService };