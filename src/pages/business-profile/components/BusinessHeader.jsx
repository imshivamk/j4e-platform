import React, { useState } from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { useNavigate } from 'react-router-dom';

const BusinessHeader = ({ business, isFollowing, onFollow, onContact, ownerId }) => {
  const navigate = useNavigate();
  const [showShareSuccess, setShowShareSuccess] = useState(false);

  const handleMessageOwner = () => {
    if (ownerId) {
      navigate(`/messages?userId=${ownerId}`);
    } else {
      console.error('Business owner ID not available');
    }
  };

  const handleShare = async () => {
    const profileUrl = window.location?.href;
    
    // Try native share API first
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${business?.name}`,
          text: `Check out ${business?.name} on J4E`,
          url: profileUrl
        });
        // Share was successful
      } catch (error) {
        // User cancelled or share failed
        if (error?.name !== 'AbortError') {
          // If it's not a cancellation, try clipboard fallback
          copyToClipboard(profileUrl);
        }
      }
    } else {
      // Fallback to copy to clipboard
      copyToClipboard(profileUrl);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      if (navigator.clipboard && navigator.clipboard?.writeText) {
        await navigator.clipboard?.writeText(text);
        setShowShareSuccess(true);
        setTimeout(() => setShowShareSuccess(false), 3000);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body?.appendChild(textArea);
        textArea?.select();
        try {
          document.execCommand('copy');
          setShowShareSuccess(true);
          setTimeout(() => setShowShareSuccess(false), 3000);
        } catch (err) {
          console.error('Failed to copy:', err);
        }
        document.body?.removeChild(textArea);
      }
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  return (
    <div className="bg-card rounded-lg shadow-card overflow-hidden">
      {/* Banner/Cover Image with Overlay */}
      <div className="relative h-[280px] sm:h-[320px]">
        <Image
          src={business?.coverImage || '/assets/images/no_image.png'}
          alt={business?.coverImageAlt}
          className="w-full h-full object-cover"
        />
        
        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        
        {/* Verification Badge */}
        {business?.isVerified && (
          <div className="absolute top-4 right-4 bg-success text-white px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 shadow-lg">
            <Icon name="CheckCircle2" size={16} />
            <span>Verified Business</span>
          </div>
        )}
        
        {/* Business Title Overlay Container */}
        <div className="absolute bottom-0 left-0 right-0 p-6 pb-20 sm:pb-24">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 drop-shadow-lg">
                {business?.name}
              </h1>
              <p className="text-base sm:text-lg text-white/90 font-medium drop-shadow-md">
                {business?.businessCategory}
              </p>
            </div>
            
            {/* Action Buttons - Desktop */}
            <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
              <Button variant="default" iconName="Mail" onClick={handleMessageOwner}>
                Message
              </Button>
              <Button 
                variant={isFollowing ? "outline" : "default"} 
                iconName={isFollowing ? "UserCheck" : "UserPlus"}
                onClick={onFollow}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </Button>
              <Button variant="ghost" size="icon" className="bg-white/10 hover:bg-white/20 text-white" onClick={handleShare}>
                <Icon name="Share2" size={20} />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Business Logo - Overlapping Banner and Content */}
        <div className="absolute -bottom-16 left-6 w-32 h-32 rounded-full border-4 border-background overflow-hidden bg-white shadow-xl z-10">
          <Image
            src={business?.logo || '/assets/images/no_image.png'}
            alt={business?.logoAlt}
            className="w-full h-full object-contain p-3"
          />
        </div>
      </div>
      
      {/* Content Section */}
      <div className="px-6 pt-20 pb-6">
        {/* Action Buttons - Mobile */}
        <div className="flex sm:hidden items-center gap-2 mb-6">
          <Button variant="default" iconName="Mail" onClick={handleMessageOwner} className="flex-1">
            Message
          </Button>
          <Button 
            variant={isFollowing ? "outline" : "default"} 
            iconName={isFollowing ? "UserCheck" : "UserPlus"}
            onClick={onFollow}
            className="flex-1"
          >
            {isFollowing ? 'Following' : 'Follow'}
          </Button>
          <Button variant="ghost" size="icon" onClick={handleShare}>
            <Icon name="Share2" size={20} />
          </Button>
        </div>

        {/* Business Metadata */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-6 border-t border-border">
          <div className="flex items-center gap-2 text-sm">
            <Icon name="Calendar" size={16} className="text-muted-foreground flex-shrink-0" />
            <span className="text-foreground">Member since {business?.memberSince}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Icon name="Award" size={16} className="text-muted-foreground flex-shrink-0" />
            <span className="text-foreground">{business?.yearsInService} years in service</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Icon name="Users" size={16} className="text-muted-foreground flex-shrink-0" />
            <span className="text-foreground">{business?.employeeCount} employees</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Icon name="TrendingUp" size={16} className="text-muted-foreground flex-shrink-0" />
            <span className="text-foreground">{business?.turnoverRange}</span>
          </div>
          <div className="flex items-center gap-2 text-sm min-w-0">
            <Icon name="MapPin" size={16} className="text-muted-foreground flex-shrink-0" />
            <span className="text-foreground truncate">{business?.locations?.[0]}</span>
            {business?.locations?.length > 1 && (
              <span className="text-muted-foreground flex-shrink-0">+{business?.locations?.length - 1} more</span>
            )}
          </div>
        </div>
      </div>

      {/* Share Success Notification */}
      {showShareSuccess && (
        <div className="fixed top-4 right-4 bg-success text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 z-50 animate-fade-in">
          <Icon name="Check" size={20} />
          <span className="font-medium">Profile link copied to clipboard!</span>
        </div>
      )}
    </div>
  );
};

export default BusinessHeader;