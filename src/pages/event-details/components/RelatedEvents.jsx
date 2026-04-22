import React from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const RelatedEvents = ({ events }) => {
  const navigate = useNavigate();

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (!events || events?.length === 0) return null;

  return (
    <div className="mt-12">
      <div className="flex items-center gap-2 mb-6">
        <Icon name="Sparkles" size={20} className="text-primary" />
        <h2 className="text-xl font-semibold text-foreground">Related Events</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events?.map((event) => (
          <div
            key={event?.id}
            className="bg-card rounded-lg overflow-hidden border border-border hover-lift cursor-pointer transition-smooth group"
            onClick={() => navigate(`/events/${event?.id}`)}
          >
            <div className="relative h-40 overflow-hidden">
              <Image
                src={event?.image}
                alt={event?.imageAlt}
                className="w-full h-full object-cover group-hover:scale-105 transition-slow"
              />
              <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                {event?.category}
              </div>
            </div>
            <div className="p-4">
              <h3 className="text-base font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-smooth">
                {event?.title}
              </h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <Icon name="Calendar" size={14} />
                <span>{formatDate(event?.date)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                <Icon name="User" size={14} />
                <span>{event?.hostName}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                fullWidth
                iconName="ArrowRight"
                iconPosition="right"
              >
                View Event
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RelatedEvents;