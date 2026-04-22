import { supabase } from '../lib/supabase';

/**
 * Search Service - Manages saved searches and search history
 * Handles CRUD operations for user search preferences and history tracking
 */

class SearchService {
  /**
   * SAVED SEARCHES OPERATIONS
   */

  /**
   * Get all saved searches for the current user
   * @param {string} entityType - 'members' or 'businesses'
   * @returns {Promise<Array>} List of saved searches
   */
  async getSavedSearches(entityType = 'members') {
    try {
      const { data: { user }, error: authError } = await supabase?.auth?.getUser();
      if (authError || !user) throw new Error('User not authenticated');

      const { data, error } = await supabase?.from('saved_searches')?.select('*')?.eq('user_id', user?.id)?.eq('entity_type', entityType)?.order('last_used_at', { ascending: false, nullsFirst: false })?.order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching saved searches:', error);
      throw error;
    }
  }

  /**
   * Get favorite saved searches
   * @param {string} entityType - 'members' or 'businesses'
   * @returns {Promise<Array>} List of favorite searches
   */
  async getFavoriteSearches(entityType = 'members') {
    try {
      const { data: { user }, error: authError } = await supabase?.auth?.getUser();
      if (authError || !user) throw new Error('User not authenticated');

      const { data, error } = await supabase?.from('saved_searches')?.select('*')?.eq('user_id', user?.id)?.eq('entity_type', entityType)?.eq('is_favorite', true)?.order('last_used_at', { ascending: false, nullsFirst: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching favorite searches:', error);
      throw error;
    }
  }

  /**
   * Create a new saved search
   * @param {Object} searchData - Search configuration
   * @returns {Promise<Object>} Created saved search
   */
  async createSavedSearch(searchData) {
    try {
      const { data: { user }, error: authError } = await supabase?.auth?.getUser();
      if (authError || !user) throw new Error('User not authenticated');

      const { searchName, entityType, searchQuery, filters, isFavorite } = searchData;

      if (!searchName?.trim()) {
        throw new Error('Search name is required');
      }

      const { data, error } = await supabase?.from('saved_searches')?.insert({
          user_id: user?.id,
          search_name: searchName?.trim(),
          entity_type: entityType || 'members',
          search_query: searchQuery || '',
          filters: filters || {},
          is_favorite: isFavorite || false,
          last_used_at: new Date()?.toISOString()
        })?.select()?.single();

      if (error) {
        if (error?.code === '23505') { // Unique constraint violation
          throw new Error('A saved search with this name already exists');
        }
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error creating saved search:', error);
      throw error;
    }
  }

  /**
   * Update a saved search
   * @param {string} searchId - Search ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} Updated saved search
   */
  async updateSavedSearch(searchId, updates) {
    try {
      const { data: { user }, error: authError } = await supabase?.auth?.getUser();
      if (authError || !user) throw new Error('User not authenticated');

      const updateData = {};
      if (updates?.searchName !== undefined) updateData.search_name = updates?.searchName;
      if (updates?.searchQuery !== undefined) updateData.search_query = updates?.searchQuery;
      if (updates?.filters !== undefined) updateData.filters = updates?.filters;
      if (updates?.isFavorite !== undefined) updateData.is_favorite = updates?.isFavorite;
      if (updates?.lastUsedAt !== undefined) updateData.last_used_at = updates?.lastUsedAt;

      const { data, error } = await // Ensure user owns this search
      supabase?.from('saved_searches')?.update(updateData)?.eq('id', searchId)?.eq('user_id', user?.id)?.select()?.single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating saved search:', error);
      throw error;
    }
  }

  /**
   * Update last used timestamp when loading a saved search
   * @param {string} searchId - Search ID
   */
  async markSearchAsUsed(searchId) {
    try {
      await this.updateSavedSearch(searchId, {
        lastUsedAt: new Date()?.toISOString()
      });
    } catch (error) {
      console.error('Error marking search as used:', error);
    }
  }

  /**
   * Toggle favorite status of a saved search
   * @param {string} searchId - Search ID
   * @param {boolean} isFavorite - New favorite status
   * @returns {Promise<Object>} Updated saved search
   */
  async toggleFavorite(searchId, isFavorite) {
    return await this.updateSavedSearch(searchId, { isFavorite });
  }

  /**
   * Delete a saved search
   * @param {string} searchId - Search ID
   */
  async deleteSavedSearch(searchId) {
    try {
      const { data: { user }, error: authError } = await supabase?.auth?.getUser();
      if (authError || !user) throw new Error('User not authenticated');

      const { error } = await supabase?.from('saved_searches')?.delete()?.eq('id', searchId)?.eq('user_id', user?.id); // Ensure user owns this search

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting saved search:', error);
      throw error;
    }
  }

  /**
   * SEARCH HISTORY OPERATIONS
   */

  /**
   * Get search history for the current user
   * @param {string} entityType - 'members' or 'businesses'
   * @param {number} limit - Number of recent searches to fetch (default: 10)
   * @returns {Promise<Array>} List of recent searches
   */
  async getSearchHistory(entityType = 'members', limit = 10) {
    try {
      const { data: { user }, error: authError } = await supabase?.auth?.getUser();
      if (authError || !user) throw new Error('User not authenticated');

      const { data, error } = await supabase?.from('search_history')?.select('*')?.eq('user_id', user?.id)?.eq('entity_type', entityType)?.order('searched_at', { ascending: false })?.limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching search history:', error);
      throw error;
    }
  }

  /**
   * Add a search to history
   * @param {Object} searchData - Search configuration
   */
  async addToHistory(searchData) {
    try {
      const { data: { user }, error: authError } = await supabase?.auth?.getUser();
      if (authError || !user) {
        // Silent fail for history - not critical
        return;
      }

      const { entityType, searchQuery, filters, resultsCount } = searchData;

      await supabase?.from('search_history')?.insert({
          user_id: user?.id,
          entity_type: entityType || 'members',
          search_query: searchQuery || '',
          filters: filters || {},
          results_count: resultsCount || 0
        });

      // Cleanup old history (keep last 50)
      await supabase?.rpc('cleanup_old_search_history');
    } catch (error) {
      // Silent fail for history - not critical
      console.error('Error adding to search history:', error);
    }
  }

  /**
   * Clear all search history for the current user
   * @param {string} entityType - Optional: clear only for specific entity type
   */
  async clearSearchHistory(entityType = null) {
    try {
      const { data: { user }, error: authError } = await supabase?.auth?.getUser();
      if (authError || !user) throw new Error('User not authenticated');

      let query = supabase?.from('search_history')?.delete()?.eq('user_id', user?.id);

      if (entityType) {
        query = query?.eq('entity_type', entityType);
      }

      const { error } = await query;
      if (error) throw error;
    } catch (error) {
      console.error('Error clearing search history:', error);
      throw error;
    }
  }

  /**
   * Delete a specific search history entry
   * @param {string} historyId - History entry ID
   */
  async deleteHistoryEntry(historyId) {
    try {
      const { data: { user }, error: authError } = await supabase?.auth?.getUser();
      if (authError || !user) throw new Error('User not authenticated');

      const { error } = await supabase?.from('search_history')?.delete()?.eq('id', historyId)?.eq('user_id', user?.id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting history entry:', error);
      throw error;
    }
  }
}

export const searchService = new SearchService();