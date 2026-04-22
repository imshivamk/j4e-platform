import React from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';


const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      id: 1,
      label: 'Find Members',
      icon: 'Search',
      color: 'bg-primary/10 text-primary',
      action: () => navigate('/directory')
    },
    {
      id: 2,
      label: 'Create Event',
      icon: 'CalendarPlus',
      color: 'bg-secondary/10 text-secondary',
      action: () => navigate('/events')
    },
    {
      id: 3,
      label: 'Write Article',
      icon: 'PenTool',
      color: 'bg-accent/10 text-accent',
      action: () => navigate('/blog-creation')
    },
    {
      id: 4,
      label: 'Send Message',
      icon: 'MessageSquare',
      color: 'bg-success/10 text-success',
      action: () => navigate('/messages')
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {actions?.map((action) => (
        <button
          key={action?.id}
          onClick={action?.action}
          className="flex flex-col items-center justify-center gap-3 p-6 bg-card rounded-lg border border-border hover:shadow-card transition-smooth hover-lift"
        >
          <div className={`w-12 h-12 rounded-full ${action?.color} flex items-center justify-center`}>
            <Icon name={action?.icon} size={24} />
          </div>
          <span className="text-sm font-medium text-foreground">{action?.label}</span>
        </button>
      ))}
    </div>
  );
};

export default QuickActions;