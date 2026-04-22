import React from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { normalizeAvatarUrl } from '../../../utils/avatarUtils';

const MemberCard = ({ member, onConnect, onAccept, onDecline, onMessage }) => {
  const navigate = useNavigate();

  const handleViewProfile = () => {
    navigate(`/profile/${member?.id}`);
  };

  const handleMessage = () => {
    if (onMessage) {
      onMessage(member);
    } else {
      navigate(`/messages?userId=${member?.id}`);
    }
  };

  // Normalize avatar URL to handle both relative paths and full URLs
  const avatarUrl = normalizeAvatarUrl(member?.profile?.avatarUrl || member?.profile?.avatar_url);

  // Render connection button based on 4-state model
  const renderConnectionButton = () => {
    const state = member?.connectionState;

    if (state === 'not_connected') {
      return (
        <Button
          variant="default"
          size="sm"
          fullWidth
          iconName="UserPlus"
          iconPosition="left"
          onClick={() => onConnect(member)}
        >
          Connect
        </Button>
      );
    }

    if (state === 'request_sent') {
      return (
        <Button
          variant="outline"
          size="sm"
          fullWidth
          disabled
        >
          Request Pending
        </Button>
      );
    }

    if (state === 'request_received') {
      return (
        <div className="flex gap-2">
          <Button
            variant="default"
            size="sm"
            fullWidth
            onClick={() => onAccept?.(member)}
          >
            Accept
          </Button>
          <Button
            variant="outline"
            size="sm"
            fullWidth
            onClick={() => onDecline?.(member)}
          >
            Decline
          </Button>
        </div>
      );
    }

    if (state === 'connected') {
      return (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            iconName="UserCheck"
          >
            Connected
          </Button>
          <Button
            variant="default"
            size="sm"
            fullWidth
            iconName="MessageSquare"
            onClick={handleMessage}
          >
            Message
          </Button>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden hover-lift transition-smooth">
      <div className="relative h-32 bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
          <div className="relative">
            <Image
              src={avatarUrl || '/assets/images/no_image.png'}
              alt={`${member?.profile?.fullName || 'Member'} profile picture`}
              className="w-24 h-24 rounded-full border-4 border-background object-cover"
            />
            {member?.profile?.isActive && (
              <div className="absolute bottom-0 right-0 w-7 h-7 bg-success rounded-full border-2 border-background flex items-center justify-center">
                <Icon name="CheckCircle2" size={16} color="white" />
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="pt-14 px-6 pb-6">
        <div className="text-center mb-4">
          <h3 className="text-lg font-semibold text-foreground mb-1">
            {member?.profile?.fullName || 'Unknown Member'}
          </h3>
          <p className="text-sm text-primary font-medium mb-2">
            {member?.profile?.designation || 'No designation'}
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mb-3">
            <Icon name="Building2" size={14} />
            <span>{member?.profile?.industry || member?.profile?.company || 'Not specified'}</span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {member?.profile?.bio || 'No description available'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {member?.skills?.slice(0, 3)?.map((skill, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-muted text-xs text-foreground rounded-md"
            >
              {skill}
            </span>
          ))}
          {member?.skills?.length > 3 && (
            <span className="px-2 py-1 bg-muted text-xs text-muted-foreground rounded-md">
              +{member?.skills?.length - 3}
            </span>
          )}
        </div>

        <div className="space-y-2 mb-4">
          {member?.profile?.location && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon name="MapPin" size={16} />
              <span>{member?.profile?.location}</span>
            </div>
          )}
          {member?.profile?.email && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon name="Mail" size={16} />
              <span className="truncate">{member?.profile?.email}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-success" />
          <span className="text-xs text-muted-foreground">
            {member?.profile?.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            onClick={handleViewProfile}
          >
            View Profile
          </Button>
          {renderConnectionButton()}
        </div>
      </div>
    </div>
  );
};

export default MemberCard;