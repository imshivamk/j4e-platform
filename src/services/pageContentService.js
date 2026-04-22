import { supabase } from '../lib/supabase';

/**
 * Service for managing dynamic page content
 */
export const pageContentService = {
  /**
   * Get page content by slug
   * @param {string} slug - Page slug (e.g., 'about-us', 'contact')
   * @returns {Promise<Object>} Page content
   */
  async getBySlug(slug) {
    const { data, error } = await supabase?.from('page_content')?.select('*')?.eq('page_slug', slug)?.eq('is_published', true)?.single();

    if (error) throw error;

    // Convert snake_case to camelCase
    return {
      id: data?.id,
      pageSlug: data?.page_slug,
      pageTitle: data?.page_title,
      content: data?.content,
      metaTitle: data?.meta_title,
      metaDescription: data?.meta_description,
      isPublished: data?.is_published,
      lastModifiedBy: data?.last_modified_by,
      createdAt: data?.created_at,
      updatedAt: data?.updated_at
    };
  },

  /**
   * Get all pages (admin only)
   * @returns {Promise<Array>} All pages
   */
  async getAll() {
    const { data, error } = await supabase?.from('page_content')?.select('*')?.order('page_slug', { ascending: true });

    if (error) throw error;

    // Convert snake_case to camelCase
    return data?.map(page => ({
      id: page?.id,
      pageSlug: page?.page_slug,
      pageTitle: page?.page_title,
      content: page?.content,
      metaTitle: page?.meta_title,
      metaDescription: page?.meta_description,
      isPublished: page?.is_published,
      lastModifiedBy: page?.last_modified_by,
      createdAt: page?.created_at,
      updatedAt: page?.updated_at
    }));
  },

  /**
   * Update page content (admin only)
   * @param {string} id - Page ID
   * @param {Object} updates - Page updates
   * @returns {Promise<Object>} Updated page
   */
  async update(id, updates) {
    const { data: { user } } = await supabase?.auth?.getUser();
    if (!user) throw new Error('Not authenticated');

    // Convert camelCase to snake_case
    const dbUpdates = {
      page_title: updates?.pageTitle,
      content: updates?.content,
      meta_title: updates?.metaTitle,
      meta_description: updates?.metaDescription,
      is_published: updates?.isPublished,
      last_modified_by: user?.id
    };

    // Remove undefined values
    Object.keys(dbUpdates)?.forEach(key => 
      dbUpdates?.[key] === undefined && delete dbUpdates?.[key]
    );

    const { data, error } = await supabase?.from('page_content')?.update(dbUpdates)?.eq('id', id)?.select()?.single();

    if (error) throw error;

    // Convert snake_case to camelCase
    return {
      id: data?.id,
      pageSlug: data?.page_slug,
      pageTitle: data?.page_title,
      content: data?.content,
      metaTitle: data?.meta_title,
      metaDescription: data?.meta_description,
      isPublished: data?.is_published,
      lastModifiedBy: data?.last_modified_by,
      createdAt: data?.created_at,
      updatedAt: data?.updated_at
    };
  },

  /**
   * Create new page (admin only)
   * @param {Object} pageData - Page data
   * @returns {Promise<Object>} Created page
   */
  async create(pageData) {
    const { data: { user } } = await supabase?.auth?.getUser();
    if (!user) throw new Error('Not authenticated');

    // Convert camelCase to snake_case
    const dbData = {
      page_slug: pageData?.pageSlug,
      page_title: pageData?.pageTitle,
      content: pageData?.content || {},
      meta_title: pageData?.metaTitle,
      meta_description: pageData?.metaDescription,
      is_published: pageData?.isPublished ?? true,
      last_modified_by: user?.id
    };

    const { data, error } = await supabase?.from('page_content')?.insert(dbData)?.select()?.single();

    if (error) throw error;

    // Convert snake_case to camelCase
    return {
      id: data?.id,
      pageSlug: data?.page_slug,
      pageTitle: data?.page_title,
      content: data?.content,
      metaTitle: data?.meta_title,
      metaDescription: data?.meta_description,
      isPublished: data?.is_published,
      lastModifiedBy: data?.last_modified_by,
      createdAt: data?.created_at,
      updatedAt: data?.updated_at
    };
  },

  /**
   * Delete page (admin only)
   * @param {string} id - Page ID
   * @returns {Promise<void>}
   */
  async delete(id) {
    const { error } = await supabase?.from('page_content')?.delete()?.eq('id', id);

    if (error) throw error;
  }
};

export default pageContentService;