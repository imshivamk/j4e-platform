import React from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const FoundersSection = ({ founders, onViewProfile }) => {
  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Users" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Founders & Key Members</h2>
      </div>
      
      <div className="space-y-4">
        {founders?.map((founder) => (
          <div
            key={founder?.id}
            className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-smooth"
          >
            <div className="flex items-center gap-4">
              <Image
                src={founder?.image || '/assets/images/no_image.png'}
                alt={founder?.imageAlt}
                className="w-16 h-16 rounded-full object-cover"
              />
              <div>
                <h3 className="text-base font-semibold text-foreground mb-1">{founder?.name}</h3>
                <p className="text-sm text-primary font-medium mb-1">{founder?.role}</p>
                {founder?.isConnected && (
                  <div className="flex items-center gap-1 text-xs text-success">
                    <Icon name="CheckCircle2" size={14} />
                    <span>Connected</span>
                  </div>
                )}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              iconName="ExternalLink"
              onClick={() => onViewProfile(founder?.id)}
            >
              View Profile
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FoundersSection;