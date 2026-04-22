import React from 'react';
import Icon from '../../../components/AppIcon';

const InterestsSection = ({ interests }) => {
  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Target" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Business Interests</h2>
      </div>
      <div className="space-y-3">
        {interests?.map((interest, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Icon name={interest?.icon} size={16} className="text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground mb-1">{interest?.title}</h3>
              <p className="text-sm text-muted-foreground">{interest?.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InterestsSection;