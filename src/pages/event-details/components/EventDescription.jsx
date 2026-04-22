import React from 'react';
import Icon from '../../../components/AppIcon';

const EventDescription = ({ description, keyTakeaways, agenda }) => {
  return (
    <div className="space-y-6">
      {/* About the Event */}
      <div className="bg-card rounded-lg shadow-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Icon name="FileText" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">About the Event</h2>
        </div>
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">
          {description}
        </p>
      </div>

      {/* Key Takeaways */}
      {keyTakeaways?.length > 0 && (
        <div className="bg-card rounded-lg shadow-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Icon name="CheckCircle2" size={20} className="text-success" />
            <h2 className="text-lg font-semibold text-foreground">Key Takeaways</h2>
          </div>
          <ul className="space-y-3">
            {keyTakeaways?.map((takeaway, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="mt-0.5">
                  <Icon name="Check" size={16} className="text-success" />
                </div>
                <span className="text-sm text-foreground">{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Agenda / Schedule */}
      {agenda?.length > 0 && (
        <div className="bg-card rounded-lg shadow-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Icon name="Clock" size={20} className="text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Event Agenda</h2>
          </div>
          <div className="space-y-4">
            {agenda?.map((item, index) => (
              <div key={index} className="flex gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                <div className="flex-shrink-0 w-20">
                  <span className="text-sm font-semibold text-primary">{item?.time}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{item?.session}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDescription;