import React, { useState } from 'react';
import { searchService } from '../../../services/searchService';
import { Save, AlertCircle, Loader2, Star } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const SaveSearchModal = ({ entityType, searchQuery, filters, onClose, onSuccess }) => {
  const [searchName, setSearchName] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e?.preventDefault();

    if (!searchName?.trim()) {
      setError('Please enter a name for this search');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await searchService?.createSavedSearch({
        searchName: searchName?.trim(),
        entityType,
        searchQuery,
        filters,
        isFavorite
      });

      onSuccess?.();
      onClose?.();
    } catch (err) {
      console.error('Error saving search:', err);
      setError(err?.message || 'Failed to save search');
    } finally {
      setLoading(false);
    }
  };

  const getFilterSummary = () => {
    const parts = [];
    if (filters?.industry && filters?.industry !== 'all') parts?.push(filters?.industry);
    if (filters?.location && filters?.location !== 'all') parts?.push(filters?.location);
    if (filters?.skills && filters?.skills?.length > 0) parts?.push(`${filters?.skills?.length} skills selected`);
    if (filters?.businessStage && filters?.businessStage !== 'all') parts?.push(filters?.businessStage);
    return parts?.length > 0 ? parts?.join(', ') : 'No filters applied';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Save className="w-5 h-5 text-blue-600" />
              Save Search
            </h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <span className="text-2xl text-gray-400">&times;</span>
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Error</span>
              </div>
              <p className="text-sm text-red-600 mt-1">{error}</p>
            </div>
          )}

          <form onSubmit={handleSave}>
            <div className="space-y-4">
              <div>
                <label htmlFor="searchName" className="block text-sm font-medium text-gray-700 mb-2">
                  Search Name *
                </label>
                <Input
                  id="searchName"
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e?.target?.value)}
                  placeholder="e.g., Tech startups in San Francisco"
                  disabled={loading}
                  className="w-full"
                />
              </div>

              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Search Configuration</h4>
                {searchQuery && (
                  <div className="mb-2">
                    <span className="text-xs text-gray-600">Query: </span>
                    <span className="text-xs text-gray-900 font-medium">{searchQuery}</span>
                  </div>
                )}
                <div>
                  <span className="text-xs text-gray-600">Filters: </span>
                  <span className="text-xs text-gray-900">{getFilterSummary()}</span>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Entity: {entityType === 'members' ? 'Members' : 'Businesses'}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFavorite(!isFavorite)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                    isFavorite
                      ? 'border-yellow-400 bg-yellow-50 text-yellow-700' :'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Star className={`w-4 h-4 ${isFavorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                  <span className="text-sm font-medium">Add to favorites</span>
                </button>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                fullWidth
                disabled={loading || !searchName?.trim()}
                iconName={loading ? null : 'Save'}
                iconPosition="left"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  'Save Search'
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SaveSearchModal;