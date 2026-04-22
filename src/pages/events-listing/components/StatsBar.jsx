import React from 'react';
import Icon from '../../../components/AppIcon';

const StatsBar = ({ stats }) => {
  const statItems = [
    {
      icon: 'Calendar',
      label: 'Total Events',
      value: stats?.totalEvents,
      color: 'text-primary'
    },
    {
      icon: 'Users',
      label: 'Total Attendees',
      value: stats?.totalAttendees,
      color: 'text-secondary'
    },
    {
      icon: 'MapPin',
      label: 'Cities',
      value: stats?.cities,
      color: 'text-accent'
    },
    {
      icon: 'Video',
      label: 'Virtual Events',
      value: stats?.virtualEvents,
      color: 'text-warning'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statItems?.map((stat, index) => (
        <div
          key={index}
          className="bg-card border border-border rounded-lg p-4 hover-lift transition-smooth"
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg bg-${stat?.color?.replace('text-', '')}/10 flex items-center justify-center`}>
              <Icon name={stat?.icon} size={20} className={stat?.color} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stat?.value}</p>
              <p className="text-xs text-muted-foreground">{stat?.label}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsBar;