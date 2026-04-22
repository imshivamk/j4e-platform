import React from 'react';
import { Link } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const BusinessSection = ({ business, privacySettings, onTogglePrivacy, isOwnProfile }) => {
  if (!privacySettings?.showBusiness && !isOwnProfile) {
    return (
      <div className="bg-card rounded-lg shadow-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Icon name="Building2" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Business Information</h2>
        </div>
        <div className="text-center py-8">
          <Icon name="Lock" size={32} className="text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Business information is private</p>
        </div>
      </div>
    );
  }

  // Check if business has an ID (actual business profile exists)
  const hasBusinessProfile = business?.id || business?.businessId;

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon name="Building2" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Business Information</h2>
        </div>
        {isOwnProfile && (
          <button
            onClick={() => onTogglePrivacy('business')}
            className="p-2 hover:bg-muted rounded-lg transition-smooth"
            aria-label="Toggle business visibility"
          >
            <Icon
              name={privacySettings?.showBusiness ? 'Eye' : 'EyeOff'}
              size={18}
              className={privacySettings?.showBusiness ? 'text-success' : 'text-muted-foreground'}
            />
          </button>
        )}
      </div>
      <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
        <div className="w-16 h-16 rounded-lg overflow-hidden bg-background flex-shrink-0">
          <Image
            src={business?.logo}
            alt={business?.logoAlt}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-foreground mb-1">{business?.name}</h3>
          <p className="text-sm text-muted-foreground mb-2">{business?.industry}</p>
          <p className="text-sm text-foreground mb-3">{business?.description}</p>
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-3">
            <div className="flex items-center gap-1">
              <Icon name="Users" size={14} />
              <span>{business?.size}</span>
            </div>
            <div className="flex items-center gap-1">
              <Icon name="Calendar" size={14} />
              <span>Founded {business?.founded}</span>
            </div>
            <div className="flex items-center gap-1">
              <Icon name="MapPin" size={14} />
              <span>{business?.location}</span>
            </div>
          </div>
          {hasBusinessProfile ? (
            <Link to={`/business/${business?.id || business?.businessId}`}>
              <Button variant="outline" size="sm" iconName="ExternalLink">
                View Business Profile
              </Button>
            </Link>
          ) : (
            <div className="relative group inline-block">
              <Button 
                variant="outline" 
                size="sm" 
                iconName="ExternalLink"
                disabled
                className="cursor-not-allowed opacity-50"
              >
                View Business Profile
              </Button>
              <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block w-64 p-2 bg-gray-900 text-white text-xs rounded shadow-lg z-10">
                No business profile available. This user has not created a business profile yet.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusinessSection;