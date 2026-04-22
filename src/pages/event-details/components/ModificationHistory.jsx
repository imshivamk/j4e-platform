import React from 'react';
import { Calendar, MapPin, AlertCircle, RefreshCw, Clock } from 'lucide-react';

const ModificationHistory = ({ modifications, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Event History</h2>
        <div className="space-y-3">
          {[1, 2, 3]?.map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!modifications || modifications?.length === 0) {
    return null;
  }

  const getModificationIcon = (type) => {
    switch (type) {
      case 'cancel':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'reschedule':
        return <RefreshCw className="w-5 h-5 text-blue-600" />;
      case 'location_change':
        return <MapPin className="w-5 h-5 text-purple-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getModificationColor = (type) => {
    switch (type) {
      case 'cancel':
        return 'bg-red-50 border-red-200';
      case 'reschedule':
        return 'bg-blue-50 border-blue-200';
      case 'location_change':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getModificationTitle = (type) => {
    switch (type) {
      case 'cancel':
        return 'Event Cancelled';
      case 'reschedule':
        return 'Event Rescheduled';
      case 'location_change':
        return 'Location Changed';
      case 'postpone':
        return 'Event Postponed';
      default:
        return 'Event Modified';
    }
  };

  const formatDate = (date) => {
    return new Date(date)?.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Event History</h2>
      <div className="space-y-4">
        {modifications?.map((mod) => (
          <div
            key={mod?.id}
            className={`border rounded-lg p-4 ${getModificationColor(mod?.modification_type)}`}
          >
            <div className="flex items-start gap-3">
              {getModificationIcon(mod?.modification_type)}
              
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">
                  {getModificationTitle(mod?.modification_type)}
                </h3>
                
                <p className="text-sm text-gray-600 mb-3">
                  {formatDate(mod?.created_at)} by {mod?.modified_by_user?.full_name || 'Event Host'}
                </p>

                {/* Reason */}
                {mod?.reason && (
                  <div className="mb-3 p-3 bg-white rounded-lg">
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold">Reason: </span>
                      {mod?.reason}
                    </p>
                  </div>
                )}

                {/* Date Changes */}
                {(mod?.previous_start_date || mod?.new_start_date) && (
                  <div className="space-y-2 text-sm">
                    {mod?.previous_start_date && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span className="line-through">
                          {formatDate(mod?.previous_start_date)}
                        </span>
                      </div>
                    )}
                    {mod?.new_start_date && (
                      <div className="flex items-center gap-2 text-green-700 font-medium">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(mod?.new_start_date)}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Location Changes */}
                {(mod?.previous_location || mod?.new_location) && (
                  <div className="space-y-2 text-sm mt-2">
                    {mod?.previous_location && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span className="line-through">
                          {mod?.previous_location}
                        </span>
                      </div>
                    )}
                    {mod?.new_location && (
                      <div className="flex items-center gap-2 text-green-700 font-medium">
                        <MapPin className="w-4 h-4" />
                        <span>{mod?.new_location}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Notification Status */}
                {mod?.notification_sent && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-500">
                      Notifications sent to attendees on {formatDate(mod?.notification_sent_at)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModificationHistory;