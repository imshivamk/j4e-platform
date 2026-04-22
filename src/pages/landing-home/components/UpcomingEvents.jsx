import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { eventService } from '../../../services/eventService';

const UpcomingEvents = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUpcomingEvents();
  }, []);

  const loadUpcomingEvents = async () => {
    try {
      setLoading(true);
      const data = await eventService?.getPublishedEvents({ 
        limit: 3,
        upcoming: true 
      });
      setEvents(data?.events || []);
    } catch (error) {
      console.error('Error loading upcoming events:', error);
      setEvents([]);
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
    navigate(`/events/${eventId}`);
  };

  if (loading) {
    return (
      <section className="py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <Icon name="Loader2" size={48} className="animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Loading upcoming events...</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
              Upcoming Events
            </h2>
            <p className="text-lg text-muted-foreground">
              Join exclusive networking events and workshops
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate('/events')}
            iconName="ArrowRight"
            iconPosition="right"
            className="hidden lg:flex">

            View All
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {events?.map((event) =>
          <div
            key={event?.id}
            className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-card transition-smooth hover-lift cursor-pointer"
            onClick={() => handleEventClick(event?.id)}>

              <div className="relative h-48 overflow-hidden">
                <Image
                src={event?.bannerImageUrl || '/assets/images/no_image.png'}
                alt={`${event?.title} event banner`}
                className="w-full h-full object-cover" />

                {event?.isFeatured &&
              <div className="absolute top-3 left-3 px-3 py-1 bg-primary text-white text-xs font-semibold rounded-full">
                    Featured
                  </div>
              }
                <div className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-foreground text-xs font-semibold rounded-full capitalize">
                  {event?.eventType}
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-semibold text-foreground mb-3 line-clamp-2">
                  {event?.title}
                </h3>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Icon name="Calendar" size={16} />
                    <span>{formatDate(event?.startDate)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Icon name="Clock" size={16} />
                    <span>{formatTime(event?.startDate)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Icon name="MapPin" size={16} />
                    <span className="line-clamp-1">
                      {event?.eventType === 'online' ?'Virtual Event' : event?.city || event?.location ||'Location TBA'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Icon name="Users" size={16} />
                    <span>{event?.currentAttendees || 0} attending</span>
                  </div>
                  <span className="text-sm font-semibold text-primary">
                    {event?.maxAttendees ? `${event?.maxAttendees} spots` : 'Free'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 text-center lg:hidden">
          <Button
            variant="outline"
            onClick={() => navigate('/events')}
            iconName="ArrowRight"
            iconPosition="right"
            fullWidth>

            View All Events
          </Button>
        </div>
      </div>
    </section>
  );

};

export default UpcomingEvents;