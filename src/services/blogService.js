import { supabase } from '../lib/supabase';

/**
 * Blog Service - Handles all blog operations
 * Converts between snake_case (database) and camelCase (React)
 */

export const blogService = {
  /**
   * Fetch all published blogs with author details
   * @param {Object} filters - Optional filters (category, featured, tags)
   * @returns {Promise<Array>} Array of blog objects in camelCase
   */
  async getAllBlogs(filters = {}) {
    try {
      let query = supabase?.from('blogs')?.select(`
          *,
          author:author_id(
            id,
            full_name,
            avatar_url,
            bio
          )
        `)?.eq('is_published', true)?.order('published_at', { ascending: false });

      // Apply filters
      if (filters?.category) {
        query = query?.eq('category', filters?.category);
      }
      if (filters?.tag) {
        query = query?.contains('tags', [filters?.tag]);
      }

      const { data, error } = await query;
      
      if (error) throw error;

      // Convert to camelCase and match BlogCard expectations
      return data?.map(blog => ({
        id: blog?.id,
        title: blog?.title,
        slug: blog?.slug,
        excerpt: blog?.excerpt,
        content: blog?.content,
        image: blog?.featured_image_url,
        imageAlt: blog?.title,
        category: blog?.category,
        categoryIcon: 'Tag',
        tags: blog?.tags || [],
        readingTime: blog?.reading_time,
        readTime: blog?.reading_time ? `${blog?.reading_time} min read` : '5 min read',
        viewsCount: blog?.views_count,
        views: blog?.views_count || 0,
        likesCount: blog?.likes_count,
        commentsCount: blog?.comments_count,
        comments: blog?.comments_count || 0,
        isPublished: blog?.is_published,
        publishedAt: blog?.published_at,
        publishDate: new Date(blog?.published_at)?.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }),
        createdAt: blog?.created_at,
        updatedAt: blog?.updated_at,
        authorId: blog?.author?.id,
        authorName: blog?.author?.full_name,
        authorAvatar: blog?.author?.avatar_url,
        authorAvatarAlt: `${blog?.author?.full_name} profile picture`,
        authorTitle: blog?.author?.designation || blog?.author?.company || 'Member',
        authorVerified: false,
        author: {
          id: blog?.author?.id,
          fullName: blog?.author?.full_name,
          avatarUrl: blog?.author?.avatar_url,
          designation: blog?.author?.designation,
          company: blog?.author?.company
        }
      }));
    } catch (error) {
      console.error('Error fetching blogs:', error);
      throw error;
    }
  },

  /**
   * Fetch a single blog by slug
   * @param {string} slug - Blog slug
   * @returns {Promise<Object>} Blog object in camelCase
   */
  async getBlogBySlug(slug) {
    try {
      const { data, error } = await supabase?.from('blogs')?.select(`
          *,
          author:author_id (
            id,
            full_name,
            avatar_url,
            bio,
            designation,
            company,
            linkedin_url,
            twitter_url
          )
        `)?.eq('slug', slug)?.eq('is_published', true)?.single();
      
      if (error) throw error;

      // Increment view count
      await this.incrementViewCount(data?.id);

      return {
        id: data?.id,
        title: data?.title,
        slug: data?.slug,
        excerpt: data?.excerpt,
        content: data?.content,
        category: data?.category,
        tags: data?.tags || [],
        featuredImageUrl: data?.featured_image_url,
        readingTime: data?.reading_time,
        viewsCount: data?.views_count + 1, // Update local count
        likesCount: data?.likes_count,
        commentsCount: data?.comments_count,
        publishedAt: data?.published_at,
        createdAt: data?.created_at,
        updatedAt: data?.updated_at,
        author: {
          id: data?.author?.id,
          fullName: data?.author?.full_name,
          avatarUrl: data?.author?.avatar_url,
          bio: data?.author?.bio,
          designation: data?.author?.designation,
          company: data?.author?.company,
          linkedinUrl: data?.author?.linkedin_url,
          twitterUrl: data?.author?.twitter_url
        }
      };
    } catch (error) {
      console.error('Error fetching blog:', error);
      throw error;
    }
  },

  /**
   * Search blogs by title or content
   * @param {string} searchTerm - Search term
   * @returns {Promise<Array>} Array of matching blogs
   */
  async searchBlogs(searchTerm) {
    try {
      const { data, error } = await supabase?.from('blogs')?.select(`
          *,
          author:author_id (
            id,
            full_name,
            avatar_url
          )
        `)?.or(`title.ilike.%${searchTerm}%,excerpt.ilike.%${searchTerm}%`)?.eq('is_published', true)?.order('published_at', { ascending: false });
      
      if (error) throw error;

      return data?.map(blog => ({
        id: blog?.id,
        title: blog?.title,
        slug: blog?.slug,
        excerpt: blog?.excerpt,
        category: blog?.category,
        featuredImageUrl: blog?.featured_image_url,
        readingTime: blog?.reading_time,
        viewsCount: blog?.views_count,
        likesCount: blog?.likes_count,
        publishedAt: blog?.published_at,
        author: {
          id: blog?.author?.id,
          fullName: blog?.author?.full_name,
          avatarUrl: blog?.author?.avatar_url
        }
      }));
    } catch (error) {
      console.error('Error searching blogs:', error);
      throw error;
    }
  },

  /**
   * Get blogs by category
   * @param {string} category - Category name
   * @returns {Promise<Array>} Array of blogs in the category
   */
  async getBlogsByCategory(category) {
    try {
      const { data, error } = await supabase?.from('blogs')?.select(`
          *,
          author:author_id (
            id,
            full_name,
            avatar_url
          )
        `)?.eq('category', category)?.eq('is_published', true)?.order('published_at', { ascending: false });
      
      if (error) throw error;

      return data?.map(blog => ({
        id: blog?.id,
        title: blog?.title,
        slug: blog?.slug,
        excerpt: blog?.excerpt,
        category: blog?.category,
        featuredImageUrl: blog?.featured_image_url,
        readingTime: blog?.reading_time,
        viewsCount: blog?.views_count,
        likesCount: blog?.likes_count,
        publishedAt: blog?.published_at,
        author: {
          id: blog?.author?.id,
          fullName: blog?.author?.full_name,
          avatarUrl: blog?.author?.avatar_url
        }
      }));
    } catch (error) {
      console.error('Error fetching blogs by category:', error);
      throw error;
    }
  },

  /**
   * Get category counts for filter display
   * @returns {Promise<Object>} Object with category counts
   */
  async getCategoryCounts() {
    try {
      const { data, error } = await supabase?.from('blogs')?.select('category')?.eq('is_published', true);
      
      if (error) throw error;

      // Count blogs per category
      const counts = {};
      data?.forEach(blog => {
        counts[blog.category] = (counts?.[blog?.category] || 0) + 1;
      });

      return counts;
    } catch (error) {
      console.error('Error fetching category counts:', error);
      throw error;
    }
  },

  /**
   * Increment view count for a blog
   * @param {string} blogId - Blog ID
   * @returns {Promise<void>}
   */
  async incrementViewCount(blogId) {
    try {
      const { error } = await supabase?.rpc('increment', {
        row_id: blogId,
        table_name: 'blogs',
        column_name: 'views_count'
      });
      
      if (error) {
        // Fallback if RPC doesn't exist
        const { data: blog } = await supabase?.from('blogs')?.select('views_count')?.eq('id', blogId)?.single();
        
        if (blog) {
          await supabase?.from('blogs')?.update({ views_count: blog?.views_count + 1 })?.eq('id', blogId);
        }
      }
    } catch (error) {
      console.error('Error incrementing view count:', error);
      // Don't throw - view count is not critical
    }
  },

  /**
   * Get popular tags from all published blogs
   * @param {number} limit - Maximum number of tags to return (default: 10)
   * @returns {Promise<Array>} Array of tag objects with name and count
   */
  async getPopularTags(limit = 10) {
    try {
      const { data, error } = await supabase?.from('blogs')?.select('tags')?.eq('is_published', true);
      
      if (error) throw error;

      // Flatten all tags and count occurrences
      const tagCounts = {};
      data?.forEach(blog => {
        blog?.tags?.forEach(tag => {
          tagCounts[tag] = (tagCounts?.[tag] || 0) + 1;
        });
      });

      // Convert to array and sort by count
      const sortedTags = Object?.entries(tagCounts)?.map(([name, count]) => ({ name, count }))?.sort((a, b) => b?.count - a?.count)?.slice(0, limit);

      return sortedTags;
    } catch (error) {
      console.error('Error fetching popular tags:', error);
      return [];
    }
  },

  /**
   * Get featured authors with their blog counts
   * @param {number} limit - Maximum number of authors to return (default: 5)
   * @returns {Promise<Array>} Array of author objects with blog counts
   */
  async getFeaturedAuthors(limit = 5) {
    try {
      // Get all published blogs with author info
      const { data, error } = await supabase?.from('blogs')?.select(`
          author_id,
          author:author_id (
            id,
            full_name,
            avatar_url,
            designation,
            company
          )
        `)?.eq('is_published', true);
      
      if (error) throw error;

      // Count blogs per author
      const authorCounts = {};
      data?.forEach(blog => {
        const authorId = blog?.author_id;
        if (!authorCounts?.[authorId]) {
          authorCounts[authorId] = {
            ...blog?.author,
            blogCount: 0
          };
        }
        authorCounts[authorId].blogCount += 1;
      });

      // Convert to array, sort by blog count, and format
      const featuredAuthors = Object?.values(authorCounts)?.sort((a, b) => b?.blogCount - a?.blogCount)?.slice(0, limit)?.map(author => ({
        id: author?.id,
        fullName: author?.full_name,
        avatarUrl: author?.avatar_url,
        designation: author?.designation,
        company: author?.company,
        blogCount: author?.blogCount
      }));

      return featuredAuthors;
    } catch (error) {
      console.error('Error fetching featured authors:', error);
      return [];
    }
  },

  /**
   * Get recent blogs
   * @param {number} limit - Number of blogs to fetch (default: 3)
   * @returns {Promise<Array>} Array of recent blog posts
   */
  async getRecentBlogs(limit = 3) {
    try {
      const { data, error } = await supabase?.from('blogs')?.select(`
          *,
          author:profiles!blogs_author_id_fkey(
            id,
            full_name,
            avatar_url,
            bio
          )
        `)?.eq('status', 'published')?.order('published_at', { ascending: false })?.limit(limit);

      if (error) throw error;

      return data?.map(blog => ({
        id: blog?.id,
        title: blog?.title,
        excerpt: blog?.excerpt,
        image: blog?.featured_image_url,
        imageAlt: blog?.title,
        category: blog?.category,
        categoryIcon: 'Tag',
        authorId: blog?.author?.id,
        authorName: blog?.author?.full_name,
        authorAvatar: blog?.author?.avatar_url,
        authorAvatarAlt: `${blog?.author?.full_name} profile picture`,
        publishDate: new Date(blog?.published_at)?.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }),
        readTime: blog?.reading_time ? `${blog?.reading_time} min read` : '5 min read',
        views: blog?.views_count || 0,
        likes: blog?.likes_count || 0,
        comments: blog?.comments_count || 0,
        tags: blog?.tags || []
      })) || [];
    } catch (error) {
      console.error('Error fetching recent blogs:', error);
      return [];
    }
  },

  /**
   * Get blog post by ID
   * @param {string} blogId - Blog post ID
   * @returns {Promise<Object>} Blog post data
   */
  async getBlogById(blogId) {
    try {
      const { data, error } = await supabase?.from('blogs')?.select(`
          *,
          author:profiles!blogs_author_id_fkey(
            id,
            full_name,
            avatar_url,
            bio
          )
        `)?.eq('id', blogId)?.eq('is_published', true)?.single();

      if (error) throw error;

      // Transform data to match component expectations
      return {
        id: data?.id,
        title: data?.title,
        excerpt: data?.excerpt,
        content: data?.content,
        image: data?.featured_image_url,
        imageAlt: data?.title,
        category: data?.category,
        categoryIcon: 'Tag',
        authorId: data?.author?.id,
        authorName: data?.author?.full_name,
        authorAvatar: data?.author?.avatar_url,
        authorAvatarAlt: `${data?.author?.full_name} profile picture`,
        publishDate: new Date(data?.published_at)?.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }),
        readTime: data?.reading_time ? `${data?.reading_time} min read` : '5 min read',
        views: data?.views_count || 0,
        likes: data?.likes_count || 0,
        comments: data?.comments_count || 0,
        tags: data?.tags || []
      };
    } catch (error) {
      console.error('Error fetching blog by ID:', error);
      throw error;
    }
  },

  /**
   * Get blog comments
   * @param {string} blogId - Blog post ID
   * @returns {Promise<Array>} Array of comments
   */
  async getBlogComments(blogId) {
    try {
      const { data, error } = await supabase?.from('blog_comments')?.select(`
          *,
          author:profiles!blog_comments_author_id_fkey(
            id,
            full_name,
            avatar_url
          )
        `)?.eq('blog_id', blogId)?.order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching blog comments:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching blog comments:', error);
      return [];
    }
  },

  /**
   * Add blog comment
   * @param {string} blogId - Blog post ID
   * @param {string} content - Comment content
   * @returns {Promise<Object>} Created comment data
   */
  async addBlogComment(blogId, content) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();

      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase?.from('blog_comments')?.insert({
          blog_id: blogId,
          author_id: user?.id,
          content: content
        })?.select()?.single();

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error adding blog comment:', error);
      throw error;
    }
  },

  /**
   * Toggle blog like
   * @param {string} blogId - Blog post ID
   * @returns {Promise<boolean>} Like status
   */
  async toggleBlogLike(blogId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      
      if (!user) throw new Error('User not authenticated');

      // Check if already liked
      const { data: existingLike } = await supabase?.from('blog_likes')?.select('id')?.eq('blog_id', blogId)?.eq('user_id', user?.id)?.single();

      if (existingLike) {
        // Unlike
        const { error } = await supabase?.from('blog_likes')?.delete()?.eq('id', existingLike?.id);
        
        if (error) throw error;
        return false;
      } else {
        // Like
        const { error } = await supabase?.from('blog_likes')?.insert({
            blog_id: blogId,
            user_id: user?.id
          });
        
        if (error) throw error;
        return true;
      }
    } catch (error) {
      console.error('Error toggling blog like:', error);
      throw error;
    }
  },

  /**
   * Toggle blog bookmark
   * @param {string} blogId - Blog post ID
   * @returns {Promise<boolean>} Bookmark status
   */
  async toggleBlogBookmark(blogId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      
      if (!user) throw new Error('User not authenticated');

      // Check if already bookmarked
      const { data: existingBookmark } = await supabase?.from('blog_bookmarks')?.select('id')?.eq('blog_id', blogId)?.eq('user_id', user?.id)?.single();

      if (existingBookmark) {
        // Remove bookmark
        const { error } = await supabase?.from('blog_bookmarks')?.delete()?.eq('id', existingBookmark?.id);
        
        if (error) throw error;
        return false;
      } else {
        // Add bookmark
        const { error } = await supabase?.from('blog_bookmarks')?.insert({
            blog_id: blogId,
            user_id: user?.id
          });
        
        if (error) throw error;
        return true;
      }
    } catch (error) {
      console.error('Error toggling blog bookmark:', error);
      throw error;
    }
  }
}; // Close blogService object here

/**
 * Get blog post by ID
 * @param {string} blogId - Blog post ID
 * @returns {Promise<Object>} Blog post data
 */
export const getBlogById = async (blogId) => {
  try {
    const { data, error } = await supabase?.from('blogs')?.select(`
        *,
        author:profiles!blogs_author_id_fkey(
          id,
          full_name,
          avatar_url,
          bio
        )
      `)?.eq('id', blogId)?.eq('is_published', true)?.single();

    if (error) throw error;

    // Transform data to match component expectations
    return {
      id: data?.id,
      title: data?.title,
      excerpt: data?.excerpt,
      content: data?.content,
      image: data?.featured_image_url,
      imageAlt: data?.title,
      category: data?.category,
      categoryIcon: 'Tag',
      authorId: data?.author?.id,
      authorName: data?.author?.full_name,
      authorAvatar: data?.author?.avatar_url,
      authorAvatarAlt: `${data?.author?.full_name} profile picture`,
      publishDate: new Date(data?.published_at)?.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }),
      readTime: data?.reading_time ? `${data?.reading_time} min read` : '5 min read',
      views: data?.views_count || 0,
      likes: data?.likes_count || 0,
      comments: data?.comments_count || 0,
      tags: data?.tags || []
    };
  } catch (error) {
    console.error('Error fetching blog by ID:', error);
    throw error;
  }
};

/**
 * Get recent blogs
 * @param {number} limit - Number of blogs to fetch
 * @returns {Promise<Array>} Array of recent blog posts
 */
export const getRecentBlogs = async (limit = 3) => {
  try {
    const { data, error } = await supabase?.from('blogs')?.select(`
        *,
        author:profiles!blogs_author_id_fkey(
          id,
          full_name,
          avatar_url,
          bio
        )
      `)?.eq('is_published', true)?.order('published_at', { ascending: false })?.limit(limit);

    if (error) throw error;

    return data?.map(blog => ({
      id: blog?.id,
      title: blog?.title,
      excerpt: blog?.excerpt,
      image: blog?.featured_image_url,
      imageAlt: blog?.title,
      category: blog?.category,
      categoryIcon: 'Tag',
      authorId: blog?.author?.id,
      authorName: blog?.author?.full_name,
      authorAvatar: blog?.author?.avatar_url,
      authorAvatarAlt: `${blog?.author?.full_name} profile picture`,
      publishDate: new Date(blog?.published_at)?.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }),
      readTime: blog?.reading_time ? `${blog?.reading_time} min read` : '5 min read',
      views: blog?.views_count || 0,
      likes: blog?.likes_count || 0,
      comments: blog?.comments_count || 0,
      tags: blog?.tags || []
    })) || [];
  } catch (error) {
    console.error('Error fetching recent blogs:', error);
    return [];
  }
};

/**
 * Get blog comments
 * @param {string} blogId - Blog post ID
 * @returns {Promise<Array>} Array of comments
 */
export const getBlogComments = async (blogId) => {
  try {
    const { data, error } = await supabase?.from('blog_comments')?.select(`
        *,
        author:profiles!blog_comments_author_id_fkey(
          id,
          full_name,
          avatar_url
        )
      `)?.eq('blog_id', blogId)?.order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching blog comments:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching blog comments:', error);
    return [];
  }
};

/**
 * Add blog comment
 * @param {string} blogId - Blog post ID
 * @param {string} content - Comment content
 * @returns {Promise<Object>} Created comment data
 */
export const addBlogComment = async (blogId, content) => {
  try {
    const { data: { user } } = await supabase?.auth?.getUser();

    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase?.from('blog_comments')?.insert({
        blog_id: blogId,
        author_id: user?.id,
        content: content
      })?.select()?.single();

    if (error) throw error;

    return data;
  } catch (error) {
    console.error('Error adding blog comment:', error);
    throw error;
  }
};

/**
 * Toggle blog like
 * @param {string} blogId - Blog post ID
 * @returns {Promise<boolean>} Like status
 */
export const toggleBlogLike = async (blogId) => {
  try {
    const { data: { user } } = await supabase?.auth?.getUser();
    
    if (!user) throw new Error('User not authenticated');

    // Check if already liked
    const { data: existingLike } = await supabase?.from('blog_likes')?.select('id')?.eq('blog_id', blogId)?.eq('user_id', user?.id)?.single();

    if (existingLike) {
      // Unlike
      const { error } = await supabase?.from('blog_likes')?.delete()?.eq('id', existingLike?.id);
      
      if (error) throw error;
      return false;
    } else {
      // Like
      const { error } = await supabase?.from('blog_likes')?.insert({
          blog_id: blogId,
          user_id: user?.id
        });
      
      if (error) throw error;
      return true;
    }
  } catch (error) {
    console.error('Error toggling blog like:', error);
    throw error;
  }
};

/**
 * Toggle blog bookmark
 * @param {string} blogId - Blog post ID
 * @returns {Promise<boolean>} Bookmark status
 */
export const toggleBlogBookmark = async (blogId) => {
  try {
    const { data: { user } } = await supabase?.auth?.getUser();
    
    if (!user) throw new Error('User not authenticated');

    // Check if already bookmarked
    const { data: existingBookmark } = await supabase?.from('blog_bookmarks')?.select('id')?.eq('blog_id', blogId)?.eq('user_id', user?.id)?.single();

    if (existingBookmark) {
      // Remove bookmark
      const { error } = await supabase?.from('blog_bookmarks')?.delete()?.eq('id', existingBookmark?.id);
      
      if (error) throw error;
      return false;
    } else {
      // Add bookmark
      const { error } = await supabase?.from('blog_bookmarks')?.insert({
          blog_id: blogId,
          user_id: user?.id
        });
      
      if (error) throw error;
      return true;
    }
  } catch (error) {
    console.error('Error toggling blog bookmark:', error);
    throw error;
  }
};