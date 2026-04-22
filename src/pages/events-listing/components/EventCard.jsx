import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import AppImage from '../../../components/AppImage';

const EventCard = ({ event }) => {
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);

  const handleViewDetails = () => {
    // Fixed route to match Routes.jsx definition
    navigate(`/events/${event?.id}`);
  };

  const getEventTypeIcon = () => {
    if (event?.eventType === 'online') return 'Monitor';
    if (event?.eventType === 'hybrid') return 'Share2';
    return 'MapPin';
  };

  const getEventTypeLabel = () => {
    if (event?.eventType === 'online') return 'Virtual';
    if (event?.eventType === 'hybrid') return 'Hybrid';
    return 'In-Person';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden transition-smooth hover:shadow-card cursor-pointer group">
      <div onClick={handleViewDetails} className="relative h-48 overflow-hidden">
        {event?.bannerImageUrl && !imageError ? (
          <AppImage
            src={event?.bannerImageUrl}
            alt={event?.title || 'Event banner'}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <Icon name="Calendar" size={48} className="text-muted-foreground" />
          </div>
        )}

        {event?.isFeatured && (
          <div className="absolute top-3 left-3 bg-primary text-primary-foreground px-3 py-1 rounded-full flex items-center gap-1">
            <Icon name="Star" size={14} />
            <span className="text-xs font-medium">Featured</span>
          </div>
        )}

        <div className="absolute top-3 right-3 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
          <Icon name={getEventTypeIcon()} size={14} />
          <span className="text-xs font-medium">{getEventTypeLabel()}</span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-medium">
            <Icon name="Tag" size={12} />
            {event?.category}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatDate(event?.startDate)}
          </span>
        </div>

        <h3 onClick={handleViewDetails} className="text-lg font-semibold text-foreground line-clamp-2 hover:text-primary transition-colors">
          {event?.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {event?.description}
        </p>

        <div className="flex items-center gap-2">
          {event?.host?.avatarUrl ? (
            <AppImage
              src={event?.host?.avatarUrl}
              alt={event?.host?.fullName || 'Host'}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <Icon name="User" size={16} className="text-muted-foreground" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {event?.host?.fullName || 'Unknown Host'}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {event?.host?.designation || event?.host?.company || 'Host'}
            </p>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon name="Clock" size={16} />
            <span>{formatDate(event?.date)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon name="MapPin" size={16} />
            <span className="line-clamp-1">{event?.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon name="Users" size={16} />
            <span>{event?.attendees} attending</span>
            {event?.maxAttendees && (
              <span className="text-xs">/ {event?.maxAttendees} max</span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Icon name="Users" size={16} />
              <span>{event?.currentAttendees || 0}/{event?.maxAttendees || '∞'}</span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleViewDetails}
            iconName="ArrowRight"
            iconPosition="right"
            iconSize={14}>
            View Details
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;