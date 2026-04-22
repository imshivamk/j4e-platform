import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import FilterPanel from './components/FilterPanel';
import MemberCard from './components/MemberCard';
import BusinessCard from './components/BusinessCard';
import ConnectModal from './components/ConnectModal';
import { memberService } from '../../services/memberService';
import { connectionService } from '../../services/connectionService';
import { AlertCircle, Loader2, Users, Briefcase, Save, Bookmark } from 'lucide-react';
import SavedSearchesPanel from './components/SavedSearchesPanel';
import SaveSearchModal from './components/SaveSearchModal';
import { searchService } from '../../services/searchService';
import { useNavigate } from 'react-router-dom';

function MemberDirectory() {
  const [activeTab, setActiveTab] = useState('members');
  const [searchQuery, setSearchQuery] = useState('');
  const [members, setMembers] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filter states - expanded to include all filter fields
  const [filters, setFilters] = useState({
    industry: 'all',
    location: 'all',
    businessStage: 'all',
    skills: [],
    availability: [],
    memberSince: 'all',
    turnoverRange: 'all',
    yearsInService: 'all',
    employeeCount: 'all'
  });

  // Modal state
  const [selectedMember, setSelectedMember] = useState(null);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [showSavedSearches, setShowSavedSearches] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);

  const navigate = useNavigate();

  // ✅ Load data from Supabase on mount and when filters change
  useEffect(() => {
    loadData();
  }, [activeTab, filters]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      if (activeTab === 'members') {
        const result = await memberService?.getAllMembers(filters);
        setMembers(result?.members || result || []);
      } else {
        const result = await memberService?.getAllBusinesses({
          category: filters?.industry,
          location: filters?.location
        });
        setBusinesses(result?.businesses || result || []);
      }
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Search functionality
  const handleSearch = async (e) => {
    e?.preventDefault();
    
    // If no search query and no filters, reload all data
    if (!searchQuery?.trim() && Object.keys(filters)?.every(key => !filters?.[key] || filters?.[key] === 'all' || (Array.isArray(filters?.[key]) && filters?.[key]?.length === 0))) {
      loadData();
      return;
    }

    try {
      setLoading(true);
      setError('');

      let results;
      if (activeTab === 'members') {
        if (searchQuery?.trim()) {
          // Use search if query exists
          results = await memberService?.searchMembers(searchQuery);
        } else {
          // Use filters only
          const result = await memberService?.getAllMembers(filters);
          results = result?.members || result || [];
        }
        setMembers(results);
      } else {
        if (searchQuery?.trim()) {
          // Use search if query exists
          results = await memberService?.searchBusinesses(searchQuery);
        } else {
          // Use filters only
          const result = await memberService?.getAllBusinesses({
            category: filters?.industry,
            location: filters?.location
          });
          results = result?.businesses || result || [];
        }
        setBusinesses(results);
      }

      // Track search in history only if there's a query
      if (searchQuery?.trim()) {
        await searchService?.addToHistory({
          entityType: activeTab,
          searchQuery,
          filters,
          resultsCount: results?.length || 0
        });
      }
    } catch (err) {
      console.error('Error searching:', err);
      setError(err?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterKey, value) => {
    setFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      industry: 'all',
      location: 'all',
      businessStage: 'all',
      skills: [],
      availability: [],
      memberSince: 'all',
      turnoverRange: 'all',
      yearsInService: 'all',
      employeeCount: 'all'
    });
  };

  const handleConnect = async (member) => {
    try {
      // Check if connection already exists
      const existingConnection = await connectionService?.checkConnectionStatus(member?.id);
      
      if (existingConnection) {
        // Show appropriate message based on connection status
        let statusMessage = '';
        switch (existingConnection?.status) {
          case 'pending':
            statusMessage = existingConnection?.isRequester 
              ? 'Connection request already sent and pending approval' :'This member has sent you a connection request. Check your dashboard to respond.';
            break;
          case 'accepted':
            statusMessage = 'You are already connected with this member';
            break;
          case 'rejected':
            statusMessage = 'Previous connection request was declined';
            break;
          default:
            statusMessage = 'Connection already exists';
        }
        
        // Show error message (reuse existing error state)
        setError(statusMessage);
        
        // Clear error after 5 seconds
        setTimeout(() => setError(''), 5000);
        return;
      }
      
      // No existing connection, open modal
      setSelectedMember(member);
      setShowConnectModal(true);
    } catch (err) {
      console.error('Error checking connection status:', err);
      // If check fails, still allow opening modal (fail gracefully)
      setSelectedMember(member);
      setShowConnectModal(true);
    }
  };

  const handleMessage = (member) => {
    if (member?.id) {
      navigate(`/messages?userId=${member?.id}`);
    }
  };

  const handleAcceptConnection = async (member) => {
    try {
      if (!member?.connectionId) {
        console.error('No connection ID found');
        return;
      }

      await connectionService?.acceptConnectionRequest(member?.connectionId);
      
      // Refresh members list
      await loadData();
    } catch (error) {
      console.error('Error accepting connection:', error);
    }
  };

  const handleDeclineConnection = async (member) => {
    try {
      if (!member?.connectionId) {
        console.error('No connection ID found');
        return;
      }

      await connectionService?.rejectConnectionRequest(member?.connectionId);
      
      // Refresh members list
      await loadData();
    } catch (error) {
      console.error('Error declining connection:', error);
    }
  };

  const handleCloseModal = () => {
    setShowConnectModal(false);
    setSelectedMember(null);
  };

  // New handlers for saved searches
  const handleLoadSearch = (searchConfig) => {
    setSearchQuery(searchConfig?.searchQuery || '');
    setFilters(searchConfig?.filters || {});
    setShowSavedSearches(false);
    
    // Trigger search with loaded configuration
    setTimeout(() => {
      const form = document.querySelector('form');
      if (form) {
        form?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    }, 100);
  };

  const handleSaveCurrentSearch = () => {
    setShowSaveModal(true);
  };

  return (
    <>
      <Helmet>
        <title>Member Directory | J4E Network</title>
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Member Directory</h1>
            <p className="text-gray-600">Connect with entrepreneurs and businesses</p>
          </div>

          {/* Tab Navigation */}
          <div className="mb-6 border-b border-gray-200">
            <div className="flex gap-8">
              <button
                onClick={() => setActiveTab('members')}
                className={`pb-4 px-2 flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'members' ?'border-blue-600 text-blue-600' :'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Users className="w-5 h-5" />
                <span className="font-medium">Members</span>
              </button>
              <button
                onClick={() => setActiveTab('businesses')}
                className={`pb-4 px-2 flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'businesses' ?'border-blue-600 text-blue-600' :'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Briefcase className="w-5 h-5" />
                <span className="font-medium">Businesses</span>
              </button>
            </div>
          </div>

          {/* Search Bar with Actions */}
          <div className="mb-6 space-y-3">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e?.target?.value)}
                  placeholder={activeTab === 'members' ? 'Search members by name or company...' : 'Search businesses by name or category...'}
                  className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Search Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSavedSearches(true)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
              >
                <Bookmark className="w-4 h-4" />
                <span>Saved Searches</span>
              </button>
              
              <button
                onClick={handleSaveCurrentSearch}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                disabled={!searchQuery && Object.keys(filters)?.every(key => !filters?.[key] || filters?.[key] === 'all' || (Array.isArray(filters?.[key]) && filters?.[key]?.length === 0))}
              >
                <Save className="w-4 h-4" />
                <span>Save Current Search</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters Sidebar */}
            <aside className="lg:col-span-1">
              <FilterPanel
                activeTab={activeTab}
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={handleClearFilters}
                resultCount={activeTab === 'members' ? members?.length : businesses?.length}
                isMobile={false}
                onClose={() => {}}
                viewMode={activeTab}
              />
            </aside>

            {/* Content Area */}
            <div className="lg:col-span-3">
              {/* Loading State */}
              {loading && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                  <span className="ml-3 text-gray-600">Loading...</span>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-2 text-red-800">
                    <AlertCircle className="w-5 h-5" />
                    <span className="font-medium">Error</span>
                  </div>
                  <p className="text-red-600 mt-1">{error}</p>
                </div>
              )}

              {/* Members Grid */}
              {!loading && !error && activeTab === 'members' && (
                <>
                  {members?.length === 0 ? (
                    <div className="text-center py-12">
                      <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No members found</h3>
                      <p className="text-gray-600">Try adjusting your filters or search query</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {members?.map((member) => (
                        <MemberCard
                          key={member?.id}
                          member={member}
                          onConnect={handleConnect}
                          onAccept={handleAcceptConnection}
                          onDecline={handleDeclineConnection}
                          onMessage={handleMessage}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Businesses Grid */}
              {!loading && !error && activeTab === 'businesses' && (
                <>
                  {businesses?.length === 0 ? (
                    <div className="text-center py-12">
                      <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No businesses found</h3>
                      <p className="text-gray-600">Try adjusting your filters or search query</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {businesses?.map((business) => (
                        <BusinessCard
                          key={business?.id}
                          business={business}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>

        {/* Connect Modal */}
        {showConnectModal && selectedMember && (
          <ConnectModal
            member={selectedMember}
            onClose={handleCloseModal}
            onSuccess={loadData}
          />
        )}

        {/* Saved Searches Panel */}
        {showSavedSearches && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <SavedSearchesPanel
              entityType={activeTab}
              onLoadSearch={handleLoadSearch}
              onClose={() => setShowSavedSearches(false)}
            />
          </div>
        )}

        {/* Save Search Modal */}
        {showSaveModal && (
          <SaveSearchModal
            entityType={activeTab}
            searchQuery={searchQuery}
            filters={filters}
            onClose={() => setShowSaveModal(false)}
            onSuccess={() => {
              // Optionally reload saved searches or show success message
            }}
          />
        )}
      </div>
    </>
  );
}

export default MemberDirectory;