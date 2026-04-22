import React from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import AppImage from '../../../components/AppImage';

const HostSection = ({ host }) => {
  const navigate = useNavigate();

  if (!host) return null;

  const handleMessageHost = () => {
    if (host?.id) {
      navigate(`/messages?userId=${host?.id}`);
    } else {
      console.error('Host ID is missing');
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Hosted By</h3>

      <div className="flex items-start gap-4 mb-4">
        {host?.avatarUrl ? (
          <AppImage
            src={host?.avatarUrl}
            alt={host?.fullName || 'Host'}
            className="w-16 h-16 rounded-full object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <Icon name="User" size={32} className="text-muted-foreground" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <h4 className="text-base font-semibold text-foreground mb-1">
            {host?.fullName || 'Unknown Host'}
          </h4>
          {host?.designation && (
            <p className="text-sm text-muted-foreground mb-1">
              {host?.designation}
            </p>
          )}
          {host?.company && (
            <p className="text-sm text-muted-foreground">
              {host?.company}
            </p>
          )}
        </div>
      </div>

      {host?.bio && (
        <p className="text-sm text-muted-foreground mb-4">
          {host?.bio}
        </p>
      )}

      <Button
        variant="outline"
        fullWidth
        iconName="Send"
        iconPosition="left"
        iconSize={16}
        onClick={handleMessageHost}>
        Message Host
      </Button>
    </div>
  );
};

export default HostSection;