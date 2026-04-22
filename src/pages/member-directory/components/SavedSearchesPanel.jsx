import React, { useState, useEffect } from 'react';
import { searchService } from '../../../services/searchService';
import { Star, Trash2, Clock, Loader2, Search, AlertCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';

const SavedSearchesPanel = ({ entityType, onLoadSearch, onClose }) => {
  const [savedSearches, setSavedSearches] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('saved');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    loadData();
  }, [entityType, activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      if (activeTab === 'saved') {
        const searches = await searchService?.getSavedSearches(entityType);
        setSavedSearches(searches);
      } else {
        const history = await searchService?.getSearchHistory(entityType, 15);
        setSearchHistory(history);
      }
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSearch = async (search) => {
    try {
      setActionLoading(search?.id);

      // Mark saved search as used
      if (activeTab === 'saved') {
        await searchService?.markSearchAsUsed(search?.id);
      }

      // Load the search configuration
      onLoadSearch({
        searchQuery: search?.search_query || '',
        filters: search?.filters || {}
      });

      onClose?.();
    } catch (err) {
      console.error('Error loading search:', err);
      setError(err?.message || 'Failed to load search');
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleFavorite = async (searchId, currentStatus) => {
    try {
      setActionLoading(searchId);
      await searchService?.toggleFavorite(searchId, !currentStatus);
      await loadData();
    } catch (err) {
      console.error('Error toggling favorite:', err);
      setError(err?.message || 'Failed to update favorite');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteSearch = async (searchId) => {
    if (!window.confirm('Are you sure you want to delete this saved search?')) {
      return;
    }

    try {
      setActionLoading(searchId);
      await searchService?.deleteSavedSearch(searchId);
      await loadData();
    } catch (err) {
      console.error('Error deleting search:', err);
      setError(err?.message || 'Failed to delete search');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteHistoryEntry = async (entryId) => {
    try {
      setActionLoading(entryId);
      await searchService?.deleteHistoryEntry(entryId);
      await loadData();
    } catch (err) {
      console.error('Error deleting history entry:', err);
      setError(err?.message || 'Failed to delete entry');
    } finally {
      setActionLoading(null);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear all search history?')) {
      return;
    }

    try {
      setActionLoading('clear-all');
      await searchService?.clearSearchHistory(entityType);
      await loadData();
    } catch (err) {
      console.error('Error clearing history:', err);
      setError(err?.message || 'Failed to clear history');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date?.toLocaleDateString();
  };

  const getFilterSummary = (filters) => {
    const parts = [];
    if (filters?.industry && filters?.industry !== 'all') parts?.push(filters?.industry);
    if (filters?.location && filters?.location !== 'all') parts?.push(filters?.location);
    if (filters?.skills && filters?.skills?.length > 0) parts?.push(`${filters?.skills?.length} skills`);
    return parts?.length > 0 ? parts?.join(' • ') : 'No filters';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 max-w-md w-full max-h-[600px] flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Search Management</h3>
        <p className="text-sm text-gray-600 mt-1">Quick access to your saved searches and history</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('saved')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'saved' ?'text-blue-600 border-b-2 border-blue-600 bg-blue-50' :'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
          }`}
        >
          <Star className={`w-4 h-4 inline-block mr-2 ${activeTab === 'saved' ? 'fill-blue-600' : ''}`} />
          Saved ({savedSearches?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'history' ?'text-blue-600 border-b-2 border-blue-600 bg-blue-50' :'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
          }`}
        >
          <Clock className="w-4 h-4 inline-block mr-2" />
          Recent ({searchHistory?.length || 0})
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600">Loading...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Error</span>
            </div>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Saved Searches */}
            {activeTab === 'saved' && (
              <>
                {savedSearches?.length === 0 ? (
                  <div className="text-center py-8">
                    <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600 text-sm">No saved searches yet</p>
                    <p className="text-gray-500 text-xs mt-1">Save a search to quickly access it later</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {savedSearches?.map((search) => (
                      <div
                        key={search?.id}
                        className="border border-gray-200 rounded-lg p-3 hover:border-blue-300 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            onClick={() => handleLoadSearch(search)}
                            disabled={actionLoading === search?.id}
                            className="flex-1 text-left"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              {search?.is_favorite && (
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                              )}
                              <span className="font-medium text-gray-900 text-sm truncate">
                                {search?.search_name}
                              </span>
                            </div>
                            {search?.search_query && (
                              <p className="text-xs text-gray-600 mb-1">
                                Query: {search?.search_query}
                              </p>
                            )}
                            <p className="text-xs text-gray-500">
                              {getFilterSummary(search?.filters)}
                            </p>
                            {search?.last_used_at && (
                              <p className="text-xs text-gray-400 mt-1">
                                Last used: {formatDate(search?.last_used_at)}
                              </p>
                            )}
                          </button>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleToggleFavorite(search?.id, search?.is_favorite)}
                              disabled={actionLoading === search?.id}
                              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                              title={search?.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  search?.is_favorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'
                                }`}
                              />
                            </button>
                            <button
                              onClick={() => handleDeleteSearch(search?.id)}
                              disabled={actionLoading === search?.id}
                              className="p-1.5 hover:bg-red-50 rounded transition-colors"
                              title="Delete saved search"
                            >
                              {actionLoading === search?.id ? (
                                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                              ) : (
                                <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-600" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Search History */}
            {activeTab === 'history' && (
              <>
                {searchHistory?.length === 0 ? (
                  <div className="text-center py-8">
                    <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600 text-sm">No search history</p>
                    <p className="text-gray-500 text-xs mt-1">Your recent searches will appear here</p>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-end mb-3">
                      <button
                        onClick={handleClearHistory}
                        disabled={actionLoading === 'clear-all'}
                        className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                      >
                        {actionLoading === 'clear-all' ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                        Clear All
                      </button>
                    </div>
                    <div className="space-y-2">
                      {searchHistory?.map((entry) => (
                        <div
                          key={entry?.id}
                          className="border border-gray-200 rounded-lg p-3 hover:border-blue-300 hover:shadow-sm transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              onClick={() => handleLoadSearch(entry)}
                              disabled={actionLoading === entry?.id}
                              className="flex-1 text-left"
                            >
                              {entry?.search_query && (
                                <p className="text-sm font-medium text-gray-900 mb-1">
                                  "{entry?.search_query}"
                                </p>
                              )}
                              <p className="text-xs text-gray-600 mb-1">
                                {getFilterSummary(entry?.filters)}
                              </p>
                              <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>{formatDate(entry?.searched_at)}</span>
                                {entry?.results_count !== undefined && (
                                  <span>{entry?.results_count} results</span>
                                )}
                              </div>
                            </button>
                            <button
                              onClick={() => handleDeleteHistoryEntry(entry?.id)}
                              disabled={actionLoading === entry?.id}
                              className="p-1.5 hover:bg-red-50 rounded transition-colors"
                              title="Delete history entry"
                            >
                              {actionLoading === entry?.id ? (
                                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                              ) : (
                                <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-600" />
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <Button variant="outline" fullWidth onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

export default SavedSearchesPanel;