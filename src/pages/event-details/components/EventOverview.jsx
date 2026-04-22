import React from 'react';
import Icon from '../../../components/AppIcon';

const EventOverview = ({ event, isRSVPed }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const overviewCards = [
    {
      icon: 'Calendar',
      label: 'Date',
      value: formatDate(event?.startDate),
      sublabel: `${formatTime(event?.startDate)} - ${formatTime(event?.endDate)}`
    },
    {
      icon: 'MapPin',
      label: 'Location',
      value: event?.eventType === 'online' ? 'Virtual Event' : event?.location || 'TBA',
      sublabel: event?.timezone || ''
    },
    {
      icon: 'Users',
      label: 'Attendees',
      value: `${event?.currentAttendees || 0} Registered`,
      sublabel: event?.maxAttendees ? `${event?.maxAttendees} Max Capacity` : 'Unlimited'
    },
    {
      icon: 'Tag',
      label: 'Category',
      value: event?.category || 'General',
      sublabel: event?.eventType ? `${event?.eventType} Event` : ''
    }
  ];

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground">Event Overview</h2>
        {isRSVPed && (
          <span className="inline-flex items-center gap-1 bg-success/10 text-success px-3 py-1 rounded-full text-sm font-medium">
            <Icon name="CheckCircle2" size={14} />
            Registered
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {overviewCards?.map((card, index) => (
          <div key={index} className="flex items-start gap-3 p-4 bg-accent/50 rounded-lg">
            <div className="bg-primary/10 text-primary p-2 rounded-lg">
              <Icon name={card?.icon} size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground mb-1">{card?.label}</p>
              <p className="text-sm font-medium text-foreground mb-1">{card?.value}</p>
              {card?.sublabel && (
                <p className="text-xs text-muted-foreground">{card?.sublabel}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventOverview;