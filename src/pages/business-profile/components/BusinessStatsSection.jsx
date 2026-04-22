import React from 'react';
import Icon from '../../../components/AppIcon';

const BusinessStatsSection = () => {
  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="BarChart3" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Business Stats</h2>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Profile Views</span>
          <span className="text-sm font-semibold text-foreground">2,847</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Followers</span>
          <span className="text-sm font-semibold text-foreground">1,234</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Inquiries (30d)</span>
          <span className="text-sm font-semibold text-foreground">156</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Response Rate</span>
          <span className="text-sm font-semibold text-success">98%</span>
        </div>
      </div>
    </div>
  );
};

export default BusinessStatsSection;