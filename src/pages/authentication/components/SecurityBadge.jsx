import React from 'react';
import Icon from '../../../components/AppIcon';

const SecurityBadge = () => {
  return (
    <div className="bg-muted/30 rounded-lg p-4 border border-border">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center">
          <Icon name="ShieldCheck" size={20} color="var(--color-success)" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Secure Authentication</p>
          <p className="text-xs text-muted-foreground">Your data is protected</p>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Icon name="Check" size={14} className="text-success" />
          <span>256-bit SSL encryption</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Icon name="Check" size={14} className="text-success" />
          <span>GDPR compliant data handling</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Icon name="Check" size={14} className="text-success" />
          <span>Two-factor authentication available</span>
        </div>
      </div>
    </div>
  );
};

export default SecurityBadge;