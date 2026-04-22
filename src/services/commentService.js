import { supabase } from '../lib/supabase';
import { storageService } from './storageService';

/**
 * Comment Service for handling blog and event comments
 */

class CommentService {
  /**
   * Create a blog comment
   * @param {Object} commentData - Comment data
   * @param {string} commentData.blogId - Blog ID
   * @param {string} commentData.content - Comment content
   * @param {string} [commentData.parentCommentId] - Parent comment ID for replies
   * @param {File} [commentData.attachment] - Optional photo attachment
   * @returns {Promise<{data: Object|null, error: Error|null}>}
   */
  async createBlogComment({ blogId, content, parentCommentId = null, attachment = null }) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      let attachmentUrl = null;
      
      // Upload attachment if provided
      if (attachment) {
        try {
          const uploadResult = await storageService?.uploadFile(
            'comment-attachments',
            attachment,
            `${user?.id}/${Date.now()}-${attachment?.name}`
          );
          attachmentUrl = uploadResult?.publicUrl;
        } catch (uploadError) {
          console.error('Error uploading attachment:', uploadError);
          // Continue without attachment rather than failing
        }
      }

      const { data, error } = await supabase?.from('blog_comments')?.insert([{
          blog_id: blogId,
          author_id: user?.id,
          content,
          parent_comment_id: parentCommentId,
          attachment_url: attachmentUrl
        }])?.select(`
          *,
          author:author_id(id, full_name, avatar_url)
        `)?.single();

      if (error) throw error;

      return { data, error: null };
    } catch (error) {
      console.error('Create blog comment error:', error);
      return { data: null, error };
    }
  }

  /**
   * Get blog comments with author details
   * @param {string} blogId - Blog ID
   * @returns {Promise<{data: Array, error: Error|null}>}
   */
  async getBlogComments(blogId) {
    try {
      const { data, error } = await supabase?.from('blog_comments')?.select(`
          *,
          author:author_id(id, full_name, avatar_url)
        `)?.eq('blog_id', blogId)?.is('parent_comment_id', null)?.order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch replies for each comment
      const commentsWithReplies = await Promise.all(
        (data || [])?.map(async (comment) => {
          const { data: replies } = await supabase?.from('blog_comments')?.select(`
              *,
              author:author_id(id, full_name, avatar_url)
            `)?.eq('parent_comment_id', comment?.id)?.order('created_at', { ascending: true });

          return { ...comment, replies: replies || [] };
        })
      );

      return { data: commentsWithReplies, error: null };
    } catch (error) {
      console.error('Get blog comments error:', error);
      return { data: [], error };
    }
  }

  /**
   * Update blog comment
   * @param {string} commentId - Comment ID
   * @param {string} content - Updated content
   * @returns {Promise<{data: Object|null, error: Error|null}>}
   */
  async updateBlogComment(commentId, content) {
    try {
      const { data, error } = await supabase?.from('blog_comments')?.update({ content, updated_at: new Date()?.toISOString() })?.eq('id', commentId)?.select()?.single();

      if (error) throw error;

      return { data, error: null };
    } catch (error) {
      console.error('Update blog comment error:', error);
      return { data: null, error };
    }
  }

  /**
   * Delete blog comment
   * @param {string} commentId - Comment ID
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async deleteBlogComment(commentId) {
    try {
      const { error } = await supabase?.from('blog_comments')?.delete()?.eq('id', commentId);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Delete blog comment error:', error);
      return { success: false, error };
    }
  }

  /**
   * Like a blog comment
   * @param {string} commentId - Comment ID
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async likeBlogComment(commentId) {
    try {
      const { data, error } = await supabase?.from('blog_comments')?.update({ likes_count: supabase?.raw('likes_count + 1') })?.eq('id', commentId)?.select()?.single();

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Like blog comment error:', error);
      return { success: false, error };
    }
  }

  /**
   * Create an event comment
   * @param {Object} commentData - Comment data
   * @param {string} commentData.eventId - Event ID
   * @param {string} commentData.content - Comment content
   * @param {string} [commentData.parentCommentId] - Parent comment ID for replies
   * @param {File} [commentData.attachment] - Optional photo attachment
   * @returns {Promise<{data: Object|null, error: Error|null}>}
   */
  async createEventComment({ eventId, content, parentCommentId = null, attachment = null }) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('User not authenticated');

      let attachmentUrl = null;
      
      // Upload attachment if provided
      if (attachment) {
        try {
          const uploadResult = await storageService?.uploadFile(
            'comment-attachments',
            attachment,
            `${user?.id}/${Date.now()}-${attachment?.name}`
          );
          attachmentUrl = uploadResult?.publicUrl;
        } catch (uploadError) {
          console.error('Error uploading attachment:', uploadError);
          // Continue without attachment rather than failing
        }
      }

      const { data, error } = await supabase?.from('event_comments')?.insert([{
          event_id: eventId,
          author_id: user?.id,
          content,
          parent_comment_id: parentCommentId,
          attachment_url: attachmentUrl
        }])?.select(`
          *,
          author:profiles!author_id(id, full_name, avatar_url)
        `)?.single();

      if (error) throw error;

      return { data, error: null };
    } catch (error) {
      console.error('Create event comment error:', error);
      return { data: null, error };
    }
  }

  /**
   * Get event comments with author details
   * @param {string} eventId - Event ID
   * @returns {Promise<{data: Array, error: Error|null}>}
   */
  async getEventComments(eventId) {
    try {
      const { data, error } = await supabase?.from('event_comments')?.select(`
          *,
          author:profiles!author_id(id, full_name, avatar_url)
        `)?.eq('event_id', eventId)?.is('parent_comment_id', null)?.order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch replies for each comment
      const commentsWithReplies = await Promise.all(
        (data || [])?.map(async (comment) => {
          const { data: replies } = await supabase?.from('event_comments')?.select(`
              *,
              author:profiles!author_id(id, full_name, avatar_url)
            `)?.eq('parent_comment_id', comment?.id)?.order('created_at', { ascending: true });

          return { ...comment, replies: replies || [] };
        })
      );

      return { data: commentsWithReplies, error: null };
    } catch (error) {
      console.error('Get event comments error:', error);
      return { data: [], error };
    }
  }

  /**
   * Update event comment
   * @param {string} commentId - Comment ID
   * @param {string} content - Updated content
   * @returns {Promise<{data: Object|null, error: Error|null}>}
   */
  async updateEventComment(commentId, content) {
    try {
      const { data, error } = await supabase?.from('event_comments')?.update({ content, updated_at: new Date()?.toISOString() })?.eq('id', commentId)?.select()?.single();

      if (error) throw error;

      return { data, error: null };
    } catch (error) {
      console.error('Update event comment error:', error);
      return { data: null, error };
    }
  }

  /**
   * Delete event comment
   * @param {string} commentId - Comment ID
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async deleteEventComment(commentId) {
    try {
      const { error } = await supabase?.from('event_comments')?.delete()?.eq('id', commentId);

      if (error) throw error;

      return { success: true, error: null };
    } catch (error) {
      console.error('Delete event comment error:', error);
      return { success: false, error };
    }
  }
}

const commentService = new CommentService();
export { commentService };
export default commentService;