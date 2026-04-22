import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';

const ServicesSection = ({ services }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredServices = services?.filter(service =>
    service?.toLowerCase()?.includes(searchQuery?.toLowerCase())
  );

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon name="Briefcase" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Services Provided</h2>
        </div>
        <span className="text-sm text-muted-foreground">{filteredServices?.length} services</span>
      </div>
      <div className="mb-4">
        <Input
          placeholder="Search services..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e?.target?.value)}
          iconName="Search"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredServices?.map((service, index) => (
          <div
            key={index}
            className="flex items-center gap-2 px-4 py-3 bg-primary/5 border border-primary/20 rounded-lg text-sm font-medium text-foreground hover:bg-primary/10 transition-smooth"
          >
            <Icon name="CheckCircle2" size={16} className="text-primary flex-shrink-0" />
            <span>{service}</span>
          </div>
        ))}
      </div>
      {filteredServices?.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-8">No services found</p>
      )}
    </div>
  );
};

export default ServicesSection;