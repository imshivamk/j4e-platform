import React, { useState } from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { normalizeAvatarUrl } from '../../../utils/avatarUtils';
import { socialService } from '../../../services/socialService';
import { useNavigate } from 'react-router-dom';

const ProfileHeader = ({ member, isOwnProfile, onConnect, onMessage, onAccept, onDecline, connectionStatus }) => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [isReporting, setIsReporting] = useState(false);
  const [showShareSuccess, setShowShareSuccess] = useState(false);

  // Normalize profile image URL
  const profileImageUrl = normalizeAvatarUrl(member?.profileImage || member?.avatarUrl || member?.avatar_url);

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
        setShowMenu(false);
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
    setShowMenu(false);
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

  const handleReportClick = () => {
    setShowMenu(false);
    setShowReportModal(true);
  };

  const handleReportSubmit = async (e) => {
    e?.preventDefault();
    if (!reportReason) {
      alert('Please select a reason for reporting');
      return;
    }

    setIsReporting(true);
    try {
      const result = await socialService?.reportContent({
        contentType: 'profile',
        contentId: member?.id || window.location?.pathname?.split('/')?.pop(),
        reason: reportReason,
        description: reportDescription
      });

      if (result?.success) {
        alert('Report submitted successfully. Our team will review it shortly.');
        setShowReportModal(false);
        setReportReason('');
        setReportDescription('');
      } else {
        alert('Failed to submit report. Please try again.');
      }
    } catch (error) {
      console.error('Error reporting profile:', error);
      alert('Failed to submit report. Please try again.');
    } finally {
      setIsReporting(false);
    }
  };

  // Render connection buttons based on 4-state model
  const renderConnectionButtons = () => {
    if (isOwnProfile) return null;

    if (connectionStatus === 'connected') {
      return (
        <>
          <Button variant="outline" iconName="MessageSquare" onClick={onMessage}>
            Message
          </Button>
          <Button variant="outline" iconName="UserCheck">
            Connected
          </Button>
        </>
      );
    }

    if (connectionStatus === 'request_sent') {
      return (
        <Button variant="outline" disabled>
          Request Pending
        </Button>
      );
    }

    if (connectionStatus === 'request_received') {
      return (
        <>
          <Button variant="default" iconName="UserCheck" onClick={onAccept}>
            Accept
          </Button>
          <Button variant="outline" onClick={onDecline}>
            Decline
          </Button>
        </>
      );
    }

    // not_connected
    return (
      <>
        <Button variant="default" iconName="UserPlus" onClick={onConnect}>
          Connect
        </Button>
        <Button variant="outline" iconName="MessageSquare" onClick={onMessage}>
          Message
        </Button>
      </>
    );
  };

  return (
    <div className="bg-card rounded-lg shadow-card overflow-hidden">
      <div className="h-32 bg-gradient-to-r from-primary/20 to-secondary/20" />
      <div className="px-6 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 -mt-16">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <div className="relative">
              <div className="w-32 h-32 rounded-lg border-4 border-background overflow-hidden bg-muted">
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
              <p className="text-base text-muted-foreground mb-2">{member?.currentRole || member?.title}</p>
              {member?.company && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon name="Building2" size={16} />
                  <span>{member?.company}</span>
                </div>
              )}
            </div>
          </div>

          {!isOwnProfile && (
            <div className="flex items-center gap-2">
              {renderConnectionButtons()}
              <Button variant="outline" iconName="Share2" onClick={handleShare}>
                Share Profile
              </Button>
              <div className="relative">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setShowMenu(!showMenu)}
                >
                  <Icon name="MoreVertical" size={20} />
                </Button>
                {showMenu && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowMenu(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                      <button
                        onClick={handleShare}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                      >
                        <Icon name="Share2" size={16} />
                        Share Profile
                      </button>
                      <button
                        onClick={handleReportClick}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <Icon name="Flag" size={16} />
                        Report Profile
                      </button>
                    </div>
                  </>
                )}
              </div>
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
            <span className="text-foreground">Member since {member?.memberSince || member?.joinedDate}</span>
          </div>
          {member?.yearsOfExperience && (
            <div className="flex items-center gap-2 text-sm">
              <Icon name="Award" size={16} className="text-muted-foreground" />
              <span className="text-foreground">{member?.yearsOfExperience} years experience</span>
            </div>
          )}
          {member?.turnoverRange && (
            <div className="flex items-center gap-2 text-sm">
              <Icon name="TrendingUp" size={16} className="text-muted-foreground" />
              <span className="text-foreground">{member?.turnoverRange}</span>
            </div>
          )}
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
      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Report Profile</h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <Icon name="X" size={20} />
              </button>
            </div>
            <form onSubmit={handleReportSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for reporting *
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e?.target?.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select a reason</option>
                  <option value="spam">Spam or misleading</option>
                  <option value="inappropriate">Inappropriate content</option>
                  <option value="harassment">Harassment or bullying</option>
                  <option value="fake">Fake profile</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional details (optional)
                </label>
                <textarea
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e?.target?.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                  placeholder="Provide more context about your report..."
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  disabled={isReporting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isReporting}
                >
                  {isReporting ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileHeader;