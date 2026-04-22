import React, { useState, useEffect } from 'react';
import adminService from '../../../services/adminService';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  FileText,
  Calendar,
  Briefcase,
  ExternalLink
} from 'lucide-react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';


export default function ContentModeration({ contentType }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPendingContent();
  }, [contentType]);

  const fetchPendingContent = async () => {
    try {
      setLoading(true);
      const data = await adminService?.getPendingContent();
      
      switch (contentType) {
        case 'blogs':
          setItems(data?.blogs);
          break;
        case 'events':
          setItems(data?.events);
          break;
        case 'businesses':
          setItems(data?.businesses);
          break;
        default:
          setItems([]);
      }
      
      setError(null);
    } catch (err) {
      console.error('Error fetching pending content:', err);
      setError('Failed to load pending content. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleModerate = async (id, approve) => {
    try {
      switch (contentType) {
        case 'blogs':
          await adminService?.moderateBlog(id, approve);
          break;
        case 'events':
          await adminService?.moderateEvent(id, approve);
          break;
        case 'businesses':
          await adminService?.moderateBusiness(id, approve);
          break;
      }
      
      await fetchPendingContent();
    } catch (err) {
      console.error('Error moderating content:', err);
      alert('Failed to moderate content. Please try again.');
    }
  };

  const getIcon = () => {
    switch (contentType) {
      case 'blogs': return FileText;
      case 'events': return Calendar;
      case 'businesses': return Briefcase;
      default: return FileText;
    }
  };

  const getTitle = () => {
    switch (contentType) {
      case 'blogs': return 'Blog Posts';
      case 'events': return 'Events';
      case 'businesses': return 'Business Profiles';
      default: return 'Content';
    }
  };

  const getItemTitle = (item) => {
    return item?.title || item?.name || 'Untitled';
  };

  const getItemAuthor = (item) => {
    return item?.authorName || item?.hostName || item?.ownerName || 'Unknown';
  };

  const Icon = getIcon();

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Pending {getTitle()}</h2>
        <p className="text-sm text-gray-600 mt-1">
          Review and moderate submitted {getTitle()?.toLowerCase()}
        </p>
      </div>
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
          <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-medium text-red-800">Error</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}
      <div className="space-y-4">
        {items?.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <Icon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No pending {getTitle()?.toLowerCase()} to review</p>
          </div>
        ) : (
          items?.map((item) => (
            <div
              key={item?.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <Icon className="w-5 h-5 text-orange-600 flex-shrink-0" />
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {getItemTitle(item)}
                    </h3>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <span>Submitted by: {getItemAuthor(item)}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      onClick={() => handleModerate(item?.id, true)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => handleModerate(item?.id, false)}
                      variant="outline"
                      className="text-red-600 border-red-600 hover:bg-red-50"
                    >
                      <XCircle className="w-5 h-5 mr-2" />
                      Reject
                    </Button>
                  </div>
                </div>

                <button
                  onClick={() => {
                    // Open content in new tab for review
                    if (contentType === 'blogs') {
                      window.open(`/blog-listing`, '_blank');
                    } else if (contentType === 'events') {
                      window.open(`/events-listing`, '_blank');
                    } else if (contentType === 'businesses') {
                      window.open(`/member-directory`, '_blank');
                    }
                  }}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                  title="View Content"
                >
                  <ExternalLink className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}