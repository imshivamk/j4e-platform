import { supabase } from '../lib/supabase';

/**
 * Hero Banner Service - Handles hero carousel banner operations
 * Converts between snake_case (database) and camelCase (React)
 */

export const heroBannerService = {
  /**
   * Fetch all active hero banners for public display
   * @returns {Promise<Array>} Array of active banner objects in camelCase
   */
  async getActiveBanners() {
    try {
      console.log('Fetching active banners from Supabase...');
      
      // Check if supabase client is initialized
      if (!supabase) {
        throw new Error('Supabase client not initialized');
      }

      // Simplified query - just get active banners ordered by display_order
      // Date filtering can be done client-side if needed
      const { data, error } = await supabase
        ?.from('hero_banners')
        ?.select('*')
        ?.eq('status', 'active')
        ?.order('display_order', { ascending: true });
      
      if (error) {
        console.error('Supabase query error:', {
          message: error?.message,
          details: error?.details,
          hint: error?.hint,
          code: error?.code
        });
        throw error;
      }

      console.log('Successfully fetched banners:', data?.length || 0);

      // Filter by date on client side and convert to camelCase
      const now = new Date();
      const activeBanners = (data || [])?.filter(banner => {
        const startDate = banner?.start_date ? new Date(banner?.start_date) : null;
        const endDate = banner?.end_date ? new Date(banner?.end_date) : null;
        
        // Include if no start date or start date is in the past
        const startValid = !startDate || startDate <= now;
        // Include if no end date or end date is in the future
        const endValid = !endDate || endDate >= now;
        
        return startValid && endValid;
      });

      return activeBanners?.map(banner => ({
        id: banner?.id,
        title: banner?.title,
        description: banner?.description,
        imageUrl: banner?.image_url,
        imageAlt: banner?.image_alt,
        ctaText: banner?.cta_text,
        ctaAction: banner?.cta_action,
        displayOrder: banner?.display_order,
        status: banner?.status,
        startDate: banner?.start_date,
        endDate: banner?.end_date,
        createdAt: banner?.created_at
      })) || [];
    } catch (error) {
      console.error('Error fetching active banners:', {
        name: error?.name,
        message: error?.message,
        stack: error?.stack
      });
      // Return empty array instead of throwing to prevent page crash
      return [];
    }
  },

  /**
   * Fetch all hero banners (admin view)
   * @returns {Promise<Array>} Array of all banner objects in camelCase
   */
  async getAllBanners() {
    try {
      const { data, error } = await supabase
        ?.from('hero_banners')
        ?.select('*')
        ?.order('display_order', { ascending: true });
      
      if (error) throw error;

      return data?.map(banner => ({
        id: banner?.id,
        title: banner?.title,
        description: banner?.description,
        imageUrl: banner?.image_url,
        imageAlt: banner?.image_alt,
        ctaText: banner?.cta_text,
        ctaAction: banner?.cta_action,
        displayOrder: banner?.display_order,
        status: banner?.status,
        startDate: banner?.start_date,
        endDate: banner?.end_date,
        createdBy: banner?.created_by,
        createdAt: banner?.created_at,
        updatedAt: banner?.updated_at
      })) || [];
    } catch (error) {
      console.error('Error fetching all banners:', error);
      throw error;
    }
  },

  /**
   * Create a new hero banner
   * @param {Object} bannerData - Banner data in camelCase
   * @returns {Promise<Object>} Created banner object
   */
  async createBanner(bannerData) {
    try {
      const { data, error } = await supabase
        ?.from('hero_banners')
        ?.insert({
          title: bannerData?.title,
          description: bannerData?.description,
          image_url: bannerData?.imageUrl,
          image_alt: bannerData?.imageAlt,
          cta_text: bannerData?.ctaText,
          cta_action: bannerData?.ctaAction,
          display_order: bannerData?.displayOrder || 0,
          status: bannerData?.status || 'draft',
          start_date: bannerData?.startDate || null,
          end_date: bannerData?.endDate || null
        })
        ?.select()
        ?.single();

      if (error) throw error;

      return {
        id: data?.id,
        title: data?.title,
        description: data?.description,
        imageUrl: data?.image_url,
        imageAlt: data?.image_alt,
        ctaText: data?.cta_text,
        ctaAction: data?.cta_action,
        displayOrder: data?.display_order,
        status: data?.status,
        startDate: data?.start_date,
        endDate: data?.end_date,
        createdAt: data?.created_at
      };
    } catch (error) {
      console.error('Error creating banner:', error);
      throw error;
    }
  },

  /**
   * Update an existing hero banner
   * @param {string} bannerId - Banner ID
   * @param {Object} bannerData - Updated banner data in camelCase
   * @returns {Promise<Object>} Updated banner object
   */
  async updateBanner(bannerId, bannerData) {
    try {
      const updateData = {};
      if (bannerData?.title !== undefined) updateData.title = bannerData?.title;
      if (bannerData?.description !== undefined) updateData.description = bannerData?.description;
      if (bannerData?.imageUrl !== undefined) updateData.image_url = bannerData?.imageUrl;
      if (bannerData?.imageAlt !== undefined) updateData.image_alt = bannerData?.imageAlt;
      if (bannerData?.ctaText !== undefined) updateData.cta_text = bannerData?.ctaText;
      if (bannerData?.ctaAction !== undefined) updateData.cta_action = bannerData?.ctaAction;
      if (bannerData?.displayOrder !== undefined) updateData.display_order = bannerData?.displayOrder;
      if (bannerData?.status !== undefined) updateData.status = bannerData?.status;
      if (bannerData?.startDate !== undefined) updateData.start_date = bannerData?.startDate || null;
      if (bannerData?.endDate !== undefined) updateData.end_date = bannerData?.endDate || null;

      const { data, error } = await supabase
        ?.from('hero_banners')
        ?.update(updateData)
        ?.eq('id', bannerId)
        ?.select()
        ?.single();

      if (error) throw error;

      return {
        id: data?.id,
        title: data?.title,
        description: data?.description,
        imageUrl: data?.image_url,
        imageAlt: data?.image_alt,
        ctaText: data?.cta_text,
        ctaAction: data?.cta_action,
        displayOrder: data?.display_order,
        status: data?.status,
        startDate: data?.start_date,
        endDate: data?.end_date,
        updatedAt: data?.updated_at
      };
    } catch (error) {
      console.error('Error updating banner:', error);
      throw error;
    }
  },

  /**
   * Delete a hero banner
   * @param {string} bannerId - Banner ID to delete
   */
  async deleteBanner(bannerId) {
    try {
      const { error } = await supabase
        ?.from('hero_banners')
        ?.delete()
        ?.eq('id', bannerId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting banner:', error);
      throw error;
    }
  },

  /**
   * Update banner status
   * @param {string} bannerId - Banner ID
   * @param {string} status - New status (active/inactive/draft/scheduled)
   */
  async updateBannerStatus(bannerId, status) {
    try {
      const { error } = await supabase
        ?.from('hero_banners')
        ?.update({ status })
        ?.eq('id', bannerId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating banner status:', error);
      throw error;
    }
  },

  /**
   * Reorder banners
   * @param {Array<{id: string, displayOrder: number}>} bannerOrders - Array of banner IDs with new orders
   */
  async reorderBanners(bannerOrders) {
    try {
      const updates = bannerOrders?.map(({ id, displayOrder }) =>
        supabase
          ?.from('hero_banners')
          ?.update({ display_order: displayOrder })
          ?.eq('id', id)
      );

      await Promise.all(updates);
    } catch (error) {
      console.error('Error reordering banners:', error);
      throw error;
    }
  }
};