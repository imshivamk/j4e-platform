import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { eventService } from '../../../services/eventService';

const UpcomingEventsWidget = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    loadUpcomingEvents();
  }, [retryCount]);

  const loadUpcomingEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch upcoming events from Supabase
      const result = await eventService?.getPublishedEvents({ 
        limit: 3,
        upcoming: true 
      });
      
      setEvents(result?.events || []);
    } catch (error) {
      console.error('Error loading upcoming events:', error);
      setError(error);
      setEvents([]);
      
      // Auto-retry once after 2 seconds if first attempt fails
      if (retryCount === 0) {
        setTimeout(() => {
          setRetryCount(1);
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleEventClick = (eventId) => {
    if (eventId) {
      navigate(`/events/${eventId}`);
    }
  };

  const handleViewAll = () => {
    navigate('/events');
  };

  const handleManageRSVP = (e, eventId) => {
    e?.stopPropagation();
    navigate(`/events/${eventId}`);
  };

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  // Loading state
  if (loading) {
    return (
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Icon name="Calendar" size={20} className="text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Upcoming Events</h2>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Icon name="Loader2" size={32} className="animate-spin text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Loading events...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state with retry
  if (error && events?.length === 0) {
    return (
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Icon name="Calendar" size={20} className="text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Upcoming Events</h2>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center py-12">
          <Icon name="AlertCircle" size={48} className="text-destructive/50 mb-3" />
          <p className="text-sm text-muted-foreground mb-4 text-center">
            Unable to load events. Please check your connection.
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRetry}
            iconName="RefreshCw"
            iconPosition="left"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  // Empty state
  if (!events || events?.length === 0) {
    return (
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Icon name="Calendar" size={20} className="text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Upcoming Events</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={handleViewAll}>
            View All
          </Button>
        </div>
        <div className="flex flex-col items-center justify-center py-12">
          <Icon name="Calendar" size={48} className="text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground text-center">
            No upcoming events at the moment
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon name="Calendar" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Upcoming Events</h2>
        </div>
        <Button variant="ghost" size="sm" onClick={handleViewAll}>
          View All
        </Button>
      </div>

      <div className="space-y-4">
        {events?.map((event) => (
          <div
            key={event?.id}
            className="flex gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-smooth cursor-pointer"
            onClick={() => handleEventClick(event?.id)}
          >
            <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
              <Image
                src={event?.bannerImageUrl || '/assets/images/no_image.png'}
                alt={`${event?.title} event banner`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-sm font-semibold text-foreground line-clamp-2">
                  {event?.title}
                </h3>
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded flex-shrink-0 capitalize">
                  {event?.eventType || 'Event'}
                </span>
              </div>
              <div className="space-y-1 mb-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Icon name="Calendar" size={14} />
                  <span>{formatDate(event?.startDate)} at {formatTime(event?.startDate)}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Icon name="MapPin" size={14} />
                  <span className="truncate">
                    {event?.eventType === 'online' ? 'Virtual Event' : event?.city || event?.location || 'Location TBA'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Icon name="Users" size={14} />
                  <span>{event?.currentAttendees || 0} attending</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingEventsWidget;