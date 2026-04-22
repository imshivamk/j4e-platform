import React from 'react';
import Icon from '../../../components/AppIcon';

const AboutBusinessSection = ({ about }) => {
  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Building2" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">About the Business</h2>
      </div>
      <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">
        {about}
      </p>
    </div>
  );
};

export default AboutBusinessSection;