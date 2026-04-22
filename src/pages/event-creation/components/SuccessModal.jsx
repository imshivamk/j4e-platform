import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const SuccessModal = ({ event, onClose }) => {
  const navigate = useNavigate();
  const eventUrl = `${window.location?.origin}/events/${event?.id}`;

  const handleCopyLink = () => {
    navigator?.clipboard?.writeText(eventUrl);
    alert('Event link copied to clipboard!');
  };

  const handleShare = (platform) => {
    const text = `Check out this event: ${event?.title}`;
    const url = eventUrl;

    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
    };

    if (shareUrls?.[platform]) {
      window.open(shareUrls?.[platform], '_blank', 'width=600,height=400');
    }
  };

  return (
    <div className="fixed inset-0 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-modal max-w-md w-full p-6 space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Icon name="CheckCircle" size={32} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Event Published Successfully!
          </h2>
          <p className="text-muted-foreground">
            Your event "{event?.title}" is now live and visible to all users
          </p>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-foreground">Event URL</p>
            <button
              onClick={handleCopyLink}
              className="text-primary hover:text-primary/80 transition-colors">
              <Icon name="Copy" size={16} />
            </button>
          </div>
          <p className="text-xs text-muted-foreground break-all">
            {eventUrl}
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">Share your event</p>
          <div className="flex gap-2">
            <button
              onClick={() => handleShare('twitter')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors">
              <Icon name="Twitter" size={18} />
              <span className="text-sm">Twitter</span>
            </button>
            <button
              onClick={() => handleShare('linkedin')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors">
              <Icon name="Linkedin" size={18} />
              <span className="text-sm">LinkedIn</span>
            </button>
            <button
              onClick={() => handleShare('facebook')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors">
              <Icon name="Facebook" size={18} />
              <span className="text-sm">Facebook</span>
            </button>
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-border">
          <p className="text-sm font-medium text-foreground">Next Steps</p>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li className="flex items-start gap-2">
              <Icon name="Check" size={14} className="text-primary flex-shrink-0 mt-0.5" />
              <span>Invite your connections to register for the event</span>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="Check" size={14} className="text-primary flex-shrink-0 mt-0.5" />
              <span>Promote your event on social media</span>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="Check" size={14} className="text-primary flex-shrink-0 mt-0.5" />
              <span>Monitor registrations in your event dashboard</span>
            </li>
          </ul>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => navigate(`/events/${event?.id}`)}
            className="flex-1">
            View Event
          </Button>
          <Button
            onClick={onClose}
            className="flex-1">
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;