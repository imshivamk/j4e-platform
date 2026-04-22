import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { eventService } from '../../../services/eventService';
import EventCard from '../../events-listing/components/EventCard';

const PersonalizedUpcomingEvents = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadUpcomingEvents();
  }, []);

  const loadUpcomingEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await eventService?.getPublishedEvents({ 
        limit: 3,
        upcoming: true 
      });
      setEvents(result?.events || []);
    } catch (err) {
      console.error('Error loading upcoming events:', err);
      setError('Failed to load upcoming events');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAllEvents = () => {
    navigate('/events');
  };

  if (loading) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center py-12">
            <Icon name="Loader2" size={32} className="animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  if (error || events?.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Upcoming Events
            </h2>
            <p className="text-muted-foreground">
              Don't miss out on these exciting networking opportunities
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleViewAllEvents}
            iconName="ArrowRight"
            iconPosition="right"
          >
            View All Events
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events?.map((event) => (
            <EventCard key={event?.id} event={event} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PersonalizedUpcomingEvents;