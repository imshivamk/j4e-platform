import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Image from '../../../components/AppImage';
import { useAuth } from '../../../context/AuthContext';

const EventHeader = ({ event, isRSVPed, isSaved, onRSVP, onSave, onShare }) => {
  const { user } = useAuth();

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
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

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
      <div className="relative h-64 lg:h-96">
        <Image
          src={event?.bannerImageUrl || '/assets/images/no_image.png'}
          alt={`${event?.title} event banner`}
          className="w-full h-full object-cover"
        />
        {event?.isFeatured && (
          <div className="absolute top-4 left-4 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-full">
            Featured Event
          </div>
        )}
      </div>

      <div className="p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full capitalize">
                {event?.eventType}
              </span>
              <span className="px-3 py-1 bg-muted text-muted-foreground text-sm font-medium rounded-full capitalize">
                {event?.category}
              </span>
            </div>

            <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              {event?.title}
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-start gap-3">
                <Icon name="Calendar" size={20} className="text-primary mt-1" />
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="text-foreground font-medium">{formatDate(event?.startDate)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Icon name="Clock" size={20} className="text-primary mt-1" />
                <div>
                  <p className="text-sm text-muted-foreground">Time</p>
                  <p className="text-foreground font-medium">
                    {formatTime(event?.startDate)} - {formatTime(event?.endDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Icon name="MapPin" size={20} className="text-primary mt-1" />
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="text-foreground font-medium">
                    {event?.eventType === 'online' ? 'Virtual Event' : event?.location || 'TBA'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Icon name="Users" size={20} className="text-primary mt-1" />
                <div>
                  <p className="text-sm text-muted-foreground">Attendees</p>
                  <p className="text-foreground font-medium">
                    {event?.currentAttendees || 0} {event?.maxAttendees ? `/ ${event?.maxAttendees}` : ''} registered
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:min-w-[200px]">
            <Button
              variant={isRSVPed ? 'outline' : 'default'}
              onClick={onRSVP}
              iconName={isRSVPed ? 'X' : 'Check'}
              iconPosition="left"
              fullWidth
              disabled={!user && false}
            >
              {!user ? 'RSVP (Login Required)' : isRSVPed ? 'Cancel RSVP' : 'RSVP Now'}
            </Button>

            {user && (
              <>
                <Button
                  variant="outline"
                  onClick={onSave}
                  iconName={isSaved ? 'BookmarkCheck' : 'Bookmark'}
                  iconPosition="left"
                  fullWidth
                >
                  {isSaved ? 'Saved' : 'Save Event'}
                </Button>

                <Button
                  variant="outline"
                  onClick={onShare}
                  iconName="Share2"
                  iconPosition="left"
                  fullWidth
                >
                  Share
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventHeader;