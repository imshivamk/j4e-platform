import React from 'react';
import Icon from '../../../components/AppIcon';

const ServicesSection = ({ services }) => {
  if (!services || services?.length === 0) return null;

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Briefcase" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Services Offered</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        {services?.map((service, index) => (
          <div
            key={index}
            className="px-3 py-1.5 bg-secondary/10 text-secondary rounded-full text-sm font-medium"
          >
            {service}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServicesSection;