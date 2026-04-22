import React, { useState, useEffect } from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { rsvpService } from '../../../services/rsvpService';
import { useAuth } from '../../../context/AuthContext';

const AttendeesSection = ({ attendees, totalCount, eventId, isHost }) => {
  const { user } = useAuth();
  const [showAll, setShowAll] = useState(false);
  const [activeTab, setActiveTab] = useState('registered');
  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load RSVPs for host or display attendees list
  useEffect(() => {
    if (isHost && eventId) {
      loadRsvps();
    } else if (attendees) {
      // For non-hosts, use the attendees prop (from event.rsvps)
      setRsvps(attendees?.filter(a => a?.status === 'registered') || []);
    }
  }, [isHost, eventId, activeTab, attendees]);

  const loadRsvps = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await rsvpService?.getEventRSVPs(eventId);
      // Filter by active tab
      const filtered = data?.filter(r => r?.status === activeTab) || [];
      setRsvps(filtered);
    } catch (err) {
      console.error('Error loading RSVPs:', err);
      setError(err?.message || 'Failed to load RSVPs');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      registered: { text: 'Registered', className: 'bg-green-500/10 text-green-600 border-green-500/20' },
      cancelled: { text: 'Cancelled', className: 'bg-red-500/10 text-red-600 border-red-500/20' },
      attended: { text: 'Attended', className: 'bg-blue-500/10 text-blue-600 border-blue-500/20' }
    };
    
    const badge = badges?.[status] || badges?.registered;
    return (
      <span className={`text-xs px-2 py-1 rounded-full border ${badge?.className}`}>
        {badge?.text}
      </span>
    );
  };

  const displayedRsvps = showAll ? rsvps : rsvps?.slice(0, 6);

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Users" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">
          {isHost ? 'Manage Attendees' : 'Who\'s Attending'}
        </h2>
      </div>
      {isHost ? (
        <>
          {/* Tab navigation for hosts */}
          <div className="flex gap-2 mb-4 border-b border-border">
            {['registered', 'cancelled', 'attended']?.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-smooth ${
                  activeTab === tab
                    ? 'border-primary text-primary' :'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab?.charAt(0)?.toUpperCase() + tab?.slice(1)}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-2">
              <Icon name="AlertCircle" size={16} className="text-destructive mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-8">
              <Icon name="Loader2" size={24} className="animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-3">
              {displayedRsvps?.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No {activeTab} RSVPs
                </p>
              ) : (
                displayedRsvps?.map((rsvp) => (
                  <div
                    key={rsvp?.id}
                    className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-muted flex-shrink-0">
                      <Image
                        src={rsvp?.user?.avatarUrl}
                        alt={`${rsvp?.user?.fullName} avatar`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {rsvp?.user?.fullName || rsvp?.fullName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {rsvp?.user?.designation || rsvp?.user?.company || rsvp?.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(rsvp?.status)}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {rsvps?.length > 6 && (
            <Button
              variant="outline"
              fullWidth
              size="sm"
              onClick={() => setShowAll(!showAll)}
              iconName={showAll ? "ChevronUp" : "ChevronDown"}
              className="mt-4"
            >
              {showAll ? "Show Less" : `View All ${rsvps?.length} RSVPs`}
            </Button>
          )}
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            {totalCount} entrepreneurs registered
          </p>

          <div className="grid grid-cols-2 gap-3 mb-4">
            {displayedRsvps?.map((rsvp) => (
              <div
                key={rsvp?.id}
                className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg hover:bg-muted transition-smooth cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full overflow-hidden bg-muted flex-shrink-0">
                  <Image
                    src={rsvp?.user?.avatarUrl}
                    alt={`${rsvp?.user?.fullName} avatar`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {rsvp?.user?.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {rsvp?.user?.designation || rsvp?.user?.company || 'Attendee'}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {rsvps?.length > 6 && (
            <Button
              variant="outline"
              fullWidth
              size="sm"
              onClick={() => setShowAll(!showAll)}
              iconName={showAll ? "ChevronUp" : "ChevronDown"}
            >
              {showAll ? "Show Less" : `View All ${totalCount} Attendees`}
            </Button>
          )}
        </>
      )}
    </div>
  );
};

export default AttendeesSection;