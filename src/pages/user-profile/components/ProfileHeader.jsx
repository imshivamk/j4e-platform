import React, { useState } from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { normalizeAvatarUrl } from '../../../utils/avatarUtils';

const ProfileHeader = ({ member, isOwnProfile, onEdit }) => {
  const [showShareSuccess, setShowShareSuccess] = useState(false);

  const handleShare = async () => {
    const profileUrl = window.location?.href;
    
    // Try native share API first
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${member?.name}'s Profile`,
          text: `Check out ${member?.name}'s profile on J4E`,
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

  // Normalize profile image URL
  const profileImageUrl = normalizeAvatarUrl(member?.profileImage || member?.avatarUrl || member?.avatar_url);

  return (
    <div className="bg-card rounded-lg shadow-card overflow-hidden">
      <div className="h-32 bg-gradient-to-r from-primary/20 to-secondary/20" />
      <div className="px-6 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 -mt-16">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-4 border-background overflow-hidden bg-muted">
                <Image
                  src={profileImageUrl || '/assets/images/no_image.png'}
                  alt={member?.profileImageAlt || `${member?.name || 'Member'} profile picture`}
                  className="w-full h-full object-cover"
                />
              </div>
              {member?.isVerified && (
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-success rounded-full border-4 border-background flex items-center justify-center">
                  <Icon name="CheckCircle2" size={20} color="white" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-foreground">{member?.name}</h1>
                {member?.isPremium && (
                  <div className="px-2 py-1 bg-accent/10 rounded text-xs font-medium text-accent">
                    Premium
                  </div>
                )}
              </div>
              <p className="text-base text-muted-foreground mb-2">{member?.designation}</p>
              {member?.company && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon name="Building2" size={16} />
                  <span>{member?.company}</span>
                </div>
              )}
            </div>
          </div>

          {isOwnProfile && (
            <div className="flex items-center gap-2">
              <Button variant="default" iconName="Edit" onClick={onEdit}>
                Edit Profile
              </Button>
              <Button variant="outline" iconName="Share2" onClick={handleShare}>
                Share
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 mt-6 pt-6 border-t border-border">
          <div className="flex items-center gap-2 text-sm">
            <Icon name="MapPin" size={16} className="text-muted-foreground" />
            <span className="text-foreground">{member?.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Icon name="Briefcase" size={16} className="text-muted-foreground" />
            <span className="text-foreground">{member?.industry}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Icon name="Calendar" size={16} className="text-muted-foreground" />
            <span className="text-foreground">Member since {member?.memberSince}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Icon name="Users" size={16} className="text-muted-foreground" />
            <span className="text-foreground">{member?.connectionsCount} connections</span>
          </div>
        </div>
      </div>
      {/* Share Success Notification */}
      {showShareSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in">
          <Icon name="Check" size={20} />
          <span>Profile link copied to clipboard!</span>
        </div>
      )}
    </div>
  );
};

export default ProfileHeader;