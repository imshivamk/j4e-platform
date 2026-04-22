import React from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { normalizeAvatarUrl } from '../../../utils/avatarUtils';

const BusinessCard = ({ business }) => {
  const navigate = useNavigate();

  const handleViewBusiness = () => {
    if (!business?.id) {
      console.error('Business ID is missing');
      return;
    }
    navigate(`/business/${business?.id}`);
  };

  // Normalize owner avatar URL
  const ownerAvatarUrl = normalizeAvatarUrl(business?.owner?.avatarUrl || business?.owner?.avatar_url);

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden hover-lift transition-smooth">
      <div className="relative h-40">
        <Image
          src={business?.coverImage}
          alt={business?.coverImageAlt}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 right-4">
          {business?.isVerified && (
            <div className="bg-success text-white px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
              <Icon name="CheckCircle2" size={14} />
              <span>Verified</span>
            </div>
          )}
        </div>
      </div>
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <Image
            src={business?.logo}
            alt={business?.logoAlt}
            className="w-16 h-16 rounded-lg border border-border object-cover flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-foreground mb-1 truncate">
              {business?.name}
            </h3>
            <p className="text-sm text-primary font-medium mb-2">
              {business?.industry}
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icon name="Users" size={14} />
              <span>{business?.employeeCount} employees</span>
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
          {business?.description}
        </p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon name="MapPin" size={16} />
            <span>{business?.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon name="Calendar" size={16} />
            <span>Founded {business?.foundedYear}</span>
          </div>
          {business?.website && (
            <div className="flex items-center gap-2 text-sm text-primary">
              <Icon name="Globe" size={16} />
              <a
                href={business?.website}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline truncate"
              >
                {business?.website}
              </a>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-muted flex-shrink-0">
            <Image
              src={ownerAvatarUrl || '/assets/images/no_image.png'}
              alt={`${business?.owner?.fullName || 'Owner'} profile picture`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {business?.owner?.fullName || 'Unknown'}
            </p>
            <p className="text-xs text-muted-foreground">Founder & CEO</p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          fullWidth
          iconName="ExternalLink"
          iconPosition="right"
          onClick={handleViewBusiness}
        >
          View Business Profile
        </Button>
      </div>
    </div>
  );
};

export default BusinessCard;